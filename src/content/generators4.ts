/**
 * Losování strojů pro Hlubinu Strojů (Akt IV). Brány patra vylosují při každém vstupu jinou
 * podobu zkoušek, ať se nedají opsat od souseda: jiné pořadí lamp rozdělovače, obrácenou výhybku,
 * „stejné“ nebo „různé“ u porovnávače, posun nahoru nebo dolů, jiné kódy operací.
 * Úlohy (*Task) skládají stroj z content/machines.ts s deskou zákona a pravidlem; berou je komnaty
 * v act4.ts i generátory bran (gen*). Na konci jsou kvízy patra IV s losovanými čísly (q*).
 */
import type { Rune } from '../core/logic';
import { LIGHT, SHADOW, numberOf, type MachineConfig, type MachineTask } from '../core/puzzles/machine';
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
  runStops,
  shiftLeftScript,
  shiftRegister,
  shiftRightScript,
  subtractTarget,
  subtractor,
  type AluOp,
  type RunWay,
} from './machines';
import { RUNE_MODERN, RUNE_NAME } from './runes';
import { int, pick, shuffled, until, type Rng } from '../core/random';
import { tr } from '../i18n';

/**
 * Stavba rozdělovače: order = čísla lamp shora dolů (nemusí jít popořadě), open = Pouta (pořadí
 * shora), která mají točité kameny místo pevných vodičů.
 */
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

/** Stavba výhybky z run; swap = obrácená výhybka (volič ve stínu pustí B). */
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

/** Stavba dvoubitového porovnávače s lampou „stejné“ (same), nebo „různé“. */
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

/** Stavba posuvného registru se zkušební posloupností tepů: světlo putuje o patro výš (left), nebo níž. */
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

/** Odčítačka: invert = jen odčítá (natáčí se převrácené B a jednička), switch = vstup M přepíná sčítání a odčítání. */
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

/**
 * Pravidlo voliče operace slovy: „Kód 0 = Pouto (AND), 1 = Rozcestí (OR)…“. S kódem součtu řekne i, co
 * ukážou lampy: přenos svítí při každém kódu, protože sčítačka počítá pořád a výhybky jen vybírají.
 */
export function aluRule(ops: AluOp[]): string {
  const codes = tr`Kód ${ops.map((r, k) => `${k} = ${r === 'sum' ? tr('Součet') : `${RUNE_NAME[r]} (${RUNE_MODERN[r]})`}`).join(', ')}.`;
  if (!ops.includes('sum')) return codes;
  return tr`${codes} Při součtu ukáže lampa výsledek nižší řád A + B. Lampa přenos ukazuje vyšší řád A + B při každém kódu.`;
}

/** Voliče výhybek: kódy 0 až 3 shora dolů, nebo přehozené (0, 2, 1, 3). */
export const ALU_WIRING = { straight: ['O0', 'O0', 'O1'], crossed: ['O1', 'O1', 'O0'] } as const;

/** Cesta (kámen shora), na kterou výhybky pustí kód: rovné voliče kód po kódu, přehozené 0, 2, 1, 3. */
export const aluSlot = (code: number, wiring: keyof typeof ALU_WIRING): number => (wiring === 'straight' ? code : 2 * (code & 1) + (code >> 1));

/** Runy, ze kterých hráč vybírá do prázdných kamenů voliče. */
const ALU_RUNES: Rune[] = ['and', 'or', 'xor', 'nand'];

/**
 * Volič operace (ALU): ops[k] = operace s kódem k. open = co hráč dělá (osazuje runy, nebo natáčí
 * voliče výhybek), wiring = jak voliče výhybek vedou kódy na cesty.
 */
export function aluTask(ops: AluOp[], open: 'runes' | 'selectors', wiring: keyof typeof ALU_WIRING = 'straight'): MachineTask {
  // Kameny stojí shora dolů podle cest: kód, který výhybky pustí na k-tou cestu, patří k-tému kameni.
  const bySlot = [0, 1, 2, 3].map((slot) => ops[[0, 1, 2, 3].find((code) => aluSlot(code, wiring) === slot)!]);
  const machine =
    open === 'runes'
      ? alu(
          bySlot.map((op) => (op === 'sum' ? 'sum' : ALU_RUNES)),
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

/** První zkouška brány: řetěz tří sčítaček; losuje se, jestli lampy ukážou A + B, nebo A + B + 1. */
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

/** Porovnávač brány: lampa „stejné“, nebo „různé“ napůl. */
export const genIV7Compare = (rng: Rng): MachineConfig => ({
  tasks: [compareTask(rng() < 0.5)],
});

/* ───────────── velká brána Hlubiny (IV-15) ───────────── */

/** Čtyři chování počítadla s chodem: krok 1 nebo 2, zhasnuté C nuluje, nebo drží (H-IV-12). */
export const RUN_WAYS: readonly RunWay[] = [
  { step: 1, hold: false },
  { step: 1, hold: true },
  { step: 2, hold: false },
  { step: 2, hold: true },
];

/**
 * Prozkouší Zkouška každý krystal? Pouto mezi pamětí a sčítačkou se pozná, jen když krystal nad
 * ním při tepu se zhasnutým C svítí: jinak by prošlo i zapojení, které ho drží místo nulování (a
 * naopak). Při kroku 2 nejlehčí krystal nesvítí nikdy, na jeho Poutu pak nezáleží. A aspoň jednou
 * má nejlehčí krystal po tepu se zhasnutým C mlčet: jinak by prošlo stálé světlo do nejlehčí
 * sčítačky s Poutem, které nejlehčí krystal nuluje (stálé světlo ho zase rozsvítí).
 */
export function runCovers(way: RunWay, a: number, b: number): boolean {
  const [first, second] = runStops(way, a, b);
  const shown = way.hold ? [first, second] : [0, 0];
  return first !== 0 && (first | second) === (way.step === 1 ? 7 : 6) && shown.some((v) => v % 2 === 0);
}

/** Texty počítadla s chodem podle vylosovaného chování: zadání, pravidlo, nápovědy a první replika po chybě. */
function runTexts(way: RunWay, wraps: boolean): Required<Pick<MachineTask, 'say' | 'rule' | 'hints' | 'wrong'>> {
  const by = way.step === 1 ? tr('jedna') : tr('dvě');
  const dark = way.hold ? tr('Když C zhasne, má počítadlo držet své číslo.') : tr('Když C zhasne, má tep počítadlo vynulovat.');
  const darkRule = way.hold ? tr('Tep při zhasnutém C nic nezmění: počítadlo drží své číslo.') : tr('Tep při zhasnutém C počítadlo vynuluje.');
  // Nápověda 2 dá princip Pouta a ptá se, odkud vést jeho druhý vstup (A7: neříká celé zapojení).
  const gate: [string, string] = way.hold
    ? [
        tr('Když C zhasne, má paměť dál téct do sčítaček, jen nic navíc. Tep pak do paměti zapíše totéž číslo.'),
        tr('Pouto (AND) pustí světlo z paměti dál, jen když svítí i jeho druhý vstup. Odkud má ten druhý vstup brát světlo, aby cesta zůstala otevřená, ať C svítí, nebo mlčí?'),
      ]
    : [
        tr('Když C zhasne, nesmí do sčítaček téct nic z paměti ani nic navíc. Tep pak do paměti zapíše nulu.'),
        tr('Pouto (AND) pustí světlo z paměti dál, jen když svítí i jeho druhý vstup. Odkud má ten druhý vstup brát světlo, aby se cesta se zhasnutým C zavřela?'),
      ];
  const step: [string, string] =
    way.step === 1
      ? [
          tr('Jednička navíc patří do nejlehčí sčítačky.'),
          tr('A jednička do nejlehčí sčítačky má přitékat jen s chodem: odkud ji vzít? Sčítačka pod lampou 2 pak přičte přenos z nejlehčí.'),
        ]
      : [
          tr('Dvojka navíc patří do sčítačky pod lampou 2, do nejlehčí nic.'),
          tr('A do které sčítačky má téct chod C, aby tep přičetl dvě? Nejlehčí sčítačka nedostane nic navíc.'),
        ];
  return {
    say: tr`První zkouška: natoč točité kameny tak, aby počítadlo počítalo ${way.step === 1 ? tr('po jedné') : tr('po dvou')}, dokud svítí chod C. ${dark}`,
    // Tři krystaly počítají dokola: když zkouška přejde přes 7, pravidlo to řekne.
    rule: tr`Dokud svítí chod C, každý tep přičte ${by}. ${darkRule}${wraps ? tr` Po ${8 - way.step} přijde 0.` : ''}`,
    hints: [`${gate[0]} ${step[0]}`, `${gate[1]} ${step[1]}`],
    // Skoro každé chybné zapojení padne hned v 1. kroku, kdy C svítí: replika míří na obě kontroly.
    wrong: tr`Počítadlo nejde podle zkoušky. Tlačítkem Od tmy zhasni paměť a projdi kroky tepem. Přičte každý tep se svítícím C ${by}? ${way.hold ? tr('Drží počítadlo své číslo, když C zhasne?') : tr('Vynuluje se počítadlo, když C zhasne?')}`,
  };
}

/**
 * Počítadlo s chodem: paměť, sčítačka a Pouta v jednom stroji. Deska je pro všechna chování stejná,
 * chování řekne až pravidlo. Točitý kámen u každého Pouta mezi pamětí a sčítačkou nabízí C, nebo
 * stálé světlo: s C Pouto cestu se zhasnutým C zavře (nuluje), se stálým světlem ji nechá otevřenou
 * (drží). Žádná runa se dvěma vstupy z paměti a C paměť nedrží, proto točitý kámen. Pouta jsou pevná:
 * Rozcestí nebo Výluka s C by u nejlehčího krystalu při kroku 2 (ten nikdy nesvítí) prošly
 * i s nesmyslným zapojením přenosu. Krok řídí točité kameny dvou nejlehčích sčítaček: jednička do
 * nejlehčí, nebo chod C do sčítačky pod lampou 2. Krok 1 má tak jediné řešení, krok 2 dvě (na Poutu
 * nejlehčího krystalu nezáleží).
 */
export function runTask(way: RunWay = RUN_WAYS[0], a = 3, b = 4): MachineTask {
  const script = runScript(way, a, b);
  const value = (k: number) => numberOf((id) => script[k].expect[id], ['Q2', 'Q1', 'Q0']);
  const wraps = script.some((s, k) => k > 0 && s.set.C === 1 && value(k) < value(k - 1));
  const open = way.hold ? LIGHT : 'C';
  return {
    mode: 'build',
    kind: 'run',
    machine: runCounter('and', ['C', LIGHT], [SHADOW, LIGHT, 'C'], ['h0.P', 'C']),
    script,
    ...runTexts(way, wraps),
    // Všechna tři Pouta stejně: při kroku 2 by ukázka kroku jinak mohla vést nejlehčí Pouto jinudy než ostatní.
    intended: {
      runes: {},
      wires: { 'z0:1': open, 'z1:1': open, 'z2:1': open, 'h0:1': way.step === 1 ? 'C' : SHADOW, 'h1:1': way.step === 1 ? 'h0.P' : 'C' },
    },
  };
}

/** Chování i počty tepů se losují. Počty tak, aby Zkouška prozkoušela každý krystal (runCovers). */
export const genIV15Run = (rng: Rng): MachineConfig => {
  const way = pick(rng, RUN_WAYS);
  const [a, b] = until(
    () => (way.step === 1 ? [int(rng, 2, 5), int(rng, 1, 5)] : [int(rng, 1, 3), int(rng, 1, 3)]),
    ([a, b]) => runCovers(way, a, b),
  );
  return { tasks: [runTask(way, a, b)] };
};

/**
 * Kódy velké brány: součet a tři runy. Výluka mezi nimi chybí: na lampě výsledek by ukazovala
 * totéž co součet a dva kódy by se nedaly rozeznat.
 */
export const IV15_OPS: readonly AluOp[] = ['sum', 'and', 'or', 'nand'];

/**
 * Volič s jinými kódy i jinak zapojenými voliči výhybek: pořadí run se musí vyčíst z cest. Jeden kód
 * je součet: poloviční sčítačka stojí na cestě, kam ho výhybky pustí, a hráč natočí výstupy S a P.
 */
export const genIV15Alu = (rng: Rng): MachineConfig => ({
  tasks: [aluTask(shuffled(rng, IV15_OPS), 'runes', pick(rng, ['straight', 'crossed'] as const))],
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
  if (!dark.length) return tr`svítí ${lit.slice(0, -1).join(', ')} i ${lit[lit.length - 1]}`;
  if (lit.length === 1) return tr`svítí jen ${lit[0]}`;
  return tr`svítí ${lit.join(tr(' a '))}, ${dark.join(tr(' a '))} mlčí`;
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
    tr`Na vstupech Malého počtáře (poloviční sčítačky) ${litWords(['A', 'B'], [a, b])}. Co ukážou lampy 2 a 1?`,
    LAMPS[s],
    wrong,
    'Lampa 1 je nižší řád součtu, lampa 2 přenos. Kolik je to dvojkově?',
    tr`${a} + ${b} = ${bin2(s, 2)}. Lampa 2 je přenos, Pouto (AND), lampa 1 nižší řád, Výluka (XOR).`,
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
  const lit = ['', tr('jedno světlo'), tr('dvě světla'), tr('tři světla')][s];
  const reason = (v: number): string => {
    if (v === a + b) return tr`Přenos P se nesečetl. ${a} + ${b} = ${a + b}, ale do sloupce teče i P: ${a} + ${b} + 1 = ${bin2(s, 2)}.`;
    if (s === 2 && v === 3) return 'Lampa 1 není Rozcestí (OR). Je to nižší řád a svítí jen při lichém počtu světel. Při dvou světlech zhasne: 1 + 1 = 10₂.';
    return tr`To by byl součet ${v}. Svítí ${lit}: ${a} + ${b} + ${p} = ${bin2(s, 2)}.`;
  };
  const wrong = [0, 1, 2, 3].filter((v) => v !== s).map((v): [string, string] => [LAMPS[v], reason(v)]);
  return withWhy(
    tr`Na vstupech Velkého počtáře ${litWords(['A', 'B', 'P'], [a, b, p])}. Co ukážou lampy 2 a 1?`,
    LAMPS[s],
    wrong,
    'Sečti všechna tři světla, i přenos P. Kolik je to dvojkově?',
    tr`${a} + ${b} + ${p} = ${s} = ${bin2(s, 2)}. Lampa 1 je nižší řád: Výluka (XOR) A a B a za ní Výluka s P. Svítí tedy při lichém počtu světel. Lampa 2 je přenos doleva.`,
  );
}

/** Kdy svítí lampa výhybky: možnosti jsou pořád tytéž, správná podle toho, co svítí na A a B. */
const MUX_OPTIONS = [tr('jen když volič mlčí'), tr('jen když volič svítí'), tr('pokaždé, ať je volič jakýkoli'), tr('nikdy, ať je volič jakýkoli')] as const;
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
  const s = (v: number) => (v ? tr('svítí') : tr('mlčí'));
  const path = (v: number) => tr`Ve ${v ? tr('světle') : tr('stínu')} voliče teče ${v ? 'B' : 'A'}, a ${v ? 'B' : 'A'} ${s(truth[v])}.`;
  const right = MUX_CLAIM.findIndex(([d, l]) => d === a && l === b);
  const reason = (k: number): string => {
    const [d, l] = MUX_CLAIM[k];
    const off = [0, 1].filter((v) => [d, l][v] !== truth[v]);
    const swapped = d === b && l === a;
    return `${swapped ? tr('Přehozený volič. ') : ''}${off.map(path).join(' ')}`;
  };
  const wrong = MUX_CLAIM.map((_, k) => k)
    .filter((k) => k !== right)
    .map((k): [string, string] => [MUX_OPTIONS[k], reason(k)]);
  const so = [
    tr('svítí, jen když volič mlčí'),
    tr('svítí, jen když volič svítí'),
    tr('svítí pokaždé, ať je volič jakýkoli'),
    tr('nesvítí nikdy, ať je volič jakýkoli'),
  ][right];
  return withWhy(
    tr`Krystal A výhybky ${s(a)}, krystal B ${s(b)}. Kdy svítí lampa?`,
    MUX_OPTIONS[right],
    wrong,
    'Kterou cestu pustí volič ve stínu a kterou ve světle?',
    tr`Volič ve stínu pouští k lampě A, ve světle B. A ${s(a)} a B ${s(b)}, takže lampa ${so}.`,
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
  const several = weights.length === 3 ? 'lampy 4, 2 a 1' : tr`lampy ${weights.join(tr(' a '))}`;
  const wrong: [string, string][] = [
    [tr`lampa ${m}`, tr`Čteš zrcadlově. Nejtěžší krystal, čtyřka, stojí vlevo: ${bin2(v, 3)} = ${terms(v)} = ${v}.`],
    [several, tr`Rozdělovač rozsvítí právě jednu lampu: tu s číslem ${terms(v)} = ${v}.`],
    [tr`lampa ${count}`, tr`To je počet světel. Každý krystal ale váží jinak: ${terms(v)} = ${v}.`],
    ...[v - 1, v + 1, v - 2].filter((w) => w >= 0 && w <= 7).map((w): [string, string] => [tr`lampa ${w}`, tr`Lampa ${w} svítí pro ${bin2(w, 3)}.`]),
  ];
  return withWhy(
    tr`Rozdělovač se třemi krystaly A (váhy 4, 2, 1) dostane ${bin2(v, 3)}. Co se rozsvítí?`,
    tr`lampa ${v}`,
    wrong.filter(([value]) => value !== tr`lampa ${v}`),
    'Sečti váhy svítících krystalů. Kolik lamp rozdělovač rozsvítí?',
    tr`${bin2(v, 3)} = ${terms(v)} = ${v}. Rozdělovač rozsvítí jedinou lampu, lampu ${v}. Ostatní mlčí.`,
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
          : tr`To je ${v}, o ${Math.abs(v - sum)} ${v > sum ? tr('víc') : tr('méně')} než součet ${a} + ${b}.`;
  const options = [sum, ...ws].map((v) => bin2(v, 4));
  return {
    question: tr`Řetěz tří sčítaček sčítá A = ${bin2(a, 3)} a B = ${bin2(b, 3)}. Co ukážou čtyři lampy součtu?`,
    options,
    why: ['', ...ws.map(reason)],
    correct: 0,
    hint: tr`Sečti ${a} + ${b} a zapiš výsledek čtyřmi krystaly s vahami 8, 4, 2, 1.`,
    explain: tr`${a} + ${b} = ${sum} = ${bin2(sum, 4)}. Přenos z poslední sčítačky rozsvítí čtvrtou lampu.`,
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
          : tr`Počítej tepy po jednom od ${start}: po sedmičce přijde 0, takže zbude ${end}.`;
  const options = [end, ...ws].map(String);
  return {
    question: tr`Tříbitové počítadlo hvězd ukazuje ${start}. Co ukáže po ${beats} tepech?`,
    options,
    why: ['', ...ws.map(reason)],
    correct: 0,
    hint: 'Každý tep přičte jedna. Tři krystaly unesou nejvýš 7, pak počítadlo přeteče na 0.',
    explain: tr`${start} + ${beats} = ${start + beats}, ale tři krystaly unesou nejvýš 7. Po sedmičce počítadlo přeteče na 0, takže zbude ${end}.`,
  };
}
