/**
 * Losování obvodů a desek pro Zahradu Bran (Akt III). Stejně jako jinde: úlohy na procvičování
 * a zkoušky se při každém vstupu vylosují znovu, aby se nedaly opsat od souseda.
 */
import { popcount } from '../core/bits';
import type { Rune } from '../core/logic';
import { lampTable, type Circuit, type GateConfig, type GateTask } from '../core/puzzles/gate';
import type { MaskConfig, MaskTask } from '../core/puzzles/mask';
import type { TableConfig, TableTask } from '../core/puzzles/table';
import { int, pick, shuffled, type Rng } from '../core/random';
import { tr } from '../i18n';

/** Nabídky run pro prázdné kameny: se dvěma vstupy (TWO) a s jedním (ONE). */
const TWO: Rune[] = ['and', 'or', 'xor'];
const ONE: Rune[] = ['id', 'not'];

/** Jediná runa mezi dvěma vstupy a lampou. */
export function single(rune: Rune): Circuit {
  return { inputs: ['A', 'B'], nodes: [{ id: 'r', rune, from: ['A', 'B'], col: 1, row: 0.5 }], output: 'r' };
}

/** Řetěz: runa se dvěma vstupy a za ní runa s jedním (pevné runy, nebo prázdné kameny). */
export function chain(first?: Rune, second?: Rune): Circuit {
  return {
    inputs: ['A', 'B'],
    nodes: [
      { id: 'g1', ...(first ? { rune: first } : { choices: TWO }), from: ['A', 'B'], col: 1, row: 0.5 },
      { id: 'g2', ...(second ? { rune: second } : { choices: ONE }), from: ['g1'], col: 2, row: 0.5 },
    ],
    output: 'g2',
  };
}

/** Větve: každý vstup projde svou runou (Průchod / Obraceč) a obě se slijí ve třetí. */
export function branch(fixed?: { a: Rune; b: Rune; join: Rune }): Circuit {
  return {
    inputs: ['A', 'B'],
    nodes: [
      { id: 'na', ...(fixed ? { rune: fixed.a } : { choices: ONE }), from: ['A'], col: 1, row: 0 },
      { id: 'nb', ...(fixed ? { rune: fixed.b } : { choices: ONE }), from: ['B'], col: 1, row: 1 },
      { id: 'g', ...(fixed ? { rune: fixed.join } : { choices: TWO }), from: ['na', 'nb'], col: 2, row: 0.5 },
    ],
    output: 'g',
  };
}

/** Deska zákona hotového obvodu (jak lampa svítí v každém řádku). */
const tableFrom = (c: Circuit): number[] => lampTable(c).map((v) => v ?? 0);

/**
 * Nápovědy ke zkoumání hotové runy se dvěma vstupy. Pořadí v nápovědě 2 jde po jediné změně
 * (jako ukázka kroku), takže stačí ideální tři doteky (H-III-16). Třetí text zůstává: ukázka
 * kroku při zkoumání jen zvýrazní vstup a vlastní větu nemá.
 */
export const EXPLORE_HINTS: [string, string, string] = [
  'Každým dotekem přepni jeden vstup a sleduj lampu.',
  'Kombinace jsou čtyři: oba stín, jen A, oba světlo, jen B. V tomhle pořadí stačí tři doteky.',
  'Zvýrazněný vstup vede k nové kombinaci.',
];

/**
 * Nápovědy ke stavbě větvení s jedním Obracečem: lampa je v jednom řádku jiná než ve zbylých třech.
 * Má svítit jen tam, je to Pouto a obrací se vstup, který tam mlčí; má mlčet jen tam, je to
 * Rozcestí a obrací se vstup, který tam svítí. Třetí text nemá: krok s větou dá ukázka kroku.
 */
export const BRANCH_HINTS: [string, string] = [
  'Začni od brány: ve kterém řádku má lampa jiný stav než ve zbylých třech?',
  'Má lampa svítit jen v jednom řádku? Spoj cesty Poutem a obrať vstup, který v tom řádku mlčí. Má mlčet jen v jednom řádku? Spoj cesty Rozcestím a obrať vstup, který v tom řádku svítí.',
];

/** Úloha s prázdnými kameny, jejíž cíl je deska daného pevného obvodu. */
function slotsLike(empty: Circuit, solved: Circuit): GateTask {
  return { circuit: empty, mode: 'slots', target: tableFrom(solved) };
}

/** Stavba větvení: prázdné kameny, cíl z daného větvení a nápovědy pro větvení. */
export function branchTask(fixed: { a: Rune; b: Rune; join: Rune }): GateTask {
  return { ...slotsLike(branch(), branch(fixed)), hints: BRANCH_HINTS };
}

/**
 * Náhodné větvení s právě jedním Obracečem, spojené Poutem nebo Rozcestím (PLAN 3.5).
 * Dva Obraceče by chtěly De Morgana, kterého objeví až Zrcadla (III-8).
 */
function randomBranch(rng: Rng): { a: Rune; b: Rune; join: Rune } {
  const [a, b] = pick(rng, [
    ['not', 'id'],
    ['id', 'not'],
  ] as [Rune, Rune][]);
  return { a, b, join: pick(rng, ['and', 'or'] as Rune[]) };
}

/**
 * III-5: tři desky k poznání a dvě k vyplnění (lampa pod závojem, deska se píše podle runy).
 * Poznávané runy se losují nezávisle, ať poslední nejde uhodnout vylučováním, ale aspoň dvě různé.
 * Vyplňují se dvě různé runy a runa, kterou poznávání vynechalo, mezi nimi je: závěr „Pět desek,
 * tři runy.“ pak platí vždy.
 */
export function genIII5(rng: Rng): TableConfig {
  let veiled: Rune[];
  do veiled = [pick(rng, TWO), pick(rng, TWO), pick(rng, TWO)];
  while (new Set(veiled).size < 2);
  // Runu, kterou poznávání vynechalo, hráč aspoň vyplní; druhá vyplňovaná je některá ze zbylých.
  const missing = TWO.filter((r) => !veiled.includes(r));
  const others = shuffled(rng, TWO.filter((r) => !missing.includes(r)));
  const fills = shuffled(rng, [...missing, ...others].slice(0, 2));
  const identify = (rune: Rune): TableTask => ({ mode: 'identify', circuit: single(rune), choices: TWO, answer: rune });
  const fill = (rune: Rune): TableTask => ({ mode: 'fill', circuit: single(rune) });
  return { tasks: [identify(veiled[0]), fill(fills[0]), identify(veiled[1]), fill(fills[1]), identify(veiled[2])] };
}

/** III-6: Zlomené pouto a Zavřené rozcestí v losovaném pořadí, Rovnost a jedno větvení. */
export function genIII6(rng: Rng): GateConfig {
  const [first, second] = shuffled(rng, ['and', 'or'] as Rune[]);
  // Třetí řetěz je vždy Rovnost (Výluka a Obraceč): Echo ji po něm pojmenuje a Hlubina na ni staví.
  return {
    tasks: [
      slotsLike(chain(), chain(first, 'not')),
      slotsLike(chain(), chain(second, 'not')),
      slotsLike(chain(), chain('xor', 'not')),
      exploreBranch,
      branchTask(randomBranch(rng)),
    ],
  };
}

/**
 * III-6: hotové větvení (obrácené A a k tomu B) na prozkoumání, než ho hráč postaví.
 * Má nápovědy zkoumání: nápovědy komnaty mluví o kamenech, které se tu neosazují.
 */
export const exploreBranch: GateTask = {
  mode: 'explore',
  circuit: branch({ a: 'not', b: 'id', join: 'and' }),
  say: 'Tohle je větvení: jeden vstup se obrátí, než se cesty sejdou. Vyzkoušej všechny čtyři kombinace. Kdy lampa svítí?',
  hints: EXPLORE_HINTS,
};

/** III-7 (deska): vyplnit desku pro řetěz s Obracečem a pro větvení. */
export function genIII7Fill(rng: Rng): TableConfig {
  const first = pick(rng, TWO);
  return { tasks: [{ mode: 'fill', circuit: chain(first, 'not') }, { mode: 'fill', circuit: branch(randomBranch(rng)) }] };
}

/** III-7 (kameny): dva řetězy a jedno větvení. */
export function genIII7Gate(rng: Rng): GateConfig {
  const firsts = shuffled(rng, TWO).slice(0, 2);
  return {
    tasks: [
      slotsLike(chain(), chain(firsts[0], pick(rng, ONE))),
      branchTask(randomBranch(rng)),
      slotsLike(chain(), chain(firsts[1], 'not')),
    ],
  };
}

/** III-7 (závoj): dvě různé runy z pěti. */
export function genIII7Identify(rng: Rng): TableConfig {
  const all: Rune[] = ['and', 'or', 'xor', 'nand', 'nor'];
  const [x, y] = shuffled(rng, all);
  const task = (answer: Rune): TableTask => ({ mode: 'identify', circuit: single(answer), choices: all, answer });
  return { tasks: [task(x), task(y)] };
}

// --- Hlubší síně Zahrady ---

/** Hlas většiny: tři Pouta (dvojice vstupů) a dvě Rozcestí; s prázdnými kameny, nebo hotový. */
export function majority(empty = false): Circuit {
  const two = (rune: Rune): { rune: Rune } | { choices: Rune[] } => (empty ? { choices: ['and', 'or'] } : { rune });
  return {
    inputs: ['A', 'B', 'C'],
    nodes: [
      { id: 'ab', ...two('and'), from: ['A', 'B'], col: 1, row: 0 },
      { id: 'ac', ...two('and'), from: ['A', 'C'], col: 1, row: 1 },
      { id: 'bc', ...two('and'), from: ['B', 'C'], col: 1, row: 2 },
      { id: 'o1', ...two('or'), from: ['ab', 'ac'], col: 2, row: 0.5 },
      { id: 'o2', ...two('or'), from: ['o1', 'bc'], col: 3, row: 1 },
    ],
    output: 'o2',
  };
}

/** Prapečeť: obvody jen z run NAND, vstupy run se nastavují točitými kameny. */
export function nandOnly(kind: 'not' | 'and' | 'or'): GateTask {
  const nand = (id: string, free: string[], col: number, row: number) => ({ id, rune: 'nand' as Rune, from: [], free, col, row });
  if (kind === 'not') {
    return { mode: 'slots', circuit: { inputs: ['A', 'B'], nodes: [nand('n1', ['A', 'B'], 1, 0.5)], output: 'n1' }, target: [1, 1, 0, 0] };
  }
  if (kind === 'and') {
    return {
      mode: 'slots',
      circuit: {
        inputs: ['A', 'B'],
        nodes: [
          { id: 'n1', rune: 'nand', from: ['A', 'B'], col: 1, row: 0.5 },
          nand('n2', ['A', 'B', 'n1'], 2, 0.5),
        ],
        output: 'n2',
      },
      target: [0, 0, 0, 1],
    };
  }
  return {
    mode: 'slots',
    circuit: {
      inputs: ['A', 'B'],
      nodes: [nand('n1', ['A', 'B'], 1, 0), nand('n2', ['A', 'B'], 1, 1), nand('n3', ['n1', 'n2'], 2, 0.5)],
      output: 'n3',
    },
    target: [0, 1, 1, 1],
  };
}

/** Méně je víc: starý obvod Lumenitů a runa, kterou ho jde nahradit. */
const LONG_FORMS: { rune: Rune; circuit: Circuit }[] = [
  {
    rune: 'or',
    circuit: {
      inputs: ['A', 'B'],
      nodes: [
        { id: 'na', rune: 'not', from: ['A'], col: 1, row: 0 },
        { id: 'nb', rune: 'not', from: ['B'], col: 1, row: 1 },
        { id: 'g', rune: 'and', from: ['na', 'nb'], col: 2, row: 0.5 },
        { id: 'o', rune: 'not', from: ['g'], col: 3, row: 0.5 },
      ],
      output: 'o',
    },
  },
  {
    rune: 'and',
    circuit: {
      inputs: ['A', 'B'],
      nodes: [
        { id: 'na', rune: 'not', from: ['A'], col: 1, row: 0 },
        { id: 'nb', rune: 'not', from: ['B'], col: 1, row: 1 },
        { id: 'g', rune: 'or', from: ['na', 'nb'], col: 2, row: 0.5 },
        { id: 'o', rune: 'not', from: ['g'], col: 3, row: 0.5 },
      ],
      output: 'o',
    },
  },
  { rune: 'nand', circuit: branch({ a: 'not', b: 'not', join: 'or' }) },
  { rune: 'nor', circuit: branch({ a: 'not', b: 'not', join: 'and' }) },
  { rune: 'xnor', circuit: chain('xor', 'not') },
  {
    rune: 'xor',
    circuit: {
      inputs: ['A', 'B'],
      nodes: [
        { id: 'o', rune: 'or', from: ['A', 'B'], col: 1, row: 0 },
        { id: 'a', rune: 'and', from: ['A', 'B'], col: 1, row: 1 },
        { id: 'n', rune: 'not', from: ['a'], col: 2, row: 1 },
        { id: 'g', rune: 'and', from: ['o', 'n'], col: 3, row: 0.5 },
      ],
      output: 'g',
    },
  },
];

/** Šest run se dvěma vstupy, ze kterých hráč vybírá v Méně je víc. */
const ONE_RUNE: Rune[] = ['and', 'or', 'xor', 'nand', 'nor', 'xnor'];

/**
 * Úloha Méně je víc: jediný kámen se šesti runami. Deska brány je pod závojem až do první
 * Zkoušky (D-III-07): runu hráč vybere podle starého obvodu, ne podle hotové desky.
 */
function shorter(form: { rune: Rune; circuit: Circuit }): GateTask {
  return {
    mode: 'slots',
    circuit: { inputs: ['A', 'B'], nodes: [{ id: 'r', choices: ONE_RUNE, from: ['A', 'B'], col: 1, row: 0.5 }], output: 'r' },
    target: tableFrom(form.circuit),
    reference: form.circuit,
    veilTarget: true,
  };
}

/** Méně je víc: čtyři různé staré obvody. */
export function genIII14(rng: Rng): GateConfig {
  return { tasks: shuffled(rng, LONG_FORMS).slice(0, 4).map(shorter) };
}

/** Méně je víc, pevná podoba: staré obvody pro dané runy v daném pořadí. */
export const lessIsMore = (runes: Rune[]): GateConfig => ({ tasks: runes.map((r) => shorter(LONG_FORMS.find((f) => f.rune === r)!)) });

/** Náhodná oktáva s aspoň daným počtem světel. */
const octave = (rng: Rng, min = 3, max = 6): number => {
  let v = 0;
  do v = int(rng, 1, 254);
  while (popcount(v) < min || popcount(v) > max);
  return v;
};

/** Náhodná podmnožina krystalů masky (aspoň k světel). */
const subsetOf = (rng: Rng, v: number, k: number): number => {
  let s = 0;
  do s = v & int(rng, 1, 255);
  while (popcount(s) < k || s === v);
  return s;
};

/**
 * Druhý nápis pro tutéž masku (F4, K-III-18): svítí všude, kde první nápis mlčel, takže obě úlohy
 * spolu projdou jen s maskou 0000 1111, ne s krystaly opsanými z prvního nápisu. V pravé čtveřici
 * aspoň jedno světlo (úloha není splněná prázdnou maskou).
 */
const sameMask = (rng: Rng, first: number): number => {
  let v = 0;
  do v = (~first & 0xff) | (first & int(rng, 0, 255));
  while (popcount(v) < 3 || popcount(v) > 6 || (v & 0x0f) === 0);
  return v;
};

/**
 * III-12 Masky: dvakrát vybrat (AND), dvakrát rozsvítit (OR), dvakrát přepnout (XOR). Za prvním
 * vybráním přijde druhý nápis se stejnou maskou (carry): maska platí pro každý nápis.
 */
export function genIII12(rng: Rng): MaskConfig {
  const a1 = octave(rng, 5, 7);
  const a2 = octave(rng, 4, 6);
  const o1 = octave(rng, 2, 4) & 0x0f;
  const o2 = octave(rng, 2, 3);
  const x1 = octave(rng, 3, 5);
  const x2 = octave(rng, 3, 5);
  const flip = (rng2: Rng) => {
    let f = 0;
    do f = int(rng2, 1, 255);
    while (popcount(f) < 2 || popcount(f) > 4);
    return f;
  };
  const extra = (v: number) => {
    let e = 0;
    do e = int(rng, 1, 255) & ~v & 0xff;
    while (popcount(e) < 2);
    return v | e;
  };
  const tasks: MaskTask[] = [
    { value: a1, op: 'and', target: a1 & 0x0f, ideal: 0x0f, say: 'Nech svítit jen pravou čtveřici.' },
    { value: a2, op: 'and', target: subsetOf(rng, a2, 2), say: 'Nech svítit jen ta světla, která žádá oltář.' },
    { value: o1 || 0x05, op: 'or', target: (o1 || 0x05) | 0xf0, ideal: 0xf0, say: 'Rozsviť celou levou čtveřici.' },
    { value: o2, op: 'or', target: extra(o2), say: 'Přidej světla, která žádá oltář. Svítící zůstanou.' },
    { value: x1, op: 'xor', target: x1 ^ 0xff, ideal: 0xff, say: 'Převrať všechny krystaly.' },
    { value: x2, op: 'xor', target: x2 ^ flip(rng), say: 'Přepni jen ty krystaly, které se mají změnit.' },
  ];
  // Druhý nápis se losuje až nakonec, ať ostatní úlohy zůstanou pro stejné semínko stejné.
  const b1 = sameMask(rng, a1);
  const say = 'Maska zůstala, nápis je nový. Nech svítit jen pravou čtveřici.';
  tasks.splice(1, 0, { value: b1, op: 'and', target: b1 & 0x0f, ideal: 0x0f, carry: true, say });
  return { bits: 8, tasks };
}

/** Zpráva Lumenitů: ECHO v ASCII. */
const ECHO = [0x45, 0x43, 0x48, 0x4f];

/** III-13 Tajná řeč: zašifrovat E klíčem, rozšifrovat E, C, H, O stejným klíčem a najít klíč druhé zprávy. */
export function genIII13(rng: Rng): MaskConfig {
  const draw = (not = -1) => {
    let key = 0;
    do key = int(rng, 1, 255);
    while (popcount(key) < 3 || popcount(key) > 5 || key === not);
    return key;
  };
  const key = draw();
  return secretSpeech(key, draw(key));
}

/** Druhá zpráva Lumenitů: EXIL v ASCII, anglicky EXILE (rozhodnutí autora, patro V ho může rozvést). */
const EXIL = [...tr('EXIL')].map((c) => c.charCodeAt(0));

/**
 * Tajná řeč: hráč zašifruje první písmeno a klíč zůstane v masce. Tentýž klíč pak sám rozšifruje
 * celou zprávu písmeno po písmenu (E, C, H, O). Pak přijde druhá zpráva s jiným klíčem: hráč zná jen
 * první písmeno, a z něj klíč najde (útok známým textem). Nalezený klíč zůstane v masce a sám
 * rozšifruje zbytek druhé zprávy (X, I, L, F4): jeden klíč na celou zprávu prozradí jediné písmeno.
 */
export function secretSpeech(key: number, other: number): MaskConfig {
  return {
    bits: 8,
    tasks: [
      { value: ECHO[0], op: 'xor', key, encrypt: true, say: 'Zašifruj první písmeno: nastav masku na klíč.' },
      ...ECHO.map((c) => ({ value: c ^ key, op: 'xor' as const, key, carry: true, say: 'Klíč zůstal v masce. Co udělá se šifrou?' })),
      {
        value: EXIL[0] ^ other,
        op: 'xor',
        target: EXIL[0],
        say: 'Druhá zpráva má jiný klíč, který neznáš. Víš jen, že začíná písmenem E (0100 0101). Najdi klíč.',
      },
      ...EXIL.slice(1).map((c) => ({
        value: c ^ other,
        op: 'xor' as const,
        key: other,
        carry: true,
        say: 'Nalezený klíč zůstal v masce. Co udělá se zbytkem zprávy?',
      })),
    ],
  };
}

/** III-15 (závoj): dvě runy z celé Zahrady, aspoň jedna z nových. */
export function genIII15Identify(rng: Rng): TableConfig {
  const all: Rune[] = ['and', 'or', 'xor', 'nand', 'nor', 'xnor', 'imp'];
  const first = pick(rng, ['xnor', 'imp'] as Rune[]);
  const second = pick(
    rng,
    all.filter((r) => r !== first && r !== 'and' && r !== 'or'),
  );
  const task = (answer: Rune): TableTask => ({ mode: 'identify', circuit: single(answer), choices: all, answer });
  return { tasks: [task(first), task(second)] };
}

/**
 * III-15 (Prapečeť): vždy Rozcestí jen z NAND, nejtěžší úloha z III-11 (H-III-15). Je to zrcadlo
 * (Zlomené pouto obrácených vstupů), takže závěr brány „umíš je zrcadlit“ platí. Losuje se jen
 * pořadí zdrojů na točitých kamenech: zkouška navíc po ukázce kroku pak není stejné klikání.
 */
export function genIII15Nand(rng: Rng): GateConfig {
  const task = nandOnly('or');
  if (pick(rng, [false, true])) return { tasks: [task] };
  const nodes = task.circuit.nodes.map((g) => (g.free ? { ...g, free: [...g.free].reverse() } : g));
  return { tasks: [{ ...task, circuit: { ...task.circuit, nodes } }] };
}

/**
 * III-15 (maska): jedno vybrání nebo rozsvícení a jedno přepnutí. Úlohy z genIII12 podle oltáře:
 * 2 vybrání, 4 rozsvícení, 6 přepnutí (1 je druhý nápis se stejnou maskou a bez první úlohy nedává smysl).
 */
export function genIII15Mask(rng: Rng): MaskConfig {
  const full = genIII12(rng);
  return { bits: 8, tasks: [full.tasks[pick(rng, [2, 4])], full.tasks[6]] };
}
