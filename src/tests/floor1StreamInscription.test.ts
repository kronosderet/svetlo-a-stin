/**
 * Velký nápis (I-12) a plynoucí nápis (H-I-27): krystaly přicházejí zleva po jednom,
 * starší zhasnou a hráč na kotoučích drží váhu všeho, co už prošlo (zdvoj a přičti, Hornerovo
 * schéma). Hlídá jádro, generátor, ukázku kroku (jeden krok na krystal, i z typické chyby),
 * hlášky Echa a čtečky, kvíz a vykreslení řady bez zhaslých krystalů.
 * Původně v048napis.test.ts (verze 0.4.8, F5 v docs/PLAN-OPRAV.md).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'svelte/server';
import { popcount } from '../core/bits';
import { dialTarget, initInscription, par, streamLength, streamSlip, streamValue, type InscriptionConfig } from '../core/puzzles/inscription';
import type { GameEvent } from '../game/archetypes/baseGame.svelte.ts';
import { Echo } from '../game/echo.svelte.ts';
import { InscriptionGame } from '../game/archetypes/inscriptionGame.svelte.ts';
import { STREAM_FIRST_DARK, STREAM_WRONG, streamArriveWords, streamRowWords, streamWrongLine } from '../game/words/inscriptionWords';
import { settledHint } from '../game/words/settledHint';
import { streamStep } from '../game/words/stepWords';
import Inscription from '../ui/inscription/Inscription.svelte';
import { freshFlags, type LevelCtx } from '../ui/screens/level/context';
import { onInscription, presentedTask, STREAM_BACK_ON_TRACK } from '../ui/screens/level/inscriptionEvents';
import { ACT_I } from '../content/act1';
import { genI12 } from '../content/generators1';
import { partsOf } from '../content/levels';
import { qStreamNext, qStreamTrail } from '../content/quizzes';
import { seeded } from '../core/random';
import { FORBIDDEN } from '../content/textRules';
import type { InscriptionLevel, QuizQuestion } from '../content/types';

const SEEDS = 300;
const I12 = ACT_I.levels.flatMap(partsOf).find((l) => l.id === 'I-12') as InscriptionLevel;
/** I-12 jen s plynoucím nápisem (poslední úloha komnaty). */
const streamOnly = (level: InscriptionLevel = I12): InscriptionLevel => ({ ...level, config: { ...level.config, tasks: level.config.tasks.slice(-1) } });

/** Náhradní rozhraní komnaty: zapisuje repliky Echa a hlášení čtečce. */
function recorder(level: InscriptionLevel, echo: string[], said: string[]): LevelCtx {
  const e = new Echo();
  const say = e.say.bind(e);
  const follow = e.follow.bind(e);
  e.say = (lines, tone) => {
    echo.push(...lines);
    say(lines, tone);
  };
  e.follow = (lines) => {
    echo.push(...lines);
    follow(lines);
  };
  return {
    level: () => level,
    bits: () => level.config.bits,
    echo: e,
    readOn: () => {},
    announce: (text) => said.push(text),
    words: (mask) => String(mask),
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

/** Kotouče nastavené jako hráč, který číslo napíše na klávesnici. */
function setDial(g: InscriptionGame, value: number) {
  for (const d of String(value).padStart(g.wheels, '0')) g.typeDigit(Number(d));
  expect(g.state.dial).toBe(value);
}

/** Stiskne Nápovědu, dokud neukáže krok, a vrátí text ukázky kroku. */
function stepHintOf(g: InscriptionGame): string {
  while (g.hintLevel < 3) g.useHint();
  return g.stepHint!;
}

const nastav = (text: string): number => Number(text.match(/nastav (\d+)\.$/)?.[1]);

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('I-12: komnata', () => {
  it('tři obyčejné úlohy (zápis, čtení, zápis) a nakonec plynoucí nápis', () => {
    expect(I12.config.tasks.map((t) => t.dir)).toEqual(['write', 'read', 'write', 'stream']);
    expect(I12.config.tasks[3]).toEqual({ dir: 'stream', value: 0b101101 });
    // Zápis 75 (4 světla), čtení, zápis 201 (4 světla), plynoucí nápis po jednom potvrzení na krystal.
    expect(par(I12.config)).toBe(4 + 1 + 4 + 6);
  });

  it('zadání, nápovědy a repliky plynoucího nápisu', () => {
    expect(I12.presentation.streamTask).toBe(
      'Nápis plyne zleva po jednom krystalu a starší zhasínají. Po každém krystalu nastav na kotoučích váhu všeho, co už prošlo.',
    );
    expect(presentedTask(I12, 3)).toBe(I12.presentation.streamTask);
    expect(presentedTask(I12, 2)).toBe(I12.presentation.writeTask);
    expect(presentedTask(I12, 1)).toBe(I12.presentation.task);
    expect(I12.echo.step?.[2]).toBe('Poslední nápis plyne zleva. Kolik krystalů přijde, nevíš.');
    expect(I12.echo.solved.join(' ')).toMatch(/počítač/);
    expect(I12.presentation.streamHints).toHaveLength(2);
    expect(I12.quiz).toEqual([qStreamNext, qStreamTrail]);
    expect(I12.kodex).toBeUndefined();
  });

  it('nápovědy plynoucího nápisu platí jen pro něj, jinak nápovědy komnaty', () => {
    const g = new InscriptionGame(I12, () => {});
    expect(g.taskHints).toBeNull();
    const s = new InscriptionGame(streamOnly(), () => {});
    expect(s.streaming).toBe(true);
    expect(s.reading).toBe(true);
    expect(s.taskHints).toEqual(I12.presentation.streamHints);
  });
});

describe('I-12: generátor', () => {
  it('zápis, čtení, zápis a plynoucí nápis z 5 až 8 krystalů se světlem na začátku', () => {
    const lengths = new Set<number>();
    for (let seed = 1; seed <= SEEDS; seed++) {
      const cfg = genI12(seeded(seed));
      expect(cfg.tasks.map((t) => t.dir)).toEqual(['write', 'read', 'write', 'stream']);
      const stream = cfg.tasks[3].value;
      const n = streamLength(stream);
      lengths.add(n);
      expect(n).toBeGreaterThanOrEqual(5);
      expect(n).toBeLessThanOrEqual(8);
      // Aspoň tři světla a aspoň jeden stín: zdvojení s přičtením i bez něj.
      expect(popcount(stream)).toBeGreaterThanOrEqual(3);
      expect(stream).not.toBe(2 ** n - 1);
      expect(stream).not.toBe(cfg.tasks[2].value);
    }
    expect([...lengths].sort()).toEqual([5, 6, 7, 8]);
  });
});

describe('I-12: ukázka kroku u plynoucího nápisu', () => {
  it('jeden krok na krystal, ukázka řekne, co zdvojit a co nastavit', () => {
    const events: GameEvent[] = [];
    const g = new InscriptionGame(streamOnly(), (e) => events.push(e));
    const texts: string[] = [];
    while (g.phase === 'play') {
      const text = stepHintOf(g);
      texts.push(text);
      expect(g.hintWeights).toBe(false);
      expect(g.hintTarget).toBeNull();
      setDial(g, nastav(text));
      g.confirm();
      // R2: další krok ukáže až další stisk.
      if (g.phase === 'play') {
        expect(g.hintLevel).toBe(2);
        expect(g.stepHint).toBeNull();
      }
    }
    expect(texts).toEqual([
      'Zatím přišel jediný krystal. Je nejpravější a svítí, váží tedy 1: nastav 1.',
      'Zdvoj 1 na 2. Nový krystal je stín a nic nepřidá: nastav 2.',
      'Zdvoj 2 na 4 a přičti nový krystal: nastav 5.',
      'Zdvoj 5 na 10 a přičti nový krystal: nastav 11.',
      'Zdvoj 11 na 22. Nový krystal je stín a nic nepřidá: nastav 22.',
      'Zdvoj 22 na 44 a přičti nový krystal: nastav 45.',
    ]);
    expect(g.stepHints).toBe(6);
    expect(g.state.mistakes).toBe(0);
  });

  it('z typické chyby (bez zdvojení, váha jako u celé oktávy) vede ukázka dál a hra skončí vyřešená', () => {
    for (let seed = 0; seed <= 40; seed++) {
      const level = seed ? streamOnly({ ...I12, config: genI12(seeded(seed)) }) : streamOnly();
      const g = new InscriptionGame(level, () => {});
      let presses = 0;
      while (g.phase === 'play') {
        const want = g.dialTarget!;
        setDial(g, want > 1 ? (want >>> 1) + (want & 1) : 128);
        g.confirm();
        expect(g.state.mistakes).toBeGreaterThan(0);
        // Kotouče se vrátily na váhu, která zapadla naposledy.
        expect(g.state.dial).toBe(want >>> 1);
        expect(g.dialTarget).toBe(want);
        const text = stepHintOf(g);
        presses++;
        expect(nastav(text)).toBe(want);
        setDial(g, want);
        g.confirm();
      }
      // Hádanka je hotová, na řadě je kvíz komnaty.
      expect(g.phase).toBe('quiz');
      expect(g.stepHints).toBe(presses);
      expect(presses).toBe(streamLength(level.config.tasks[0].value));
    }
  });

  it('kotouče drží váhu, která zapadla; napsané číslo začne znovu jako na kalkulačce', () => {
    const g = new InscriptionGame(streamOnly(), () => {});
    for (const v of [1, 2, 5]) {
      setDial(g, v);
      g.confirm();
    }
    expect(g.state.dial).toBe(5);
    g.typeDigit(1);
    g.typeDigit(1);
    expect(g.state.dial).toBe(11);
    // Po chybě se kotouče vrátí na 5 a psaní zase začne od nuly.
    g.typeDigit(2);
    g.confirm();
    expect(g.state.dial).toBe(5);
    g.typeDigit(1);
    expect(g.state.dial).toBe(1);
    // Šipkami se točí s tím, co na kotoučích je.
    g.eraseDigit();
    g.typeDigit(5);
    g.confirm();
    expect(g.state.dial).toBe(5);
    g.nudge(1, 1);
    expect(g.state.dial).toBe(15);
  });

  it('správné číslo na kotoučích: Nápověda jen řekne, že stačí potvrdit', () => {
    const level = streamOnly();
    const st = { ...initInscription(), passed: 3, dial: streamValue(0b101101, 3) };
    expect(dialTarget(level.config, st)).toBe(11);
    expect(settledHint(level, st)).toBe('Kotouče ukazují správné číslo. Stačí potvrdit.');
    expect(settledHint(level, { ...st, dial: 5 })).toBeNull();
  });

  it('věta ukázky kroku i pro první krystal a pro stín', () => {
    expect(streamStep(5, true)).toBe('Zdvoj 5 na 10 a přičti nový krystal: nastav 11.');
    expect(streamStep(5, false)).toBe('Zdvoj 5 na 10. Nový krystal je stín a nic nepřidá: nastav 10.');
    expect(streamStep(0, true)).toMatch(/: nastav 1\.$/);
  });
});

describe('I-12: Echo a čtečka', () => {
  it('příchod plynoucího nápisu, každý krystal, zhasnutí i chyba se ohlásí', () => {
    const echo: string[] = [];
    const said: string[] = [];
    const ctx = recorder(I12, echo, said);
    const g = new InscriptionGame(I12, (e) => e.kind === 'inscription' && onInscription(ctx, e.event, e.state));
    // Tři obyčejné úlohy podle zadání.
    for (const task of I12.config.tasks.slice(0, 3)) {
      if (task.dir === 'read') {
        setDial(g, task.value);
        g.confirm();
      } else {
        for (let b = 7; b >= 0; b--) if ((task.value >> b) & 1) g.toggle(b);
      }
    }
    expect(g.streaming).toBe(true);
    expect(echo).toContain('Poslední nápis plyne zleva. Kolik krystalů přijde, nevíš.');
    expect(said.at(-1)).toBe('Správně. Další nápis plyne zleva. První krystal: světlo.');
    // Typická chyba u prvního krystalu: váha, jako by přišla celá oktáva.
    setDial(g, 128);
    g.confirm();
    expect(echo.at(-1)).toBe(streamWrongLine('ahead', true));
    expect(said.at(-1)).toBe('Kotouče ukazovaly 128 a nezapadly. Vrátily se na nulu.');
    setDial(g, 1);
    g.confirm();
    expect(echo.at(-1)).toBe(STREAM_FIRST_DARK);
    expect(said.at(-1)).toBe('Kotouče zapadly. První krystal zhasl. Nový krystal: stín.');
    // Stín: kotouče beze změny.
    g.confirm();
    expect(echo.at(-1)).toBe(streamWrongLine('double', false));
    expect(said.at(-1)).toBe('Kotouče ukazovaly 1 a nezapadly. Vrátily se na 1, na váhu, která zapadla naposledy.');
    setDial(g, 2);
    g.confirm();
    expect(said.at(-1)).toBe('Kotouče zapadly. Starší krystaly zhasly. Nový krystal: světlo.');
    // Po chybě a trefě nezůstane na obrazovce „nezapadly“; další trefa už Echo nemění.
    expect(echo.at(-1)).toBe(STREAM_BACK_ON_TRACK);
    const before = echo.length;
    setDial(g, 5);
    g.confirm();
    expect(echo.length).toBe(before);
    for (const v of [11, 22, 45]) {
      setDial(g, v);
      g.confirm();
    }
    expect(g.phase).toBe('quiz');
    expect(said.at(-1)).toBe('Správně. Celý nápis: 45.');
    expect(echo).toContain(I12.echo.complete);
  });

  it('řada pro čtečku: kolik krystalů zhaslo a co ukazuje nejnovější', () => {
    expect(streamRowWords(0, true)).toBe('Plynoucí nápis, zatím jediný krystal: světlo');
    expect(streamRowWords(1, false)).toBe('Plynoucí nápis, 1 zhaslý krystal a nový krystal: stín');
    expect(streamRowWords(3, true)).toBe('Plynoucí nápis, 3 zhaslé krystaly a nový krystal: světlo');
    expect(streamRowWords(5, true)).toBe('Plynoucí nápis, 5 zhaslých krystalů a nový krystal: světlo');
    expect(streamArriveWords(4, false)).toBe('Kotouče zapadly. Starší krystaly zhasly. Nový krystal: stín.');
  });

  it('vykreslená řada ukazuje jen nejnovější krystal, celý nápis až po dokončení', () => {
    const g = new InscriptionGame(streamOnly(), () => {});
    setDial(g, 1);
    g.confirm();
    setDial(g, 2);
    g.confirm();
    const html = render(Inscription, { props: { game: g, pulse: 0, onNudge: () => {} } }).body;
    expect(html).toContain('Plynoucí nápis');
    expect(html).toContain('aria-label="Plynoucí nápis, 2 zhaslé krystaly a nový krystal: světlo"');
    expect(html).toContain('aria-label="Nový krystal: světlo"');
    expect(html).toContain('Potvrdit');
    // Žádná řada osmi krystalů s nápisem a žádný kotouč s žádaným číslem.
    expect(html).not.toMatch(/aria-label="Nápis: /);
    expect(html).not.toContain('Nápis žádá');
    for (const v of [5, 11, 22, 45]) {
      setDial(g, v);
      g.confirm();
    }
    const done = render(Inscription, { props: { game: g, pulse: 0, onNudge: () => {} } }).body;
    expect(done).toMatch(/aria-label="Nápis: /);
    expect(done).not.toContain('Plynoucí nápis,');
  });
});

describe('I-12: texty', () => {
  const wrongLines = [STREAM_WRONG, ...(['double', 'add', 'mirror', 'ahead'] as const).flatMap((s) => [streamWrongLine(s, true), streamWrongLine(s, false)])];

  it('hlášky po chybě učí postup a číslo neprozradí', () => {
    expect(STREAM_WRONG).toBe('Kotouče nezapadly. Nový krystal zdvojnásobí váhu všeho vlevo od něj: zdvoj, co je na kotoučích, a přičti nový krystal.');
    expect(streamWrongLine(null, true)).toBe(STREAM_WRONG);
    for (const line of wrongLines) {
      expect(line).not.toMatch(FORBIDDEN);
      expect(line.length).toBeLessThan(160);
      expect(line).not.toMatch(/\d{2,}/);
    }
  });

  it('chyba bez jména dostane obecnou větu', () => {
    // 101101 po čtvrtém krystalu: správně 11, 7 nemá jméno.
    expect(streamSlip(0b101101, 3, 7)).toBeNull();
  });

  it('nové texty komnaty, ukázky kroku i čtečky bez zakázaných obratů', () => {
    const texts = [
      I12.presentation.streamTask!,
      ...I12.presentation.streamHints!,
      ...Object.values(I12.echo.step ?? {}),
      I12.echo.complete!,
      ...I12.echo.solved,
      STREAM_FIRST_DARK,
      streamRowWords(2, false),
      streamArriveWords(1, true),
      ...[0, 1, 2, 3, 4, 5].map((p) => streamStep(streamValue(0b101101, p) >>> 1, (streamValue(0b101101, p) & 1) === 1)),
    ];
    for (const t of texts) expect(t, t).not.toMatch(FORBIDDEN);
  });
});

describe('I-12: kvíz o čtení zleva', () => {
  const quizzes: [string, (rng: () => number) => QuizQuestion][] = [
    ['qStreamNext', qStreamNext],
    ['qStreamTrail', qStreamTrail],
  ];

  it.each(quizzes)('%s: čtyři různé možnosti, why u každé chybné, nápověda a vysvětlení', (_, gen) => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const q = gen(seeded(seed));
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.why).toHaveLength(4);
      q.why!.forEach((why, k) => expect(Boolean(why), `${q.question} #${k}`).toBe(k !== q.correct));
      for (const t of [q.question, ...q.options, q.hint, q.explain, ...q.why!]) {
        expect(t).not.toMatch(FORBIDDEN);
        expect(t).not.toMatch(/[×÷]/);
      }
    }
  });

  it('qStreamNext: správně je zdvojit a přičíst nový krystal', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const q = qStreamNext(seeded(seed));
      const [, v, light] = q.question.match(/zapadlo (\d+) a přijde nový krystal, (světlo|stín)/)!;
      expect(Number(q.options[q.correct])).toBe(2 * Number(v) + (light === 'světlo' ? 1 : 0));
    }
  });

  it('qStreamTrail: správná řada je zdvoj a přičti po každém krystalu', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const q = qStreamTrail(seeded(seed));
      const pattern = q.question.match(/Nápis ([01]+) plyne/)![1];
      const want = [...pattern].map((_, k) => parseInt(pattern.slice(0, k + 1), 2)).join(' → ');
      expect(q.options[q.correct]).toBe(want);
      expect(q.explain).toContain(`= ${parseInt(pattern, 2)}.`);
    }
  });
});

describe('I-12: ostatní nápisy se nemění', () => {
  it('čtení a zápis v jiných komnatách nemají plynoucí nápis ani jeho nápovědy', () => {
    const other = ACT_I.levels.flatMap(partsOf).filter((l): l is InscriptionLevel => l.kind === 'inscription' && l.id !== 'I-12');
    expect(other.length).toBeGreaterThan(3);
    for (const level of other) {
      expect(level.config.tasks.every((t) => t.dir !== 'stream'), level.id).toBe(true);
      const g = new InscriptionGame(level, () => {});
      expect(g.streaming).toBe(false);
      expect(g.taskHints).toBeNull();
    }
  });

  it('kotouče u čtení zapadnou s hodnotou nápisu, u zápisu kotouče nejsou', () => {
    const cfg: InscriptionConfig = { bits: 4, tasks: [{ dir: 'read', value: 13 }, { dir: 'write', value: 5 }] };
    expect(dialTarget(cfg, initInscription())).toBe(13);
    expect(dialTarget(cfg, { ...initInscription(), step: 1 })).toBeNull();
  });
});
