/**
 * Jádro Dílny: cíle s tepem (nález KS-02 z recenze celé hry). Prohledá všechny stavy, do kterých se hráč
 * v úlohách s cíli dostane, a hlídá, že z každého vede ukázka kroku dál a že na sebe cíle navazují:
 * žádný neplatí ve chvíli, kdy hráč splnil ten předchozí. Pojistku pro cíl splněný předem zkouší na
 * vymyšlené úloze. Stavbu, Zkoušku a řešitelnost hlídají content/levels.test.ts a testy patra IV.
 */
import { describe, expect, it } from 'vitest';
import { mux } from '../../content/machines';
import { LEVELS, partsOf } from '../../content/levels';
import { hasPulse, hint, initMachine, meets, pulse, toggleInput, type Goal, type MachineConfig, type MachineEvent, type MachineState } from './machine';

/** Všechny úlohy s cíli ve hře, každá jako vlastní zadání. */
const GOAL_TASKS = LEVELS.flatMap((level) =>
  partsOf(level).flatMap((p) =>
    p.kind === 'machine' ? p.config.tasks.filter((t) => t.mode === 'goals').map((t, k) => ({ name: `${level.id} ${p.title} ${k + 1}`, cfg: { tasks: [t] } })) : [],
  ),
);

/** Všechny tahy ze stavu: přepnout kterýkoli vstup, u stroje s ozvěnou s tepem i udeřit. */
function moves(cfg: MachineConfig, st: MachineState): { state: MachineState; events: MachineEvent[] }[] {
  const m = cfg.tasks[0].machine;
  return [...m.inputs.map((_, i) => toggleInput(cfg, st, i)), ...(hasPulse(m) ? [pulse(cfg, st)] : [])];
}

/** Prohledá do šířky všechny dosažitelné stavy úlohy; na každém tahu zavolá look. */
function explore(cfg: MachineConfig, look: (st: MachineState, events: MachineEvent[]) => void): number {
  const key = (st: MachineState) => `${st.goal}|${st.inputs}|${JSON.stringify(st.memory)}`;
  const start = initMachine(cfg);
  const seen = new Set([key(start)]);
  const queue = [start];
  look(start, []);
  for (let st = queue.shift(); st; st = queue.shift()) {
    for (const next of moves(cfg, st)) {
      look(next.state, next.events);
      if (next.state.complete || seen.has(key(next.state))) continue;
      seen.add(key(next.state));
      queue.push(next.state);
    }
  }
  return seen.size;
}

describe('cíle v Dílně', () => {
  it('úlohy s cíli jsou v IV-5 a v komnatách s pamětí', () => {
    expect(GOAL_TASKS.map((t) => t.name.split(' ')[0])).toEqual(['IV-5', 'IV-8', 'IV-9', 'IV-10', 'IV-11']);
  });

  it('z každého dosažitelného stavu ukáže ukázka krok a podle ukázek jde úlohu dohrát', () => {
    for (const { name, cfg } of GOAL_TASKS) {
      const states = explore(cfg, (st) => {
        if (st.complete) return;
        expect(hint(cfg, st), `${name}: vstupy ${st.inputs}, cíl ${st.goal + 1}`).not.toBeNull();
        let now = st;
        for (let k = 0; k < 40 && !now.complete; k++) {
          const h = hint(cfg, now)!;
          now = ('input' in h ? toggleInput(cfg, now, h.input) : pulse(cfg, now)).state;
        }
        expect(now.complete, `${name}: vstupy ${st.inputs}, cíl ${st.goal + 1}`).toBe(true);
      });
      expect(states, name).toBeGreaterThan(4);
    }
  });

  it('žádný cíl neplatí ve chvíli, kdy hráč splnil ten předchozí, ani na začátku úlohy', () => {
    for (const { name, cfg } of GOAL_TASKS) {
      const [task] = cfg.tasks;
      explore(cfg, (st, events) => {
        expect(events.filter((e) => e.type === 'goal').length, name).toBeLessThanOrEqual(1);
        if (!st.complete) expect(meets(task, task.goals![st.goal], st), `${name}: cíl ${st.goal + 1} už platí`).toBe(false);
      });
    }
  });

  it('IV-5: A, V, A, B lampu rozsvítí, třetí cíl ale chce i krystal A', () => {
    const cfg = GOAL_TASKS[0].cfg;
    let st = initMachine(cfg);
    const [A, B, V] = [0, 1, 2];
    for (const i of [A, V, A, B]) st = toggleInput(cfg, st, i).state;
    expect(st.goal).toBe(2);
    expect(hint(cfg, st)).toEqual({ input: A });
    st = toggleInput(cfg, st, A).state;
    expect(st.goal).toBe(3);
    st = toggleInput(cfg, st, A).state;
    expect([st.complete, st.moves]).toEqual([true, 6]);
  });

  it('pojistka: cíl, který po splnění předchozího už platí, se splní hned s ním', () => {
    // Zadání IV-5 před opravou: třetí cíl nechtěl krystal A, takže čtvrtý mohl platit s ním.
    const goals: Goal[] = [
      { say: 'Rozsviť lampu.', lamps: { q: 1 }, inputs: { V: 1 } },
      { say: 'Zhasni A.', lamps: { q: 1 }, inputs: { A: 0, V: 1 } },
      { say: 'Zhasni lampu.', lamps: { q: 0 } },
    ];
    const cfg: MachineConfig = { tasks: [{ mode: 'goals', machine: mux(), goals }] };
    let r = toggleInput(cfg, initMachine(cfg), 2);
    r = toggleInput(cfg, r.state, 1);
    expect(r.events).toEqual([
      { type: 'input', index: 1, on: true },
      { type: 'goal', index: 0 },
      { type: 'goal', index: 1, already: true },
    ]);
    expect([r.state.goal, r.state.complete]).toEqual([2, false]);
    expect(hint(cfg, r.state)).not.toBeNull();
    // Když tak skončí i poslední cíl, úloha je hotová.
    const two: MachineConfig = { tasks: [{ mode: 'goals', machine: mux(), goals: goals.slice(0, 2) }] };
    const last = toggleInput(two, toggleInput(two, initMachine(two), 2).state, 1);
    expect(last.events.map((e) => e.type)).toEqual(['input', 'goal', 'goal', 'step', 'complete']);
    expect(last.state.complete).toBe(true);
  });
});
