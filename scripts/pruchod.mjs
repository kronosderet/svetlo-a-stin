/**
 * Průchod hrou v prohlížeči (KS-24): sestaví hru do dočasné složky, podá ji vlastním malým serverem a projde ji
 * v nainstalovaném Edge nebo Chrome skutečnými kliknutími, dotyky a klávesami. Hlídá, co testy ve Vitestu bez
 * prohlížeče nevidí: chyby v konzoli, rozložení, okna s fokusem, úklid po odchodu z komnaty a hru až k vítězné desce.
 *
 * Spouští se ručně před vydáním: npm run pruchod. Jen některé průchody: npm run pruchod -- okna mapa
 * (stačí část jména). Skončí kódem 0, nebo 1 s výpisem, co neprošlo a kde. Popis je v docs/TESTY.md.
 * Prohlížeč obsluhuje pruchod/browser.mjs, měření ve stránce dělá pruchod/inPage.mjs.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer as createHttp } from 'node:http';
import { availableParallelism, tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, createServer as createVite } from 'vite';
import { Browser, Page, sleep } from './pruchod/browser.mjs';

const root = join(fileURLToPath(import.meta.url), '../..');
/** Kolik průchodů běží naráz. */
const PARALLEL = Math.max(1, Math.min(4, Math.floor(availableParallelism() / 2)));
/** Když se něco zasekne úplně, skript skončí sám (celý průchod trvá asi minutu). */
const LIMIT_MS = 6 * 60_000;
/** Losované úlohy jsou při každém spuštění stejné, ať jde chyba zopakovat. */
const SEED = 20;

/** Školní počítač (displej 1366 × 768, kus výšky vezmou lišty prohlížeče a systému) a běžný telefon. */
const DESKTOP = { width: 1366, height: 650 };
const PHONE = { width: 360, height: 740, touch: true };
const PHONE_WIDE = { width: 740, height: 360, touch: true };
const LANG_NAME = { cs: 'česky', en: 'anglicky' };

/* ───────────── hra: data, sestavení a server ───────────── */

/** Komnaty, patra a číslo rozvržení přímo ze zdrojů hry, ať se nemusí opisovat. */
async function readGame() {
  const vite = await createVite({
    root,
    configFile: false,
    logLevel: 'error',
    appType: 'custom',
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    const { ACTS, LEVELS, partsOf } = await vite.ssrLoadModule('/src/content/levels.ts');
    const { LAYOUT } = await vite.ssrLoadModule('/src/game/progress/migrate.ts');
    return {
      layout: LAYOUT,
      floors: ACTS.map((a) => ({ numeral: a.numeral, rooms: a.levels.map((l) => l.id) })),
      rooms: LEVELS.map((l) => ({ id: l.id, kodex: l.kodex, parts: partsOf(l).map((p) => ({ kind: p.kind, tasks: p.config.tasks?.length ?? 0 })) })),
    };
  } finally {
    await vite.close();
  }
}

/**
 * Sestaví hru dvakrát: jako k vydání a vývojově. Varování Svelte (třeba porovnání stavu s jeho předlohou) píše
 * do konzole jen vývojové sestavení, vydané je přejde mlčky. Projdou se s ním všechny komnaty.
 */
async function buildGame(folder) {
  for (const [name, mode] of [['vydani', 'production'], ['vyvoj', 'development']]) {
    process.env.NODE_ENV = mode;
    await build({ root, mode, logLevel: 'error', build: { outDir: join(folder, name), emptyOutDir: true, chunkSizeWarningLimit: 10_000, reportCompressedSize: false } });
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

/** Malý statický server jen pro tento počítač, na portu, který je zrovna volný. */
function serve(folder) {
  const server = createHttp((req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://localhost').pathname)).replace(/^[\\/]+/, '');
    try {
      if (path.split(/[\\/]/).includes('..')) throw new Error('mimo složku');
      const file = join(folder, /[\\/]$/.test(path) ? join(path, 'index.html') : path);
      const body = readFileSync(file);
      res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  return new Promise((done, fail) => {
    server.once('error', fail);
    server.listen(0, '127.0.0.1', () => done(server));
  });
}

/* ───────────── uložený postup ───────────── */

/** Obsah localStorage před prvním načtením: jazyk, nastavení a případně postup. Klíče jako ve hře. */
function storage(game, lang, { done = [], teacher = false } = {}) {
  // liteSet: hra by si na vytíženém počítači sama zapnula úspornou grafiku a každý běh by byl jiný.
  const out = { 'svetlo-stin.lang': lang, 'svetlo-stin.settings.v1': JSON.stringify({ sound: true, liteSet: true, teacher }) };
  if (done.length) {
    const kodex = [...new Set(game.rooms.filter((r) => r.kodex && done.includes(r.id)).map((r) => r.kodex))];
    out['svetlo-stin.progress.v1'] = JSON.stringify({
      version: 1,
      layout: game.layout,
      levels: Object.fromEntries(done.map((id) => [id, { seals: { solved: true, skill: true, pure: true } }])),
      stats: {},
      stairs: {},
      name: '',
      kodex,
      seen: kodex,
      // Dvouřádková píseň z poslední komnaty (5F 61): bez ní mapa Finále nemá odkaz na epilog.
      ...(done.includes('F-3') ? { song: [0x5f, 0x61] } : {}),
    });
  }
  return out;
}
const allRooms = (game) => game.rooms.map((r) => r.id);
/** Postup hráče, který v komnatě id právě stojí poprvé: všechno před ní je hotové. */
const roomsBefore = (game, id) => allRooms(game).slice(0, allRooms(game).indexOf(id));

const savedProgress = () => localStorage.getItem('svetlo-stin.progress.v1');

/* ───────────── cesta po hře ───────────── */

/** Z titulu na mapu. Nového hráče vede hlavní tlačítko rovnou do první komnaty, na mapu se z ní vrátí. */
async function toMap(page) {
  await page.click('.cta .btn-primary');
  await page.until('titul nepustil hráče dál', () => !!document.querySelector('.map, .level'));
  if (await page.eval(() => !!document.querySelector('.level'))) await leave(page);
}

async function showFloor(page, game, floor) {
  const at = game.floors.indexOf(floor);
  await page.click(`.floors .floor:nth-child(${at + 1})`);
  await page.until(`mapa neukázala patro ${floor.numeral}`, (id) => document.querySelector('.path .code')?.textContent === id, [floor.rooms[0]]);
}

/** Vejde do komnaty z mapy, která už ukazuje její patro. */
async function enter(page, id) {
  await page.eval((room) => walk.tag('room', [...document.querySelectorAll('.node-btn')].find((b) => b.querySelector('.code')?.textContent === room)), id);
  await page.click('[data-walk="room"]');
  await page.until('komnata se neotevřela', (room) => document.querySelector('.level h1 .code')?.textContent === room, [id]);
}

/** Z komnaty zpátky na mapu tlačítkem v liště. */
async function leave(page) {
  await page.click('.level .topbar .icon-btn');
  await page.until('komnata nepustila hráče na mapu', () => !!document.querySelector('.map') && !document.querySelector('.level'));
}

/** Otevře hru s postupem, dojde na mapu a z ní rovnou do komnaty. */
async function openRoom(page, game, url, id) {
  await page.goto(url);
  await toMap(page);
  await showFloor(page, game, game.floors.find((f) => f.rooms.includes(id)));
  await enter(page, id);
}

const reportOverflow = async (page) => {
  for (const what of await page.eval((w) => walk.overflow(w), page.width)) page.fail(what);
};

/* ───────────── hra podle ukázky kroku ───────────── */

/** Nastaví kotouče na přečtené číslo: na počítači číslicemi z klávesnice, na telefonu dotyky šipek. */
async function setDials(page, { want, now, radix }) {
  if (!page.touch && radix === 10) {
    for (const d of want) await page.press(String(d));
    return;
  }
  for (const [w, value] of want.entries()) {
    const up = (value - now[w] + radix) % radix;
    const [arrow, times] = up <= radix / 2 ? ['first-child', up] : ['last-child', radix - up];
    for (let k = 0; k < times; k++) await page.click(`.reader .wheel:nth-child(${w + 1}) .nudge:${arrow}`);
  }
}

/**
 * Dohraje komnatu jen podle ukázky kroku, jako hráč: stiskne Nápovědu, dokud hra neukáže krok, a dotkne se
 * zvýrazněného prvku; sedící desku potvrdí hlavním tlačítkem a v kvízu zkouší odpovědi, dokud netrefí.
 * @param options.until kdy skončit: board = vítězná deska, solved = hotovo a deska ještě nepřišla, wait = první pauza
 * @param options.onTask zavolá se na začátku každé úlohy s jejím zadáním
 */
async function play(page, { until = 'board', onTask } = {}) {
  const LONGEST_MS = 90_000;
  const end = Date.now() + LONGEST_MS;
  let task = null;
  for (;;) {
    const now = await page.eval(() => walk.look());
    if (now.at === until) return;
    if (now.at === 'board') throw new Error('komnata skončila dřív, než měla');
    if (Date.now() > end) throw new Error(`komnata se podle ukázky kroku nedohrála ani za ${LONGEST_MS / 1000} s (stojí na „${await page.eval(() => walk.task())}“)`);
    if (now.at === 'quiz') await page.click(now.answered ? '.quiz .feedback .btn-primary' : '.quiz .opt:not([aria-disabled])');
    else if (now.at !== 'play') await sleep(40);
    else {
      if (now.task !== task) {
        task = now.task;
        if (onTask) await onTask(task);
      }
      if (now.step) await page.click('[data-walk="step"]');
      else if (now.level < 3) {
        await page.click('.hint-btn');
        // Sedící deska: třetí stisk nic neukáže a řekne jen, že zbývá potvrdit.
        const after = await page.eval(() => walk.look());
        if (now.level === 2 && after.at === 'play' && after.level === 2) await page.click('.stage .btn-primary');
      } else {
        if (now.reading) await setDials(page, now.reading);
        await page.click('.stage .btn-primary');
      }
    }
  }
}

/* ───────────── okna a fokus ───────────── */

/**
 * Fokus v horním okně: po otevření je uvnitř a Tab ani Shift+Tab ho z okna nepustí, i když hráč projde všechno
 * dokola.
 */
async function holdsFocus(page, name) {
  const inside = () => {
    const dialog = [...document.querySelectorAll('[role="dialog"]')].at(-1);
    return !!dialog?.contains(document.activeElement);
  };
  try {
    await page.until('', inside, [], 2000);
  } catch {
    page.fail(`${name}: po otevření není fokus v okně, má ho ${await page.eval(() => walk.label(document.activeElement))}`);
    return;
  }
  const stops = await page.eval(() => [...document.querySelectorAll('[role="dialog"]')].at(-1).querySelectorAll('a[href], button:not(:disabled), input').length);
  for (const shift of [false, true]) {
    const visited = new Set();
    for (let k = 0; k < stops + 2; k++) {
      await page.press('Tab', { shift });
      visited.add(await page.eval(() => walk.label(document.activeElement)));
      if (await page.eval(inside)) continue;
      page.fail(`${name}: ${shift ? 'Shift+Tab' : 'Tab'} utekl z okna, fokus má ${await page.eval(() => walk.label(document.activeElement))}`);
      return;
    }
    if (stops > 1 && visited.size < 2) page.fail(`${name}: ${shift ? 'Shift+Tab' : 'Tab'} se v okně nehýbe`);
  }
}

/** Otevře okno klávesou Enter na tlačítku, ověří fokus a zavře ho Escapem: fokus se vrátí na totéž tlačítko. */
async function checkWindow(page, name, css, inside = async () => {}) {
  const count = () => document.querySelectorAll('[role="dialog"]').length;
  const before = await page.eval(count);
  await page.until(`${name}: chybí tlačítko, které okno otevírá`, (c, n) => walk.tag(n, [...document.querySelectorAll(c)].at(-1)), [css, name]);
  await page.eval((n) => document.querySelector(`[data-walk="${n}"]`).focus(), name);
  await page.press('Enter');
  await page.until(`${name}: okno se neotevřelo`, (n) => document.querySelectorAll('[role="dialog"]').length > n, [before]);
  await holdsFocus(page, name);
  await inside();
  await page.press('Escape');
  await page.until(`${name}: Escape okno nezavřel`, (n) => document.querySelectorAll('[role="dialog"]').length === n, [before], 3000);
  const back = await page.eval((n) => (document.activeElement?.matches(`[data-walk="${n}"]`) ? null : walk.label(document.activeElement)), name);
  if (back) page.fail(`${name}: po zavření se fokus nevrátil na tlačítko, které okno otevřelo, má ho ${back}`);
}

/* ───────────── průchody ───────────── */

/** Titul, mapa všech pater a vstup do každé komnaty: konzole, přetékání do strany a Echo. */
const scan = (lang, screen, how) => ({
  name: `komnaty ${LANG_NAME[lang]}, ${screen.width} × ${screen.height}`,
  open: (game) => ({ ...screen, storage: storage(game, lang, how === 'dohraný postup' ? { done: allRooms(game) } : { teacher: true }) }),
  // Polovina průchodů na vydaném sestavení, polovina na vývojovém.
  dev: how !== 'dohraný postup',
  async run(page, game, url) {
    const start = async () => {
      page.where = 'titul';
      await page.goto(url);
      await reportOverflow(page);
      await toMap(page);
    };
    await start();
    let broken = 0;
    for (const floor of game.floors) {
      page.where = `mapa, patro ${floor.numeral}`;
      await showFloor(page, game, floor);
      await reportOverflow(page);
      for (const id of floor.rooms) {
        page.where = id;
        try {
          await enter(page, id);
          let echo = null;
          await page.until('', () => walk.echo() === null, [], 2500).catch(async () => (echo = await page.eval(() => walk.echo())));
          if (echo) page.fail(echo);
          await reportOverflow(page);
          page.where = `${id}, návrat na mapu`;
          await leave(page);
        } catch (e) {
          // Jedna rozbitá komnata nesmí zakrýt ostatní: hra se načte znovu a jde se dál.
          page.fail(e.message);
          if (++broken > 3) throw new Error('další komnaty už průchod nezkouší');
          await start();
          await showFloor(page, game, floor);
        }
      }
    }
  },
});

/** Mapa v šířkách od malého telefonu po školní počítač, s novým i dohraným postupem. */
const MAP_SIZES = [[360, 740], [430, 932], [568, 320], [768, 1024], [1024, 768], [1366, 768]];
const mapSizes = (lang, progress) => ({
  name: `mapa ${LANG_NAME[lang]}, ${progress} postup`,
  open: (game) => ({ ...DESKTOP, storage: storage(game, lang, { done: progress === 'dohraný' ? allRooms(game) : [] }) }),
  async run(page, game, url) {
    page.where = 'titul';
    await page.goto(url);
    await toMap(page);
    for (const [width, height] of MAP_SIZES) {
      page.where = `mapa ${width} × ${height}`;
      await page.resize(width, height);
      await page.until('okno nemá správnou velikost', (w) => innerWidth === w, [width]);
      const tabs = await page.eval(() => document.querySelectorAll('.floors .floor').length);
      if (tabs !== game.floors.length) page.fail(`záložek je ${tabs}, pater ${game.floors.length}`);
      for (const what of await page.eval(() => walk.tabs())) page.fail(what);
      await reportOverflow(page);
    }
  },
});

/** Okna nad titulem, mapou a komnatou. */
const windows = (lang) => ({
  name: `okna ${LANG_NAME[lang]}`,
  open: (game) => ({ ...DESKTOP, storage: storage(game, lang, { done: allRooms(game) }) }),
  async run(page, game, url) {
    const finale = game.floors.at(-1);
    const settings = '.tools .icon-btn:not(.save-state):not(.hide-xs)';
    const places = [
      ['titul', async () => {}, [['Nastavení', '.foot .icon-btn']]],
      ['mapa', () => toMap(page), [['Kodex', '.kodex-btn'], ['Nastavení', settings]]],
      ['komnata I-1', async () => {
        await toMap(page);
        await showFloor(page, game, game.floors[0]);
        await enter(page, 'I-1');
      }, [['Kodex', '.kodex-btn'], ['Nastavení', settings]]],
      ['mapa Finále', async () => {
        await toMap(page);
        await showFloor(page, game, finale);
      }, [['Epilog', '.node-btn:has(.heart)']]],
      ['mapa Finále, poslední obrazovka epilogu', async () => {
        await toMap(page);
        await showFloor(page, game, finale);
      }, [['Epilog', '.node-btn:has(.heart)', async () => {
        for (let k = 0; k < 2; k++) await page.click('[role="dialog"] .actions .btn-primary');
        await checkWindow(page, 'Kodex nad epilogem', '[role="dialog"] .law button');
      }]]],
    ];
    for (const [where, go, list] of places) {
      for (const [name, css, inside] of list) {
        page.where = where;
        // Každé okno od načtení hry: okno, které nejde zavřít, nesmí zakrýt chybu v dalším.
        await page.goto(url);
        await go();
        await checkWindow(page, name, css, inside).catch((e) => page.fail(e.message));
      }
    }
  },
});

/**
 * Odchod z komnaty uprostřed děje: nic už nezazní, žádný časovač nedoběhne a postup se nezmění.
 * @param moments id komnaty, kdy z ní hráč odejde, jak dlouho se pak hlídá mapa (ms), co se v komnatě stane před
 * odchodem a případně výběr prvku, který v ní při odchodu ještě má být
 */
const leaving = (name, screen, moments) => ({
  name,
  open: (game) => ({ ...screen, storage: storage(game, 'cs', { done: allRooms(game) }) }),
  async run(page, game, url) {
    for (const [id, when, watch, prepare, sign = null] of moments) {
      page.where = `${id}, odchod ${when}`;
      try {
        await page.goto(url);
        await toMap(page);
        await showFloor(page, game, game.floors.find((f) => f.rooms.includes(id)));
        await page.eval((s) => walk.watchRoom(s), sign);
        await enter(page, id);
        await prepare(page);
        await leave(page);
        const saved = await page.eval(savedProgress);
        await sleep(watch);
        const after = await page.eval(() => walk.afterRoom());
        if (!after.waits.length) page.fail('zkouška nic nehlídá, při odchodu na nic nečekal žádný časovač');
        if (!after.there) page.fail(`zkouška nic nehlídá, při odchodu už v komnatě nebylo ${sign}`);
        if (after.sounds) page.fail(`na mapě ještě zazněly tóny z komnaty (${after.sounds})`);
        if (after.late.length) page.fail(`časovač komnaty doběhl až na mapě (${after.late.join(', ')} ms), hra po odchodu neuklidila`);
        if (after.running.length) page.fail(`časovač komnaty na mapě běží dál (${after.running.join(', ')} ms), hra po odchodu neuklidila`);
        if ((await page.eval(savedProgress)) !== saved) page.fail('po odchodu z komnaty se změnil uložený postup');
        if (await page.eval(() => !document.querySelector('.map') || !!document.querySelector('[role="dialog"]'))) page.fail('mapu po odchodu z komnaty vystřídalo něco jiného');
      } catch (e) {
        page.fail(e.message);
      }
    }
  },
});

/** Komnata něco přehrává nebo drží: Nápověda je na tu dobu vypnutá. Počká i na tolik nových tónů. */
async function busy(page, sounds) {
  const from = await page.eval(() => walk.sounds());
  await page.until('v komnatě se nic nezačalo dít', (n) => walk.sounds() >= n && walk.look().at === 'wait', [from + sounds]);
}

const LEAVING = [
  // Echo listuje úvodem samo: další větu by po odchodu řeklo mapě.
  ['I-7', 'uprostřed úvodu, který Echo čte', 500, async () => {}],
  ['F-3', 'uprostřed znějící písně', 2000, async (page) => {
    await page.click('.stage .btn-primary');
    await busy(page, 2);
  }],
  ['II-13', 'uprostřed přitékání', 2500, async (page) => {
    // Dvacet jedniček je nejdelší přitékání: přeteče, mine a nádoba se teprve vrací na start.
    for (const digit of '20') await page.press(digit);
    await page.click('.stage .pour');
    await busy(page, 2);
  }],
  // Klíč zůstane v masce a další písmeno se po pauze rozluští samo: nahlas a s replikou Echa.
  ['III-13', 'v pauze před písmenem, které se rozluští samo', 2000, (page) => play(page, { until: 'wait' })],
  // Hláška o typické chybě přijde, až se hráč na 2,5 s zastaví: svítí všechno až na jeden krystal.
  ['I-7', 'před hláškou o typické chybě', 3200, async (page) => {
    const bits = await page.eval(() => {
      const value = Number(document.querySelector('.demand .value')?.textContent);
      const count = document.querySelectorAll('.wall .crystal').length;
      return Array.from({ length: count }, (_, k) => k + 1).filter((k) => (value >> (count - k)) & 1);
    });
    if (bits.length < 2) throw new Error('první úloha komnaty I-7 na tuhle zkoušku nestačí');
    for (const k of bits.slice(1)) await page.click(`.wall .crystal:nth-child(${k})`);
  }],
  // Zkoumání je hotové a deska zákona teprve přijde: bez úklidu by se postavila, až je hráč na mapě.
  ['III-2', 'v pauze mezi dvěma částmi smíšené komnaty', 2000, (page) => play(page, { until: 'solved' }), '.trials .now.done:not(:last-child)'],
  ['I-1', 'mezi vyřešením a vítěznou deskou', 2000, (page) => play(page, { until: 'solved' })],
];

/** Výzva otočit telefon zmizí po 7 s sama. Na to se nečeká, časovač zapomenutý v komnatě je na mapě vidět hned. */
const ROTATE_TIP = '.rotate-tip';
const LEAVING_PHONE = [
  ['I-4', 's výzvou otočit telefon', 500, async (page) => {
    // Čeká se kratší dobu, než za jakou by výzva zmizela sama.
    const tip = (shown) => page.until(`výzva otočit telefon ${shown ? 'na šířku nepřišla' : 'na výšku nezmizela'}`, (css, want) => !!document.querySelector(css) === want, [ROTATE_TIP, shown], 2000);
    await tip(true);
    // Hráč poslechne a telefon zase vrátí: nová výzva smí mít jen jeden časovač, ten starý se ruší.
    await page.resize(PHONE_WIDE.height, PHONE_WIDE.width);
    await tip(false);
    await page.resize(PHONE_WIDE.width, PHONE_WIDE.height);
    await tip(true);
  }, ROTATE_TIP],
];

/** Kvíz otevřený na telefonu na šířku: i po otočení na výšku a zpátky je nad trámem otázka se všemi možnostmi. */
const turning = {
  name: 'kvíz po otočení telefonu 844 × 390',
  open: (game) => ({ width: 844, height: 390, touch: true, storage: storage(game, 'cs', { done: allRooms(game) }) }),
  async run(page, game, url) {
    page.where = 'I-3';
    await openRoom(page, game, url, 'I-3');
    await play(page, { until: 'quiz' });
    for (const [how, width, height] of [['na šířku', 844, 390], ['po otočení na výšku', 390, 844], ['po otočení zpátky na šířku', 844, 390]]) {
      page.where = `I-3, kvíz ${how}`;
      await page.resize(width, height);
      await page.until('okno nemá správnou velikost', (w) => innerWidth === w, [width]);
      const trouble = await page.eval(() => walk.quizInView());
      if (trouble) page.fail(trouble);
    }
  },
};

/** Klávesy v komnatě: komu patří Enter po kliknutí myší a kde je fokus při listování volnou hrou a po zavření desky. */
const keyboard = {
  name: 'Enter po kliknutí a listování klávesnicí',
  open: (game) => ({ ...DESKTOP, storage: storage(game, 'cs', { done: allRooms(game) }) }),
  async run(page, game, url) {
    const focused = () => page.eval(() => document.activeElement?.getAttribute('aria-label') ?? walk.label(document.activeElement));
    const dialog = (open) => page.until(open ? 'výsledek se neotevřel' : 'výsledek se nezavřel', (want) => !!document.querySelector('[role="dialog"]') === want, [open]);

    page.where = 'IV-1, Enter po kliknutí na vstup';
    await openRoom(page, game, url, 'IV-1');
    const input = () => page.eval(() => document.querySelector('.stage button.input').getAttribute('aria-label'));
    const before = await input();
    await page.click('.stage button.input');
    const lit = await input();
    if (lit === before) page.fail('kliknutí vstup nepřepnulo');
    await page.press('Enter');
    if ((await input()) !== lit) page.fail('Enter přepnul vstup zpátky, místo aby spustil Zkoušku');

    page.where = 'II-0, Enter po kliknutí na tlačítko mimo desku';
    await openRoom(page, game, url, 'II-0');
    const sound = () => page.eval(() => JSON.parse(localStorage.getItem('svetlo-stin.settings.v1')).sound);
    const was = await sound();
    await page.click('.level .topbar .tools .icon-btn.hide-xs');
    if ((await sound()) === was) page.fail('kliknutí zvuk nepřepnulo');
    await page.press('Enter');
    if ((await sound()) !== was) page.fail('Enter patřil hádance místo tlačítku Zvuk a potvrdil prázdnou desku');

    page.where = 'III-2, listování volnou hrou';
    await openRoom(page, game, url, 'III-2');
    await play(page);
    // Deska otevřená znovu, než stihla zmizet (mizí 200 ms): fokus je v ní a po zavření zase v komnatě.
    await page.press('Escape');
    await page.press('Enter');
    await page.until('znovu otevřená deska nemá fokus', () => !!document.querySelector('[role="dialog"]')?.contains(document.activeElement), [], 2000);
    await page.press('Escape');
    await dialog(false);
    await page.until('po zavření desky zůstal fokus jen na stránce', () => document.activeElement !== document.body, [], 2000).catch((e) => page.fail(e.message));
    const total = await page.eval(() => document.querySelectorAll('.browse .pip').length);
    for (let k = 0; k < 40 && (await focused()) !== 'Předchozí úloha'; k++) await page.press('Tab');
    for (let k = 0; k < total; k++) {
      await page.press('Enter');
      await sleep(60);
      if (await page.eval(() => !!document.querySelector('[role="dialog"]'))) return page.fail(`${k + 1}. Enter na šipce místo další úlohy otevřel výsledek`);
      if (!(await page.eval(() => !!document.activeElement?.closest('.browse')))) return page.fail(`po ${k + 1}. stisku Enter fokus opustil listování, má ho ${await focused()}`);
    }
    if ((await focused()) !== 'Úloha 1') page.fail(`na kraji listování měl fokus převzít kosočtverec první úlohy, má ho ${await focused()}`);
  },
};

/** Komnata dohraná podle ukázky kroku až k vítězné desce; výsledek je v uloženém postupu. */
async function playRoom(page, game, url, id, options) {
  page.where = id;
  await openRoom(page, game, url, id);
  await play(page, options);
  if (!(await page.eval((room) => !!JSON.parse(localStorage.getItem('svetlo-stin.progress.v1'))?.levels[room]?.seals.solved, id))) page.fail('komnata je dohraná, ale v uloženém postupu chybí');
  await reportOverflow(page);
  page.where = `${id}, ${id === 'F-3' ? 'epilog' : 'vítězná deska'}`;
  await holdsFocus(page, id === 'F-3' ? 'Epilog' : 'Vítězná deska');
}

/** Archetyp a krátká komnata, ve které se hraje. Nový archetyp sem patří také, průchod si o něj řekne. */
const ARCHETYPES = {
  altar: 'I-1',
  inscription: 'I-6',
  cascade: 'II-0',
  tide: 'II-6',
  gate: 'III-1',
  table: 'III-2',
  mask: 'III-12',
  machine: 'IV-1',
  mosaic: 'V-14',
  healer: 'V-9',
  song: 'F-0',
};

const played = ([kind, id]) => ({
  name: `hra ${id} (${kind})`,
  open: (game) => ({ ...DESKTOP, storage: storage(game, 'cs', { done: roomsBefore(game, id) }) }),
  async run(page, game, url) {
    if (!game.rooms.find((r) => r.id === id)?.parts.some((p) => p.kind === kind)) page.fail(`komnata ${id} už archetyp ${kind} nemá, vyber jinou (ARCHETYPES v scripts/pruchod.mjs)`);
    await playRoom(page, game, url, id);
    if (id !== ARCHETYPES.altar) return;
    // Jednou i cesta z desky: Escape do otevřené komnaty, Pokračovat zpátky na desku a dveřmi do další komnaty.
    await page.press('Escape');
    await page.until('Escape desku nezavřel', () => !document.querySelector('[role="dialog"]') && document.activeElement?.tagName === 'H1');
    await page.click('.actionbar .continue');
    await page.click('[role="dialog"] .actions .btn-primary');
    const next = allRooms(game)[allRooms(game).indexOf(id) + 1];
    await page.until(`dveře nevedly do komnaty ${next}`, (room) => document.querySelector('.level h1 .code')?.textContent === room && !document.querySelector('.doors, [role="dialog"]'), [next]);
  },
});

const phoneRoom = {
  name: `hra I-7 na telefonu ${PHONE.width} × ${PHONE.height}`,
  open: (game) => ({ ...PHONE, storage: storage(game, 'cs', { done: roomsBefore(game, 'I-7') }) }),
  run: (page, game, url) => playRoom(page, game, url, 'I-7'),
};

/** Poslední komnata na malém telefonu: každá úloha musí začít zadáním na obraze, i po kvízu uprostřed komnaty. */
const finale = {
  name: 'hra F-3 na telefonu 375 × 667',
  open: (game) => ({ width: 375, height: 667, touch: true, storage: storage(game, 'cs', { done: roomsBefore(game, 'F-3') }) }),
  async run(page, game, url) {
    let seen = 0;
    await playRoom(page, game, url, 'F-3', {
      onTask: async () => {
        seen += 1;
        const trouble = await page.eval(() => walk.taskInView());
        if (trouble) page.fail(`${seen}. úloha: ${trouble}`);
      },
    });
    const all = game.rooms.find((r) => r.id === 'F-3').parts.reduce((sum, p) => sum + p.tasks, 0);
    if (seen !== all) page.fail(`úloh má komnata ${all}, průchod jich poznal ${seen}`);
  },
};

const WALKS = [
  scan('cs', DESKTOP, 'dohraný postup'),
  scan('cs', PHONE, 'učitelský režim'),
  scan('en', DESKTOP, 'učitelský režim'),
  scan('en', PHONE, 'dohraný postup'),
  windows('cs'),
  windows('en'),
  leaving('odchod uprostřed děje', DESKTOP, LEAVING),
  leaving(`odchod uprostřed děje na telefonu ${PHONE_WIDE.width} × ${PHONE_WIDE.height}`, PHONE_WIDE, LEAVING_PHONE),
  turning,
  keyboard,
  finale,
  phoneRoom,
  ...Object.entries(ARCHETYPES).map(played),
  mapSizes('cs', 'nový'),
  mapSizes('cs', 'dohraný'),
  mapSizes('en', 'nový'),
  mapSizes('en', 'dohraný'),
];

/* ───────────── spuštění a úklid ───────────── */

const folder = mkdtempSync(join(tmpdir(), 'svetlo-a-stin-pruchod-'));
let browser = null;
let server = null;
/** Probíhající nebo hotový úklid: podruhé se nezačíná, jen se na něj počká. */
let cleaning = null;
let cleaned = false;

/** Zavře prohlížeč a server a smaže dočasnou složku. Volá se vždycky, i po chybě a po Ctrl+C. */
const cleanUp = () =>
  (cleaning ??= (async () => {
    await browser?.close();
    server?.closeAllConnections();
    server?.close();
    try {
      // Prohlížeč na Windows drží soubory profilu ještě chvíli po svém konci.
      rmSync(folder, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 });
    } catch (e) {
      console.log(`Dočasnou složku se nepodařilo smazat: ${folder} (${e.message})`);
    }
    cleaned = true;
  })());

async function stop(why) {
  console.log(`\nPrůchod přerušen: ${why}.`);
  await cleanUp();
  process.exit(1);
}
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => void stop(`signál ${signal}`));
process.on('uncaughtException', (e) => void stop(e.message));
// Kdyby proces skončil jinudy než přes cleanUp, prohlížeč po něm nezůstane.
process.on('exit', () => {
  if (cleaned) return;
  browser?.kill();
  rmSync(folder, { recursive: true, force: true });
});

const seconds = (ms) => `${(ms / 1000).toFixed(1).replace('.', ',')} s`;

/** Co neprošlo, po řádcích: stejná chyba na víc místech je jeden řádek se seznamem míst. */
function summary(problems) {
  const places = new Map();
  for (const { where, what } of problems) places.set(what, (places.get(what) ?? new Set()).add(where));
  return [...places].map(([what, where]) => {
    const list = [...where].filter(Boolean);
    const more = list.length > 6 ? ` a dalších ${list.length - 6}` : '';
    return `${list.length ? `${list.slice(0, 6).join('; ')}${more}: ` : ''}${what}`;
  });
}

async function main() {
  const began = Date.now();
  const wanted = process.argv.slice(2).map((w) => w.toLowerCase());
  const list = WALKS.filter((w) => !wanted.length || wanted.some((word) => w.name.toLowerCase().includes(word)));
  if (!list.length) throw new Error(`Žádný průchod se nejmenuje „${wanted.join(' ')}“. Na výběr: ${WALKS.map((w) => w.name).join('; ')}.`);

  const game = await readGame();
  const missing = [...new Set(game.rooms.flatMap((r) => r.parts.map((p) => p.kind)))].filter((kind) => !ARCHETYPES[kind]);
  if (missing.length) throw new Error(`Průchod nehraje žádnou komnatu archetypu ${missing.join(', ')}. Doplň ji do ARCHETYPES v scripts/pruchod.mjs.`);

  mkdirSync(join(folder, 'profil'));
  await buildGame(folder);
  server = await serve(folder);
  const address = `http://127.0.0.1:${server.address().port}`;
  browser = new Browser(join(folder, 'profil'));
  await browser.start();
  console.log(`Průchod hrou: ${browser.version}, hra sestavená za ${seconds(Date.now() - began)}.\n`);

  let failed = 0;
  const queue = [...list];
  const worker = async () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
      const start = Date.now();
      let page = null;
      /** Stránka se ani neotevřela: není to chyba hry, ale průchod neproběhl. */
      let closed = [];
      try {
        page = await Page.open(browser, { seed: SEED, ...item.open(game) });
        await item.run(page, game, `${address}/${item.dev ? 'vyvoj' : 'vydani'}/`);
      } catch (e) {
        if (page) page.fail(e.message);
        else closed = [{ where: 'prohlížeč', what: e.message }];
      }
      // Skript se mezitím přerušil: prohlížeč zmizel uprostřed průchodu a to není chyba hry.
      if (cleaning) return;
      await page?.close().catch(() => {});
      const problems = summary(page?.problems ?? closed);
      if (problems.length) failed += 1;
      console.log(`${problems.length ? 'CHYBA     ' : 'v pořádku '} ${item.name} (${seconds(Date.now() - start)})`);
      for (const p of problems.slice(0, 12)) console.log(`            ${p.replaceAll('\n', '\n              ')}`);
      if (problems.length > 12) console.log(`            … a dalších ${problems.length - 12}`);
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));
  if (cleaning) return 1;
  console.log(failed ? `\nNeprošlo ${failed} z ${list.length} průchodů (${seconds(Date.now() - began)}).` : `\nVšechno prošlo: průchodů ${list.length}, ${seconds(Date.now() - began)}.`);
  return failed ? 1 : 0;
}

const limit = setTimeout(() => void stop(`nedoběhl do ${LIMIT_MS / 60_000} minut`), LIMIT_MS);
let code = 1;
try {
  code = await main();
} catch (e) {
  // Chyba sestavení nese i cestu voláními uvnitř Vite: do výpisu patří jen to, co je špatně.
  console.log(`Průchod se nepovedlo spustit nebo dokončit: ${e.message.replace(/\n\s+at .*/g, '')}`);
} finally {
  clearTimeout(limit);
  await cleanUp();
}
process.exit(code);
