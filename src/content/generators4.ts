/**
 * Losování strojů pro Hlubinu Strojů (Akt IV). Brány patra vylosují při každém vstupu jinou
 * podobu zkoušek, ať se nedají opsat od souseda: jiné pořadí lamp rozdělovače, obrácenou výhybku,
 * „stejné“ nebo „různé“ u porovnávače, posun nahoru nebo dolů, jiné kódy operací.
 */
import type { Rune } from '../core/logic';
import { LIGHT, SHADOW, type MachineConfig, type MachineTask } from '../core/puzzles/machine';
import type { QuizQuestion } from './types';
import {
  alu,
  aluTarget,
  chainTask,
  compare2,
  compareTarget,
  decoder,
  decoderTarget,
  mux,
  muxTarget,
  runCounter,
  runScript,
  shiftLeftScript,
  shiftRegister,
  shiftRightScript,
  subtractTarget,
  subtractor,
} from './machines';
import { RUNE_NAME } from './runes';
import { int, pick, shuffled, until, type Rng } from './random';

export function decoderTask(order: number[], open: number[] = [0, 1, 2, 3]): MachineTask {
  const machine = decoder(order, open);
  return {
    mode: 'build',
    kind: 'decoder',
    machine,
    target: decoderTarget(machine, order),
    rule: 'Číslo A rozsvítí lampu se svým číslem.',
  };
}

export function muxTask(swap = false): MachineTask {
  const machine = mux(['V', 'nv'], ['V', 'nv'], ['and', 'or']);
  return {
    mode: 'build',
    kind: 'mux',
    machine,
    target: muxTarget(machine, swap),
    rule: swap ? 'Volič ve stínu pustí k lampě B, ve světle A.' : 'Volič ve stínu pustí k lampě A, ve světle B.',
  };
}

/** Druhá zkouška brány Hlubiny: rozdělovač a výhybka, každá úloha s vlastním zadáním. */
export function routeTasks(order: number[], swap: boolean): MachineTask[] {
  return [
    {
      ...decoderTask(order),
      say: 'Druhá zkouška, rozdělovač: natoč točité kameny tak, aby číslo A rozsvítilo lampu se svým číslem.',
    },
    {
      ...muxTask(swap),
      say: 'Druhá zkouška, výhybka: natoč točité kameny a vlož runu, aby volič pouštěl k lampě A, nebo B, jak žádá brána.',
    },
  ];
}

/**
 * Nápovědy porovnávače podle jména lampy. Platí v IV-4 i v bráně IV-7, kde se „stejné“ a „různé“
 * losuje. Kdo postaví přesně to, co říká nápověda 2, projde Zkouškou. Třetí text nemají: krok
 * s větou dá ukázka kroku.
 */
export function compareHints(same: boolean): [string, string] {
  return same
    ? [
        'Lampa se jmenuje „stejné“. Porovnávej po sloupcích: jsou krystaly A a B v jednom sloupci stejné?',
        'Rovnost (XNOR) svítí, když jsou oba krystaly stejné. Čísla jsou stejná, když se shodne každý sloupec, a to pohlídá Pouto (AND).',
      ]
    : [
        'Lampa se jmenuje „různé“. Kdy se liší dvě čísla? Musí se lišit každý sloupec, nebo stačí jeden?',
        'Výluka (XOR) svítí ve sloupci, kde se krystaly liší. Lampa má svítit, když se liší aspoň jeden sloupec, a to pohlídá Rozcestí (OR).',
      ];
}

export function compareTask(same: boolean): MachineTask {
  const machine = compare2(['xor', 'xnor'], ['and', 'or'], same ? 'stejné' : 'různé');
  return {
    mode: 'build',
    kind: 'compare',
    machine,
    target: compareTarget(machine, 2, same),
    rule: same ? 'Lampa svítí, když A = B.' : 'Lampa svítí, když se A a B liší.',
    hints: compareHints(same),
  };
}

export function shiftTask(dir: 'left' | 'right'): MachineTask {
  const machine =
    dir === 'left'
      ? shiftRegister(
          [
            ['X', 'f1', 'f0'],
            ['X', 'f2', 'f0'],
            ['X', 'f2', 'f1'],
          ],
          'bottom',
        )
      : shiftRegister(
          [
            ['X', 'f1', 'f0'],
            ['X', 'f2', 'f0'],
            ['X', 'f2', 'f1'],
          ],
          'top',
        );
  return {
    mode: 'build',
    kind: 'shift',
    machine,
    script: dir === 'left' ? shiftLeftScript : shiftRightScript,
    rule: dir === 'left' ? 'Každý tep posune světlo o patro výš.' : 'Každý tep posune světlo o patro níž.',
  };
}

/**
 * Nápovědy odčítačky podle úlohy. Doplněk zavádí nepovinná II-13, nápověda 1 ho proto odvodí
 * sama. Nápověda 2 dá princip a otázku, ve druhé úloze ale tak, aby stavba podle ní prošla.
 */
export function subtractHints(mode: 'invert' | 'switch'): [string, string] {
  return mode === 'invert'
    ? [
        'Odečíst B je totéž jako přičíst převrácené B a jedničku. Třeba 3 − 2: převrácené 010 je 101, tedy 5. 3 + 5 + 1 = 9, osmička přeteče a lampy ukážou 1.',
        'Kde na desce teče převrácené B? A jednička navíc má váhu 1: kterým vstupem nejlehčí sčítačky může přitéct?',
      ]
    : [
        'Teď rozhoduje M: když mlčí, stroj sčítá, když svítí, odčítá. Prázdný kámen nad každou sčítačkou bere B i M.',
        'Co dá Výluka (XOR) s M, když M mlčí, a co, když svítí? A jednička navíc má do nejlehčího sloupce přitéct jen při odčítání.',
      ];
}

export function subtractTask(mode: 'invert' | 'switch'): MachineTask {
  const machine = mode === 'invert' ? subtractor('invert', [SHADOW, LIGHT]) : subtractor('switch', [SHADOW, LIGHT, 'M']);
  return {
    mode: 'build',
    kind: 'subtract',
    machine,
    target: subtractTarget(machine, mode),
    say:
      mode === 'invert'
        ? 'Natoč točité kameny tak, aby stroj odčítal podle brány. Pak spusť Zkoušku.'
        : 'Natoč točité kameny a do prázdných kamenů vlož runy, ať stroj sčítá i odčítá podle brány. Pak spusť Zkoušku.',
    // Pravidlo nestaví na nepovinném Doplňku (II-13): přetočení dokola řekne samo, i u sčítání.
    rule:
      mode === 'invert'
        ? 'Lampy mají ukázat A − B. Záporný výsledek se přetočí dokola: −1 je 7, −2 je 6.'
        : 'Když M mlčí, lampy ukazují A + B. Když svítí, A − B. Přes 7 a pod 0 se výsledek přetočí: 7 + 1 je 0, 0 − 1 je 7.',
    hints: subtractHints(mode),
  };
}

/** Pravidlo voliče operace slovy: „Kód 0 = Pouto, 1 = Rozcestí…“. */
export const aluRule = (ops: Rune[]): string => 'Kód ' + ops.map((r, k) => `${k} = ${RUNE_NAME[r]}`).join(', ') + '.';

/** Voliče výhybek: kódy 0 až 3 shora dolů, nebo přehozené (0, 2, 1, 3). */
export const ALU_WIRING = { straight: ['O0', 'O0', 'O1'], crossed: ['O1', 'O1', 'O0'] } as const;

export function aluTask(ops: Rune[], open: 'runes' | 'selectors', wiring: keyof typeof ALU_WIRING = 'straight'): MachineTask {
  const machine =
    open === 'runes'
      ? alu(
          ops.map(() => ['and', 'or', 'xor', 'nand'] as Rune[]),
          [...ALU_WIRING[wiring]],
        )
      : alu(ops, [
          ['O1', 'O0'],
          ['O1', 'O0'],
          ['O1', 'O0'],
        ]);
  return {
    mode: 'build',
    kind: 'alu',
    machine,
    target: aluTarget(machine, ops),
    rule: aluRule(ops),
  };
}

/* ───────────── brána Hlubiny (IV-7) ───────────── */

export const genIV7Adder = (rng: Rng): MachineConfig => ({
  tasks: [chainTask(3, pick(rng, [0, 1]))],
});

/** Lampy rozdělovače nikdy popořadě: to by byla IV-6 znovu a nápověda „nejsou popořadě“ by lhala. */
export const genIV7Route = (rng: Rng): MachineConfig => ({
  tasks: routeTasks(
    until(
      () => shuffled(rng, [0, 1, 2, 3]),
      (order) => order.some((v, k) => v !== k),
    ),
    rng() < 0.5,
  ),
});

export const genIV7Compare = (rng: Rng): MachineConfig => ({
  tasks: [compareTask(rng() < 0.5)],
});

/* ───────────── velká brána Hlubiny (IV-15) ───────────── */

/** Počítadlo s chodem: paměť, sčítačka a Pouta v jednom stroji. Zkouška zhasne chod pokaždé jinde. */
export function runTask(a = 3, b = 2): MachineTask {
  return {
    mode: 'build',
    kind: 'run',
    machine: runCounter(['and', 'or', 'xor'], [SHADOW, LIGHT, 'C']),
    script: runScript(a, b),
    rule: 'Dokud svítí chod C, každý tep přičte jedničku. Tep při zhasnutém C počítadlo vynuluje.',
  };
}

export const genIV15Run = (rng: Rng): MachineConfig => ({
  tasks: [runTask(int(rng, 2, 5), int(rng, 1, 4))],
});

/** Volič s jinými kódy i jinak zapojenými voliči výhybek: pořadí run se musí vyčíst z cest. */
export const genIV15Alu = (rng: Rng): MachineConfig => ({
  tasks: [aluTask(shuffled(rng, ['and', 'or', 'xor', 'nand'] as Rune[]), 'runes', pick(rng, ['straight', 'crossed'] as const))],
});

/* ───────────── kvízy s losovanými čísly ───────────── */

const bin = (v: number, width: number) => v.toString(2).padStart(width, '0');
/** Dvojkové číslo v kvízu s indexem ₂ (slovníček, C1). */
const bin2 = (v: number, width: number) => `${bin(v, width)}₂`;
/** Rozklad na váhy od nejvyšší: 6 → „4 + 2“. */
const terms = (v: number): string =>
  [4, 2, 1]
    .filter((w) => v & w)
    .map(String)
    .join(' + ');

/**
 * Otázka se správnou odpovědí na prvním místě a třemi různými špatnými, každá s vysvětlením,
 * proč je to chyba (why). Opakované hodnoty se přeskočí.
 */
function withWhy(question: string, correct: string, wrong: [string, string][], hint: string, explain: string): QuizQuestion {
  const options = [correct];
  const why = [''];
  for (const [value, reason] of wrong) {
    if (options.includes(value)) continue;
    options.push(value);
    why.push(reason);
    if (options.length === 4) break;
  }
  return { question, options, why, correct: 0, hint, explain };
}

/** Lampy 2 a 1 sčítačky slovy podle hodnoty 0 až 3. */
const LAMPS: readonly string[] = ['nesvítí žádná', 'svítí jen lampa 1', 'svítí jen lampa 2', 'svítí obě'];

/** Které vstupy svítí a které mlčí: „svítí jen A“, „svítí A a P, B mlčí“, „svítí A, B i P“. */
function litWords(names: string[], on: number[]): string {
  const lit = names.filter((_, k) => on[k]);
  const dark = names.filter((_, k) => !on[k]);
  if (!dark.length) return `svítí ${lit.slice(0, -1).join(', ')} i ${lit[lit.length - 1]}`;
  if (lit.length === 1) return `svítí jen ${lit[0]}`;
  return `svítí ${lit.join(' a ')}, ${dark.join(' a ')} mlčí`;
}

/**
 * Malý počtář (IV-1) pro vylosované vstupy: co ukážou lampy 2 a 1. Typické chyby: Rozcestí místo
 * Výluky na lampě 1 (u 1 + 1 svítí obě) a zapomenutý přenos.
 */
export function qHalfAdder(rng: Rng): QuizQuestion {
  const [a, b] = pick(rng, [
    [1, 0],
    [0, 1],
    [1, 1],
  ]);
  const s = a + b;
  const reason = (v: number): string => {
    if (s === 2) {
      if (v === 3) return 'Lampa 1 je Výluka (XOR), ne Rozcestí (OR): u dvou světel zhasne. 1 + 1 = 10₂.';
      if (v === 1) return 'Chybí přenos. 1 + 1 = 10₂: dole zůstane stín a jednička teče do lampy 2.';
      return 'Dvě světla nezmizí. 1 + 1 = 10₂, takže svítí lampa 2.';
    }
    if (v === 2) return 'Lampa 2 je přenos, Pouto (AND). Svítí, jen když svítí A i B.';
    if (v === 3) return 'Obě lampy by byly 11₂, tedy tři. Ze dvou světel je nejvýš 1 + 1 = 10₂.';
    return 'Jedno světlo dá 1. Lampa 1 je Výluka (XOR): svítí, když svítí právě jeden vstup.';
  };
  const wrong = [3, 2, 1, 0].filter((v) => v !== s).map((v): [string, string] => [LAMPS[v], reason(v)]);
  return withWhy(
    `Na vstupech Malého počtáře (poloviční sčítačky) ${litWords(['A', 'B'], [a, b])}. Co ukážou lampy 2 a 1?`,
    LAMPS[s],
    wrong,
    'Lampa 1 je nižší řád součtu, lampa 2 přenos. Kolik je to dvojkově?',
    `${a} + ${b} = ${bin2(s, 2)}. Lampa 2 je přenos, Pouto (AND), lampa 1 nižší řád, Výluka (XOR).`,
  );
}

/**
 * Velký počtář (IV-2) pro vylosované vstupy A, B a přenos P. Typické chyby: zapomenutý přenos
 * (sečte se jen A + B) a Rozcestí místo Výluky na lampě 1 (dvě světla rozsvítí obě lampy).
 */
export function qFullAdder(rng: Rng): QuizQuestion {
  // Přenos P svítí vždy: otázka je o třetím světle ve sloupci (bez něj by to byl Malý počtář).
  const [a, b] = pick(rng, [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ]);
  const p = 1;
  const s = a + b + p;
  const lit = ['', 'jedno světlo', 'dvě světla', 'tři světla'][s];
  const reason = (v: number): string => {
    if (v === a + b) return `Přenos P se nesečetl. ${a} + ${b} = ${a + b}, ale do sloupce teče i P: ${a} + ${b} + 1 = ${bin2(s, 2)}.`;
    if (s === 2 && v === 3) return 'Lampa 1 není Rozcestí (OR). Je to nižší řád a svítí jen při lichém počtu světel. Při dvou světlech zhasne: 1 + 1 = 10₂.';
    return `To by byl součet ${v}. Svítí ${lit}: ${a} + ${b} + ${p} = ${bin2(s, 2)}.`;
  };
  const wrong = [0, 1, 2, 3].filter((v) => v !== s).map((v): [string, string] => [LAMPS[v], reason(v)]);
  return withWhy(
    `Na vstupech Velkého počtáře ${litWords(['A', 'B', 'P'], [a, b, p])}. Co ukážou lampy 2 a 1?`,
    LAMPS[s],
    wrong,
    'Sečti všechna tři světla, i přenos P. Kolik je to dvojkově?',
    `${a} + ${b} + ${p} = ${s} = ${bin2(s, 2)}. Lampa 1 je nižší řád: Výluka (XOR) A a B a za ní Výluka s P. Svítí tedy při lichém počtu světel. Lampa 2 je přenos doleva.`,
  );
}

/** Kdy svítí lampa výhybky: možnosti jsou pořád tytéž, správná podle toho, co svítí na A a B. */
const MUX_OPTIONS = ['jen když volič mlčí', 'jen když volič svítí', 'pokaždé, ať je volič jakýkoli', 'nikdy, ať je volič jakýkoli'] as const;
/** Lampa při stínu a při světle voliče, jak to tvrdí každá možnost. */
const MUX_CLAIM: [number, number][] = [
  [1, 0],
  [0, 1],
  [1, 1],
  [0, 0],
];

/**
 * Výhybka (IV-5): při jakém voliči svítí lampa, když A a B svítí, nebo mlčí. Typická chyba je
 * přehozený volič (ve stínu teče B). Vysvětlení jmenuje cestu, na které možnost nesedí.
 */
export function qMux(rng: Rng): QuizQuestion {
  const [a, b] = pick(rng, [
    [1, 0],
    [0, 1],
    [1, 1],
    [0, 0],
  ]);
  const truth = [a, b];
  const s = (v: number) => (v ? 'svítí' : 'mlčí');
  const path = (v: number) => `Ve ${v ? 'světle' : 'stínu'} voliče teče ${v ? 'B' : 'A'}, a ${v ? 'B' : 'A'} ${s(truth[v])}.`;
  const right = MUX_CLAIM.findIndex(([d, l]) => d === a && l === b);
  const reason = (k: number): string => {
    const [d, l] = MUX_CLAIM[k];
    const off = [0, 1].filter((v) => [d, l][v] !== truth[v]);
    const swapped = d === b && l === a;
    return `${swapped ? 'Přehozený volič. ' : ''}${off.map(path).join(' ')}`;
  };
  const wrong = MUX_CLAIM.map((_, k) => k)
    .filter((k) => k !== right)
    .map((k): [string, string] => [MUX_OPTIONS[k], reason(k)]);
  const so = [
    'svítí, jen když volič mlčí',
    'svítí, jen když volič svítí',
    'svítí pokaždé, ať je volič jakýkoli',
    'nesvítí nikdy, ať je volič jakýkoli',
  ][right];
  return withWhy(
    `Krystal A výhybky ${s(a)}, krystal B ${s(b)}. Kdy svítí lampa?`,
    MUX_OPTIONS[right],
    wrong,
    'Kterou cestu pustí volič ve stínu a kterou ve světle?',
    `Volič ve stínu pouští k lampě A, ve světle B. A ${s(a)} a B ${s(b)}, takže lampa ${so}.`,
  );
}

/** Zrcadlový obraz tří krystalů (nejlehčí vlevo). */
const mirror3 = (v: number): number => ((v & 1) << 2) | (v & 2) | ((v & 4) >> 2);

/**
 * Rozdělovač se třemi krystaly (IV-6): kterou lampu číslo rozsvítí. Typické chyby: prohozené váhy
 * (čtení zrcadlově), počet světel místo čísla a představa, že každé světlo rozsvítí svou lampu.
 */
export function qDecoder(rng: Rng): QuizQuestion {
  // Aspoň dvě světla: jinak by „lampy 4 a 2“ splynuly se správnou odpovědí.
  const v = pick(rng, [3, 5, 6, 7]);
  const m = mirror3(v);
  const count = [4, 2, 1].filter((w) => v & w).length;
  const weights = [4, 2, 1].filter((w) => v & w);
  const several = weights.length === 3 ? 'lampy 4, 2 a 1' : `lampy ${weights.join(' a ')}`;
  const wrong: [string, string][] = [
    [`lampa ${m}`, `Čteš zrcadlově. Nejtěžší krystal, čtyřka, stojí vlevo: ${bin2(v, 3)} = ${terms(v)} = ${v}.`],
    [several, `Rozdělovač rozsvítí právě jednu lampu: tu s číslem ${terms(v)} = ${v}.`],
    [`lampa ${count}`, `To je počet světel. Každý krystal ale váží jinak: ${terms(v)} = ${v}.`],
    ...[v - 1, v + 1, v - 2].filter((w) => w >= 0 && w <= 7).map((w): [string, string] => [`lampa ${w}`, `Lampa ${w} svítí pro ${bin2(w, 3)}.`]),
  ];
  return withWhy(
    `Rozdělovač se třemi krystaly A (váhy 4, 2, 1) dostane ${bin2(v, 3)}. Co se rozsvítí?`,
    `lampa ${v}`,
    wrong.filter(([value]) => value !== `lampa ${v}`),
    'Sečti váhy svítících krystalů. Kolik lamp rozdělovač rozsvítí?',
    `${bin2(v, 3)} = ${terms(v)} = ${v}. Rozdělovač rozsvítí jedinou lampu, lampu ${v}. Ostatní mlčí.`,
  );
}

/** Tři různé špatné možnosti: nejdřív typické chyby, pak sousední čísla. */
function wrongs(correct: number, typical: number[], max: number): number[] {
  const out: number[] = [];
  for (const v of [...typical, correct + 1, correct - 1, correct + 2, correct - 2, correct + 3]) {
    if (v !== correct && v >= 0 && v <= max && !out.includes(v)) out.push(v);
    if (out.length === 3) break;
  }
  return out;
}

/** Řetěz tří sčítaček: co ukážou čtyři lampy součtu. */
export function qChainSum(rng: Rng): QuizQuestion {
  const a = int(rng, 3, 7);
  const b = int(rng, 8 - a, 7);
  const sum = a + b;
  const ws = wrongs(sum, [sum % 8, a | b, a ^ b], 15);
  const reason = (v: number) =>
    v === sum % 8
      ? 'Chybí nejtěžší lampa. Přenos z poslední sčítačky ji rozsvítí.'
      : v === (a ^ b)
        ? 'Sečteno sloupec po sloupci bez přenosů.'
        : v === (a | b)
          ? 'Tohle by ukázalo Rozcestí (OR) po sloupcích. Sčítačka posílá přenos doleva.'
          : `To je ${v}, o ${Math.abs(v - sum)} ${v > sum ? 'víc' : 'méně'} než součet ${a} + ${b}.`;
  const options = [sum, ...ws].map((v) => bin2(v, 4));
  return {
    question: `Řetěz tří sčítaček sčítá A = ${bin2(a, 3)} a B = ${bin2(b, 3)}. Co ukážou čtyři lampy součtu?`,
    options,
    why: ['', ...ws.map(reason)],
    correct: 0,
    hint: `Sečti ${a} + ${b} a zapiš výsledek čtyřmi krystaly s vahami 8, 4, 2, 1.`,
    explain: `${a} + ${b} = ${sum} = ${bin2(sum, 4)}. Přenos z poslední sčítačky rozsvítí čtvrtou lampu.`,
  };
}

/** Počítadlo: kde bude po několika tepech. Otázka je o tom, jak počítadlo přeteče, takže tepy vždy přejdou přes 7. */
export function qCounter(rng: Rng): QuizQuestion {
  const start = int(rng, 4, 7);
  const beats = int(rng, Math.max(2, 8 - start), 4);
  const end = (start + beats) % 8;
  const ws = wrongs(end, [start + beats, start - beats, (end + 1) % 8], 15);
  const reason = (v: number) =>
    v === start + beats
      ? 'Tři krystaly unesou nejvýš 7. Po sedmičce počítadlo přeteče na 0.'
      : v === start - beats
        ? 'Tep přičítá, neodčítá.'
        : v === (end + 1) % 8
          ? 'O jeden tep víc. Počítej tepy od čísla, které počítadlo ukazuje teď.'
          : `Počítej tepy po jednom od ${start}: po sedmičce přijde 0, takže zbude ${end}.`;
  const options = [end, ...ws].map(String);
  return {
    question: `Tříbitové počítadlo hvězd ukazuje ${start}. Co ukáže po ${beats} tepech?`,
    options,
    why: ['', ...ws.map(reason)],
    correct: 0,
    hint: 'Každý tep přičte jedna. Tři krystaly unesou nejvýš 7, pak počítadlo přeteče na 0.',
    explain: `${start} + ${beats} = ${start + beats}, ale tři krystaly unesou nejvýš 7. Po sedmičce počítadlo přeteče na 0, takže zbude ${end}.`,
  };
}
