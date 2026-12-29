/**
 * Pravidla Léčitele (healer.ts): skupiny s hlídači, kdo se po prasklině ozve, co je tah a co chyba.
 * Hlavní vlastnost: každý převrácený krystal má jinou sadu ozvaných skupin, takže jde vždycky najít.
 */
import { describe, expect, it } from 'vitest';
import { CELLS, GROUPS, act, damaged, edit, hint, initHealer, isGuard, par, ringing, withGuards, type HealerConfig, type HealerLayout } from './healer';
import { guardCircles, guardLetter, findCrack, sortOctaves } from '../../content/generators5';
import { cellWords, messageGlyph, pickWrong } from '../../game/words/healerWords';

const range = (n: number) => Array.from({ length: n }, (_, k) => k);
const flip = (cells: number[], at: number) => cells.map((c, k) => (k === at ? 1 - c : c));

describe('hlídači', () => {
  it('doplněná deska se neozve a jediná prasklina se ozve vždycky, v kříži a kruzích pokaždé jinak', () => {
    for (const layout of ['row', 'cross', 'circles'] as HealerLayout[]) {
      for (const seed of range(16)) {
        const good = withGuards(layout, range(CELLS[layout]).map((k) => ((seed * 7 + k * 5) >> (k % 4)) & 1));
        expect(ringing(layout, good)).toEqual([]);
        const rings = range(CELLS[layout]).map((k) => ringing(layout, flip(good, k)).join());
        expect(rings.every((r) => r !== '')).toBe(true);
        if (layout !== 'row') expect(new Set(rings).size).toBe(CELLS[layout]);
      }
    }
  });

  it('kruhy: čísla ozvaných kruhů dají v součtu místo praskliny', () => {
    const good = withGuards('circles', [0, 0, 1, 0, 0, 1, 1]);
    for (const k of range(7)) expect(ringing('circles', flip(good, k)).reduce((s, g) => s + 2 ** g, 0)).toBe(k + 1);
    expect(range(7).filter((k) => isGuard('circles', k))).toEqual([0, 1, 3]);
    expect(GROUPS.cross).toHaveLength(8);
  });

  it('dvě praskliny v jedné oktávě hlídač neodhalí', () => {
    const good = guardLetter('C').good;
    expect(damaged(good)).toBe(false);
    expect(damaged(flip(good, 3))).toBe(true);
    expect(damaged(flip(flip(good, 3), 6))).toBe(false);
  });

  it('zpráva v kruzích je glyf z míst 7, 6, 5 a 3', () => {
    for (const g of range(16)) expect(messageGlyph(guardCircles(g).good)).toBe(g);
  });
});

describe('Léčitel: tahy a chyby', () => {
  const cfg: HealerConfig = { tasks: [guardLetter('C'), sortOctaves('KODY', [null, 3, null, 6]), findCrack('cross', range(16).map((k) => k % 2), 5)] };

  it('hlídače a značky nastavuje zdarma, tah je potvrzení; hledání je tah pokaždé', () => {
    let st = initHealer(cfg);
    expect(st.cells[0]).toBe(0);
    // Krystaly znaku nejdou změnit.
    expect(act(cfg, st, { do: 'touch', at: 3 }).state).toBe(st);
    const wrong = act(cfg, st, { do: 'confirm' });
    expect(wrong.events).toEqual([{ type: 'wrong' }]);
    expect(wrong.state).toMatchObject({ moves: 1, mistakes: 1, rang: [0] });
    st = act(cfg, wrong.state, { do: 'touch', at: 0 }).state;
    expect(st).toMatchObject({ moves: 1, rang: [] });
    st = act(cfg, st, { do: 'confirm' }).state;
    expect(st).toMatchObject({ step: 1, moves: 2, marks: [0, 0, 0, 0] });
    for (const at of [1, 3]) st = act(cfg, st, { do: 'touch', at }).state;
    expect(hint(cfg, st)).toBeNull();
    st = act(cfg, st, { do: 'confirm' }).state;
    const miss = act(cfg, st, { do: 'touch', at: 6 });
    expect(miss.state).toMatchObject({ tried: [6], mistakes: 2, step: 2 });
    expect(act(cfg, miss.state, { do: 'touch', at: 6 }).state).toBe(miss.state);
    expect(act(cfg, miss.state, { do: 'touch', at: 5 }).state).toMatchObject({ complete: true, cells: withGuards('cross', range(16).map((k) => k % 2)) });
    expect(par(cfg)).toBe(3);
  });

  it('volná hra převrátí kterýkoli krystal a nic nepočítá', () => {
    const task = guardCircles(9);
    const st = initHealer({ tasks: [task] });
    const free = edit(task, { ...st, complete: true }, 6)!;
    expect(free.event).toEqual({ type: 'flip', cell: 6, on: free.state.cells[6] === 1 });
    expect(free.state.moves).toBe(0);
    expect(edit(task, st, 7)).toBeNull();
  });
});

describe('Léčitel slovy', () => {
  it('jména krystalů a proč zkoušený krystal poškozený není', () => {
    expect(cellWords('row', 0)).toBe('hlídač');
    expect(cellWords('cross', 6)).toBe('krystal ve 2. řádku a 3. sloupci');
    expect(cellWords('cross', 17)).toBe('hlídač 2. řádku');
    expect(cellWords('cross', 22)).toBe('hlídač 3. sloupce');
    expect(cellWords('circles', 4)).toBe('krystal na místě 5');
    const task = findCrack('circles', [0, 0, 1, 0, 1, 0, 1], 4);
    const st = initHealer({ tasks: [task] });
    expect(pickWrong(task, st, 6)).toBe('Krystal na místě 7 to není. Leží v kruhu 2 a tam je počet sudý.');
    expect(pickWrong(task, st, 0)).toBe('Hlídač na místě 1 to není. Lichý počet je i v kruhu 4, a tam neleží.');
  });
});
