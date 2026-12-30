/**
 * Tok hry a její konec (docs/PLAN-OPRAV.md, D1 a D2; docs/FINALE.md) a glyfy Kodexu:
 * - D1: po velké bráně (15) vede deska na první neotevřenou komnatu základní cesty a nabídne
 *   Další patro s větou, že Hlubší síně patra jsou celé; mapa dá razítko Vstoupit i první
 *   otevřené Hlubší síni zobrazeného patra;
 * - po poslední komnatě hry přijde epilog po obrazovkách (hráčova píseň a věž, slova Lumenitů, poslední věta
 *   Echa s pečetěmi, souhrn pater), z mapy Finále jde otevřít znovu a titul po dohrání řekne jinou větu
 *   (recenze celé hry, HD-09, HD-11, HD-13, HD-24), zlaté patro se na mapě odliší (HD-29);
 * - glyf záznamu Kodexu je glyf komnaty, která ho přeloží (glyphBase patra + číslo komnaty, jako na mapě).
 * Původně v046tok.test.ts (verze 0.4.6, D1 a D2 v docs/PLAN-OPRAV.md).
 */
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
// Titul se ptá, jestli jde hra nainstalovat: v testu odpoví prázdná náhrada.
vi.mock('virtual:pwa-register', () => ({ registerSW: () => () => {} }));
import { progress } from '../game/progress/progress.svelte.ts';
import { ui } from '../game/nav.svelte.ts';
import type { LevelResult } from '../game/archetypes/baseGame.svelte.ts';
import LevelComplete from '../ui/altar/LevelComplete.svelte';
import MapScreen from '../ui/screens/MapScreen.svelte';
import Title from '../ui/screens/Title.svelte';
import Epilogue from '../ui/song/Epilogue.svelte';
import epilogueSrc from '../ui/song/Epilogue.svelte?raw';
import { EPILOGUE, GOLD_LINES, THREADS, floorTally, goldOf, totalTally } from '../content/ending';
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
  progress.song = undefined;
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
    expect(t).toMatchObject({ numeral: 'I', title: act.title, main: { done: 2, rooms: 8, seals: 5, sealsMax: 24 }, deep: { done: 0, rooms: 8, seals: 0, sealsMax: 24 }, laws: 2 });
    expect(t.lawsMax).toBe(act.levels.filter((l) => l.kodex).length);
    expect(floorTally(LAST, levels, []).deep).toBeNull();
    const all = ACTS.map((a) => floorTally(a, levels, ['jiskra', 'cteni', 'dvojice']));
    const deepRooms = LEVELS.length - BASIC_PATH.length;
    expect(totalTally(all, ['jiskra', 'cteni', 'dvojice'])).toEqual({
      main: { done: 3, rooms: BASIC_PATH.length, seals: 8, sealsMax: BASIC_PATH.length * 3 },
      deep: { done: 0, rooms: deepRooms, seals: 0, sealsMax: deepRooms * 3 },
      laws: 3,
      lawsMax: KODEX.length,
    });
    // Řeč glyfů překládá I-13 i V-1: v součtu je jednou.
    const glyf = ACTS.map((a) => floorTally(a, {}, ['glyf']));
    expect(glyf.map((f) => f.laws)).toEqual([1, 0, 0, 0, 1, 0]);
    expect(totalTally(glyf, ['glyf']).laws).toBe(1);
  });

  /** Obrazovka epilogu: 0 Srdce a věž, 1 slova, 2 poslední věta, 3 souhrn. */
  const screen = (start: number, props: { song?: number[]; onBack?: () => void } = {}) => {
    const html = render(Epilogue, { props: { song: [0x5f, 0x61], onMap: noop, onBack: noop, start, ...props } }).body;
    const text = textOf(html);
    expect(forbiddenIn(text)).toEqual([]);
    expect(text).not.toMatch(/prototyp|undefined|NaN/i);
    return { html, text };
  };

  it('první obrazovka: Srdce zpívá hráčovu píseň a rozsvěcuje se věž o šesti patrech', () => {
    const { text } = screen(0);
    expect(text).toContain('Srdce Observatoře · 1 / 3');
    expect(text).toContain('Tvoje píseň: 5F 61');
    for (const line of EPILOGUE.heart) expect(text).toContain(line);
    for (const act of ACTS) expect(text).toContain(`${floorName(act)} ${act.title}`);
    expect(text).toContain(EPILOGUE.shortest);
    expect(text).toContain('Dál');
    // O delší písni by věta o nejkratší lhala.
    expect(screen(0, { song: [0x1f, 0x10, 0x61] }).text).not.toContain(EPILOGUE.shortest);
    expect(screen(0, { song: [0x1f, 0x10, 0x61] }).text).toContain('Tvoje píseň: 1F 10 61');
  });

  it('druhá obrazovka: slova Lumenitů a dnešní jména; EXIL jen tomu, kdo ho rozluštil (HD-13)', () => {
    const { text } = screen(1);
    expect(text).toContain(EPILOGUE.vanished);
    expect(text).toContain(EPILOGUE.pocket);
    for (const [old, now] of EPILOGUE.words) expect(text).toMatch(new RegExp(`${old} .{0,40}${now}`));
    expect(text).not.toContain(THREADS.exile.line);
    progress.levels = doneSet(['III-13']);
    expect(screen(1).text).toContain(THREADS.exile.line);
  });

  it('třetí obrazovka: poslední věta, pečetě, přeložený zákon, uložení a cesta zpátky', () => {
    progress.levels = { 'F-3': { seals: { solved: true, skill: false, pure: true } } };
    const { text } = screen(2);
    expect(text).toContain(EPILOGUE.closing);
    expect(text).not.toContain(THREADS.archivist.line);
    expect(text).toMatch(/Pečeť brány Srdce zpívá získána/);
    expect(text).toMatch(/Pečeť přesnosti .{0,30} nezískána/);
    expect(text).toMatch(/Pečeť odvahy .{0,30} získána/);
    expect(text).toMatch(/Kodex přeložil Srdce Observatoře .{0,40}Procesor/);
    expect(text).toContain('Ulož si postup do souboru');
    expect(text).toContain('Zpět do komnaty');
    expect(text).toContain('Zpět na mapu');
    // Kdo ví, čí hlas Echo je, slyší o větu víc.
    progress.levels = doneSet(['V-15']);
    expect(screen(2).text).toContain(THREADS.archivist.line);
    // Z mapy epilog jen zavře, komnata otevřená není.
    expect(screen(2, { onBack: undefined }).text).not.toContain('Zpět do komnaty');
  });

  it('souhrn: základní cesta je celá, Hlubší síně stojí zvlášť (HD-24)', () => {
    progress.levels = doneSet(BASIC_PATH.map((l) => l.id));
    progress.kodex = ['jiskra', 'svit-stin'];
    const { html, text } = screen(3);
    for (const act of ACTS) {
      expect(html).toContain(`aria-label="Shrnutí: ${floorName(act)}"`);
      const t = floorTally(act, progress.levels, progress.kodex);
      expect(text).toContain(`základní cesta celá · ${t.main.seals} / ${t.main.sealsMax} pečetí${t.deep ? ' Hlubší síně 0 / 8' : ''}`);
    }
    expect(text).toContain(`Základní cesta: ${BASIC_PATH.length} / ${BASIC_PATH.length * 3} pečetí. Kodex přeložil 2 zákony.`);
    expect(text).toContain('Hlubší síně, které ještě mlčí');
    // Kdo má i všechny Hlubší síně, tomu epilog nic nepřipomíná.
    progress.levels = doneSet(LEVELS.map((l) => l.id));
    expect(screen(3).text).toContain('Hlubší síně 8 / 8 · 8 pečetí');
    expect(screen(3).text).not.toContain('které ještě mlčí');
  });

  it('mizející epilog už nic nemění: dotek ani úder Srdce nepracují se starými hodnotami', () => {
    // Zavřít jde jen přes leave(), které mizení ohlásí dřív, než ho rodič spustí.
    expect(epilogueSrc).toMatch(/function leave\(how: \(\) => void\) \{\s*leaving = true;\s*how\(\);/);
    expect(epilogueSrc).not.toMatch(/onclick=\{on(Map|Back)\}|\(onBack \?\? onMap\)\(\)/);
    expect(epilogueSrc.match(/leave\(on(Map|Back)/g)).toHaveLength(3);
    expect(epilogueSrc).toMatch(/function show\(next: number\) \{\s*if \(leaving\) return;/);
    expect(epilogueSrc).toMatch(/setInterval\(\(\) => \{\s*if \(leaving\) return;/);
    // Kdo ho během mizení otevře znovu, tomu tlačítka fungují a fokus je zase v okně (autofocus se nespustí).
    expect(epilogueSrc).toContain('onintrostart={back}');
    expect(epilogueSrc).toMatch(/function back\(e: Event\) \{\s*if \(!leaving\) return;\s*leaving = false;\s*[^;]*'\.actions \.btn-primary'\)\?\.focus\(/);
  });

  it('mapa Finále: za poslední komnatou stojí hráčova píseň a otevře epilog znovu (HD-11)', () => {
    const map = () => {
      ui.mapAct = ACTS.length - 1;
      return render(MapScreen).body;
    };
    progress.levels = doneSet(BASIC_PATH.map((l) => l.id));
    expect(map()).not.toContain('Srdce zpívá');
    progress.song = [0x5f, 0x61];
    expect(map()).toContain('aria-label="Srdce zpívá: 5F 61. Otevřít epilog."');
    // Na jiném patře a bez dohrané poslední komnaty tam není.
    ui.mapAct = 0;
    expect(render(MapScreen).body).not.toContain('Srdce zpívá');
    progress.levels = doneSet(BASIC_PATH.filter((l) => !endsGame(l.id)).map((l) => l.id));
    expect(map()).not.toContain('Srdce zpívá');
  });

  it('titul po dohrání řekne jinou větu (HD-11)', () => {
    expect(textOf(render(Title).body)).toContain('Pak záhadně zmizeli.');
    progress.levels = doneSet([gateOf(LAST)]);
    const text = textOf(render(Title).body);
    expect(text).toContain('A Srdce zase zpívá.');
    expect(text).not.toContain('Pak záhadně zmizeli.');
  });
});

describe('zlaté patro (HD-29)', () => {
  const all = { seals: { solved: true, skill: true, pure: true } };
  const goldSet = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, all]));

  it('všechny pečetě základní cesty, nebo celého patra; jediná chybějící zlato vezme', () => {
    const [act] = ACTS;
    const main = goldSet(basicRooms(act).map((l) => l.id));
    const whole = goldSet(act.levels.map((l) => l.id));
    expect(goldOf(floorTally(act, main, []))).toBe('main');
    expect(goldOf(floorTally(act, whole, []))).toBe('all');
    expect(goldOf(floorTally(act, { ...whole, 'I-3': solved }, []))).toBeNull();
    expect(goldOf(floorTally(act, { ...whole, 'I-9': solved }, []))).toBe('main');
    // Finále Hlubší síně nemá: základní cesta je celé patro.
    expect(goldOf(floorTally(LAST, goldSet(LAST.levels.map((l) => l.id)), []))).toBe('all');
  });

  it('mapa ho odliší větou Echa a popiskem záložky, ne jen barvou', () => {
    progress.levels = goldSet(basicRooms(ACTS[0]).map((l) => l.id));
    ui.mapAct = 0;
    const html = render(MapScreen).body;
    expect(textOf(html)).toContain(GOLD_LINES.main);
    expect(html).toContain('aria-label="Patro I, všechny pečetě základní cesty"');
    progress.levels = { ...progress.levels, 'I-3': solved };
    expect(textOf(render(MapScreen).body)).not.toContain(GOLD_LINES.main);
    expect(forbiddenIn(Object.values(GOLD_LINES).join(' '))).toEqual([]);
  });
});
