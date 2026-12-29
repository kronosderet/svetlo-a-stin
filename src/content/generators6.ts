/**
 * Úlohy Finále (Srdce Observatoře): skládání zadání Zpěvu a jejich losování při každém vstupu. Generátory
 * drží podmínky, o kterých mluví texty komnat (docs/FINALE.md): jedno čtení rozkazu přeteče, Výluka nevyjde
 * jako součet, píseň z karet má jediné řešení, oprava stojí na jediném krystalu a prasklý rozkaz vypadá
 * rozumně, dlouhá píseň jde zkrátit jediným rozkazem. Používá ho act6.ts, řešitelnost hlídá
 * content/levels.test.ts a src/tests/finaleContent.test.ts.
 */
import {
  HEART_MAX,
  OPS,
  codeFor,
  falseLine,
  heard,
  numberOf,
  opOf,
  orderSolutions,
  run,
  strike,
  type FixTask,
  type Op,
  type OrderTask,
  type OwnTask,
  type ReturnTask,
  type ShortTask,
  type SongConfig,
  type TipTask,
  type WriteTask,
} from '../core/puzzles/song';
import { int, pick, shuffled, until, type Rng } from '../core/random';
import { commandName } from '../game/words/songWords';
import { make } from './makeQuiz';
import type { QuizQuestion } from './types';
import { tr } from '../i18n';

const { set, add, double, halve, flip, again } = Object.fromEntries(OPS.map((op) => [op, (n: number) => codeFor(op, n)])) as Record<Op, (n: number) => number>;
export { add, again, double, flip, halve, set };

/** Hodnota úderu, než něco přeteče (jen Přičti a Zdvoj mohou přesáhnout čtyři krystaly). */
const wholeOf = (code: number, heart: number): number =>
  opOf(code) === 'add' ? heart + numberOf(code) : opOf(code) === 'double' ? heart * 2 ** numberOf(code) : strike(code, heart);

/**
 * Co Echo řekne po přečteném rozkazu: přetečení a Výluka celého čísla jsou na základní cestě vzácné, pořadí
 * úloh se ale losuje, takže věta patří k rozkazu.
 */
function afterTip(code: number, start: number): string | undefined {
  const whole = wholeOf(code, start);
  if (whole > HEART_MAX) return tr`${whole} se do čtyř krystalů nevejde. Zbude ${strike(code, start)}, jako v Přetékající nádobě.`;
  return opOf(code) === 'flip' ? 'Výluka (XOR) krystal po krystalu: se světlem se převrátí, se stínem zůstane.' : undefined;
}

/** F-1: přečti rozkaz. */
export const tipTask = (start: number, code: number): TipTask => ({
  mode: 'tip',
  start,
  code,
  after: afterTip(code, start),
  say: tr`Srdce drží ${start}. Ve stěně svítí rozkaz. Co bude držet po úderu?`,
  hints: [
    'Levý glyf najdi v knize rozkazů. Pravý je číslo, se kterým rozkaz pracuje.',
    'Pojmenuj rozkaz a spočítej ho na čísle, které Srdce drží. Výluka převrátí krystaly, které v pravém glyfu svítí.',
  ],
});

/** F-1: napiš tři různé rozkazy se stejným koncem. */
export const writeTask = (start: number, goal: number): WriteTask => ({
  mode: 'write',
  start,
  goal,
  need: 3,
  say: tr`Srdce drží ${start} a má držet ${goal}. Rozsviť postupně tři různé rozkazy, které to udělají.`,
  hints: [
    'Každý stroj z knihy vede k cíli jinudy. Zkus je jeden po druhém.',
    'Levou čtveřicí vyber stroj. Pravá pak řekne, kolik přičíst, kolikrát zdvojit, nebo které krystaly převrátit.',
  ],
});

/** Jeden úder bez přetečení, který hodnotu změní a neskončí u nuly: takové úlohy hra losuje. */
function clean(code: number, heart: number): boolean {
  const to = strike(code, heart);
  return wholeOf(code, heart) <= HEART_MAX && to !== heart && to !== 0;
}
/** Celá píseň z úderů, které projdou clean. */
const cleanSong = (lines: number[]): boolean => {
  let heart = 0;
  return lines.every((code) => {
    const ok = clean(code, heart);
    heart = strike(code, heart);
    return ok;
  });
};

/**
 * Hodí se rozkaz ke čtení? Zdvoj vždycky přeteče, a to jednou nádobou (jinak by kvíz ve F-3 chtěl něco, co
 * Finále neukázalo). Rozpul vyjde beze zbytku. Výluka má v glyfu světlo i stín a nevyjde stejně jako součet
 * (ani jako součet, který přetekl), takže omyl „Výluka sčítá“ se pozná.
 */
function fitsTip(op: Op, code: number, start: number): boolean {
  const n = numberOf(code);
  if (op === 'double') return wholeOf(code, start) > HEART_MAX && wholeOf(code, start) < 2 * (HEART_MAX + 1) && strike(code, start) !== 0;
  if (op === 'halve' && start % 2 ** n !== 0) return false;
  if (op === 'flip' && (n === HEART_MAX || ((start + n) & HEART_MAX) === strike(code, start))) return false;
  return clean(code, start);
}

/** F-1: čtení každého ze čtyř strojů jednou a zápis dvojice, která jde i zdvojením. */
export function genF1(rng: Rng): SongConfig {
  const tip = (op: Op): TipTask =>
    until(
      () => tipTask(int(rng, 3, 14), codeFor(op, op === 'double' || op === 'halve' ? pick(rng, [1, 1, 2]) : int(rng, 2, HEART_MAX))),
      (t) => fitsTip(op, t.code, t.start),
    );
  const [start, goal] = pick(rng, [[3, 6], [5, 10], [6, 12], [7, 14], [3, 12], [2, 8]] as const);
  // Přičti jde vždycky první: na něm Echo rozebere, co je levý a co pravý glyf. Přetečení přijde poslední.
  return { tasks: [tip('add'), ...shuffled(rng, ['halve', 'flip'] as Op[]).map(tip), tip('double'), writeTask(start, goal)] };
}

const ORDER_HINTS: [string, string] = [
  'Zahraj si píseň v hlavě: po každém řádku si řekni, co Srdce drží.',
  'Jdi od cíle zpátky: kterým rozkazem se na něj dá dojít a z jakého čísla?',
];
/** F-2: tytéž tři karty, dvakrát jiný cíl. */
export const orderPair = (a: number, b: number): [OrderTask, OrderTask] => {
  const cards = [add(b), set(a), double(1)];
  const task = (goal: number, say: string): OrderTask => ({ mode: 'order', cards, slots: 3, goal, say, hints: ORDER_HINTS });
  return [
    task(2 * a + b, tr`Slož z karet píseň, která skončí na ${2 * a + b}. Srdce začíná od nuly.`),
    task(2 * (a + b), tr`Tytéž karty. Teď má píseň skončit na ${2 * (a + b)}.`),
  ];
};
/** Karty F-2 pro výběr: jedna vždycky zbude. */
const pool = (a: number, b: number): number[] => [set(a), add(b), double(1), halve(1), flip(15)];
/** F-2: z pěti karet čtyři. */
export const selectTask = (a: number, b: number, goal: number): OrderTask => ({
  mode: 'order',
  cards: pool(a, b),
  slots: 4,
  goal,
  say: tr`Pět karet, čtyři řádky, jedna karta zbude. Píseň má skončit na ${goal}.`,
  hints: ORDER_HINTS,
});

/** F-2: v písni praskl krystal bit na řádku line. */
export const fixTask = (good: number[], line: number, bit: number): FixTask => ({
  mode: 'fix',
  good,
  lines: good.map((c, k) => (k === line ? c ^ (1 << bit) : c)),
  say: 'V písni praskl jediný krystal a zní falešně. Najdi řádek, od kterého se rozchází s předpisem, a oprav ho.',
  hints: [
    'Tlačítko Úder pouští píseň po jednom řádku. Porovnávej, co zní a co má znít.',
    'Hledej první řádek, který nesedí. Ty za ním jen počítají se špatným číslem.',
  ],
});

/** Počet řádků slovem: za číslem rozkazu by se číslicí četl jako další číslo („Přičti 3, 4krát“). */
const COUNT: Record<number, string> = { 2: tr('dvakrát'), 3: tr('třikrát'), 4: tr('čtyřikrát') };
/** F-2: čím začít u zkracované písně. Půlení chce čísla, od kterých něco zbude a pokaždé něco jiného. */
const SHORT_HINTS: Partial<Record<Op, [string, string]>> = {
  add: ['Projdi píseň v hlavě od nuly a pak od jiného čísla. O kolik se hodnota změní dohromady?', 'Vlož by vyšlo jen od nuly. Hledej rozkaz, který vždycky přidá stejně.'],
  double: ['Projdi píseň v hlavě od jedničky a pak od jiného čísla. Kolikrát se hodnota zvětší dohromady?', 'Vlož by vyšlo jen od jednoho čísla. Stejný stroj umí zdvojit i víckrát naráz: říká to pravý glyf.'],
  halve: ['Projdi píseň v hlavě od osmičky a pak od čtyřky. Co s číslem udělá celá píseň dohromady?', 'Vlož by vyšlo jen od jednoho čísla. Stejný stroj umí rozpůlit i víckrát naráz: říká to pravý glyf.'],
};
/** F-2: count stejných řádků jedním. */
export const shortTask = (code: number, count: number): ShortTask => ({
  mode: 'short',
  lines: Array.from({ length: count }, () => code),
  say: tr`${commandName(code)}, a to ${COUNT[count]} za sebou. Zapiš jeden řádek, který udělá totéž, ať Srdce začne na čemkoli.`,
  hints: SHORT_HINTS[opOf(code)!],
});

/** Vypadá prasklý rozkaz rozumně? „Zdvoj 0krát“ nebo „Rozpul 9krát“ by se prozradily samy, bez poslechu. */
const plausible = (code: number): boolean => {
  const op = opOf(code);
  const n = numberOf(code);
  return op === 'double' || op === 'halve' ? n >= 1 && n <= 3 : (op === 'set' || op === 'add' || op === 'flip') && n >= 1;
};

/** F-2: všechno jiné při každém vstupu. */
export function genF2(rng: Rng): SongConfig {
  const [a, b] = until(
    () => [int(rng, 2, 5), int(rng, 1, 4)] as const,
    ([x, y]) => 2 * (x + y) <= HEART_MAX,
  );
  const select = until(
    () => selectTask(int(rng, 1, 9), int(rng, 1, 7), int(rng, 1, HEART_MAX)),
    (t) => {
      const found = orderSolutions(t);
      return found.length === 1 && cleanSong(found[0].map((k) => t.cards[k]));
    },
  );
  const fix = until(
    () => {
      const good = [set(int(rng, 1, 6)), ...shuffled(rng, [double(1), add(int(rng, 1, 6)), pick(rng, [double(1), halve(1), add(int(rng, 1, 6))])])];
      return fixTask(good, int(rng, 1, 2), int(rng, 0, 6));
    },
    (t) => {
      const line = t.lines.findIndex((c, k) => c !== t.good[k]);
      // Prasklina rozkaz jen změní: Srdce ho pořád zná, píseň neskočí ani neutichne a chyba je slyšet hned.
      return cleanSong(t.good) && plausible(t.lines[line]) && falseLine(t, t.lines) === line && new Set(heard(run(t.good).beats)).size === t.good.length;
    },
  );
  const short = pick(rng, [
    [add(2), 3],
    [add(3), 3],
    [add(3), 4],
    [add(4), 3],
    [add(5), 2],
    [add(5), 3],
    [double(1), 2],
    [double(1), 3],
    [halve(1), 2],
    [halve(1), 3],
  ] as const);
  return { tasks: [...orderPair(a, b), select, fix, shortTask(short[0], short[1])] };
}

/** F-3: na posledním řádku místo Ticha návrat. */
export const returnTask = (): ReturnTask => ({
  mode: 'return',
  lines: [set(1), double(1), double(1), double(1), 0],
  want: [1, 2, 4, 8],
  answer: again(1),
  say: 'Přepiš poslední řádek tak, aby 1, 2, 4, 8 znělo pořád dokola.',
  hints: [
    'Poslední list knihy se otevřel. Jeden rozkaz na něm píseň vrátí. Na který řádek, aby zase začala jedničkou?',
    'Srdce si při návratu nese osmičku. Který řádek ji umí přepsat na jedničku?',
  ],
});
/** F-3: vlastní píseň, co nejkratší. */
export const ownTask = (): OwnTask => ({
  mode: 'own',
  best: [flip(15), again(1)],
  say: 'Napiš vlastní píseň, co nejkratší. Nikdy neskončí a střídá se v ní samé světlo a samý stín.',
  hints: [
    'Který rozkaz udělá ze samého stínu samé světlo, a když zazní znovu, zase samý stín?',
    'Výluka F převrátí všechny čtyři krystaly. Potom už píseň stačí vrátit na začátek.',
  ],
});

/** F-2: co drží Srdce po třech řádcích. */
export function qAfterSong(rng: Rng): QuizQuestion {
  const [a, b] = until(
    () => [int(rng, 2, 5), int(rng, 1, 5)] as const,
    ([x, y]) => 2 * (x + y) <= HEART_MAX && x !== y,
  );
  const v = 2 * a + b;
  return make(
    tr`Píseň má řádky Vlož ${a}, Zdvoj a Přičti ${b}. Co drží Srdce na konci?`,
    v,
    [
      [2 * (a + b), tr`Tolik by vyšlo, kdyby Přičti ${b} stálo před Zdvoj. Řádky jdou ale shora dolů.`],
      [a + b, 'Chybí v tom druhý řádek. Než se přičítá, hodnota se zdvojí.'],
      [2 * a, 'To je hodnota po druhém řádku. Ještě zazní třetí.'],
      [v + 1, tr`Počítej řádek po řádku: ${a}, ${2 * a} a nakonec ${v}.`],
    ],
    'Jdi řádek po řádku a po každém si řekni, co Srdce drží.',
    tr`Po řádcích: ${a}, pak ${a} · 2 = ${2 * a}, nakonec ${2 * a} + ${b} = ${v}.`,
  );
}
