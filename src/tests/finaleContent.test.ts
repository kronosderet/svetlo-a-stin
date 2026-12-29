/**
 * Finále, Srdce Observatoře, komnaty F-0 až F-3 (docs/FINALE.md): krátké patro s vlastní bránou, zadání
 * podle návrhu, co kniha rozkazů prozradí a kdy, věty po chybě, které hra podle ukázky kroku neodehraje,
 * a zpěv písně v čase. Řešitelnost a losování hlídá content/levels.test.ts, jádro core/puzzles/song.test.ts,
 * pravidla textů texts.test.ts a tok hry s epilogem gameFlow.test.ts.
 */
import { render } from 'svelte/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ACT_F } from '../content/act6';
import { KODEX } from '../content/kodex';
import { ACTS, LEVELS, basicRooms, floorName, gateOf, getLevel, instantiate } from '../content/levels';
import { forbiddenIn } from '../content/textRules';
import { worksheetSources } from '../content/teacher';
import type { SongLevel } from '../content/types';
import { seeded } from '../core/random';
import { heard, hint, initSong, orderSolution, run, solvedBoard, type SongState, type SongTask } from '../core/puzzles/song';
import type { GameEvent } from '../game/archetypes/baseGame.svelte.ts';
import { SongGame } from '../game/archetypes/songGame.svelte.ts';
import { LAYOUT } from '../game/progress/migrate';
import { unlockedIn } from '../game/progress/unlock';
import { settings } from '../game/settings.svelte.ts';
import { commandName, songSize, songWrong } from '../game/words/songWords';
import { puzzleKey } from '../ui/screens/level/keys';
import MapScreen from '../ui/screens/MapScreen.svelte';
import Song from '../ui/song/Song.svelte';
import { progress } from '../game/progress/progress.svelte.ts';
import { ui } from '../game/nav.svelte.ts';

const level = (id: string) => getLevel(id) as SongLevel;
const tasks = (id: string) => level(id).config.tasks;
const text = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
/** Texty desky i s popisky pro čtečku. */
const board = (g: SongGame) => {
  const html = render(Song, { props: { game: g, pulse: 0 } }).body;
  return `${text(html)} ${[...html.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]).join(' ')}`;
};
/** Hra postavená rovnou na k-tou úlohu komnaty. */
const at = (id: string, k: number, emit: (e: GameEvent) => void = () => {}) => {
  const l = level(id);
  return new SongGame({ ...l, config: { ...l.config, tasks: l.config.tasks.slice(k) } }, emit);
};

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  progress.levels = {};
  ui.lastRoom = null;
  ui.mapAct = null;
});

describe('krátké patro', () => {
  it('čtyři komnaty se srdcem v glyfu, brána F-3, Hlubší síně nemá', () => {
    expect(ACT_F.levels.map((l) => l.id)).toEqual(['F-0', 'F-1', 'F-2', 'F-3']);
    expect(gateOf(ACT_F)).toBe('F-3');
    expect(ACTS.at(-1)).toBe(ACT_F);
    expect(ACT_F.glyphBase).toBe(80);
    expect(floorName(ACT_F)).toBe('Finále');
    expect(['rozkaz', 'pisen', 'srdce'].map((id) => KODEX.find((e) => e.id === id)!.glyph)).toEqual([81, 82, 83]);
    expect(worksheetSources(ACT_F, 'basic')).toEqual(['F-1', 'F-2', 'F-3']);
    // Starší verze soubor s komnatami F odmítne, místo aby je zahodila.
    expect(LAYOUT).toBe(7);
  });

  it('otevře se po bráně V-7 bez Hlubších síní a dál jde po jedné', () => {
    const basic = ACTS.slice(0, -1).flatMap((a) => basicRooms(a).map((l) => l.id));
    const done = new Set(basic.filter((id) => id !== 'V-7'));
    expect(unlockedIn('F-0', (id) => done.has(id))).toBe(false);
    done.add('V-7');
    expect(unlockedIn('F-0', (id) => done.has(id))).toBe(true);
    expect(unlockedIn('F-1', (id) => done.has(id))).toBe(false);
    for (const id of ['F-0', 'F-1', 'F-2']) done.add(id);
    expect(unlockedIn('F-3', (id) => done.has(id))).toBe(true);
  });

  it('mapa Finále nemá Hlubší síně ani schody dál', () => {
    progress.levels = Object.fromEntries(LEVELS.filter((l) => !l.id.startsWith('F')).map((l) => [l.id, { seals: { solved: true, skill: false, pure: false } }]));
    ui.mapAct = ACTS.length - 1;
    const html = text(render(MapScreen).body);
    expect(html).toContain('Finále · Program');
    expect(html).toContain('Zpěv Srdce');
    expect(html).not.toContain('Hlubší síně');
    expect(html).not.toMatch(/schody/i);
  });
});

describe('zadání podle návrhu', () => {
  it('F-0: tentýž řádek z nuly, pak z trojky, nakonec past na pořadí', () => {
    expect(tasks('F-0').map((t) => t.mode === 'beat' && [t.lines, t.start, t.goal])).toEqual([
      [[0x23], 0, 3],
      [[0x23], 3, 9],
      [[0x23, 0x31], 4, 14],
    ]);
    expect(level('F-0').quiz).toBeUndefined();
  });

  it('F-1: každý stroj jednou, Přičti první, a zápis tří ze čtyř cest', () => {
    for (let s = 0; s < 40; s++) {
      const l = s ? (instantiate(level('F-1'), seeded(s)) as SongLevel) : level('F-1');
      const tips = l.config.tasks.slice(0, 4).map((t) => (t.mode === 'tip' ? t.code >> 4 : 0));
      expect(tips[0]).toBe(2);
      expect([...tips].sort()).toEqual([2, 3, 4, 5]);
      expect(l.config.tasks[4]).toMatchObject({ mode: 'write', need: 3 });
    }
  });

  it('F-2: tytéž tři karty dvakrát, výběr, falešný tón a zkrácení', () => {
    expect(tasks('F-2').map((t) => t.mode)).toEqual(['order', 'order', 'order', 'fix', 'short']);
    const [one, two, pick] = tasks('F-2');
    if (one.mode !== 'order' || two.mode !== 'order' || pick.mode !== 'order') throw new Error('F-2');
    expect([one.goal, two.goal]).toEqual([7, 8]);
    expect(two.cards).toEqual(one.cards);
    expect(heard(run(orderSolution(pick).map((k) => pick.cards[k])).beats)).toEqual([3, 12, 15, 7]);
  });

  it('F-3: poslední píseň Lumenitů končí na prázdné polici a hráč ji nejdřív vrátí, pak napíše vlastní', () => {
    const [why, back, own] = tasks('F-3');
    if (why.mode !== 'why' || back.mode !== 'return' || own.mode !== 'own') throw new Error('F-3');
    expect(why.lines).toEqual(back.lines);
    expect(why.lines.at(-1)).toBe(0);
    expect(own.best).toEqual([0x5f, 0x61]);
  });
});

describe('co hra prozradí a kdy', () => {
  it('rozkaz Ticho a Znovu hráč uvidí až ve F-3, když zjistí, proč Srdce utichlo', () => {
    for (const [id, k] of [['F-1', 0], ['F-1', 4], ['F-2', 0], ['F-2', 3], ['F-2', 4], ['F-3', 0]] as const) {
      const g = at(id, k);
      expect(board(g), `${id}/${k}`).not.toMatch(/Ticho|Znovu/);
    }
    expect(board(at('F-3', 1))).toMatch(/Ticho.*Znovu/);
    expect(commandName(0, ['add'])).toBe('samý stín');
    expect(commandName(0x61, ['add'])).toBe('v knize není');
  });

  it('F-0 ještě neukazuje, že řádek je oktáva', () => {
    const html = board(at('F-0', 0));
    expect(html).toContain('Přičti 3');
    expect(html).not.toContain('23');
  });

  it('F-3: možnosti se ukážou, až píseň dozní', () => {
    const g = at('F-3', 0);
    expect(board(g)).not.toContain('V Srdci praskl krystal.');
    g.sing();
    vi.advanceTimersByTime(500);
    expect(g.playback).not.toBeNull();
    expect(board(g)).not.toContain('V Srdci praskl krystal.');
    vi.advanceTimersByTime(4000);
    expect(g.playback).toBeNull();
    expect(board(g)).toContain('V Srdci praskl krystal.');
    expect(g.moves).toBe(0);
  });
});

describe('věty po chybě', () => {
  const state = (task: SongTask, patch: Partial<SongState>): SongState => ({ ...initSong({ tasks: [task] }), ...patch });
  const own = tasks('F-3')[2];
  const back = tasks('F-3')[1];
  const wrong: [string, SongTask, Partial<SongState>, RegExp][] = [
    ['zkrácení, které vyjde jen od nuly', tasks('F-2')[4], { lines: [0x1c] }, /Když Srdce začne na 1, dlouhá píseň skončí na 13, tvůj řádek na 12\./],
    ['zkrácení neznámým rozkazem', tasks('F-2')[4], { lines: [0x90] }, /Levý glyf 9 v knize rozkazů nestojí/],
    ['zápis rozkazem, který vede jinam', tasks('F-1')[4], { lines: [0x26] }, /Přičti 6: 5 \+ 6 = 11\. Srdce má ale držet 10\./],
    ['zápis s přetečením', tasks('F-1')[4], { lines: [0x2f] }, /5 \+ 15 = 20, do čtyř krystalů se z toho vejde jen 4/],
    ['oprava na neznámý rozkaz', tasks('F-2')[3], { lines: [0x12, 0x31, 0xa3, 0x31] }, /Na řádku 3 je A3 a levý glyf A v knize nestojí/],
    ['návrat na druhý řádek', back, { lines: [0x11, 0x31, 0x31, 0x31, 0x62] }, /Od řádku 2 Srdce nezačíná znovu, pokračuje od 8/],
    ['návrat na sebe', back, { lines: [0x11, 0x31, 0x31, 0x31, 0x65] }, /Řádek 5 se vrací na řádek 5/],
    ['návrat na řádek, který není', back, { lines: [0x11, 0x31, 0x31, 0x31, 0x69] }, /Řádek 9 píseň nemá/],
    ['místo návratu další rozkaz', back, { lines: [0x11, 0x31, 0x31, 0x31, 0x11] }, /Za posledním řádkem je prázdná police/],
    ['vlastní píseň skončí', own, { lines: [0x1f, 0x10] }, /Zní 15, 0 a pak je Ticho/],
    ['vlastní píseň se točí na místě', own, { lines: [0x61] }, /točí na místě a nic nezní/],
    ['vlastní píseň se vrací, ale nestřídá', own, { lines: [0x23, 0x61] }, /Zní 3, 6, 9, .* a tak dál\. Střídat se má samé světlo a samý stín, tedy 15 a 0/],
    ['vlastní píseň s neznámým rozkazem', own, { lines: [0x5f, 0x71] }, /Na řádku 2 je 71 a levý glyf 7/],
  ];
  for (const [name, task, patch, re] of wrong) {
    it(name, () => {
      const said = songWrong(task, state(task, patch));
      expect(said).toMatch(re);
      expect(said).not.toMatch(/undefined|NaN|null/);
      expect(forbiddenIn(said)).toEqual([]);
    });
  }

  it('volná hra řekne, jak dlouhá vlastní píseň je a jestli skončí', () => {
    expect(songSize([0x5f, 0x61])).toBe('2 oktávy, nikdy neskončí a střídá světlo a stín');
    expect(songSize([0x23, 0x61])).toBe('2 oktávy, nikdy neskončí');
    expect(songSize([0x11, 0x31, 0x31, 0x31, 0])).toBe('5 oktáv, utichne po 4 úderech');
    expect(songSize([0x11])).toBe('1 oktáva, utichne po 1 úderu');
  });
});

describe('zpěv v čase', () => {
  const beats = (events: GameEvent[]) => events.flatMap((e) => (e.kind === 'song' && e.event.type === 'beat' && e.event.rings ? [e.event.heart] : []));

  it('tóny znějí jeden po druhém a teprve potom přijde výsledek', () => {
    const events: GameEvent[] = [];
    const g = at('F-3', 1, (e) => events.push(e));
    g.toggle(6);
    g.toggle(5);
    g.toggle(0);
    g.sing();
    // Během zpěvu deska nic nepřijímá.
    g.toggle(0);
    g.sing();
    expect(g.canUndo).toBe(false);
    vi.advanceTimersByTime(500);
    expect(beats(events)).toEqual([1, 2]);
    expect(events.some((e) => e.kind === 'song' && e.event.type === 'step')).toBe(false);
    vi.advanceTimersByTime(4000);
    expect(beats(events)).toEqual([1, 2, 4, 8, 1, 2, 4, 8, 1]);
    expect(events.some((e) => e.kind === 'song' && e.event.type === 'step')).toBe(true);
    expect(g.moves).toBe(1);
  });

  it('odchod z komnaty píseň utne a nic už nezazní', () => {
    const events: GameEvent[] = [];
    const g = at('F-3', 0, (e) => events.push(e));
    g.sing();
    vi.advanceTimersByTime(700);
    const n = events.length;
    g.stop();
    vi.advanceTimersByTime(5000);
    expect(events).toHaveLength(n);
    expect(g.holding).toBe(false);
  });

  it('Zpět vrátí krystal i kartu, údery a zpěv se počítají dál', () => {
    const g = at('F-0', 2);
    g.beat(1);
    expect([g.state.heart, g.moves]).toEqual([8, 1]);
    g.undo();
    expect([g.state.heart, g.moves]).toEqual([4, 1]);
    const f2 = at('F-2', 0);
    f2.placeCard(0);
    f2.undo();
    expect(f2.state.picks).toEqual([]);
  });

  it('klávesnice: číslo na kotouči a Enter udeří', () => {
    const g = at('F-1', 0);
    const key = (k: string) => puzzleKey(g, { key: k, ctrlKey: false, metaKey: false, altKey: false, target: null } as unknown as KeyboardEvent);
    expect(key('1') && key('1')).toBe(true);
    expect(g.state.tip).toBe(11);
    vi.stubGlobal('HTMLButtonElement', class {});
    expect(key('Enter')).toBe(true);
    vi.unstubAllGlobals();
    expect(g.state.step).toBe(1);
  });

  it('volná hra: vlastní píseň smí růst a dá se zazpívat, výsledek komnaty se nemění', () => {
    const g = at('F-3', 2);
    const h = () => hint(g.level.config, g.state);
    for (let k = 0; k < 40 && g.phase === 'play'; k++) {
      const next = h();
      if (next) g.follow(next);
      else g.sing();
      vi.advanceTimersByTime(4000);
    }
    while (g.phase === 'quiz') {
      g.answer(g.question!.correct);
      g.continueQuiz();
    }
    vi.advanceTimersByTime(2000);
    expect(g.free).toBe(true);
    const moves = g.moves;
    for (let k = 0; k < 9; k++) g.addLine();
    expect(g.state.lines).toHaveLength(8);
    g.sing();
    vi.advanceTimersByTime(4000);
    expect(g.state.shown).toBeGreaterThan(0);
    expect(g.moves).toBe(moves);
    expect(board(g)).toContain('8 oktáv');
  });

  it('listování ve volné hře ukáže každou úlohu vyřešenou', () => {
    for (const id of ['F-0', 'F-1', 'F-2', 'F-3']) {
      const g = at(id, 0);
      g.skip();
      for (let k = 0; k < g.freeCount; k++) {
        g.freeShow(k);
        const task = g.view.task;
        expect(g.view.board, `${id}/${k}`).toMatchObject(solvedBoard(task));
        expect(board(g).length).toBeGreaterThan(50);
      }
    }
  });

  it('omezený pohyb píseň jen zrychlí', () => {
    settings.reducedMotion = true;
    const g = at('F-3', 0);
    g.sing();
    vi.advanceTimersByTime(700);
    expect(g.playback).toBeNull();
    settings.reducedMotion = false;
  });
});
