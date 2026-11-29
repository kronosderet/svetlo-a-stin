/**
 * IV-15 Velká brána Hlubiny (H-IV-12, K-IV-05, docs/PLAYTEST.md 8.3.6): los mění stavbu.
 * Počítadlo s chodem losuje chování (tep přičte jedna, nebo dvě; zhasnuté C nuluje, nebo drží) na
 * stejné desce, volič operace dostane kód součet s poloviční sčítačkou a lampou přenos. Každá
 * podoba má čisté řešení, Zkouška odmítne řešení jiné podoby a projde se jen podle ukázky kroku.
 * Původně v048hlubina.test.ts (verze 0.4.8, F5 v docs/PLAN-OPRAV.md).
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { rowCount } from '../core/logic';
import {
  LIGHT,
  SHADOW,
  examine,
  lampKey,
  nearestSolution,
  settle,
  slotNodes,
  socketKey,
  sockets,
  solutions,
  stoneNo,
  type MachineSolution,
  type MachineTask,
} from '../core/puzzles/machine';
import { Echo } from '../game/echo.svelte.ts';
import type { GameEvent } from '../game/archetypes/baseGame.svelte.ts';
import { MachineGame } from '../game/archetypes/machineGame.svelte.ts';
import { buildStepWords, failureWords, seatWords } from '../game/words/machineWords';
import { freshFlags, type LevelCtx } from '../ui/screens/level/context';
import { onMachine } from '../ui/screens/level/machineEvents';
import { frameOf } from '../ui/machine/layout';
import { ACT_IV } from '../content/act4';
import { IV15_OPS, RUN_WAYS, aluRule, aluSlot, aluTask, genIV15Alu, genIV15Run, runCovers, runTask } from '../content/generators4';
import { kodexById } from '../content/kodex';
import { instantiate, partsOf } from '../content/levels';
import { alu, runScript, runStops, type AluOp, type RunWay } from '../content/machines';
import { seeded } from '../core/random';
import { FORBIDDEN } from '../content/textRules';
import type { MachineLevel } from '../content/types';

const SEEDS = Array.from({ length: 50 }, (_, k) => k + 1);
const gate = ACT_IV.levels.find((l) => l.id === 'IV-15')!;
const part = (title: string) => partsOf(gate).find((p): p is MachineLevel => p.kind === 'machine' && p.title === title)!;
const counterPart = part('Počítadlo s chodem');
const selectorPart = part('Volič');
const key = (s: MachineSolution) => JSON.stringify([s.runes, s.wires]);
const wayName = (w: RunWay) => `krok ${w.step}, ${w.hold ? 'drží' : 'nuluje'}`;

/** Zamýšlené řešení počítadla: druhý vstup Pout z C (nuluje), nebo ze stálého světla (drží), krok točitými kameny sčítaček. */
function intended(way: RunWay): MachineSolution {
  const open = way.hold ? LIGHT : 'C';
  return {
    runes: {},
    wires: {
      'z0:1': open,
      'z1:1': open,
      'z2:1': open,
      'h0:1': way.step === 1 ? 'C' : SHADOW,
      'h1:1': way.step === 1 ? 'h0.P' : 'C',
    },
  };
}

/** Všechny dvojice počtů tepů, které generátor smí vylosovat. */
function drawable(way: RunWay): [number, number][] {
  const out: [number, number][] = [];
  const [aMax, bMax, aMin] = way.step === 1 ? [5, 5, 2] : [3, 3, 1];
  for (let a = aMin; a <= aMax; a++) for (let b = 1; b <= bMax; b++) if (runCovers(way, a, b)) out.push([a, b]);
  return out;
}

const sameWay = (a: RunWay, b: RunWay) => a.step === b.step && a.hold === b.hold;
const wayOf = (task: MachineTask): RunWay => RUN_WAYS.find((w) => solutions(task).some((s) => key(s) === key(intended(w))))!;

describe('IV-15 Počítadlo s chodem: los mění chování i řešení (H-IV-12)', () => {
  it('deska je pro všechna chování stejná: pevná Pouta a pět točitých kamenů, chování řekne až pravidlo', () => {
    const m = runTask().machine;
    expect(slotNodes(m)).toHaveLength(0);
    expect(m.nodes.filter((g) => g.id.startsWith('z')).map((g) => g.rune)).toEqual(['and', 'and', 'and']);
    expect(Object.fromEntries(sockets(m).map((s) => [s.key, s.choices]))).toEqual({
      'z0:1': ['C', LIGHT],
      'z1:1': ['C', LIGHT],
      'z2:1': ['C', LIGHT],
      'h0:1': [SHADOW, LIGHT, 'C'],
      'h1:1': ['h0.P', 'C'],
    });
    const board = JSON.stringify(runTask().machine);
    for (const way of RUN_WAYS) expect(JSON.stringify(runTask(way, ...drawable(way)[0]).machine), wayName(way)).toBe(board);
    for (const seed of SEEDS) expect(JSON.stringify(genIV15Run(seeded(seed)).tasks[0].machine)).toBe(board);
  });

  it('přes 50 losů padnou všechna čtyři chování a víc různých řešení', () => {
    const ways = new Set<string>();
    const sols = new Set<string>();
    for (const seed of SEEDS) {
      const [task] = genIV15Run(seeded(seed)).tasks;
      const way = wayOf(task);
      expect(way, `semínko ${seed}`).toBeTruthy();
      ways.add(wayName(way));
      sols.add(key(solutions(task)[0]));
    }
    expect(ways.size).toBe(4);
    expect(sols.size).toBeGreaterThan(1);
  });

  it('každá podoba má čisté řešení a Zkouška odmítne řešení jiné podoby', () => {
    for (const way of RUN_WAYS) {
      const pairs = drawable(way);
      expect(pairs.length, wayName(way)).toBeGreaterThan(0);
      for (const [a, b] of pairs) {
        const task = runTask(way, a, b);
        const where = `${wayName(way)}, ${a} a ${b} tepů`;
        const all = solutions(task);
        expect(examine(task, intended(way).runes, intended(way).wires), where).toBeNull();
        if (way.step === 1) expect(all.map(key), where).toEqual([key(intended(way))]);
        else {
          // Při kroku 2 nejlehčí krystal nikdy nesvítí: Pouto nad ním smí brát z C i ze stálého světla.
          expect(all, where).toHaveLength(2);
          for (const s of all) expect({ ...s.wires, 'z0:1': 'x' }, where).toEqual({ ...intended(way).wires, 'z0:1': 'x' });
        }
        for (const other of RUN_WAYS.filter((w) => !sameWay(w, way)))
          expect(examine(task, intended(other).runes, intended(other).wires), `${where}: řešení podoby ${wayName(other)}`).not.toBeNull();
        expect(task.intended, where).toEqual(intended(way));
      }
    }
  });

  it('ukázka kroku z prázdné desky vede všechna Pouta stejně, i nejlehčí při kroku 2 (zamýšlené řešení)', () => {
    for (const way of RUN_WAYS) {
      const task = runTask(way, ...drawable(way)[0]);
      expect(nearestSolution(task, { runes: {}, wires: {} }), wayName(way)).toEqual(intended(way));
      // Hráč, který nejlehčí Pouto natočil jinak a při kroku 2 to nevadí, ukázku k přetočení nedostane.
      if (way.step === 2) {
        const other = way.hold ? 'C' : LIGHT;
        expect(nearestSolution(task, { runes: {}, wires: { 'z0:1': other } })!.wires['z0:1']).toBe(other);
      }
    }
  });

  it('zkouška: krok 2 jde 2, 4, 6, 0; zhasnuté C nuluje, nebo drží; počítá se dál od toho čísla', () => {
    const value = (expect: Record<string, number>) => expect.Q2 * 4 + expect.Q1 * 2 + expect.Q0;
    expect(runScript({ step: 2, hold: true }, 3, 2).map((s) => value(s.expect))).toEqual([2, 4, 6, 6, 0, 2, 2]);
    expect(runScript({ step: 2, hold: false }, 2, 3).map((s) => value(s.expect))).toEqual([2, 4, 0, 2, 4, 6, 0]);
    expect(runScript({ step: 1, hold: true }, 3, 4).map((s) => value(s.expect))).toEqual([1, 2, 3, 3, 4, 5, 6, 7, 7]);
    expect(runScript({ step: 1, hold: false }, 3, 4).map((s) => value(s.expect))).toEqual([1, 2, 3, 0, 1, 2, 3, 4, 0]);
    // Tep se zhasnutým C: vstupy ve stínu a tep.
    for (const s of runScript({ step: 1, hold: false }, 3, 4)) expect(s.pulse).toBe(true);
    expect(runStops({ step: 2, hold: true }, 3, 1)).toEqual([6, 0]);
    // Generátor losuje jen zkoušky, které prozkouší každý krystal a první tep se zhasnutým C nemá nulu.
    for (const seed of SEEDS) {
      const [task] = genIV15Run(seeded(seed)).tasks;
      const darks = task.script!.filter((s) => !s.set.C).map((s) => value(s.expect));
      expect(darks, `semínko ${seed}`).toHaveLength(2);
    }
    expect(runCovers({ step: 2, hold: false }, 2, 2)).toBe(false);
    expect(runCovers({ step: 2, hold: true }, 2, 2)).toBe(false);
    expect(runCovers({ step: 1, hold: false }, 3, 4)).toBe(true);
  });

  it('zadání, pravidlo, nápovědy i první replika po chybě říkají vylosované chování', () => {
    for (const way of RUN_WAYS) {
      const task = runTask(way, ...drawable(way)[0]);
      const by = way.step === 1 ? 'jedna' : 'dvě';
      expect(task.rule).toContain(`každý tep přičte ${by}.`);
      expect(task.rule).toContain(way.hold ? 'počítadlo drží své číslo' : 'počítadlo vynuluje');
      expect(task.say).toContain(way.step === 1 ? 'po jedné' : 'po dvou');
      expect(task.say).toContain(way.hold ? 'držet své číslo' : 'vynulovat');
      expect(task.wrong).toContain('Tlačítkem Od tmy zhasni paměť');
      expect(task.wrong).toContain(`C ${by}?`);
      expect(task.wrong).toContain(way.hold ? 'Drží počítadlo' : 'Vynuluje se počítadlo');
      expect(task.hints).toHaveLength(2);
      expect(task.hints![1]).toContain('?');
      expect(task.hints![0]).toContain(way.hold ? 'zapíše totéž číslo' : 'zapíše nulu');
      expect(task.hints![0]).toContain(way.step === 1 ? 'nejlehčí sčítačky' : 'pod lampou 2');
      for (const t of [task.rule!, task.say!, task.wrong!, ...task.hints!]) expect(t, t).not.toMatch(FORBIDDEN);
    }
    // Přes 7 se počítadlo přetočí: pravidlo to řekne, jen když to zkouška opravdu udělá.
    expect(runTask({ step: 2, hold: true }, 3, 1).rule).toContain('Po 6 přijde 0.');
    expect(runTask({ step: 1, hold: false }, 3, 4).rule).not.toContain('přijde 0');
    // Ruční podoba (bez losu) je původní počítadlo: krok 1, zhasnuté C nuluje.
    expect(counterPart.config.tasks[0].rule).toBe('Dokud svítí chod C, každý tep přičte jedna. Tep při zhasnutém C počítadlo vynuluje.');
  });

  it('první replika Echa po chybné Zkoušce patří vylosované podobě', () => {
    const way: RunWay = { step: 2, hold: true };
    const task = runTask(way, 3, 1);
    const level: MachineLevel = { ...counterPart, config: { tasks: [task] } };
    const said: string[] = [];
    const echo = new Echo();
    echo.say = (lines) => {
      said.push(...lines);
    };
    const ctx = { level: () => level, echo, announce: () => {}, failFx: () => {}, said: freshFlags() } as unknown as LevelCtx;
    // Pouta bez chodu: počítadlo se při zhasnutém C vynuluje, má ale držet.
    const failure = examine(task, intended({ step: 2, hold: false }).runes, intended({ step: 2, hold: false }).wires)!;
    expect(failure.empty).toBe(false);
    const state = { step: 0, inputs: 0, runes: {}, wires: {}, memory: {}, tried: [0], goal: 0, moves: 1, mistakes: 1, failed: failure, restless: false, complete: false };
    onMachine(ctx, { type: 'wrong', failure }, state);
    onMachine(ctx, { type: 'wrong', failure }, state);
    expect(said[0]).toBe(task.wrong);
    expect(said[1]).toBe(failureWords(task, failure));
    expect(said[1]).toContain('lampy ukazují 0, mají ukázat 6');
  });
});

describe('IV-15 Volič: kód součet s poloviční sčítačkou a lampou přenos (K-IV-05)', () => {
  it('sčítačka stojí na cestě kódu součtu, ostatní tři kameny jsou prázdné', () => {
    for (const seed of SEEDS) {
      const [task] = genIV15Alu(seeded(seed)).tasks;
      const m = task.machine;
      const wiring = m.nodes.find((g) => g.id === 'm3')!.in[2] === 'O1' ? 'straight' : 'crossed';
      const ops = [0, 1, 2, 3].map((code) => task.rule!.match(new RegExp(`${code} = ([^,.(]+)`))![1].trim());
      const code = ops.indexOf('Součet');
      expect(code, `semínko ${seed}`).toBeGreaterThanOrEqual(0);
      const slot = aluSlot(code, wiring);
      const half = m.nodes.filter((g) => g.part === 'half');
      expect(half.map((g) => g.id)).toEqual([`r${slot}`]);
      expect(half[0].in).toEqual(['A', 'B']);
      expect(slotNodes(m).map((g) => g.id).sort()).toEqual([0, 1, 2, 3].filter((k) => k !== slot).map((k) => `r${k}`));
      for (const g of slotNodes(m)) expect(g.choices).toEqual(['and', 'or', 'xor', 'nand']);
      // Dva točité kameny: u výhybky na cestě součtu a u lampy přenos, oba nabízejí výstupy S a P.
      const socks = sockets(m);
      expect(socks.map((s) => s.choices)).toEqual([
        [`r${slot}.S`, `r${slot}.P`],
        [`r${slot}.S`, `r${slot}.P`],
      ]);
      expect(socks[1].key).toBe(lampKey('c'));
      expect(m.lamps.map((l) => l.label)).toEqual(['výsledek', 'přenos']);
    }
  });

  it('každý los má jediné řešení: S k výhybce, P k lampě přenos; přes 50 losů víc různých řešení', () => {
    const sols = new Set<string>();
    for (const seed of SEEDS) {
      const [task] = genIV15Alu(seeded(seed)).tasks;
      const all = solutions(task);
      expect(all, `semínko ${seed}`).toHaveLength(1);
      const half = task.machine.nodes.find((g) => g.part === 'half')!.id;
      const mux = sockets(task.machine).find((s) => s.owner !== lampKey('c'))!;
      expect(all[0].wires[mux.key]).toBe(`${half}.S`);
      expect(all[0].wires[lampKey('c')]).toBe(`${half}.P`);
      sols.add(key(all[0]));
    }
    expect(sols.size).toBeGreaterThan(10);
  });

  it('lampa přenos ukazuje vyšší řád A + B při každém kódu, lampa výsledek při součtu nižší řád', () => {
    const task = aluTask(['nand', 'sum', 'and', 'or'], 'runes', 'crossed');
    const m = task.machine;
    for (let r = 0; r < rowCount(m.inputs.length); r++) {
      const a = (r >> 3) & 1;
      const b = (r >> 2) & 1;
      const code = r & 3;
      expect(task.target!.c[r], `řádek ${r}`).toBe(a & b);
      if (code === 1) expect(task.target!.q[r]).toBe(a ^ b);
    }
    const [sol] = solutions(task);
    for (let r = 0; r < 16; r++) expect(settle(m, sol.runes, sol.wires, r, {}).lamps.c).toBe(task.target!.c[r]);
  });

  it('pravidlo jmenuje součet a řekne, co ukážou obě lampy', () => {
    expect(aluRule(['sum', 'and', 'or', 'nand'])).toBe(
      'Kód 0 = Součet, 1 = Pouto (AND), 2 = Rozcestí (OR), 3 = Zlomené pouto (NAND). Při součtu ukáže lampa výsledek nižší řád A + B. Lampa přenos ukazuje vyšší řád A + B při každém kódu.',
    );
    // Výluka mezi kódy chybí: ukazovala by totéž co součet.
    expect(IV15_OPS).not.toContain('xor');
    for (const seed of SEEDS) expect(genIV15Alu(seeded(seed)).tasks[0].rule).not.toContain('Výluka');
  });

  it('IV-13 zůstává bez sčítačky a bez lampy přenos', () => {
    const iv13 = ACT_IV.levels.find((l) => l.id === 'IV-13')!;
    for (const p of partsOf(iv13))
      if (p.kind === 'machine')
        for (const t of p.config.tasks) {
          expect(t.machine.nodes.some((g) => g.part === 'half')).toBe(false);
          expect(t.machine.lamps.map((l) => l.id)).toEqual(['q']);
          expect(t.rule).not.toContain('Součet');
        }
    // Stejné runy bez součtu dají původní stroj.
    expect(alu(['and', 'or', 'xor', 'nand']).lamps).toHaveLength(1);
  });
});

describe('IV-15: čtečka a ukázka kroku u nových točitých kamenů', () => {
  it('točitý kámen u Pouta, u sčítačky a u lampy přenos má své místo slovy', () => {
    const m = runTask().machine;
    expect(seatWords(m, socketKey('z1', 1))).toBe(`u kamene ${stoneNo(m, 'z1')}`);
    expect(seatWords(m, socketKey('h0', 1))).toBe(`u vstupu B poloviční sčítačky ${stoneNo(m, 'h0')}`);
    expect(seatWords(m, socketKey('h1', 1))).toBe(`u vstupu B poloviční sčítačky ${stoneNo(m, 'h1')}`);
    const volic = aluTask(['nand', 'sum', 'and', 'or'], 'runes', 'crossed').machine;
    expect(seatWords(volic, lampKey('c'))).toBe('u lampy přenos');
    const text = buildStepWords(volic, { socket: lampKey('c'), source: 'r2.P' }, {}, {});
    expect(text).toBe(`Zvýrazněný točitý kámen u lampy přenos natoč tak, aby světlo teklo z výstupu P poloviční sčítačky ${stoneNo(volic, 'r2')}.`);
    const gateText = buildStepWords(m, { socket: socketKey('z0', 1), source: LIGHT }, {}, {});
    expect(gateText).toBe(`Zvýrazněný točitý kámen u kamene ${stoneNo(m, 'z0')} natoč tak, aby světlo teklo ze stálého světla.`);
  });

  it('desky se vejdou do šířky největší desky patra', () => {
    for (const seed of SEEDS) {
      for (const cfg of [genIV15Run(seeded(seed)), genIV15Alu(seeded(seed))]) {
        const f = frameOf(cfg.tasks[0].machine);
        expect(f.W).toBeLessThanOrEqual(816);
        expect(f.H).toBeLessThanOrEqual(580);
      }
    }
  });
});

/** Pauza po splněné úloze (BaseGame.hold) je nejvýš 1,1 s. */
const HOLD_MS = 1500;

/**
 * Hra jen podle ukázky kroku (jako stepHintPlaythrough.test.ts): na začátku typická chyba (jiná runa a jiný
 * zdroj na prvním točitém kameni), pak stisky Nápovědy a dotyky zvýrazněného prvku.
 */
function playByStepHints(level: MachineLevel, wrong: boolean): { game: MachineGame; texts: string[] } {
  const random = vi.spyOn(Math, 'random').mockImplementation(seeded(4242));
  try {
    const events: GameEvent[] = [];
    const g = new MachineGame(level, (e) => events.push(e));
    const texts: string[] = [];
    let spoiled = -1;
    let done = 0;
    for (let guard = 0; g.phase === 'play'; guard++) {
      if (guard > 2000) throw new Error(`${level.title}: hra podle ukázky nedošla do konce`);
      if (g.holding) {
        vi.advanceTimersByTime(HOLD_MS);
        continue;
      }
      if (wrong && spoiled !== g.step) {
        spoiled = g.step;
        const task = g.view.task;
        const sol = solutions(task, 1)[0];
        const slot = slotNodes(task.machine)[0];
        if (slot) for (let k = 0; k < 8 && (!g.state.runes[slot.id] || g.state.runes[slot.id] === sol.runes[slot.id]); k++) g.cycleRune(slot.id);
        const sock = sockets(task.machine)[0];
        for (let k = 0; k < 8 && (!g.state.wires[sock.key] || g.state.wires[sock.key] === sol.wires[sock.key]); k++) g.cycleWire(sock.key);
        g.test();
        continue;
      }
      if (g.hintLevel < 3) {
        const before = g.hintLevel;
        g.useHint();
        if (g.hintLevel === before) g.test();
        continue;
      }
      const h = g.hintTarget;
      if (!h) {
        expect(g.stepHint).toBe('Stroj je hotový. Spusť Zkoušku.');
        g.test();
        continue;
      }
      texts.push(g.stepHint!);
      if ('node' in h) {
        g.cycleRune(h.node);
        if (g.state.runes[h.node] === h.rune) done++;
      } else if ('socket' in h) {
        g.cycleWire(h.socket);
        if (g.state.wires[h.socket] === h.source) done++;
      } else throw new Error('stavba nemá vstupy ani tep v ukázce');
    }
    while (g.phase === 'quiz') {
      g.answer(g.question!.correct);
      g.continueQuiz();
    }
    expect(g.phase).toBe('solved');
    expect(g.stepHints).toBe(done);
    return { game: g, texts };
  } finally {
    random.mockRestore();
  }
}

describe('IV-15: každá podoba se projde jen podle ukázky kroku, i z chybného stavu', () => {
  beforeAll(() => {
    vi.useFakeTimers();
  });
  afterAll(() => {
    vi.useRealTimers();
  });

  it('počítadlo: všechna čtyři chování', () => {
    for (const way of RUN_WAYS)
      for (const [a, b] of drawable(way).slice(0, 2))
        for (const wrong of [false, true]) {
          const { texts } = playByStepHints({ ...counterPart, generate: undefined, config: { tasks: [runTask(way, a, b)] } }, wrong);
          expect(texts.length, wayName(way)).toBeGreaterThan(0);
          for (const t of texts) expect(t).not.toMatch(FORBIDDEN);
        }
  });

  it('volič: sčítačka na každé cestě, rovné i přehozené voliče', () => {
    const seen = new Set<string>();
    for (const wiring of ['straight', 'crossed'] as const)
      for (let code = 0; code < 4; code++) {
        const ops: AluOp[] = ['and', 'or', 'nand'];
        ops.splice(code, 0, 'sum');
        for (const wrong of [false, true]) {
          const { texts } = playByStepHints({ ...selectorPart, generate: undefined, config: { tasks: [aluTask(ops, 'runes', wiring)] } }, wrong);
          for (const t of texts) seen.add(t.replace(/\d+/g, 'N'));
        }
      }
    expect([...seen]).toContain('Zvýrazněný točitý kámen u lampy přenos natoč tak, aby světlo teklo z výstupu P poloviční sčítačky N.');
    expect([...seen].some((t) => /u vstupu pro (stín|světlo) voliče výhybky N natoč tak, aby světlo teklo z výstupu S poloviční sčítačky N\.$/.test(t))).toBe(true);
  });
});

describe('IV-15: texty komnaty', () => {
  it('repliky, nápovědy a Kodex sedí na novou bránu', () => {
    const room = gate.kind === 'mixed' ? gate.echo.solved.join(' ') : '';
    expect(room).toContain('i sčítá');
    expect(room).toContain('aritmeticko-logická jednotka (ALU)');
    const iv13 = ACT_IV.levels.find((l) => l.id === 'IV-13')!;
    expect(iv13.kind === 'machine' && iv13.echo.solved.join(' ')).toContain('sčítačku k voliči připojí velká brána Hlubiny');
    expect(counterPart.echo.intro.join(' ')).not.toContain('vrátí počítadlo na nulu');
    expect(counterPart.echo.solved.join(' ')).not.toContain('kdykoli chod zhasne');
    expect(selectorPart.echo.intro.join(' ')).toContain('poloviční sčítačka');
    expect(selectorPart.hints[1]).toContain('?');
    expect(kodexById('alu')!.modern).toContain('příznak přenosu');
    const texts = [
      ...(gate.kind === 'mixed' ? gate.echo.solved : []),
      ...counterPart.echo.intro,
      ...counterPart.echo.solved,
      counterPart.echo.wrong!,
      ...counterPart.hints,
      counterPart.presentation.task,
      ...selectorPart.echo.intro,
      ...selectorPart.hints,
      selectorPart.presentation.task,
      kodexById('alu')!.modern,
    ];
    for (const t of texts) expect(t, t).not.toMatch(FORBIDDEN);
    // Hlubina se losuje: v ručně vybrané podobě i v losech je jen jedna úloha na část.
    for (const seed of SEEDS.slice(0, 5)) for (const p of partsOf(instantiate(gate, seeded(seed)))) expect((p as MachineLevel).config.tasks).toHaveLength(1);
  });
});
