/**
 * Tok hry a konec prototypu (docs/PLAN-OPRAV.md, D1 a D2) a glyfy Kodexu:
 * - D1: po velké bráně (15) vede deska na první neotevřenou komnatu základní cesty a nabídne
 *   Další patro s větou, že Hlubší síně patra jsou celé; mapa dá razítko Vstoupit i první
 *   otevřené Hlubší síni zobrazeného patra;
 * - D2: po bráně a velké bráně posledního patra v ACTS přijde závěrečná karta (Echo, souhrn
 *   pečetí a zákonů, Shrnutí patra, další patro spí, místo pro zkoušku zasvěcení);
 * - glyf záznamu Kodexu je glyf komnaty, která ho přeloží (glyphBase patra + číslo komnaty, jako na mapě).
 * Původně v046tok.test.ts (verze 0.4.6, D1 a D2 v docs/PLAN-OPRAV.md).
 */
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it } from 'vitest';
import { progress } from '../game/progress/progress.svelte.ts';
import { ui } from '../game/nav.svelte.ts';
import type { LevelResult } from '../game/archetypes/baseGame.svelte.ts';
import EndCard from '../ui/altar/EndCard.svelte';
import LevelComplete from '../ui/altar/LevelComplete.svelte';
import MapScreen from '../ui/screens/MapScreen.svelte';
import { deepLine, endEcho, floorTally, sleepLine, totalTally } from '../content/ending';
import { KODEX } from '../content/kodex';
import {
  ACTS,
  BASIC_PATH,
  GREAT_GATE,
  LEVELS,
  actOf,
  advancedRooms,
  basicRooms,
  endsPrototype,
  entersByStairs,
  gateOf,
  getLevel,
  hasBasicPath,
  hasDeepHalls,
  isLaterFloor,
  nextAfterSolved,
  nextLevelId,
  roomNumber,
} from '../content/levels';
import { forbiddenIn } from '../content/textRules';
import type { ActDef } from '../content/types';

const LAST = ACTS[ACTS.length - 1];
/** Má poslední patro velkou bránu? Rozestavěné patro ji mít nemusí. */
const LAST_DEEP = hasBasicPath(LAST) && hasDeepHalls(LAST);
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
    expect(nextAfterSolved(`${LAST.numeral}-15`, (id) => all.has(id))).toBeNull();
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

describe('D2: závěrečná karta prototypu', () => {
  it('karta patří bráně a velké bráně posledního patra v ACTS, ne natvrdo patru IV', () => {
    for (const act of ACTS) {
      const last = act === LAST;
      expect(endsPrototype(gateOf(act)), act.numeral).toBe(last);
      // Rozestavěné patro velkou bránu ještě nemá.
      expect(endsPrototype(`${act.numeral}-${GREAT_GATE}`), act.numeral).toBe(last && hasDeepHalls(act));
      for (const l of act.levels.filter((l) => roomNumber(l.id) !== 7 && roomNumber(l.id) !== GREAT_GATE)) {
        expect(endsPrototype(l.id), l.id).toBe(false);
      }
    }
  });

  it('texty karty: Echo po bráně jinak než po velké bráně, Srdce, další patro spí', () => {
    const gate = endEcho(gateOf(LAST));
    const great = endEcho(`${LAST.numeral}-${GREAT_GATE}`);
    expect(gate.lines).not.toEqual(great.lines);
    expect(gate.title).not.toBe(great.title);
    expect(gate.lines.join(' ')).toContain('Srdce');
    expect(great.lines.join(' ')).toContain('Srdce');
    expect(sleepLine(LAST)).toBe('Finále, Srdce Observatoře, zatím spí. Tady prototyp končí.');
    expect(sleepLine({ ...LAST, nextAct: { numeral: 'VI', title: 'Věž', theme: '' } })).toBe('Patro VI, Věž, zatím spí. Tady prototyp končí.');
    const bare: ActDef = { ...LAST, nextAct: undefined };
    expect(sleepLine(bare)).toBe('Tady prototyp končí.');
    expect(deepLine(LAST)).toContain(`patra ${LAST.numeral}`);
    for (const t of [gate.title, great.title, ...gate.lines, ...great.lines, sleepLine(LAST), deepLine(LAST)]) {
      expect(forbiddenIn(t), t).toEqual([]);
    }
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
    expect(totalTally(all, ['jiskra', 'cteni', 'dvojice'])).toEqual({ seals: 8, sealsMax: LEVELS.length * 3, laws: 3, lawsMax: KODEX.length });
    // Řeč glyfů překládá I-13 i V-1: v součtu je jednou.
    const glyf = ACTS.map((a) => floorTally(a, {}, ['glyf']));
    expect(glyf.map((f) => f.laws)).toEqual([1, 0, 0, 0, 1]);
    expect(totalTally(glyf, ['glyf']).laws).toBe(1);
  });

  it('deska brány posledního patra vede tlačítkem Dál na kartu a neříká dvakrát, že prototyp končí', () => {
    const text = textOf(
      render(LevelComplete, {
        props: {
          level: getLevel(gateOf(LAST))!,
          result,
          lines: [],
          kodex: null,
          hasNext: false,
          floorDone: { numeral: LAST.numeral, next: LAST.nextAct?.title ?? null },
          onDeep: noop,
          onEnd: noop,
          onNext: noop,
          onMap: noop,
          onReplay: noop,
          onBack: noop,
        },
      }).body,
    );
    expect(text).toContain('Dál');
    expect(text).not.toContain('Do Hlubších síní');
    expect(text).not.toContain('Zpět na mapu');
    expect(text).toContain(`Brána patra ${LAST.numeral} je otevřená${hasDeepHalls(LAST) ? ' a s ní i Hlubší síně tohoto patra' : ''}.`);
    expect(text.includes('Hlubší síně')).toBe(hasDeepHalls(LAST));
    expect(text).not.toContain('prototyp zatím nevede');
  });

  it('karta po bráně: Echo, souhrn po patrech s odkazy na Shrnutí patra, cesta do Hlubších síní', () => {
    progress.levels = doneSet(BASIC_PATH.map((l) => l.id));
    progress.kodex = ['jiskra', 'svit-stin'];
    const html = render(EndCard, { props: { level: getLevel(gateOf(LAST))!, onDeep: noop, onMap: noop, onBack: noop } }).body;
    const text = textOf(html);
    for (const line of endEcho(gateOf(LAST)).lines) expect(text).toContain(line);
    expect(text).toContain(deepLine(LAST));
    expect(text).toContain(sleepLine(LAST));
    for (const act of ACTS) {
      expect(html).toContain(`aria-label="Shrnutí patra ${act.numeral}"`);
      const t = floorTally(act, progress.levels, progress.kodex);
      expect(text).toContain(`${t.roomsDone} / ${t.rooms} komnat · ${t.seals} / ${t.sealsMax} pečetí · ${t.laws} / ${t.lawsMax} zákonů`);
    }
    expect(text).toContain(`Celkem ${BASIC_PATH.length} / ${LEVELS.length * 3} pečetí. Kodex přeložil 2 z ${KODEX.length} zákonů.`);
    expect(text).toContain('Do Hlubších síní');
    expect(text).toContain('Zpět k výsledku');
    expect(forbiddenIn(text)).toEqual([]);
  });

  it('karta po bráně bez Hlubších síní (rozestavěné patro): jen zpátky na mapu, nic neslibuje', () => {
    const text = textOf(render(EndCard, { props: { level: getLevel(gateOf(LAST))!, onMap: noop, onBack: noop } }).body);
    for (const line of endEcho(gateOf(LAST)).lines) expect(text).toContain(line);
    expect(text).toContain('Zpět na mapu');
    expect(text).not.toContain('Hlubší');
  });

  it.skipIf(!LAST_DEEP)('karta po velké bráně: bez Hlubších síní zpátky na mapu; místo pro zkoušku zasvěcení', () => {
    const plain = textOf(render(EndCard, { props: { level: getLevel(`${LAST.numeral}-${GREAT_GATE}`)!, onMap: noop, onBack: noop } }).body);
    for (const line of endEcho(`${LAST.numeral}-${GREAT_GATE}`).lines) expect(plain).toContain(line);
    expect(plain).toContain('Zpět na mapu');
    expect(plain).not.toContain('Do Hlubších síní');
    expect(plain).not.toContain(deepLine(LAST));
    expect(plain).not.toContain('Zkouška zasvěcení');
    const test = createRawSnippet(() => ({ render: () => '<p>Zkouška zasvěcení</p>' }));
    const withTest = render(EndCard, { props: { level: getLevel(`${LAST.numeral}-${GREAT_GATE}`)!, onMap: noop, onBack: noop, test } }).body;
    expect(textOf(withTest)).toContain('Zkouška zasvěcení');
  });
});
