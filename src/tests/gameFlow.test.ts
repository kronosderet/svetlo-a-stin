/**
 * Tok hry a její konec (docs/PLAN-OPRAV.md, D1 a D2; docs/FINALE.md) a glyfy Kodexu:
 * - D1: po velké bráně (15) vede deska na první neotevřenou komnatu základní cesty a nabídne
 *   Další patro s větou, že Hlubší síně patra jsou celé; mapa dá razítko Vstoupit i první
 *   otevřené Hlubší síni zobrazeného patra;
 * - po poslední komnatě hry přijde epilog (hráčova píseň, Echo, souhrn pečetí a zákonů, Shrnutí pater);
 * - glyf záznamu Kodexu je glyf komnaty, která ho přeloží (glyphBase patra + číslo komnaty, jako na mapě).
 * Původně v046tok.test.ts (verze 0.4.6, D1 a D2 v docs/PLAN-OPRAV.md).
 */
import { render } from 'svelte/server';
import { afterEach, describe, expect, it } from 'vitest';
import { progress } from '../game/progress/progress.svelte.ts';
import { ui } from '../game/nav.svelte.ts';
import type { LevelResult } from '../game/archetypes/baseGame.svelte.ts';
import LevelComplete from '../ui/altar/LevelComplete.svelte';
import MapScreen from '../ui/screens/MapScreen.svelte';
import Epilogue from '../ui/song/Epilogue.svelte';
import { EPILOGUE, floorTally, totalTally } from '../content/ending';
import { KODEX } from '../content/kodex';
import {
  ACTS,
  BASIC_PATH,
  GREAT_GATE,
  LEVELS,
  actOf,
  advancedRooms,
  basicRooms,
  endsGame,
  entersByStairs,
  floorName,
  gateOf,
  getLevel,
  isLaterFloor,
  nextAfterSolved,
  nextLevelId,
  roomNumber,
} from '../content/levels';
import { forbiddenIn } from '../content/textRules';

const LAST = ACTS[ACTS.length - 1];
const solved = { seals: { solved: true, skill: false, pure: false } };
/** Postup s hotovými komnatami (pečeť brány u každé). */
const doneSet = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, solved]));
/** Text vykreslené komponenty bez značek. */
const textOf = (html: string) =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const result: LevelResult = { moves: 4, par: 4, hintsUsed: 0, stepHints: 0, quizMistakes: 0, seals: { solved: true, skill: true, pure: true } };
const noop = () => {};

afterEach(() => {
  progress.levels = {};
  progress.kodex = [];
  ui.lastRoom = null;
  ui.mapAct = null;
});

describe('glyfy Kodexu', () => {
  it('glyf záznamu je glyf komnaty, která ho přeloží (glyphBase patra + číslo komnaty)', () => {
    const checked = new Set<string>();
    for (const l of LEVELS.filter((l) => l.kodex)) {
      // Společný záznam (docs/PATRO-V.md, kap. 2.3) má glyf komnaty, ve které je doma: té první.
      if (checked.has(l.kodex!)) continue;
      const entry = KODEX.find((e) => e.id === l.kodex)!;
      expect(entry.glyph, `${entry.id} z ${l.id}`).toBe(actOf(l.id).glyphBase + roomNumber(l.id));
      checked.add(l.kodex!);
    }
    // Každý záznam přeloží nějaká komnata (levels.test.ts), takže prošly všechny.
    expect(checked.size).toBe(KODEX.length);
  });

  it('společný záznam přeloží víc komnat jen tam, kde to chce koncept patra V', () => {
    const rooms = new Map<string, string[]>();
    for (const l of LEVELS) if (l.kodex) rooms.set(l.kodex, [...(rooms.get(l.kodex) ?? []), l.id]);
    const shared = [...rooms].filter(([, ids]) => ids.length > 1);
    expect(shared).toEqual([['glyf', ['I-13', 'V-1']]]);
  });

  it('žádné dva záznamy nemají stejný glyf', () => {
    expect(new Set(KODEX.map((e) => e.glyph)).size).toBe(KODEX.length);
  });

  it('opravené záznamy pater I a II (dřív nesedělo 22 glyfů)', () => {
    const glyph = (id: string) => KODEX.find((e) => e.id === id)!.glyph;
    expect(glyph('svit-stin')).toBe(0b0010);
    expect(glyph('predsin')).toBe(0b0111);
    expect(glyph('predsin-hloub')).toBe(0b1111);
    expect(glyph('preliti')).toBe(0b10001);
    expect(glyph('pocetari')).toBe(0b10111);
    expect(glyph('pocetari-hloub')).toBe(0b11111);
  });
});

describe('D1: cesta po velké bráně', () => {
  it('mimo velkou bránu vede deska jako dřív', () => {
    for (const l of LEVELS.filter((l) => roomNumber(l.id) !== GREAT_GATE)) {
      expect(nextAfterSolved(l.id, () => false), l.id).toBe(nextLevelId(l.id));
    }
  });

  it('po velké bráně na první neotevřenou komnatu základní cesty, napříč patry', () => {
    const floorI = ACTS[0].levels.map((l) => l.id);
    const done = new Set(floorI);
    expect(nextAfterSolved('I-15', (id) => done.has(id))).toBe('II-0');
    // Základní cesta patra II rozehraná: zpátky tam, kde čeká.
    for (const id of ['II-0', 'II-1', 'II-2']) done.add(id);
    expect(nextAfterSolved('I-15', (id) => done.has(id))).toBe('II-3');
    // Celá základní cesta hotová: dál nic.
    const all = new Set([...floorI, ...BASIC_PATH.map((l) => l.id)]);
    expect(nextAfterSolved('I-15', (id) => all.has(id))).toBeNull();
    expect(nextAfterSolved('V-15', (id) => all.has(id))).toBeNull();
    // Po velké bráně patra V čeká Finále.
    all.delete('F-0');
    expect(nextAfterSolved('V-15', (id) => all.has(id))).toBe('F-0');
  });

  it('do nulté komnaty patra se jde po schodech, tlačítko zní Další patro jen do pozdějšího patra', () => {
    expect(entersByStairs('II-0')).toBe(true);
    expect(entersByStairs(`${LAST.numeral}-0`)).toBe(true);
    expect(entersByStairs('I-0')).toBe(false);
    expect(entersByStairs('II-3')).toBe(false);
    // Brána patra vede na schody stejně jako dřív.
    for (const act of ACTS.slice(0, -1)) expect(entersByStairs(nextLevelId(gateOf(act))!)).toBe(true);
    expect(isLaterFloor('I-15', 'II-0')).toBe(true);
    expect(isLaterFloor('I-7', 'II-0')).toBe(true);
    expect(isLaterFloor('I-6', 'I-7')).toBe(false);
    expect(isLaterFloor('II-15', 'I-0')).toBe(false);
  });

  it('deska velké brány: Další patro a věta, že Hlubší síně patra jsou celé', () => {
    const html = render(LevelComplete, {
      props: {
        level: getLevel('I-15')!,
        result,
        lines: ['Hotovo.'],
        kodex: null,
        hasNext: true,
        floorDone: null,
        deepDone: { numeral: 'I', next: { numeral: 'II', title: ACTS[1].title } },
        nextFloor: true,
        onNext: noop,
        onMap: noop,
        onReplay: noop,
      },
    }).body;
    const text = textOf(html);
    expect(text).toContain('Další patro');
    expect(text).not.toContain('Další komnata');
    expect(text).toContain(`Všechny Hlubší síně patra I jsou prozkoumané. Základní cesta pokračuje v patře II: ${ACTS[1].title}.`);
    expect(forbiddenIn(text)).toEqual([]);
  });

  it('obyčejná deska dál nabízí Další komnatu', () => {
    const text = textOf(
      render(LevelComplete, {
        props: { level: getLevel('I-3')!, result, lines: [], kodex: null, hasNext: true, floorDone: null, onNext: noop, onMap: noop, onReplay: noop },
      }).body,
    );
    expect(text).toContain('Další komnata');
    expect(text).not.toContain('Hlubší síně patra');
  });

  /** Uzel mapy (li) s danou komnatou. */
  const node = (html: string, id: string) => html.split('<li').find((s) => s.includes(`>${id}<`)) ?? '';

  it('mapa po bráně patra: razítko Vstoupit dostane první otevřená Hlubší síň zobrazeného patra', () => {
    progress.levels = doneSet(basicRooms(ACTS[0]).map((l) => l.id));
    ui.lastRoom = 'I-7';
    const html = render(MapScreen).body;
    // Základní cesta pokračuje v patře II, na patře I by jinak nebylo razítko nikde.
    expect(node(html, 'I-8')).toContain('Vstoupit');
    expect(node(html, 'I-9')).not.toContain('Vstoupit');
    expect(basicRooms(ACTS[0]).some((l) => node(html, l.id).includes('Vstoupit'))).toBe(false);
  });

  it('mapa: razítko se posune na další Hlubší síň a na patře bez otevřené brány není', () => {
    progress.levels = doneSet([...basicRooms(ACTS[0]).map((l) => l.id), 'I-8', 'II-0', 'II-1']);
    ui.lastRoom = 'I-8';
    let html = render(MapScreen).body;
    expect(node(html, 'I-9')).toContain('Vstoupit');
    expect(node(html, 'I-8')).not.toContain('Vstoupit');
    // Patro II: brána ještě zavřená, razítko jen na základní cestě.
    ui.lastRoom = 'II-1';
    html = render(MapScreen).body;
    expect(node(html, 'II-2')).toContain('Vstoupit');
    expect(advancedRooms(ACTS[1]).some((l) => node(html, l.id).includes('Vstoupit'))).toBe(false);
  });
});

describe('konec hry: epilog', () => {
  it('patří jediné komnatě, bráně posledního patra v ACTS', () => {
    expect(LEVELS.filter((l) => endsGame(l.id)).map((l) => l.id)).toEqual([gateOf(LAST)]);
    expect(nextLevelId(gateOf(LAST))).toBeNull();
  });

  it('souhrn patra: komnaty, pečetě a přeložené zákony', () => {
    const act = ACTS[0];
    const levels = {
      'I-0': { seals: { solved: true, skill: true, pure: true } },
      'I-1': { seals: { solved: true, skill: false, pure: true } },
      'II-0': { seals: { solved: true, skill: true, pure: true } },
    };
    const t = floorTally(act, levels, ['jiskra', 'cteni', 'dvojice']);
    expect(t).toMatchObject({ numeral: 'I', title: act.title, roomsDone: 2, rooms: act.levels.length, seals: 5, sealsMax: act.levels.length * 3, laws: 2 });
    expect(t.lawsMax).toBe(act.levels.filter((l) => l.kodex).length);
    const all = ACTS.map((a) => floorTally(a, levels, ['jiskra', 'cteni', 'dvojice']));
    expect(totalTally(all, ['jiskra', 'cteni', 'dvojice'])).toEqual({ roomsDone: 3, rooms: LEVELS.length, seals: 8, sealsMax: LEVELS.length * 3, laws: 3, lawsMax: KODEX.length });
    // Řeč glyfů překládá I-13 i V-1: v součtu je jednou.
    const glyf = ACTS.map((a) => floorTally(a, {}, ['glyf']));
    expect(glyf.map((f) => f.laws)).toEqual([1, 0, 0, 0, 1, 0]);
    expect(totalTally(glyf, ['glyf']).laws).toBe(1);
  });

  it('epilog: hráčova píseň, Echo, dnešní jména a souhrn po patrech s odkazy na Shrnutí', () => {
    progress.levels = doneSet(BASIC_PATH.map((l) => l.id));
    progress.kodex = ['jiskra', 'svit-stin'];
    const html = render(Epilogue, { props: { song: [0x5f, 0x61], onMap: noop, onBack: noop } }).body;
    const text = textOf(html);
    expect(text).toContain('Tvoje píseň: 5F 61');
    for (const line of [...EPILOGUE.lines, EPILOGUE.closing]) expect(text).toContain(line);
    for (const [old, now] of EPILOGUE.words) expect(text).toMatch(new RegExp(`${old} .{0,40}${now}`));
    for (const act of ACTS) {
      expect(html).toContain(`aria-label="Shrnutí: ${floorName(act)}"`);
      const t = floorTally(act, progress.levels, progress.kodex);
      expect(text).toContain(`${t.roomsDone} / ${t.rooms} komnat · ${t.seals} / ${t.sealsMax} pečetí · ${t.laws} / ${t.lawsMax} zákonů`);
    }
    expect(text).toContain(`Celkem ${BASIC_PATH.length} / ${LEVELS.length * 3} pečetí. Kodex přeložil 2 z ${KODEX.length} zákonů.`);
    expect(text).toContain('Hlubší síně, které ještě mlčí');
    expect(text).toContain('Zpět k výsledku');
    expect(text).toContain('Zpět na mapu');
    expect(text).not.toMatch(/prototyp/i);
    expect(forbiddenIn(text)).toEqual([]);

    // Kdo má i všechny Hlubší síně, tomu epilog nic nepřipomíná.
    progress.levels = doneSet(LEVELS.map((l) => l.id));
    expect(textOf(render(Epilogue, { props: { song: [0x5f, 0x61], onMap: noop, onBack: noop } }).body)).not.toContain('Hlubší síně');
  });
});
