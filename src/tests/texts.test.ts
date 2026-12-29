/**
 * Společný test textů všech pater (docs/PLAN-OPRAV.md, C1 a C7; slovníček v docs/PLAN.md, kap. 2.3).
 * Projde všechno, co hráč čte a co jde vygenerovat bez rozhraní:
 * - zadání, nápovědy a repliky Echa komnat i částí smíšených komnat (step, found, complete…),
 *   texty úloh z generátorů přes víc semínek;
 * - kvízy, losované přes víc semínek, i s why;
 * - Kodex, Strážce schodů a karty pater;
 * - hlášky a ukázky kroku: každá část se odehraje podle ukázky kroku (skutečná hra
 *   src/game/archetypes/*.svelte.ts) a události jdou přes obsluhu komnaty (src/ui/screens/level/*.ts)
 *   s náhradním rozhraním, které jen zapisuje, co Echo řekne a co slyší čtečka. Na začátku každé
 *   úlohy hráč jednou udělá chybu (potvrdí prázdnou desku, spustí Zkoušku, táhne jinou pákou),
 *   ať zazní i hlášky po chybě;
 * - statické texty slovníků hlášek a všech komponent .svelte v src/ui (aria-label, title,
 *   popisky a texty v šablonách, od 0.4.6 podle E4).
 * Hlídá zakázané obraty (textRules.ts), záměny ze slovníčku, značky × a ÷ v Kodexu a kvízech,
 * odkazy na komnaty a záznamy Kodexu, které hráč na cestě ještě nepotkal, a why u kvízů (C7).
 * Ostatní testy v src/tests berou zakázané obraty také z textRules.ts, ne z vlastních seznamů.
 * Původně texty.test.ts (verze 0.4.5, C1 a C7 v docs/PLAN-OPRAV.md).
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { toBinaryString } from '../core/bits';
import { bestTip } from '../core/puzzles/tide';
import { AltarGame } from '../game/archetypes/altarGame.svelte.ts';
import type { GameEvent } from '../game/archetypes/baseGame.svelte.ts';
import { CascadeGame } from '../game/archetypes/cascadeGame.svelte.ts';
import { Echo } from '../game/echo.svelte.ts';
import { GateGame } from '../game/archetypes/gateGame.svelte.ts';
import { InscriptionGame } from '../game/archetypes/inscriptionGame.svelte.ts';
import { MachineGame } from '../game/archetypes/machineGame.svelte.ts';
import { HealerGame } from '../game/archetypes/healerGame.svelte.ts';
import { MosaicGame } from '../game/archetypes/mosaicGame.svelte.ts';
import { hintAction, shelfAt } from '../core/puzzles/mosaic';
import { MaskGame } from '../game/archetypes/maskGame.svelte.ts';
import { TableGame } from '../game/archetypes/tableGame.svelte.ts';
import { TideGame } from '../game/archetypes/tideGame.svelte.ts';
import { onAltar } from '../ui/screens/level/altarEvents';
import { onCascade } from '../ui/screens/level/cascadeEvents';
import { freshFlags, type LevelCtx } from '../ui/screens/level/context';
import { onGate, onTable } from '../ui/screens/level/gateEvents';
import { onInscription } from '../ui/screens/level/inscriptionEvents';
import { onMachine } from '../ui/screens/level/machineEvents';
import { onHealer } from '../ui/screens/level/healerEvents';
import { onMosaic } from '../ui/screens/level/mosaicEvents';
import { onMask } from '../ui/screens/level/maskEvents';
import { onTide } from '../ui/screens/level/tideEvents';
import { KODEX } from '../content/kodex';
import { ACTS, BASIC_PATH, LEVELS, actOf, gateOf, isAdvanced, partsOf, roomNumber } from '../content/levels';
import { seeded } from '../core/random';
import { RUNE_KODEX, RUNE_NAME } from '../content/runes';
import { GUARD_LAWS, CONFUSIONS, forbiddenIn, sentences, signsIn, type TextOwner } from '../content/textRules';
import type { PuzzleLevel, QuizItem, QuizQuestion } from '../content/types';

/** Kolik losů dostane každý kvíz a generátor úloh. */
const SEEDS = 16;
/** Kolik vylosovaných podob se odehraje u komnat s losováním (navíc k ručně vybrané). */
const PLAY_SEEDS = 2;
/** Pauza po splněné úloze (BaseGame.hold) je nejvýš 1,1 s. */
const HOLD_MS = 1500;

interface Text {
  owner: TextOwner;
  /** Odkud text je (pro hlášení chyby). */
  where: string;
  text: string;
}

/** Řetězce, které hráč čte: s mezerou nebo s českým znakem. Id, klíče run („and“) a zdrojů („h2.S“) ne. */
const isText = (s: string): boolean => /\s/u.test(s) || /[^\x00-\x7F]/u.test(s);

/** Klíče, pod kterými v datech komnat nejsou texty pro hráče (kvízy se sbírají zvlášť). */
const NOT_TEXT = new Set(['id', 'kind', 'kodex', 'quiz', 'quizTitle', 'generate']);

/** Všechny texty v datech (do hloubky), bez funkcí a klíčů z NOT_TEXT. */
function strings(o: unknown): string[] {
  if (typeof o === 'string') return isText(o) ? [o] : [];
  if (Array.isArray(o)) return o.flatMap(strings);
  if (o && typeof o === 'object') return Object.entries(o).flatMap(([k, v]) => (NOT_TEXT.has(k) ? [] : strings(v)));
  return [];
}

/** Otázka kvízu jako texty: zadání, možnosti, nápověda, vysvětlení a why. */
const quizStrings = (q: QuizQuestion): string[] => [q.question, ...q.options, q.hint, q.explain, ...(q.why ?? [])];

/** Pevná otázka jednou, losovaná přes SEEDS semínek. */
const quizSamples = (item: QuizItem): QuizQuestion[] =>
  typeof item === 'function' ? Array.from({ length: SEEDS }, (_, s) => item(seeded(s + 1))) : [item];

// --- Sběr textů ---

const ROOM_TEXTS: Text[] = [];
const QUIZ_TEXTS: Text[] = [];
for (const level of LEVELS) {
  const owner: TextOwner = { kind: 'room', id: level.id };
  for (const text of strings(level)) ROOM_TEXTS.push({ owner, where: level.id, text });
  for (const part of partsOf(level)) {
    if (part.generate) {
      for (let s = 1; s <= SEEDS; s++) {
        for (const text of strings(part.generate(seeded(s)))) ROOM_TEXTS.push({ owner, where: `${level.id} ${part.title} (los ${s})`, text });
      }
    }
    for (const item of part.quiz ?? []) {
      for (const q of quizSamples(item)) {
        for (const text of quizStrings(q)) QUIZ_TEXTS.push({ owner: { kind: 'quiz', id: level.id }, where: `${level.id} kvíz: ${q.question}`, text });
      }
    }
  }
}

const KODEX_TEXTS: Text[] = KODEX.flatMap((e) =>
  [e.ancientName, e.modernName, e.ancient, e.modern, e.formula ?? '', e.today]
    .filter(Boolean)
    .map((text) => ({ owner: { kind: 'kodex' as const, id: e.id }, where: `Kodex ${e.id}`, text })),
);

const REVIEW_TEXTS: Text[] = ACTS.flatMap((act) =>
  (act.review ?? []).flatMap((item) =>
    quizSamples(item).flatMap((q) =>
      quizStrings(q).map((text) => ({ owner: { kind: 'review' as const, id: act.numeral }, where: `Strážce schodů do ${act.numeral}: ${q.question}`, text })),
    ),
  ),
);

const ACT_TEXTS: Text[] = ACTS.flatMap((act) =>
  strings([act.title, act.theme, act.lore, act.preview, act.nextAct]).map((text) => ({ owner: { kind: 'act' as const, id: act.numeral }, where: `patro ${act.numeral}`, text })),
);

// --- Hlášky a ukázky kroku: hra jen podle ukázky kroku, s jednou chybou na začátku úlohy ---

type Game = AltarGame | InscriptionGame | CascadeGame | TideGame | GateGame | TableGame | MaskGame | MachineGame | MosaicGame | HealerGame;

function createGame(level: PuzzleLevel, emit: (e: GameEvent) => void): Game {
  switch (level.kind) {
    case 'altar':
      return new AltarGame(level, emit);
    case 'inscription':
      return new InscriptionGame(level, emit);
    case 'cascade':
      return new CascadeGame(level, emit);
    case 'tide':
      return new TideGame(level, emit);
    case 'gate':
      return new GateGame(level, emit);
    case 'table':
      return new TableGame(level, emit);
    case 'mask':
      return new MaskGame(level, emit);
    case 'machine':
      return new MachineGame(level, emit);
    case 'mosaic':
      return new MosaicGame(level, emit);
    case 'healer':
      return new HealerGame(level, emit);
  }
}

/** Počet krystalů hádanky, jak ho počítá obrazovka komnaty (Level.svelte). */
function bitsOf(l: PuzzleLevel): number {
  if (l.kind === 'cascade') return l.config.width;
  if (l.kind === 'gate' || l.kind === 'table') return l.config.tasks[0].circuit.inputs.length;
  if (l.kind === 'mask') return l.config.bits;
  if (l.kind === 'mosaic' || l.kind === 'healer') return 8;
  if (l.kind === 'machine') return l.config.tasks[0].machine.inputs.length;
  return l.config.bits;
}

/** Náhradní rozhraní komnaty: efekty nic nedělají, repliky Echa a hlášení čtečce se zapíšou do out. */
function recorder(level: () => PuzzleLevel, out: string[]): LevelCtx {
  const echo = new Echo();
  const say = echo.say.bind(echo);
  const add = echo.add.bind(echo);
  echo.say = (lines, tone) => {
    out.push(...lines);
    say(lines, tone);
  };
  echo.add = (lines) => {
    out.push(...lines);
    add(lines);
  };
  return {
    level,
    bits: () => bitsOf(level()),
    echo,
    readOn: () => {},
    announce: (text) => out.push(text),
    words: (mask) => toBinaryString(mask, bitsOf(level())),
    failFx: () => {},
    stepFx: () => {},
    puff: () => {},
    centerOf: () => ({ x: 0, y: 0 }),
    stage: () => undefined,
    pulse: () => {},
    wobble: () => {},
    said: freshFlags(),
  };
}

function handle(ctx: LevelCtx, e: GameEvent, out: string[]) {
  switch (e.kind) {
    case 'altar':
      return onAltar(ctx, e.event, e.state);
    case 'inscription':
      return onInscription(ctx, e.event, e.state);
    case 'cascade':
      return onCascade(ctx, e.event, e.state);
    case 'tide':
      return onTide(ctx, e.event, e.state);
    case 'gate':
      return onGate(ctx, e.event, e.state);
    case 'table':
      return onTable(ctx, e.event, e.state);
    case 'mask':
      return onMask(ctx, e.event, e.state);
    case 'machine':
      return onMachine(ctx, e.event, e.state);
    case 'healer':
      return onHealer(ctx, e.event, e.state);
    case 'mosaic':
      return onMosaic(ctx, e.event, e.state);
    case 'settled':
      out.push(e.text);
      return;
  }
}

/** Úloha, ve které hra je (u cílů Dílny i s pořadím cíle, u plynoucího nápisu s krystalem). */
const taskKey = (g: Game): string => `${g.step}:${g.kind === 'machine' ? g.state.goal : g.kind === 'inscription' ? g.state.passed : 0}`;

/** Čtení nápisu: kotouče nastaví číslicemi z klávesnice. */
function setDial(g: InscriptionGame, value: number) {
  for (const d of value.toString(g.radix).padStart(g.wheels, '0')) g.typeDigit(parseInt(d, g.radix));
}

/** Jedna chyba na začátku úlohy: prázdná deska potvrzená, Zkouška bez kamenů, jiný krystal nebo páka. */
function spoil(g: Game) {
  switch (g.kind) {
    case 'cascade':
    case 'table':
      if (g.kind === 'table' && g.view.task.mode === 'identify') {
        const task = g.view.task;
        return g.pick(task.choices.find((r) => r !== task.answer)!);
      }
      return g.confirm();
    case 'inscription':
      return g.reading ? g.confirm() : g.toggle(0);
    case 'gate':
      return g.view.task.mode === 'explore' ? g.toggleInput(0) : g.test();
    case 'machine':
      return g.view.task.mode === 'build' ? g.test() : g.toggleInput(0);
    case 'tide':
      // Tip na kotouči (II-13): jedna jednička navíc a jedna méně, ať zazní obě hlášky po netrefě.
      if (g.level.config.tip) {
        const n = (bestTip(g.level.config, g.state) ?? 2) - 1;
        g.setTip(n);
        g.pour();
        // Přitékání, netrefa a návrat nádoby na start.
        vi.advanceTimersByTime(5000);
        g.setTip(n + 2);
        return g.pour();
      }
      // Dělení posunem (F2): i předčasné Potvrdit, ať hláška po chybném potvrzení projde pravidly.
      if (g.level.config.confirm) g.confirm();
      return g.pull(g.level.config.ops[0]);
    case 'altar':
    case 'mask':
      return g.toggle(0);
    case 'healer': {
      const task = g.view.task;
      if (task.mode === 'find') return g.touch((task.flaw + 1) % task.good.length);
      if (g.settledHint) g.touch(0);
      return g.confirm();
    }
    case 'mosaic': {
      const task = g.view.task;
      if (task.mode === 'choice') return g.pick((task.correct + 1) % task.options.length);
      if (task.mode === 'decode') return g.leaf(task.codes.findIndex((x) => x.char !== task.text[0]));
      if (task.mode === 'estimate') {
        // Špatný základ, pak správný základ se špatným výsledkem: zazní oba důvody.
        g.choose('size', (task.base + 1) % task.bases.length);
        g.choose('depth', (task.value + 1) % task.values.length);
        g.confirm();
        g.choose('size', task.base);
        return g.confirm();
      }
      if (task.mode === 'walk') return g.go(task.shelves.findIndex((x) => x.at !== task.start && x.at !== shelfAt(task, task.start).next));
      if (task.mode === 'draw') return g.paint(task.target.length - 1);
      return g.confirm();
    }
  }
}

/** Hráč se dotkne prvku, který ukázka kroku zvýraznila. */
function act(g: Game) {
  switch (g.kind) {
    case 'altar':
      return g.toggle(g.hintTarget!);
    case 'inscription':
      if (!g.reading) return g.toggle(g.hintTarget!);
      // U plynoucího nápisu váha všeho, co zatím prošlo, ne celý nápis.
      setDial(g, g.dialTarget!);
      return g.confirm();
    case 'cascade':
      return g.toggle(g.hintCell!);
    case 'tide': {
      const op = g.hintOp;
      if (op) return g.pull(op);
      if (g.hintTip !== null) {
        g.setTip(g.hintTip);
        return g.pour();
      }
      if (/Zpět\.$/.test(g.stepHint ?? '')) return g.undo();
      return g.pull(g.level.config.ops[0]);
    }
    case 'gate': {
      const h = g.hintTarget;
      if (!h) return g.test();
      if ('input' in h) return g.toggleInput(h.input);
      if ('node' in h) return g.cycleRune(h.node);
      return g.cycleWire(h.socket);
    }
    case 'table': {
      const h = g.hintTarget!;
      return 'rune' in h ? g.pick(h.rune) : g.toggleCell(h.row);
    }
    case 'mask':
      return g.toggle(g.hintTarget!);
    case 'healer': {
      const h = g.hintTarget!;
      return g.touch('cell' in h ? h.cell : h.board);
    }
    case 'mosaic': {
      const a = hintAction(g.state, g.hintTarget!);
      if (a.do === 'paint') return g.paint(a.cell);
      if (a.do === 'set') return g.set(a.index, a.value);
      if (a.do === 'choose') return g.choose(a.param, a.index);
      if (a.do === 'color') return g.setColor(a.value);
      if (a.do === 'pick') return g.pick(a.option);
      if (a.do === 'go') return g.go(a.shelf);
      if (a.do === 'leaf') return g.leaf(a.leaf);
      return g.confirm();
    }
    case 'machine': {
      const h = g.hintTarget;
      if (!h) return g.test();
      if ('input' in h) return g.toggleInput(h.input);
      if ('pulse' in h) return g.pulse();
      if ('node' in h) return g.cycleRune(h.node);
      return g.cycleWire(h.socket);
    }
  }
}

/** Deska sedí a ukázka kroku řekla, co zbývá: potvrdit, nebo spustit Zkoušku. */
function finish(g: Game, where: string) {
  switch (g.kind) {
    case 'cascade':
    case 'table':
    case 'inscription':
    case 'tide':
    case 'mosaic':
    case 'healer':
      return g.confirm();
    case 'gate':
    case 'machine':
      return g.test();
    default:
      throw new Error(`${where}: ${g.kind} nemá co potvrdit`);
  }
}

/** Odehraje část podle ukázky kroku a vrátí všechno, co Echo řeklo a co slyšela čtečka. */
function play(part: PuzzleLevel, seed: number, where: string): string[] {
  const out: string[] = [];
  const random = vi.spyOn(Math, 'random').mockImplementation(seeded(9100 + seed));
  try {
    let current: Game | null = null;
    const ctx = recorder(() => current?.level ?? part, out);
    const g = createGame(part, (e) => handle(ctx, e, out));
    current = g;
    let spoiled = '';
    for (let guard = 0; g.phase === 'play'; guard++) {
      if (guard > 5000) throw new Error(`${where}: hra podle ukázky kroku nedošla do konce`);
      if (g.holding) {
        vi.advanceTimersByTime(HOLD_MS);
        continue;
      }
      if (taskKey(g) !== spoiled) {
        spoiled = taskKey(g);
        spoil(g);
        continue;
      }
      if (g.hintLevel < 3) {
        const before = g.hintLevel;
        g.useHint();
        if (g.hintLevel === before) finish(g, where);
        continue;
      }
      if (g.stepHint) out.push(g.stepHint);
      act(g);
      if (g.stepHint) out.push(g.stepHint);
    }
    while (g.phase === 'quiz') {
      g.answer(g.question!.correct);
      g.continueQuiz();
    }
    return out;
  } finally {
    random.mockRestore();
  }
}

/** Odehrané texty všech pater (naplní je beforeAll, hra potřebuje falešné hodiny). */
const STEP_TEXTS: Text[] = [];

beforeAll(() => {
  vi.useFakeTimers();
  for (const level of LEVELS) {
    partsOf(level).forEach((part, k) => {
      const variants: { seed: number; part: PuzzleLevel }[] = [{ seed: 0, part }];
      if (part.generate) for (let seed = 1; seed <= PLAY_SEEDS; seed++) variants.push({ seed, part: { ...part, config: part.generate(seeded(seed)) } as PuzzleLevel });
      for (const v of variants) {
        const where = `${level.id} ${part.title} (hra, los ${v.seed}, část ${k + 1})`;
        for (const text of play(v.part, v.seed, where)) STEP_TEXTS.push({ owner: { kind: 'step', id: level.id }, where, text });
      }
    });
  }
}, 120_000);

afterAll(() => {
  vi.useRealTimers();
});

const allTexts = (): Text[] => [...ROOM_TEXTS, ...QUIZ_TEXTS, ...KODEX_TEXTS, ...REVIEW_TEXTS, ...ACT_TEXTS, ...STEP_TEXTS];

/** Porušení jako čitelný seznam: místo a text. */
const report = (bad: { where: string; text: string; why: string }[]): string[] => [...new Set(bad.map((b) => `${b.where} [${b.why}]: ${b.text}`))];

describe('C1: společný test textů', () => {
  it('sběr textů pokryl všechna patra, Kodex, kvízy, schody i odehrané hlášky', () => {
    expect(new Set(ROOM_TEXTS.map((t) => t.owner.id)).size).toBe(LEVELS.length);
    expect(KODEX_TEXTS.length).toBeGreaterThan(KODEX.length * 4);
    expect(new Set(QUIZ_TEXTS.map((t) => t.owner.id)).size).toBeGreaterThan(40);
    expect(new Set(REVIEW_TEXTS.map((t) => t.owner.id))).toEqual(new Set(ACTS.filter((a) => a.review).map((a) => a.numeral)));
    expect(new Set(STEP_TEXTS.map((t) => t.owner.id)).size).toBe(LEVELS.length);
    // Hlášky po chybě a ukázky kroku opravdu zazněly (ne jen repliky z dat).
    const steps = STEP_TEXTS.map((t) => t.text).join('\n');
    expect(steps).toContain('Výsledek nepřijat.');
    expect(steps).toContain('Brána se nepohnula.');
    expect(steps).toContain('Do zvýrazněného kamene patří');
    expect(steps).toMatch(/[Zz]výrazněný krystal (rozsviť|zhasni)/);
    expect(steps).toContain('První krok je páka');
    expect(new Set(STEP_TEXTS.map((t) => t.text)).size).toBeGreaterThan(1000);
  });

  it('žádné zakázané obraty: rod k hráči, klik, akt, dvojsmysly, zájmeno bez předmětu', () => {
    const bad = allTexts().flatMap((t) => forbiddenIn(t.text).map((why) => ({ ...t, why })));
    expect(report(bad)).toEqual([]);
  });

  it('záměny ze slovníčku: přetečení, parita, odliv, spodní číslice', () => {
    const bad = allTexts().flatMap((t) =>
      CONFUSIONS.filter((c) => c.re.test(t.text) && !c.allowed(t.text, t.owner)).map((c) => ({ ...t, why: c.name })),
    );
    expect(report(bad)).toEqual([]);
  });

  it('slovo parita zazní jen v jediné větě záznamu parita a v záznamech hlídačů, které ji překládají', () => {
    const said = allTexts().filter((t) => !(t.owner.kind === 'kodex' && GUARD_LAWS.includes(t.owner.id))).flatMap((t) => sentences(t.text).filter((s) => /[Pp]arit/u.test(s)).map((s) => `${t.where}: ${s}`));
    expect([...new Set(said)]).toEqual([expect.stringMatching(/^Kodex parita: .*parita/)]);
  });

  it('kvíz, který píše dvojkové číslo s indexem ₂, ho tak píše i v nápovědě, vysvětlení a why', () => {
    // Tři a víc číslic 0 a 1, nebo nula na začátku: dvojkové číslo. Možnosti jsou kombinace krystalů,
    // ty index nemají. Otázky bez indexu se dívají na kombinaci krystalů (nápis, oktáva), ty test nechá být.
    const BARE = /(?<![\d₀-₉])(0[01]+|[01]{3,})(?![\d₂])/gu;
    const bad: string[] = [];
    const items = [
      ...LEVELS.flatMap((l) => partsOf(l).flatMap((p) => (p.quiz ?? []).map((item) => ({ where: l.id, item })))),
      ...ACTS.flatMap((a) => (a.review ?? []).map((item) => ({ where: `schody do ${a.numeral}`, item }))),
    ];
    for (const { where, item } of items) {
      for (const q of quizSamples(item)) {
        if (!/[01]{2,}₂/u.test(q.question)) continue;
        for (const text of [q.hint, q.explain, ...(q.why ?? [])])
          for (const m of text.matchAll(BARE)) bad.push(`${where}: ${q.question} → ${text.slice(Math.max(0, m.index - 15), m.index + 15)}`);
      }
    }
    expect([...new Set(bad)]).toEqual([]);
  });

  it('× a ÷ v Kodexu a kvízech jen u pák a kola (R7)', () => {
    const bad = [...KODEX_TEXTS, ...QUIZ_TEXTS, ...REVIEW_TEXTS].flatMap((t) => signsIn(t.text).map((why) => ({ ...t, why })));
    expect(report(bad)).toEqual([]);
  });

  it('hlášky, které hra podle ukázky kroku neodehraje: statické texty slovníků a obsluhy komnat', () => {
    // Hra jde po ukázce kroku s jednou chybou na úlohu, takže větve jako „Skoro…“, výpůjčky přes
    // nuly nebo přerušený Tichý krok nezazní. Jejich texty se proto projdou přímo ze zdrojů
    // (řetězce bez komentářů, místo ${…} tři tečky).
    const bad: string[] = [];
    let count = 0;
    for (const [file, src] of Object.entries(WORD_SOURCES)) {
      for (const text of literals(src)) {
        count++;
        const why = [...forbiddenIn(text), ...CONFUSIONS.filter((c) => c.name.startsWith('spodní') && c.re.test(text)).map((c) => c.name)];
        if (why.length) bad.push(`${file} [${why.join('; ')}]: ${text}`);
      }
    }
    expect(Object.keys(WORD_SOURCES).length).toBeGreaterThan(10);
    expect(count).toBeGreaterThan(200);
    expect(bad).toEqual([]);
  });

  it('komponenty .svelte: aria-label, title, popisky a texty v šablonách (E4)', () => {
    // Čtečka slyší aria-label a hráč čte šablony stejně jako texty komnat („Kliknutím“ bylo jen tady).
    // Výjimky nejsou potřeba: komentáře a styly se nečtou a zbylé řetězce (třídy, cesty v SVG)
    // žádný zakázaný obrat neobsahují. Kdyby nějaký přibyl, patří sem s komentářem proč.
    const bad: string[] = [];
    let count = 0;
    for (const [file, src] of Object.entries(SVELTE_SOURCES)) {
      for (const text of svelteTexts(src)) {
        count++;
        const why = [...forbiddenIn(text), ...CONFUSIONS.filter((c) => c.name.startsWith('spodní') && c.re.test(text)).map((c) => c.name)];
        if (why.length) bad.push(`${file} [${why.join('; ')}]: ${text}`);
      }
    }
    expect(Object.keys(SVELTE_SOURCES).length).toBeGreaterThan(40);
    expect(count).toBeGreaterThan(500);
    expect(bad).toEqual([]);
  });
});

/** Zdroje hlášek a ukázek kroku: slovníky src/game/words/*Words.ts, settledHint.ts a obsluha komnat. */
const WORD_SOURCES = import.meta.glob<string>(['../game/words/*Words.ts', '../game/words/settledHint.ts', '../ui/screens/level/*.ts', '!../ui/screens/level/*.test.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** Komponenty rozhraní (src/ui/**): aria-label, title, popisky a texty v šablonách. */
const SVELTE_SOURCES = import.meta.glob<string>('../ui/**/*.svelte', { query: '?raw', import: 'default', eager: true });

/** Řetězcové literály zdroje, které hráč čte ('…', "…" a statické části `…`), bez komentářů. */
function literals(src: string): string[] {
  const BS = '\\';
  const out: string[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') {
      i = src.indexOf('\n', i);
      if (i < 0) break;
      continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      i = src.indexOf('*/', i) + 2;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') {
      let s = '';
      let depth = 0;
      let j = i + 1;
      for (; j < src.length && (depth > 0 || src[j] !== c); j++) {
        if (src[j] === BS) s += src[++j];
        else if (c === '`' && depth === 0 && src[j] === '$' && src[j + 1] === '{') {
          depth = 1;
          j++;
          s += '…';
        } else if (depth > 0) depth += src[j] === '{' ? 1 : src[j] === '}' ? -1 : 0;
        else s += src[j];
      }
      out.push(s);
      i = j + 1;
      continue;
    }
    i++;
  }
  return out.filter(isText);
}

/** Konec řetězce '…', "…" nebo `…` (u šablony i s vnořenými ${…}), který začíná na start. */
function stringEnd(src: string, start: number): number {
  const q = src[start];
  for (let j = start + 1; j < src.length; j++) {
    if (src[j] === '\\') j++;
    else if (src[j] === q) return j;
    else if (q === '`' && src[j] === '$' && src[j + 1] === '{') j = exprEnd(src, j + 1);
  }
  return src.length - 1;
}

/** Konec výrazu {…}, který začíná na start: vnořené závorky a řetězce s } uvnitř se přeskočí. */
function exprEnd(src: string, start: number): number {
  let depth = 0;
  for (let j = start; j < src.length; j++) {
    const c = src[j];
    if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return j;
    else if (c === "'" || c === '"' || c === '`') j = stringEnd(src, j);
  }
  return src.length - 1;
}

/**
 * Texty komponenty .svelte, které hráč čte nebo slyší čtečkou: řetězce ve skriptu (literals),
 * řetězce ve výrazech {…} šablony, hodnoty atributů (aria-label, title, label…) a text mezi
 * značkami. Místo {…} v atributu nebo textu tři tečky. Styly a komentáře (HTML, řádkové
 * i blokové) se nečtou.
 */
function svelteTexts(src: string): string[] {
  const out: string[] = [];
  const markup = src
    .replace(/<style[^>]*>[\s\S]*?<\/style>/g, '')
    .replace(/<script[^>]*>([\s\S]*?)<\/script>/g, (_, code: string) => {
      out.push(...literals(code));
      return '';
    })
    .replace(/<!--[\s\S]*?-->/g, '');
  let flat = '';
  for (let i = 0; i < markup.length; i++) {
    if (markup[i] !== '{') {
      flat += markup[i];
      continue;
    }
    const end = exprEnd(markup, i);
    out.push(...literals(markup.slice(i + 1, end)));
    flat += '…';
    i = end;
  }
  for (const m of flat.matchAll(/=\s*"([^"]*)"|=\s*'([^']*)'/g)) out.push(m[1] ?? m[2]);
  out.push(...flat.split(/<[^>]*>/).map((s) => s.replace(/\s+/g, ' ').trim()));
  // Bez písmen (jen tři tečky za výrazy, značky ● a ○) to není text.
  return out.filter((s) => isText(s) && /\p{L}/u.test(s));
}

describe('C1: pravidla textů sama (kontrola 0.4.5)', () => {
  it('rod k hráči i v podmiňovacím a zvratném tvaru, „sám“ i s velkým písmenem, hovorové „taky“', () => {
    for (const bad of [
      'Kolikrát musíš rozpůlit, abys dělil čtyřmi?',
      'Kdybys rozsvítil levý krystal…',
      'Všiml sis?',
      'Spletl ses.',
      'Sám to nezvládneš.',
      'Krystaly zleva taky 8, 4, 2, 1.',
    ])
      expect(forbiddenIn(bad), bad).not.toEqual([]);
    for (const good of ['Kolikrát musíš rozpůlit, když chceš dělit čtyřmi?', 'Výpůjčka prošla několika sloupci.', 'Krystaly zleva také 8, 4, 2, 1.'])
      expect(forbiddenIn(good), good).toEqual([]);
  });

  it('spodní číslice i na začátku věty', () => {
    const spodni = CONFUSIONS.find((c) => c.name.startsWith('spodní'))!;
    expect(spodni.re.test('Výluka. Spodní číslice je 1, jen když svítí právě jedno světlo.')).toBe(true);
    expect(spodni.re.test('Ve spodním číslici…')).toBe(true);
  });

  it('× a ÷ jen hned za pákou nebo kolem, i na začátku věty, ne uvnitř slova', () => {
    for (const ok of ['Páka ×2 zdvojí celé číslo.', 'Kolo žádá ÷ 8.', 'Tahle páka ×2 posune světla.', 'na kole ÷2']) expect(signsIn(ok), ok).toEqual([]);
    for (const bad of ['Ve škole × znamená totéž co ·', 'okolo ×2', 'Spočítej 6 × 2.']) expect(signsIn(bad), bad).not.toEqual([]);
  });

  it('texty komponent .svelte: skript, výrazy, atributy a text, bez stylů a komentářů (0.4.6)', () => {
    const src = [
      '<script lang="ts">',
      '  // Kliknutím v komentáři nevadí.',
      "  const label = (on: boolean) => (on ? `Kámen ${1} s runou. Kliknutím vyber jinou.` : 'Prázdný kámen.');",
      '</script>',
      '<!-- Klik v komentáři šablony také ne. -->',
      '<button aria-label="Vstup {name}: {on ? \'světlo\' : \'stín\'}" title="Tep Srdce (T)">Zkouška</button>',
      '<p class="note">Vyber řádek a {what} se ukáže.</p>',
      '<style>/* kliknutím se pootočí */ .a { color: red; }</style>',
    ].join('\n');
    const texts = svelteTexts(src);
    expect(texts).toEqual(
      expect.arrayContaining(['Kámen … s runou. Kliknutím vyber jinou.', 'Prázdný kámen.', 'světlo', 'stín', 'Vstup …: …', 'Tep Srdce (T)', 'Vyber řádek a … se ukáže.']),
    );
    expect(texts.filter((t) => forbiddenIn(t).length)).toEqual(['Kámen … s runou. Kliknutím vyber jinou.']);
    // Skutečné komponenty: aria-label z funkce ve skriptu i text v šabloně.
    const board = svelteTexts(SVELTE_SOURCES['../ui/gate/Board.svelte']);
    expect(board).toContain('Točitý kámen …. vstupu runy …: ……. Dotykem pootočíš.');
    expect(svelteTexts(SVELTE_SOURCES['../ui/gate/Gate.svelte'])).toContain('Brána žádá');
  });
});

// --- Odkazy na komnaty a záznamy Kodexu ---

/** Komnata, která záznam Kodexu odemyká. */
/**
 * Komnaty, které záznam přeloží. Většinu záznamů jediná, společný záznam víc (Čtveřicový glyf:
 * I-13 a V-1, docs/PATRO-V.md, kap. 2.3). První je komnata, ve které je záznam doma.
 */
const ROOMS_OF_KODEX = new Map<string, string[]>();
for (const l of LEVELS) if (l.kodex) ROOMS_OF_KODEX.set(l.kodex, [...(ROOMS_OF_KODEX.get(l.kodex) ?? []), l.id]);
const floorOf = (id: string): number => ACTS.indexOf(actOf(id));
const basicIndex = (id: string): number => BASIC_PATH.findIndex((l) => l.id === id);

/**
 * Leží komnata owner na cestě ke komnatě target? Základní cesta před ní (brána patra otevře další
 * patro), z Hlubších síní navíc celé základní cesty téhož a dřívějších pater a Hlubší síně téhož
 * patra s nižším číslem. Hlubší síně jsou nepovinné: komnaty základní cesty na ně odkazovat
 * nesmí. Hlubší síně dřívějších pater taky ne: src/game/progress/unlock.ts otevře Hlubší síně patra po
 * jeho bráně, i když hráč Hlubší síně dřívějších pater neprošel.
 */
function onPath(target: string, owner: string): boolean {
  if (target === owner) return true;
  if (!isAdvanced(owner)) return isAdvanced(target) ? floorOf(owner) <= floorOf(target) : basicIndex(owner) < basicIndex(target);
  if (!isAdvanced(target)) return false;
  return floorOf(owner) === floorOf(target) && roomNumber(owner) < roomNumber(target);
}

/**
 * Ke kterým komnatám text patří (u schodů brána předchozího patra). Společný záznam Kodexu patří
 * všem komnatám, které ho přeloží: jeho text musí sedět na cestě ke každé. Karty pater záměrně
 * ukazují dopředu: bez kontroly.
 */
function roomsOf(owner: TextOwner): string[] {
  switch (owner.kind) {
    case 'room':
    case 'quiz':
    case 'step':
      return [owner.id];
    case 'kodex':
      return ROOMS_OF_KODEX.get(owner.id) ?? [];
    case 'review': {
      const k = ACTS.findIndex((a) => a.numeral === owner.id);
      return k > 0 ? [gateOf(ACTS[k - 1])] : [];
    }
    case 'act':
      return [];
  }
}

/**
 * Vzor jména v textu i se skloňováním: u slova končícího samohláskou se koncovka uvolní
 * (Pouto → Pouta, Výluka → Výluku), slovo končící souhláskou smí jen přibrat koncovku
 * (Obraceč → Obracečem). Střídání při skloňování: k/c (Výluce, Výpůjčce, Desce, Misce),
 * h/z, ť/t (Prapečeti), ď/d, ň/n na konci kmene a krácení á/a (Zabaleném kameni). Velké písmeno
 * na začátku platí: jména komnat, run a záznamů se píšou velkým.
 */
function nameRe(name: string): RegExp {
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const SWAP: Record<string, string> = { k: '[kc]', h: '[hz]', ť: '[ťt]', ď: '[ďd]', ň: '[ňn]' };
  const alt = (stem: string) => esc(stem).replace(/[khťďň]$/u, (c) => SWAP[c]).replace(/á/gu, '[áa]');
  const words = name
    .replace(/[?!.,]/g, '')
    .split(/\s+/)
    .map((w) => {
      if (w.length <= 2) return `${esc(w)}(?!\\p{L})`;
      const stem = w.replace(/[aeiouyáéěíóúůý]+$/u, '');
      // Nejvýš tři písmena koncovky: Pouto → Poutem, ale ne Poutníků.
      return `${alt(stem.length >= 3 ? stem : w)}\\p{L}{0,3}(?!\\p{L})`;
    });
  return new RegExp(`(?<!\\p{L})${words.join('[\\s,]+')}`, 'u');
}

/**
 * Jména, která v textu odkazují na komnatu nebo záznam Kodexu: jména komnat, jména záznamů
 * (víceslovné jméno z několika jmen run se rozdělí, Zlomené pouto, Zavřené rozcestí a Rovnost)
 * a jména run. Jedno jméno může mít víc komnat (Rovnost: Řetězy i Rovnost a Důsledek): stačí,
 * když na cestě leží kterákoli.
 */
const NAMES = new Map<string, Set<string>>();
const addName = (name: string, room: string | undefined) => {
  if (!room) return;
  if (!NAMES.has(name)) NAMES.set(name, new Set());
  NAMES.get(name)!.add(room);
};
for (const level of LEVELS) addName(level.title, level.id);
for (const e of KODEX) {
  const parts = e.ancientName.split(/, | a /);
  const names = parts.length > 1 && parts.every((p) => /^\p{Lu}/u.test(p)) ? [e.ancientName, ...parts] : [e.ancientName];
  for (const name of names) for (const room of ROOMS_OF_KODEX.get(e.id) ?? []) addName(name, room);
}
for (const [rune, name] of Object.entries(RUNE_NAME)) {
  const kodex = RUNE_KODEX[rune as keyof typeof RUNE_KODEX];
  if (kodex) for (const room of ROOMS_OF_KODEX.get(kodex) ?? []) addName(name, room);
}
/**
 * Slova, která hra používá dřív, než je Kodex přeloží: krystal je od první komnaty, Kaskáda je
 * jméno kamenné stěny od II-0 (záznam Kaskáda přijde až ve Velké kaskádě) a deska zákona se
 * poprvé vyplňuje v Poutu (záznam přijde v III-5). Oktávu (záznam z I-10) zavádí na základní
 * cestě V-1 (docs/PATRO-V.md, kap. 4).
 */
addName('Krystal', 'I-0');
addName('Kaskáda', 'II-0');
addName('Deska zákona', 'III-2');
addName('Oktáva', 'V-1');

/**
 * Vzory jmen. Zrcadlo (jednotné číslo) je v patře I postup Tichého kroku, ne komnata Zrcadla
 * (III-8). Řetězení přenosu (Kodex Kaskády) ani Řetěz sčítaček nejsou Řetězy (III-6).
 */
const NAME_RE = new Map([...NAMES.keys()].map((name) => [name, nameRe(name)]));
NAME_RE.set('Zrcadla', /(?<!\p{L})Zrcad(la|el|lech|lům|ly)(?!\p{L})/u);
NAME_RE.set('Řetězy', /(?<!\p{L})Řetěz(y|ů|ům|ech|ích)(?!\p{L})/u);
/**
 * Pojmy, které se píšou malým písmenem, a přesto patří komnatě: oktáva zazní poprvé v I-10
 * (Hlubší síň) a na základní cestě ve V-1. Moderní jména záznamů z Hlubších síní, na která text
 * odkazuje jako na pojem bez vysvětlení: funkce většiny (III-10) a De Morganovy zákony (III-8).
 * Grayův kód ne: I-3 to jméno zavádí sama („Tenhle postup má i moderní jméno“). Stačí, když na cestě
 * leží kterákoli z komnat.
 */
const CONCEPTS: [RegExp, string[]][] = [
  [/(?<!\p{L})[Oo]ktáv/u, ['I-10', 'V-1']],
  [/(?<!\p{L})[Ff]unkc\p{L}* většiny/u, ['III-10']],
  [/(?<!\p{L})De Morgan/u, ['III-8']],
];
/** Id komnaty přímo v textu („II-5“). */
const ROOM_ID = /(?<![\p{L}\d-])(I{1,3}|IV|V)-(\d{1,2})(?!\d)/gu;

describe('C1: odkazy jen na komnaty a záznamy Kodexu na cestě', () => {
  it('jména se v datech najdou', () => {
    for (const [name, re] of NAME_RE) expect(name, name).toMatch(re);
    expect(NAMES.get('Rovnost')).toEqual(new Set(['III-6', 'III-9']));
    expect(NAMES.get('Kolik kombinací?')).toEqual(new Set(['I-3']));
    expect('Vzpomeň si na Kolik kombinací: deska…').toMatch(NAME_RE.get('Kolik kombinací?')!);
    expect('jako v Tichém kroku').toMatch(NAME_RE.get('Tichý krok')!);
    expect('Přijato. Poutníků: 3.').not.toMatch(NAME_RE.get('Pouto')!);
    expect('Řetězení přenosu').not.toMatch(NAME_RE.get('Řetězy')!);
    expect('Zrcadlo: projdi osm kombinací').not.toMatch(NAME_RE.get('Zrcadla')!);
    // Skloňování se střídáním souhlásek a krácením samohlásky (kontrola 0.4.5).
    const declined: [string, string][] = [
      ['Výluka', 'Kodex o Výluce'],
      ['Výpůjčka', 'jako ve Výpůjčce'],
      ['Deska zákona', 'na Desce zákona'],
      ['Prapečeť', 'jako v Prapečeti'],
      ['Zabalený kámen', 'v Zabaleném kameni'],
      ['Miska zbytku', 'v Misce zbytku'],
    ];
    for (const [name, text] of declined) expect(text, name).toMatch(NAME_RE.get(name)!);
  });

  it('cesta: základ před komnatou, Hlubší síně jen z Hlubších síní', () => {
    expect(onPath('I-11', 'I-3')).toBe(true);
    expect(onPath('I-3', 'I-11')).toBe(false);
    expect(onPath('II-3', 'I-11')).toBe(false);
    // Hlubší síně dřívějšího patra hráč projít nemusel (unlock.ts): oktáva z I-10 ve III-12 ne.
    expect(onPath('II-10', 'I-11')).toBe(false);
    expect(onPath('III-12', 'I-10')).toBe(false);
    expect(onPath('III-12', 'I-7')).toBe(true);
    expect(onPath('II-10', 'II-6')).toBe(true);
    expect(onPath('II-10', 'II-12')).toBe(false);
    expect(onPath('II-10', 'III-1')).toBe(false);
    expect(onPath('IV-3', 'I-10')).toBe(false);
    expect(onPath('III-1', 'II-7')).toBe(true);
    expect(roomsOf({ kind: 'review', id: 'III' })).toEqual(['II-7']);
    expect(roomsOf({ kind: 'kodex', id: 'vyluka' })).toEqual(['III-4']);
    expect(roomsOf({ kind: 'kodex', id: 'glyf' })).toEqual(['I-13', 'V-1']);
    // Oktávu zná hráč základní cesty od V-1 (Šestnáct znaků), hráč Hlubších síní od I-10.
    expect(onPath('V-1', 'V-0')).toBe(true);
    expect(onPath('V-1', 'I-10')).toBe(false);
    expect(NAMES.get('Oktáva')).toEqual(new Set(['I-10', 'V-1']));
  });

  it('text komnaty jmenuje jen komnatu nebo záznam, který leží na cestě k ní', () => {
    const bad: { where: string; text: string; why: string }[] = [];
    for (const t of allTexts()) {
      // {{slovo|klíč}} je nečitelné slovo: dokud Kodex klíč nepřeloží, ukazuje se jako glyfy.
      const text = t.text.replace(/\{\{[^}]*\}\}/g, '');
      for (const room of roomsOf(t.owner)) {
        for (const [name, re] of NAME_RE) {
          if (re.test(text) && ![...NAMES.get(name)!].some((owner) => onPath(room, owner))) bad.push({ ...t, why: `${name} (${[...NAMES.get(name)!].join(', ')}) v ${room}` });
        }
        for (const [re, owners] of CONCEPTS) if (re.test(text) && !owners.some((owner) => onPath(room, owner))) bad.push({ ...t, why: `${re.source} (${owners.join(', ')}) v ${room}` });
        for (const m of text.matchAll(ROOM_ID)) if (LEVELS.some((l) => l.id === m[0]) && !onPath(room, m[0])) bad.push({ ...t, why: `${m[0]} v ${room}` });
      }
    }
    expect(report(bad)).toEqual([]);
  });
});

// --- C7: why u kvízů ---

/** Pevné otázky všech pater (i v částech smíšených komnat) a Strážců schodů. */
const FIXED: { where: string; q: QuizQuestion }[] = [
  ...LEVELS.flatMap((l) => partsOf(l).flatMap((p) => (p.quiz ?? []).filter((q): q is QuizQuestion => typeof q !== 'function').map((q) => ({ where: l.id, q })))),
  ...ACTS.flatMap((a) => (a.review ?? []).filter((q): q is QuizQuestion => typeof q !== 'function').map((q) => ({ where: `schody do ${a.numeral}`, q }))),
];
/** Losované otázky (komnaty i schody), každá přes SEEDS semínek. */
const GENERATED: { where: string; q: QuizQuestion }[] = [
  ...LEVELS.flatMap((l) => partsOf(l).flatMap((p) => (p.quiz ?? []).filter((q) => typeof q === 'function').flatMap((q) => quizSamples(q).map((s) => ({ where: l.id, q: s }))))),
  ...ACTS.flatMap((a) => (a.review ?? []).filter((q) => typeof q === 'function').flatMap((q) => quizSamples(q).map((s) => ({ where: `schody do ${a.numeral}`, q: s })))),
];

/** Chybějící why: prázdné u distraktoru, neprázdné u správné odpovědi, jiná délka než možnosti. */
function whyGaps({ where, q }: { where: string; q: QuizQuestion }): string[] {
  const why = q.why ?? [];
  if (why.length !== q.options.length) return [`${where}: ${q.question} (why má ${why.length} položek, možností je ${q.options.length})`];
  return q.options.flatMap((o, k) =>
    k === q.correct
      ? why[k] === ''
        ? []
        : [`${where}: ${q.question} → správná „${o}“ má why`]
      : why[k].trim().length > 5
        ? []
        : [`${where}: ${q.question} → „${o}“ bez why`],
  );
}

describe('C7: why u každého distraktoru', () => {
  it('pevné otázky všech pater, částí smíšených komnat a Strážců schodů', () => {
    expect(FIXED.length).toBeGreaterThan(40);
    expect(FIXED.flatMap(whyGaps)).toEqual([]);
  });

  it('losované otázky: why u každé typické chyby i u ostatních distraktorů', () => {
    expect(GENERATED.length).toBeGreaterThan(40 * SEEDS);
    expect([...new Set(GENERATED.flatMap(whyGaps))]).toEqual([]);
  });

  it('možnosti se neopakují, pevné otázky nemají dvě stejná why', () => {
    for (const { where, q } of [...FIXED, ...GENERATED]) expect(new Set(q.options).size, `${where}: ${q.question}`).toBe(q.options.length);
    // U losované otázky smí dva distraktory mít stejný důvod (dvě dvojice, které se liší ve dvou krystalech).
    for (const { where, q } of FIXED) {
      const why = (q.why ?? []).filter(Boolean);
      expect(new Set(why).size, `${where}: ${q.question}`).toBe(why.length);
    }
  });
});
