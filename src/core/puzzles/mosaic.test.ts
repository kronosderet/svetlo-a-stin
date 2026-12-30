/**
 * Pravidla Mozaiky (mosaic.ts) a předloh k ní (core/media.ts): co je tah a co chyba, kdy se úloha
 * splní, který záznam je na polici nejvěrnější a že podle nápovědy vyjde ideální počet tahů.
 */
import { describe, expect, it } from 'vitest';
import {
  MAX_RUN,
  act,
  bestShelf,
  currentTask,
  edit,
  errorOf,
  hint,
  hintAction,
  initMosaic,
  octavesOf,
  par,
  rowGlyphs,
  runLengths,
  type ChoiceTask,
  type DrawTask,
  type LevelsTask,
  type MixTask,
  type MosaicConfig,
  type MosaicState,
  type DecodeTask,
  type EstimateTask,
  type PlantTask,
  type RunsTask,
  type WalkTask,
  type ShelfTask,
} from './mosaic';
import { PHOTO, SCENES, channelOf, heardCycles, hexColor, luma, measure, photoError, photoRecord, picture, pictureError, withChannel, type SceneId } from '../media';

const draw: DrawTask = { mode: 'draw', say: '', width: 4, target: [0, 1, 1, 0, 1, 0, 0, 1], colors: 2, from: 'glyphs', given: 1 };
const palette: DrawTask = { mode: 'draw', say: '', width: 4, target: [0, 1, 2, 3], colors: 4, from: 'glyphs' };
const levels: LevelsTask = { mode: 'levels', say: '', levels: 8, target: [3, 7, 0] };
const runs: RunsTask = { mode: 'runs', say: '', cells: [0, 0, 0, 1, 1, 0] };
const mix: MixTask = { mode: 'mix', say: '', value: 0xff8800 };
const shelf: ShelfTask = { mode: 'shelf', say: '', record: { kind: 'picture', scene: 'mesic' }, capacity: 32, sizes: [8, 16, 32], depths: [1, 2, 4] };
const colored: ShelfTask = { mode: 'shelf', say: '', record: { kind: 'color' }, capacity: 400, sizes: [2, 1], depths: [4, 2, 1] };
const choice: ChoiceTask = { mode: 'choice', say: '', options: [{ label: 'a', why: 'ne' }, { label: 'b', why: '' }], correct: 1, because: '' };
const all: MosaicConfig = { tasks: [draw, palette, levels, runs, mix, shelf, colored, choice] };

/** Dohraje zadání jen podle nápovědy. */
function follow(cfg: MosaicConfig): MosaicState {
  let st = initMosaic(cfg);
  for (let k = 0; k < 500 && !st.complete; k++) {
    const h = hint(cfg, st);
    st = act(cfg, st, h ? hintAction(st, h) : { do: 'confirm' }).state;
  }
  return st;
}

describe('Mozaika: tahy a chyby', () => {
  it('podle nápovědy se dohraje bez chyby a přesně na ideál', () => {
    const st = follow(all);
    expect(st).toMatchObject({ complete: true, mistakes: 0, moves: par(all) });
    // Dva body + jedna, dvě a tři barvy + pět potvrzení + volba.
    expect(par(all)).toBe(2 + 6 + 5 + 1);
  });

  it('kreslení: hotové řádky se nemění, dotek posune barvu dokola, splní se samo', () => {
    const cfg = { tasks: [draw] };
    let st = initMosaic(cfg);
    expect(st.cells).toEqual([0, 1, 1, 0, 0, 0, 0, 0]);
    expect(act(cfg, st, { do: 'paint', cell: 1 }).state).toBe(st);
    // První zbytečný dotek se odpustí, druhý ohlásí slip.
    const first = act(cfg, st, { do: 'paint', cell: 5 });
    expect(first.events.map((e) => e.type)).toEqual(['paint']);
    expect(act(cfg, first.state, { do: 'paint', cell: 6 }).events.map((e) => e.type)).toEqual(['paint', 'slip']);
    st = act(cfg, st, { do: 'paint', cell: 4 }).state;
    expect(act(cfg, st, { do: 'paint', cell: 7 }).events.map((e) => e.type)).toEqual(['paint', 'step', 'complete']);

    let p = initMosaic({ tasks: [palette] });
    for (const color of [1, 2, 3, 0]) {
      p = act({ tasks: [palette] }, p, { do: 'paint', cell: 0 }).state;
      expect(p.cells[0]).toBe(color);
    }
  });

  it('nastavování je zdarma, tah i chyba je až potvrzení', () => {
    const cfg = { tasks: [levels] };
    let st = act(cfg, initMosaic(cfg), { do: 'set', index: 0, value: 99 }).state;
    expect(st).toMatchObject({ values: [7, 0, 0], moves: 0 });
    const wrong = act(cfg, st, { do: 'confirm' });
    expect(wrong.events).toEqual([{ type: 'wrong' }]);
    expect(wrong.state).toMatchObject({ values: [7, 0, 0], moves: 1, mistakes: 1, step: 0 });
    for (const [index, value] of levels.target.entries()) st = act(cfg, st, { do: 'set', index, value }).state;
    expect(act(cfg, st, { do: 'confirm' }).state.complete).toBe(true);
  });

  it('volba: špatná možnost se počítá jednou a podruhé už nejde vybrat', () => {
    const cfg = { tasks: [choice] };
    const st = act(cfg, initMosaic(cfg), { do: 'pick', option: 0 }).state;
    expect(st).toMatchObject({ tried: [0], mistakes: 1, moves: 1 });
    expect(act(cfg, st, { do: 'pick', option: 0 }).state).toBe(st);
    expect(act(cfg, st, { do: 'pick', option: 1 }).state.complete).toBe(true);
  });

  it('tah, který k úloze nepatří, nic nezmění; po dokončení také', () => {
    const cfg = { tasks: [mix] };
    const st = initMosaic(cfg);
    for (const a of [{ do: 'paint', cell: 0 }, { do: 'set', index: 0, value: 1 }, { do: 'choose', param: 'size', index: 1 }, { do: 'pick', option: 0 }] as const) {
      expect(act(cfg, st, a).state).toBe(st);
    }
    const done = follow(cfg);
    expect(currentTask(cfg, done)).toBeNull();
    expect(hint(cfg, done)).toBeNull();
    expect(act(cfg, done, { do: 'color', value: 1 }).state).toBe(done);
    // Volná hra desku mění dál, jen bez počítání.
    expect(edit(mix, done, { do: 'color', value: 1 })!.state).toMatchObject({ color: 1, moves: done.moves });
  });
});

describe('Mozaika: zápis a velikost', () => {
  it('glyfy řádku: osm bodů po krystalu jsou dva glyfy, po dvou krystalech čtyři', () => {
    expect(rowGlyphs({ ...draw, width: 8, target: [0, 1, 1, 1, 1, 1, 1, 0] }, 0)).toEqual([7, 14]);
    expect(rowGlyphs({ ...palette, width: 8, target: [0, 1, 2, 2, 2, 2, 1, 0] }, 0)).toEqual([1, 10, 10, 4]);
  });

  it('krátký zápis: délky úseků, jeden glyf unese nejvýš patnáct', () => {
    expect(runLengths(runs.cells)).toEqual([3, 2, 1]);
    const st = initMosaic({ tasks: [runs] });
    expect(st.values).toEqual([1, 1, 1]);
    expect(edit(runs, st, { do: 'set', index: 0, value: 40 })!.state.values[0]).toBe(MAX_RUN);
    expect(edit(runs, st, { do: 'set', index: 0, value: 0 })).toBeNull();
  });

  it('police: velikost v oktávách a nejvěrnější záznam, který se vejde', () => {
    expect(octavesOf(shelf.record, 16, 1)).toBe(32);
    expect(octavesOf({ kind: 'sound', wave: { cycles: 2, amp: 1 } }, 16, 4)).toBe(8);
    const best = bestShelf(shelf);
    const chosen = errorOf(shelf.record, shelf.sizes[best.size], shelf.depths[best.depth]);
    for (const s of shelf.sizes) {
      for (const d of shelf.depths) if (octavesOf(shelf.record, s, d) <= shelf.capacity) expect(errorOf(shelf.record, s, d)).toBeGreaterThanOrEqual(chosen);
    }
  });
});

describe('police s barevným obrazem (V-6, HD-18)', () => {
  const pairs = colored.sizes.flatMap((light) => colored.depths.map((color) => ({ light, color })));

  it('jas má jednu oktávu na blok, barva dvě', () => {
    expect(pairs.map((p) => octavesOf(colored.record, p.light, p.color))).toEqual([64 + 32, 64 + 128, 64 + 512, 256 + 32, 256 + 128, 256 + 512]);
  });

  it('nejvěrnější záznam, který se vejde, je jediný: jas pro každý bod a barva po blocích 2 × 2, ať oko váží jas jakkoli', () => {
    for (const capacity of [384, 400, 575]) {
      const task = { ...colored, capacity };
      expect(bestShelf(task)).toEqual({ size: 1, depth: 1 });
      for (const weight of [0.5, 1, 2, 6, 20]) {
        const fits = pairs.filter((p) => octavesOf(colored.record, p.light, p.color) <= capacity).map((p) => ({ ...p, error: photoError(p.light, p.color, weight) }));
        fits.sort((a, b) => a.error - b.error);
        expect([fits[0].light, fits[0].color], `police ${capacity}, váha ${weight}`).toEqual([1, 2]);
        expect(fits[1].error / fits[0].error, `police ${capacity}, váha ${weight}`).toBeGreaterThan(1.3);
      }
    }
  });

  it('oko pozná jas dřív: hrubý jas je horší než hrubá barva, i když ušetří méně', () => {
    expect(octavesOf(colored.record, 2, 1)).toBeGreaterThan(octavesOf(colored.record, 1, 2));
    // Velký odstup hlídá předlohu: s ostrými rozdíly barev přes hrany by „oko to sotva pozná“ neplatilo.
    expect(errorOf(colored.record, 2, 1)).toBeGreaterThan(9 * errorOf(colored.record, 1, 2));
  });

  it('začíná nejhrubším záznamem: hrany jsou rozpadlé a ke správné volbě vedou dva tahy', () => {
    const st = initMosaic({ tasks: [colored] });
    expect([colored.sizes[st.size], colored.depths[st.depth]]).toEqual([2, 4]);
    const best = bestShelf(colored);
    expect(best.size).not.toBe(st.size);
    expect(best.depth).not.toBe(st.depth);
  });

  it('bez zahození je záznam předloha sama a na polici se nevejde', () => {
    expect(photoRecord(1, 1)).toEqual(PHOTO);
    expect(photoError(1, 1)).toBe(0);
    expect(octavesOf(colored.record, 1, 1)).toBeGreaterThan(colored.capacity);
  });
});

describe('předlohy (media.ts)', () => {
  it('jemnější záznam obrazu není nikdy horší než hrubší se stejným počtem odstínů', () => {
    for (const id of Object.keys(SCENES) as SceneId[]) {
      expect(picture(id, 8, 1), id).toHaveLength(64);
      expect(pictureError(id, 32, 4), id).toBeLessThan(pictureError(id, 8, 4));
    }
  });

  it('řídké měření slyší hlubší tón, husté ten správný', () => {
    expect(heardCycles(6, 8)).toBe(2);
    expect(heardCycles(6, 32)).toBe(6);
    expect(measure({ cycles: 1, amp: 1 }, 4, 8).every((v) => v >= 0 && v <= 7)).toBe(true);
  });

  it('barva po kanálech a zápis #RRGGBB', () => {
    expect([0, 1, 2].map((k) => channelOf(0xff8800, k))).toEqual([255, 136, 0]);
    expect(withChannel(0xff8800, 2, 0x44)).toBe(0xff8844);
    expect(hexColor(0x00ff)).toBe('#0000FF');
  });

  it('společná barva bloku nechá jas bodů skoro beze změny, poloviční mřížka ne', () => {
    const off = (cells: number[]) => cells.reduce((s, c, k) => s + Math.abs(luma(c) - luma(PHOTO[k])), 0) / cells.length;
    for (const color of [2, 4]) expect(off(photoRecord(1, color))).toBeLessThan(off(photoRecord(2, 2)) / 20);
    // Blok 2 × 2 má v polovičním rozlišení jedinou barvu.
    const half = photoRecord(2, 2);
    expect(new Set([0, 1, 16, 17].map((k) => half[k])).size).toBe(1);
  });
});

describe('Mozaika: cesta, strom a odhad', () => {
  const walk: WalkTask = { mode: 'walk', say: '', start: 0x20, shelves: [{ at: 0x10, char: 'O', next: 0x30 }, { at: 0x20, char: 'K', next: 0x10 }, { at: 0x30, char: 'S' }, { at: 0x40, char: 'X', next: 0x20 }] };
  const decode: DecodeTask = { mode: 'decode', say: '', codes: [{ char: 'A', code: '0' }, { char: 'K', code: '10' }, { char: 'T', code: '11' }], text: 'TAK' };
  const plant: PlantTask = { mode: 'plant', say: '', codes: ['0', '10', '11'], letters: [{ char: 'E', count: 5 }, { char: 'M', count: 2 }, { char: 'X', count: 1 }], order: [2, 1, 0] };
  const estimate: EstimateTask = { mode: 'estimate', say: '', bases: [{ label: 'a', why: '' }, { label: 'b', why: 'ne' }], base: 0, values: ['1', '10', '100'], value: 2, sum: '' };

  it('podle nápovědy se dohraje na ideál', () => {
    for (const task of [walk, decode, plant, estimate]) {
      const cfg = { tasks: [task] };
      expect(follow(cfg), task.mode).toMatchObject({ complete: true, mistakes: 0, moves: par(cfg) });
    }
    expect([walk, decode, plant, estimate].map((t) => par({ tasks: [t] }))).toEqual([2, 3, 1, 1]);
  });

  it('cesta: počítá se jen police, na kterou odkaz míří; volná hra začne kdekoli', () => {
    const cfg = { tasks: [walk] };
    const st = initMosaic(cfg);
    const miss = act(cfg, st, { do: 'go', shelf: 2 });
    expect(miss.state).toMatchObject({ trail: [0x20], tried: [2], mistakes: 1 });
    // Dotek police, na které hráč stojí, není tah.
    expect(act(cfg, st, { do: 'go', shelf: 1 }).state).toBe(st);
    expect(act(cfg, miss.state, { do: 'go', shelf: 0 }).state).toMatchObject({ trail: [0x20, 0x10], tried: [] });
    const free = edit(walk, st, { do: 'go', shelf: 3 })!.state;
    expect(free.trail).toEqual([0x40]);
    expect(edit(walk, free, { do: 'go', shelf: 1 })!.state.trail).toEqual([0x40, 0x20]);
  });

  it('strom: špatné písmeno je chyba, posun písmene je zdarma a kořenové místo nejde posunout', () => {
    const cfg = { tasks: [decode] };
    expect(act(cfg, initMosaic(cfg), { do: 'leaf', leaf: 0 }).state).toMatchObject({ trail: [], tried: [0], mistakes: 1 });
    const planting = { tasks: [plant] };
    const st = initMosaic(planting);
    expect(act(planting, st, { do: 'leaf', leaf: 0 }).events).toEqual([]);
    expect(act(planting, st, { do: 'leaf', leaf: 2 }).state).toMatchObject({ trail: [2, 0, 1], moves: 0 });
  });

  it('odhad jde potvrdit, až když je vybraný základ i výsledek', () => {
    const cfg = { tasks: [estimate] };
    let st = act(cfg, initMosaic(cfg), { do: 'choose', param: 'size', index: 1 }).state;
    expect(act(cfg, st, { do: 'confirm' }).events).toEqual([]);
    st = act(cfg, st, { do: 'choose', param: 'depth', index: 2 }).state;
    expect(act(cfg, st, { do: 'confirm' }).events).toEqual([{ type: 'wrong' }]);
  });
});
