/**
 * Mechaniky Oltáře v patře I:
 * - F1 (docs/PLAN-OPRAV.md, D-I-07): v Kolik kombinací? deska roste. Kreslí jen nalezené kombinace, bez
 *   prázdných výklenků, a čtečka ani Echo neřeknou, kolik jich je celkem. Počet ukáže až rozdělená
 *   deska a replika complete. Ostatní komnaty s deskou kombinací se nemění.
 * - Tichý krok podle playtestu (24. 11. 2026): tah na kombinaci, kterou deska už zná, se neprovede
 *   (krystal se zatřese, Echo řekne proč) a cesta zůstane. Dřív se celá zahodila. Odmítnutí se
 *   počítá jako tah. Ze slepé uličky vede Zpět: vrátí poslední krok cesty (také tah) a ukázka kroku
 *   řekne, o kolik kroků se vrátit.
 * Původně v047oltar.test.ts (verze 0.4.7, F1 v docs/PLAN-OPRAV.md a úpravy z playtestu se třídou).
 */
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { flipBit, gray } from '../core/bits';
import {
  backSteps,
  canStepBack,
  hintBit,
  initAltar,
  par as altarPar,
  stepBack,
  strictDeadEnd,
  strictStuck,
  toggle as toggleAltar,
  type AltarConfig,
  type AltarState,
} from '../core/puzzles/altar';
import { AltarGame } from '../game/archetypes/altarGame.svelte.ts';
import { allStep, boardLabel, foundNews, refuseLine } from '../game/words/altarWords';
import type { GameEvent } from '../game/archetypes/baseGame.svelte.ts';
import { Echo } from '../game/echo.svelte.ts';
import Altar from '../ui/altar/Altar.svelte';
import { onAltar } from '../ui/screens/level/altarEvents';
import { freshFlags, type LevelCtx } from '../ui/screens/level/context';
import { KODEX } from '../content/kodex';
import { ACTS, partsOf } from '../content/levels';
import { int, seeded } from '../core/random';
import { FORBIDDEN } from '../content/textRules';
import type { AltarLevel, PuzzleLevel } from '../content/types';

const parts: PuzzleLevel[] = ACTS.flatMap((a) => a.levels).flatMap(partsOf);
const altarRoom = (id: string, title?: string): AltarLevel => parts.find((l) => l.id === id && l.kind === 'altar' && (!title || l.title === title)) as AltarLevel;
const I3 = altarRoom('I-3');
const I11 = altarRoom('I-11');
const I15 = altarRoom('I-15', 'Tichý krok');
/** 0.4.8: velká brána má čtyři krystaly a cesta začíná u kombinace, která už svítí. */
const S15 = I15.config.initial ?? 0;
/** Doteky do slepé uličky ve čtyřech krystalech: 0000 → 0010 → 0011 → 0111 → 0101 → 1101 → 1001 → 0001. */
const STUCK4 = [1, 0, 2, 1, 3, 2, 3];

const play = (cfg: AltarConfig, bits: number[], from: AltarState = initAltar(cfg)): AltarState =>
  bits.reduce((st, b) => toggleAltar(cfg, st, b).state, from);

/** Krystal, kterým zrcadlový Grayův kód vede z k-té kombinace na další. */
const grayBit = (k: number): number => Math.log2(gray(k) ^ gray(k + 1));

/** Hra s nahrávkou: co Echo řeklo a co slyšela čtečka (jako obrazovka komnaty). */
function recorded(level: AltarLevel) {
  const said: string[] = [];
  const heard: string[] = [];
  const echo = new Echo();
  const say = echo.say.bind(echo);
  echo.say = (lines, tone) => {
    said.push(...lines);
    say(lines, tone);
  };
  const ctx: LevelCtx = {
    level: () => level,
    bits: () => level.config.bits,
    echo,
    readOn: () => {},
    announce: (text) => heard.push(text),
    words: (mask) => mask.toString(2),
    failFx: () => {},
    stepFx: () => {},
    puff: () => {},
    centerOf: () => ({ x: 0, y: 0 }),
    stage: () => undefined,
    pulse: () => {},
    wobble: () => {},
    said: freshFlags(),
  };
  const events: GameEvent[] = [];
  const game = new AltarGame(level, (e) => {
    events.push(e);
    if (e.kind === 'altar') onAltar(ctx, e.event, e.state);
  });
  return { game, said, heard, events };
}

/** Kolikrát se v HTML objeví podřetězec. */
const count = (html: string, part: string): number => html.split(part).length - 1;
const board = (game: AltarGame): string => render(Altar, { props: { game, pulse: 0 } }).body;

describe('F1: Kolik kombinací? (I-3), deska roste', () => {
  it('rostoucí desku má jen I-3, ostatní desky kombinací (Tichý krok) zůstávají celé', () => {
    const growing = parts.filter((p) => p.presentation.growBoard).map((p) => p.id);
    expect(growing).toEqual(['I-3']);
    expect(I3.config.strict).toBeFalsy();
    expect(I3.presentation.splitBoard).toBe(true);
  });

  it('deska kreslí jen nalezené kombinace, bez prázdných výklenků a bez „z 8“', () => {
    const { game } = recorded(I3);
    let html = board(game);
    expect(count(html, 'role="listitem"')).toBe(1);
    expect(html).not.toContain('Nenalezeno');
    expect(html).toContain('aria-label="Deska kombinací: zatím 1 kombinace"');
    expect(html).not.toMatch(/z 8/);
    game.toggle(0);
    game.toggle(1);
    html = board(game);
    expect(count(html, 'role="listitem"')).toBe(3);
    expect(html).toContain('aria-label="Deska kombinací: zatím 3 kombinace"');
    // Kombinace jdou v pořadí nalezení: 000, 001, 011.
    expect([...html.matchAll(/aria-label="Kombinace ([01]{3})"/g)].map((m) => m[1])).toEqual(['000', '001', '011']);
    expect(html).not.toContain('half-cap');
  });

  it('počet ukáže až rozdělená deska: osm výklenků po polovinách podle levého krystalu', () => {
    const { game } = recorded(I3);
    for (let k = 0; k < 7; k++) game.toggle(grayBit(k));
    expect(game.state.complete).toBe(true);
    const html = board(game);
    expect(count(html, 'role="listitem"')).toBe(8);
    expect(html).toContain('aria-label="Deska kombinací: 8 kombinací, rozdělená podle levého krystalu"');
    expect(count(html, 'class="half-cap')).toBe(2);
    // Rozdělená deska jde popořadě: nahoře levý krystal ve stínu (000 až 011), dole ve světle.
    expect([...html.matchAll(/aria-label="Kombinace ([01]{3})"/g)].map((m) => parseInt(m[1], 2))).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });

  it('Tichý krok dál kreslí celou desku s prázdnými výklenky a hlásí „z 16“', () => {
    const html = board(new AltarGame(I11, () => {}));
    expect(count(html, 'role="listitem"')).toBe(16);
    expect(count(html, 'Nenalezeno')).toBe(15);
    expect(html).toContain('aria-label="Deska kombinací: nalezeno 1 z 16"');
    expect(foundNews(I11.presentation, 5, 16)).toBe('Nová kombinace. Nalezeno 5 z 16.');
    expect(boardLabel(I15.presentation, 3, 8, false)).toBe('Deska kombinací: nalezeno 3 z 8');
  });

  it('hlášení pro čtečku a repliky found neřeknou, kolik kombinací je; řekne to až complete', () => {
    const { game, said, heard } = recorded(I3);
    for (let k = 0; k < 7; k++) game.toggle(grayBit(k));
    const news = heard.filter((t) => t.startsWith('Nová kombinace.'));
    expect(news).toHaveLength(7);
    expect(news[0]).toBe('Nová kombinace. Na desce jsou 2 kombinace.');
    expect(news[3]).toBe('Nová kombinace. Na desce je 5 kombinací.');
    for (const t of news.slice(0, -1)) expect(t).not.toMatch(/ z \d|Nalezeno/);
    // Repliky found: bez čísel a bez slov, která počet prozradí (polovina, jediná, chybí).
    for (const line of Object.values(I3.echo.found ?? {})) {
      expect(line).not.toMatch(/\d|[Pp]olovin|jedin|[Cc]hybí|[Oo]sm/);
      expect(said).toContain(line);
    }
    expect(I3.echo.complete).toMatch(/^Osm kombinací\./);
    expect(I3.echo.intro[0]).toMatch(/Kolik různých kombinací/);
  });

  it('I-3 se jinak chová jako dřív: opakování je povolené a Zpět vrací jen tah na známou kombinaci', () => {
    const { game, said } = recorded(I3);
    game.toggle(0);
    expect(game.canUndo).toBe(false);
    game.toggle(0);
    expect(game.state.mask).toBe(0);
    expect(game.state.found).toEqual([0, 1]);
    expect(said).toContain(I3.echo.repeat);
    expect(game.canUndo).toBe(true);
    game.undo();
    expect(game.state.mask).toBe(1);
    expect(game.state.moves).toBe(2);
    expect(game.refused).toBeNull();
  });
});

describe('Tichý krok: tah na známou kombinaci se neprovede a cesta zůstane', () => {
  it('odmítnutý tah: krystal se nepohne, deska nic neztratí, tah se počítá a rozzáří Nápovědu', () => {
    for (const cfg of [I11.config, I15.config]) {
      // Zrcadlem do poloviny cesty a pak zpátky na předchozí kombinaci (od výchozí převrácené tam, kde svítí).
      const half = 2 ** (cfg.bits - 1);
      const start = cfg.initial ?? 0;
      const st = play(cfg, Array.from({ length: half - 1 }, (_, k) => grayBit(k)));
      const back = grayBit(half - 2);
      const r = toggleAltar(cfg, st, back);
      expect(r.events).toEqual([
        { type: 'refuse', bit: back, pattern: gray(half - 2) ^ start },
        { type: 'slip', mask: gray(half - 2) ^ start },
      ]);
      expect(r.state).toEqual({ ...st, moves: st.moves + 1 });
      expect(r.state.found).toHaveLength(half);
    }
  });

  it('hra: krystal se zatřese (refused), Echo řekne, že deska kombinaci zná, a čtečka jmenuje krystal', () => {
    const { game, said, heard } = recorded(I11);
    game.toggle(0);
    game.toggle(0);
    expect(game.refused).toEqual({ bit: 0, n: 1 });
    expect(game.state.found).toEqual([0, 1]);
    expect(game.state.moves).toBe(2);
    // Druhý dotek téhož krystalu by vedl zpátky na předchozí kombinaci cesty: Echo pošle ke Zpět.
    expect(said.at(-1)).toBe('Odsud cesta právě přišla. Krok zpět vrátí tlačítko Zpět.');
    expect(heard.at(-1)).toBe('První krystal zprava se nepohnul. Odsud cesta právě přišla. Krok zpět vrátí tlačítko Zpět.');
    game.toggle(0);
    expect(game.refused).toEqual({ bit: 0, n: 2 });
  });

  it('ve slepé uličce, kde deska zná všechny sousední kombinace, pošle Echo ke Zpět', () => {
    const cfg = I15.config;
    // Sousedé 0001 (převráceně podle výchozí kombinace) jsou 0000, 0011, 0101 a 1001, všechny známé.
    const st = play(cfg, STUCK4);
    expect(st.mask).toBe(0b0001 ^ S15);
    expect(strictStuck(cfg, st)).toBe(true);
    expect(refuseLine(cfg, st, I15.echo.repeat)).toBe('Deska už zná všechny kombinace, kam odtud vede jeden dotek. Vrať se o krok tlačítkem Zpět.');
    expect(strictStuck(cfg, play(cfg, [0, 1]))).toBe(false);
    expect(refuseLine(cfg, play(cfg, [0, 1]), I15.echo.repeat)).toBe(I15.echo.repeat);
  });

  it('klepnutí zpátky na krystal, kterým cesta právě přišla, pošle ke Zpět', () => {
    const cfg = I15.config;
    // 0000 → 0001 → 0011 (převráceně podle výchozí): znovu krystal 1 by vedl zpátky na předchozí kombinaci cesty.
    const st = play(cfg, [0, 1]);
    expect(refuseLine(cfg, st, I15.echo.repeat, 0b0001 ^ S15)).toBe('Odsud cesta právě přišla. Krok zpět vrátí tlačítko Zpět.');
    // Starší kombinace cesty (výchozí) dostane obvyklou repliku.
    expect(refuseLine(cfg, play(cfg, [0, 1, 0]), I15.echo.repeat, 0b0011 ^ S15)).toBe('Odsud cesta právě přišla. Krok zpět vrátí tlačítko Zpět.');
    expect(refuseLine(cfg, play(cfg, [0, 1, 0]), I15.echo.repeat, S15)).toBe(I15.echo.repeat);
  });

  it('Zpět vrátí poslední krok cesty: kombinace zmizí z desky, počítá se jako tah', () => {
    const { game, heard, events } = recorded(I11);
    expect(game.canUndo).toBe(false);
    game.toggle(0);
    game.toggle(1);
    expect(game.canUndo).toBe(true);
    game.undo();
    expect(game.state.mask).toBe(0b0001);
    expect(game.state.found).toEqual([0, 1]);
    expect(game.state.moves).toBe(3);
    expect(events.at(-1)).toMatchObject({ kind: 'altar', event: { type: 'back', bit: 1, on: false, pattern: 0b0011 } });
    expect(heard.at(-1)).toBe('Krok zpět. Druhý krystal zprava zhasnut, kombinace zmizela z desky.');
    game.undo();
    expect(game.state.mask).toBe(0);
    expect(game.state.found).toEqual([0]);
    expect(game.state.moves).toBe(4);
    expect(game.canUndo).toBe(false);
    // Vrácenou kombinaci deska zase přijme jako novou.
    game.toggle(0);
    expect(game.state.found).toEqual([0, 1]);
  });

  it('stepBack a canStepBack: jen v tichém kroku, ne z výchozí kombinace a ne po dokončení', () => {
    const cfg = I15.config;
    expect(canStepBack(cfg, initAltar(cfg))).toBe(false);
    expect(stepBack(cfg, initAltar(cfg)).events).toEqual([]);
    const done = play(cfg, Array.from({ length: 2 ** cfg.bits - 1 }, (_, k) => grayBit(k)));
    expect(done.complete).toBe(true);
    expect(canStepBack(cfg, done)).toBe(false);
    expect(canStepBack(I3.config, play(I3.config, [0]))).toBe(false);
  });

  it('pečeť přesnosti: odmítnutý tah i Zpět jsou zbytečné doteky, cesta napoprvé je ideál', () => {
    const run = (extra: (g: AltarGame) => void) => {
      const g = new AltarGame(I15, () => {});
      g.toggle(grayBit(0));
      extra(g);
      for (let k = 1; k < 2 ** I15.config.bits - 1; k++) g.toggle(grayBit(k));
      expect(g.phase).toBe('solved');
      return g.result!;
    };
    expect(run(() => {}).seals.skill).toBe(true);
    const refused = run((g) => g.toggle(grayBit(0)));
    expect(refused.moves).toBe(altarPar(I15.config) + 1);
    expect(refused.seals.skill).toBe(false);
    const undone = run((g) => {
      g.undo();
      g.toggle(grayBit(0));
    });
    expect(undone.moves).toBe(altarPar(I15.config) + 2);
  });
});

describe('Tichý krok: ukázka kroku ze slepé uličky pošle ke Zpět', () => {
  /**
   * Slepé uličky z náhodných cest bez opakování: chvíle, kdy cesta přestala jít dokončit, a místo,
   * kam hráč došel, než mu žádný krystal nevedl dál (odtud se bývá potřeba vrátit o víc kroků).
   */
  function deadEnds(cfg: AltarConfig, seeds: number): AltarState[] {
    const out: AltarState[] = [];
    for (let seed = 1; seed <= seeds; seed++) {
      const rng = seeded(seed);
      let st = initAltar(cfg);
      let first = true;
      for (;;) {
        if (first && strictDeadEnd(cfg, st)) {
          out.push(st);
          first = false;
        }
        const free = Array.from({ length: cfg.bits }, (_, i) => i).filter((i) => !st.found.includes(flipBit(st.mask, i)));
        if (st.complete || !free.length) break;
        st = toggleAltar(cfg, st, free[int(rng, 0, free.length - 1)]).state;
      }
      if (!st.complete && st !== out.at(-1)) out.push(st);
    }
    return out;
  }

  it('krystal se nezvýrazní, text řekne, o kolik kroků se vrátit; odtud ukázka dovede do konce', () => {
    for (const cfg of [I11.config, I15.config]) {
      const ends = deadEnds(cfg, 120);
      expect(ends.length).toBeGreaterThan(10);
      for (const st of ends) {
        const back = backSteps(cfg, st);
        expect(back).toBeGreaterThan(0);
        expect(hintBit(cfg, st)).toBeNull();
        const text = allStep(cfg, st, null)!;
        expect(text).toBe(`Odtud už cesta bez opakování nevede. Vrať se ${back === 1 ? 'o krok' : `o ${back} ${back < 5 ? 'kroky' : 'kroků'}`} tlačítkem Zpět.`);
        expect(text).not.toMatch(FORBIDDEN);
        let s = st;
        for (let k = 0; k < back; k++) s = stepBack(cfg, s).state;
        expect(s.found).toEqual(st.found.slice(0, st.found.length - back));
        expect(s.moves).toBe(st.moves + back);
        for (let guard = 0; !s.complete && guard < 20; guard++) s = toggleAltar(cfg, s, hintBit(cfg, s)!).state;
        expect(s.complete).toBe(true);
      }
    }
  });

  it('ve čtyřech krystalech jsou slepé uličky, ze kterých se vrací o víc kroků', () => {
    const backs = new Set(deadEnds(I11.config, 120).map((st) => backSteps(I11.config, st)));
    expect(backs.has(1)).toBe(true);
    expect([...backs].some((k) => k > 1)).toBe(true);
  });

  it('hra: po Zpět podle ukázky ukáže další krok až další stisk (R2), ukázka z čistého startu jde Grayovým kódem', () => {
    const cfg = I15.config;
    const g = new AltarGame(I15, () => {});
    for (const b of STUCK4) g.toggle(b);
    for (let k = 0; k < 3; k++) g.useHint();
    expect(g.hintTarget).toBeNull();
    expect(g.stepHint).toMatch(/Vrať se o \d+ krok\p{L}* tlačítkem Zpět\.$|Vrať se o krok tlačítkem Zpět\.$/u);
    g.undo();
    expect(g.hintLevel).toBe(2);
    expect(g.stepHint).toBeNull();
    // Čistý start: zrcadlový Grayův kód, převrácený tam, kde výchozí kombinace svítí.
    const fresh = new AltarGame(I15, () => {});
    const masks: number[] = [];
    while (fresh.phase === 'play') {
      while (fresh.hintLevel < 3) fresh.useHint();
      fresh.toggle(fresh.hintTarget!);
      masks.push(fresh.state.mask);
    }
    expect(masks).toEqual(Array.from({ length: 2 ** cfg.bits - 1 }, (_, k) => gray(k + 1) ^ S15));
    expect(cfg.strict).toBe(true);
  });
});

describe('Tichý krok: texty bez zahozené cesty', () => {
  it('zadání, úvod a nápovědy I-11 a I-15 nemluví o tom, že se začíná znovu, a zadání zmíní Zpět', () => {
    for (const l of [I11, I15]) {
      const texts = [l.presentation.task, ...l.echo.intro, ...l.hints, l.echo.repeat ?? ''];
      for (const t of texts) {
        expect(t, t).not.toMatch(/[Zz]ačíná znovu|[Zz]ačni znovu|přeruš/);
        expect(t, t).not.toMatch(FORBIDDEN);
      }
      expect(l.echo.reset).toBeUndefined();
      expect(l.presentation.task).toMatch(/Tlačítko Zpět vrátí poslední krok\.$/);
      expect(l.echo.repeat).toBe('Tuhle kombinaci deska už zná. Dotkni se jiného krystalu.');
    }
    expect(I11.echo.intro.join(' ')).toMatch(/známou kombinaci, se nepohne/);
  });

  it('Kodex Tichého kroku o zahozené cestě nemluví', () => {
    const entry = KODEX.find((e) => e.id === 'gray')!;
    for (const t of [entry.ancient, entry.modern, entry.today]) expect(t).not.toMatch(/znovu|přeruš|začátek/);
  });

  it('nová hlášení bez zakázaných obratů', () => {
    const texts = [
      refuseLine(I15.config, play(I15.config, STUCK4)),
      boardLabel(I3.presentation, 1, 8, false),
      boardLabel(I3.presentation, 8, 8, true),
      foundNews(I3.presentation, 2, 8),
      foundNews(I3.presentation, 5, 8),
      ...Object.values(I3.echo.found ?? {}),
    ];
    for (const t of texts) expect(t, t).not.toMatch(FORBIDDEN);
  });
});
