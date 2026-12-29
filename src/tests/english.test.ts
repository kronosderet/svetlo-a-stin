/**
 * Anglická verze celé hry (docs/PREKLAD.md): stejná hra s jazykem en. Projde data komnat, kvízy
 * a zadání přes víc semínek, Kodex, schody a podklady pro učitele, odehraje každou část podle ukázky
 * kroku i s chybami, vykreslí desky a obrazovky a hlídá, že hráč ani čtečka nikde nenarazí na češtinu.
 * Úplnost slovníku proti zdrojům hlídá src/i18n/dictionary.test.ts.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
// Jazyk se určuje při načtení modulů, proto dřív než importy hry.
vi.hoisted(() => {
  (globalThis as { __LANG__?: string }).__LANG__ = 'en';
});
// Instalaci a nové verze řeší prohlížeč: test ukáže všechny jejich texty.
vi.mock('virtual:pwa-register', () => ({ registerSW: () => () => {} }));
import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { KODEX } from '../content/kodex';
import kodexSource from '../content/kodex.ts?raw';
import { ACTS, LEVELS, getLevel, partsOf } from '../content/levels';
import { GOALS, TEACHER_FLOORS, TEACHER_ROOMS, drawWorksheet } from '../content/teacher';
import type { PuzzleLevel, QuizItem } from '../content/types';
import { seeded } from '../core/random';
import { columnName, crystalName, plural, typoCz } from '../game/words/text';
import { lang, missing } from '../i18n';
import { EN } from '../i18n/en';
import Altar from '../ui/altar/Altar.svelte';
import Epilogue from '../ui/song/Epilogue.svelte';
import Song from '../ui/song/Song.svelte';
import LevelComplete from '../ui/altar/LevelComplete.svelte';
import Cascade from '../ui/cascade/Cascade.svelte';
import Desk from '../ui/gate/Desk.svelte';
import Gate from '../ui/gate/Gate.svelte';
import Mask from '../ui/gate/Mask.svelte';
import Inscription from '../ui/inscription/Inscription.svelte';
import KodexPanel from '../ui/KodexPanel.svelte';
import Healer from '../ui/healer/Healer.svelte';
import Mosaic from '../ui/mosaic/Mosaic.svelte';
import Workshop from '../ui/machine/Workshop.svelte';
import MapScreen from '../ui/screens/MapScreen.svelte';
import StairsScreen from '../ui/screens/StairsScreen.svelte';
import SummaryScreen from '../ui/screens/SummaryScreen.svelte';
import TeacherScreen from '../ui/screens/TeacherScreen.svelte';
import Title from '../ui/screens/Title.svelte';
import WorksheetScreen from '../ui/screens/WorksheetScreen.svelte';
import SettingsPanel from '../ui/SettingsPanel.svelte';
import Tide from '../ui/tide/Tide.svelte';
import { ui } from '../game/nav.svelte.ts';
import { progress } from '../game/progress/progress.svelte.ts';
import { settings } from '../game/settings.svelte.ts';
import { play, type Game } from './playRoom';

const SEEDS = 16;
const PLAY_SEEDS = 2;

/** Česká písmena a uvozovka. */
const CZECH = /[ěščřžýůťďňĚŠČŘŽÝŮŤĎŇ„]/;
/** Slova překladu a slova, která jsou jen v českých textech: česká slova bez háčků („jednou“, „krystal“). */
const words = (text: string): string[] => (text.match(/\p{L}{2,}/gu) ?? []).map((w) => w.toLowerCase());
const ENGLISH = new Set(Object.values(EN).flatMap((t) => words(t.replace(/(\{\{[^|}]+)\|[^}]+\}\}/g, '$1}}'))));
/** Začátky anglických slov, která hráč skládá po písmenech (STO → STONE), jsou náhodou i česká slova. */
const PARTS = new Set(['sto']);
const CZECH_WORDS = new Set(Object.keys(EN).flatMap(words).filter((w) => !ENGLISH.has(w) && !PARTS.has(w)));
/**
 * Vlastní jméno autora, přepínač jazyka a znaky v knize UTF-8 smí být česky vždycky. Značka nechá mezeru: bez ní
 * by se konec otázky spojil s písmenem odpovědi („…lamp“ a „a“) v české slovo, podle losu pracovního listu.
 */
const visible = (html: string): string =>
  html
    .replace(/<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<table[^>]*translate="no"[\s\S]*?<\/table>/g, '')
    .replace(/Čeština|Jazyk \/ Language/g, '')
    .replace(/<[^>]*?((?:\s(?:aria-label|title|placeholder|aria-valuetext)="[^"]*")*)[^>]*>/g, (tag) =>
      [...tag.matchAll(/\s(?:aria-label|title|placeholder|aria-valuetext)="([^"]*)"/g)].map((m) => ` | ${m[1]} | `).join('') || ' ',
    );

const found = new Set<string>();
const check = (where: string, raw: string) => {
  // U nečitelného slova {{glyphs|glyf}} se kontroluje jen slovo, ne id záznamu.
  // Jméno znaku z knihy UTF-8 („small š“) je obsah, ne český text.
  const text = raw.replace(/(\{\{[^|}]+)\|[^}]+\}\}/g, '$1}}').replace(/\b(small|capital) \p{L}(?!\p{L})/gu, '$1');
  const m = CZECH.exec(text);
  if (m) found.add(`${where}: ${text.slice(Math.max(0, m.index - 60), m.index + 60)}`);
  for (const w of words(text)) if (CZECH_WORDS.has(w)) found.add(`${where} [${w}]: ${text.slice(0, 160)}`);
};

/** Pole s id: jména záznamů, cílů, předloh Mozaiky, zdrojů světla („na“ je kámen v obvodu), druhů úloh a rozkazů. */
const ID_FIELDS = new Set(['id', 'kodex', 'goals', 'from', 'scene', 'mode', 'book']);
/** Všechny řetězce v datech do hloubky, bez id (cíle stroje jsou objekty, ty se projdou). */
function strings(o: unknown): string[] {
  if (typeof o === 'string') return [o];
  if (Array.isArray(o)) return o.flatMap(strings);
  if (!o || typeof o !== 'object') return [];
  return Object.entries(o).flatMap(([k, v]) => (ID_FIELDS.has(k) && [v].flat().every((x) => typeof x === 'string') ? [] : strings(v)));
}
const samples = (item: QuizItem) => (typeof item === 'function' ? Array.from({ length: SEEDS }, (_, s) => item(seeded(s + 1))) : [item]);

/** Deska archetypu, jak ji vidí hráč. */
function board(g: Game): string {
  const show = <P extends Record<string, unknown>>(c: Component<P>, props: P) => render(c as Component<Record<string, unknown>>, { props }).body;
  switch (g.kind) {
    case 'altar':
      return show(Altar, { game: g, pulse: 0 });
    case 'inscription':
      return show(Inscription, { game: g, pulse: 0, onNudge: () => {} });
    case 'cascade':
      return show(Cascade, { game: g, pulse: 0, wobble: 0 });
    case 'tide':
      return show(Tide, { game: g, pulse: 0 });
    case 'gate':
      return show(Gate, { game: g, pulse: 0 });
    case 'table':
      return show(Desk, { game: g, pulse: 0 });
    case 'mask':
      return show(Mask, { game: g, pulse: 0 });
    case 'machine':
      return show(Workshop, { game: g, pulse: 0 });
    case 'mosaic':
      return show(Mosaic, { game: g, pulse: 0 });
    case 'healer':
      return show(Healer, { game: g, pulse: 0 });
    case 'song':
      return show(Song, { game: g, pulse: 0 });
  }
}

beforeAll(() => {
  vi.useFakeTimers();
});
afterAll(() => {
  vi.useRealTimers();
});

describe('anglická verze', () => {
  it('hra běží anglicky', () => {
    expect(lang).toBe('en');
    expect(ACTS[0].title).toBe('Antechamber of First Light');
    expect(getLevel('I-0')!.title).toBe('Awakening');
  });

  it('id komnat, záznamů a cílů zůstala: postup hráče platí v obou jazycích', () => {
    const ids = [...kodexSource.matchAll(/^ {4}id: '([^']+)'/gm)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThan(50);
    expect(KODEX.map((e) => e.id)).toEqual(ids);
    for (const l of LEVELS) if (l.kodex) expect(ids, l.id).toContain(l.kodex);
    const goals = new Set<string>(GOALS.map((g) => g.id));
    for (const [id, room] of Object.entries(TEACHER_ROOMS)) for (const g of room.goals ?? []) expect(goals.has(g), `${id}: ${g}`).toBe(true);
    expect(goals.has('posun')).toBe(true);
  });

  it('data: komnaty, losované úlohy, kvízy, Kodex, schody a podklady pro učitele', () => {
    for (const level of LEVELS) {
      for (const text of strings(level)) check(level.id, text);
      for (const part of partsOf(level)) {
        if (part.generate) for (let s = 1; s <= SEEDS; s++) for (const text of strings(part.generate(seeded(s)))) check(`${level.id} los ${s}`, text);
        for (const item of part.quiz ?? []) for (const q of samples(item)) for (const text of strings(q)) check(`${level.id} kvíz`, text);
      }
    }
    for (const text of strings([KODEX, GOALS, TEACHER_FLOORS, TEACHER_ROOMS])) check('Kodex a učitel', text);
    for (const act of ACTS) {
      for (const text of strings([act.title, act.theme, act.lore, act.preview])) check(`patro ${act.numeral}`, text);
      for (const item of act.review ?? []) for (const q of samples(item)) for (const text of strings(q)) check(`schody ${act.numeral}`, text);
      for (const scope of ['basic', 'deep', 'all'] as const) for (const text of strings(drawWorksheet(act, scope, 8, seeded(5)))) check(`list ${act.numeral}`, text);
    }
    expect([...found]).toEqual([]);
    expect([...missing]).toEqual([]);
  });

  it('kvízy mají i anglicky čtyři různé možnosti a správná zůstala jediná', () => {
    const bad: string[] = [];
    for (const level of LEVELS)
      for (const part of partsOf(level))
        for (const item of part.quiz ?? []) for (const q of samples(item)) if (new Set(q.options).size !== q.options.length) bad.push(`${level.id}: ${q.question} ${q.options.join(' | ')}`);
    expect([...new Set(bad)]).toEqual([]);
  });

  it('hra podle ukázky kroku: repliky, hlášení čtečce a desky', () => {
    let said = 0;
    for (const level of LEVELS) {
      partsOf(level).forEach((part, k) => {
        const variants: PuzzleLevel[] = [part];
        if (part.generate) for (let seed = 1; seed <= PLAY_SEEDS; seed++) variants.push({ ...part, config: part.generate(seeded(seed)) } as PuzzleLevel);
        variants.forEach((v, seed) => {
          const where = `${level.id}/${k + 1}`;
          const lines = play(v, seed, where, (g) => check(`${where} deska`, visible(board(g))));
          said += lines.length;
          for (const line of lines) check(where, line);
        });
      });
    }
    expect(said).toBeGreaterThan(3000);
    expect([...found]).toEqual([]);
    expect([...missing]).toEqual([]);
  }, 120_000);

  it('obrazovky, Nastavení, Kodex, vítězná deska a epilog', () => {
    const show = (where: string, c: unknown, props: Record<string, unknown> = {}) => check(where, visible(render(c as Component<Record<string, unknown>>, { props }).body));
    const noop = () => {};
    show('titul', Title);
    show('mapa', MapScreen);
    ui.kodexOpen = true;
    show('Kodex prázdný', KodexPanel);
    progress.kodex = KODEX.map((e) => e.id);
    show('Kodex', KodexPanel);
    ui.settingsOpen = true;
    show('Nastavení', SettingsPanel);
    settings.teacher = true;
    show('Nastavení učitele', SettingsPanel);
    show('přehled třídy', TeacherScreen);
    show('mapa učitele', MapScreen);
    ACTS.forEach((act, k) => {
      show(`souhrn ${act.numeral}`, SummaryScreen, { act: k });
      show(`pracovní list ${act.numeral}`, WorksheetScreen, { act: k });
      if (k) show(`schody ${act.numeral}`, StairsScreen, { act: k });
    });
    const result = { moves: 5, par: 4, hintsUsed: 2, stepHints: 1, quizMistakes: 1, seals: { solved: true, skill: false, pure: false } };
    for (const id of ['I-3', 'I-7', 'IV-7', 'IV-15', 'V-7', 'V-15'])
      show(`vítězná deska ${id}`, LevelComplete, { level: getLevel(id)!, result, nextFloor: true, onNext: noop, onMap: noop, onReplay: noop, onBack: noop, onDeep: noop });
    // Epilog po obrazovkách, i s větami pro toho, kdo má Hlubší síně, a mapa s písní a zlatem.
    progress.levels = Object.fromEntries(LEVELS.map((l) => [l.id, { seals: { solved: true, skill: true, pure: true } }]));
    for (const start of [0, 1, 2, 3]) show(`epilog ${start}`, Epilogue, { song: [0x5f, 0x61], onMap: noop, onBack: noop, start });
    progress.song = [0x5f, 0x61];
    ui.mapAct = ACTS.length - 1;
    show('mapa po dohrání', MapScreen);
    show('titul po dohrání', Title);
    progress.levels = {};
    progress.song = undefined;
    settings.teacher = false;
    expect([...found]).toEqual([]);
    expect([...missing]).toEqual([]);
  });

  it('pomocníci: jen jeden a víc, řadová čísla a sazba bez českého pravidla o předložkách', () => {
    expect([1, 2, 5].map((n) => plural(n, 'tah', 'tahy', 'tahů'))).toEqual(['move', 'moves', 'moves']);
    expect(crystalName(2, null, 4)).toBe('third crystal from the right');
    expect(crystalName(2, 4)).toBe('crystal with weight 4');
    expect(columnName(0, 'nad')).toBe('above the first column from the right');
    expect(typoCz('a crystal and 8 crystals')).toBe('a crystal and 8\u00A0crystals');
  });
});
