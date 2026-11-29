/**
 * Obsah patra II (docs/PLAN-OPRAV.md, balík C: C1 až C4, C7 až C9): slovníček a značky (R7),
 * přenos a přetečení, doplněk se znaménkem v zápisníku, hlášení a ukázce kroku, kvízy, které
 * chyběly, a Strážce schodů. Losované otázky se zkoušejí přes mnoho semínek, ne na jednom losu.
 * Původně v045patroII.test.ts (verze 0.4.5, balík C v docs/PLAN-OPRAV.md).
 */
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import { answer, type CascadeConfig } from '../core/puzzles/cascade';
import { applyOp, awaitsConfirm, bestOp, confirm, distance, initTide, pull, targetLabel, taskStart, type TideConfig, type TideOp, type TideState } from '../core/puzzles/tide';
import { cascadeWhy, ledgerLines } from '../game/words/cascadeWords';
import { tideStep } from '../game/words/stepWords';
import { TideGame } from '../game/archetypes/tideGame.svelte.ts';
import { tideStepAnnounce } from '../ui/screens/level/tideEvents';
import TideLedger from '../ui/tide/TideLedger.svelte';
import { ACT_II } from '../content/act2';
import { genII11, genII13Add, genII13Negate } from '../content/generators2';
import { KODEX } from '../content/kodex';
import { getLevel, instantiate, partsOf } from '../content/levels';
import {
  qAdd,
  qBorrows,
  qComplementSum,
  qCombosNext,
  qFastMul,
  qFateSteps,
  qNeighborWeight,
  qOverflow,
  qPairSum,
  qRemainder,
  qSignedOverflow,
  qSubtract,
} from '../content/quizzes';
import { seeded } from '../core/random';
import { FORBIDDEN } from '../content/textRules';
import type { LevelDef, PuzzleLevel, QuizItem, QuizQuestion } from '../content/types';

const SEEDS = 200;
const forSeeds = (fn: (seed: number) => void) => {
  for (let seed = 1; seed <= SEEDS; seed++) fn(seed);
};
const samples = (q: (rng: () => number) => QuizQuestion): QuizQuestion[] => Array.from({ length: SEEDS }, (_, s) => q(seeded(s + 1)));
const room = (id: string): LevelDef => getLevel(id)!;
const part = (level: LevelDef, title?: string): PuzzleLevel => {
  const parts = partsOf(level);
  return title ? parts.find((p) => p.title === title)! : parts[0];
};
const texts = (o: unknown): string[] => {
  if (typeof o === 'string') return [o];
  if (Array.isArray(o)) return o.flatMap(texts);
  if (o && typeof o === 'object') return Object.values(o).flatMap(texts);
  return [];
};
/** Otázka i se všemi možnostmi a vysvětleními jako jeden text. */
const quizText = (q: QuizQuestion): string => [q.question, q.hint, q.explain, ...q.options, ...(q.why ?? [])].join(' | ');
/** Kvíz jako texty: pevná otázka jednou, losovaná přes všechna semínka. */
const quizTexts = (items: QuizItem[] | undefined): string[] =>
  (items ?? []).flatMap((q) => (typeof q === 'function' ? samples(q).map(quizText) : [quizText(q)]));
/** Texty komnaty bez kvízu (zadání, nápovědy, repliky). */
const roomTexts = (level: LevelDef): string[] =>
  texts([level.title, level.echo, partsOf(level).map((p) => [p.title, p.presentation, p.hints, p.echo])]);

const kodexII = KODEX.filter((e) => ACT_II.levels.some((l) => l.kodex === e.id));
const kodexText = (e: (typeof KODEX)[number]) => texts({ ...e, id: undefined }).join(' ');
// Zakázané obraty (FORBIDDEN) jsou společné pro všechna patra: textRules.ts, test texts.test.ts.

describe('C1: vzorce Kodexu II a značky podle R7', () => {
  it('vzorce se oddělují středníkem, středová tečka znamená jen násobení', () => {
    expect(kodexII.length).toBe(14);
    for (const e of kodexII) {
      const f = e.formula ?? '';
      expect(f, e.id).not.toMatch(/ {2}/);
      expect(f, e.id).not.toMatch(/[×÷]/);
      // Každé „·“ stojí mezi dvěma čísly (5 · 2, 101₂ · 11₂), nikdy mezi dvěma vzorci.
      for (const m of f.matchAll(/(\S) · (\S)/g)) {
        expect(m[1], `${e.id}: ${f}`).toMatch(/[\d₀-₉)]/);
        expect(m[2], `${e.id}: ${f}`).toMatch(/\d/);
      }
    }
    const formula = (id: string) => KODEX.find((e) => e.id === id)!.formula!;
    expect(formula('tri-rady')).toBe('4 = 100₂; 5 = 101₂; 1111₂ + 1111₂ + 1111₂ = 101101₂ (15 + 15 + 15 = 45)');
    expect(formula('sloupec')).toBe('0 → 0; 1 → 1; 2 → 0, přenos 1; 3 → 1, přenos 1');
    expect(formula('priliv')).toContain('(5 · 2 = 10); 1101₂ >> 1');
    expect(formula('zdvojeni')).not.toContain('×');
  });

  it('texty Kodexu II píšou násobení a dělení školně', () => {
    kodexII.forEach((e) => expect(kodexText(e), e.id).not.toMatch(/[×÷]/));
  });

  it('kvízy patra II píšou · a :, operandy mají index ₂', () => {
    const quizzes = [qPairSum, qSubtract, qOverflow, qComplementSum, qAdd, qFastMul, qBorrows, qSignedOverflow];
    for (const q of quizzes) {
      samples(q).forEach((s) => {
        expect(quizText(s)).not.toMatch(/[×÷]/);
        // Dvojkové číslo v zadání (aspoň čtyři číslice) vždy s indexem.
        expect(s.question, s.question).not.toMatch(/(?<![\d₀-₉])[01]{4,}(?![\d₂])/);
      });
    }
    const all = ACT_II.levels.flatMap((l) => partsOf(l).flatMap((p) => quizTexts(p.quiz)));
    all.forEach((t) => expect(t).not.toMatch(/[×÷]/));
  });

  it('zápisník Kaskády píše násobení tečkou', () => {
    const cfg: CascadeConfig = { width: 6, bits: 3, carries: 'manual', pickCopies: true, tasks: [{ op: 'mul', operands: [5, 3] }] };
    const lines = ledgerLines(cfg, cfg.tasks[0]);
    expect(lines.map((l) => l.sign)).toEqual(['', '·', '=']);
    expect(lines[2].dec).toBe('15');
  });

  it('kopie při násobení mají v ukázce kroku školní zápis', () => {
    const mul: CascadeConfig = { width: 6, bits: 3, carries: 'manual', pickCopies: true, tasks: [{ op: 'mul', operands: [5, 2] }] };
    const copy = { type: 'wrong' as const, cell: { row: 'copy' as const, column: 2 }, expected: false, inflow: 0 };
    expect(cascadeWhy(mul, { step: 0, result: 0, carries: 0, far: 0, copies: 0 } as never, copy)).toContain('(·4)');
  });
});

describe('C2: přetečení jen u nádoby a u přetečení se znaménkem', () => {
  /** Kde slovo smí stát: nádoba (II-5, brána II-7), Kodex nádoby, přetečení se znaménkem. */
  const allowed = (text: string, where: string) =>
    ['II-5', 'II-7', 'nadoba'].includes(where) || [...text.matchAll(/přetečení(?! se znaménkem| nádoby)/gi)].length === 0;

  it('v textech komnat, kvízech a Kodexu patra II', () => {
    let signed = 0;
    for (const level of ACT_II.levels) {
      const all = [...roomTexts(level), ...partsOf(level).flatMap((p) => quizTexts(p.quiz))];
      all.forEach((t) => {
        expect(allowed(t, level.id), `${level.id}: ${t}`).toBe(true);
        if (/přetečení se znaménkem/.test(t)) signed++;
      });
    }
    kodexII.forEach((e) => expect(allowed(kodexText(e), e.id), e.id).toBe(true));
    expect(allowed(texts([ACT_II.preview, ACT_II.theme]).join(' '), 'act')).toBe(true);
    // Slovo opravdu zazní tam, kam patří.
    expect(quizTexts(part(room('II-5')).quiz).join(' ')).toContain('přetečení');
    expect(kodexText(KODEX.find((e) => e.id === 'nadoba')!)).toContain('Přetečení');
    expect(signed).toBeGreaterThan(0);
  });

  it('dvojice přeteče jako jedno světlo, ne „jedno přeteče“ (K-II-19)', () => {
    const jedno = /jedno (světlo )?přete(če|klo)\b|jedno z nich/;
    for (const level of ACT_II.levels) roomTexts(level).forEach((t) => expect(t, level.id).not.toMatch(jedno));
    expect(room('II-3').echo.intro.join(' ')).toContain('zapiš každý přenos krystalem přenosu');
    // Hlášky Kaskády o přenosu u dvou a tří světel.
    const cfg: CascadeConfig = { width: 5, bits: 4, carries: 'manual', conserve: true, tasks: [{ op: 'add', operands: [0b0011, 0b0001] }] };
    const st = { step: 0, result: 0, carries: 0, far: 0, copies: 0 } as never;
    for (const inflow of [2, 3]) {
      for (const [row, column] of [['carry', 2], ['result', 1]] as const) {
        for (const explicit of [false, true]) {
          const text = cascadeWhy(cfg, st, { type: 'wrong', cell: { row, column }, expected: true, inflow, again: true }, explicit);
          expect(text).not.toMatch(jedno);
          expect(text).not.toMatch(/přetečení/i);
        }
      }
    }
    samples(qAdd).forEach((q) => expect(quizText(q)).not.toMatch(jedno));
  });

  it('II-13 nazývá zahozený přenos přenosem a ví, že to není ztráta', () => {
    const add = part(room('II-13'), 'Odčítání sčítáním');
    expect(add.echo.step?.[0]).toContain('Přenos z nejlevějšího sloupce spadl do přepadu');
    samples(qComplementSum).forEach((q) => {
      expect(q.explain).toContain('Přenos z nejlevějšího sloupce vyteče do přepadu');
      expect(q.explain).toContain('není chyba');
    });
  });

  it('Kodex doplňku: rozsah −8 až 7, přetečení se znaménkem, vzorec bez řetězu nerovností', () => {
    const e = KODEX.find((k) => k.id === 'doplnek')!;
    expect(e.modern).toContain('−8 až 7');
    expect(e.modern).toContain('Přetečení se znaménkem');
    expect(e.modern).toContain('0111₂ + 0001₂ = 1000₂, tedy 7 + 1 dá −8');
    expect(e.modern).toContain('není to chyba');
    // 7 − 3 = 0111 + 1101 = (1)0100 = 4 by tvrdilo 7 − 3 = 20.
    expect(e.formula).not.toMatch(/7 − 3 =|\(1\)0100₂? =/);
    expect(e.formula).toContain('ve 4 bitech zbude 0100₂ = 4');
    expect(e.today).toContain('carry flag');
    expect(e.today).toContain('overflow flag');
    // Po odčítání zapisuje x86 do příznaku přenosu výpůjčku, ARM přenos: Kodex netvrdí jedno pro všechny
    // procesory (kontrola 0.4.5).
    expect(e.today).toContain('zapisují procesory po odčítání různě');
    expect(e.today).not.toMatch(/[Pp]řenos z nejvyššího bitu si poznamená/);
    // Příznak přenosu drží jen přenos z nejvyššího bitu (K-II-04).
    expect(KODEX.find((k) => k.id === 'preliti')!.today).toContain('Přenos z nejvyššího bitu');
    expect(KODEX.find((k) => k.id === 'nadoba')!.today).toContain('overflow flag');
  });

  it('qSignedOverflow v kvízu II-13: 0111 + 0001 dá −8 a každá chyba má vysvětlení', () => {
    expect(part(room('II-13'), 'Odčítání sčítáním').quiz).toContain(qSignedOverflow);
    const seen = new Set<string>();
    samples(qSignedOverflow).forEach((q) => {
      const [, a, b] = q.question.match(/\((\d) \+ (\d)\)/)!.map(Number);
      const s = a + b;
      expect(s).toBeGreaterThanOrEqual(8);
      expect(s).toBeLessThanOrEqual(14);
      expect(q.options[q.correct]).toBe(`${s.toString(2)}₂, tedy −${16 - s}`);
      expect(q.options.filter((o) => o.endsWith(`, tedy −${16 - s}`))).toHaveLength(1);
      expect(q.why).toHaveLength(4);
      q.why!.forEach((w, k) => (k === q.correct ? expect(w).toBe('') : expect(w.length).toBeGreaterThan(10)));
      expect(q.explain).toContain('přetečení se znaménkem');
      seen.add(`${a}+${b}`);
    });
    expect(seen).toContain('7+1');
  });
});

/** Odehraje Příliv nejkratší cestou a vrátí hlášení po každé splněné zkoušce i se zkouškou, která následuje. */
function announcements(cfg: TideConfig): { text: string; next: TideConfig['tasks'][number]; state: TideState }[] {
  const out: { text: string; next: TideConfig['tasks'][number]; state: TideState }[] = [];
  let st = initTide(cfg);
  let guard = 0;
  while (!st.complete && guard++ < 200) {
    // Dělení posunem (F2): zkoušku na shodě uzavře až Potvrdit.
    const r = awaitsConfirm(cfg, st) ? confirm(cfg, st) : pull(cfg, st, bestOp(cfg, st)!);
    st = r.state;
    if (r.events.some((e) => e.type === 'step') && !st.complete) out.push({ text: tideStepAnnounce(cfg, st), next: cfg.tasks[st.step], state: st });
  }
  expect(st.complete).toBe(true);
  expect(tideStepAnnounce(cfg, st)).toBe('Správně.');
  return out;
}

describe('C3: doplněk a dělení mluví jako kolo', () => {
  const division = part(room('II-11'));
  const negate = part(room('II-13'), 'Záporná čísla');
  const configs = (gen: (rng: () => number) => TideConfig, base: PuzzleLevel): TideConfig[] => {
    if (base.kind !== 'tide') throw new Error('čekám Příliv');
    return [base.config, ...Array.from({ length: SEEDS }, (_, s) => gen(seeded(s + 1)))];
  };

  it('hlášení po splněné zkoušce v II-11 a II-13 neprozradí cíl, který kolo skrývá (H-II-08)', () => {
    for (const cfg of [...configs(genII11, division), ...configs(genII13Negate, negate)]) {
      const said = announcements(cfg);
      expect(said).toHaveLength(cfg.tasks.length - 1);
      said.forEach(({ text, next, state }) => {
        expect(text).toBe(`Správně. Na krystalech je ${state.value}, kolo žádá ${next.show}.`);
        expect(text).not.toMatch(new RegExp(`(?<![\\d])${next.target}(?![\\d])`));
      });
    }
  });

  it('jinde hlášení dál říká, odkud kam (zkouška bez nápisu na kole)', () => {
    const cfg: TideConfig = { bits: 6, ops: ['shl', 'shr'], tasks: [{ start: 3, target: 6 }, { target: 24 }] };
    expect(announcements(cfg)[0].text).toBe('Správně. Teď z 6 na 24.');
  });

  it('ukázka kroku v II-13 jmenuje −3 i jeho zápis (K-II-17, D-II-28)', () => {
    for (const cfg of configs(genII13Negate, negate)) {
      cfg.tasks.forEach((t, k) => {
        const st = { ...initTide(cfg), step: k, value: taskStart(cfg, k) };
        const text = tideStep(cfg, st)!;
        expect(text.startsWith(`Nejkratší cesta k ${t.show} (${t.target.toString(2).padStart(4, '0')}₂ = ${t.target}): ${t.start} → `), text).toBe(true);
        expect(text).toMatch(/První krok je páka převrať\.$/);
      });
    }
    const first = negate.kind === 'tide' ? negate.config : null;
    expect(tideStep(first!, initTide(first!))).toBe('Nejkratší cesta k −3 (1101₂ = 13): 3 → 12 → 13. První krok je páka převrať.');
  });

  it('ukázka kroku v II-11 řekne dělení jako kolo, bez znaku ÷', () => {
    for (const cfg of configs(genII11, division)) {
      cfg.tasks.forEach((t, k) => {
        const st = { ...initTide(cfg), step: k, value: taskStart(cfg, k) };
        const text = tideStep(cfg, st)!;
        const d = Number(t.show!.replace('÷', ''));
        expect(text.startsWith(`Kolo žádá ${t.start} : ${d}, to je `), text).toBe(true);
        expect(text).not.toContain('÷');
        expect(text).toMatch(new RegExp(`→ ${t.target}\\. První krok je páka posun vpravo\\.$`));
      });
    }
    if (division.kind !== 'tide') throw new Error('čekám Příliv');
    const cfg = division.config;
    expect(tideStep(cfg, initTide(cfg))).toBe('Kolo žádá 45 : 4, to je dvakrát rozpůlit. Nejkratší cesta odsud: 45 → 22 → 11. První krok je páka posun vpravo.');
    // Samými posuny vpravo se podíl přeskočit nedá (leží na cestě). Kdyby světlo přece bylo pod ním,
    // ukázka pošle ke Zpět a podíl neprozradí.
    const below = { ...initTide(cfg), value: 5 };
    expect(tideStep(cfg, below)).toBe('Odsud k podílu 45 : 4 cesta nevede: část světla spadla přes okraj. Vrať tah tlačítkem Zpět.');
  });

  it('zápisník Přílivu píše doplněk záporně: 3 → −3', () => {
    if (negate.kind !== 'tide' || division.kind !== 'tide') throw new Error('čekám Příliv');
    expect(negate.config.tasks.map(targetLabel)).toEqual(['−3', '−5', '−1']);
    configs(genII13Negate, negate).forEach((cfg) => cfg.tasks.forEach((t) => expect(targetLabel(t)).toBe(`−${t.start}`)));
    // Dělení ukáže podíl, ostatní zkoušky cílovou váhu.
    expect(division.config.tasks.map(targetLabel)).toEqual(['11', '6', '19', '3']);
    expect(targetLabel({ start: 7, target: 30 })).toBe('30');
  });

  it('zápisník Přílivu ve volné hře ukáže úlohy do prohlížené a nespadne (kontrola 0.4.5)', () => {
    vi.useFakeTimers();
    try {
      for (const id of ['II-6', 'II-9', 'II-11', 'II-14']) {
        const tide = part(room(id));
        if (tide.kind !== 'tide') throw new Error('čekám Příliv');
        const game = new TideGame(tide, () => {});
        for (let guard = 0; game.phase === 'play' && guard < 300; guard++) {
          if (game.holding) vi.advanceTimersByTime(2000);
          else if (game.awaiting) game.confirm();
          else game.pull(bestOp(game.level.config, game.state)!);
        }
        vi.advanceTimersByTime(2000);
        while (game.phase === 'quiz') {
          game.answer(game.question!.correct);
          game.continueQuiz();
        }
        expect(game.phase, id).toBe('solved');
        expect(game.trails).toHaveLength(tide.config.tasks.length);
        // Šipka „Předchozí úloha“ na vítězné desce: konfigurace má jen úlohy do prohlížené, trails všechny.
        game.freeShow(0);
        expect(game.level.config.tasks).toHaveLength(1);
        const props = { cfg: game.level.config, trails: game.trails, levers: tide.presentation.levers ?? 'math' };
        expect(render(TideLedger, { props }).body.match(/<li[\s>]/g), id).toHaveLength(1);
        game.freeShow(1);
        expect(render(TideLedger, { props: { ...props, cfg: game.level.config } }).body.match(/<li[\s>]/g), id).toHaveLength(2);
      }
    } finally {
      vi.useRealTimers();
    }
  });

  it('třetí zkouška II-13 nese příznak signed v komnatě i v každém losu', () => {
    const add = part(room('II-13'), 'Odčítání sčítáním');
    if (add.kind !== 'cascade') throw new Error('čekám Kaskádu');
    expect(add.config.signed).toBe(true);
    forSeeds((s) => expect(genII13Add(seeded(s)).signed).toBe(true));
    // Jinde v patře II se nádoba čte bez znaménka.
    const others = ACT_II.levels.flatMap(partsOf).filter((p) => p.kind === 'cascade' && p !== add);
    others.forEach((p) => expect(p.kind === 'cascade' && !!p.config.signed, p.id).toBe(false));
  });

  it('zápisník Kaskády píše 1101₂ −3 a 4 = 7 − 3, zahozený přenos nese značka (1)', () => {
    const add = part(room('II-13'), 'Odčítání sčítáním');
    if (add.kind !== 'cascade') throw new Error('čekám Kaskádu');
    // Výraz drží nezlomitelné mezery: v sloupci zápisníku (270 px) se „7 −“ a „3“ nerozdělí (kontrola 0.4.5).
    const nb = (s: string) => s.replace(/ (?=[−+] )|(?<=[−+]) /g, String.fromCharCode(0xa0));
    expect(ledgerLines(add.config, add.config.tasks[0])).toEqual([
      { sign: '', bin: '0111', dec: '7' },
      { sign: '+', bin: '1101', dec: '−3' },
      { sign: '=', bin: '0100', dec: nb('4 = 7 − 3'), spilled: '1' },
    ]);
    const cfgs = [add.config, ...Array.from({ length: SEEDS }, (_, s) => genII13Add(seeded(s + 1)))];
    cfgs.forEach((cfg) =>
      cfg.tasks.forEach((t) => {
        const [a, c] = t.operands;
        const b = 16 - c;
        const lines = ledgerLines(cfg, t);
        expect(lines[1].dec).toBe(`−${b}`);
        expect(lines[2].dec).toBe(nb(`${a - b} = ${a} − ${b}`));
        // Desítkový sloupec má asi 12 znaků na řádek: výsledek se vejde na jeden.
        expect(lines[2].dec.length).toBeLessThanOrEqual(12);
        expect(lines[2].bin).toBe((a - b).toString(2).padStart(4, '0'));
        expect(lines.map((l) => l.dec).join(' ')).not.toMatch(/→|\b1[0-5]\b/);
      }),
    );
  });

  it('nádoba bez znaménka zapisuje přetečení dál jako 18 → 2', () => {
    const vessel = part(room('II-5'));
    if (vessel.kind !== 'cascade') throw new Error('čekám Kaskádu');
    const lines = ledgerLines(vessel.config, { op: 'add', operands: [0b1100, 0b0110] });
    expect(lines[2]).toEqual({ sign: '=', bin: '0010', dec: '18 → 2', spilled: '1' });
  });
});

describe('C4: téma patra II a parita', () => {
  it('téma pokrývá celé patro', () => {
    expect(ACT_II.theme).toBe('Počítání ve dvojkové soustavě');
  });

  it('slovo parita se v patře II neobjeví', () => {
    const all = [
      ...ACT_II.levels.flatMap((l) => [...roomTexts(l), ...partsOf(l).flatMap((p) => quizTexts(p.quiz))]),
      ...kodexII.map(kodexText),
      ...quizTexts(ACT_II.review),
    ];
    all.forEach((t) => expect(t).not.toMatch(/parit/i));
  });
});

describe('C7: pevné otázky patra II mají why u každého distraktoru', () => {
  const fixed = ACT_II.levels.flatMap((l) => partsOf(l).flatMap((p) => (p.quiz ?? []).filter((q): q is QuizQuestion => typeof q !== 'function').map((q) => [p.id, q] as const)));

  it('všechny pevné otázky (II-3, II-5, II-12)', () => {
    expect(fixed.map(([id]) => id)).toEqual(['II-3', 'II-5', 'II-5', 'II-12']);
    fixed.forEach(([id, q]) => {
      expect(q.why, `${id}: ${q.question}`).toHaveLength(q.options.length);
      q.why!.forEach((w, k) => {
        if (k === q.correct) expect(w).toBe('');
        else {
          expect(w.length, `${id}: ${q.options[k]}`).toBeGreaterThan(15);
          expect(w).not.toMatch(FORBIDDEN);
        }
      });
    });
  });

  it('Tři řady: hodnotově pravdivý distraktor „dole 1, vedle 2“ vysvětlí, proč nestačí (D-II-25)', () => {
    const q = fixed.find(([id]) => id === 'II-12')![1];
    const k = q.options.indexOf('dole 1, vedle 2');
    expect(q.why![k]).toContain('Hodnota sedí');
    expect(q.why![k]).toContain('o dvě místa');
  });
});

/** Kolik výpůjček proběhne při písemném odčítání a − b. */
function borrows(a: number, b: number): number {
  let borrow = 0;
  let count = 0;
  for (let i = 0; i < 8; i++) {
    const d = ((a >> i) & 1) - ((b >> i) & 1) - borrow;
    borrow = d < 0 ? 1 : 0;
    count += borrow;
  }
  return count;
}

/** Nejkratší cesta bez triku: bez přetočení a bez shození světla přes levý okraj. exact: půlí se jen sudá čísla. */
function cleanDistance(ops: TideOp[], from: number, to: number, exact = false): number {
  const dist = new Map([[from, 0]]);
  const queue = [from];
  for (let q = 0; q < queue.length; q++) {
    const v = queue[q];
    for (const op of ops) {
      const r = applyOp(op, v, 6);
      if (r.spill === 'left' || r.spill === 'wrap' || (exact && r.spill === 'right') || dist.has(r.value)) continue;
      dist.set(r.value, dist.get(v)! + 1);
      queue.push(r.value);
    }
  }
  return dist.get(to) ?? Infinity;
}

/** Losovaná otázka: správná odpověď jednoznačná a vysvětlení zarovnaná s možnostmi. */
function checkShape(q: QuizQuestion) {
  expect(q.options).toHaveLength(4);
  expect(new Set(q.options).size).toBe(4);
  expect(q.correct).toBe(0);
  if (q.why) {
    expect(q.why).toHaveLength(4);
    expect(q.why[0]).toBe('');
  }
  expect(quizText(q)).not.toMatch(FORBIDDEN);
}

describe('C8: kvízy, které v patře II chyběly', () => {
  it('II-8 Výpůjčka má kvíz: rozdíl s výpůjčkou a výpůjčka přes nuly', () => {
    expect(part(room('II-8')).quiz).toEqual([qSubtract, qBorrows]);
    const seen = new Set<number>();
    samples(qBorrows).forEach((q) => {
      checkShape(q);
      const [a, b] = q.question.match(/[01]{4,}/g)!.map((t) => parseInt(t, 2));
      expect(b).toBe(1);
      expect(Number(q.options[0])).toBe(borrows(a, b));
      seen.add(borrows(a, b));
      // Typické chyby: jen jedna výpůjčka, výpůjčka i u jedničky, žádná výpůjčka.
      ['1', String(borrows(a, b) + 1), '0'].forEach((w) => expect(q.why![q.options.indexOf(w)].length).toBeGreaterThan(15));
      expect(q.explain).toContain(`${a} − 1 = ${a - 1}`);
    });
    expect([...seen].sort()).toEqual([2, 3, 4]);
    expect(samples(qBorrows).some((q) => q.question.includes('1000₂ − 0001₂'))).toBe(true);
  });

  it('qSubtract: správný rozdíl a distraktory různé od něj', () => {
    samples(qSubtract).forEach((q) => {
      checkShape(q);
      const [a, b] = q.question.match(/[01]{4}/g)!.map((t) => parseInt(t, 2));
      expect(parseInt(q.options[0], 2)).toBe(a - b);
      // „Tohle je součet“ jen u součtu, který se do čtyř krystalů vejde: 1100₂ + 0110₂ = 18, ne 0010
      // (kontrola 0.4.5).
      q.why!.forEach((w, k) => {
        if (!/součet/.test(w)) return;
        expect(a + b, q.question).toBeLessThan(16);
        expect(parseInt(q.options[k], 2)).toBe(a + b);
      });
    });
    expect(samples(qSubtract).some((q) => q.why!.some((w) => /součet/.test(w)))).toBe(true);
  });

  it('II-14 se ptá na vlastní téma: nejkratší cestu přes přestřelení (qFateSteps)', () => {
    const quiz = part(room('II-14')).quiz!;
    expect(quiz).toEqual([qFateSteps, qFastMul]);
    expect(quiz).not.toContain(qSubtract);
    const fate: TideConfig = { bits: 6, ops: ['shl', 'shr', 'inc', 'dec'], tasks: [] };
    samples(qFateSteps).forEach((q) => {
      checkShape(q);
      const [from, to] = q.question.match(/z (\d+) na (\d+)/)!.slice(1).map(Number);
      const d = Number(q.options[0]);
      // Správná odpověď je limit, který by Osud dal, a jde splnit bez triku.
      expect(d).toBe(distance(fate, from, to));
      expect(d).toBe(cleanDistance(fate.ops, from, to));
      // Bez ubírání je cesta delší: kvíz zkouší přestřelení. Otázka říká „rozpůlit“, takže se
      // půlí jen sudá čísla (13 → 6 by světlo ztratilo, kontrola 0.4.5).
      const up = cleanDistance(['shl', 'shr', 'inc'], from, to, true);
      expect(up).toBeGreaterThan(d);
      expect(q.why![q.options.indexOf(String(up))]).toContain('přestřelit');
      expect(q.explain).toMatch(new RegExp(`Cesta bez ubírání má ${up} tah`));
      // Cesta ve vysvětlení: jednou pákou na krok, končí v cíli, má právě d tahů, cíl přestřelí
      // a ubere jednu až posledním tahem (žádné „nejdřív dolů“).
      const path = q.explain.match(/je ((?:\d+ → )+\d+)/)![1].split(' → ').map(Number);
      expect(path[0]).toBe(from);
      expect(path.at(-1)).toBe(to);
      expect(path).toHaveLength(d + 1);
      path.slice(1).forEach((v, k) => expect(fate.ops.some((op) => applyOp(op, path[k], 6).value === v)).toBe(true));
      const downs = path.slice(1).map((v, k) => v === path[k] - 1);
      expect(downs.lastIndexOf(true)).toBe(d - 1);
      expect(downs.indexOf(true)).toBe(d - 1);
      expect(q.explain).toContain(`cíl přestřelí až na ${to + 1} a pak ubere jednu`);
    });
    // Zkoušek, kde se v šesti krystalech vyplatí přestřelit o jednu, je kolem třiceti: losuje se z nich.
    expect(new Set(samples(qFateSteps).map((q) => q.question)).size).toBeGreaterThanOrEqual(20);
  });

  it('II-15 má kvíz s dělením a doplňkem, takže závěr brány platí (D-II-32)', () => {
    const parts = partsOf(room('II-15'));
    expect(parts.at(-1)!.quiz).toEqual([qRemainder, qComplementSum]);
    expect(room('II-15').echo.solved.join(' ')).toContain('dělit');
  });
});

describe('C9: Strážce do II, qFastMul a qOverflow', () => {
  it('Strážce schodů do II se ptá na váhu souseda místo počtu kombinací (D-II-01)', () => {
    expect(ACT_II.review).toEqual([qNeighborWeight, expect.any(Function), expect.any(Function)]);
    expect(ACT_II.review).not.toContain(qCombosNext);
    const dirs = new Set<string>();
    samples(qNeighborWeight).forEach((q) => {
      checkShape(q);
      const [, w, dir] = q.question.match(/váží (\d+)\. Kolik váží jeho soused (vlevo|vpravo)/)!;
      const n = Number(w);
      dirs.add(dir);
      expect(Number(q.options[0])).toBe(dir === 'vlevo' ? 2 * n : n / 2);
      // Typická chyba ±1 má vlastní vysvětlení.
      const plusOne = q.options.indexOf(String(dir === 'vlevo' ? n + 1 : n - 1));
      expect(q.why![plusOne]).toMatch(/o jedničku/);
      q.why!.slice(1).forEach((why) => expect(why.length).toBeGreaterThan(15));
    });
    expect([...dirs].sort()).toEqual(['vlevo', 'vpravo']);
  });

  it('qFastMul: „násobit číslem“, školní tečka a obě čísla stejně široká (D-II-04)', () => {
    samples(qFastMul).forEach((q) => {
      checkShape(q);
      expect(q.question).toMatch(/[01]{4}₂ · \d/);
      expect(q.explain).toMatch(/^Násobit číslem \d znamená (jednou|dvakrát|třikrát) zdvojit/);
      // Obě čísla ve vysvětlení nesou index ₂ (kontrola 0.4.5).
      const [x, y] = q.explain.match(/([01]+)₂ → ([01]+)₂/)!.slice(1);
      expect(x.length).toBe(y.length);
      const m = Number(q.question.match(/· (\d)/)![1]);
      expect(parseInt(y, 2)).toBe(parseInt(x, 2) * m);
    });
  });

  it('qOverflow: nádoba má čtyři krystaly a zbude správný zbytek', () => {
    samples(qOverflow).forEach((q) => {
      checkShape(q);
      expect(q.question.startsWith('Nádoba má čtyři krystaly.')).toBe(true);
      const [a, b] = q.question.match(/\((\d+) \+ (\d+)\)/)!.slice(1).map(Number);
      expect(parseInt(q.options[0], 2)).toBe((a + b) & 15);
    });
  });
});

describe('losované otázky patra II: tvar a texty', () => {
  it('každý los má čtyři různé možnosti a správná je jednoznačná', () => {
    const gens = ACT_II.levels.flatMap((l) => partsOf(l).flatMap((p) => (p.quiz ?? []).filter((q) => typeof q === 'function')));
    [...gens, ...(ACT_II.review ?? [])].forEach((g) => samples(g as (rng: () => number) => QuizQuestion).forEach(checkShape));
  });

  it('nové texty patra II bez zakázaných obratů', () => {
    const all = [...ACT_II.levels.flatMap(roomTexts), ...kodexII.map(kodexText)].join(' | ');
    expect(all).not.toMatch(FORBIDDEN);
    expect(all).not.toMatch(/Kdo prošel/);
  });

  it('vylosovaná komnata II-13 drží příznak signed i po instantiate', () => {
    for (let s = 1; s <= 20; s++) {
      const add = part(instantiate(room('II-13'), seeded(s)), 'Odčítání sčítáním');
      expect(add.kind === 'cascade' && add.config.signed).toBe(true);
      if (add.kind === 'cascade') add.config.tasks.forEach((t) => expect(answer(add.config, t).spilled).toBe(1));
    }
  });
});
