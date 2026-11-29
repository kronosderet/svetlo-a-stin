/**
 * Obsah patra IV (docs/PLAN-OPRAV.md, balík C): moderní jména v textech a Řada ozvěn (C4),
 * značky na desce Dílny (C5), Kodex k tisku (C6), pevné otázky s why a vyrovnanými délkami (C7)
 * a losované otázky Hlubiny se Strážcem schodů (C9). Losované otázky se zkoušejí přes mnoho semínek.
 * Původně v045patroIV.test.ts (verze 0.4.5, balík C v docs/PLAN-OPRAV.md).
 */
import { describe, expect, it } from 'vitest';
import { PARTS, socketKey, sockets, stoneNo, stoneNumbers, type Machine } from '../core/puzzles/machine';
import { fromWords, seatWords } from '../game/words/machineWords';
import { sourceMark } from '../ui/machine/layout';
import { ACT_IV } from '../content/act4';
import { qChainSum, qCounter, qDecoder, qFullAdder, qHalfAdder, qMux } from '../content/generators4';
import { KODEX } from '../content/kodex';
import { instantiate, partsOf } from '../content/levels';
import { alu, counter, multiplier, mux, srLatch, subtractor } from '../content/machines';
import { qAdd, qTableRows } from '../content/quizzes';
import { seeded } from '../core/random';
import type { MachineLevel, PuzzleLevel, QuizQuestion } from '../content/types';

const SEEDS = Array.from({ length: 240 }, (_, k) => k + 1);
const level = (id: string) => ACT_IV.levels.find((l) => l.id === id)!;
const parts = (id: string) => partsOf(level(id));
const part = (id: string, title?: string) => parts(id).find((p) => !title || p.title === title)!;
const kodex = (id: string) => KODEX.find((e) => e.id === id)!;

/** Pevné otázky patra s komnatou, ve které jsou. */
const fixed: { id: string; q: QuizQuestion }[] = ACT_IV.levels.flatMap((l) =>
  partsOf(l).flatMap((p) => (p.quiz ?? []).filter((q): q is QuizQuestion => typeof q !== 'function').map((q) => ({ id: l.id, q }))),
);
/** Losované otázky patra, každá na několika semínkách. */
const generated: QuizQuestion[] = ACT_IV.levels.flatMap((l) =>
  partsOf(l).flatMap((p) =>
    (p.quiz ?? []).flatMap((q) => (typeof q === 'function' ? SEEDS.slice(0, 40).map((s) => q(seeded(s))) : [])),
  ),
);

/** Kontrola společná pro losované otázky: čtyři různé možnosti, správná první, why u každé špatné. */
function wellFormed(q: QuizQuestion) {
  expect(q.options).toHaveLength(4);
  expect(new Set(q.options).size, q.question).toBe(4);
  expect(q.correct).toBe(0);
  expect(q.why, q.question).toHaveLength(4);
  expect(q.why![0]).toBe('');
  for (let k = 1; k < 4; k++) expect(q.why![k].length, `${q.question} → ${q.options[k]}`).toBeGreaterThan(10);
}

/** Které vstupy otázka rozsvítila: „svítí jen A“, „svítí A a P, B mlčí“, „svítí A, B i P“. */
function litOf(question: string, names: string[]): number[] {
  const said = question.match(/svítí ([^.]*?)(?:, [A-Z](?: a [A-Z])* mlčí)?\./)![1];
  return names.map((n) => (new RegExp(`(^|[ ,])${n}([ ,]|$)`).test(said) ? 1 : 0));
}

const LAMPS = ['nesvítí žádná', 'svítí jen lampa 1', 'svítí jen lampa 2', 'svítí obě'];

describe('C9: losované otázky Hlubiny', () => {
  it('qHalfAdder: lampy Malého počtáře sedí na vstupy, typická chyba s Rozcestím má vlastní why', () => {
    const seen = new Set<string>();
    for (const s of SEEDS) {
      const q = qHalfAdder(seeded(s));
      wellFormed(q);
      const [a, b] = litOf(q.question, ['A', 'B']);
      expect(a + b, q.question).toBeGreaterThan(0);
      expect(q.options[0]).toBe(LAMPS[a + b]);
      seen.add(q.question);
      if (a + b === 2) {
        expect(q.why![q.options.indexOf('svítí obě')]).toContain('Rozcestí (OR)');
        expect(q.why![q.options.indexOf('svítí jen lampa 1')]).toContain('přenos');
      } else expect(q.why![q.options.indexOf('svítí jen lampa 2')]).toContain('Pouto (AND)');
      expect(q.question).toContain('(poloviční sčítačky)');
    }
    expect(seen.size).toBe(3);
  });

  it('qFullAdder: tři vstupy, zapomenutý přenos a Rozcestí místo Výluky mají vlastní why', () => {
    const seen = new Set<string>();
    for (const s of SEEDS) {
      const q = qFullAdder(seeded(s));
      wellFormed(q);
      const [a, b, p] = litOf(q.question, ['A', 'B', 'P']);
      expect(p, q.question).toBe(1);
      expect(q.options[0]).toBe(LAMPS[a + b + p]);
      expect(q.why![q.options.indexOf(LAMPS[a + b])]).toContain('Přenos P se nesečetl');
      if (a + b + p === 2) expect(q.why![q.options.indexOf('svítí obě')]).toContain('Rozcestí (OR)');
      expect(q.explain).toContain(`${a} + ${b} + ${p} = ${a + b + p}`);
      // Výluka je ve hře „právě jeden“: o třech vstupech se mluví jako o lichém počtu světel,
      // jinak by „Výluka všech tří“ při A, B i P lampě 1 zakazovala svítit (kontrola 0.4.5).
      for (const t of [q.explain, ...q.why!]) expect(t, q.question).not.toMatch(/všech tří/);
      expect(q.explain).toContain('Výluka (XOR) A a B a za ní Výluka s P. Svítí tedy při lichém počtu světel.');
      seen.add(q.question);
    }
    expect(seen.size).toBe(4);
    const hint = part('IV-2', 'Stavba').hints[1]!;
    expect(hint).toContain('svítí při lichém počtu světel');
    expect(hint).not.toMatch(/všech tří/);
  });

  it('qMux: kdy svítí lampa výhybky, přehozený volič má vlastní why', () => {
    const seen = new Set<string>();
    for (const s of SEEDS) {
      const q = qMux(seeded(s));
      wellFormed(q);
      const [, sa, sb] = q.question.match(/Krystal A výhybky (svítí|mlčí), krystal B (svítí|mlčí)\./)!;
      const a = sa === 'svítí' ? 1 : 0;
      const b = sb === 'svítí' ? 1 : 0;
      // Lampa ukazuje A při stínu voliče a B při světle: správná možnost je jediná.
      const claims: Record<string, [number, number]> = {
        'jen když volič mlčí': [1, 0],
        'jen když volič svítí': [0, 1],
        'pokaždé, ať je volič jakýkoli': [1, 1],
        'nikdy, ať je volič jakýkoli': [0, 0],
      };
      const right = q.options.filter((o) => claims[o][0] === a && claims[o][1] === b);
      expect(right).toEqual([q.options[0]]);
      if (a !== b) {
        const swapped = q.options.findIndex((o) => claims[o][0] === b && claims[o][1] === a);
        expect(q.why![swapped]).toMatch(/^Přehozený volič\./);
      }
      // Každé why jmenuje cestu, na které možnost nesedí, a co na ní opravdu je.
      q.options.slice(1).forEach((o, k) => {
        const [d, l] = claims[o];
        if (d !== a) expect(q.why![k + 1]).toContain(`stínu voliče teče A, a A ${a ? 'svítí' : 'mlčí'}`);
        if (l !== b) expect(q.why![k + 1]).toContain(`světle voliče teče B, a B ${b ? 'svítí' : 'mlčí'}`);
      });
      seen.add(q.question);
    }
    expect(seen.size).toBe(4);
  });

  it('qDecoder: rozsvítí se jediná lampa, prohozené váhy a počet světel mají vlastní why', () => {
    const seen = new Set<string>();
    for (const s of SEEDS) {
      const q = qDecoder(seeded(s));
      wellFormed(q);
      const bits = q.question.match(/dostane ([01]{3})₂/)![1];
      const v = parseInt(bits, 2);
      const mirror = parseInt([...bits].reverse().join(''), 2);
      expect(q.options[0]).toBe(`lampa ${v}`);
      // Žádná špatná možnost není lampa v.
      expect(q.options.slice(1)).not.toContain(`lampa ${v}`);
      if (mirror !== v) expect(q.why![q.options.indexOf(`lampa ${mirror}`)]).toContain('zrcadlově');
      const several = q.options.findIndex((o) => o.startsWith('lampy '));
      expect(several).toBeGreaterThan(0);
      expect(q.why![several]).toContain('právě jednu lampu');
      const count = [...bits].filter((c) => c === '1').length;
      if (count !== mirror) expect(q.why![q.options.indexOf(`lampa ${count}`)]).toContain('počet světel');
      seen.add(q.question);
    }
    expect(seen.size).toBe(4);
  });

  it('qChainSum: dvojková čísla s indexem ₂, správný součet a why u každé špatné možnosti', () => {
    for (const s of SEEDS) {
      const q = qChainSum(seeded(s));
      wellFormed(q);
      const [a, b] = [...q.question.matchAll(/= ([01]{3})₂/g)].map((m) => parseInt(m[1], 2));
      expect(q.options[0]).toBe(`${(a + b).toString(2).padStart(4, '0')}₂`);
      for (const o of q.options) expect(o).toMatch(/^[01]{4}₂$/);
    }
  });

  it('komnaty IV-2, IV-5 a IV-6 je mají v kvízu, Strážce do IV se ptá na sčítání', () => {
    expect(part('IV-2', 'Stavba').quiz).toEqual([qHalfAdder, qFullAdder]);
    expect(part('IV-5', 'Stavba').quiz).toContain(qMux);
    expect(part('IV-6').quiz).toContain(qDecoder);
    expect(ACT_IV.review).toContain(qAdd);
    expect(ACT_IV.review).not.toContain(qTableRows);
    // Počítadlo hvězd zůstává, jak bylo (D-IV-02 v floor4Review.test.ts).
    expect(part('IV-11', 'Stavba').quiz).toEqual([qCounter]);
  });
});

describe('C7: pevné otázky patra IV', () => {
  it('každý distraktor má vlastní why', () => {
    expect(fixed.length).toBeGreaterThanOrEqual(15);
    for (const { id, q } of fixed) {
      expect(q.why, `${id}: ${q.question}`).toHaveLength(q.options.length);
      expect(q.why![q.correct]).toBe('');
      q.why!.forEach((w, k) => k !== q.correct && expect(w.length, `${id}: ${q.options[k]}`).toBeGreaterThan(10));
      expect(new Set(q.options).size).toBe(q.options.length);
    }
  });

  it('správná odpověď není nejdelší a výplně zmizely (D-IV-07)', () => {
    for (const { id, q } of fixed) {
      const longest = Math.max(...q.options.map((o, k) => (k === q.correct ? 0 : o.length)));
      expect(q.options[q.correct].length, `${id}: ${q.question}`).toBeLessThanOrEqual(longest);
      for (const o of q.options) expect(o, id).not.toMatch(/bliká|napůl|nepustí žádné světlo|bere jen jedno světlo|^nic$/);
    }
  });

  it('IV-4 se ptá na princip, ne na počet Rovností z počtu sloupců (D-IV-21)', () => {
    const [q] = part('IV-4', 'Stavba').quiz as QuizQuestion[];
    expect(q.question).toContain('liší jen v nejlehčím sloupci');
    expect(q.options[q.correct]).toBe('7 Rovností, lampa mlčí');
  });

  it('IV-13 má kódy přímo v otázce a ptá se, čí výsledek výhybky pustí (D-IV-08)', () => {
    const [q] = part('IV-13').quiz as QuizQuestion[];
    expect(q.question).toContain('0 = Pouto, 1 = Rozcestí, 2 = Výluka, 3 = Zlomené pouto');
    expect(q.question).toContain('Čí výsledek pustí výhybky k lampě?');
    expect(q.hint).not.toContain('pravidlo');
    expect(q.explain).toContain('počítají naráz');
  });

  it('dvojková čísla v kvízech patra mají index ₂, násobení se píše tečkou', () => {
    for (const q of [...fixed.map((f) => f.q), ...generated]) {
      const text = [q.question, ...q.options, q.hint, q.explain, ...(q.why ?? [])].join(' | ');
      // Tři a víc číslic 0 a 1, nebo nula na začátku, je dvojkové číslo: vždy s indexem (C1).
      // Dvojmístné 10 a 11 můžou být i desítkové (7 + 3 = 10), ty test nechá být.
      for (const m of text.matchAll(/(?<![\d₀-₉])(0[01]+|[01]{3,})(?![\d₂])/g)) expect(text.slice(m.index - 10, m.index + 12), q.question).toBe('');
      expect(text, q.question).not.toMatch(/[×÷]/);
    }
  });
});

describe('C4: moderní jména v patře IV', () => {
  /** Lumenitské jméno runy (kmen) a moderní značka. */
  const RUNES: [string, string][] = [
    ['Pout', 'AND'],
    ['Rozcest', 'OR'],
    ['Výlu[kc]', 'XOR'],
    ['Obrac', 'NOT'],
    ['Zlomen\\p{L}* pout', 'NAND'],
    ['Zavřen\\p{L}* rozcest', 'NOR'],
    ['Rovnost', 'XNOR'],
  ];

  /** Nápovědy, vysvětlení kvízů a závěry Echa (i po krocích) celého patra. */
  function texts(): string[] {
    const out: string[] = [];
    for (const l of ACT_IV.levels) {
      if (l.kind === 'mixed') out.push(...l.echo.solved);
      for (const p of partsOf(l) as PuzzleLevel[]) {
        out.push(...(p.hints.filter(Boolean) as string[]), ...p.echo.solved, ...Object.values(p.echo.step ?? {}));
        if (p.kind === 'machine') for (const t of p.config.tasks) out.push(...((t.hints ?? []).filter(Boolean) as string[]));
      }
    }
    // Nápověda kvízu je taky nápověda (kontrola 0.4.5).
    for (const q of [...fixed.map((f) => f.q), ...generated]) out.push(q.hint, q.explain, ...(q.why ?? []).filter(Boolean));
    return out;
  }

  it('runa je v textu aspoň jednou i s moderní značkou', () => {
    let named = 0;
    const missing: string[] = [];
    for (const t of new Set(texts()))
      for (const [stem, modern] of RUNES) {
        if (!new RegExp(`${stem}`, 'u').test(t)) continue;
        named++;
        if (!new RegExp(`${stem}\\p{L}* \\(${modern}\\)|moderně ${modern}`, 'u').test(t)) missing.push(`${modern}: ${t}`);
      }
    expect(missing).toEqual([]);
    expect(named).toBeGreaterThan(30);
  });

  it('součástka, kterou Kodex už přeložil, má v nápovědách, vysvětleních kvízů a závěrech i moderní jméno', () => {
    /** Jméno součástky, moderní jméno a komnata, jejíž záznam ji přeloží. */
    const PARTS_IV: [RegExp, RegExp, number][] = [
      [/[Vv]ýhybk/u, /multiplexor/iu, 5],
      [/[Rr]ozdělovač/u, /dekodér/iu, 6],
      [/(?<!Řad\p{L}* )[Oo]zvěn(?!\p{L}* s tepem)/u, /klopn/iu, 8],
      [/[Oo]zvěn\p{L}* s tepem/u, /klopn/iu, 9],
      [/[Řř]ad\p{L}* ozvěn/u, /registr/iu, 10],
      [/[Vv]olič\p{L}* operace/u, /ALU/u, 13],
      [/[Mm]al\p{L}* počtář/u, /poloviční/iu, 1],
      [/[Vv]elk\p{L}* počtář/u, /úpln/iu, 2],
      [/[Ss]tráž\p{L}* shody/u, /porovnávač|komparátor/iu, 4],
      [/[Pp]očítadl\p{L}* hvězd/u, /čítač/iu, 11],
    ];
    const num = (id: string) => Number(id.split('-')[1]);
    const missing: string[] = [];
    for (const l of ACT_IV.levels) {
      // Pravidlo slovníčku (docs/PLAN.md 2.3): nápovědy, vysvětlení kvízů a závěry Echa. Kvíz běží před
      // závěrem komnaty a záznam Kodexu přibude až se závěrem (Level.svelte, recordResult): součástku
      // vlastní komnaty kvíz, nápovědy ani závěry částí ještě neznají.
      const before: string[] = [];
      for (const p of partsOf(l) as PuzzleLevel[]) {
        before.push(...(p.hints.filter(Boolean) as string[]));
        if (l.kind === 'mixed') before.push(...p.echo.solved);
        if (p.kind === 'machine') for (const t of p.config.tasks) before.push(...((t.hints ?? []).filter(Boolean) as string[]));
        for (const item of p.quiz ?? [])
          for (const q of typeof item === 'function' ? SEEDS.slice(0, 20).map((s) => item(seeded(s))) : [item]) before.push(q.hint, q.explain);
      }
      const check = (texts: string[], known: (room: number) => boolean) => {
        for (const t of new Set(texts))
          for (const [name, modern, room] of PARTS_IV) if (known(room) && name.test(t) && !modern.test(t)) missing.push(`${l.id}: ${t}`);
      };
      check(before, (room) => room < num(l.id));
      check(l.echo.solved, (room) => room <= num(l.id));
    }
    // Výjimka: nápověda otázky, která se na moderní jméno ptá, ho prozradit nesmí.
    expect(missing).toEqual(['IV-7: Takhle pracuje výhybka. Jak ji přeložil Kodex?']);
  });

  it('součástky po překladu nesou obě jména a základní cesta má otázku na moderní jméno', () => {
    expect(level('IV-6').echo.solved.join(' ')).toContain('dekodér');
    expect(level('IV-7').echo.solved.join(' ')).toMatch(/výhybka \(multiplexor\), rozdělovač \(dekodér\)/);
    expect(part('IV-7', 'Cesty').hints[0]).toMatch(/rozdělovače \(dekodéru\).*výhybky \(multiplexoru\)/);
    const basic = ACT_IV.levels.filter((l) => Number(l.id.split('-')[1]) <= 7);
    const modernQ = basic
      .flatMap((l) => partsOf(l).flatMap((p) => p.quiz ?? []))
      .filter((q): q is QuizQuestion => typeof q !== 'function' && q.options.includes('multiplexor'));
    expect(modernQ).toHaveLength(1);
    expect(modernQ[0].options[modernQ[0].correct]).toBe('multiplexor');
  });

  it('IV-10 je Řada ozvěn, „registr“ zazní až v závěru (K-IV-19)', () => {
    const l = level('IV-10');
    expect(l.title).toBe('Řada ozvěn');
    expect(kodex('registr').ancientName).toBe('Řada ozvěn');
    expect(kodex('registr').modernName).toContain('Registr');
    expect(l.echo.intro.join(' ')).toContain('Řada ozvěn');
    expect(l.echo.solved.join(' ')).toContain('registr');
    // Před závěrem (úvody, části, kvíz) se moderní jméno neříká.
    const before = [...l.echo.intro, ...parts('IV-10').flatMap((p) => [...p.echo.intro, ...p.echo.solved, ...p.hints, ...(p.quiz ?? []).map((q) => (typeof q === 'function' ? '' : q.question + q.explain))])];
    for (const t of before) expect(t, t).not.toMatch(/[Rr]egistr/);
  });
});

describe('C6: Kodex patra IV k tisku', () => {
  it('porovnávač, dekodér, kombinační a sekvenční obvod, zakázaný stav, ALU a řadič', () => {
    expect(kodex('porovnavac').modern).toContain('které číslo je větší');
    expect(kodex('porovnavac').today).not.toContain('právě takový obvod');
    expect(kodex('rozdelovac').today).not.toMatch(/displej|segment/);
    expect(kodex('hlubina').modern).toContain('Kombinační obvod nemá paměť');
    expect(kodex('ozvena').modern).toContain('S = R = 1 je zakázaný stav');
    expect(kodex('ozvena').modern).toContain('sekvenční');
    expect(kodex('alu').modern).toContain('logickou část');
    expect(kodex('alu').modern).toContain('sčítačku a odčítačku');
    expect(kodex('hlubina-hloub').modern).toContain('řadič');
    expect(kodex('hlubina-hloub').modern).not.toContain('všechny části');
    expect(kodex('hlubina-hloub').formula).toBe('registry + hodiny + ALU + řadič = procesor');
    const gate = part('IV-15', 'Volič').quiz![0] as QuizQuestion;
    expect(gate.explain).toContain('sekvenční obvod');
    expect(gate.explain).toContain('kombinační obvody');
    expect(level('IV-13').echo.solved.join(' ')).toContain('logická část');
    // Jádro procesoru je celá výpočetní jednotka, ne ALU (K-IV-05, kontrola 0.4.5).
    expect(level('IV-13').echo.solved.join(' ')).not.toMatch(/jádr/);
    expect(level('IV-13').echo.solved.join(' ')).toContain('část procesoru, která počítá');
    expect(kodex('alu').today).not.toMatch(/jádr/);
  });

  it('kódy operace ve vzorci ALU mají index ₂ jako v kvízu IV-13 (kontrola 0.4.5)', () => {
    expect(kodex('alu').formula).toBe('kód 00₂ → AND; 01₂ → OR; 10₂ → XOR; 11₂ → NAND');
    expect((part('IV-13').quiz![0] as QuizQuestion).question).toContain('10₂');
  });

  it('záznamy patra píšou · a :, dvojková čísla s indexem a k hráči rodově neutrálně', () => {
    const ids = ['polovicni', 'uplna', 'soucastka', 'porovnavac', 'vyhybka', 'rozdelovac', 'hlubina', 'ozvena', 'tep', 'registr', 'citac', 'odcitacka', 'alu', 'nasobicka', 'hlubina-hloub'];
    for (const id of ids) {
      const e = kodex(id);
      expect(`${e.modern} ${e.formula ?? ''}`, id).not.toMatch(/[×÷]/);
      expect(`${e.ancient} ${e.modern} ${e.today}`, id).not.toMatch(/prošel|zvládl/);
    }
    expect(kodex('registr').formula).toBe('011₂ → 110₂ (3·2 = 6)');
    expect(kodex('polovicni').modern).toContain('1 + 1 = 10₂');
  });
});

describe('C5: značky na desce Dílny', () => {
  /** Všechny stroje patra, u bran i s vylosovanými podobami. */
  function machines(): [string, Machine][] {
    const out: [string, Machine][] = [];
    for (const l of ACT_IV.levels)
      for (const seed of [0, ...SEEDS.slice(0, 15)])
        for (const p of partsOf(seed ? instantiate(l, seeded(seed)) : l))
          if (p.kind === 'machine') (p as MachineLevel).config.tasks.forEach((t, k) => out.push([`${p.id} ${p.title} ${k + 1}`, t.machine]));
    return out;
  }

  it('kameny se číslují podle polohy: po sloupcích zleva, ve sloupci shora dolů', () => {
    for (const [name, m] of machines()) {
      const no = stoneNumbers(m);
      expect(Object.values(no).sort((a, b) => a - b), name).toEqual(m.nodes.map((_, k) => k + 1));
      for (const a of m.nodes)
        for (const b of m.nodes) {
          if (Math.abs(a.x - b.x) <= 0.5 && a.y < b.y) expect(no[a.id], `${name}: ${a.id} nad ${b.id}`).toBeLessThan(no[b.id]);
          if (b.x - a.x > 3) expect(no[a.id], `${name}: ${a.id} vlevo od ${b.id}`).toBeLessThan(no[b.id]);
        }
    }
  });

  it('ozvěna: horní runa je kámen 1, i když se počítá druhá (H-IV-06)', () => {
    const m = srLatch(['R', 'nq'], ['S', 'q']);
    expect(m.nodes.map((g) => g.id)).toEqual(['nq', 'q']);
    expect(stoneNo(m, 'q')).toBe(1);
    expect(stoneNo(m, 'nq')).toBe(2);
    expect(seatWords(m, socketKey('q', 1))).toBe('u kamene 1');
    expect(fromWords(m, 'nq')).toBe('z kamene 2');
  });

  it('řady strojů: sčítačky zleva, ve sloupci shora, násobička a volič operace po sloupcích', () => {
    const sub = subtractor('invert', ['0', '1']);
    expect(['t2', 'fa2', 't1', 'fa1', 't0', 'fa0'].map((id) => stoneNo(sub, id))).toEqual([1, 2, 3, 4, 5, 6]);
    const hvezdy = counter();
    expect(['f2', 'h2', 'f1', 'h1', 'f0', 'h0'].map((id) => stoneNo(hvezdy, id))).toEqual([1, 2, 3, 4, 5, 6]);
    // Nápověda 2 v IV-14 jmenuje sčítačky 5 a 6.
    const mul = multiplier(['p01', 'p10'], ['p11', 'h1.P']);
    expect(['p11', 'p10', 'p01', 'p00', 'h1', 'h2'].map((id) => stoneNo(mul, id))).toEqual([1, 2, 3, 4, 5, 6]);
    expect(part('IV-14').hints[1]).toContain('sčítačky 5');
    const volic = alu(['and', 'or', 'xor', 'nand']);
    expect(['r0', 'r1', 'r2', 'r3', 'm1', 'm2', 'm3'].map((id) => stoneNo(volic, id))).toEqual([1, 2, 3, 4, 5, 6, 7]);
    const vyhybka = mux();
    expect(stoneNo(vyhybka, 'nv')).toBe(1);
  });

  it('točitý kámen: stálé světlo a stín jako krystal, kámen jako „k1“, nikdy holá číslice', () => {
    let gems = 0;
    let stones = 0;
    for (const [name, m] of machines())
      for (const s of sockets(m))
        for (const src of s.choices) {
          const mark = sourceMark(m, src);
          if (src === '0' || src === '1') {
            expect(mark.gem, name).toBe(src === '1' ? 'on' : 'off');
            expect(mark.text).toBe('');
            gems++;
          } else if (!m.inputs.some((i) => i.id === src)) {
            const [id, out] = src.split('.');
            expect(mark.text, name).toBe(`k${stoneNo(m, id)}${out ?? ''}`);
            // Čtečka mluví o stejném kameni jako deska.
            expect(fromWords(m, src), name).toContain(` ${stoneNo(m, id)}`);
            stones++;
          }
          expect(mark.text, `${name}: ${src}`).not.toMatch(/^\d+$/);
        }
    expect(gems).toBeGreaterThan(0);
    expect(stones).toBeGreaterThan(0);
  });

  it('kolíky výhybky jsou ○ a ●, ne A a B (D-IV-12)', () => {
    expect(PARTS.mux.ins).toEqual(['○', '●', 'V']);
    const volic = alu(['and', 'or', 'xor', 'nand'], [['O1', 'O0'], 'O0', 'O1']);
    expect(seatWords(volic, socketKey('m1', 2))).toBe('u vstupu V výhybky 5');
    // Kdyby točitý kámen seděl na kolíku výhybky, čtečka by řekla, kterou cestu kolík vede.
    const pinned: Machine = { ...volic, nodes: volic.nodes.map((g) => (g.id === 'm1' ? { ...g, in: [['r0', 'r1'], 'r1', 'O0'] } : g)) };
    expect(seatWords(pinned, socketKey('m1', 0))).toBe('u vstupu pro stín voliče výhybky 5');
    for (const t of [...part('IV-13').hints, ...part('IV-15', 'Volič').hints]) expect(t).not.toMatch(/vstup A|vstupu A/);
    expect(part('IV-13').hints[1]).toContain('horní cestu ○');
  });

  it('nápověda IV-3 vysvětlí značky na točitém kameni', () => {
    const [first] = part('IV-3').hints;
    expect(first).toContain('prázdný krystal');
    expect(first).toContain('plný krystal');
    expect(first).toContain('k2P');
    // k2P nabízí točitý kámen ve všech třech řetězech.
    for (const t of (part('IV-3') as MachineLevel).config.tasks)
      expect(sockets(t.machine).some((s) => s.choices.some((c) => sourceMark(t.machine, c).text === 'k2P'))).toBe(true);
  });
});
