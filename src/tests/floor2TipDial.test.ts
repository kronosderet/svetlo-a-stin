/**
 * II-13 Prázdná nádoba: tip na kotouči místo třinácti stejných tahů (D-II-29, H-II-09,
 * rozhodnutí autora „Kotouč a jeden tah“). Hráč nastaví na kotouči „Kolik jedniček?“ počet a jediné
 * Přidej je přidá všechny: nádoba se viditelně plní, přeteče a plní se dál. Netrefa porovná tip se
 * skutečností a nádoba se vrátí na 3. Ideál části je jeden tah. Test hlídá jádro (tide.ts), hru
 * (tideGame.svelte.ts), ukázku kroku, hlášky a čtečku (tideEvents.ts), klávesy (keys.ts), desku
 * a zápisník (Tide.svelte, TideLedger.svelte, Dial.svelte) a to, že ostatní Příliv zůstal, jak byl.
 * Původně v048tip.test.ts (verze 0.4.8, F5 v docs/PLAN-OPRAV.md).
 */
import { render } from 'svelte/server';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { toBinaryString } from '../core/bits';
import { bestOp, bestTip, distance, initTide, par, pour, pourValue, pull, type TideConfig, type TideEvent } from '../core/puzzles/tide';
import type { GameEvent } from '../game/archetypes/baseGame.svelte.ts';
import { Echo } from '../game/echo.svelte.ts';
import { settings } from '../game/settings.svelte.ts';
import { tideStep } from '../game/words/stepWords';
import { TideGame } from '../game/archetypes/tideGame.svelte.ts';
import Dial from '../ui/inscription/Dial.svelte';
import { freshFlags, type LevelCtx } from '../ui/screens/level/context';
import { puzzleKey } from '../ui/screens/level/keys';
import { onTide, tipMissWords } from '../ui/screens/level/tideEvents';
import Tide from '../ui/tide/Tide.svelte';
import TideLedger from '../ui/tide/TideLedger.svelte';
import { ACTS, getLevel, partsOf } from '../content/levels';
import { FORBIDDEN } from '../content/textRules';
import type { TideLevel } from '../content/types';

/** Přitékání, netrefa i návrat nádoby trvají dohromady nejvýš asi 3,3 s. */
const FLOW_MS = 5000;

/** Část II-13 Prázdná nádoba. */
function jar(): TideLevel {
  const p = partsOf(getLevel('II-13')!).find((x) => x.title === 'Prázdná nádoba')!;
  if (p.kind !== 'tide') throw new Error('čekám Příliv');
  return p;
}
const cfg = (): TideConfig => jar().config;

/** Hra se záznamem událostí. */
function game(level = jar()): { g: TideGame; events: GameEvent[] } {
  const events: GameEvent[] = [];
  return { g: new TideGame(level, (e) => events.push(e)), events };
}
const tideEvents = (events: GameEvent[]): TideEvent[] => events.flatMap((e) => (e.kind === 'tide' ? [e.event] : []));
const types = (events: GameEvent[]): string[] => tideEvents(events).map((e) => e.type);

/** Náhradní obrazovka komnaty: zapisuje, co Echo řekne a co slyší čtečka. */
function recorder(level: TideLevel): { out: string[]; ctx: LevelCtx } {
  const out: string[] = [];
  const echo = new Echo();
  const say = echo.say.bind(echo);
  echo.say = (lines, tone) => {
    out.push(...lines.map((l) => `Echo: ${l}`));
    say(lines, tone);
  };
  const ctx: LevelCtx = {
    level: () => level,
    bits: () => level.config.bits,
    echo,
    readOn: () => {},
    announce: (text) => out.push(text),
    words: (mask) => toBinaryString(mask, level.config.bits),
    failFx: () => out.push('(otřes)'),
    stepFx: () => {},
    puff: () => {},
    centerOf: () => ({ x: 0, y: 0 }),
    stage: () => undefined,
    pulse: () => {},
    wobble: () => {},
    said: freshFlags(),
  };
  return { out, ctx };
}

beforeAll(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

afterAll(() => {
  vi.useRealTimers();
});

describe('jádro: tip na kotouči', () => {
  it('II-13 má kotouč 1–20, jedinou zkoušku 3 → 0 a ideál jeden tah', () => {
    const c = cfg();
    expect(c.tip).toEqual({ min: 1, max: 20 });
    expect(c.tasks).toEqual([{ start: 3, target: 0 }]);
    expect(par(c)).toBe(1);
    // Pákami by to bylo 13 tahů: vzdálenost se dál počítá z ops.
    expect(distance(c, 3, 0)).toBe(13);
    expect(par({ ...c, tip: undefined })).toBe(13);
  });

  it('v rozsahu kotouče nádobu vyprázdní jen 13, přestřelit jde přes 16', () => {
    const c = cfg();
    const empty = Array.from({ length: 20 }, (_, k) => k + 1).filter((n) => pourValue(c, 3, n).value === 0);
    expect(empty).toEqual([13]);
    expect(pourValue(c, 3, 12)).toEqual({ value: 15, wraps: 0 });
    expect(pourValue(c, 3, 13)).toEqual({ value: 0, wraps: 1 });
    expect(pourValue(c, 3, 20)).toEqual({ value: 7, wraps: 1 });
    expect(bestTip(c, initTide(c))).toBe(13);
  });

  it('trefa: pour, step a complete jedním tahem', () => {
    const c = cfg();
    const r = pour(c, initTide(c), 13);
    expect(r.events.map((e) => e.type)).toEqual(['pour', 'step', 'complete']);
    expect(r.events[0]).toEqual({ type: 'pour', count: 13, from: 3, to: 0, wraps: 1 });
    expect(r.state).toMatchObject({ complete: true, moves: 1, resets: 0 });
  });

  it('netrefa: miss s tím, co se stalo, a nádoba zpátky na 3; tah se počítá', () => {
    const c = cfg();
    const under = pour(c, initTide(c), 12);
    expect(under.events).toEqual([
      { type: 'pour', count: 12, from: 3, to: 15, wraps: 0 },
      { type: 'miss', index: 0, count: 12, value: 15, wraps: 0 },
      { type: 'reset', to: 3 },
    ]);
    expect(under.state).toMatchObject({ step: 0, value: 3, moves: 1, taskMoves: 0, resets: 1, trail: [], complete: false });
    const over = pour(c, under.state, 14);
    expect(over.events[1]).toEqual({ type: 'miss', index: 0, count: 14, value: 1, wraps: 1 });
    expect(over.state).toMatchObject({ value: 3, moves: 2, resets: 2 });
  });

  it('počet mimo kotouč nic neudělá, páky ani nápověda páky s tipem nejsou', () => {
    const c = cfg();
    const st = initTide(c);
    for (const n of [0, 21, 1.5, -3]) expect(pour(c, st, n).events, String(n)).toHaveLength(0);
    expect(pull(c, st, 'inc').events).toHaveLength(0);
    expect(bestOp(c, st)).toBeNull();
    // Bez tipu Přidej nic nedělá a Příliv jde pákami jako dřív.
    const levers: TideConfig = { ...c, tip: undefined };
    expect(pour(levers, st, 13).events).toHaveLength(0);
    expect(bestOp(levers, st)).toBe('inc');
    expect(pull(levers, st, 'inc').events.map((e) => e.type)).toEqual(['pull']);
  });
});

describe('hra: kotouč, Přidej a přitékání', () => {
  it('kotouč začíná na 1 (počet neprozradí) a jde dokola 1–20', () => {
    const { g } = game();
    expect(g.tip).toBe(1);
    expect(g.tip).not.toBe(bestTip(cfg(), g.state));
    g.nudgeTip(-1);
    expect(g.tip).toBe(20);
    g.nudgeTip(1);
    expect(g.tip).toBe(1);
    g.nudgeTip(5);
    expect(g.tip).toBe(6);
    g.setTip(99);
    expect(g.tip).toBe(20);
  });

  it('číslice z klávesnice: dvojciferný počet, když se vejde, jinak nový; Backspace maže', () => {
    const { g } = game();
    const type = (s: string) => [...s].forEach((d) => g.typeTip(Number(d)));
    type('13');
    expect(g.tip).toBe(13);
    type('20');
    expect(g.tip).toBe(20);
    type('25');
    expect(g.tip).toBe(5);
    g.eraseTip();
    expect(g.tip).toBe(1);
    type('0');
    expect(g.tip).toBe(1);
    type('7');
    expect(g.tip).toBe(7);
    g.setTip(14);
    g.eraseTip();
    expect(g.tip).toBe(1);
  });

  it('trefa: jedničky přitečou jedna po druhé, nádoba přeteče na 0 a část je splněná na ideál', () => {
    const { g, events } = game();
    g.setTip(13);
    g.pour();
    expect(types(events)).toEqual(['pour']);
    expect(g.holding).toBe(true);
    expect(g.playing).toBe(false);
    // Během přitékání kotouč ani Přidej nic neudělají.
    g.setTip(2);
    g.pour();
    expect(g.tip).toBe(13);
    const seen = [g.value];
    for (let k = 0; k < 60 && g.pouring; k++) {
      vi.advanceTimersByTime(50);
      if (g.pouring && seen.at(-1) !== g.value) seen.push(g.value);
    }
    expect(seen).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0]);
    const drips = tideEvents(events).filter((e) => e.type === 'drip');
    expect(drips).toHaveLength(13);
    expect(drips.filter((e) => e.type === 'drip' && e.spill)).toEqual([{ type: 'drip', value: 0, spill: true }]);
    expect(types(events).slice(-2)).toEqual(['step', 'complete']);
    expect(g.phase).toBe('solved');
    expect(g.result).toMatchObject({ moves: 1, par: 1, seals: { skill: true, pure: true } });
    expect(g.tries).toEqual([{ from: 3, count: 13, to: 0, hit: true }]);
  });

  it('netrefa: Echo hned po přitékání, nádoba chvíli ukazuje 15, pak reset na 3; druhý pokus už bez pečeti přesnosti', () => {
    const { g, events } = game();
    g.setTip(12);
    g.pour();
    vi.advanceTimersByTime(1800);
    expect(types(events).filter((t) => t !== 'drip')).toEqual(['pour', 'miss']);
    expect(g.value).toBe(15);
    expect(g.holding).toBe(true);
    vi.advanceTimersByTime(FLOW_MS);
    expect(types(events).at(-1)).toBe('reset');
    expect(g.value).toBe(3);
    expect(g.playing).toBe(true);
    expect(g.state).toMatchObject({ moves: 1, resets: 1 });
    // Kotouč si tip pamatuje, stačí ho posunout.
    expect(g.tip).toBe(12);
    g.nudgeTip(1);
    g.pour();
    vi.advanceTimersByTime(FLOW_MS);
    expect(g.phase).toBe('solved');
    expect(g.result).toMatchObject({ moves: 2, par: 1, seals: { skill: false } });
    expect(g.tries).toEqual([
      { from: 3, count: 12, to: 15, hit: false },
      { from: 3, count: 13, to: 0, hit: true },
    ]);
  });

  it('páka +1 ani Zpět s tipem nic neudělají', () => {
    const { g, events } = game();
    g.pull('inc');
    expect(events).toHaveLength(0);
    expect(g.canUndo).toBe(false);
  });

  it('omezený pohyb: jedničky přitečou naráz, výsledek stejný', () => {
    const before = settings.reducedMotion;
    settings.reducedMotion = true;
    try {
      const { g, events } = game();
      g.setTip(14);
      g.pour();
      vi.advanceTimersByTime(FLOW_MS);
      expect(tideEvents(events).filter((e) => e.type === 'drip')).toEqual([{ type: 'drip', value: 1, spill: true }]);
      expect(types(events)).toEqual(['pour', 'drip', 'miss', 'reset']);
      expect(g.value).toBe(3);
    } finally {
      settings.reducedMotion = before;
    }
  });

  it('volná hra: Přidej dál plní nádobu, nic se nepočítá a nádoba zůstane, kde skončila', () => {
    const { g, events } = game();
    g.setTip(13);
    g.pour();
    vi.advanceTimersByTime(FLOW_MS);
    expect(g.free).toBe(true);
    // Kotouč a Přidej zůstanou na desce i po vyřešení a nejsou vypnuté.
    const board = render(Tide, { props: { game: g, pulse: 0 } }).body;
    expect(board).toContain('Kolik jedniček?');
    expect(board).toMatch(/<button[^>]*class="[^"]*\bpour\b[^"]*"[^>]*>Přidej</);
    expect(board).not.toMatch(/<button[^>]*\sdisabled[^>]*>Přidej</);
    const moves = g.moves;
    events.length = 0;
    g.setTip(5);
    g.pour();
    vi.advanceTimersByTime(FLOW_MS);
    expect(types(events).filter((t) => t !== 'drip')).toEqual(['pour']);
    expect(g.value).toBe(5);
    expect(g.moves).toBe(moves);
    expect(g.tries).toHaveLength(1);
  });

  it('Desku znám uprostřed přitékání: jedničky už nedotečou a nic dalšího nepřijde', () => {
    const { g, events } = game();
    g.setTip(12);
    g.pour();
    vi.advanceTimersByTime(400);
    g.skip();
    const count = events.length;
    vi.advanceTimersByTime(FLOW_MS);
    expect(events.length).toBe(count);
    expect(g.pouring).toBeNull();
    expect(g.phase).toBe('solved');
    // Přerušení bez přeskočení (deska zmizela): tah se nezapočítá, nádoba zůstane na startu.
    const other = game().g;
    other.setTip(9);
    other.pour();
    other.stopPour();
    expect([other.holding, other.pouring, other.playing]).toEqual([false, null, true]);
    expect(other.state).toMatchObject({ value: 3, moves: 0 });
  });
});

const STEP = 'Nádoba unese nejvýš 15. Ze 3 do 15 je to 12 jedniček, další jednička nádobu přeleje a v nádobě zůstane 0. Na kotouč tedy patří 12 + 1 = 13. Nastav na kotouči 13 a dotkni se tlačítka Přidej.';

describe('ukázka kroku a nápovědy', () => {
  it('nápovědy 1–2 vedou k počtu, ukázka kroku řekne přesný počet a proč', () => {
    const { g } = game();
    g.useHint();
    expect(g.hintTip).toBeNull();
    expect(g.level.hints[0]).toBe('Nádoba unese nejvýš 15. Co se stane s další jedničkou?');
    g.useHint();
    expect(g.level.hints[1]).toBe('Ze 3 do 15 je to 12 jedniček. Další jednička nádobu přeleje a zůstane nula. Kolik jedniček je potřeba dohromady?');
    g.useHint();
    expect(g.hintTip).toBe(13);
    expect(g.hintOp).toBeNull();
    expect(g.stepHint).toBe(STEP);
    expect(tideStep(cfg(), initTide(cfg()))).toBe(STEP);
  });

  it('jeden krok na stisk (R2): po Přidej s ukázaným počtem je ukázka pryč, pečeť odvahy padne jednou', () => {
    const { g } = game();
    for (let k = 0; k < 3; k++) g.useHint();
    g.setTip(g.hintTip!);
    g.pour();
    expect(g.hintLevel).toBeLessThan(3);
    expect(g.stepHint).toBeNull();
    vi.advanceTimersByTime(FLOW_MS);
    expect(g.result).toMatchObject({ moves: 1, stepHints: 1, seals: { pure: false } });
  });

  it('z typické chyby (12, zapomenutá přelévající jednička): ukázka po návratu nádoby řekne totéž a dovede do konce', () => {
    const { g } = game();
    g.setTip(12);
    g.pour();
    vi.advanceTimersByTime(FLOW_MS);
    for (let k = 0; k < 3; k++) g.useHint();
    expect(g.stepHint).toBe(STEP);
    // Jiný počet ukázku nezruší: zůstane, dokud hráč nepřidá ukázaný počet.
    g.setTip(14);
    g.pour();
    vi.advanceTimersByTime(FLOW_MS);
    expect(g.hintLevel).toBe(3);
    expect(g.stepHint).toBe(STEP);
    g.setTip(g.hintTip!);
    g.pour();
    vi.advanceTimersByTime(FLOW_MS);
    expect(g.result).toMatchObject({ moves: 3, stepHints: 1 });
  });

  it('ukázka kroku umí i zkoušku bez přetečení a s cílem za přetečením', () => {
    const base: TideConfig = { bits: 4, ops: ['inc'], tip: { min: 1, max: 20 }, tasks: [{ start: 3, target: 7 }] };
    expect(tideStep(base, initTide(base))).toBe('Ze 3 do 7 jsou to 4 jedničky. Nastav na kotouči 4 a dotkni se tlačítka Přidej.');
    const past: TideConfig = { ...base, tasks: [{ start: 5, target: 2 }] };
    expect(tideStep(past, initTide(past))).toBe(
      'Nádoba unese nejvýš 15. Z 5 do 15 je to 10 jedniček, další jednička nádobu přeleje a v nádobě zůstane 0. Do 2 pak chybí 2 jedničky. Na kotouč tedy patří 10 + 1 + 2 = 13. Nastav na kotouči 13 a dotkni se tlačítka Přidej.',
    );
    const full: TideConfig = { ...base, tasks: [{ start: 15, target: 0 }] };
    expect(tideStep(full, initTide(full))).toBe(
      'Nádoba unese nejvýš 15 a je plná. Další jednička nádobu přeleje a v nádobě zůstane 0. Na kotouč tedy patří 1. Nastav na kotouči 1 a dotkni se tlačítka Přidej.',
    );
    for (const c of [base, past, full]) expect(tideStep(c, initTide(c))).not.toMatch(FORBIDDEN);
  });
});

describe('hlášky, Echo a čtečka', () => {
  it('netrefa řekne, kolik svítí a jestli nádoba přetekla, správný počet ne', () => {
    expect(tipMissWords(12, 15, 0)).toBe('Po 12 jedničkách svítí 15. Nádoba ještě nepřetekla.');
    expect(tipMissWords(14, 1, 1)).toBe('Po 14 jedničkách svítí 1. Nádoba přetekla a už se zase plní.');
    expect(tipMissWords(1, 4, 0)).toBe('Po 1 jedničce svítí 4. Nádoba ještě nepřetekla.');
    expect(tipMissWords(2, 5, 0)).toBe('Po 2 jedničkách svítí 5. Nádoba ještě nepřetekla.');
    expect(tipMissWords(30, 1, 2)).toBe('Po 30 jedničkách svítí 1. Nádoba přetekla 2krát a už se zase plní.');
    const c = cfg();
    for (let n = 1; n <= 20; n++) {
      if (n === 13) continue;
      const { value, wraps } = pourValue(c, 3, n);
      const text = tipMissWords(n, value, wraps);
      expect(text).not.toMatch(FORBIDDEN);
      expect(text).not.toMatch(/13 jedniček|třin/);
      expect(text.endsWith(n < 13 ? 'Nádoba ještě nepřetekla.' : 'Nádoba přetekla a už se zase plní.'), text).toBe(true);
    }
  });

  it('čtečka slyší počet, přetečení, netrefu i návrat nádoby; Echo porovná tip se skutečností', () => {
    const level = jar();
    const { out, ctx } = recorder(level);
    const g = new TideGame(level, (e) => {
      if (e.kind === 'tide') onTide(ctx, e.event, e.state);
    });
    g.setTip(14);
    g.pour();
    expect(out).toEqual(['Přitéká 14 jedniček.']);
    vi.advanceTimersByTime(FLOW_MS);
    const why = 'Po 14 jedničkách svítí 1. Nádoba přetekla a už se zase plní.';
    expect(out).toEqual(['Přitéká 14 jedniček.', 'Nádoba přetekla.', '(otřes)', `Echo: ${why}`, why, 'Nádoba se vrátila na 3. Zkus jiný počet.']);
    out.length = 0;
    g.setTip(2);
    g.pour();
    g.stopPour();
    g.setTip(1);
    g.pour();
    g.stopPour();
    expect(out).toEqual(['Přitékají 2 jedničky.', 'Přitéká 1 jednička.']);
    out.length = 0;
    g.setTip(13);
    g.pour();
    vi.advanceTimersByTime(FLOW_MS);
    expect(out).toEqual(['Přitéká 13 jedniček.', 'Nádoba přetekla.', 'Správně.']);
    expect(out.join(' ')).not.toMatch(FORBIDDEN);
  });

  it('zadání, nápovědy a Echo mluví o kotouči a tlačítku Přidej, objev 13 = −3 zůstal', () => {
    const level = jar();
    expect(level.presentation.task).toBe(
      'První zkouška: kolik jedniček nádobu přeleje tak, aby zůstala prázdná? Nastav počet na kotouči a dotkni se tlačítka Přidej.',
    );
    expect(level.echo.intro).toEqual([
      'První zkouška: v nádobě jsou tři světla. Odhadni, kolik jedniček nádobu přeleje tak, aby zůstala prázdná. Jedničky pak přitečou všechny jedním tahem.',
    ]);
    expect(level.echo.solved).toEqual([
      'Třináct jedniček. 3 + 13 = 16, a to se do nádoby nevejde: přeteče a zůstane nula.',
      'V nádobě se 13 chová jako −3. Zapiš si to: 1101.',
    ]);
    const texts = [level.presentation.task, ...level.hints, ...level.echo.intro];
    for (const t of texts) expect(t).not.toMatch(FORBIDDEN);
    // Zadání ani nápověda 1 počet neprozradí; páky už zadání nezmiňuje.
    for (const t of [level.presentation.task, level.hints[0], ...level.echo.intro]) expect(t).not.toMatch(/13|třin|přidávej po jedné/i);
    expect(level.presentation.levers).toBeUndefined();
  });
});

describe('deska, zápisník a klávesy', () => {
  it('deska II-13 má kotouč „Kolik jedniček?“ 1–20 a Přidej, páky ani Potvrdit ne', () => {
    const body = render(Tide, { props: { game: game().g, pulse: 0 } }).body;
    expect(body).toContain('Kolik jedniček?');
    expect(body).toMatch(/>Přidej<\/button>/);
    expect(body).toContain('aria-label="Přidej 1 jedničku"');
    expect(body).toContain('role="spinbutton"');
    expect(body).toContain('aria-label="Kotouč: počet jedniček"');
    expect(body).toContain('aria-valuemin="1"');
    expect(body).toContain('aria-valuemax="20"');
    expect(body).toContain('aria-valuenow="1"');
    expect(body).toContain('aria-label="Kotouč, počet jedniček: 1"');
    expect(body).toContain('aria-label="počet jedniček o jedna víc"');
    expect(body).not.toContain('aria-label="Páky"');
    expect(body).not.toContain('Potvrdit');
    expect(body).toContain('Počet můžeš i napsat na klávesnici a přidat klávesou Enter.');
    expect(body).toContain('Zatím prázdný. Každý pokus si sem zapíšeš.');
  });

  it('ukázka kroku zvýrazní kotouč, s nastaveným počtem Přidej (i pro čtečku)', () => {
    const { g } = game();
    for (let k = 0; k < 3; k++) g.useHint();
    let body = render(Tide, { props: { game: g, pulse: 0 } }).body;
    expect(body).toMatch(/class="dial-wrap[^"]* hl/);
    expect(body).not.toContain('ukázka kroku');
    g.setTip(13);
    body = render(Tide, { props: { game: g, pulse: 0 } }).body;
    expect(body).toContain('aria-label="Přidej 13 jedniček, ukázka kroku"');
    expect(body).not.toMatch(/class="dial-wrap[^"]* hl/);
  });

  it('zápisník píše každý pokus jako 3 + 12 = 15, netrefy bledě', () => {
    const tries = [
      { from: 3, count: 12, to: 15, hit: false },
      { from: 3, count: 13, to: 0, hit: true },
    ];
    const body = render(TideLedger, { props: { cfg: cfg(), trails: [], levers: 'math', tries } }).body;
    expect(body).toContain('3 + 12 = 15');
    expect(body).toContain('3 + 13 = 0');
    expect(body).toContain('pokusy s kotoučem');
    expect(body.match(/<li[\s>]/g)).toHaveLength(2);
    expect(body.match(/class="[^"]*miss/g)).toHaveLength(1);
    expect(body).not.toContain('Zatím prázdný');
  });

  it('kotouče Nápisu se nezměnily: bez span dál číslice po řádech', () => {
    const body = render(Dial, { props: { value: 42, wheels: 2, onNudge: () => {} } }).body;
    expect(body).toContain('aria-label="Kotouče, nastaveno 42"');
    expect(body).toContain('aria-label="Kotouč: desítky"');
    expect(body).toContain('aria-valuemax="9"');
  });

  /** Tlačítko pro instanceof v keys.ts (testy běží bez DOM); inDial = šipka kotouče. */
  class Button {
    constructor(readonly inDial: boolean) {}
    closest(query: string): unknown {
      return query === '.dial' && this.inDial ? this : null;
    }
    matches(): boolean {
      return false;
    }
  }
  const key = (k: string, target: unknown = null) => ({ key: k, ctrlKey: false, metaKey: false, altKey: false, target }) as unknown as KeyboardEvent;

  it('číslice nastaví kotouč, Backspace maže, Enter přidá; + ani šipky páky nehýbou', () => {
    vi.stubGlobal('HTMLButtonElement', Button);
    const { g, events } = game();
    expect(puzzleKey(g, key('1'))).toBe(true);
    expect(puzzleKey(g, key('3'))).toBe(true);
    expect(g.tip).toBe(13);
    expect(puzzleKey(g, key('Backspace'))).toBe(true);
    expect(g.tip).toBe(1);
    for (const k of ['+', 'ArrowLeft', 'ArrowRight', 'n']) expect(puzzleKey(g, key(k)), k).toBe(false);
    expect(events).toHaveLength(0);
    // Jiné tlačítko (Přidej, Nápověda) si Enter nechá, šipka kotouče ne.
    expect(puzzleKey(g, key('Enter', new Button(false)))).toBe(false);
    expect(events).toHaveLength(0);
    expect(puzzleKey(g, key('Enter', new Button(true)))).toBe(true);
    expect(types(events)).toEqual(['pour']);
    // Během přitékání klávesy nic nedělají.
    expect(puzzleKey(g, key('Enter'))).toBe(false);
    expect(puzzleKey(g, key('5'))).toBe(false);
    vi.advanceTimersByTime(FLOW_MS);
    expect(puzzleKey(g, key('Enter'))).toBe(true);
  });
});

describe('ostatní Příliv zůstal, jak byl', () => {
  const tides = ACTS.flatMap((a) => a.levels.flatMap((l) => partsOf(l).filter((p): p is TideLevel => p.kind === 'tide').map((p) => ({ id: l.id, p }))));

  it('tip má jen II-13 Prázdná nádoba; II-7, II-9, II-11, II-13 Záporná čísla, II-14 a II-15 mají páky', () => {
    expect(tides.filter((t) => t.p.config.tip).map((t) => `${t.id} ${t.p.title}`)).toEqual(['II-13 Prázdná nádoba']);
    const ids = new Set(tides.map((t) => t.id));
    for (const id of ['II-7', 'II-9', 'II-11', 'II-13', 'II-14', 'II-15']) expect(ids.has(id), id).toBe(true);
    for (const { id, p } of tides) {
      if (p.config.tip) continue;
      const where = `${id} ${p.title}`;
      const { g, events } = game(p);
      const body = render(Tide, { props: { game: g, pulse: 0 } }).body;
      expect(body, where).toContain('aria-label="Páky"');
      expect(body, where).not.toContain('Kolik jedniček?');
      // Páka podle nápovědy dál táhne a Přidej nic nedělá.
      g.pour();
      expect(events, where).toHaveLength(0);
      g.pull(bestOp(p.config, g.state)!);
      expect(types(events)[0], where).toBe('pull');
      vi.advanceTimersByTime(FLOW_MS);
    }
  });

  it('Váhy Osudu a Potvrdit dál fungují (strict reset, confirm wrong)', () => {
    const fate = tides.find((t) => t.id === 'II-14')!.p;
    const { g, events } = game(fate);
    const limit = g.limit!;
    const wrong = fate.config.ops.find((o) => o !== bestOp(fate.config, g.state))!;
    for (let k = 0; k < limit && g.playing; k++) g.pull(wrong);
    expect(types(events)).toContain('reset');
    const division = tides.find((t) => t.id === 'II-11')!.p;
    const d = game(division);
    d.g.confirm();
    expect(types(d.events)).toEqual(['wrong']);
  });
});
