/**
 * Pomocníci průchodu, kteří běží přímo ve stránce hry. browser.mjs vloží funkci install před skripty hry při
 * každém načtení stránky, proto v ní musí být všechno, co potřebuje (nic zvenku nevidí). Připraví uložený
 * postup, ustálí náhodu, zapisuje tóny a časovače a pod jménem walk nabídne měření pro scripts/pruchod.mjs.
 */
export function install({ storage, seed }) {
  if (!location.protocol.startsWith('http')) return;

  // Uložený postup a nastavení: jen před prvním načtením, pak už si úložiště vede hra sama.
  if (!sessionStorage.getItem('pruchod')) {
    sessionStorage.setItem('pruchod', 'ano');
    for (const [key, value] of Object.entries(storage)) localStorage.setItem(key, value);
  }

  // Losování se semínkem: stejné úlohy při každém spuštění, takže chyba jde zopakovat.
  const seeded = (from) => {
    let state = from >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const draw = seeded(seed);
  // Prach v pozadí losuje i při kreslení a snímků je pokaždé jiný počet: má svou řadu, ať neposune úlohy.
  const dust = seeded(seed + 1);
  let drawing = false;
  Math.random = () => (drawing ? dust() : draw());
  const nextFrame = window.requestAnimationFrame;
  window.requestAnimationFrame = (fn) =>
    nextFrame.call(window, (time) => {
      drawing = true;
      try {
        fn(time);
      } finally {
        drawing = false;
      }
    });

  /* ───────────── tóny a časovače (odchod z komnaty) ───────────── */

  /** Kolik tónů zaznělo od načtení a kolik jich přišlo až po odchodu z komnaty. */
  let sounds = 0;
  let lateSounds = 0;
  /** Odešel už hráč z hlídané komnaty? Null = nehlídá se nic. */
  let left = null;
  /** Časovače založené v komnatě, které ještě neskončily, a ty, které doběhly až po odchodu. */
  const running = new Map();
  const late = [];
  /** Na co komnata čekala při posledním kliknutí, tedy ve chvíli odchodu, a byl v ní ještě vidět zkoušený děj? */
  let atClick = { waits: [], there: false };

  const start = AudioScheduledSourceNode.prototype.start;
  AudioScheduledSourceNode.prototype.start = function (...args) {
    sounds += 1;
    if (left) lateSounds += 1;
    return start.apply(this, args);
  };
  const real = { setTimeout: window.setTimeout, clearTimeout: window.clearTimeout, setInterval: window.setInterval, clearInterval: window.clearInterval };
  for (const [set, clear, once] of [['setTimeout', 'clearTimeout', true], ['setInterval', 'clearInterval', false]]) {
    window[set] = (fn, ms = 0, ...args) => {
      // Časovač na 0 ms si po každém kliknutí zakládá sám Svelte (events.js) a s komnatou nesouvisí.
      const inRoom = left === false && ms > 0;
      const id = real[set].call(window, () => {
        if (once) running.delete(id);
        if (inRoom && left) late.push(ms);
        fn(...args);
      }, ms);
      if (inRoom) running.set(id, { ms, once });
      return id;
    };
    window[clear] = (id) => {
      running.delete(id);
      real[clear].call(window, id);
    };
  }

  /**
   * Volá se na mapě: zapisuje časovače komnaty, do které hráč vejde. Až komnata ze stránky zmizí, začne „potom“.
   * Výběr sign je prvek, který má v komnatě být ještě ve chvíli odchodu (null = nezáleží na tom).
   */
  function watchRoom(sign = null) {
    left = false;
    running.clear();
    late.length = 0;
    lateSounds = 0;
    // Zapíše se dřív, než klik dostane hra: ta už při odchodu časovače uklízí.
    const click = () => (atClick = { waits: [...running.values()].filter((t) => t.once).map((t) => t.ms), there: !sign || !!document.querySelector(sign) });
    addEventListener('click', click, true);
    let entered = false;
    const watch = new MutationObserver(() => {
      if (document.querySelector('.level')) entered = true;
      else if (entered) {
        left = true;
        watch.disconnect();
        removeEventListener('click', click, true);
      }
    });
    watch.observe(document.body, { childList: true, subtree: true });
  }

  /* ───────────── co je vidět ───────────── */

  const frame = () => new Promise((done) => requestAnimationFrame(done));
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
  };
  /** Prvek slovy pro hlášku: značka, třída a popisek. */
  function label(el) {
    if (!el || el === document.body) return 'jen stránka sama';
    const text = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim();
    const cls = (el.getAttribute('class') ?? '').split(/\s+/).find((c) => c && !/^s(velte)?-/.test(c));
    return `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ''}${text ? ` „${text.length > 40 ? `${text.slice(0, 40)}…` : text}“` : ''}`;
  }
  /** Horní hrana toho, co drží dole přes obsah: trám a Echo nad ním (totéž počítá src/ui/reveal.ts). */
  const dockTop = () => Math.min(innerHeight, ...[...document.querySelectorAll('[data-dock]')].map((el) => el.getBoundingClientRect()).filter((r) => r.height > 0).map((r) => r.top));

  /**
   * Veze prvek nějaká animace (přílet okna nebo desky)? Počítá se i její zpožděný začátek: prvek se zatím nehýbe,
   * ale klik zamířený před rozjezdem by ho minul. Nekonečné animace (pulz zvýrazněného prvku) nevadí.
   */
  const carried = (el) =>
    document.getAnimations().some(({ effect, playState }) => {
      if (playState !== 'running' || effect?.pseudoElement || !effect?.target?.contains(el)) return false;
      return effect.getComputedTiming().endTime !== Infinity && effect.getKeyframes().some((k) => 'transform' in k || 'translate' in k);
    });

  /**
   * Do kdy hra nejspíš plynule posouvá stránku (kvíz do obrazu). Posun se rozjíždí pomalu a prvních pár snímků
   * stránka stojí: prvek by vypadal, že je v klidu. Konec ohlásí scrollend, posun na místě ho ale nepošle.
   */
  let glides = 0;
  const scrollBy = window.scrollBy;
  window.scrollBy = function (...args) {
    if (args[0]?.behavior === 'smooth') glides = performance.now() + 700;
    return scrollBy.apply(this, args);
  };
  addEventListener('scrollend', () => (glides = 0));

  /** Počká, až se prvek přestane hýbat (přílet desky, plynulý posun stránky). */
  async function still(el) {
    let last = '';
    for (let k = 0, same = 0; k < 150 && same < 3; k++) {
      const r = el.getBoundingClientRect();
      const now = [r.left, r.top, r.width, r.height].map(Math.round).join();
      same = now === last && !carried(el) && performance.now() > glides ? same + 1 : 0;
      last = now;
      await frame();
    }
  }

  /** První viditelný prvek podle výběru, případně jen ten, který obsahuje daný text. */
  const find = (css, text) => [...document.querySelectorAll(css)].find((el) => visible(el) && (text === null || el.textContent.includes(text)));

  /** Označí prvek jménem, ať ho najde výběr [data-walk="jméno"]: ne všechno ve hře má vlastní třídu. */
  function tag(name, el) {
    document.querySelectorAll(`[data-walk="${name}"]`).forEach((old) => old.removeAttribute('data-walk'));
    el?.setAttribute('data-walk', name);
    return !!el;
  }

  /** Kam kliknout, aby klik dostal právě tenhle prvek. Vyhodí chybu, když ho něco zakrývá nebo na stránce není. */
  async function aim(css, text = null) {
    const until = performance.now() + 6000;
    let trouble = '';
    while (performance.now() < until) {
      const el = find(css, text);
      const what = `${css}${text === null ? '' : ` s textem „${text}“`}`;
      if (!el) trouble = `na stránce není ${what}`;
      else if (el.disabled) trouble = `${label(el)} nejde stisknout (je vypnuté)`;
      else {
        await still(el);
        const inDock = !!el.closest('[data-dock], [role="dialog"]');
        const middle = () => {
          const r = el.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        };
        // S rezervou: prvek napůl za dolním okrajem má střed těsně na hraně a klik by tam už nic nezasáhl.
        const EDGE = 8;
        const free = ({ x, y }) => x >= EDGE && x <= innerWidth - EDGE && y >= EDGE && y <= (inDock ? innerHeight : dockTop()) - EDGE;
        if (!free(middle())) {
          el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
          await still(el);
        }
        const at = middle();
        const hit = document.elementFromPoint(at.x, at.y);
        if (hit && (el === hit || el.contains(hit))) return at;
        if (el.isConnected) trouble = hit ? `${label(el)} zakrývá ${label(hit)}` : `${label(el)} je mimo obraz`;
      }
      await frame();
    }
    throw new Error(trouble);
  }

  /**
   * Co přetéká do strany. Hra má na kořeni overflow-x: clip, takže šířka stránky nic neprozradí: měří se
   * ovládání a texty. Co leží v ploše, která se posouvá nebo ořezává sama, přetékat smí.
   */
  function overflow(width) {
    const out = [];
    if (innerWidth > width || document.documentElement.scrollWidth > width) out.push(`stránka je široká ${Math.max(innerWidth, document.documentElement.scrollWidth)} px`);
    for (const el of document.querySelectorAll('button, input, select, a, h1, h2, h3, p, li, label, th, td, code, strong')) {
      const r = el.getBoundingClientRect();
      if ((r.right <= width + 1 && r.left >= -1) || !visible(el) || el.closest('.visually-hidden, [aria-hidden="true"]')) continue;
      let box = el.parentElement;
      while (box && box !== document.body && !box.matches('.app') && getComputedStyle(box).overflowX === 'visible') box = box.parentElement;
      if (box && box !== document.body && !box.matches('.app')) continue;
      out.push(`${label(el)} přetéká do strany (${Math.round(r.left)} až ${Math.round(r.right)} px z ${width})`);
    }
    return out.slice(0, 3);
  }

  /** Je Echo v komnatě vidět? Null = ano, jinak co je špatně. */
  function echo() {
    const bubble = document.querySelector('.echo .bubble');
    if (!bubble || !visible(bubble)) return 'Echo není vidět';
    if (!bubble.querySelector('.text')?.textContent.trim()) return 'Echo mlčí';
    const r = bubble.getBoundingClientRect();
    if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) return `Echo je mimo obraz (${[r.left, r.top, r.right, r.bottom].map(Math.round).join(', ')})`;
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return bubble.contains(hit) ? null : `Echo zakrývá ${label(hit)}`;
  }

  /** Záložky pater na mapě: střed každé je na obraze, dotek v něm patří jí a celá záložka leží na pergamenu. */
  function tabs() {
    const out = [];
    const sheet = document.querySelector('.sheet').getBoundingClientRect();
    for (const tab of document.querySelectorAll('.floors .floor')) {
      const r = tab.getBoundingClientRect();
      const over = Math.round(Math.max(sheet.left - r.left, r.right - sheet.right));
      if (over > 0) out.push(`záložka ${label(tab)} přečnívá přes okraj mapy o ${over} px`);
      const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
      if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) {
        out.push(`střed záložky ${label(tab)} je mimo obraz (${Math.round(x)}, ${Math.round(y)})`);
        continue;
      }
      const hit = document.elementFromPoint(x, y);
      if (!tab.contains(hit)) out.push(`záložku ${label(tab)} zakrývá ${label(hit)}`);
    }
    return out;
  }

  /* ───────────── hra podle ukázky kroku ───────────── */

  /** Zadání úlohy, která je právě na desce. */
  const task = () => document.querySelector('.stage .task-text')?.textContent.replace(/\s+/g, ' ').trim() ?? '';

  /** Prvek zvýrazněný ukázkou kroku: přednost má přímá volba (nabídka run a zdrojů) před kamenem, který se jen otáčí. */
  function marked() {
    const all = [...document.querySelectorAll('.stage .highlight, .stage .hl')].filter((el) => el.matches('button') && !el.disabled && visible(el));
    return all.find((el) => el.closest('.choices, .seat-pick')) ?? all[0] ?? null;
  }

  /**
   * Co je v komnatě na řadě: board = přišla vítězná deska nebo epilog, quiz, solved = hotovo a deska teprve přijde,
   * wait = pauza po úloze, zpěv nebo přitékání, play = hráč je na tahu.
   */
  function look() {
    // Kodex a Nastavení leží mimo main, uvnitř je jen vítězná deska a epilog.
    if (document.querySelector('main [role="dialog"]')) return { at: 'board' };
    const hint = document.querySelector('.hint-btn');
    if (document.querySelector('.stage .quiz')) return { at: 'quiz', answered: !!document.querySelector('.quiz .opt.right') };
    if (!hint || hint.disabled) return { at: 'solved' };
    const level = Number(hint.querySelector('.count').textContent[0]);
    const mark = marked();
    if (mark) {
      tag('step', mark);
      return { at: 'play', level, step: true, task: task() };
    }
    if (hint.getAttribute('aria-disabled') === 'true' && (level < 3 || !document.querySelector('.stage .btn-primary:not(:disabled)'))) return { at: 'wait', level };
    return { at: 'play', level, step: false, reading: reading(), task: task() };
  }

  /** Čtení nápisu: co je na krystalech, tedy co patří na kotouče. Null, když se zrovna nečte. */
  function reading() {
    const wheels = document.querySelectorAll('.reader .dial .wheel').length;
    const crystals = [...document.querySelectorAll('.wall.reading .crystal')];
    if (!wheels || !crystals.length) return null;
    const value = crystals.reduce((sum, c) => sum * 2 + (c.classList.contains('on') ? 1 : 0), 0);
    const radix = document.querySelector('.reader .dial.glyphs') ? 16 : 10;
    const now = [...document.querySelectorAll('.reader .dial [role="spinbutton"]')].map((d) => Number(d.getAttribute('aria-valuenow')));
    return { want: [...value.toString(radix).padStart(wheels, '0')].map((d) => parseInt(d, radix)), now, radix };
  }

  /** Leží prvek celý mezi horním okrajem a trámem a nic ho nezakrývá? Null = v pořádku, jinak co je špatně. */
  function inView(el, what) {
    const r = el.getBoundingClientRect();
    if (r.top < 0 || r.bottom > dockTop() + 1) return `${what} není na obraze (výška ${Math.round(r.top)} až ${Math.round(r.bottom)} px, vidět je 0 až ${Math.round(dockTop())})`;
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return el.contains(hit) ? null : `${what} zakrývá ${label(hit)}`;
  }

  /** Zadání na začátku úlohy. Null = je vidět. */
  async function taskInView() {
    const el = document.querySelector('.stage .task-text');
    if (!el) return 'zadání na stránce není';
    await still(el);
    return inView(el, `zadání „${task()}“`);
  }

  /** Kvíz, který čeká na odpověď: otázka a každá možnost. Null = všechno je vidět. */
  async function quizInView() {
    const question = document.querySelector('.stage .quiz .question');
    const options = [...document.querySelectorAll('.stage .quiz .opt')];
    if (!question || !options.length) return 'kvíz na stránce není';
    await still(question);
    const said = (el) => `„${el.textContent.replace(/\s+/g, ' ').trim()}“`;
    return inView(question, `otázka ${said(question)}`) ?? options.map((el) => inView(el, `možnost ${said(el)}`)).find(Boolean) ?? null;
  }

  window.walk = {
    aim,
    overflow,
    echo,
    tabs,
    look,
    task,
    taskInView,
    quizInView,
    label,
    tag,
    watchRoom,
    /** Kolik tónů už zaznělo. */
    sounds: () => sounds,
    /**
     * Odchod z komnaty: na co čekala, když hráč klikl na cestu ven (délky časovačů v ms, bez opakovaných), jestli
     * v ní zkoušený děj ještě byl, a co se stalo potom: tóny, časovače, které doběhly, a ty, které běží dál.
     */
    afterRoom: () => ({ ...atClick, sounds: lateSounds, late: [...late], running: [...running.values()].map((t) => t.ms) }),
  };
}
