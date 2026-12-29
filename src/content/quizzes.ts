/**
 * Kvízy s losovanými čísly: každý hráč dostane jiná čísla, takže soused nemůže napovědět
 * „šestnáct“. Pojmové otázky (1 + 1 = 10, barva #FF8800…) zůstávají v obsahu pevné.
 * Každý generátor vrací správnou odpověď a tři různé špatné; pořadí zamíchá hra.
 * Komnaty je dávají do kvízu (LevelDef.quiz) nebo na schody (ActDef.review), pracovní list je bere
 * přes teacher.ts. Kvízy patra IV jsou v generators4.ts.
 */
import { popcount } from '../core/bits';
import { applyOp, distance, type TideOp } from '../core/puzzles/tide';
import type { Rune } from '../core/logic';
import { inNum, plural, withNum } from '../game/words/text';
import { int, pick, shuffled, type Rng } from '../core/random';
import { RUNE_NAME, RUNE_RULE, runeLaw } from './runes';
import type { QuizQuestion } from './types';
import { TIMES, tr } from '../i18n';

const bin = (v: number, bits: number): string => v.toString(2).padStart(bits, '0');
/** Oktáva po čtveřicích: 0111 1111. */
const oct = (v: number): string => {
  const b = bin(v, 8);
  return `${b.slice(0, 4)} ${b.slice(4)}`;
};
const hex = (v: number, digits = 1): string => v.toString(16).toUpperCase().padStart(digits, '0');
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n: number): string => [...String(n)].map((d) => SUPS[Number(d)]).join('');
const SUBS = '₀₁₂₃₄₅₆₇₈₉';
const sub = (n: number): string => [...String(n)].map((d) => SUBS[Number(d)]).join('');
/** Rozklad na váhy od nejvyšší: 13 → „8 + 4 + 1“. */
const terms = (v: number): string =>
  Array.from({ length: 31 }, (_, i) => 30 - i)
    .filter((i) => (v >> i) & 1)
    .map((i) => 2 ** i)
    .join(' + ');
const krystaly = (n: number) => `${n} ${plural(n, 'krystal', 'krystaly', 'krystalů')}`;
const bitLength = (v: number): number => v.toString(2).length;

/** Špatná možnost, případně s vysvětlením, proč je to typická chyba: [hodnota, proč]. */
type Wrong = string | number | readonly [string | number, string];

/** Otázka se správnou odpovědí na prvním místě a třemi různými špatnými. */
function make(question: string, correct: string | number, wrong: Wrong[], hint: string, explain: string): QuizQuestion {
  const c = String(correct);
  const seen = new Set([c]);
  const options = [c];
  const why = [''];
  for (const w of wrong) {
    const [value, reason] = Array.isArray(w) ? [String(w[0]), w[1] as string] : [String(w), ''];
    if (seen.has(value)) continue;
    seen.add(value);
    options.push(value);
    why.push(reason);
    if (options.length === 4) break;
  }
  return { question, options, correct: 0, hint, explain, ...(why.some(Boolean) ? { why } : {}) };
}

// --- Akt I ---

/** I-3: o krystal víc, dvakrát víc kombinací. */
export function qCombosNext(rng: Rng): QuizQuestion {
  const n = int(rng, 3, 5);
  const c = 2 ** n;
  return make(
    tr`Řada ${n} krystalů má ${c} kombinací. Kolik kombinací má řada ${n + 1} krystalů?`,
    c * 2,
    [
      [c, tr`${c} má řada ${n} krystalů. Nový krystal přidá ke každé kombinaci dvě možnosti.`],
      [c + 4, 'Kombinací nepřibývá pořád stejně. Každý krystal jejich počet zdvojí.'],
      [c * 4, 'Čtyřikrát víc by bylo se dvěma krystaly navíc. Jeden krystal počet jen zdvojí.'],
      [(n + 1) ** 2, 'Počet kombinací není počet krystalů na druhou. Každý krystal ho zdvojí.'],
    ],
    tr`Přidej v duchu další krystal. Každá z ${c} kombinací ho teď může mít zhasnutý, nebo rozsvícený.`,
    tr`Každý nový krystal zdvojí počet kombinací: ${c} · 2 = ${c * 2}.`,
  );
}

/** I-3: n krystalů má 2ⁿ kombinací. */
export function qCombosOf(rng: Rng): QuizQuestion {
  const n = int(rng, 6, 10);
  return make(
    // Bez „oktávy“: tu zavede až I-10 v Hlubších síních (H-I-26).
    tr`Kolik kombinací má řada ${n} krystalů?`,
    2 ** n,
    [
      [2 ** (n - 1), tr`To je o jeden krystal míň. Jeden krystal má 2 kombinace a každý z dalších ${n - 1} krystalů jejich počet zdvojí.`],
      [2 ** (n + 1), 'To je o jeden krystal víc. První krystal dá rovnou 2 kombinace, zdvojují až ty další.'],
      [2 * n, 'Kombinace se nesčítají po dvou, s každým krystalem se násobí dvěma.'],
    ],
    'Začni u jednoho krystalu (2 kombinace) a s každým dalším zdvojnásob.',
    tr`2 · 2 · … · 2 (${n}krát) = 2${sup(n)} = ${2 ** n}. Obecně: n krystalů má 2ⁿ kombinací.`,
  );
}

/** II-1 (Počítadlo poutníků): co následuje po čísle (přičtení jedničky). */
export function qNextCount(rng: Rng): QuizQuestion {
  const v = pick(rng, [3, 5, 7, 9, 11, 13]);
  // v je liché: v − 1 je typická chyba „pravý krystal zhasne a dál nic“, chybí předání (C7).
  const candidates: [number, string][] = [
    [v - 1, 'Pravý krystal zhasl, ale předání se nezastaví: rozsvítí se první zhasnutý krystal vlevo.'],
    [v + 2, 'To je o dva kroky dál. Jeden poutník přidá jen jednu čárku.'],
    // Po 0111 se nejlevější krystal rozsvítí, tam by vysvětlení neplatilo.
    ...(((v + 1) ^ v) & 0b1000 ? [] : [[v ^ 0b1000, 'Předání jde zprava. Nejlevější krystal se tu nemění.'] as [number, string]]),
    [v + 3, 'To je o tři kroky dál. Jeden poutník přidá jen jednu čárku.'],
    [15, 'Předání nerozsvítí všechny krystaly. Jedničky vpravo zhasnou a rozsvítí se jediný krystal.'],
    [0, 'Všechno zhasne jen po 1111. Tady se předání zastaví u prvního zhasnutého krystalu.'],
  ];
  const wrong = candidates.filter(([w]) => w >= 0 && w <= 15 && w !== v + 1).map(([w, why]) => [bin(w, 4), why] as const);
  return make(
    tr`Jaká kombinace následuje po ${bin(v, 4)}?`,
    bin(v + 1, 4),
    wrong,
    'Zprava: svítící krystaly zhasni, první zhasnutý rozsviť.',
    tr`${bin(v, 4)} + 1 = ${bin(v + 1, 4)}. Jedničky vpravo zhasly a přenos rozsvítil první zhasnutý krystal: ${v} + 1 = ${v + 1}.`,
  );
}

/** II-1 (Počítadlo poutníků): kolik krystalů se změní při předání přes k jedniček. */
export function qFlips(rng: Rng): QuizQuestion {
  const k = int(rng, 2, 7);
  const high = int(rng, 0, 2 ** (7 - k) - 1);
  const v = (high << (k + 1)) | (2 ** k - 1);
  // „2 jedničky zhasnou“, „5 jedniček zhasne“.
  const ones = `${k} ${plural(k, 'jednička', 'jedničky', 'jedniček')}`;
  const goOut = plural(k, 'zhasne', 'zhasnou', 'zhasne');
  return make(
    tr`Kolik krystalů se změní, když k ${oct(v)} přičteš jedničku?`,
    k + 1,
    [
      [1, 'Přičtení jedničky nemusí změnit jen jeden krystal. Předání běží přes všechny jedničky vpravo.'],
      [k, tr`${plural(k, 'Zhasne', 'Zhasnou', 'Zhasne')} ${ones}, ale rozsvítí se ještě nula za nimi.`],
      k + 2 > 8
        ? [k - 1, tr`Předání zhasne všechny jedničky vpravo, ne o jednu méně. Změní se ${krystaly(k + 1)}.`]
        : [k + 2, tr`Předání se zastaví na první nule. Krystaly dál vlevo se nezmění, změní se ${krystaly(k + 1)}.`],
    ],
    'Předání běží zprava přes všechny jedničky, dokud nenarazí na nulu.',
    tr`${ones} vpravo ${goOut} a nula za nimi se rozsvítí: ${oct(v)} + 1 = ${oct(v + 1)}. Změní se ${krystaly(k + 1)}.`,
  );
}

/** I-10: největší číslo z n krystalů. */
export function qMaxValue(rng: Rng): QuizQuestion {
  const n = pick(rng, [5, 6, 7, 9]);
  return make(
    tr`Jaké je největší číslo, které zapíšeš ${n} krystaly?`,
    2 ** n - 1,
    [
      [2 ** n, tr`${2 ** n} je počet kombinací. Jedna z nich je ale tma, nula, a tak největší číslo je o jedna menší.`],
      [2 ** (n - 1), tr`${2 ** (n - 1)} je váha nejtěžšího krystalu. K ní přidej i všechny lehčí.`],
      [n * n, 'Krystaly se nenásobí. Sečti váhy všech, když svítí.'],
    ],
    tr`Rozsviť v duchu všech ${n}: ${terms(2 ** n - 1)}.`,
    tr`${'1'.repeat(n)}${sub(2)} = 2${sup(n)} − 1 = ${2 ** n - 1}. Na číslo ${2 ** n} už je potřeba další krystal.`,
  );
}

/** I-10: kolik krystalů je potřeba na číslo. */
export function qBitsFor(rng: Rng): QuizQuestion {
  const x = pick(rng, [100, 200, 300, 500, 700, 1000, 2000, 3000]);
  const n = bitLength(x);
  return make(
    tr`Kolik krystalů je potřeba na zápis čísla ${x}?`,
    n,
    [
      [n - 1, tr`${krystaly(n - 1)} unese nejvýš ${2 ** (n - 1) - 1}, na ${x} to nestačí.`],
      [n + 1, tr`I ${krystaly(n)} unese až ${2 ** n - 1}, ${x} se vejde. Hledá se nejmenší počet.`],
      [n + 2, tr`${krystaly(n + 2)} unese až ${2 ** (n + 2) - 1}, to je zbytečně moc. Na ${x} stačí ${krystaly(n)}.`],
    ],
    tr`Hledej nejmenší počet krystalů, který unese aspoň ${x}. Pomůže řada 128, 256, 512, 1024, 2048, 4096.`,
    tr`${krystaly(n - 1)} unese nejvýš 2${sup(n - 1)} − 1 = ${2 ** (n - 1) - 1}, ${n} už ${2 ** n - 1}. Na ${x} je tedy potřeba ${krystaly(n)}.`,
  );
}

/** I-11: Grayův kód projde 2ⁿ kombinací za 2ⁿ − 1 doteků. */
export function qGrayMoves(rng: Rng): QuizQuestion {
  const n = int(rng, 3, 5);
  const all = 2 ** n;
  return make(
    tr`Kolik doteků nejméně stačí na všech ${all} kombinací řady ${n} krystalů?`,
    all - 1,
    [
      [all, 'První kombinaci, tmu, už máš bez doteku. Doteků je o jeden míň než kombinací.'],
      [n, 'Jedním dotekem přibude jen jedna nová kombinace. Na všechny je potřeba víc doteků.'],
      [all * 2, 'Doteků není dvakrát víc než kombinací. Každý dotek přidá jednu novou kombinaci.'],
    ],
    'První kombinaci (tmu) už máš. Každý dotek přidá nejvýš jednu novou.',
    tr`Tma je první kombinace a každý dotek přidá jednu novou: ${all} − 1 = ${all - 1} doteků.`,
  );
}

/** Ve dvou, třech, čtyřech krystalech (rozdíl dvojic v qGrayPair). */
const VE_KOLIKA: Record<number, string> = { 2: tr('dvou'), 3: tr('třech'), 4: tr('čtyřech') };

/**
 * I-11: sousedé při tichém kroku se liší v jediném krystalu. Kvíz přichází před vyřešením, kdy Echo
 * teprve řekne moderní jméno Grayův kód, a tak ho otázka nepoužívá (D-I-16).
 */
export function qGrayPair(rng: Rng): QuizQuestion {
  const v = int(rng, 0, 15);
  const near = v ^ (1 << int(rng, 0, 3));
  const masks = shuffled(rng, [0b0011, 0b0101, 0b0110, 0b1001, 0b1010, 0b1100, 0b0111, 0b1111]).slice(0, 3);
  return make(
    'Které dvě kombinace můžou při tichém kroku stát hned za sebou?',
    tr`${bin(v, 4)} a ${bin(near, 4)}`,
    masks.map(
      (m) =>
        [
          tr`${bin(v, 4)} a ${bin(v ^ m, 4)}`,
          tr`Tyhle dvě se liší ve ${VE_KOLIKA[popcount(m)]} krystalech. Tichý krok mění jediný krystal.`,
        ] as const,
    ),
    'Sousedé se smí lišit jen v jednom krystalu.',
    tr`${bin(v, 4)} a ${bin(near, 4)} se liší jen v jednom krystalu. Ostatní dvojice se liší ve dvou krystalech nebo víc.`,
  );
}

/**
 * I-12: plynoucí nápis, jeden krok zleva (zdvoj a přičti). Typické chyby: nový krystal jen
 * přičtený, světlo zapomenuté a číslice připsaná desítkově.
 */
export function qStreamNext(rng: Rng): QuizQuestion {
  const v = int(rng, 5, 30);
  const on = pick(rng, [true, false]);
  const next = 2 * v + (on ? 1 : 0);
  const decimal = 'Tak se připisuje číslice v desítkové soustavě. V nápisu má každé místo dvojnásobnou váhu, ne desetinásobnou.';
  return make(
    tr`Plynoucí nápis: na kotoučích zapadlo ${v} a přijde nový krystal, ${on ? tr('světlo') : tr('stín')}. Jaké číslo nastavíš teď?`,
    next,
    on
      ? [
          [v + 1, tr`Nový krystal přibude vpravo a starší se posunou o místo doleva, tím se jejich váha zdvojí. Zdvoj ${v}, pak přičti 1.`],
          [2 * v, 'Zdvojit bylo správně, nový krystal ale svítí. Přičti i jeho jedničku.'],
          [10 * v + 1, decimal],
        ]
      : [
          [v, 'Stín nic nepřidá, starší krystaly se ale posunuly o místo doleva a jejich váha se zdvojila.'],
          [2 * v + 1, tr`Nový krystal je stín a neváží nic. Zdvoj ${v} a nic nepřičítej.`],
          [10 * v, decimal],
        ],
    'Nový krystal přibude vpravo a starší se posunou o místo doleva. Co to udělá s jejich váhou?',
    on
      ? tr`${v} · 2 + 1 = ${next}. Starší krystaly se posunuly o místo doleva, jejich váha se zdvojila a nový krystal vpravo váží 1.`
      : tr`${v} · 2 + 0 = ${next}. Starší krystaly se posunuly o místo doleva a jejich váha se zdvojila. Stín nic nepřidá.`,
  );
}

/**
 * I-12: celý plynoucí nápis krok po kroku. Typické chyby: váhy zleva 1, 2, 4 (zrcadlo), váhy podle
 * délky, kterou hráč dopředu nezná, a počet světel. Nápis má aspoň tři světla a aspoň jeden stín,
 * jinak by zrcadlo nebo počet světel vyšly stejně jako správná řada.
 */
export function qStreamTrail(rng: Rng): QuizQuestion {
  const n = pick(rng, [4, 5]);
  let t = 0;
  do t = int(rng, 2 ** (n - 1), 2 ** n - 2);
  while (popcount(t) < 3);
  const digits = [...bin(t, n)].map(Number);
  const trail = (step: (acc: number, d: number, k: number) => number): string => {
    const out: number[] = [];
    digits.reduce((acc, d, k) => {
      const next = step(acc, d, k);
      out.push(next);
      return next;
    }, 0);
    return out.join(' → ');
  };
  const steps = digits.map((d, k) => {
    const prev = t >> (n - k);
    return `${prev} ${TIMES} 2 + ${d} = ${prev * 2 + d}`;
  });
  return make(
    tr`Nápis ${bin(t, n)} plyne zleva po jednom krystalu. Která čísla budou postupně na kotoučích?`,
    trail((acc, d) => acc * 2 + d),
    [
      [
        trail((acc, d, k) => acc + d * 2 ** k),
        'Tady váží první krystal 1, druhý 2, třetí 4. Nejnovější krystal ale vždy stojí vpravo a starší se posunou doleva, takže se jejich váha zdvojí.',
      ],
      [
        trail((acc, d, k) => acc + d * 2 ** (n - 1 - k)),
        tr`Tady váží první krystal hned ${2 ** (n - 1)}, jako by bylo dopředu jasné, kolik krystalů přijde. Po každém krystalu se nápis čte, jako by končil.`,
      ],
      [trail((acc, d) => acc + d), 'To je počet světel. Každý nový krystal ale zdvojí váhu starších.'],
    ],
    'Začni nulou. Po každém krystalu zdvoj, co je na kotoučích, a přičti nový krystal: světlo 1, stín 0.',
    tr`${steps.join(', ')}. Zdvoj a přičti: tak se čte zleva i bez znalosti vah (Hornerovo schéma).`,
  );
}

/** I-13: glyf (šestnáctková číslice) k čtveřici. Typické chyby: desítkový zápis, zrcadlo, písmeno vedle. */
export function qGlyphOf(rng: Rng): QuizQuestion {
  const v = int(rng, 10, 15);
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'].filter((l) => l !== hex(v));
  const nextTo = [v + 1, v - 1]
    .filter((n) => n >= 10 && n <= 15)
    .map((n) => [hex(n), 'O jedno písmeno vedle. A je 10, B 11 a tak dál.'] as const);
  return make(
    tr`Jaký glyf patří čtveřici ${bin(v, 4)}?`,
    hex(v),
    [
      [String(v), tr`${v} je desítkový zápis, dva znaky. Glyf je jediný znak, pro 10 až 15 písmeno.`],
      [hex(mirror4(v)), 'Čtveřice je přečtená zrcadlově. Nejtěžší krystal, osmička, stojí vlevo.'],
      ...nextTo,
      ...shuffled(rng, letters).map((l) => [l, tr`${l} je ${parseInt(l, 16)}. Čtveřice ${bin(v, 4)} váží ${terms(v)} = ${v}.`] as const),
    ],
    tr`Sečti váhy: ${terms(v)}.`,
    tr`${bin(v, 4)}${sub(2)} = ${terms(v)} = ${v} = ${hex(v)}${sub(16)}. Pro 10 až 15 má šestnáctková soustava písmena A až F.`,
  );
}

/** Strany glyfu v pořadí čtení (po směru hodinových ručiček od horní): váhy 8, 4, 2, 1. */
const GLYPH_SIDES = [tr('horní'), tr('pravá'), tr('dolní'), tr('levá')] as const;

/** Svítí strana glyfu? side: 0 horní (bit 3), 1 pravá, 2 dolní, 3 levá (bit 0). */
const sideLit = (v: number, side: number): boolean => ((v >> (3 - side)) & 1) === 1;

/** Čtveřice, kterou z glyfu přečte, kdo dá strany order[0], order[1]… vahám 8, 4, 2, 1. */
const readGlyph = (v: number, order: readonly number[]): number =>
  order.reduce((acc, side, k) => acc | (Number(sideLit(v, side)) << (3 - k)), 0);

/** Typické chyby při čtení glyfu: [pořadí stran, proč]. Při shodě hodnot platí první vysvětlení. */
const GLYPH_SLIPS: readonly (readonly [readonly number[], string])[] = [
  [[0, 3, 2, 1], 'Čteš proti směru hodinových ručiček. Po horní straně (8) přijde pravá (4), dolní (2) a levá (1).'],
  [[3, 2, 1, 0], 'Čtveřice je přečtená zrcadlově. Horní strana patří levému krystalu s váhou 8, levá strana pravému.'],
  [[3, 0, 1, 2], 'Začínáš u levé strany. Glyf se čte od horní strany, ta váží 8.'],
  [[1, 2, 3, 0], 'Začínáš u pravé strany. Glyf se čte od horní strany, ta váží 8.'],
  [[2, 3, 0, 1], 'Začínáš u dolní strany. Glyf se čte od horní strany, ta váží 8.'],
];

/**
 * Glyfy se dvěma nebo třemi stranami, u kterých dají typické chyby aspoň tři různé špatné čtveřice.
 * Souměrné glyfy (horní a dolní, pravá a levá) by se zrcadlem ani otočením nezměnily dost.
 */
const GLYPHS_TO_READ = Array.from({ length: 16 }, (_, v) => v).filter(
  (v) =>
    popcount(v) >= 2 &&
    popcount(v) <= 3 &&
    new Set(GLYPH_SLIPS.map(([order]) => readGlyph(v, order)).filter((w) => w !== v)).size >= 3,
);

/** Výčet „horní a levá“, „horní, pravá a dolní“ (stejně jako glyf v ukázce kroku, stepWords.ts). */
const listCz = (items: string[]): string =>
  items.length < 2 ? items.join('') : tr`${items.slice(0, -1).join(', ')} a ${items[items.length - 1]}`;

/**
 * I-13: čtení glyfu po stranách, jádro komnaty (D-I-21). Otázka popíše rozsvícené strany slovy
 * a ptá se na čtveřici krystalů. Špatné možnosti jsou typická čtení: proti směru, zrcadlo, jiný začátek.
 */
export function qGlyphSides(rng: Rng): QuizQuestion {
  const v = pick(rng, GLYPHS_TO_READ);
  const lit = [0, 1, 2, 3].filter((side) => sideLit(v, side));
  return make(
    tr`Na glyfu svítí ${listCz(lit.map((side) => GLYPH_SIDES[side]))} strana. Kterou čtveřici krystalů ten glyf zapisuje?`,
    bin(v, 4),
    GLYPH_SLIPS.map(([order, why]) => [bin(readGlyph(v, order), 4), why] as const),
    'Glyf se čte po směru hodinových ručiček od horní strany: horní váží 8, pravá 4, dolní 2, levá 1. Krystaly zleva také 8, 4, 2, 1.',
    tr`Svítí ${listCz(lit.map((side) => `${GLYPH_SIDES[side]} (${8 >> side})`))} strana: ${terms(v)} = ${v} = ${bin(v, 4)}${sub(2)}.`,
  );
}

/** I-14: oktáva dvěma glyfy. */
export function qByteHex(rng: Rng): QuizQuestion {
  let a = 0;
  let b = 0;
  do {
    a = int(rng, 1, 15);
    b = int(rng, 0, 15);
  } while (a === b || (a < 10 && b < 10));
  const v = (a << 4) | b;
  return make(
    tr`Jak se oktáva ${oct(v)} zapíše dvěma glyfy?`,
    hex(v, 2),
    [
      [hex(b) + hex(a), 'Glyfy jsou prohozené. Levá čtveřice dá levý glyf.'],
      [String(v), 'Tohle je desítkový zápis. Glyfy jsou dva, jeden na každou čtveřici.'],
      [hex(a) + hex(b ^ 1), tr`Pravá čtveřice ${bin(b, 4)} je ${hex(b)}, ne ${hex(b ^ 1)}. Zkontroluj nejlehčí krystal.`],
    ],
    tr`Levá čtveřice je ${bin(a, 4)}, pravá ${bin(b, 4)}. Každá je jeden glyf.`,
    tr`${bin(a, 4)}${sub(2)} = ${hex(a)} a ${bin(b, 4)}${sub(2)} = ${hex(b)}, tedy ${hex(v, 2)}${sub(16)}. Desítkově ${a} · 16 + ${b} = ${v}.`,
  );
}

// --- Akt II ---

/** Přídavné jméno k počtu míst do otázky („dvou pětimístných čísel“). */
const MISTNYCH: Record<number, string> = { 4: tr('čtyřmístných'), 5: tr('pětimístných'), 6: tr('šestimístných'), 8: tr('osmimístných') };

/** Jediná dvojice ve sloupci s váhou 2 nebo 4, vlevo od ní volno, aspoň jedno samotné světlo, součet do 15. */
const onePair = (a: number, b: number): boolean => {
  const p = a & b;
  return popcount(p) === 1 && (p & 0b0110) !== 0 && ((p << 1) & (a | b)) === 0 && (a ^ b) !== 0 && a + b < 16;
};

/** II-2 (Dvě dvojky): součet s jednou dvojicí, která přeteče do prázdného sloupce. */
export function qPairSum(rng: Rng): QuizQuestion {
  let a = 0;
  let b = 0;
  do {
    a = int(rng, 1, 15);
    b = int(rng, 1, 15);
  } while (!onePair(a, b));
  const w = a & b;
  const s = a + b;
  return make(
    tr`Kolik je ${bin(a, 4)}${sub(2)} + ${bin(b, 4)}${sub(2)}?`,
    bin(s, 4),
    [
      [bin(a | b, 4), tr`Ve sloupci s váhou ${w} svítí obě světla. Nezůstane z nich jedno: dvojice přeteče o sloupec vlevo.`],
      [bin(a ^ b, 4), tr`Dvojice nezmizela. Pod ní zůstal stín, ale světlo s váhou ${2 * w} se rozsvítí o sloupec vlevo.`],
      [bin(a | b | (w << 1), 4), 'Pod dvojicí nezůstane světlo. Obě světla odtečou do jednoho krystalu vlevo.'],
    ],
    'Sčítej po sloupcích. Kde se slijí dvě světla, dole zůstane stín a o sloupec vlevo se rozsvítí krystal.',
    tr`${bin(a, 4)}${sub(2)} + ${bin(b, 4)}${sub(2)} = ${bin(s, 4)}${sub(2)}, tedy ${a} + ${b} = ${s}. Dvě světla s váhou ${w} váží ${2 * w}, a to je krystal o sloupec vlevo.`,
  );
}

/** II-2 (Dvě dvojky): kam přeteče dvojice světel s váhou w (i mimo desku). */
export function qPairWeight(rng: Rng): QuizQuestion {
  const w = pick(rng, [4, 8, 16]);
  return make(
    tr`Ve sloupci s váhou ${w} se slila dvě světla a sloupec vlevo je prázdný. Který krystal výsledku se rozsvítí?`,
    tr`krystal s váhou ${2 * w}`,
    [
      ['krystal s váhou 2', tr`Dvě světla nejsou dvojka. Každé z nich váží ${w}, dohromady ${2 * w}.`],
      [tr`krystal s váhou ${w}`, 'Dvě světla se do jednoho krystalu nevejdou. Pod dvojicí zůstane stín.'],
      [tr`krystal s váhou ${w + 1}`, tr`Krystal s váhou ${w + 1} neexistuje. Váhy jdou 1, 2, 4, 8, 16, 32 a každá je dvojnásobkem předchozí.`],
    ],
    tr`Kolik váží dvě světla s váhou ${w}? Který krystal váží právě tolik?`,
    tr`${w} + ${w} = ${2 * w} a tolik váží krystal o sloupec vlevo. Každý krystal váží dvakrát víc než soused vpravo, proto dvojice v kterémkoli sloupci přeteče právě o jeden sloupec: ${w.toString(2)}${sub(2)} + ${w.toString(2)}${sub(2)} = ${(2 * w).toString(2)}${sub(2)}.`,
  );
}

/** II-4: součet n-bitových čísel má nejvýš n + 1 bitů. */
export function qSumBits(rng: Rng): QuizQuestion {
  const n = pick(rng, [4, 5, 6, 8]);
  const max = 2 ** n - 1;
  return make(
    tr`Kolik krystalů nejvýš potřebuje součet dvou ${MISTNYCH[n]} dvojkových čísel?`,
    n + 1,
    [
      [n, tr`Největší součet ${max} + ${max} = ${2 * max} se do ${n} krystalů nevejde.`],
      [n + 2, tr`Přenos z nejvyššího sloupce přidá jen jedno místo: ${2 * max} se vejde do ${n + 1} krystalů.`],
      [2 * n, 'Krystaly se nesčítají. Součet přidá nejvýš jedno místo vlevo, kam přeteče přenos.'],
    ],
    tr`Největší součet je ${max} + ${max}. Kolik krystalů unese ${2 * max}?`,
    tr`Součet dvou n-bitových čísel má nejvýš n + 1 bitů: ${max} + ${max} = ${2 * max} = ${bin(2 * max, n + 1)}${sub(2)} se vejde do ${n + 1} krystalů.`,
  );
}

/** II-6: posun vpravo rozpůlí. */
export function qHalve(rng: Rng): QuizQuestion {
  const v = 2 * int(rng, 10, 63);
  const h = v / 2;
  return make(
    tr`Světla ${oct(v)} (${v}) posuneš o jedno místo vpravo. Kolik budou vážit?`,
    h,
    [
      [h + 1, tr`Posun vpravo jen rozpůlí: ${v} : 2 = ${h}. Nic nepřibude.`],
      [h - 1, tr`Nejpravější krystal byl ve stínu, takže se nic neztratilo: ${v} : 2 = ${h}.`],
      [
        v * 2 > 255 ? Math.floor(v / 4) : v * 2,
        v * 2 > 255 ? 'To by byly dva posuny vpravo. Jeden posun rozpůlí.' : 'Posun vpravo nezdvojí, rozpůlí. Zdvojí posun vlevo.',
      ],
    ],
    'Posun vpravo rozpůlí.',
    tr`${oct(v)} → ${oct(h)} = ${h}. Nejpravější krystal byl ve stínu, takže se nic neztratilo.`,
  );
}

/** II-6: posun o k míst vlevo násobí 2ᵏ. */
export function qShiftMul(rng: Rng): QuizQuestion {
  const k = int(rng, 2, 3);
  const words = k === 2 ? tr('dvě místa') : tr('tři místa');
  return make(
    tr`Co udělá posun o ${words} vlevo?`,
    tr`vynásobí ${2 ** k}`,
    [
      [tr`přičte ${k}`, 'Posun nepřičítá. Každé místo vlevo číslo zdvojí.'],
      [tr`vynásobí ${k}`, tr`Každé místo zdvojí zvlášť: ${Array(k).fill('2').join(` ${TIMES} `)} = ${2 ** k}, ne ${k}.`],
      [tr`přičte ${2 ** k}`, 'Posun nepřičítá, násobí. Zkus to s jedničkou a s trojkou.'],
    ],
    'Jeden posun zdvojí. A další?',
    tr`Každý posun vlevo násobí dvěma: ${Array(k).fill('2').join(` ${TIMES} `)} = ${2 ** k}. Obecně posun o k míst násobí 2ᵏ.`,
  );
}

/** II-7: co zůstane v nádobě se čtyřmi krystaly po přetečení. */
export function qOverflow(rng: Rng): QuizQuestion {
  let a = 0;
  let b = 0;
  do {
    a = int(rng, 5, 15);
    b = int(rng, 5, 15);
  } while (a + b < 17);
  const r = (a + b) & 15;
  return make(
    tr`Nádoba má čtyři krystaly. Co v ní zůstane po ${bin(a, 4)}${sub(2)} + ${bin(b, 4)}${sub(2)} (${a} + ${b})?`,
    bin(r, 4),
    [
      [bin(a + b, 5), 'Tohle je pět krystalů. Nádoba unese jen čtyři, páté světlo vyteče.'],
      ['1111', 'Nádoba nezůstane plná. Co se nevejde, vyteče, a zbude jen to, co je ve čtyřech krystalech.'],
      [bin(a, 4), 'To je jen první sčítanec. Sečti oba.'],
      [bin(b, 4), 'To je jen druhý sčítanec. Sečti oba.'],
      ...[r ^ 1, r ^ 2].map((x) => [bin(x, 4), tr`To je ${x}. V nádobě zůstane ${a + b} − 16 = ${r}, tedy ${bin(r, 4)}${sub(2)}.`] as const),
    ],
    'Sečti a podívej se, jestli se výsledek vejde do čtyř krystalů.',
    tr`${a} + ${b} = ${a + b} = ${bin(a + b, 5)}${sub(2)}. Páté světlo (16) se do nádoby nevejde a vyteče, zůstane ${bin(r, 4)}${sub(2)} = ${r}.`,
  );
}

/** II-7: posun o k míst vlevo. */
export function qShiftLeft(rng: Rng): QuizQuestion {
  const v = pick(rng, [3, 5, 6, 7]);
  const k = int(rng, 2, 3);
  const r = v << k;
  return make(
    tr`Světla ${oct(v)} (${v}) posuneš o ${k} místa vlevo. Kolik budou vážit?`,
    r,
    [
      [v * k, tr`Posun nenásobí počtem míst. Každé místo zdvojí: ${v} · ${2 ** k}.`],
      [v << (k - 1), 'O jeden posun méně. Zdvojuj za každé místo.'],
      [v + 2 ** k, 'Posun nepřičítá, násobí.'],
      [v << (k + 1), tr`O jeden posun víc. Posun o ${k} místa násobí ${2 ** k}, ne ${2 ** (k + 1)}.`],
    ],
    'Každý posun vlevo zdvojí.',
    tr`${v} · ${Array(k).fill('2').join(` ${TIMES} `)} = ${r} = ${oct(r)}${sub(2)}. Posun o ${k} místa násobí 2${sup(k)} = ${2 ** k}.`,
  );
}

/** Zdvojení a +1 podle číslic zápisu (Hornerovo schéma). Kvíz píše násobení školně (·2), páky ×2 (R7). */
function hornerOps(t: number): string {
  const ops: string[] = [];
  for (const d of t.toString(2).slice(1)) ops.push(d === '1' ? `${TIMES}2, +1` : `${TIMES}2`);
  return ops.join(', ');
}

/** II-9: jakými tahy z 1 postavit číslo. */
export function qHorner(rng: Rng): QuizQuestion {
  const t = int(rng, 9, 15);
  const others = shuffled(
    rng,
    [8, 9, 10, 11, 12, 13, 14, 15].filter((o) => o !== t),
  ).slice(0, 3);
  const chain = [1];
  for (const d of t.toString(2).slice(1)) chain.push(chain[chain.length - 1] * 2 + Number(d));
  return make(
    tr`Jakými tahy dostaneš z 1 číslo ${t} (${bin(t, 4)}${sub(2)})?`,
    hornerOps(t),
    others.map((o) => [hornerOps(o), tr`Tyhle tahy postaví ${o} = ${bin(o, 4)}${sub(2)}. Tahy kopírují číslice zápisu ${bin(t, 4)}${sub(2)}.`] as const),
    'Čti zápis zleva. První jednička je start, za každou další číslici zdvoj, a když je to jednička, přidej jednu.',
    tr`${chain.map((c) => `${c.toString(2)}${sub(2)}`).join(' → ')}: ${hornerOps(t)}. Tahy kopírují číslice zápisu.`,
  );
}

/** II-9: z 1 na 2ᵏ stačí k zdvojení. */
export function qPowerSteps(rng: Rng): QuizQuestion {
  const k = int(rng, 3, 6);
  return make(
    tr`Kolik tahů nejméně potřebuješ z 1 na ${2 ** k}?`,
    k,
    [
      [k + 1, 'Start na 1 už je hotový, první tah ho zdvojí na 2. Počítej jen zdvojení.'],
      [2 ** (k - 1), 'Přičítat po jedné je pomalé. Zdvojením vyroste celé číslo naráz na dvojnásobek.'],
      [2 ** k - 1, 'Tolik tahů by stálo přičítání po jedné. Zdvojování je mnohem rychlejší.'],
      [k - 1, tr`O tah méně. Zápis 1${'0'.repeat(k)}${sub(2)} má ${k} ${plural(k, 'nulu', 'nuly', 'nul')} a každá nula je jedno zdvojení.`],
    ],
    `${2 ** k} = 1${'0'.repeat(k)}${sub(2)}.`,
    tr`${Array.from({ length: k + 1 }, (_, i) => 2 ** i).join(' → ')}: za každou nulu jedno zdvojení, tedy ${k} ${plural(k, 'tah', 'tahy', 'tahů')}.`,
  );
}

/** II-10: kolik kopií se sčítá (jedniček druhého činitele). */
export function qCopies(rng: Rng): QuizQuestion {
  const m = pick(rng, [0b1011, 0b1101, 0b0111, 0b1110, 0b1001, 0b10101, 0b11010]);
  const len = Math.max(4, bitLength(m));
  const shifts = Array.from({ length: len }, (_, i) => i).filter((i) => (m >> i) & 1);
  const p = shifts.length;
  // Výčet „1, 2 a 3“; tvar slova se řídí posledním číslem („o 0 a 3 místa“, „o 1, 3 a 4 místa“).
  const list = (xs: string[]) => tr`${xs.slice(0, -1).join(', ')} a ${xs[xs.length - 1]}`;
  const last = shifts[p - 1];
  return make(
    tr`Kolik kopií prvního činitele sčítáš, když je druhý činitel ${bin(m, len)}${sub(2)}?`,
    p,
    [
      [p + 1, tr`Kopie přibude jen za jedničku druhého činitele, žádná navíc. Jedniček je ${p}.`],
      [p - 1, tr`Kopie patří ke každé jedničce druhého činitele, i k té nejvíc vpravo. Jedniček je ${p}.`],
      [len, 'Kopie nepatří ke každému místu, jen k místu s jedničkou.'],
      [m, 'Kopií není tolik, kolik je druhý činitel. Stačí jedna za každou jedničku jeho zápisu.'],
    ],
    'Kopie přibude za každou jedničku.',
    tr`${bin(m, len)}${sub(2)} má ${p} ${plural(p, 'jedničku', 'jedničky', 'jedniček')}: kopie posunuté o ${list(shifts.map(String))} ${plural(last, 'místo', 'místa', 'míst')} (${list(shifts.map((s) => `${TIMES}${2 ** s}`))}). ${shifts.map((s) => 2 ** s).join(' + ')} = ${m}.`,
  );
}

/** II-11: zbytek po dělení 8 nebo 16 = krystaly, které spadnou. */
export function qRemainder(rng: Rng): QuizQuestion {
  const d = pick(rng, [8, 16]);
  const k = d === 16 ? 4 : 3;
  let v = 0;
  do v = int(rng, 40, 250);
  while ((v & (d - 1)) < 2);
  const rem = v & (d - 1);
  const quo = v >> k;
  return make(
    tr`Jaký zbytek zůstane po dělení ${oct(v)} (${v}) ${d === 16 ? tr('šestnácti') : tr('osmi')}?`,
    `${bin(rem, k)} (${rem})`,
    [
      [`${bin(quo, 8 - k)} (${quo})`, 'Tohle je podíl, co zůstane na krystalech. Zbytek jsou krystaly, které spadnou vpravo.'],
      [`${bin(rem ^ 1, k)} (${rem ^ 1})`, tr`Zkontroluj nejlehčí krystal. Spadnou přesně ${krystaly(k)} vpravo, ${bin(rem, k)}.`],
      [`${bin(0, k)} (0)`, tr`Zbytek 0 by znamenal, že ${k} krystaly vpravo jsou ve stínu. Tady některý svítí.`],
      [`${bin(d - 1, k)} (${d - 1})`, tr`Zbytek nejsou samé jedničky. Je to, co spadne: ${k} krystaly vpravo, ${bin(rem, k)}.`],
      [`${bin(rem ^ 2, k)} (${rem ^ 2})`, tr`Porovnej krystal s váhou 2. Spadnou ${k} krystaly vpravo, ${bin(rem, k)} = ${rem}.`],
    ],
    tr`${d} = 2${sup(k)}, tedy ${k} posuny vpravo. Které krystaly spadnou?`,
    tr`${k} posuny shodí ${k} krystaly vpravo: ${bin(rem, k)} = ${rem}. Na krystalech zbude ${bin(quo, 8 - k)} = ${quo}. Opravdu: ${quo} · ${d} + ${rem} = ${v}.`,
  );
}

/** II-11: dělitelné osmi beze zbytku = končí třemi nulami. */
export function qDivisible(rng: Rng): QuizQuestion {
  const h = int(rng, 1, 15);
  const good = pick(rng, [0b0000, 0b1000]);
  const bad = shuffled(
    rng,
    Array.from({ length: 16 }, (_, i) => i).filter((i) => (i & 7) !== 0),
  ).slice(0, 3);
  const c = (h << 4) | good;
  return make(
    'Které číslo jde vydělit osmi beze zbytku?',
    oct(c),
    bad.map((l) => [oct((h << 4) | l), tr`${oct((h << 4) | l)} nekončí třemi stíny. Při třech posunech by spadlo světlo a zůstal by zbytek.`] as const),
    'Osm jsou tři posuny. Co musí platit pro tři krystaly vpravo?',
    tr`${oct(c)} končí třemi stíny, takže při třech posunech nic nespadne: ${c} : 8 = ${c / 8}.`,
  );
}

/** II-13: záporné číslo jako doplněk. */
export function qNegative(rng: Rng): QuizQuestion {
  const b = int(rng, 2, 7);
  const comp = (16 - b) & 15;
  return make(
    tr`Jak se ve čtyřech krystalech zapíše −${b}?`,
    bin(comp, 4),
    [
      [bin(b, 4), tr`Tohle je kladné ${b}. Záporné číslo je doplněk: převrátit a přidat jednu.`],
      [bin(b ^ 15, 4), 'Jen převrácené. Ještě přidej jednu.'],
      [bin((comp + 1) & 15, 4), 'Jednička je navíc dvakrát. Převrať a přidej jednu jen jednou.'],
    ],
    tr`${b} = ${bin(b, 4)}. Převrať a přidej jednu.`,
    tr`${bin(b, 4)} převrácené je ${bin(b ^ 15, 4)}, plus jedna ${bin(comp, 4)}. Kontrola: ${bin(b, 4)} + ${bin(comp, 4)} = 1 0000, v nádobě zbude 0000.`,
  );
}

/** II-13: odčítání přičtením doplňku. Menšenec do 7, aby nejvyšší bit nesl znaménko jako v Kodexu. */
export function qComplementSum(rng: Rng): QuizQuestion {
  const a = int(rng, 2, 7);
  const b = int(rng, 1, a - 1);
  const c = (16 - b) & 15;
  const r = a - b;
  const full = bin(a + c, 5);
  return make(
    tr`Kolik je ${bin(a, 4)}${sub(2)} + ${bin(c, 4)}${sub(2)} v nádobě se čtyřmi krystaly?`,
    bin(r, 4),
    [
      [full, 'Tohle je pět krystalů. Přenos z nejlevějšího sloupce se do nádoby nevejde a vyteče do přepadu.'],
      [bin((a + b) & 15, 4), tr`To je ${a} + ${b}. Doplněk ale znamená −${b}, takže se odčítá.`],
      [bin((r + 1) & 15, 4), tr`O jedna víc. ${bin(c, 4)}${sub(2)} už je celý doplněk čísla ${b}, jednička navíc se nepřičítá.`],
    ],
    tr`${bin(c, 4)}${sub(2)} je doplněk čísla ${b}, tedy −${b}.`,
    tr`${bin(a, 4)}${sub(2)} + ${bin(c, 4)}${sub(2)} = ${full[0]} ${full.slice(1)}${sub(2)}. Přenos z nejlevějšího sloupce vyteče do přepadu a zbude ${bin(r, 4)}${sub(2)} = ${r}, což je ${a} − ${b}. Tenhle přenos není chyba, rozdíl vyšel správně.`,
  );
}

/**
 * II-13: přetečení se znaménkem. Dvě kladná čísla do 7 dají ve čtyřech krystalech 8 až 14, takže se
 * rozsvítí nejvyšší krystal a čteno se znaménkem vyjde záporné číslo. Přenos ven přitom nevznikne.
 */
export function qSignedOverflow(rng: Rng): QuizQuestion {
  let a = 0;
  let b = 0;
  do {
    a = int(rng, 1, 7);
    b = int(rng, 1, 7);
  } while (a + b < 8);
  const s = a + b;
  const neg = `−${16 - s}`;
  const read = (v: number, n: string | number) => tr`${bin(v, 4)}${sub(2)}, tedy ${n}`;
  return make(
    tr`Čtyři krystaly čteme se znaménkem, nesou tedy čísla −8 až 7. Co ukáže nádoba po ${bin(a, 4)}${sub(2)} + ${bin(b, 4)}${sub(2)} (${a} + ${b})?`,
    read(s, neg),
    [
      [read(s, s), tr`${s} se do rozsahu −8 až 7 nevejde. Nejvyšší krystal svítí, a tak se ${bin(s, 4)}${sub(2)} čte jako ${neg}.`],
      [read(s & 7, s & 7), 'Zahazuje se jen přenos z nejlevějšího sloupce, a ten tu nevznikl. Nejvyšší krystal zůstane svítit.'],
      [read(7, 7), 'Sčítačka se u největšího čísla nezastaví. Sečte jako vždy a výsledek se přečte se znaménkem.'],
    ],
    'Sečti jako obvykle. Pak se podívej na nejvyšší krystal: u čísla se znaménkem znamená zápor.',
    tr`${bin(a, 4)}${sub(2)} + ${bin(b, 4)}${sub(2)} = ${bin(s, 4)}${sub(2)}. Ven nic nevyteklo, ale nejvyšší krystal svítí, takže se ${bin(s, 4)}${sub(2)} čte jako ${neg}. Součet ${s} se do rozsahu −8 až 7 nevejde: to je přetečení se znaménkem.`,
  );
}

/** II-8 (Výpůjčka): odčítání s výpůjčkou. */
export function qSubtract(rng: Rng): QuizQuestion {
  let a = 0;
  let b = 0;
  do {
    a = int(rng, 6, 15);
    b = int(rng, 1, Math.min(7, a - 1));
  } while ((a & b) === b);
  const r = a - b;
  return make(
    tr`Kolik je ${bin(a, 4)}${sub(2)} − ${bin(b, 4)}${sub(2)}?`,
    bin(r, 4),
    [
      // Součet jen tehdy, když se vejde do čtyř krystalů: oříznutý by součet nebyl.
      ...(a + b < 16 ? [[bin(a + b, 4), tr`Tohle je součet ${a} + ${b}, ne rozdíl.`] as const] : []),
      [bin(a ^ b, 4), 'Odečteno sloupec po sloupci bez výpůjčky. Kde nebylo z čeho brát, je potřeba si půjčit od souseda.'],
      // Ostatní distraktory: rozdíl se dá ověřit sčítáním (rozdíl + menšitel = menšenec).
      ...[r > 0 ? r - 1 : r + 1, r + 1, r ^ 8].map(
        (x) => [bin(x & 15, 4), tr`To je ${x & 15}. Zkus to sčítáním: ${r} + ${b} = ${a}, takže ${a} − ${b} = ${r}.`] as const,
      ),
    ],
    'Kde nemáš z čeho brát, půjč si od souseda.',
    tr`${bin(a, 4)}${sub(2)} − ${bin(b, 4)}${sub(2)} = ${bin(r, 4)}${sub(2)}, tedy ${a} − ${b} = ${r}.`,
  );
}

/** II-8 (Výpůjčka): výpůjčka přes nuly. Od jedničky s k nulami vpravo se odečte 1 (1000 − 0001: tři výpůjčky). */
export function qBorrows(rng: Rng): QuizQuestion {
  const k = int(rng, 2, 4);
  // Nad jedničkou ještě něco svítí, ať číslo není vždy jen mocnina dvou; vše do pěti krystalů.
  const high = int(rng, 0, 31 >> (k + 1));
  const a = (high << (k + 1)) | (1 << k);
  const w = Math.max(4, bitLength(a));
  const loans = `${k} ${plural(k, 'výpůjčka', 'výpůjčky', 'výpůjček')}`;
  return make(
    tr`Kolik výpůjček proběhne při ${bin(a, w)}${sub(2)} − ${bin(1, w)}${sub(2)}?`,
    k,
    [
      [1, 'Jedna výpůjčka nestačí. Soused vlevo má také nulu, a tak si nejdřív půjčí od svého souseda.'],
      [k + 1, 'Sloupec s jedničkou, od kterého se nakonec půjčuje, si už nepůjčuje: má z čeho dát.'],
      [0, 'Hned v prvním sloupci zprava je 0 − 1. Bez výpůjčky to nejde.'],
    ],
    'Začni vpravo. Kdo nemá z čeho půjčit, půjčí si nejdřív od souseda vlevo.',
    tr`${bin(a, w)}${sub(2)} − ${bin(1, w)}${sub(2)} = ${bin(a - 1, w)}${sub(2)}, tedy ${a} − 1 = ${a - 1}. Všechny ${k} nuly vpravo si postupně půjčí od souseda vlevo: ${loans}. Jednička, od které výpůjčka vyšla, si už nepůjčuje.`,
  );
}

/** Páky Vah Osudu (stejné jako v generators2.ts). */
const FATE_OPS: TideOp[] = ['shl', 'shr', 'inc', 'dec'];

/**
 * Nejkratší cesta ve Vahách Osudu (šest krystalů) bez přetočení a bez shození světla přes levý okraj.
 * exact: půlit jen sudá čísla. Otázka říká „rozpůlit“, takže cesta bez ubírání nesmí počítat
 * s tím, že lichému číslu spadne jednička (13 → 6).
 */
function fatePath(from: number, to: number, ops: TideOp[], exact = false): number[] {
  const prev = new Map<number, number>([[from, -1]]);
  const queue = [from];
  for (let q = 0; q < queue.length; q++) {
    const v = queue[q];
    if (v === to) {
      const path = [v];
      while (prev.get(path[0])! >= 0) path.unshift(prev.get(path[0])!);
      return path;
    }
    for (const op of ops) {
      const r = applyOp(op, v, 6);
      if (r.spill === 'left' || r.spill === 'wrap' || (exact && r.spill === 'right') || prev.has(r.value)) continue;
      prev.set(r.value, v);
      queue.push(r.value);
    }
  }
  return [];
}

/** Zkouška Vah Osudu pro kvíz: best = nejkratší cesta s přestřelením, up = délka cesty bez ubírání. */
type FateTask = { from: number; to: number; best: number[]; up: number };
let fateTasks: FateTask[] | null = null;

/**
 * Zkoušky Vah Osudu, kde nejkratší cesta cíl přestřelí o jednu a posledním tahem ubere
 * (12 → 24 → 48 → 47), je kratší než cesta bez ubírání a nepotřebuje žádný trik: počet tahů je
 * distance z Přílivu, tedy limit, který Osud dá. V šesti krystalech jich je kolem třiceti, a tak se
 * spočítají jednou a losuje se z nich.
 */
function fateCandidates(): FateTask[] {
  if (fateTasks) return fateTasks;
  const fate = { bits: 6, ops: FATE_OPS, tasks: [] };
  const noDec: TideOp[] = ['shl', 'shr', 'inc'];
  const out: FateTask[] = [];
  for (let from = 2; from <= 31; from++) {
    for (let to = 17; to <= 62; to++) {
      const d = fatePath(from, to, FATE_OPS).length - 1;
      if (from === to || d < 3 || d > 6 || distance(fate, from, to) !== d) continue;
      // Bez ubírání až na cíl + 1; s posledním tahem −1 má pak cesta tolik tahů, kolik má vrcholů.
      const over = fatePath(from, to + 1, noDec, true);
      const up = fatePath(from, to, noDec, true).length - 1;
      if (over.length === d && up > d) out.push({ from, to, best: [...over, to], up });
    }
  }
  return (fateTasks = out);
}

/** II-14 (Váhy Osudu): kolik tahů Osud dovolí, když se vyplatí cíl přestřelit a ubrat jednu. */
export function qFateSteps(rng: Rng): QuizQuestion {
  const { from, to, best, up: u } = pick(rng, fateCandidates());
  const d = best.length - 1;
  const moves = (n: number) => `${n} ${plural(n, 'tah', 'tahy', 'tahů')}`;
  return make(
    tr`Kolik tahů nejméně potřebuješ z ${from} na ${to}, když smíš zdvojit, rozpůlit, přidat jednu a ubrat jednu?`,
    d,
    [
      [u, 'Tolik tahů má cesta bez ubírání. Kratší je cíl přestřelit a pak ubrat jednu.'],
      [to - from, 'Tolik tahů by stálo přidávat po jedné. Zdvojení dělá velké kroky.'],
      [d + 1, tr`Jde to o tah rychleji: ${best.join(' → ')}.`],
      [d - 1, tr`Tak krátká cesta není. I s přestřelením a ubráním jedné je potřeba ${moves(d)}.`],
    ],
    'Zkus to od cíle. Liché číslo nevznikne zdvojením: vzniklo přidáním, nebo ubráním jedné.',
    tr`Nejkratší cesta je ${best.join(' → ')}, tedy ${moves(d)}: cíl přestřelí až na ${best.at(-2)} a pak ubere jednu. Cesta bez ubírání má ${moves(u)}.`,
  );
}

/** II-14: násobení mocninou dvou posunem. */
export function qFastMul(rng: Rng): QuizQuestion {
  const v = int(rng, 3, 7);
  const k = int(rng, 1, 3);
  const m = 2 ** k;
  const w = Math.max(4, bitLength(v << k));
  const places = (n: number) => ({ 1: tr('jedno místo'), 2: tr('dvě místa'), 3: tr('tři místa'), 4: tr('čtyři místa'), 8: tr('osm míst') })[n] ?? tr`${n} míst`;
  const times = ['', tr('jednou'), tr('dvakrát'), tr('třikrát')][k];
  return make(
    tr`Jak nejrychleji spočítáš ${bin(v, 4)}${sub(2)} · ${m}?`,
    tr`posunem o ${places(k)} vlevo`,
    [
      [tr`sečtením ${m} kopií`, 'Jde to, ale pomalu. Násobení mocninou dvou je jen posun.'],
      [
        tr`posunem o ${places(m === 2 ? 2 : m)} vlevo`,
        tr`Každé místo posunu číslo zdvojí. ${k === 1 ? tr('Na zdvojení stačí jedno místo.') : tr`${m} = ${Array(k).fill(2).join(` ${TIMES} `)}, stačí tedy ${places(k)}.`}`,
      ],
      [tr`přičtením ${bin(m, k + 1)}${sub(2)}`, 'Přičítání nenásobí.'],
    ],
    `${m} = ${bin(m, k + 1)}${sub(2)}.`,
    tr`Násobit číslem ${m} znamená ${times} zdvojit, tedy posunout o ${places(k)}: ${bin(v, w)}${sub(2)} → ${bin(v << k, w)}${sub(2)}, tedy ${v} · ${m} = ${v * m}.`,
  );
}

// --- Akt III ---

/** III-5: v kolika řádcích desky svítí Pouto, nebo Rozcestí s víc vstupy. */
export function qTableLit(rng: Rng): QuizQuestion {
  const n = int(rng, 3, 4);
  const rows = 2 ** n;
  if (pick(rng, [true, false])) {
    return make(
      tr`Pouto ${withNum(n)} ${n} vstupy pustí světlo, jen když svítí všechny. V kolika řádcích desky zákona svítí lampa?`,
      1,
      [
        [n, 'Lampa nesvítí jednou za každý vstup. Všechny vstupy svítí naráz jen v jednom řádku.'],
        [rows / 2, 'Každý vstup svítí v polovině řádků. Pouto chce všechny naráz.'],
        [rows - 1, 'Tak často svítí Rozcestí. Pouto svítí, jen když svítí všechno.'],
      ],
      'Kolik řádků desky má světlo na všech vstupech?',
      tr`Všechny vstupy svítí jen v jediném řádku, ${'1'.repeat(n)}. V ostatních ${rows - 1} řádcích lampa mlčí.`,
    );
  }
  return make(
    tr`Rozcestí ${withNum(n)} ${n} vstupy pustí světlo, když svítí aspoň jeden. V kolika řádcích desky zákona svítí lampa?`,
    rows - 1,
    [
      [rows, tr`V řádku ${'0'.repeat(n)} nesvítí žádný vstup, a tak lampa mlčí.`],
      [n, 'Rozcestí nechce právě jeden vstup, stačí mu aspoň jeden.'],
      [rows / 2, 'V polovině řádků svítí první vstup. Rozcestí ale stačí kterýkoli.'],
    ],
    'Ve kterém řádku desky mlčí všechny vstupy?',
    tr`Lampa mlčí jen v řádku ${'0'.repeat(n)}. Svítí tedy ${inNum(rows - 1)} ${rows - 1} řádcích z ${rows}.`,
  );
}

/**
 * III-2: deska zákona pro n vstupů má 2ⁿ řádků. Každá špatná možnost je typická chyba s vysvětlením
 * (u n = 4 se 2n a 2ⁿ⁻¹ sejdou na osmičce a nastoupí 2ⁿ⁺¹).
 */
export function qTableRows(rng: Rng): QuizQuestion {
  const n = int(rng, 3, 5);
  return make(
    tr`Kolik řádků má deska zákona pro runu ${withNum(n)} ${n} vstupy?`,
    2 ** n,
    [
      [2 * n, 'Řádků nepřibývá po dvou. Každý vstup jejich počet zdvojí, jako krystal kombinace.'],
      [n, 'Řádek není jeden na každý vstup. Každý řádek je jedna kombinace všech vstupů naráz.'],
      [2 ** (n - 1), 'To je o jeden vstup méně.'],
      [2 ** (n + 1), 'To je o jeden vstup víc.'],
    ],
    tr`Každý řádek je jedna kombinace vstupů. Kolik kombinací ${plural(n, 'má', 'mají', 'má')} ${krystaly(n)}?`,
    tr`Každý vstup je světlo, nebo stín, takže řádků je 2${sup(n)} = ${2 ** n}. Stejně jako kombinací ${n} krystalů v Předsíni.`,
  );
}

// --- Strážce schodů: opakování na schodech mezi patry ---

/** Zrcadlový obraz čtveřice (nejlehčí krystal vlevo). */
const mirror4 = (v: number): number => parseInt([...bin(v, 4)].reverse().join(''), 2);

/** Schody: přečti nápis. Čtení čísel z Předsíně se jinak do konce základní cesty vypaří. */
export function qRead(rng: Rng): QuizQuestion {
  let v = 0;
  do v = int(rng, 5, 14);
  while (mirror4(v) === v || popcount(v) < 2);
  return make(
    tr`Kolik váží nápis ${bin(v, 4)}?`,
    v,
    [
      [mirror4(v), 'Čteš zrcadlově. Nejtěžší krystal, osmička, stojí vlevo.'],
      [popcount(v), 'To je počet světel. Každé ale váží jinak: zprava 1, 2, 4, 8.'],
      [v ^ 1, v & 1 ? 'Pravý krystal svítí a váží 1. Přičti i jeho váhu.' : 'Pravý krystal je ve stínu, neváží nic.'],
      [v + 2, tr`Sečti jen váhy svítících krystalů: ${terms(v)} = ${v}.`],
    ],
    'Zprava váží 1, 2, 4, 8. Sečti váhy svítících krystalů.',
    `${bin(v, 4)} = ${terms(v)} = ${v}.`,
  );
}

/**
 * Schody do Síně Počtářů: kolik váží soused. Na tom, že každý krystal váží dvakrát víc než soused
 * vpravo, stojí zákon dvojice, posun i násobení kopiemi (D-II-01).
 */
export function qNeighborWeight(rng: Rng): QuizQuestion {
  if (pick(rng, [true, false])) {
    const w = pick(rng, [4, 8, 16, 32]);
    return make(
      tr`Krystal v řadě váží ${w}. Kolik váží jeho soused vlevo?`,
      2 * w,
      [
        [w + 1, 'Váhy nerostou o jedničku. Každý krystal váží dvakrát víc než soused vpravo.'],
        [w / 2, 'Tolik váží soused vpravo. Vlevo stojí těžší krystal.'],
        [4 * w, 'To je krystal o dvě místa vlevo. Soused váží jen dvakrát víc.'],
      ],
      'Váhy zprava: 1, 2, 4, 8, 16… Jak se mění od krystalu ke krystalu?',
      tr`Každý krystal váží dvakrát víc než soused vpravo: ${w} · 2 = ${2 * w}.`,
    );
  }
  const w = pick(rng, [8, 16, 32, 64]);
  return make(
    tr`Krystal v řadě váží ${w}. Kolik váží jeho soused vpravo?`,
    w / 2,
    [
      [w - 1, 'Váhy neklesají o jedničku. Soused vpravo váží polovinu.'],
      [2 * w, 'Tolik váží soused vlevo. Vpravo stojí lehčí krystal.'],
      [w / 4, 'To je krystal o dvě místa vpravo. Soused váží polovinu.'],
    ],
    'Váhy zprava: 1, 2, 4, 8, 16… Jak se mění od krystalu ke krystalu?',
    tr`Každý krystal váží polovinu souseda vlevo: ${w} : 2 = ${w / 2}.`,
  );
}

/** Schody: zapiš číslo krystaly. */
export function qWrite(rng: Rng): QuizQuestion {
  let v = 0;
  do v = int(rng, 5, 14);
  while (mirror4(v) === v);
  return make(
    tr`Jak se čtyřmi krystaly zapíše ${v}?`,
    bin(v, 4),
    [
      [bin(mirror4(v), 4), 'Zrcadlově. Nejtěžší krystal stojí vlevo.'],
      [bin(v - 1, 4), tr`To je ${v - 1}.`],
      [bin(v + 1, 4), tr`To je ${v + 1}.`],
    ],
    'Začni vlevo: vejde se osmička? Pak čtyřka, dvojka a jednička.',
    tr`${v} = ${terms(v)}, tedy ${bin(v, 4)}.`,
  );
}

/** Schody: sečti dvě čtveřice s přenosem. */
export function qAdd(rng: Rng): QuizQuestion {
  let a = 0;
  let b = 0;
  do {
    a = int(rng, 3, 9);
    b = int(rng, 3, 15 - a);
  } while ((a & b) === 0);
  const s = a + b;
  return make(
    tr`Kolik je ${bin(a, 4)}${sub(2)} + ${bin(b, 4)}${sub(2)}?`,
    bin(s, 4),
    [
      [bin(a ^ b, 4), 'Sečteno bez přenosů. Dvě světla ve sloupci dají 10₂: dole stín a dvojice přeteče doleva jako jedno světlo.'],
      [bin(a | b, 4), 'Kde svítí obě světla, nestačí nechat jedno. Dvojice přeteče jako jedno světlo do sousedního sloupce.'],
      ...[(s + 1) & 15, s - 1].map((x) => [bin(x, 4), tr`To je ${x}, ale ${a} + ${b} = ${s}. Sečti znovu zprava po sloupcích.`] as const),
    ],
    'Sčítej zprava po sloupcích. Dvě světla ve sloupci: dole stín a přenos doleva.',
    tr`${bin(a, 4)}${sub(2)} + ${bin(b, 4)}${sub(2)} = ${bin(s, 4)}${sub(2)}, tedy ${a} + ${b} = ${s}.`,
  );
}

/** Schody: pozná runu podle zákona. */
export function qRuneByRule(rng: Rng): QuizQuestion {
  const runes: Rune[] = ['and', 'or', 'xor', 'nand', 'nor'];
  const rune = pick(rng, runes);
  const others = shuffled(
    rng,
    runes.filter((r) => r !== rune),
  ).slice(0, 3);
  return make(
    tr`Která runa ${RUNE_RULE[rune]}?`,
    RUNE_NAME[rune],
    others.map((r) => [RUNE_NAME[r], runeLaw(r)] as const),
    'Vzpomeň si na desky zákona ze Zahrady.',
    runeLaw(rune),
  );
}

// --- Sudé a liché (I-9) ---

/** I-9: které číslo je liché (pozná se podle pravého krystalu). */
export function qOdd(rng: Rng): QuizQuestion {
  const odd = int(rng, 0, 127) * 2 + 1;
  const evens = shuffled(
    rng,
    Array.from({ length: 40 }, () => int(rng, 1, 127) * 2),
  ).filter((v, k, all) => all.indexOf(v) === k);
  // Typická chyba: sudé číslo s mnoha světly vypadá „liše“.
  const busy = evens.sort((x, y) => popcount(y) - popcount(x));
  return make(
    'Které z těchto čísel je liché?',
    oct(odd),
    busy.slice(0, 3).map((v) => [oct(v), tr`${oct(v)} končí stínem, takže je sudé. O lichosti rozhoduje jen pravý krystal.`] as const),
    'Lichost pozná jediný krystal. Který?',
    tr`${oct(odd)} má rozsvícený pravý krystal s váhou 1, všechny ostatní váhy jsou sudé.`,
  );
}

/** I-9: kolikrát jde číslo vydělit dvěma beze zbytku (počet nul vpravo). */
export function qTrailing(rng: Rng): QuizQuestion {
  const k = int(rng, 1, 4);
  const v = ((int(rng, 0, 7) << 1) | 1) << k;
  const zeros = (n: number) => `${n} ${plural(n, 'stín', 'stíny', 'stínů')}`;
  return make(
    tr`Kolikrát za sebou jde ${oct(v & 0xff)} vydělit dvěma beze zbytku?`,
    k,
    [
      [popcount(v & 0xff), 'To je počet světel. Dělení dvěma ale hlídá stíny vpravo.'],
      [k + 1, tr`${k === 1 ? tr('Vpravo je jen jeden stín.') : tr`Vpravo jsou jen ${zeros(k)}.`} Potom přijde světlo a půlit beze zbytku už nejde.`],
      [k - 1 || k + 2, 'Počítej stíny vpravo, dokud nepřijde první světlo.'],
      [k + 2, tr`Za prvním světlem zprava už stíny nepočítej. Stínů vpravo je ${k === 1 ? tr('jen jeden') : k}.`],
      [k + 3, 'Tolikrát ne: jakmile stojí vpravo světlo, další půlení nechá zbytek 1.'],
    ],
    'Každý stín vpravo je jedno půlení beze zbytku.',
    tr`${oct(v & 0xff)} končí ${k === 1 ? tr('jedním stínem') : tr`${k} stíny`}, takže jde ${k === 1 ? tr('jednou') : tr`${k}krát`} vydělit dvěma beze zbytku. ${v} : ${2 ** k} = ${v >> k}.`,
  );
}
