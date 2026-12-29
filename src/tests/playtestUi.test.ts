/**
 * Rozhraní podle playtestu se třídou (24. 11. 2026, 18 žáků ve dvou skupinách, každá jednu
 * hodinu po 45 minutách, hra 0.4.6; záznam v docs/PLAYTEST.md):
 * - vítězná deska po bráně patra: na místě Další komnaty (styl i fokus) je vždy Další patro a Hlubší
 *   síně jsou odbočka ve vlastním rámu nad řadou tlačítek (žáci tlačítko na tom místě mačkali zvykem);
 *   závěrečná karta posledního patra má stejnou odbočku;
 * - přehled třídy zvýrazní komnatu podle podílu žáků, ne podle průměru (vzor I-8 a II-3 z playtestu
 *   na syntetických datech, skutečné soubory žáků test nepoužívá);
 * - karta patra pro učitele: odhad času patra I z playtestu, ostatní patra odhad bez měření.
 * Komponenty se vykreslí na serveru (svelte/server). Akce use:autofocus se tam nespustí, proto
 * fokus test hledá ve zdrojích komponent.
 * Původně v047rozhrani.test.ts (verze 0.4.7, úpravy z playtestu se třídou).
 */
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import playtest from '../../docs/PLAYTEST.md?raw';
import readme from '../../README.md?raw';
import { deepLine } from '../content/ending';
import { ACTS, advancedRooms, gateOf, getLevel } from '../content/levels';
import { TEACHER_FLOORS } from '../content/teacher';
import { forbiddenIn } from '../content/textRules';
import DeepBranch from '../ui/altar/DeepBranch.svelte';
import deepSrc from '../ui/altar/DeepBranch.svelte?raw';
import EndCard from '../ui/altar/EndCard.svelte';
import endCardSrc from '../ui/altar/EndCard.svelte?raw';
import LevelComplete from '../ui/altar/LevelComplete.svelte';
import levelCompleteSrc from '../ui/altar/LevelComplete.svelte?raw';
import type { LevelResult } from '../game/archetypes/baseGame.svelte.ts';
import { RETRIES, isTroublesome, roomSummaries, troubleNotes, troubles, type RoomSummary, type Student } from '../game/teacher/classOverview';
import { LAYOUT } from '../game/progress/migrate';
import type { ProgressData } from '../game/progress/progress.svelte.ts';
import type { RoomStats } from '../game/progress/roomStats';

const LAST = ACTS[ACTS.length - 1];
/** Hlubší síň, kam vede odbočka z brány posledního patra; rozestavěné patro ji ještě nemá. */
const LAST_HALL = advancedRooms(LAST)[0]?.id ?? null;
const result: LevelResult = { moves: 4, par: 4, hintsUsed: 0, stepHints: 0, quizMistakes: 0, seals: { solved: true, skill: true, pure: true } };
const noop = () => {};

/** Text vykreslené komponenty bez značek. */
const textOf = (html: string) =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Tlačítka v kusu HTML: třídy a text. */
const buttons = (html: string) =>
  [...html.matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)].map((m) => ({
    cls: /class="([^"]*)"/.exec(m[1])?.[1].split(/\s+/) ?? [],
    text: textOf(m[2]),
  }));

/** Řada hlavních tlačítek desky (div.actions obsahuje jen tlačítka). */
const actionsOf = (html: string) => /<div class="actions[^"]*">([\s\S]*?)<\/div>/.exec(html)?.[1] ?? '';
/** Rám odbočky do Hlubších síní. */
const branchOf = (html: string) => /<div class="deep[^"]*" role="group"[\s\S]*?<\/button>(?:\s|<!--[^>]*-->)*<\/div>/.exec(html)?.[0] ?? '';

/** Vítězná deska brány patra s daty, jaká předává Level.svelte. */
function gateBoard(k: number, deepId = advancedRooms(ACTS[k])[0].id): string {
  const act = ACTS[k];
  return render(LevelComplete, {
    props: {
      level: getLevel(gateOf(act))!,
      result,
      lines: ['Brána je otevřená.'],
      kodex: null,
      hasNext: true,
      floorDone: { numeral: act.numeral, next: ACTS[k + 1].title },
      nextFloor: true,
      onDeep: noop,
      deepId,
      onNext: noop,
      onMap: noop,
      onReplay: noop,
      onBack: noop,
    },
  }).body;
}

/** Tlačítka v kódu komponenty, na kterých je use:autofocus (vnitřek tlačítka). */
const focusedButtons = (src: string) => [...src.matchAll(/<button[^>]*use:autofocus[^>]*>([\s\S]*?)<\/button>/g)].map((m) => m[1].trim());
/** Značky <DeepBranch …> v kódu komponenty. */
const branchTags = (src: string) => [...src.matchAll(/<DeepBranch\b[^>]*>/g)].map((m) => m[0]);

describe('vítězná deska po bráně patra: Další patro na obvyklém místě, Hlubší síně jako odbočka', () => {
  it('po bráně patra I má hlavní styl a místo Další komnaty tlačítko Další patro, odbočka je mimo řadu tlačítek', () => {
    const html = gateBoard(0);
    const row = buttons(actionsOf(html));
    expect(row.map((b) => b.text)).toEqual(['Zpět do komnaty', 'Hrát znovu', 'Mapa', 'Další patro']);
    expect(row.filter((b) => b.cls.includes('btn-primary')).map((b) => b.text)).toEqual(['Další patro']);
    expect(row.some((b) => b.text.includes('Hlubších'))).toBe(false);

    // Stejné místo a styl jako Další komnata na běžné desce.
    const plain = render(LevelComplete, {
      props: { level: getLevel('I-3')!, result, lines: [], kodex: null, hasNext: true, floorDone: null, onNext: noop, onMap: noop, onReplay: noop, onBack: noop },
    }).body;
    const plainRow = buttons(actionsOf(plain));
    expect(plainRow.map((b) => b.text)).toEqual(['Zpět do komnaty', 'Hrát znovu', 'Mapa', 'Další komnata']);
    expect(row.map((b) => b.cls)).toEqual(plainRow.map((b) => b.cls));

    // Odbočka: vlastní rám nad tlačítky, s glyfem, větou a tlačítkem bez hlavního stylu.
    const branch = branchOf(html);
    expect(branch).not.toBe('');
    expect(html.indexOf(branch)).toBeLessThan(html.indexOf('<div class="actions'));
    expect(branch).toContain('<svg');
    expect(textOf(branch)).toBe('Odbočka Otevřely se Hlubší síně patra I: nepovinné komnaty pro zvídavé. Do Hlubších síní');
    const [deepBtn] = buttons(branch);
    expect(deepBtn.text).toBe('Do Hlubších síní');
    expect(deepBtn.cls).not.toContain('btn-primary');
    expect(buttons(html).filter((b) => b.text === 'Do Hlubších síní')).toHaveLength(1);

    // Pod deskou se věta o Hlubších síních neopakuje.
    const text = textOf(html);
    expect(text).toContain(`Brána patra I je otevřená. Schody vedou dál: ${ACTS[1].title}.`);
    expect(text).not.toContain('Otevřely se i Hlubší síně');
    expect(forbiddenIn(text)).toEqual([]);
  });

  it('platí pro bránu každého patra, které vede dál', () => {
    for (let k = 0; k < ACTS.length - 1; k++) {
      const html = gateBoard(k);
      const row = buttons(actionsOf(html));
      expect(row.at(-1), ACTS[k].numeral).toEqual({ cls: expect.arrayContaining(['btn', 'btn-primary']), text: 'Další patro' });
      expect(row.some((b) => b.text.includes('Hlubších')), ACTS[k].numeral).toBe(false);
      expect(textOf(branchOf(html)), ACTS[k].numeral).toContain(`Otevřely se Hlubší síně patra ${ACTS[k].numeral}: nepovinné komnaty pro zvídavé.`);
    }
  });

  it('fokus má na desce Další patro, odbočka ho nedostane', () => {
    // Akce use:autofocus se na serveru nespustí: hledá se ve zdroji, na kterém tlačítku je.
    const focused = focusedButtons(levelCompleteSrc);
    expect(focused).toContain("{nextFloor ? tr('Další patro') : tr('Další komnata')}");
    expect(focused.some((b) => b.includes('Hlubších'))).toBe(false);
    const tags = branchTags(levelCompleteSrc);
    expect(tags).toHaveLength(1);
    expect(tags[0]).not.toMatch(/\bfocus\b/);
    // Odbočka si fokus vezme, jen když o to komponenta požádá.
    expect(deepSrc).toContain('use:autofocus={focus}');
    expect(deepSrc).toMatch(/focus = false/);
  });

  it('glyf na dveřích odbočky je glyf Hlubší síně, kam vede', () => {
    const lit = (html: string) => (branchOf(html).match(/class="[^"]*\blit\b/g) ?? []).length;
    // I-8 = 1000 (svítí jen horní strana), I-9 = 1001 (horní a levá).
    expect(lit(gateBoard(0, 'I-8'))).toBe(1);
    expect(lit(gateBoard(0, 'I-9'))).toBe(2);
  });

  it('brána posledního patra: na desce jen Dál, odbočka čeká na závěrečné kartě', () => {
    const html = render(LevelComplete, {
      props: {
        level: getLevel(gateOf(LAST))!,
        result,
        lines: [],
        kodex: null,
        hasNext: false,
        floorDone: { numeral: LAST.numeral, next: LAST.nextAct?.title ?? null },
        onDeep: noop,
        deepId: LAST_HALL,
        onEnd: noop,
        onNext: noop,
        onMap: noop,
        onReplay: noop,
        onBack: noop,
      },
    }).body;
    expect(branchOf(html)).toBe('');
    expect(buttons(actionsOf(html)).filter((b) => b.cls.includes('btn-primary')).map((b) => b.text)).toEqual(['Dál']);
  });

  it('závěrečná karta: stejná odbočka s větou o Srdci, fokus na ní (základní cesta končí)', () => {
    const html = render(EndCard, { props: { level: getLevel(gateOf(LAST))!, onDeep: noop, deepId: LAST_HALL, onMap: noop, onBack: noop } }).body;
    const branch = branchOf(html);
    expect(textOf(branch)).toBe(`Odbočka ${deepLine(LAST)} Do Hlubších síní`);
    expect(html.indexOf(branch)).toBeLessThan(html.indexOf('<div class="actions'));
    expect(buttons(actionsOf(html)).map((b) => b.text)).toEqual(['Zpět k výsledku', 'Mapa']);
    // Věta o Hlubších síních je jen v odbočce, ne ještě jednou pod replikou Echa.
    expect(html.split(deepLine(LAST))).toHaveLength(2);
    const tags = branchTags(endCardSrc);
    expect(tags).toHaveLength(1);
    expect(tags[0]).toMatch(/\bfocus\b/);
    expect(focusedButtons(endCardSrc).some((b) => b.includes('Hlubších'))).toBe(false);

    // Bez Hlubších síní zůstává hlavním tlačítkem Zpět na mapu.
    const plain = render(EndCard, { props: { level: getLevel(gateOf(LAST))!, onMap: noop, onBack: noop } }).body;
    expect(branchOf(plain)).toBe('');
    expect(buttons(actionsOf(plain)).filter((b) => b.cls.includes('btn-primary')).map((b) => b.text)).toEqual(['Zpět na mapu']);
  });

  it('odbočka sama: skupina pojmenovaná větou, tlačítko s textem', () => {
    const html = render(DeepBranch, { props: { text: 'Otevřely se Hlubší síně patra II: nepovinné komnaty pro zvídavé.', glyph: 24, onDeep: noop } }).body;
    const id = /aria-labelledby="([^"]+)"/.exec(html)?.[1];
    expect(id).toBeTruthy();
    expect(html).toContain(`id="${id}"`);
    expect(buttons(html).map((b) => b.text)).toEqual(['Do Hlubších síní']);
  });
});

/** Syntetický žák: jméno je jen pořadí, zápis jen v jedné komnatě. */
function pupil(k: number, room: string, st: Partial<RoomStats>): Student {
  const stats: RoomStats = { entered: 1, solved: 0, extra: 0, hints: 0, stepHints: 0, quizMistakes: 0, ...st };
  const data: ProgressData = {
    version: 1,
    layout: LAYOUT,
    name: `Žák ${k}`,
    levels: stats.solved > 0 ? { [room]: { seals: { solved: true, skill: stats.extra === 0, pure: stats.stepHints === 0 } } } : {},
    stats: { [room]: stats },
    kodex: [],
    seen: [],
  };
  return { name: data.name, file: `zak-${k}.json`, data };
}
/** Žák, který do komnaty nevstoupil (prázdný postup). */
const absent = (k: number): Student => ({
  name: `Žák ${k}`,
  file: `zak-${k}.json`,
  data: { version: 1, layout: LAYOUT, name: `Žák ${k}`, levels: {}, stats: {}, kodex: [], seen: [] },
});
const summary = (room: string, cls: Student[]): RoomSummary => roomSummaries(cls, [getLevel(room)!])[0];

describe('přehled třídy: zvýraznění podle podílu žáků', () => {
  it('vzor I-8 z playtestu: jeden žák s 16 ukázkami kroku komnatu nezvýrazní', () => {
    const cls = [
      pupil(1, 'I-8', { solved: 1, stepHints: 16, extra: 9 }),
      // Jeden odskočil na mapu a vrátil se, dva komnatu dohráli znovu kvůli pečeti.
      pupil(2, 'I-8', { entered: 2, solved: 1 }),
      pupil(3, 'I-8', { entered: 2, solved: 2, extra: 2 }),
      pupil(4, 'I-8', { entered: 3, solved: 3 }),
      ...Array.from({ length: 11 }, (_, k) => pupil(5 + k, 'I-8', { solved: 1, extra: k % 4 === 0 ? 1 : 0 })),
      absent(16),
      absent(17),
      absent(18),
    ];
    const r = summary('I-8', cls);
    expect(r).toMatchObject({ reached: 15, solved: 15, unfinished: 0, stuck: 0, retried: 0, hinted: 1 });
    // Průměr 1,07 ukázky: staré pravidlo (průměr aspoň 1) by komnatu zvýraznilo.
    expect(r.stepHints).toBeCloseTo(16 / 15, 5);
    expect(troubles(r)).toEqual([]);
    expect(isTroublesome(r)).toBe(false);
  });

  it('vzor II-3 z playtestu: 4 z 9 skončili hodinu v komnatě, dva vstoupili 7× a 10×; zvýrazněná', () => {
    const cls = [
      ...Array.from({ length: 3 }, (_, k) => pupil(1 + k, 'II-3', { solved: 1, extra: k })),
      // Dva vstoupili 7× a 10× a komnatu nakonec dohráli (docs/PLAYTEST.md, kap. 11.2 a 11.3).
      pupil(4, 'II-3', { entered: 7, solved: 1, stepHints: 2, extra: 6 }),
      pupil(5, 'II-3', { entered: 10, solved: 1, extra: 9 }),
      // Čtyři rozehráli komnatu na konci hodiny.
      pupil(6, 'II-3', {}),
      pupil(7, 'II-3', { stepHints: 1 }),
      pupil(8, 'II-3', {}),
      pupil(9, 'II-3', {}),
      ...Array.from({ length: 9 }, (_, k) => absent(10 + k)),
    ];
    const r = summary('II-3', cls);
    expect(r).toMatchObject({ reached: 9, solved: 5, unfinished: 4, stuck: 0, retried: 2, hinted: 2 });
    // Staré pravidlo komnatu nezvýraznilo: nikdo se nezasekl (bloudící komnatu dohráli) a průměr
    // ukázek je pod jednou. Bloudění 2 z 9 je nad pětinou, i když komnatu nakonec dohráli.
    expect(r.stepHints).toBeLessThan(1);
    expect(troubles(r)).toEqual(['retries']);
    expect(isTroublesome(r)).toBe(true);
    expect(troubleNotes(r)).toEqual([`${RETRIES} a více pokusů: 2 z 9`]);
    // I kdyby oba bloudící komnatu nedohráli, zvýrazní ji bloudění (zaseknutí 2 z 9 je pod třetinou).
    const lost = summary('II-3', [...cls.slice(0, 3), pupil(4, 'II-3', { entered: 7 }), pupil(5, 'II-3', { entered: 10 }), ...cls.slice(5)]);
    expect(lost).toMatchObject({ solved: 3, stuck: 2, retried: 2 });
    expect(troubles(lost)).toEqual(['retries']);
  });

  it('ukázka kroku: rozhoduje aspoň třetina žáků, kteří vstoupili, a aspoň dva', () => {
    const room = (hinted: number, reached: number) =>
      summary('II-5', Array.from({ length: reached }, (_, k) => pupil(k, 'II-5', { solved: 1, stepHints: k < hinted ? 1 : 0 })));
    expect(troubles(room(3, 9))).toEqual(['hints']);
    expect(troubles(room(2, 9))).toEqual([]);
    expect(troubleNotes(room(3, 9))).toEqual(['ukázka kroku: 3 z 9']);
    // Jediný žák nestačí, ani když do komnaty vstoupili jen dva.
    expect(troubles(room(1, 2))).toEqual([]);
    expect(troubles(room(2, 2))).toEqual(['hints']);
  });

  it('zaseknutí: aspoň třetina otevřela komnatu aspoň dvakrát a nedokončila', () => {
    const cls = [pupil(1, 'I-6', { entered: 2 }), pupil(2, 'I-6', { entered: 2 }), ...Array.from({ length: 4 }, (_, k) => pupil(3 + k, 'I-6', { solved: 1 }))];
    const r = summary('I-6', cls);
    expect(r).toMatchObject({ reached: 6, stuck: 2, retried: 0 });
    expect(troubles(r)).toEqual(['stuck']);
    expect(troubleNotes(r)).toEqual(['zaseklo se: 2 z 6']);
    // Konec hodiny (K-I-07): všichni v komnatě jednou, nikdo nedokončil, nic se nezvýrazní.
    expect(isTroublesome(summary('I-6', Array.from({ length: 10 }, (_, k) => pupil(k, 'I-6', {}))))).toBe(false);
  });

  it(`opakované pokusy: dokončená opakování se odečtou, ${RETRIES} pokusy bez dokončení už jsou bloudění`, () => {
    const r = summary('I-5', [
      // Čtyřikrát vstoupil a třikrát dokončil (pečetě): neplatí za bloudění.
      pupil(1, 'I-5', { entered: 4, solved: 3 }),
      // Třikrát začal znovu a počtvrté dokončil: bloudí, i když komnatu nakonec otevřel.
      pupil(2, 'I-5', { entered: 4, solved: 1 }),
      pupil(3, 'I-5', { entered: 3 }),
      pupil(4, 'I-5', { entered: 2 }),
      ...Array.from({ length: 6 }, (_, k) => pupil(5 + k, 'I-5', { solved: 1 })),
    ]);
    expect(r).toMatchObject({ reached: 10, solved: 8, stuck: 2, retried: 2 });
    expect(troubles(r)).toEqual(['retries']);
    // Pětina z deseti jsou dva žáci, z jedenácti už ne.
    expect(isTroublesome(summary('I-5', [pupil(1, 'I-5', { entered: 5 }), pupil(2, 'I-5', { entered: 3 }), ...Array.from({ length: 9 }, (_, k) => pupil(3 + k, 'I-5', { solved: 1 }))]))).toBe(false);
  });

  it('kroky nad ideál: vedle průměru i kolik žáků z těch, kdo dokončili, šlo nad ideál', () => {
    const r = summary('II-2', [
      pupil(1, 'II-2', { solved: 1, extra: 12 }),
      pupil(2, 'II-2', { solved: 1 }),
      pupil(3, 'II-2', { solved: 1 }),
      pupil(4, 'II-2', {}),
    ]);
    expect(r).toMatchObject({ reached: 4, solved: 3, finishers: 3, overPar: 1, extra: 4 });
  });

  it('zdůvodnění zvýraznění dodržuje pravidla textů', () => {
    const r = summary('II-3', [
      pupil(1, 'II-3', { entered: 4, stepHints: 3 }),
      pupil(2, 'II-3', { entered: 5, stepHints: 1 }),
      pupil(3, 'II-3', { solved: 1 }),
    ]);
    expect(troubles(r)).toEqual(['hints', 'stuck', 'retries']);
    for (const t of troubleNotes(r)) expect(forbiddenIn(t), t).toEqual([]);
  });

  it('okrajová data: nikdo nevstoupil, jediný žák, nuly a počty bez vstupu', () => {
    // Nikdo nevstoupil: komnata se v tabulce nevypíše a nic se nezvýrazní.
    const none = summary('II-3', [absent(1), absent(2)]);
    expect(none).toMatchObject({ reached: 0, hinted: 0, stuck: 0, retried: 0, finishers: 0, overPar: 0, stepHints: 0, extra: 0 });
    expect(troubles(none)).toEqual([]);
    // Jediný žák komnatu nezvýrazní, ani když bloudí a chce ukázky.
    expect(troubles(summary('II-3', [pupil(1, 'II-3', { entered: 10, stepHints: 16 })]))).toEqual([]);
    // Samé nuly (zápis bez vstupu) se nepočítají jako vstup.
    expect(summary('II-3', [pupil(1, 'II-3', { entered: 0 }), pupil(2, 'II-3', { entered: 0 })])).toMatchObject({ reached: 0, hinted: 0 });
    // Kontrola 0.4.7: ukázky kroku bez vstupu (poškozený nebo ručně upravený soubor) dřív daly „ukázka kroku: 2 z 1“.
    const broken = summary('II-3', [
      pupil(1, 'II-3', { entered: 0, stepHints: 2 }),
      pupil(2, 'II-3', { entered: 0, stepHints: 2 }),
      pupil(3, 'II-3', {}),
    ]);
    expect(broken).toMatchObject({ reached: 1, hinted: 0, stepHints: 0 });
    expect(troubleNotes(broken)).toEqual([]);
  });
});

describe('karta patra: odhad času podle playtestu', () => {
  it('patro I podle playtestu 24. 11. 2026, ostatní patra odhad bez měření', () => {
    expect(TEACHER_FLOORS.I.basic).toMatch(/^asi 20 až 40 minut/);
    expect(TEACHER_FLOORS.I.basic).toContain('playtest 24. 11. 2026');
    expect(TEACHER_FLOORS.I.basic).toContain('všech 18 žáků');
    expect(TEACHER_FLOORS.I.deep).toMatch(/^asi 20 až 30 minut/);
    expect(TEACHER_FLOORS.I.deep).toContain('12 z 18');
    expect(TEACHER_FLOORS.I.deep).toContain('9 až 22 komnat');
    for (const act of ACTS.slice(1)) {
      expect(TEACHER_FLOORS[act.numeral].basic, act.numeral).toContain('odhad bez měření');
      expect(TEACHER_FLOORS[act.numeral].deep, act.numeral).toContain('odhad bez měření');
    }
  });

  it('tabulka v README říká totéž', () => {
    const rows = readme.split(/\r?\n/).filter((l) => /^\| (I|II|III|IV) /.test(l));
    expect(rows).toHaveLength(4);
    expect(rows[0]).toContain('základ asi 20 až 40 minut, Hlubší síně asi 20 až 30 minut (playtest 24. 11. 2026)');
    for (const row of rows.slice(1)) expect(row).toContain('(odhad bez měření)');
    expect(readme).toContain('Čas patra I vychází z playtestu');
  });

  it('karta i README říkají o Hlubších síních totéž co docs/PLAYTEST.md: 12 z 18 pokračovalo, 10 z nich je prošlo', () => {
    // Kontrola 0.4.7: „12 z 18 stihlo i většinu Hlubších síní“ neplatilo, většinu jich prošlo 10 z těch 12.
    expect(playtest).toMatch(/12 z 18 po bráně I-7 pokračovalo do Hlubších síní patra I a deset z nich je prošlo celé nebo skoro\s+celé/);
    for (const text of [TEACHER_FLOORS.I.deep, readme.replace(/\r?\n/g, ' ')]) {
      expect(text).toContain('12 z 18');
      expect(text).toMatch(/12 z 18 (žáků )?po bráně pokračovalo do (jeho )?Hlubších síní a 10 z nich je (za 45 minut )?prošlo celé nebo skoro celé/);
      expect(text).not.toMatch(/12 z 18 (žáků )?stihlo/);
    }
  });
});
