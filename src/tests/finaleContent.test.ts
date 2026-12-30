/**
 * Finále, Srdce Observatoře, komnaty F-0 až F-3 (docs/FINALE.md): krátké patro s vlastní bránou, zadání
 * podle návrhu, losované podmínky, co kniha rozkazů prozradí a kdy, věty po chybě, které hra podle ukázky
 * kroku neodehraje, volba u delší vlastní písně a zpěv v čase. Kódy DD, HD a KS odkazují na recenzi celé
 * hry (docs/RECENZE-CELA-HRA.md). Řešitelnost hlídá content/levels.test.ts, jádro core/puzzles/song.test.ts,
 * pravidla textů texts.test.ts a tok hry s epilogem gameFlow.test.ts.
 */
import { render } from 'svelte/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ACT_F } from '../content/act6';
import { shortTask } from '../content/generators6';
import { KODEX } from '../content/kodex';
import { ACTS, LEVELS, basicRooms, floorName, gateOf, getLevel, instantiate, partsOf } from '../content/levels';
import { forbiddenIn } from '../content/textRules';
import { worksheetSources } from '../content/teacher';
import type { QuizQuestion, SongLevel } from '../content/types';
import { popcount } from '../core/bits';
import { seeded } from '../core/random';
import { codeFor, distance, finalOf, heard, hint, initSong, numberOf, opOf, orderSolution, run, solvedBoard, strike, type SongState, type SongTask, type TipTask } from '../core/puzzles/song';
import { EN } from '../i18n/en';
import type { GameEvent } from '../game/archetypes/baseGame.svelte.ts';
import { SongGame } from '../game/archetypes/songGame.svelte.ts';
import { LAYOUT } from '../game/progress/migrate';
import { unlockedIn } from '../game/progress/unlock';
import { settings } from '../game/settings.svelte.ts';
import { commandName, songOffer, songResult, songSize, songWrong } from '../game/words/songWords';
import type { LevelCtx } from '../ui/screens/level/context';
import { puzzleKey } from '../ui/screens/level/keys';
import { onSong } from '../ui/screens/level/songEvents';
import MapScreen from '../ui/screens/MapScreen.svelte';
import Song from '../ui/song/Song.svelte';
import { progress } from '../game/progress/progress.svelte.ts';
import { ui } from '../game/nav.svelte.ts';
import { play } from './playRoom';

/** Části komnaty (F-3 má dvě, ostatní jednu) a její úlohy po řadě. */
const parts = (id: string) => partsOf(getLevel(id)!) as SongLevel[];
const level = (id: string) => parts(id)[0];
const tasks = (id: string) => parts(id).flatMap((p) => p.config.tasks);
/** Komnata s vylosovanými úlohami. */
const drawn = (id: string, seed: number) => (partsOf(instantiate(getLevel(id)!, seeded(seed)))[0] as SongLevel).config.tasks;
const text = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
/** Texty desky i s popisky pro čtečku. */
const board = (g: SongGame) => {
  const html = render(Song, { props: { game: g, pulse: 0 } }).body;
  return `${text(html)} ${[...html.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]).join(' ')}`;
};
/** Hra postavená rovnou na k-tou úlohu komnaty (počítá se přes části). */
const at = (id: string, k: number, emit: (e: GameEvent) => void = () => {}) => {
  let from = k;
  const l = parts(id).find((p) => from < p.config.tasks.length || ((from -= p.config.tasks.length), false))!;
  return new SongGame({ ...l, config: { ...l.config, tasks: l.config.tasks.slice(from) } }, emit);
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
      [[0x23, 0x41], 7, 5],
    ]);
    expect(level('F-0').quiz).toBeUndefined();
  });

  it('F-0: špatné pořadí nevede k cíli krátkou oklikou, uvíznout ale nejde (HD-15)', () => {
    const t = tasks('F-0')[2];
    if (t.mode !== 'beat') throw new Error('F-0');
    const [first, wrong] = t.lines.map((c) => distance(t.lines, strike(c, t.start), t.goal));
    expect(distance(t.lines, t.start, t.goal)).toBe(2);
    expect(first).toBe(1);
    expect(wrong).toBeGreaterThanOrEqual(4);
    for (let h = 0; h < 16; h++) expect(distance(t.lines, h, t.goal), String(h)).toBeLessThanOrEqual(5);
    // Po delší cestě Echo řekne, že jde i kratší.
    expect(level('F-0').echo.longer).toMatch(/dvěma údery/);
  });

  it('F-1: každý stroj jednou, Přičti první, a zápis tří ze čtyř cest', () => {
    for (let s = 0; s < 40; s++) {
      const all = s ? drawn('F-1', s) : tasks('F-1');
      const tips = all.slice(0, 4).map((t) => (t.mode === 'tip' ? t.code >> 4 : 0));
      expect(tips[0]).toBe(2);
      expect([...tips].sort()).toEqual([2, 3, 4, 5]);
      expect(all[4]).toMatchObject({ mode: 'write', need: 3 });
    }
  });

  it('F-1: jedno čtení přeteče a řekne to, Výluka nevyjde jako součet, Rozpul beze zbytku (DD-06, DD-07)', () => {
    for (let s = 0; s < 400; s++) {
      const tips = (s ? drawn('F-1', s) : tasks('F-1')).filter((t): t is TipTask => t.mode === 'tip');
      const of = (op: string) => tips.find((t) => opOf(t.code) === op)!;
      const double = of('double');
      const whole = double.start * 2 ** numberOf(double.code);
      expect(whole, `los ${s}`).toBeGreaterThan(15);
      expect(whole, `los ${s}`).toBeLessThan(32);
      expect(double.after).toBe(`${whole} se do čtyř krystalů nevejde. Zbude ${whole - 16}, jako v Přetékající nádobě.`);
      // Přeteče jen jedno, a to až to poslední: napřed hráč čte rozkazy, které se vejdou.
      expect(tips.indexOf(double)).toBe(3);
      expect(of('add').start + numberOf(of('add').code)).toBeLessThanOrEqual(15);
      const flip = of('flip');
      const n = numberOf(flip.code);
      expect([popcount(n) > 0, popcount(n) < 4]).toEqual([true, true]);
      expect((flip.start + n) & 15, `los ${s}`).not.toBe(strike(flip.code, flip.start));
      expect(flip.after).toMatch(/krystal po krystalu/);
      expect(of('halve').start % 2 ** numberOf(of('halve').code)).toBe(0);
    }
  });

  it('F-1: věta o přetečení i o Výluce zazní u svého rozkazu, i když se pořadí losuje', () => {
    for (let seed = 1; seed <= 4; seed++) {
      const said = play({ ...level('F-1'), config: { ...level('F-1').config, tasks: drawn('F-1', seed) } }, seed, 'F-1').join('\n');
      expect(said).toMatch(/Zbude \d+, jako v Přetékající nádobě\./);
      expect(said).toContain('Výluka (XOR) krystal po krystalu');
      expect(said).toContain('Číst už umíš. Teď piš.');
      expect(said).toMatch(/[01]{4} ⊻ [01]{4} = [01]{4}, tedy \d+/);
    }
  });

  it('F-2: prasklý rozkaz vypadá rozumně, píseň je potřeba pustit (HD-16)', () => {
    const ops = new Set<string>();
    for (let s = 1; s <= 800; s++) {
      const t = drawn('F-2', s).find((x) => x.mode === 'fix')!;
      if (t.mode !== 'fix') throw new Error('F-2');
      const code = t.lines.find((c, k) => c !== t.good[k])!;
      const op = opOf(code)!;
      const n = numberOf(code);
      ops.add(op);
      expect(n, `los ${s}: ${commandName(code)}`).toBeGreaterThanOrEqual(1);
      if (op === 'double' || op === 'halve') expect(n, `los ${s}: ${commandName(code)}`).toBeLessThanOrEqual(3);
      expect(['set', 'add', 'double', 'halve', 'flip']).toContain(op);
    }
    // Prasklina mění stroj i číslo, los není jednotvárný.
    expect(ops.size).toBeGreaterThanOrEqual(4);
  });

  it('F-2: nápověda ke zkrácení začne čísly, na kterých je co vidět (DD-14)', () => {
    const NAMES: Record<string, number> = { nuly: 0, jedničky: 1, čtyřky: 4, osmičky: 8 };
    for (const [op, count] of [['add', 3], ['double', 2], ['double', 3], ['halve', 2], ['halve', 3]] as const) {
      const t = shortTask(codeFor(op, op === 'add' ? 3 : 1), count);
      const from = [...t.hints![0].matchAll(/od (\p{L}+)/gu)].flatMap((m) => NAMES[m[1]] ?? []);
      expect(from.length, t.hints![0]).toBeGreaterThan(0);
      const ends = from.map((h) => finalOf(run(t.lines, h), h));
      expect(new Set(ends).size, `${op} ${count}`).toBe(ends.length);
      expect(ends[0], `${op} ${count}: od ${from[0]}`).not.toBe(0);
      // Druhý začátek nesmí přetéct: zdvojení od jiného čísla než jedničky by osminásobek nepotvrdilo.
      if (op === 'double') expect(from.map((h) => finalOf(run(t.lines, h), h) / h)).toEqual(from.map(() => 2 ** count));
      // Co nápověda říká o Vlož: nějakých začátků se trefí víc, ale nikdy všech.
      if (op !== 'add') {
        expect(t.hints![1]).toContain('Vlož by nevyšlo od každého čísla.');
        expect(new Set(Array.from({ length: 16 }, (_, h) => finalOf(run(t.lines, h), h))).size).toBeGreaterThan(1);
      }
    }
    // „Přičti 3, 4krát“ by se četlo jako dvě čísla vedle sebe.
    expect(shortTask(0x23, 4).say).toContain('Přičti 3, a to čtyřikrát za sebou.');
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

  it('F-3: vlastní píseň je úplně poslední tah, otázky stojí před ní a řešení neprozradí (HD-08)', () => {
    expect(parts('F-3').map((p) => [p.config.tasks.map((t) => t.mode), p.quiz?.length ?? 0])).toEqual([
      [['why', 'return'], 2],
      [['own'], 0],
    ]);
    const quiz = JSON.stringify(parts('F-3')[0].quiz);
    expect(quiz).not.toMatch(/5F/);
    // Kvíz první části neslibuje otevřenou komnatu, za ním přijde další hádanka.
    expect((partsOf(instantiate(getLevel('F-3')!)) as SongLevel[]).map((p) => p.more)).toEqual([true, false]);
  });

  it('F-3: 00 je rozkaz Ticho, který nikdo nenapsal, a Znovu bylo v knize celou dobu (DD-04, HD-23)', () => {
    const why = tasks('F-3')[0];
    if (why.mode !== 'why') throw new Error('F-3');
    expect(why.options[why.correct].label).toMatch(/00.*rozkaz/);
    expect(why.because).toMatch(/přečetlo jako rozkaz/);
    expect(level('F-3').echo.step![0]).toMatch(/Ticho\. Nikdo ho tam nenapsal, a přesto ho Srdce poslechlo\./);
    expect(level('F-3').echo.step![1]).toMatch(/V knize ten rozkaz celou dobu byl/);
    const said = JSON.stringify([getLevel('F-3'), KODEX.find((e) => e.id === 'srdce')]);
    expect(said).not.toMatch(/žádný (další )?rozkaz|nebylo co zpívat|Dokud má co číst/);
  });

  it('Strážce schodů k Finále se vždycky ptá na Výluku (DD-07)', () => {
    const last = ACT_F.review!.at(-1)!;
    for (let s = 1; s <= 60; s++) {
      const q = typeof last === 'function' ? last(seeded(s)) : last;
      expect(q.options[q.correct]).toBe('Výluka');
      // Když svítí jediný vstup, svítí i Rozcestí a Zlomené pouto: bez „jen když“ by platily i ony.
      expect(q.question).toBe('Která runa svítí, jen když svítí právě jeden vstup?');
    }
  });

  it('F-0: co Srdce drží, uslyší čtečka po posledním úderu jednou', () => {
    // Stav Srdce ohlásí úder sám (onSong, beat). Hlášení o splněné úloze přijde ve stejné chvíli, a tak ho neopakuje.
    for (const t of tasks('F-0')) expect(songResult(t, null)).toBe('');
  });

  it('kvízy Finále neprozrazuje délka odpovědi, česky ani anglicky (DD-03)', () => {
    const fixed = LEVELS.filter((l) => l.id.startsWith('F')).flatMap((l) => partsOf(l).flatMap((p) => (p.quiz ?? []).filter((q): q is QuizQuestion => typeof q !== 'function')));
    expect(fixed).toHaveLength(5);
    for (const say of [(t: string) => t, (t: string) => EN[t]]) {
      const longest = fixed.filter((q) => q.options.every((o, k) => k === q.correct || say(o).length < say(q.options[q.correct]).length));
      expect(longest.map((q) => say(q.question)).length).toBeLessThanOrEqual(1);
    }
  });

  it('anglická ukázka kroku u zápisu rozkazu se vejde do dvou řádků bubliny (HD-03)', () => {
    // Na 1366 × 650 by třetí řádek (nad 170 znaků) zakryl tlačítko Udeř. Měřeno v prohlížeči.
    const fill = (key: string, ...v: (string | number)[]) => EN[key].replace(/\{(\d)\^?\}/g, (_, k) => String(v[Number(k)]));
    const reason = fill('Srdce bude držet {0}, ať drží cokoli', 12);
    const step = fill('Srdce drží {0} a má držet {1}. Vede tam třeba {2}: {3}. V knize je to {4}.', 6, 12, fill('Vlož {0}', 'C'), reason, '1C');
    expect(`${step} ${fill('{0} čtveřice má být {1}. Zvýrazněný krystal {2}.', EN['Pravá'], '1100', 'Put out')}`.length).toBeLessThanOrEqual(168);
  });

  it('moderní jméno zazní v komnatě, ne jen v Kodexu (DD-02)', () => {
    const said = (id: string) => JSON.stringify([getLevel(id), partsOf(getLevel(id)!).map((p) => p.quiz)]);
    for (const [id, re] of [['F-0', /registr/], ['F-1', /instrukce/], ['F-1', /operační kód/], ['F-1', /\(XOR\)/], ['F-2', /program/], ['F-3', /skok/], ['F-3', /smyčka/]] as const) expect(said(id), id).toMatch(re);
    expect(KODEX.find((e) => e.id === 'rozkaz')!.modern).toContain('(opcode)');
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
    // Kniha ale nelže: že má ještě jeden list, řekne už před první písní.
    expect(board(at('F-3', 0))).toContain('Poslední list knihy je slepený.');
    expect(board(at('F-3', 1))).not.toContain('Poslední list knihy je slepený.');
  });

  it('kniha rozkazů připomíná přetečení (DD-06)', () => {
    for (const [id, k] of [['F-1', 0], ['F-2', 3], ['F-3', 1]] as const) expect(board(at(id, k)), id).toContain('Co se nevejde, přeteče.');
  });

  it('F-3: pátý řádek je do prvního zpěvu zakrytý, pak ho hráč uvidí (HD-14)', () => {
    const g = at('F-3', 0);
    expect(board(g)).toContain('pod prachem');
    expect(board(g)).not.toMatch(/samý stín|(?<!\d)00/);
    g.sing();
    vi.advanceTimersByTime(600);
    expect(board(g)).toContain('pod prachem');
    vi.advanceTimersByTime(4000);
    expect(board(g)).not.toContain('pod prachem');
    expect(board(g)).toMatch(/00 samý stín/);
    // Čtečka slyší totéž, co se na desce odkrylo a zvýraznilo.
    expect(play(level('F-3'), 0, 'F-3').join('\n')).toContain('Zní 1, 2, 4, 8. Srdce utichlo. Přestalo na řádku 5: samý stín.');
  });

  it('F-0 ještě neukazuje, že řádek je oktáva', () => {
    const html = board(at('F-0', 0));
    expect(html).toContain('Přičti 3');
    expect(html).not.toContain('23');
  });

  it('F-3: možnosti se ukážou, až píseň dozní', () => {
    const g = at('F-3', 0);
    expect(board(g)).not.toContain('Řádky jsou ve špatném pořadí.');
    g.sing();
    vi.advanceTimersByTime(500);
    expect(g.playback).not.toBeNull();
    expect(board(g)).not.toContain('Řádky jsou ve špatném pořadí.');
    vi.advanceTimersByTime(4000);
    expect(g.playback).toBeNull();
    expect(board(g)).toContain('Řádky jsou ve špatném pořadí.');
    expect(g.moves).toBe(0);
  });

  it('F-3: po špatné možnosti zůstane fokus na ní, podruhé už nic nestojí', () => {
    const g = at('F-3', 0);
    g.sing();
    vi.advanceTimersByTime(4500);
    g.pick(2);
    const options = [...render(Song, { props: { game: g, pulse: 0 } }).body.matchAll(/<button[^>]*class="option[^>]*>/g)].map((m) => m[0]);
    expect(options.map((o) => / aria-disabled="true"/.test(o))).toEqual([false, false, true, false]);
    // Vypnuté tlačítko by o fokus přišlo a klávesnice by začínala od začátku stránky.
    expect(options.filter((o) => / disabled/.test(o))).toEqual([]);
    g.pick(2);
    expect([g.moves, g.state.mistakes]).toEqual([1, 1]);
  });

  it('F-3: prázdná vlastní píseň nesvítí jako řádek, na kterém Srdce přestalo', () => {
    const g = at('F-3', 2);
    const lit = () => (render(Song, { props: { game: g, pulse: 0 } }).body.match(/class="line[^"]* now[ "]/g) ?? []).length;
    expect(lit()).toBe(0);
    for (const bit of [0, 1, 2, 3, 4, 6]) g.toggle(bit);
    expect(lit()).toBe(0);
    g.sing();
    vi.advanceTimersByTime(4000);
    expect(lit()).toBe(1);
  });
});

describe('věty po chybě', () => {
  const state = (task: SongTask, patch: Partial<SongState>): SongState => ({ ...initSong({ tasks: [task] }), ...patch });
  const own = tasks('F-3')[2];
  const back = tasks('F-3')[1];
  const tip = (start: number, code: number): SongTask => ({ mode: 'tip', say: '', start, code });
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
    // KS-12: řádek, na kterém píseň opravdu skončila, i po skoku.
    ['neznámý rozkaz až po skoku', own, { lines: [0x63, 0x5f, 0x70] }, /Na řádku 3 je 70 a levý glyf 7 v knize nestojí/],
    ['skok na řádek, který píseň nemá', own, { lines: [0x5f, 0x69] }, /Řádek 9 píseň nemá/],
    ['levý glyf 0, který není Ticho', own, { lines: [0x03] }, /Na řádku 1 je 03\. Ticho je jen 00/],
    ['levý glyf 0 místo návratu', back, { lines: [0x11, 0x31, 0x31, 0x31, 0x01] }, /Na řádku 5 je 01\. Ticho je jen 00/],
    ['levý glyf 0 v F-2: Ticho hráč ještě nezná', tasks('F-2')[3], { lines: [0x12, 0x31, 0x03, 0x31] }, /Na řádku 3 je 03 a levý glyf 0 v knize nestojí/],
    // DD-16: typické omyly při čtení rozkazu.
    ['Zdvoj 2krát čtené jako krát 2', tip(3, 0x32), { tip: 6 }, /^Zdvoj 2krát znamená dvakrát po sobě: 3, 6, 12\.$/],
    ['Zdvoj 2krát s přetečením', tip(5, 0x32), { tip: 10 }, /5, 10, 20\. Co se nevejde, přeteče\.$/],
    ['Rozpul 2krát čtené jako děleno 2', tip(12, 0x42), { tip: 6 }, /^Rozpul 2krát znamená dvakrát po sobě: 12, 6, 3\.$/],
    ['Výluka počítaná jako sčítání', tip(9, 0x53), { tip: 12 }, /^Výluka nesčítá, převrací krystaly: 1001 podle 0011\./],
    ['Výluka počítaná jako sčítání s přetečením', tip(12, 0x56), { tip: 2 }, /^Výluka nesčítá, převrací krystaly: 1100 podle 0110\./],
    ['přetečení: hodnota se nevejde', tip(9, 0x31), { tip: 15 }, /^Zdvoj: vyjde 18, a to se do čtyř krystalů nevejde\. Co přeteče, je pryč\.$/],
    ['jiná chyba jen zopakuje knihu', tip(6, 0x25), { tip: 3 }, /Levý glyf 2 je Přičti, pravý 5\. Srdce drží 6 a 3 z toho nevyjde/],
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
    expect([g.state.heart, g.moves]).toEqual([3, 1]);
    g.undo();
    expect([g.state.heart, g.moves]).toEqual([7, 1]);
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

  it('se zklidněným pohybem zní píseň stejně rychle, poslech není animace (KS-17)', () => {
    const times = (calm: boolean) => {
      settings.reducedMotion = calm;
      const events: number[] = [];
      const g = at('F-3', 0, (e) => e.kind === 'song' && e.event.type === 'beat' && events.push(Date.now()));
      const t0 = Date.now();
      g.sing();
      vi.advanceTimersByTime(4000);
      return events.map((t) => t - t0);
    };
    const calm = times(true);
    expect(calm).toEqual(times(false));
    expect(calm).toHaveLength(4);
    expect(calm[3] - calm[0]).toBeGreaterThan(1000);
    settings.reducedMotion = false;
  });

  it('odchod z komnaty (dispose) zruší znějící píseň i pauzu po splněné úloze', () => {
    const events: GameEvent[] = [];
    const g = at('F-3', 0, (e) => events.push(e));
    g.sing();
    vi.advanceTimersByTime(700);
    g.dispose();
    const n = events.length;
    vi.advanceTimersByTime(8000);
    expect(events).toHaveLength(n);
    expect(g.playback).toBeNull();
  });

  it('epilog utne píseň, kterou si hráč pustil ve volné hře: dvě melodie nezní přes sebe', () => {
    const events: GameEvent[] = [];
    const g = at('F-3', 2, (e) => events.push(e));
    g.addLine();
    [0x5f, 0x61].forEach((code, k) => {
      if (g.state.at !== k) g.select(k);
      for (let bit = 0; bit < 8; bit++) if ((code >> bit) & 1) g.toggle(bit);
    });
    g.sing();
    vi.advanceTimersByTime(6000);
    expect(g.free).toBe(true);
    g.sing();
    vi.advanceTimersByTime(700);
    expect(g.playback).not.toBeNull();
    g.stop();
    const n = events.length;
    vi.advanceTimersByTime(6000);
    expect(events).toHaveLength(n);
    // Po návratu z epilogu si hráč může hrát dál.
    expect([g.free, g.ready]).toEqual([true, true]);
  });
});

describe('delší vlastní píseň je první krok, ne konec (HD-07)', () => {
  /** Vlastní píseň napsaná krystal po krystalu a zazpívaná. */
  const sung = (codes: number[], emit: (e: GameEvent) => void = () => {}) => {
    const g = at('F-3', 2, emit);
    write(g, codes);
    g.sing();
    vi.advanceTimersByTime(4000);
    return g;
  };
  const write = (g: SongGame, codes: number[]) => {
    while (g.state.lines.length < codes.length) g.addLine();
    while (g.state.lines.length > codes.length) g.dropLine();
    codes.forEach((code, k) => {
      if (g.state.at !== k) g.select(k);
      for (let bit = 0; bit < 8; bit++) if (((g.state.lines[k] ^ code) >> bit) & 1) g.toggle(bit);
    });
  };

  it('deska nabídne Zkusit kratší a Nechat takhle, Zpívej počká a Enter nic nepotvrdí', () => {
    const g = sung([0x1f, 0x10, 0x61]);
    expect(g.offered).toBe(true);
    expect(g.phase).toBe('play');
    const html = board(g);
    expect(html).toMatch(/Píseň sedí\. Jde to i kratší\. .*Zkusit kratší .*Nechat takhle/);
    expect(html).not.toMatch(/Zpívej/);
    const key = { key: 'Enter', ctrlKey: false, metaKey: false, altKey: false, target: null } as unknown as KeyboardEvent;
    vi.stubGlobal('HTMLButtonElement', class {});
    expect(puzzleKey(g, key)).toBe(false);
    vi.unstubAllGlobals();
  });

  it('Echo pochválí a naznačí, že jde kratší, čtečka slyší obě možnosti', () => {
    for (const [codes, n] of [[[0x1f, 0x10, 0x61], 'Tři řádky.'], [[0x1f, 0x10, 0x1f, 0x10, 0x61], 'Pět řádků.']] as const) expect(sung([...codes]).view.board.lines).toHaveLength(codes.length), expect(songOffer(codes.length)).toBe(`Srdce zpívá. ${n} Lumenité by hledali dál.`);
    const heardByReader: string[] = [];
    const ctx = { level: () => at('F-3', 2).level, echo: { say: (l: string[]) => heardByReader.push(...l) }, announce: (t: string) => heardByReader.push(t), pulse() {}, stepFx() {} } as unknown as LevelCtx;
    onSong(ctx, { type: 'offer', count: 3 }, sung([0x1f, 0x10, 0x61]).state);
    expect(heardByReader).toEqual(['Srdce zpívá. Tři řádky. Lumenité by hledali dál.', 'Srdce zpívá. Tři řádky. Lumenité by hledali dál. Vyber si: Zkusit kratší, nebo Nechat takhle.']);
  });

  it('Nechat takhle: komnata se otevře bez pečeti přesnosti', () => {
    const g = sung([0x1f, 0x10, 0x61]);
    g.keep();
    vi.advanceTimersByTime(2000);
    expect(g.phase).toBe('solved');
    expect(g.result!.seals).toEqual({ solved: true, skill: false, pure: true });
    expect(g.state.lines).toEqual([0x1f, 0x10, 0x61]);
  });

  it('Zkusit kratší a pak dva řádky: pečeť přesnosti zůstane', () => {
    const g = sung([0x1f, 0x10, 0x61]);
    g.shorter();
    expect(g.offered).toBe(false);
    write(g, [0x5f, 0x61]);
    g.sing();
    vi.advanceTimersByTime(6000);
    expect(g.phase).toBe('solved');
    expect(g.result!.seals.skill).toBe(true);
  });

  it('ukázka kroku od přijaté delší písně: jeden krok na stisk až ke dvěma řádkům', () => {
    const g = sung([0x1f, 0x10, 0x61]);
    for (let k = 0; k < 3; k++) g.useHint();
    expect(g.stepHint).toMatch(/Dotkni se Zkusit kratší\.$/);
    g.follow(g.hintTarget!);
    // Krok je hotový, další chce další stisk (R2).
    expect(g.hintLevel).toBe(2);
    expect(g.hintTarget).toBeNull();
    g.useHint();
    expect(g.stepHint).toMatch(/Uber řádek\.$/);
  });

  it('Zpět po Zkusit kratší vrací úpravy, ne rozhodnutí', () => {
    const g = sung([0x1f, 0x10, 0x61]);
    g.shorter();
    g.dropLine();
    g.undo();
    expect(g.state.lines).toEqual([0x1f, 0x10, 0x61]);
    expect(g.offered).toBe(false);
  });
});
