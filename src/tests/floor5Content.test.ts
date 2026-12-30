/**
 * Patro V, Archiv Hlasů, základní cesta V-0 až V-7 a Hlubší síně V-8 až V-15 (docs/PATRO-V.md): znak patra na glyfu, Znak na
 * dveřích (Oltář s glyfem), Šestnáct znaků a společný záznam Kodexu s I-13, Kniha znaků (Nápis
 * s knihou), Mozaika (barvy, obraz, hlas, krátký zápis), brána a Strážce schodů do Archivu.
 * Pravidla desky Mozaiky hlídá core/puzzles/mosaic.test.ts, řešitelnost content/levels.test.ts,
 * hru jen podle ukázky kroku stepHintPlaythrough.test.ts a texty texts.test.ts.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'svelte/server';
import Altar from '../ui/altar/Altar.svelte';
import Glyph from '../ui/Glyph.svelte';
import { ACT_V } from '../content/act5';
import {
  COLOR_CAPACITIES,
  FAST_CYCLES,
  LAST_SIZES,
  LETTERS,
  PICTURES,
  SIGN_LETTERS,
  VOICE_SAY,
  genV1Octave,
  genV2Write,
  genV3Mix,
  genV4Shelves,
  genV5Shelf,
  genV6Longer,
  genV6Runs,
  genV5Glyphs,
  genV5Measure,
  genV7Picture,
  genV7Shelf,
  genV7Voice,
  genV8,
  genV9,
  genV10,
  genV11Read,
  genV11Write,
  genV12,
  genV13,
  genV14,
  genV15Circles,
  genV15Tree,
  ESTIMATES,
  GARBLED,
  GATE_ADDRESS,
  HOOK_WORDS,
  estimateTask,
  gateWalk,
  utfWrite,
  lastShelf,
  paintPicture,
} from '../content/generators5';
import { qDecoder, qHalfAdder, qMux } from '../content/generators4';
import { ACTS, actOf, getLevel, hasBasicPath, hasDeepHalls, isAdvanced, partsOf } from '../content/levels';
import { KODEX } from '../content/kodex';
import { CASE_BIT, charName, charOf, codeOf } from '../core/ascii';
import { LIGHT_LEVELS, channelOf, measure, nearestLevel, waveAt, waveError, type Wave } from '../core/media';
import { bestShelf, codeStream, huffmanCost, isRight, initMosaic, lettersOn, octavesOf, plantBest, plantCost, runLengths, walkPath, type ChoiceTask, type DecodeTask, type DrawTask, type EstimateTask, type LevelsTask, type MixTask, type MosaicTask, type PlantTask, type RunsTask, type ShelfTask, type WalkTask } from '../core/puzzles/mosaic';
import { damaged, type FindTask, type HealerTask, type SortTask } from '../core/puzzles/healer';
import { bookSpot } from '../core/puzzles/inscription';
import { INDEX, bytesOf, charOnPage, isLead } from '../core/utf8';
import { bookHead, bookName } from '../game/words/inscriptionWords';
import { messageGlyph } from '../game/words/healerWords';
import { colorSum, colorWords, depthSum, lightSum, loadWords, mosaicWrong } from '../game/words/mosaicWords';
import { seeded } from '../core/random';
import { AltarGame } from '../game/archetypes/altarGame.svelte.ts';
import { LAYOUT } from '../game/progress/migrate';
import { glyphDoorStep } from '../game/words/altarWords';
import { isDeciphered } from '../game/words/text';
import { HealerGame } from '../game/archetypes/healerGame.svelte.ts';
import { InscriptionGame } from '../game/archetypes/inscriptionGame.svelte.ts';
import { MosaicGame } from '../game/archetypes/mosaicGame.svelte.ts';
import type { GameEvent } from '../game/archetypes/baseGame.svelte.ts';
import { Echo } from '../game/echo.svelte.ts';
import * as sound from '../audio/sound';
import Mixer from '../ui/mosaic/Mixer.svelte';
import Shelf from '../ui/mosaic/Shelf.svelte';
import { onHealer } from '../ui/screens/level/healerEvents';
import { onMosaic } from '../ui/screens/level/mosaicEvents';
import { presentedTask, writeDemandLine } from '../ui/screens/level/inscriptionEvents';
import { freshFlags, type LevelCtx } from '../ui/screens/level/context';
import Inscription from '../ui/inscription/Inscription.svelte';
import { altarNextLine } from '../ui/screens/level/altarEvents';
import type { AltarLevel, HealerLevel, InscriptionLevel, MixedLevel, MosaicLevel, PuzzleLevel, QuizQuestion } from '../content/types';

const SEEDS = Array.from({ length: 200 }, (_, k) => k + 1);

/** Echo z posledního hear(): co má právě v bublině. */
let heard: Echo | undefined;
/** Odehraje část se skutečnou obsluhou komnaty a vrátí, co Echo řeklo a co slyšela čtečka. */
function hear(level: PuzzleLevel, act: (game: MosaicGame | HealerGame) => void): { said: string[]; announced: string[] } {
  const said: string[] = [];
  const announced: string[] = [];
  const echo = new Echo();
  heard = echo;
  const say = echo.say.bind(echo);
  const add = echo.add.bind(echo);
  echo.say = (lines, tone) => {
    said.push(...lines);
    say(lines, tone);
  };
  echo.add = (lines) => {
    said.push(...lines);
    add(lines);
  };
  const none = () => {};
  const ctx: LevelCtx = {
    level: () => game.level, bits: () => 8, echo, readOn: none, announce: (t) => announced.push(t), words: String, failFx: none, stepFx: none, puff: none,
    centerOf: () => ({ x: 0, y: 0 }), stage: () => undefined, pulse: none, wobble: none, said: freshFlags(),
  };
  const emit = (e: GameEvent) => {
    if (e.kind === 'mosaic') onMosaic(ctx, e.event, e.state);
    if (e.kind === 'healer') onHealer(ctx, e.event, e.state);
  };
  const game = level.kind === 'healer' ? new HealerGame(level, emit) : new MosaicGame(level as MosaicLevel, emit);
  act(game);
  return { said, announced };
}

/** Odchylka záznamu zvuku, když se vlna složí podle vzorkovací věty (periodické okno), ne rovnými čarami. */
function bandlimitedError(w: Wave, count: number, bits: number): number {
  const heights = measure(w, count, 2 ** bits).map((h) => h / (2 ** bits - 1));
  const N = 480;
  let sum = 0;
  for (let k = 0; k < N; k++) {
    const v = heights.reduce((acc, h, i) => {
      const x = Math.PI * ((k / N) * count - i);
      return acc + h * (Math.abs(Math.sin(x / count)) < 1e-9 ? 1 : Math.sin(x) / (count * Math.tan(x / count)));
    }, 0);
    sum += Math.abs(waveAt(w, k / N) - v);
  }
  return sum / N;
}

/** Nejkratší zpráva přes všechny tvary stromu hrubou silou: délky kódů, které strom dovolí (součet 2^−délka je 1). */
function shortestTree(counts: readonly number[]): number {
  const sorted = [...counts].sort((a, b) => b - a);
  let best = Infinity;
  const go = (k: number, from: number, room: number, cost: number) => {
    if (k === sorted.length) {
      if (room === 0) best = Math.min(best, cost);
      return;
    }
    for (let len = from; len < sorted.length; len++) if (2 ** -len <= room) go(k + 1, len, room - 2 ** -len, cost + len * sorted[k]);
  };
  go(0, 1, 1, 0);
  return best;
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});
const V0 = getLevel('V-0') as AltarLevel;
const V1 = getLevel('V-1') as MixedLevel;
const [glyphPart, octavePart] = V1.parts as InscriptionLevel[];
const hasLetter = (v: number) => v >> 4 >= 10 || (v & 15) >= 10;

describe('patro V v observatoři', () => {
  it('je páté patro, jeho glyfy mají znak 64 a postup má rozvržení 6', () => {
    expect(ACTS[4]).toBe(ACT_V);
    expect(ACT_V.glyphBase).toBe(64);
    expect(actOf('V-1')).toBe(ACT_V);
    expect(LAYOUT).toBeGreaterThanOrEqual(6);
    expect(hasBasicPath(ACT_V) && hasDeepHalls(ACT_V)).toBe(true);
    expect(ACT_V.levels.map((l) => l.id)).toEqual(Array.from({ length: 16 }, (_, k) => `V-${k}`));
  });

  it('znak patra uprostřed glyfu: tři řádky zápisu, strany beze změny', () => {
    const archive = render(Glyph, { props: { value: 64 + 0b1010 } }).body;
    expect(archive).toMatch(/class="lit script\b/);
    // Svítí horní a dolní strana (1010), znak patra je navíc.
    expect(archive.match(/<path d="[^"]*" class="[^"]*\blit\b/g)).toHaveLength(2);
    // Starší patra mají svůj znak dál: Hlubina čtvereček, Zahrada kosočtverec.
    expect(render(Glyph, { props: { value: 48 + 1 } }).body).toContain('gear');
    expect(render(Glyph, { props: { value: 32 } }).body).toContain('diamond');
    expect(render(Glyph, { props: { value: 0 } }).body).not.toContain('script');
  });

  it('Strážce schodů do Archivu se ptá na základní cestu Hlubiny', () => {
    expect(ACT_V.review).toEqual([qHalfAdder, qMux, qDecoder]);
  });
});

describe('V-0 Znak na dveřích', () => {
  it('nultá komnata: Oltář s glyfem, tři znaky, bez kvízu a Kodexu', () => {
    expect(V0.kind).toBe('altar');
    expect(V0.presentation.glyphDoor).toBe(true);
    expect(V0.config.bits).toBe(4);
    expect(V0.config.goal).toEqual({ kind: 'pattern', targets: [0b1000, 0b0011, 0b1101] });
    expect(V0.quiz).toBeUndefined();
    expect(V0.kodex).toBeUndefined();
    // Váhy ani číslice komnata neukazuje: pořadí stran hráč objeví dotykem.
    expect(V0.presentation.showDigits).toBe(false);
    expect(V0.config.reveal).toBe('never');
  });

  it('deska: dveře a glyf z krystalů vedle sebe, čtečka slyší strany', () => {
    const game = new AltarGame(V0, () => {});
    let html = render(Altar, { props: { game, pulse: 0 } }).body;
    expect(html).toContain('aria-label="Glyf na dveřích: svítí horní strana"');
    expect(html).toContain('aria-label="Glyf z krystalů: nesvítí žádná strana"');
    // Levý krystal kreslí horní stranu.
    game.toggle(3);
    html = render(Altar, { props: { game, pulse: 0 } }).body;
    expect(game.state.step).toBe(1);
    expect(html).toContain('aria-label="Glyf na dveřích: svítí dolní a levá strana"');
  });

  it('ukázka kroku jmenuje stranu, kterou zvýrazněný krystal kreslí', () => {
    expect(glyphDoorStep(3, false)).toBe('Na dveřích svítí horní strana a kreslí ji zvýrazněný krystal. Zvýrazněný krystal rozsviť.');
    expect(glyphDoorStep(0, true)).toBe('Na dveřích levá strana nesvítí a kreslí ji zvýrazněný krystal. Zvýrazněný krystal zhasni.');
    const game = new AltarGame(V0, () => {});
    for (let k = 0; k < 3; k++) game.useHint();
    expect(game.hintTarget).toBe(3);
    expect(game.stepHint).toBe(glyphDoorStep(3, false));
  });

  it('po přijatém znaku čtečka uslyší další dveře slovy stran', () => {
    expect(altarNextLine(V0.config, 0b0011, false, 0b1000, true)).toBe('Přijato. Na dalších dveřích svítí dolní a levá strana.');
  });
});

describe('V-1 Šestnáct znaků', () => {
  it('dvě části: jeden glyf, pak oktáva dvěma glyfy', () => {
    expect(V1.kind).toBe('mixed');
    expect(V1.parts.map((p) => [p.kind, p.title])).toEqual([
      ['inscription', 'Jeden glyf'],
      ['inscription', 'Oktáva'],
    ]);
    expect(glyphPart.config).toMatchObject({ bits: 4, radix: 16 });
    expect(octavePart.config).toMatchObject({ bits: 8, radix: 16 });
  });

  it('jeden glyf: nejdřív číslice, pak písmena A až F; váhy svítí ve dvou prvních úlohách', () => {
    const values = glyphPart.config.tasks.map((t) => t.value);
    expect(values.slice(0, 2).every((v) => v <= 9)).toBe(true);
    expect(values.slice(2).every((v) => v >= 10)).toBe(true);
    expect(new Set(glyphPart.config.tasks.map((t) => t.dir))).toEqual(new Set(['read', 'write']));
    expect(glyphPart.presentation.fade).toEqual({ weights: 2 });
    // Replika po první úloze ukazuje na dveře komnaty se stejným glyfem.
    expect(values[0]).toBe(5);
    expect(glyphPart.echo.step?.[0]).toContain('I-5');
  });

  it('zkratka Glyfy znám: s přeloženým glyfem přeskočí jeden glyf, s Dvojznakem z I-14 i oktávu; otázky zůstanou', () => {
    expect(glyphPart.presentation.knownBoard).toEqual({ kodex: 'glyf' });
    expect(octavePart.presentation.knownBoard).toEqual({ kodex: 'dvojznak' });
    expect(getLevel('I-14')!.kodex).toBe('dvojznak');
    const events: GameEvent[] = [];
    const game = new InscriptionGame(octavePart, (e) => events.push(e));
    game.skip();
    expect(game.phase).toBe('quiz');
    expect(events).toEqual([]);
    while (game.phase === 'quiz') {
      game.answer(game.question!.correct);
      game.continueQuiz();
    }
    expect(game.result).toMatchObject({ moves: 0, par: 0, quizMistakes: 0, seals: { skill: true, pure: true } });
  });

  it('společný záznam Kodexu s Řečí glyfů: přeloží i nečitelné glyfy z I-5', () => {
    expect(V1.kodex).toBe('glyf');
    expect(getLevel('I-13')!.kodex).toBe('glyf');
    // Glyf záznamu zůstává glyf I-13, kde je záznam doma.
    expect(KODEX.find((e) => e.id === 'glyf')!.glyph).toBe(13);
    const i5 = getLevel('I-5')!;
    expect(i5.kind !== 'mixed' && i5.echo.intro.join(' ')).toContain('{{glyfy|glyf}}');
  });

  it('losovaná oktáva: čtení a zápis střídavě, dvakrát s písmenem a jednou jen číslice', () => {
    expect(octavePart.generate).toBe(genV1Octave);
    for (const s of SEEDS) {
      const cfg = genV1Octave(seeded(s));
      expect(cfg).toMatchObject({ bits: 8, radix: 16 });
      expect(cfg.tasks.map((t) => t.dir)).toEqual(['read', 'write', 'read']);
      expect(cfg.tasks.filter((t) => hasLetter(t.value))).toHaveLength(2);
      expect(new Set(cfg.tasks.map((t) => t.value)).size).toBe(3);
    }
    // Pevné zadání (ukázka v datech) splňuje totéž.
    expect(octavePart.config.tasks.filter((t) => hasLetter(t.value))).toHaveLength(2);
  });

  it('kvíz: proč šestnáct glyfů (why u každé špatné možnosti) a oktáva dvěma glyfy', () => {
    const quiz = partsOf(V1).flatMap((p) => p.quiz ?? []);
    expect(quiz).toHaveLength(2);
    const sixteen = quiz[0] as QuizQuestion;
    expect(sixteen.options[sixteen.correct]).toContain('2⁴ = 16');
    expect(sixteen.why).toHaveLength(4);
    sixteen.why!.forEach((w, k) => (k === sixteen.correct ? expect(w).toBe('') : expect(w.length).toBeGreaterThan(20)));
  });
});

/** Část smíšené komnaty podle pořadí. */
const part = <T,>(id: string, k: number): T => (getLevel(id) as MixedLevel).parts[k] as unknown as T;
/** Slova, která úlohy s knihou dají dohromady. */
const spelled = (l: { config: InscriptionLevel['config'] }): string => l.config.tasks.map((t) => charOf(t.value)).join('');

describe('V-2 Kniha znaků', () => {
  const [read, write, flip] = [0, 1, 2].map((k) => part<InscriptionLevel>('V-2', k));

  it('kniha je tabulka ASCII: řádek je levý glyf, sloupec pravý', () => {
    expect(charOf(0x45)).toBe('E');
    expect(codeOf('e') ^ codeOf('E')).toBe(1 << CASE_BIT);
    expect(charOf(0x07)).toBeNull();
    expect(charOf(0x7f)).toBeNull();
    expect(charName(0x20)).not.toBe(' ');
  });

  it('čte se ECHO, zapisuje značka police, mění se velikost písmen: osm úloh (HD-04)', () => {
    expect(spelled(read)).toBe('ECHO');
    expect(read.config.tasks.every((t) => t.dir === 'read')).toBe(true);
    expect(spelled(write)).toBe('K7');
    expect(spelled(flip)).toBe('hE');
    expect([read, write, flip].flatMap((p) => p.config.tasks)).toHaveLength(8);
    // Změna velikosti je jediný krystal, pořád tentýž.
    for (const t of flip.config.tasks) expect(t.dir === 'write' && (t.from ?? 0) ^ t.value).toBe(1 << CASE_BIT);
  });

  it('losovaný zápis: písmeno a číslice; písmeno není glyf, ať značku nikdo nečte jako dva glyfy', () => {
    for (const c of SIGN_LETTERS) expect(c).toMatch(/^[G-Z]$/);
    for (const s of SEEDS) expect(spelled({ config: genV2Write(seeded(s)) })).toMatch(/^[G-Z][1-9]$/);
    // Číslice se losuje, takže závěr o sedmičce musí být příklad, ne řeč o značce, kterou hráč zapsal.
    expect(write.echo.solved.join(' ')).toMatch(/[Tt]řeba sedmička/);
  });

  it('jméno Echa zazní jinak než v Tajné řeči a platí i pro hráče, který ji neprošel (HD-28)', () => {
    const secret = JSON.stringify(getLevel('III-13')!.echo);
    for (const line of read.echo.solved) {
      expect(secret).not.toContain(line);
      expect(line).not.toMatch(/zase|znovu|šifr/i);
    }
  });

  it('čtečka: nápis žádá číslici, ne „číslice“', () => {
    expect(writeDemandLine(write, codeOf('7'), 1)).toBe('Nápis žádá číslici 7.');
    expect(writeDemandLine(write, codeOf('K'))).toBe('Nápis žádá velké K.');
    expect(charName(0x20, 'acc')).toBe('mezeru');
  });

  it('jediný dotek stačí: hra úlohu přijme a další písmeno začne v opačné velikosti', () => {
    const game = new InscriptionGame(flip, () => {});
    expect(game.mask).toBe(codeOf('H'));
    game.toggle(CASE_BIT);
    if (game.step === 0) game.confirm();
    expect(game.step).toBe(1);
    expect(game.mask).toBe(codeOf('e'));
    expect(game.state.mistakes).toBe(0);
    expect(game.par).toBe(flip.config.tasks.length * game.moves);
  });

  it('kolo píše znak strojovým písmem: písmo nápisů kreslí malá písmena jako velká', () => {
    const html = render(Inscription, { props: { game: new InscriptionGame(flip, () => {}), pulse: 0, onNudge: () => {} } }).body;
    expect(html).toMatch(/class="value inlaid[^"]*\bletter\b[^"]*">[\s\S]{0,40}a/);
  });

  it('deska ukáže knihu a jméno Echa přeloží i Tajná řeč, i Kniha znaků', () => {
    const html = render(Inscription, { props: { game: new InscriptionGame(read, () => {}), pulse: 0, onNudge: () => {} } }).body;
    expect(html).toContain('Kniha znaků');
    const i0 = getLevel('I-0')!;
    expect(i0.echo.intro.join(' ')).toContain('{{Echo|sifra,kniha}}');
    for (const known of ['sifra', 'kniha']) expect(isDeciphered('sifra,kniha', (id) => id === known)).toBe(true);
    expect(isDeciphered('sifra,kniha', () => false)).toBe(false);
    expect(getLevel('V-2')!.kodex).toBe('kniha');
  });
});

describe('V-3 až V-6: záznam čísly', () => {
  it('barvy: první se míchá žlutá, poslední naslepo, vždycky ze tří různých světel; okem jen nic, půl a naplno', () => {
    for (const s of SEEDS) {
      const tasks = genV3Mix(seeded(s)).tasks as MixTask[];
      expect(tasks.map((t) => !!t.blind)).toEqual([false, false, true]);
      expect(tasks[0].value).toBe(0xffff00);
      for (const t of tasks.slice(1)) expect(new Set([0, 1, 2].map((k) => channelOf(t.value, k))).size).toBe(3);
      expect([0, 1, 2].map((k) => channelOf(tasks[1].value, k)).sort((a, b) => a - b)).toEqual([0x00, 0x88, 0xff]);
      expect(tasks[2].value).not.toBe(tasks[1].value);
      // Zadání okem barvu slovy neprozradí, poslepu ji slovy žádá (HD-17).
      expect(tasks[1].say).not.toContain('naplno');
      expect(tasks[2].say).toContain(colorWords(tasks[2].value));
    }
  });

  it('míchání okem: nastavená síla platí za nejbližší z pěti, takže cíl sedí právě jedním způsobem (HD-17)', () => {
    for (let v = 0; v < 256; v++) expect(LIGHT_LEVELS.filter((l) => l === nearestLevel(v))).toHaveLength(1);
    const task: MixTask = { mode: 'mix', say: '', value: 0xff8800 };
    const st = initMosaic({ tasks: [task] });
    for (const near of [0xff8800, 0xf08000, 0xf5900f]) expect(isRight(task, { ...st, color: near }), near.toString(16)).toBe(true);
    for (const far of [0xcc8800, 0xff4400, 0xffcc00, 0xff8844]) expect(isRight(task, { ...st, color: far }), far.toString(16)).toBe(false);
  });

  it('míchání okem: barvu slovy řekne tlačítko, druhá nápověda i čtečka, poslepu dlaždice není', () => {
    const level = { ...part<MosaicLevel>('V-3', 1) };
    const game = new MosaicGame(level, () => {});
    const task = level.config.tasks[0] as MixTask;
    const html = render(Mixer, { props: { game, task, board: game.state, done: false } }).body;
    expect(html).toContain('aria-label="Dlaždice: červená naplno, zelená naplno, modrá nic"');
    expect(html).toMatch(/aria-expanded="false"[^>]*>Popsat slovy/);
    expect(html).not.toContain('<p>Červená naplno');
    expect(game.taskHints![1]).toContain('červená naplno, zelená naplno, modrá nic');
    const blind = level.config.tasks[2] as MixTask;
    expect(render(Mixer, { props: { game, task: blind, board: game.state, done: false } }).body).not.toContain('Dlaždice');
    const said = hear(level, (g) => {
      (g as MosaicGame).setColor(task.value);
      (g as MosaicGame).confirm();
    });
    expect(said.announced.join(' ')).toContain('Barva dlaždice: červená nic, zelená půl, modrá naplno.');
  });

  it('míchání okem: ukázka kroku dá jeden krok na stisk, i když hráč trefí jen nejbližší sílu (R2, HD-17)', () => {
    const game = new MosaicGame({ ...part<MosaicLevel>('V-3', 1) }, () => {});
    for (let k = 0; k < 3; k++) game.useHint();
    expect(game.hintTarget).toEqual({ channel: 0, value: 0xff });
    // Levý glyf F, pravý ještě 0: F0 už platí za naplno, další světlo ale chce další stisk.
    game.setColor(0xf00000);
    expect(game.hintLevel).toBe(2);
    expect(game.hintTarget).toBeNull();
    game.useHint();
    expect(game.hintTarget).toEqual({ channel: 1, value: 0xff });
  });

  it('míchání okem: čtečka slyší barvu první dlaždice slovy hned na začátku části (HD-17)', () => {
    const level = part<MosaicLevel>('V-3', 1);
    expect(presentedTask(level)).toBe('Namíchej barvu třemi světly. Barva dlaždice: červená naplno, zelená naplno, modrá nic.');
    // Ostatní části Mozaiky ohlásí zadání jako dřív.
    expect(presentedTask(part<MosaicLevel>('V-3', 0))).toBe('Podle kódu poznej barvu.');
  });

  it('obraz: písmena mají osm řádků, v dolní polovině je co kreslit a zrcadlem horní se uhodnout nedá (HD-31)', () => {
    for (const [letter, rows] of Object.entries(LETTERS)) {
      expect(rows, letter).toHaveLength(8);
      expect(rows.slice(4).some((r) => r > 0), letter).toBe(true);
      const drawn = rows.slice(0, 7);
      expect([...drawn].reverse(), letter).not.toEqual(drawn);
    }
  });

  it('police: měkký obraz chce odstíny, kresba mřížku', () => {
    for (const s of SEEDS.slice(0, 20)) {
      const [soft, sharp, soft2] = genV4Shelves(seeded(s)).tasks as ShelfTask[];
      // Po prvním obrazu mluví Echo o mlze.
      expect(soft.record).toEqual({ kind: 'picture', scene: 'mesic' });
      // Závěr říká „police je přesně plná“.
      expect(octavesOf(soft2.record, soft2.sizes[bestShelf(soft2).size], soft2.depths[bestShelf(soft2).depth])).toBe(soft2.capacity);
      expect(soft.depths[bestShelf(soft).depth]).toBeGreaterThan(1);
      expect(sharp.sizes[bestShelf(sharp).size]).toBe(32);
      expect(sharp.depths[bestShelf(sharp).depth]).toBe(1);
      expect(soft2.depths[bestShelf(soft2).depth]).toBeGreaterThan(1);
      expect([soft.hidden, sharp.hidden, soft2.hidden]).toEqual([undefined, true, true]);
    }
  });

  it('police řekne očima, kolik odstínů nebo výšek zvolené krystaly rozliší (DD-15)', () => {
    const [soft] = genV4Shelves(seeded(1)).tasks as ShelfTask[];
    const [, fast] = genV5Shelf(seeded(1)).tasks as ShelfTask[];
    expect([1, 2, 4].map((d) => depthSum(soft, d))).toEqual(['1 krystal na bod: 2 odstíny', '2 krystaly na bod: 2 · 2 = 4 odstíny', '4 krystaly na bod: 2 · 2 · 2 · 2 = 16 odstínů']);
    expect(depthSum(fast, 4)).toBe('4 krystaly na měření: 2 · 2 · 2 · 2 = 16 výšek');
    const game = new MosaicGame({ ...part<MosaicLevel>('V-4', 2) }, () => {});
    expect(render(Shelf, { props: { game, task: soft, board: { ...game.state, depth: 2 }, done: false } }).body).toContain('2 · 2 · 2 · 2 = 16 odstínů');
  });

  it('rychlá vlna: jediná správná volba je 32 po 2 krystalech, ať se měření spojí rovně, nebo podle vzorkovací věty (DD-01)', () => {
    const shelves = [
      ...SEEDS.map((s) => genV5Shelf(seeded(s)).tasks[1] as ShelfTask),
      ...SEEDS.map((s) => genV7Voice(seeded(s)).tasks[1] as ShelfTask),
      part<MosaicLevel>('V-5', 1).config.tasks[1] as ShelfTask,
      part<MosaicLevel>('V-7', 2).config.tasks[1] as ShelfTask,
    ];
    const waves = new Map(shelves.map((t) => [JSON.stringify(t.record), t]));
    let fast = 0;
    for (const t of waves.values()) {
      const wave = (t.record as { wave: Wave }).wave;
      const choices = t.sizes.flatMap((size) => t.depths.map((depth) => ({ size, depth }))).filter((c) => (c.size * c.depth) / 8 <= t.capacity);
      const quick = wave.cycles > 2;
      if (quick) fast++;
      expect(quick ? FAST_CYCLES : [2]).toContain(wave.cycles);
      const best = bestShelf(t);
      expect([t.sizes[best.size], t.depths[best.depth]]).toEqual(quick ? [32, 2] : [16, 4]);
      for (const error of [waveError, bandlimitedError]) {
        const [first, second] = choices.map((c) => ({ ...c, e: error(wave, c.size, c.depth) })).sort((a, b) => a.e - b.e);
        expect([first.size, first.depth], `${error.name} ${JSON.stringify(wave)}`).toEqual(quick ? [32, 2] : [16, 4]);
        // U rychlé vlny je druhá nejlepší aspoň dvakrát horší, na metrice tedy nezáleží.
        if (quick) expect(second.e / first.e).toBeGreaterThan(2);
      }
    }
    expect(fast).toBeGreaterThanOrEqual(4);
  });

  it('police s rychlou vlnou odmítne řídké měření podle pravidla komnaty (DD-01)', () => {
    const task = part<MosaicLevel>('V-5', 1).config.tasks[1] as ShelfTask;
    const st = { ...initMosaic({ tasks: [task] }), size: 1, depth: 1 };
    expect(mosaicWrong(task, st)).toBe('Vejde se, ale jde to věrněji. Vlna kmitne 9krát, takže chce víc než 18 měření (vzorků). Až pak se ptej na jemné výšky.');
  });

  it('krátký zápis: první řada má tři úseky, tedy dvanáct krystalů, o kterých mluví Echo', () => {
    for (const s of SEEDS) expect(runLengths((genV6Runs(seeded(s)).tasks[0] as RunsTask).cells)).toHaveLength(3);
    expect(part<MosaicLevel>('V-6', 0).echo.step![0]).toContain('Dvanáct krystalů');
  });

  it('ztrátový zápis je police se dvěma páčkami, ne výběr z hotových odpovědí (HD-18)', () => {
    const level = part<MosaicLevel>('V-6', 1);
    const drawn = SEEDS.map((s) => genV6Longer(seeded(s)).tasks);
    for (const tasks of [level.config.tasks, ...drawn]) {
      expect(tasks.map((t) => t.mode)).toEqual(['choice', 'choice', 'shelf']);
      const task = tasks[2] as ShelfTask;
      expect(task.record).toEqual({ kind: 'color' });
      expect(COLOR_CAPACITIES).toContain(task.capacity);
      expect(task.say).toContain(`Police unese ${task.capacity}.`);
      // Závěr části mluví o jasu, který zůstal, a barvě, která zhrubla: jiné řešení los dát nesmí.
      const best = bestShelf(task);
      expect([task.sizes[best.size], task.depths[best.depth]]).toEqual([1, 2]);
      // Nejde jen potvrdit: začíná se nejhrubším záznamem.
      expect(isRight(task, initMosaic({ tasks: [task] }))).toBe(false);
    }
    expect(new Set(drawn.map((t) => (t[2] as ShelfTask).capacity)).size).toBe(COLOR_CAPACITIES.length);
    expect(level.echo.complete).toContain('Jas zůstal, jen barva zhrubla');
  });

  it('barevný obraz: police rozepíše velikost na jas a barvu a páčky řeknou, odkud se vzala (DD-17)', () => {
    const level = part<MosaicLevel>('V-6', 1);
    const task = level.config.tasks[2] as ShelfTask;
    expect([1, 2].map(lightSum)).toEqual(['Jedna oktáva na každý bod: 256 oktáv', 'Jedna oktáva na čtyři body: 64 oktáv']);
    expect([1, 2, 4].map(colorSum)).toEqual(['Dvě oktávy na každý bod: 2 · 256 = 512 oktáv', 'Dvě oktávy na čtyři body: 2 · 64 = 128 oktáv', 'Dvě oktávy na šestnáct bodů: 2 · 16 = 32 oktáv']);
    expect(loadWords(task, 1, 2)).toBe('jas 256 + barva 128 = 384 oktáv');
    const game = new MosaicGame({ ...level }, () => {});
    const show = (size: number, depth: number, done = false) => render(Shelf, { props: { game, task, board: { ...game.state, step: 2, size, depth }, done } }).body;
    const whole = show(1, 2);
    expect(whole).toContain('Záznam: jas 256 + barva 512 = 768 oktáv. Police unese 400, nevejde se.');
    expect(whole).toContain('aria-label="Předloha: barevná krajina s věží a sluncem"');
    expect(whole).toContain('aria-label="Záznam: jas pro každý bod, barva pro každý bod. Od předlohy se neliší."');
    expect(whole.match(/aria-pressed="true"/g)).toHaveLength(2);
    expect(whole.match(/>(každý bod|blok \d × \d)<\/button>/g)).toHaveLength(5);
    // Co se s obrazem stalo, řekne čtečce i živá oblast police, nejen popisek obrázku.
    expect(whole.slice(whole.indexOf('role="status"'))).toContain('Od předlohy se neliší.');
    const best = show(1, 1);
    expect(best).toContain('Záznam: jas 256 + barva 128 = 384 oktáv. Police unese 400.');
    expect(best).toContain('barva po blocích 2 × 2. Hrany zůstaly, barva kolem nich trochu přetéká."');
    expect(best).toContain('2 · 64 = 128 oktáv');
    expect(show(0, 0)).toContain('jas po blocích 2 × 2, barva po blocích 4 × 4. Hrany se rozpadly."');
  });

  it('barevný obraz: každá špatná volba dostane vlastní důvod a ukázka kroku vede ke správné', () => {
    const task = part<MosaicLevel>('V-6', 1).config.tasks[2] as ShelfTask;
    const wrong = (size: number, depth: number) => mosaicWrong(task, { ...initMosaic({ tasks: [task] }), size, depth });
    expect(wrong(1, 2)).toBe('Nevejde se. Jas 256 + barva 512 = 768 oktáv. Police unese 400 oktáv.');
    expect(wrong(0, 2)).toBe('Nevejde se. Jas 64 + barva 512 = 576 oktáv. Police unese 400 oktáv.');
    expect(wrong(1, 0)).toBe('Vejde se a na polici ještě zbývá místo. Barva může být jemnější.');
    for (const depth of [0, 1]) expect(wrong(0, depth)).toBe('Vejde se, ale hrany se rozpadly. Porovnej věž a slunce s předlohou. Drží hrany jas, nebo barva?');

    const game = new MosaicGame({ ...part<MosaicLevel>('V-6', 1), config: { tasks: [task] } }, () => {});
    for (let k = 0; k < 3; k++) game.useHint();
    expect(game.hintTarget).toEqual({ param: 'size', choice: 1 });
    expect(game.stepHint).toBe('Oko pozná hlavně jas, a proto má mít každý bod svůj. Jas 256 + barva 128 = 384 oktáv. To police unese. Zvol jas pro každý bod.');
    game.choose('size', 1);
    expect(game.hintLevel).toBe(2);
    game.useHint();
    expect(game.stepHint).toBe('Oko pozná hlavně jas, a proto má mít každý bod svůj. Jas 256 + barva 128 = 384 oktáv. To police unese. Zvol barvu po blocích 2 × 2.');
    game.choose('depth', 1);
    expect(game.settledHint).toBe('Věrnější záznam se na polici nevejde. Stačí uložit.');
    game.undo();
    expect(game.state.depth).toBe(0);
    game.choose('depth', 1);
    game.confirm();
    expect(game.state).toMatchObject({ complete: true, mistakes: 0, moves: 1 });
    expect(game.par).toBe(1);
  });

  it('jeden tah rukou přes víc sloupců vrátí jediné Zpět (HD-30)', () => {
    const game = new MosaicGame({ ...part<MosaicLevel>('V-5', 0) }, () => {});
    game.set(0, 5);
    game.startStroke();
    for (const [k, v] of [[0, 4], [1, 6], [2, 7], [2, 6], [3, 3]]) game.set(k, v);
    game.endStroke();
    expect(game.state.values.slice(0, 4)).toEqual([4, 6, 6, 3]);
    game.undo();
    expect(game.state.values.slice(0, 4)).toEqual([5, 0, 0, 0]);
    game.set(1, 2);
    game.undo();
    expect(game.state.values.slice(0, 4)).toEqual([5, 0, 0, 0]);
  });

  it('tah rukou skončí i s úlohou: potvrzení uprostřed tahu nevezme další úloze Zpět (HD-30)', () => {
    const game = new MosaicGame({ ...part<MosaicLevel>('V-7', 2) }, () => {});
    const { target } = game.level.config.tasks[0] as LevelsTask;
    // Prst ještě leží na desce, ale hráč potvrdí Enterem: deska zmizí a konec tahu už nepřijde.
    game.startStroke();
    target.forEach((v, k) => game.set(k, v));
    game.confirm();
    vi.advanceTimersByTime(1500);
    expect(game.step).toBe(1);
    game.choose('size', 1);
    game.choose('depth', 1);
    game.undo();
    expect([game.state.size, game.state.depth]).toEqual([1, 0]);
    game.undo();
    expect([game.state.size, game.state.depth]).toEqual([0, 0]);
  });

  it('hlas: osm měření, výšky se nevejdou mimo sloupec a nejsou všechny stejné', () => {
    for (const s of SEEDS) {
      for (const t of [...genV5Measure(seeded(s)).tasks, ...genV5Glyphs(seeded(s)).tasks] as LevelsTask[]) {
        expect(t.target).toHaveLength(8);
        expect(Math.min(...t.target)).toBeGreaterThanOrEqual(0);
        expect(Math.max(...t.target)).toBeLessThan(t.levels);
        expect(new Set(t.target).size).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('měření vlny: v žádném sloupci neprochází uprostřed mezi dvěma výškami, kde by rozhodlo zaokrouhlení', () => {
    const tasks = [...SEEDS.flatMap((s) => genV5Measure(seeded(s)).tasks), ...partsOf(getLevel('V-5')!).flatMap((p) => (p as MosaicLevel).config.tasks)] as LevelsTask[];
    const waves = tasks.filter((t) => t.mode === 'levels' && t.wave);
    expect(waves.length).toBeGreaterThan(SEEDS.length);
    for (const t of waves) {
      for (let k = 0; k < 8; k++) {
        const v = waveAt(t.wave!, k / 8) * (t.levels - 1);
        expect(Math.abs(v - Math.floor(v) - 0.5), `${JSON.stringify(t.wave)}, ${k + 1}. sloupec`).toBeGreaterThan(0.15);
      }
    }
  });

  it('nápovědy radí k úloze na obrazovce, ne k jiné úloze téže části', () => {
    // Dvě volby se ptají na různé věci, a tak u nich rozhoduje zadání. U police to, co na ní leží, u kreslení a výšek předloha.
    const kindOf = (t: MosaicTask | HealerTask): string => {
      if (t.mode === 'choice') return t.say.replace(/\d+/g, '#');
      if (t.mode === 'shelf') return `${t.mode} ${t.record.kind}`;
      if (t.mode === 'draw') return `${t.mode} ${t.from}`;
      return t.mode === 'levels' ? `${t.mode} ${t.wave ? 'vlna' : 'glyfy'}` : t.mode;
    };
    // Část s více druhy úloh: každá úloha má vlastní nápovědy, nebo je má část celé na ni (jediný druh bez vlastních).
    let mixed = 0;
    for (const level of ACT_V.levels) {
      for (const p of partsOf(level)) {
        if (p.kind !== 'mosaic' && p.kind !== 'healer') continue;
        const drawn = p.generate ? [1, 2, 3].map((s) => p.generate!(seeded(s))) : [];
        for (const config of [p.config, ...drawn]) {
          const tasks: (MosaicTask | HealerTask)[] = config.tasks;
          const where = `${level.id} ${p.title}`;
          const bare = new Set(tasks.filter((t) => !t.hints && !(t.mode === 'mix' && !t.blind)).map(kindOf));
          expect(bare.size, `${where}: ${[...bare].join(', ')}`).toBeLessThanOrEqual(1);
          if (new Set(tasks.map(kindOf)).size > 1) mixed++;
          // Tutéž dvojici nesmí dostat dva různé druhy úloh, jen jedna z nich by k ní seděla.
          const owner = new Map<string, string>();
          for (const t of tasks) {
            const pair = (t.hints ?? p.hints).join(' ');
            expect(owner.get(pair) ?? kindOf(t), `${where}: ${pair}`).toBe(kindOf(t));
            owner.set(pair, kindOf(t));
          }
        }
      }
    }
    expect(mixed).toBeGreaterThan(10);
    // Hra je opravdu podá: otázka na velikost mřížky neradí, jak číst glyf.
    const game = new MosaicGame(part<MosaicLevel>('V-4', 0), () => {});
    expect(game.taskHints).toBeNull();
    const size = part<MosaicLevel>('V-4', 0).config.tasks[1];
    expect(size.hints?.[0]).toContain('body celé mřížky');
    const v4 = part<MosaicLevel>('V-4', 0);
    expect(new MosaicGame({ ...v4, config: { ...v4.config, tasks: [size] } }, () => {}).taskHints).toEqual(size.hints);
    // Úlohy, u kterých nápovědy části patří jiné: pár radí, jen když ho úloha má u sebe.
    const own: [MosaicLevel, MosaicTask['mode'][]][] = [
      [part<MosaicLevel>('V-7', 2), ['levels', 'shelf']],
      [getLevel('V-12') as MosaicLevel, ['decode', 'plant']],
      [part<MosaicLevel>('V-15', 3), ['decode', 'plant']],
    ];
    for (const [p, modes] of own) {
      for (const config of [p.config, p.generate!(seeded(4))]) {
        for (const t of config.tasks.filter((x) => modes.includes(x.mode))) expect(t.hints, `${p.id} ${t.mode}`).toHaveLength(2);
      }
    }
    const circles = new HealerGame(getLevel('V-10') as HealerLevel, () => {});
    expect(circles.taskHints).toEqual((getLevel('V-10') as HealerLevel).config.tasks[0].hints);
    expect(circles.taskHints![1]).toContain('hlídač má svítit');
  });

  it('nápovědy zápisu nemluví o kotoučích a kniha s odkazy radí podle toho, co oktáva dělá', () => {
    /** Nápovědy všech úloh části s knihou nebo glyfy, jak je hra podá (1. a 2. stisk). */
    const hintsOf = (id: string, k: number) => {
      const level = part<InscriptionLevel>(id, k);
      return level.config.tasks.map((_, step) => {
        const game = new InscriptionGame(level, () => {});
        game.state = { ...game.state, step };
        return (game.taskHints ?? level.hints).join(' ');
      });
    };
    for (const l of ACT_V.levels) {
      partsOf(l).forEach((p, k) => {
        if (p.kind !== 'inscription') return;
        hintsOf(l.id, k).forEach((text, step) => {
          const where = `${l.id} ${p.title}, úloha ${step + 1}`;
          if (p.config.tasks[step].dir === 'write') expect(text, where).not.toMatch(/kotouč/i);
          else expect(text, where).not.toMatch(/rozsviť/i);
          // V rejstříku se hledá jen číslo knihy: znak z první knihy ani místo v další ho nepotřebují.
          const spot = bookSpot(p.config, step);
          if (spot && !spot.lead) expect(text, where).not.toMatch(/rejstřík|dvě oktávy/i);
          if (spot?.page) expect(text, where).toMatch(/odkaz/i);
        });
      });
    }
    // Oktáva ve V-1 střídá čtení a zápis, jméno ve V-15 znak z první knihy, odkaz a místo.
    expect(new Set(hintsOf('V-1', 1)).size).toBe(2);
    expect(hintsOf('V-1', 1)[1]).toContain('Levý glyf patří levé čtveřici');
    expect(new Set(hintsOf('V-15', 2)).size).toBe(3);
  });
});

describe('V-7 Poslední zpráva', () => {
  it('čtyři části: zpráva, obraz, hlas, uložení; zpráva má velké i malá písmena', () => {
    const v7 = getLevel('V-7') as MixedLevel;
    expect(v7.parts.map((p) => p.title)).toEqual(['Zpráva', 'Obraz', 'Hlas', 'Uložení']);
    expect(part<MosaicLevel>('V-7', 1).config.tasks.map((t) => t.mode)).toEqual(['draw']);
  });

  it('první dvě písmena zprávy už svítí, hráč čte zbylá čtyři ze dvou řádků knihy (HD-04)', () => {
    const level = part<InscriptionLevel>('V-7', 0);
    expect(level.config.book).toEqual({ words: ['Zpivej'], given: 2 });
    expect(spelled(level)).toBe('ivej');
    expect(new Set(level.config.tasks.map((t) => t.value >> 4))).toEqual(new Set([6, 7]));
    expect([0, 3, 4].map((k) => bookSpot(level.config, k))).toEqual([2, 5, 5].map((index) => ({ char: 'Zpivej'[index], index, page: null, lead: false })));
    const html = render(Inscription, { props: { game: new InscriptionGame(level, () => {}), pulse: 0, onNudge: () => {} } }).body;
    expect(html).toContain('velké Z, malé p, neznámý znak, neznámý znak, neznámý znak, neznámý znak');
  });

  it('obraz je vždy srdce, most k Finále; zkouška navíc po ukázce kroku kreslí jiný (HD-21)', () => {
    for (const s of SEEDS) expect(genV7Picture(seeded(s)).tasks).toEqual([paintPicture('srdce')]);
    const level = part<MosaicLevel>('V-7', 1);
    const game = new MosaicGame({ ...level }, () => {});
    for (let k = 0; k < 3; k++) game.useHint();
    const extra = game.level.config.tasks[1] as DrawTask;
    expect([paintPicture('majak').target, paintPicture('lod').target]).toContainEqual(extra.target);
    // Šestnáct oktáv, o kterých mluví závěr: 8 · 8 bodů po dvou krystalech.
    expect((level.config.tasks[0] as DrawTask).target.length * 2).toBe(16 * 8);
  });

  it('hlas má v bráně vlastní zadání: žádná předloha tu nebyla (HD-21)', () => {
    const say = (id: string, k: number) => part<MosaicLevel>(id, k).config.tasks[0].say;
    expect(say('V-7', 2)).toBe(VOICE_SAY);
    expect(genV7Voice(seeded(3)).tasks[0].say).toBe(VOICE_SAY);
    expect(VOICE_SAY).not.toContain('předloh');
    expect(say('V-5', 2)).toContain('bez předlohy');
  });

  it('poznaný hlas: Srdce ho přehraje a pak jednou udeří, ve V-5 i ve V-7 (HD-06, HD-22)', () => {
    for (const [id, k] of [['V-5', 2], ['V-7', 2]] as const) {
      const played = vi.spyOn(sound, 'playSamples');
      const beat = vi.spyOn(sound, 'playBeat');
      const level = part<MosaicLevel>(id, k);
      const target = (level.config.tasks[0] as LevelsTask).target;
      const { said } = hear(level, (g) => {
        target.forEach((v, i) => (g as MosaicGame).set(i, v));
        (g as MosaicGame).confirm();
      });
      expect(played, id).toHaveBeenCalledTimes(1);
      expect(beat.mock.calls, id).toEqual([[expect.any(Number)]]);
      expect(beat.mock.calls[0][0]!, id).toBeGreaterThan(sound.SAMPLES_SECONDS);
      expect(said.join(' '), id).toContain('eden úder');
      vi.restoreAllMocks();
    }
  });

  it('po chybné volbě v závěrečném rozhodnutí přijde ještě jednou s jinými čísly, nejvýš jednou (DD-09)', () => {
    const level = part<MosaicLevel>('V-7', 3);
    for (const s of SEEDS.slice(0, 40)) {
      vi.spyOn(Math, 'random').mockImplementation(seeded(s));
      const { said } = hear({ ...level, config: genV7Shelf(seeded(s)) }, (g) => {
        const game = g as MosaicGame;
        const wrong = () => (game.view.task as ChoiceTask).options.findIndex((_, k) => k !== (game.view.task as ChoiceTask).correct && !game.state.tried.includes(k));
        const right = () => {
          game.pick((game.view.task as ChoiceTask).correct);
          vi.advanceTimersByTime(1500);
        };
        // Převrácený krystal jiná čísla nemá, opakovat ho by nic nepřidalo.
        game.pick(wrong());
        expect(game.level.config.tasks).toHaveLength(2);
        right();
        game.pick(wrong());
        game.pick(wrong());
        expect(game.level.config.tasks).toHaveLength(3);
        const [first, again] = game.level.config.tasks.slice(1) as ChoiceTask[];
        expect(again.options.map((o) => o.label).sort()).toEqual(first.options.map((o) => o.label).sort());
        expect(again.say.match(/\d+/g)).not.toEqual(first.say.match(/\d+/g));
        expect(game.par).toBe(3);
        right();
        expect(game.phase).toBe('play');
        game.pick(wrong());
        expect(game.level.config.tasks).toHaveLength(3);
        right();
        expect(game.phase).toBe('quiz');
      });
      expect(said.filter((l) => l === 'Ještě jednou, s jinými čísly.')).toHaveLength(1);
      vi.restoreAllMocks();
    }
  });

  it('kdo rozhodne hned správně, má bránu bez zkoušky navíc', () => {
    const { said } = hear(part<MosaicLevel>('V-7', 3), (g) => {
      const game = g as MosaicGame;
      for (let k = 0; k < 2; k++) {
        game.pick((game.view.task as ChoiceTask).correct);
        vi.advanceTimersByTime(1500);
      }
      expect(game.phase).toBe('quiz');
    });
    expect(said).not.toContain('Ještě jednou, s jinými čísly.');
  });

  it('obrazy: 8 × 8, čtyři barvy, dolní tři řádky dají práci nejvýš na 24 doteků', () => {
    for (const [name, rows] of Object.entries(PICTURES)) {
      expect(rows, name).toHaveLength(8);
      for (const r of rows) expect(r, name).toMatch(/^[0-3]{8}$/);
      const task = paintPicture(name);
      const left = task.target.slice(5 * 8);
      const taps = left.reduce((s, c) => s + c, 0);
      expect(taps, name).toBeGreaterThanOrEqual(12);
      expect(taps, name).toBeLessThanOrEqual(24);
      expect(new Set(left).size, name).toBeGreaterThanOrEqual(3);
    }
    for (const s of SEEDS) expect((genV7Picture(seeded(s)).tasks[0] as DrawTask).given).toBe(5);
  });

  it('uložení: polovina zprávy by ušetřila stejně, vejde se ale jen správná cesta, která nic neztratí', () => {
    for (const [text, image, voice] of LAST_SIZES) {
      const room = text + (image + voice) / 2;
      expect(text / 2 + image + voice).toBe(room);
      expect(text + image + voice / 2).toBeGreaterThan(room);
      const task = lastShelf([text, image, voice], 2);
      expect(task.options[task.correct].label).toBe('Obraz i hlas s polovinou krystalů');
      expect(task.say).toContain(`Police unese ${room}.`);
    }
    for (const s of SEEDS) {
      for (const t of genV7Shelf(seeded(s)).tasks as ChoiceTask[]) t.options.forEach((o, k) => expect(o.why === '').toBe(k === t.correct));
    }
  });

  it('hlas na polici: velikost se ukáže až po uložení', () => {
    for (const s of SEEDS.slice(0, 40)) expect(genV7Voice(seeded(s)).tasks.map((t) => [t.mode, 'hidden' in t && t.hidden])).toEqual([['levels', false], ['shelf', true]]);
  });

  it('první slova Echa z I-0 přeloží záznam brány', () => {
    expect(getLevel('V-7')!.kodex).toBe('archiv');
    expect(getLevel('I-0')!.echo.intro[0]).toBe('…{{ticho|archiv}}… {{věky|archiv}} ticha…');
    expect(getLevel('V-7')!.echo.solved.join(' ')).toContain('Ticho. Věky ticha.');
    expect(KODEX.find((e) => e.id === 'archiv')!.glyph).toBe(ACT_V.glyphBase + 7);
  });
});

describe('V-8 až V-10: hlídači', () => {
  it('V-8: hlídač svítí, mlčí a zase svítí; mezi oktávami je poškozená i celá', () => {
    for (const s of SEEDS) {
      const [a, b, c, ...sorts] = genV8(seeded(s)).tasks;
      expect([a, b, c].map((t) => t.mode === 'guard' && t.good[0])).toEqual([1, 0, 1]);
      for (const t of sorts as SortTask[]) expect(new Set(t.boards.map(damaged)).size).toBe(2);
    }
  });

  it('V-9 a V-10: praskne krystal, o kterém mluví repliky, poslední úloha je bez ozvání', () => {
    for (const s of SEEDS) {
      const cross = genV9(seeded(s)).tasks as FindTask[];
      expect(cross.every((t) => t.flaw < 16)).toBe(true);
      expect(cross.map((t) => !!t.silent)).toEqual([false, false, true]);
      const circles = genV10(seeded(s)).tasks;
      // Hlídači začínají ve tmě: aspoň jeden musí svítit, jinak by stačilo potvrdit.
      for (const t of circles.slice(0, 2)) expect(t.mode === 'guard' && [0, 1, 3].some((k) => t.good[k])).toBe(true);
      const flaws = (circles.slice(2) as FindTask[]).map((t) => t.flaw + 1);
      expect([3, 5, 6]).toContain(flaws[0]);
      expect([1, 2, 4]).toContain(flaws[1]);
      expect((circles[4] as FindTask).silent).toBe(true);
    }
  });
});

describe('V-11 Háčky a čárky', () => {
  it('odkaz a místo: všechna česká písmena jsou na knihách C3, C4 a C5', () => {
    expect(INDEX.map((x) => x.letters.length).reduce((a, b) => a + b)).toBe(30);
    for (const { page, letters } of INDEX) {
      for (const c of letters) {
        const [lead, place] = bytesOf(c);
        expect(lead).toBe(page);
        expect(isLead(lead) && charOnPage(lead, place) === c, c).toBe(true);
      }
    }
    expect(charOnPage(0xc4, 0x41)).toBeNull();
  });

  it('losování: čte se obyčejné písmeno a dvě s odkazem, píšou se dvě písmena z různých knih', () => {
    for (const w of HOOK_WORDS) expect([...w].map((c) => bytesOf(c).length), w).toEqual([1, 2, 2]);
    for (const s of SEEDS) {
      expect(genV11Read(seeded(s)).tasks).toHaveLength(5);
      const write = genV11Write(seeded(s));
      expect(write.tasks).toHaveLength(4);
      expect(write.tasks[0].value).not.toBe(write.tasks[2].value);
    }
  });

  it('deska a hlášky vědí, ve které knize se hledá', () => {
    const cfg = utfWrite('č', 'ř');
    expect([0, 1, 2, 3].map((k) => bookSpot(cfg, k))).toEqual([
      { char: 'č', index: 0, page: null, lead: true },
      { char: 'č', index: 0, page: 0xc4, lead: false },
      { char: 'ř', index: 1, page: null, lead: true },
      { char: 'ř', index: 1, page: 0xc5, lead: false },
    ]);
    expect(bookName(cfg, 0, 0xc4)).toBe('odkaz na knihu C4');
    expect(bookName(cfg, 1, 0x8d)).toBe('malé č');
    expect(bookName(cfg, 1, 0x41)).toBe('žádný znak');
    expect(bookHead(cfg, 0, 0xc4)).toBe('Písmeno č je v knize C4. Odkaz na ni stojí v řádku C a sloupci 4.');
    expect(bookHead(cfg, 1, 0x8d)).toBe('V knize C4 stojí malé č v řádku 8 a sloupci D.');
  });

  it('rozsypaný text je opravdu tentýž text čtený po jedné oktávě', () => {
    const old = new TextDecoder('windows-1252');
    for (const [right, garbled] of GARBLED) expect(old.decode(new Uint8Array(bytesOf(right)))).toBe(garbled);
  });
});

describe('V-12 až V-14: strom, odhad a adresy', () => {
  it('strom: zpráva bez mezer má jediné čtení a rozmístění jde zkrátit', () => {
    for (const s of SEEDS) {
      const [a, b, c, d] = genV12(seeded(s)).tasks as [DecodeTask, DecodeTask, PlantTask, PlantTask];
      for (const t of [a, b]) {
        let rest = codeStream(t);
        let text = '';
        while (rest) {
          const hits = t.codes.filter((x) => rest.startsWith(x.code));
          expect(hits).toHaveLength(1);
          text += hits[0].char;
          rest = rest.slice(hits[0].code.length);
        }
        expect(text).toBe(t.text);
      }
      for (const t of [c, d]) {
        // Nejlepší rozmístění hrubou silou přes všechna pořadí písmen.
        const all = (list: number[]): number[][] => (list.length < 2 ? [list] : list.flatMap((x, k) => all(list.filter((_, i) => i !== k)).map((r) => [x, ...r])));
        expect(plantBest(t)).toBe(Math.min(...all(t.order).map((o) => plantCost(t, o))));
        expect(plantCost(t, t.order)).toBeGreaterThan(plantBest(t));
        expect(plantBest(t)).toBe(shortestTree(t.letters.map((l) => l.count)));
      }
      expect([!!c.hidden, !!d.hidden]).toEqual([false, true]);
    }
  });

  it('strom na desce je pro losované počty nejlepší ze všech tvarů, i ve velké bráně (DD-19)', () => {
    // Huffmanův postup proti všem tvarům stromu: 9, 7, 6, 3, 2 dá na žebříku 61, jiný tvar 59.
    for (const counts of [[9, 7, 6, 3, 2], [12, 7, 4, 2, 1], [5, 5, 5, 5], [4, 3, 2, 1]]) expect(huffmanCost(counts)).toBe(shortestTree(counts));
    expect(huffmanCost([9, 7, 6, 3, 2])).toBe(59);
    for (const s of SEEDS) {
      const plant = genV15Tree(seeded(s)).tasks[0] as PlantTask;
      expect(plantBest(plant)).toBe(shortestTree(plant.letters.map((l) => l.count)));
    }
    // Pevná zadání také.
    for (const t of [...(getLevel('V-12') as MosaicLevel).config.tasks, ...part<MosaicLevel>('V-15', 3).config.tasks])
      if (t.mode === 'plant') expect(plantBest(t)).toBe(shortestTree(t.letters.map((l) => l.count)));
  });

  it('odhad: rovnítko stojí jen před přesným výsledkem, zaokrouhlené číslo má „asi“ (DD-08)', () => {
    let checked = 0;
    for (const [id, item] of Object.entries(ESTIMATES)) {
      for (const gb of item.disks) {
        const { sum } = estimateTask(id, gb, 0, 1);
        const plain = sum.replace(/(\d) (?=\d{3})/g, '$1');
        for (const [, a, b, c] of plain.matchAll(/(\d+) : (\d+) = (\d+)/g)) {
          expect(Number(a) / Number(b), sum).toBe(Number(c));
          checked++;
        }
        if (!/ = /.test(plain)) expect(sum).toMatch(/je asi \d/);
      }
    }
    expect(checked).toBeGreaterThan(6);
    expect(estimateTask('fotky', 512, 0, 1).sum).toBe('512 GB je 512 000 MB a 512 000 : 4 = 128 000, tedy asi 130 000.');
    expect(estimateTask('film', 256, 0, 1).sum).toBe('256 GB : 3 GB je asi 85.');
  });

  it('odhad: výsledek sedí s výpočtem ze zadaného disku a základu', () => {
    const at = (id: string, gb: number) => {
      const t = estimateTask(id, gb, 0, 1);
      return t.values[t.value];
    };
    expect(at('fotky', 512)).toBe('130 000');
    expect(at('hudba', 32)).toBe('530');
    expect(at('text', 1)).toBe('500 000');
    expect(at('film', 128)).toBe('43');
    for (const item of Object.values(ESTIMATES)) expect(item.wrong).toHaveLength(2);
    for (const s of SEEDS) expect(new Set((genV13(seeded(s)).tasks as EstimateTask[]).map((t) => t.say.split(' ')[2])).size).toBe(3);
  });

  it('police: cesta dá celé slovo, ve druhé úloze i přes police bez písmene; konců je víc', () => {
    for (const s of SEEDS) {
      const [a, b, insert] = genV14(seeded(s)).tasks as [WalkTask, WalkTask, ChoiceTask];
      for (const t of [a, b]) {
        expect(t.shelves).toHaveLength(16);
        expect(t.shelves.filter((x) => x.next === undefined).length).toBeGreaterThan(1);
      }
      expect(walkPath(a)).toHaveLength(lettersOn(a, walkPath(a)).length);
      expect(walkPath(b)).toHaveLength(lettersOn(b, walkPath(b)).length + 2);
      expect(insert.options.filter((o) => o.why === '')).toHaveLength(1);
    }
  });
});

describe('V-15 Velká brána Archivu', () => {
  it('opravené kruhy dají adresu, na které začíná cesta ke slovu HLAS', () => {
    for (const s of SEEDS) {
      const circles = genV15Circles(seeded(s)).tasks as FindTask[];
      expect(circles.every((t) => t.silent)).toBe(true);
      expect(circles.reduce((v, t) => v * 16 + messageGlyph(t.good), 0)).toBe(GATE_ADDRESS);
      const [walk] = gateWalk(seeded(s)).tasks as [WalkTask];
      expect(walk.start).toBe(GATE_ADDRESS);
      expect(lettersOn(walk, walkPath(walk))).toBe('HLAS');
      expect(walkPath(walk)).toHaveLength(7);
    }
  });

  it('jméno má háček i čárku, poslední slovo je JSEM a záznam shrne Hlubší síně', () => {
    expect(part<InscriptionLevel>('V-15', 2).config.book).toEqual({ words: ['Zář'], utf8: true });
    for (const s of SEEDS) expect((genV15Tree(seeded(s)).tasks[1] as DecodeTask).text).toBe('JSEM');
    expect(getLevel('V-15')!.kodex).toBe('archiv-hloub');
    expect(ACT_V.levels.filter((l) => l.kodex).map((l) => KODEX.find((e) => e.id === l.kodex)!.glyph).slice(1)).toEqual(Array.from({ length: 14 }, (_, k) => 66 + k));
  });
});

describe('repliky kroku patří ke své úloze, i když brána přidá zkoušku navíc', () => {
  it('V-7 Obraz, V-15 Oprava a Poslední slovo mluví po kroku, ne až na konci části', () => {
    expect(part<PuzzleLevel>('V-7', 1).echo.step?.[0]).toBe('Tohle chtěli, aby po nich zůstalo.');
    expect(part<PuzzleLevel>('V-15', 0).echo.step?.[1]).toBe('5C. Tam cesta začíná.');
    expect(part<PuzzleLevel>('V-15', 3).echo.step?.[1]).toContain('Jsem.');
    for (const [id, k] of [['V-7', 1], ['V-15', 0], ['V-15', 3]] as const) expect(part<PuzzleLevel>(id, k).echo.solved.join(' ')).not.toMatch(/chtěli, aby|5C|Jsem/);
  });

  it('V-15: po chybě zazní „5C. Tam cesta začíná.“ a teprve za ní „Ještě jednou“', () => {
    const level = part<HealerLevel>('V-15', 0);
    const { said } = hear(level, (g) => {
      const game = g as HealerGame;
      const flaw = () => (game.view.task as FindTask).flaw;
      game.touch((flaw() + 1) % 7);
      for (let k = 0; k < 2; k++) {
        game.touch(flaw());
        vi.advanceTimersByTime(1500);
      }
      expect(game.phase).toBe('play');
      // Druhá replika první nepřepíše: v bublině je pořád 5C a „Ještě jednou“ na ni čeká.
      expect(heard?.lines).toEqual(['5C. Tam cesta začíná.', 'Ještě jednou, s jinými čísly.']);
    });
    expect(said.slice(-2)).toEqual(['5C. Tam cesta začíná.', 'Ještě jednou, s jinými čísly.']);
  });
});

describe('V-15: adresa se dá najít počítáním, ne proklikáním', () => {
  it('kruhy ze zásoby nenesou glyf adresy, ať zkouška navíc není podruhé totéž (DD-09)', () => {
    for (const s of SEEDS) {
      const { tasks, spare } = genV15Circles(seeded(s));
      const address = (tasks as FindTask[]).map((t) => messageGlyph(t.good));
      for (const t of spare as FindTask[]) expect(address).not.toContain(messageGlyph(t.good));
    }
  });

  it('chybně označený krystal přidá ještě jedny kruhy, jednou a bez adresy záznamu (DD-09)', () => {
    const level = part<HealerLevel>('V-15', 0);
    for (const s of SEEDS.slice(0, 40)) {
      vi.spyOn(Math, 'random').mockImplementation(seeded(s));
      const { said } = hear({ ...level, config: genV15Circles(seeded(s)) }, (g) => {
        const game = g as HealerGame;
        const flaw = () => (game.view.task as FindTask).flaw;
        const right = () => {
          game.touch(flaw());
          vi.advanceTimersByTime(1500);
        };
        game.touch((flaw() + 1) % 7);
        game.touch((flaw() + 2) % 7);
        expect(game.level.config.tasks).toHaveLength(3);
        expect(game.level.config.tasks[2].say).not.toMatch(/adres/i);
        right();
        game.touch((flaw() + 1) % 7);
        right();
        expect(game.phase).toBe('play');
        game.touch((flaw() + 1) % 7);
        expect(game.level.config.tasks).toHaveLength(3);
        right();
        expect(game.phase).toBe('solved');
      });
      expect(said.filter((l) => l === 'Ještě jednou, s jinými čísly.')).toHaveLength(1);
      vi.restoreAllMocks();
    }
  });
});

describe('čtečka po posledním dotyku mluví o úloze, kterou hráč právě dokončil (KS-14)', () => {
  const wait = () => vi.advanceTimersByTime(1500);

  it('V-14: poslední police je konec cesty', () => {
    const level = getLevel('V-14') as MosaicLevel;
    const task = level.config.tasks[0] as WalkTask;
    const path = walkPath(task);
    const { announced } = hear(level, (g) => {
      for (const at of path.slice(1)) (g as MosaicGame).go(task.shelves.findIndex((x) => x.at === at));
    });
    const last = task.shelves.find((x) => x.at === path.at(-1))!;
    expect(announced.at(-2)).toMatch(new RegExp(`: písmeno ${last.char}, konec\\.$`));
    expect(announced.at(-1)).toContain('Slovo je SVIT.');
  });

  it('V-12: poslední písmeno a celá zpráva', () => {
    const level = getLevel('V-12') as MosaicLevel;
    const task = level.config.tasks[0] as DecodeTask;
    const { announced } = hear(level, (g) => {
      for (const c of task.text) (g as MosaicGame).leaf(task.codes.findIndex((x) => x.char === c));
    });
    expect(announced.at(-2)).toBe('Písmeno A. Zatím KARTA.');
  });

  it('V-4 a V-7: poslední bod kresby', () => {
    for (const [id, k] of [['V-4', 0], ['V-7', 1]] as const) {
      const level = part<MosaicLevel>(id, k);
      const task = level.config.tasks[0] as DrawTask;
      const { announced } = hear(level, (g) => {
        task.target.forEach((c, cell) => {
          if (cell >= task.given! * task.width) for (let n = 0; n < c; n++) (g as MosaicGame).paint(cell);
        });
        wait();
      });
      const cell = task.target.findLastIndex((c) => c > 0);
      expect(announced.at(-2), id).toMatch(new RegExp(`^Řádek ${Math.floor(cell / 8) + 1}, bod ${(cell % 8) + 1}: `));
      expect(announced.at(-1), id).toMatch(/^Správně\./);
    }
  });
});

describe('hlas Echa a délka patra', () => {
  const rooms = ACT_V.levels;
  const quizOf = (id: string) => partsOf(getLevel(id)!).flatMap((p) => p.quiz ?? []);

  it('každá komnata s kvízem má závěrečnou repliku, a to v části, po které kvíz přijde (HD-06)', () => {
    const lines = rooms.flatMap((l) => partsOf(l).filter((p) => p.quiz?.length).map((p) => [l.id, p.echo.complete] as const));
    expect(lines.map(([id]) => id)).toEqual(rooms.slice(1).map((l) => l.id));
    for (const [id, line] of lines) expect(line?.length, id).toBeGreaterThan(20);
    for (const [id, line] of lines) expect(line!.length, id).toBeLessThan(100);
    expect(new Set(lines.map(([, line]) => line)).size).toBe(15);
  });

  it('úvod nezačíná jménem komnaty, to stojí v nadpisu (HD-26)', () => {
    for (const l of rooms) expect(l.echo.intro[0].startsWith(l.title.replace(/[?]$/, '')), l.id).toBe(false);
  });

  it('základní cesta má 45 až 48 úloh a každá komnata s kvízem aspoň jednu otázku (HD-04, HD-18)', () => {
    const basic = rooms.filter((l) => !isAdvanced(l.id));
    const count = (l: PuzzleLevel) => (l.kind === 'altar' ? (l.config.goal as { targets: unknown[] }).targets.length : (l.config as { tasks: unknown[] }).tasks.length);
    const tasks = basic.flatMap(partsOf).reduce((n, p) => n + count(p), 0);
    expect(tasks).toBeGreaterThanOrEqual(45);
    expect(tasks).toBeLessThanOrEqual(48);
    // Los dá stejně úloh jako pevné zadání.
    for (const p of basic.flatMap(partsOf)) if (p.generate) expect(count({ ...p, config: p.generate(seeded(5)) } as PuzzleLevel), `${p.id} ${p.title}`).toBe(count(p));
    for (const l of rooms.slice(1)) expect(quizOf(l.id).length, l.id).toBeGreaterThanOrEqual(1);
    expect(basic.reduce((n, l) => n + quizOf(l.id).length, 0)).toBe(11);
  });

  it('závěr velké brány platí před Finále i po něm (HD-12)', () => {
    const texts = [...getLevel('V-15')!.echo.solved, KODEX.find((e) => e.id === 'archiv-hloub')!.today].join(' ');
    expect(texts).not.toMatch(/chybí jen|zbývá/);
  });

  /** Moderní jméno záznamu, nebo jeho jádro. Shrnutí pater jméno nemají, stačí pojem, který shrnují. */
  const MODERN: Record<string, RegExp> = {
    glyf: /šestnáctkov/i, kniha: /ASCII/, barvy: /RGB/, obraz: /rozlišení.*barevn\p{L}+ hloubk/isu, hlas: /vzork/i, kratky: /(bez)?ztrátov\p{L}+ komprese/iu,
    archiv: /kódování/, hlidac: /paritní bit/, kriz: /paritní bit/, kruhy: /Hammingův kód/, hacky: /UTF-8/, caste: /Huffmanův kód/, odhad: /kilobajt.*megabajt.*gigabajt/i,
    police: /ukazatel/, 'archiv-hloub': /ukazatel/,
  };
  it('moderní jméno záznamu zazní i mimo Kodex: v replice, nápovědě nebo vysvětlení (DD-02)', () => {
    for (const l of rooms) {
      if (!l.kodex) continue;
      const parts = partsOf(l);
      const echo = [l.echo, ...parts.map((p) => p.echo)].flatMap((e) => Object.values(e).flatMap((v) => (typeof v === 'string' ? [v] : Object.values(v ?? {})))) as string[];
      const quiz = quizOf(l.id).map((q) => (typeof q === 'function' ? q(seeded(1)) : q).explain);
      expect(MODERN[l.kodex], l.id).toBeDefined();
      expect([...echo, ...parts.flatMap((p) => p.hints), ...quiz].join('\n'), l.id).toMatch(MODERN[l.kodex]);
    }
  });
});
