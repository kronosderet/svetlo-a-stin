/**
 * Pořadí, ve kterém světlo postupuje deskou (lightFlow.ts): kámen svítí až po všech svých vstupech, zpětná vazba
 * cestu nezacyklí a ani nejhlubší stroj hry nezdrží hráče víc než půl vteřiny.
 */
import { describe, expect, it } from 'vitest';
import { LEVELS, instantiate, partsOf } from '../../content/levels';
import { seeded } from '../../core/random';
import { sockets } from '../../core/puzzles/machine';
import { flowLayers, flowPace, machineFlow, type FlowNode } from './lightFlow';

describe('postup světla deskou', () => {
  it('krystal je vrstva 0 a kámen čeká na nejpozdnější vstup', () => {
    const layer = flowLayers([
      { id: 'n', sources: ['A'] },
      { id: 'g', sources: ['A', 'n'] },
      { id: 'out', sources: ['g', 'B'] },
    ]);
    expect(['A', 'n', 'g', 'out'].map(layer)).toEqual([0, 1, 2, 3]);
  });

  it('výstupy součástky mají vrstvu svého kamene a nenastavený točitý kámen nezdržuje', () => {
    const layer = flowLayers([
      { id: 's1', sources: ['A', 'B'] },
      { id: 's2', sources: ['s1.P', null] },
    ]);
    expect(layer('s1.S')).toBe(1);
    expect(layer('s2.S')).toBe(2);
  });

  it('zpětná vazba skončí a ozvěna s tepem je sama zdroj', () => {
    const loop: FlowNode[] = [
      { id: 'a', sources: ['S', 'b'] },
      { id: 'b', sources: ['a', 'R'] },
    ];
    expect(flowLayers(loop)('b')).toBe(2);
    expect(flowLayers([{ id: 'f', sources: ['A'], stored: true }])('f')).toBe(0);
  });

  it('v žádném stroji hry světlo k lampě nejde déle než 520 ms', () => {
    for (const level of LEVELS) {
      for (const part of partsOf(instantiate(level, seeded(500)))) {
        if (part.kind !== 'machine') continue;
        for (const t of part.config.tasks) {
          // Točité kameny jednou na prvním a jednou na posledním zdroji nabídky: krátké i dlouhé cesty.
          for (const pick of [0, -1]) {
            const wires = Object.fromEntries(sockets(t.machine).map((s) => [s.key, s.choices.at(pick)!]));
            const { layer, pace } = machineFlow(t.machine, wires);
            const last = Math.max(0, ...t.machine.nodes.map((n) => layer(n.id)));
            expect((last + 1) * pace, level.id).toBeLessThanOrEqual(525);
            expect(pace, level.id).toBeGreaterThan(30);
          }
        }
      }
    }
    expect(flowPace(0)).toBe(120);
  });
});
