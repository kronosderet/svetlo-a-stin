/**
 * Plochy točitých kamenů pro prst a myš (nález KS-10 z recenze celé hry): v každé komnatě s točitými kameny,
 * i v losovaných podobách, a při každém měřítku desky, které hra používá. Skutečnou velikost v prohlížeči
 * test nevidí (Node), počítá ze stejných poloh jako deska: gate/layout.ts a machine/layout.ts.
 */
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { LEVELS, instantiate, partsOf } from '../../content/levels';
import { seeded } from '../../core/random';
import { FINGER_PX, MOUSE_PX, cramped, hitAreas, type Area, type Spot } from './hitAreas';
import * as gate from './layout';
import * as machine from '../machine/layout';
import SeatPick from './SeatPick.svelte';
import { SeatTurn } from './seatTurn.svelte.ts';
import { GateGame } from '../../game/archetypes/gateGame.svelte.ts';
import { MachineGame } from '../../game/archetypes/machineGame.svelte.ts';
import type { GateLevel, MachineLevel } from '../../content/types';

/** Desky s točitými kameny: kde kameny stojí a co jejich plochy nesmí zakrýt. */
const BOARDS: { name: string; kind: 'gate' | 'machine'; spots: Spot[]; blocks: Area[] }[] = [];
for (const level of LEVELS) {
  for (let s = 0; s < (partsOf(level).some((p) => p.generate) ? 12 : 1); s++) {
    for (const part of partsOf(instantiate(level, seeded(700 + s)))) {
      const name = `${level.id} ${part.title}`;
      if (part.kind === 'gate') for (const t of part.config.tasks) BOARDS.push({ name, kind: 'gate', spots: gate.seatSpots(t.circuit), blocks: gate.touchAreas(t.circuit) });
      if (part.kind === 'machine') for (const t of part.config.tasks) BOARDS.push({ name, kind: 'machine', spots: machine.seatSpots(t.machine), blocks: machine.touchBoxes(t.machine) });
    }
  }
}
const WITH_SEATS = BOARDS.filter((b) => b.spots.length);

const moved = (s: Spot, a: Area): Area => ({ x0: s.x + a.x0, y0: s.y + a.y0, x1: s.x + a.x1, y1: s.y + a.y1 });
const overlap = (a: Area, b: Area) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 0.01 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 0.01;
/** Měřítka: telefon na šířku 0,6, telefon na výšku a malé okno 0,7 (Brána 0,72), školní počítač, plná velikost. */
const SCALES = { gate: [0.72, 0.78, 0.91, 1], machine: [0.6, 0.65, 0.7, 0.78, 0.85, 1] };

describe('plochy točitých kamenů', () => {
  it('jsou v komnatách, kde je hráč zná', () => {
    const rooms = new Set(WITH_SEATS.map((b) => b.name.split(' ')[0]));
    for (const id of ['III-11', 'III-15', 'IV-3', 'IV-6', 'IV-7', 'IV-14', 'IV-15']) expect(rooms.has(id), id).toBe(true);
  });

  it('nepřekrývají se navzájem ani nezakrývají krystaly a prázdné kameny', () => {
    for (const b of WITH_SEATS) {
      for (const k of SCALES[b.kind]) {
        for (const want of [MOUSE_PX, FINGER_PX]) {
          const areas = hitAreas(b.spots, b.blocks, want, k);
          const real = b.spots.map((s) => moved(s, areas[s.key]));
          real.forEach((a, i) => {
            for (const o of real.slice(i + 1)) expect(overlap(a, o), `${b.name}, měřítko ${k}, ${want} px`).toBe(false);
            for (const o of b.blocks) expect(overlap(a, o), `${b.name}, měřítko ${k}, ${want} px: ovládaný prvek`).toBe(false);
          });
        }
      }
    }
  });

  it('myš má na každé desce počítače aspoň 24 px', () => {
    for (const b of WITH_SEATS) {
      for (const k of SCALES[b.kind].filter((x) => x >= 0.7)) {
        for (const a of Object.values(hitAreas(b.spots, b.blocks, MOUSE_PX, k))) {
          expect(Math.min(a.x1 - a.x0, a.y1 - a.y0) * k, `${b.name}, měřítko ${k}`).toBeGreaterThanOrEqual(24);
        }
      }
    }
  });

  it('prst má 44 px kolem každého kamene, nebo deska řekne, že je těsná, a nabídka je pod ní', () => {
    const tight = new Set<string>();
    for (const b of WITH_SEATS) {
      for (const k of SCALES[b.kind]) {
        const areas = hitAreas(b.spots, b.blocks, FINGER_PX, k);
        if (cramped(areas, k)) tight.add(b.name.split(' ')[0]);
        else for (const a of Object.values(areas)) expect(Math.min(a.x1 - a.x0, a.y1 - a.y0) * k, `${b.name}, měřítko ${k}`).toBeGreaterThanOrEqual(44);
      }
    }
    // Dvojice točitých kamenů u jedné runy nebo sčítačky: Prapečeť, rozdělovač a násobička.
    expect([...tight].sort()).toEqual(['III-11', 'III-15', 'IV-14', 'IV-6', 'IV-7'].sort());
  });

  it('zkrácená plocha dožene místo na druhé straně', () => {
    const spots = [
      { key: 'a', x: 0, y: 0 },
      { key: 'b', x: 0, y: 20 },
    ];
    expect(hitAreas(spots, [], 44, 1)).toEqual({ a: { x0: -22, x1: 22, y0: -34, y1: 10 }, b: { x0: -22, x1: 22, y0: -10, y1: 34 } });
    expect(cramped(hitAreas(spots, [], 46, 1), 1)).toBe(true);
    expect(cramped(hitAreas([spots[0]], [], 46, 1), 1)).toBe(false);
  });
});

describe('volba zdrojů pod deskou', () => {
  const part = (id: string, title: string) => partsOf(LEVELS.find((l) => l.id === id)!).find((p) => p.title === title)!;

  it('nastaví přesně zvolený zdroj, i po vyřešení, a není to tah', () => {
    const nand = new GateGame(part('III-11', 'Prapečeť') as GateLevel, () => {});
    const mul = new MachineGame(part('IV-14', 'Násobicí stroj') as MachineLevel, () => {});
    for (const [g, key, source] of [
      [nand, 'n1:1', 'B'],
      [mul, 'h1:0', 'p11'],
    ] as const) {
      g.chooseWire(key, source);
      expect(g.state.wires[key]).toBe(source);
      g.chooseWire(key, 'nic takového');
      expect(g.state.wires[key]).toBe(source);
      // Dotek na kámen dál točí dokola.
      g.cycleWire(key);
      expect(g.state.wires[key]).not.toBe(source);
      expect(g.moves).toBe(0);
      g.skip();
      while (g.phase === 'quiz') {
        g.answer(g.question!.correct);
        g.continueQuiz();
      }
      expect(g.free).toBe(true);
      g.chooseWire(key, source);
      expect(g.state.wires[key]).toBe(source);
      expect(g.moves).toBe(0);
    }
  });

  it('listuje kameny v pořadí na desce, zleva doprava a shora dolů', () => {
    const m = (part('IV-14', 'Násobicí stroj') as MachineLevel).config.tasks[0].machine;
    expect(machine.seatOrder(m).map((s) => s.key)).toEqual(['h1:0', 'h1:1', 'h2:0', 'h2:1']);
    const chain = (part('IV-3', 'Řetěz sčítaček') as MachineLevel).config.tasks[2].machine;
    expect(machine.seatOrder(chain).map((s) => s.owner)).toEqual(['fa2', 'fa1', 'fa0']);
  });

  it('v nové úloze začíná od prvního kamene, i když se kameny jmenují stejně', () => {
    const [first, second] = (part('IV-6', 'Rozdělovač') as MachineLevel).config.tasks;
    const turn = new SeatTurn();
    expect(turn.in(first)).toBeNull();
    turn.pick(first, 'd3:1');
    expect(turn.in(first)).toBe('d3:1');
    expect(machine.seatOrder(second.machine).map((s) => s.key)).toContain('d3:1');
    expect(turn.in(second)).toBeNull();
  });

  it('řekne, který kámen točí, a zvolený zdroj i ukázku kroku ohlásí čtečce', () => {
    const html = render(SeatPick, {
      props: {
        at: 2,
        total: 8,
        place: 'u kamene 3, dolní vstup',
        options: [
          { source: 'A', text: 'A', words: 'ze vstupu A' },
          { source: '1', text: '', gem: 'on', words: 'ze stálého světla' },
        ],
        current: 'A',
        hint: '1',
        onStep: () => {},
        onPick: () => {},
      },
    }).body;
    expect(html).toMatch(/aria-live="polite"[\s\S]*Točitý kámen 2 z 8[\s\S]*u kamene 3, dolní vstup/);
    expect(html).toContain('aria-label="Předchozí točitý kámen"');
    expect(html).toContain('aria-label="Další točitý kámen"');
    expect(html).toMatch(/aria-pressed="true" aria-label="Světlo teče ze vstupu A"/);
    expect(html).toMatch(/aria-pressed="false" aria-label="Světlo teče ze stálého světla, ukázka kroku"/);
  });
});
