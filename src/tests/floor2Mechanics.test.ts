/**
 * Mechaniky patra II, Příliv a Kaskáda (docs/PLAN-OPRAV.md):
 * - F2: II-11 Dělení posunem má Potvrdit místo samopřijetí (D-II-22, H-II-05). Shoda váhy zkoušku
 *   neuzavře, podíl jde přestřelit a vrátit Zpět, tahy se počítají dál a každé potvrzení je tah.
 *   Hláška po chybném potvrzení řekne, kolik posunů dělení chce a kolik krystalů má miska zbytku,
 *   podíl ne. Ukázka kroku na cíli řekne, že stačí potvrdit, a zvýrazní Potvrdit.
 * - E7 (okamžitá část): krystal přenosu a vypínač kopie v Kaskádě mají dotykovou plochu aspoň
 *   44 × 44 px (H-II-24), vzhled zůstává. K tomu II-10 na telefonu: hodnoty kopií se vejdou na desku.
 * Původně v047priliv.test.ts (verze 0.4.7, F2 a E7 v docs/PLAN-OPRAV.md).
 */
import { render } from 'svelte/server';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { toBinaryString } from '../core/bits';
import { awaitsConfirm, confirm, initTide, par, pull, taskStart, type TideConfig, type TideOp, type TideState } from '../core/puzzles/tide';
import type { GameEvent } from '../game/archetypes/baseGame.svelte.ts';
import { Echo } from '../game/echo.svelte.ts';
import { settledHint } from '../game/words/settledHint';
import { tideStep } from '../game/words/stepWords';
import { TideGame } from '../game/archetypes/tideGame.svelte.ts';
import cascadeSource from '../ui/cascade/Cascade.svelte?raw';
import sparkSource from '../ui/cascade/Spark.svelte?raw';
import { freshFlags, type LevelCtx } from '../ui/screens/level/context';
import { watchFocus } from '../ui/screens/level/keyboardFocus';
import { puzzleKey } from '../ui/screens/level/keys';
import { onTide, tideWrongWords } from '../ui/screens/level/tideEvents';
import Tide from '../ui/tide/Tide.svelte';
import { genII11 } from '../content/generators2';
import { ACTS, getLevel, partsOf } from '../content/levels';
import { seeded } from '../core/random';
import { FORBIDDEN } from '../content/textRules';
import type { TideLevel } from '../content/types';

/** Kolik vylosovaných podob II-11 se projde navíc k pevné. */
const SEEDS = 60;
/** Pauza po splněné zkoušce (BaseGame.hold) je nejvýš 1,1 s. */
const HOLD_MS = 1500;

/** Příliv z komnaty (první část). */
function tideOf(id: string): TideLevel {
  const p = partsOf(getLevel(id)!)[0];
  if (p.kind !== 'tide') throw new Error(`${id}: čekám Příliv`);
  return p;
}
const division = (): TideLevel => tideOf('II-11');
/** Pevná podoba II-11 a vylosované podoby. */
const levels = (): TideLevel[] => [division(), ...Array.from({ length: SEEDS }, (_, s) => ({ ...division(), config: genII11(seeded(s + 1)) }))];

const pulls = (cfg: TideConfig, st: TideState, n: number): TideState => {
  for (let k = 0; k < n; k++) st = pull(cfg, st, 'shr').state;
  return st;
};

beforeAll(() => {
  vi.useFakeTimers();
});

afterAll(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('F2: jádro Přílivu s Potvrdit', () => {
  const cfg = division().config;

  it('shoda váhy zkoušku neuzavře, uzavře ji až Potvrdit; každé potvrzení je jeden tah', () => {
    let st = pulls(cfg, initTide(cfg), 1);
    const r = pull(cfg, st, 'shr');
    expect(r.events.map((e) => e.type)).toEqual(['pull']);
    st = r.state;
    expect(st).toMatchObject({ step: 0, value: 11, moves: 2 });
    expect(awaitsConfirm(cfg, st)).toBe(true);
    const done = confirm(cfg, st);
    expect(done.events.map((e) => e.type)).toEqual(['step']);
    expect(done.state).toMatchObject({ step: 1, value: taskStart(cfg, 1), moves: 3, trail: [], taskMoves: 0 });
  });

  it('chybné potvrzení vrátí wrong, světlo nehne a počítá se jako tah', () => {
    const r = confirm(cfg, initTide(cfg));
    expect(r.events).toEqual([{ type: 'wrong', index: 0, value: 45 }]);
    expect(r.state).toMatchObject({ step: 0, value: 45, moves: 1, taskMoves: 0 });
  });

  it('podíl jde přestřelit: po třetím posunu zkouška dál čeká', () => {
    const st = pulls(cfg, initTide(cfg), 3);
    expect(st).toMatchObject({ step: 0, value: 5, moves: 3 });
    expect(awaitsConfirm(cfg, st)).toBe(false);
  });

  it('ideál počítá jedno potvrzení na zkoušku', () => {
    expect(par(cfg)).toBe(10 + 4);
    expect(par({ ...cfg, confirm: false })).toBe(10);
  });

  it('bez confirm se nic nemění: zkouška se uzavře sama a Potvrdit nic neudělá', () => {
    const plain: TideConfig = { ...cfg, confirm: false };
    const r = pull(plain, pulls(plain, initTide(plain), 1), 'shr');
    expect(r.events.map((e) => e.type)).toEqual(['pull', 'step']);
    expect(confirm(plain, initTide(plain)).events).toHaveLength(0);
  });

  it('Potvrdit má jen II-11, v pevné podobě i v generátoru', () => {
    for (const act of ACTS) {
      for (const level of act.levels) {
        for (const p of partsOf(level)) if (p.kind === 'tide') expect(!!p.config.confirm, `${level.id} ${p.title}`).toBe(level.id === 'II-11');
      }
    }
    for (const level of levels()) expect(level.config.confirm).toBe(true);
  });
});

/** Hra II-11 se záznamem událostí. */
function game(level = division()): { g: TideGame; events: GameEvent[] } {
  const events: GameEvent[] = [];
  return { g: new TideGame(level, (e) => events.push(e)), events };
}

/** Dohraje komnatu nejkratší cestou s potvrzením a kvíz napoprvé. */
function finishIdeal(g: TideGame) {
  for (let guard = 0; g.phase === 'play' && guard < 200; guard++) {
    if (g.holding) vi.advanceTimersByTime(HOLD_MS);
    else if (g.awaiting) g.confirm();
    else g.pull('shr');
  }
  while (g.phase === 'quiz') {
    g.answer(g.question!.correct);
    g.continueQuiz();
  }
  expect(g.phase).toBe('solved');
}

const tideEvents = (events: GameEvent[]) => events.flatMap((e) => (e.kind === 'tide' ? [e.event] : []));

describe('F2: hra II-11', () => {
  it('bez chyby: ideál i s potvrzeními a pečeť přesnosti', () => {
    const { g } = game();
    finishIdeal(g);
    expect(g.result).toMatchObject({ moves: 14, par: 14, seals: { skill: true } });
  });

  it('přestřelení vrátí Zpět, tah se počítá dál a pečeť přesnosti je pryč', () => {
    const { g, events } = game();
    for (let k = 0; k < 3; k++) g.pull('shr');
    expect(g.state.value).toBe(5);
    expect(g.remainder).toEqual({ bits: 3, value: 0b101 });
    g.undo();
    expect(g.state).toMatchObject({ value: 11, moves: 3 });
    expect(g.remainder).toEqual({ bits: 2, value: 1 });
    expect(g.awaiting).toBe(true);
    g.confirm();
    expect(tideEvents(events).at(-1)?.type).toBe('step');
    expect(g.holding).toBe(true);
    finishIdeal(g);
    expect(g.result).toMatchObject({ moves: 15, par: 14, seals: { skill: false } });
  });

  it('přestřelení až za nulu: miska má nejvýš tolik krystalů, kolik má řada (kontrola 0.4.7)', () => {
    // S Potvrdit jde páku tahat i po nule. Dřív miska po osmi posunech ukazovala 8 krystalů na šestikrystalové řadě.
    const { g, events } = game();
    for (let k = 0; k < 8; k++) g.pull('shr');
    expect(g.state.value).toBe(0);
    expect(g.remainder).toEqual({ bits: 6, value: 45 });
    g.confirm();
    expect(tideEvents(events).at(-1)?.type).toBe('wrong');
    expect(tideWrongWords(g.level.config, g.state)).toContain('Teď má miska 6 krystalů.');
    // Ukázka kroku počítá posuny slovy, ne značkou × (ta patří pákám, R7).
    const text = tideStep(g.level.config, g.state)!;
    expect(text).toContain('Světlo je rozpůlené už 8krát.');
    expect(text).not.toContain('×');
  });

  it('chybné potvrzení: Zpět dál vrací poslední tah pákou a tahy zůstanou', () => {
    const { g, events } = game();
    g.pull('shr');
    g.confirm();
    expect(tideEvents(events).at(-1)).toEqual({ type: 'wrong', index: 0, value: 22 });
    expect(g.state).toMatchObject({ value: 22, moves: 2, step: 0 });
    expect(g.canUndo).toBe(true);
    g.undo();
    expect(g.state).toMatchObject({ value: 45, moves: 2 });
    expect(g.canUndo).toBe(false);
  });

  it('ukázka kroku na cíli řekne, že stačí potvrdit, a zvýrazní Potvrdit (páku ne)', () => {
    const { g } = game();
    g.pull('shr');
    g.pull('shr');
    // Stisk Nápovědy na stupni 2 by na cíli jen řekl, co zbývá; stupeň 3 tu zůstal z dřívějška.
    g.hintLevel = 3;
    expect(g.hintConfirm).toBe(true);
    expect(g.hintOp).toBeNull();
    expect(g.stepHint).toBe('Podíl 45 : 4 už je na krystalech. Stačí potvrdit.');
    const html = render(Tide, { props: { game: g, pulse: 0 } }).body;
    expect(html).toContain('aria-label="Potvrdit, ukázka kroku"');
    expect(html).toMatch(/class="[^"]*\bhl\b[^"]*"[^>]*>Potvrdit</);
    g.confirm();
    expect(g.hintLevel).toBe(0);
    expect(g.hintConfirm).toBe(false);
  });

  it('na stupni 2 stisk Nápovědy na cíli jen řekne, co zbývá, a ukázku nezapočítá', () => {
    const { g, events } = game();
    g.useHint();
    g.useHint();
    g.pull('shr');
    g.pull('shr');
    g.useHint();
    expect(events.at(-1)).toEqual({ kind: 'settled', text: 'Podíl je na krystalech. Stačí potvrdit.' });
    expect(g.hintLevel).toBe(2);
    expect(g.stepHints).toBe(0);
    // Jinde v Přílivu se zkouška uzavře sama, deska tedy nikdy „nesedí bez potvrzení“.
    const doubling = tideOf('II-9');
    expect(settledHint(doubling, { ...initTide(doubling.config), value: doubling.config.tasks[0].target })).toBeNull();
  });

  it('ukázka kroku po přestřelení řekne, kolikrát je světlo rozpůlené, a pošle ke Zpět', () => {
    const { g } = game();
    for (let k = 0; k < 3; k++) g.pull('shr');
    for (let k = 0; k < 3; k++) g.useHint();
    expect(g.hintOp).toBeNull();
    expect(g.stepHint).toBe('Kolo žádá 45 : 4, to je dvakrát rozpůlit. Světlo je rozpůlené už třikrát. Vrať tah tlačítkem Zpět.');
    g.undo();
    // Jeden krok na stisk (R2): Zpět byl ukázaný krok.
    expect(g.hintLevel).toBe(2);
  });

  it('hra jen podle ukázky skončí přes Potvrdit, od startu i po chybě, ve všech podobách', () => {
    for (const level of levels()) {
      for (const wrong of [false, true]) {
        const { g, events } = game(level);
        const where = `${level.config.tasks.map((t) => `${t.start}${t.show}`).join(', ')}${wrong ? ', s chybou' : ''}`;
        const steps = () => tideEvents(events).filter((e) => e.type === 'step').length;
        // Páka zkoušku nikdy neuzavře: všechny splněné zkoušky musí přijít z Potvrdit.
        const lever = (op: TideOp) => {
          const before = steps();
          g.pull(op);
          expect(steps(), `${where}: zkoušku uzavřela páka`).toBe(before);
        };
        let spoiled = -1;
        let shown = 0;
        for (let guard = 0; g.phase === 'play'; guard++) {
          if (guard > 2000) throw new Error(`${where}: hra nedošla do konce`);
          if (g.holding) {
            vi.advanceTimersByTime(HOLD_MS);
            continue;
          }
          if (wrong && g.step !== spoiled) {
            // Potvrdit moc brzy, pak o posun přes podíl.
            spoiled = g.step;
            g.confirm();
            while (!g.awaiting) lever('shr');
            lever('shr');
            continue;
          }
          if (g.hintLevel < 3) {
            const before = g.hintLevel;
            g.useHint();
            if (g.hintLevel === before) {
              expect(events.at(-1), where).toEqual({ kind: 'settled', text: 'Podíl je na krystalech. Stačí potvrdit.' });
              g.confirm();
            }
            continue;
          }
          shown++;
          if (g.hintOp) lever(g.hintOp);
          else if (g.hintConfirm) g.confirm();
          else {
            expect(g.stepHint, where).toMatch(/rozpůlené už .+ Vrať tah tlačítkem Zpět\.$/);
            g.undo();
          }
        }
        while (g.phase === 'quiz') {
          g.answer(g.question!.correct);
          g.continueQuiz();
        }
        expect(g.phase, where).toBe('solved');
        expect(g.stepHints, where).toBe(shown);
        expect(steps(), where).toBe(level.config.tasks.length);
        expect(g.result!.seals.skill, where).toBe(!wrong);
      }
    }
  });
});

/** Stav zkoušky k po n posunech vpravo. */
function shifted(cfg: TideConfig, k: number, n: number): TideState {
  const start = taskStart(cfg, k);
  return { ...initTide(cfg), step: k, value: start >> n, taskMoves: n, moves: n, trail: Array<TideOp>(n).fill('shr') };
}

describe('F2: hláška po chybném potvrzení', () => {
  it('řekne, kolik posunů dělení chce a kolik krystalů má miska zbytku, podíl ne', () => {
    let checked = 0;
    for (const { config: cfg } of levels()) {
      cfg.tasks.forEach((t, k) => {
        const d = Number(t.show!.replace('÷', ''));
        const want = Math.log2(d);
        for (let n = 0; n <= cfg.bits; n++) {
          if (n === want) continue;
          const text = tideWrongWords(cfg, shifted(cfg, k, n));
          expect(text).not.toMatch(FORBIDDEN);
          expect(text).toContain(`Dělení ${t.start} : ${d} chce ${want} `);
          // Žádné jiné číslo než start, dělitel a počty posunů (podíl hláška nejmenuje).
          for (const m of text.match(/\d+/g) ?? []) expect([t.start, d, want, n], text).toContain(Number(m));
          if (n > want) expect(text).toMatch(/^Posunů bylo víc, než je potřeba\. .* Vrať tah tlačítkem Zpět\.$/);
          else expect(text).toMatch(/^Ještě ne\. /);
          checked++;
        }
      });
    }
    expect(checked).toBeGreaterThan(1000);
  });

  it('tvary čísel a prázdná miska', () => {
    const cfg = division().config;
    expect(tideWrongWords(cfg, shifted(cfg, 0, 0))).toBe(
      'Ještě ne. Dělení 45 : 4 chce 2 posuny vpravo, miska zbytku pak má 2 krystaly. Teď je miska prázdná.',
    );
    expect(tideWrongWords(cfg, shifted(cfg, 0, 1))).toBe(
      'Ještě ne. Dělení 45 : 4 chce 2 posuny vpravo, miska zbytku pak má 2 krystaly. Teď má miska 1 krystal.',
    );
    expect(tideWrongWords(cfg, shifted(cfg, 2, 2))).toBe(
      'Posunů bylo víc, než je potřeba. Dělení 38 : 2 chce 1 posun vpravo, miska zbytku pak má 1 krystal. Teď má miska 2 krystaly. Vrať tah tlačítkem Zpět.',
    );
    expect(tideWrongWords(cfg, shifted(cfg, 3, 5))).toBe(
      'Posunů bylo víc, než je potřeba. Dělení 61 : 16 chce 4 posuny vpravo, miska zbytku pak má 4 krystaly. Teď má miska 5 krystalů. Vrať tah tlačítkem Zpět.',
    );
    // Zkouška bez dělení: váha na krystalech a nápis kola.
    const plain: TideConfig = { bits: 6, ops: ['shl', 'shr'], tasks: [{ start: 3, target: 12 }], confirm: true };
    expect(tideWrongWords(plain, { ...initTide(plain), value: 6 })).toBe('Ještě ne. Světlo váží 6, kolo žádá 12.');
  });

  it('čtečka po chybném potvrzení uslyší, že výsledek nepřijat, a po splnění cíl kola nepozná', () => {
    const out: string[] = [];
    const echo = new Echo();
    const say = echo.say.bind(echo);
    echo.say = (lines, tone) => {
      out.push(...lines.map((l) => `Echo: ${l}`));
      say(lines, tone);
    };
    const level = division();
    const ctx: LevelCtx = {
      level: () => level,
      bits: () => level.config.bits,
      echo,
      readOn: () => {},
      announce: (text) => out.push(text),
      words: (mask) => toBinaryString(mask, level.config.bits),
      failFx: () => {},
      stepFx: () => {},
      puff: () => {},
      centerOf: () => ({ x: 0, y: 0 }),
      stage: () => undefined,
      pulse: () => {},
      wobble: () => {},
      said: freshFlags(),
    };
    const g = new TideGame(level, (e) => {
      if (e.kind === 'tide') onTide(ctx, e.event, e.state);
    });
    g.pull('shr');
    out.length = 0;
    g.confirm();
    const why = 'Ještě ne. Dělení 45 : 4 chce 2 posuny vpravo, miska zbytku pak má 2 krystaly. Teď má miska 1 krystal.';
    expect(out).toEqual([`Echo: ${why}`, `Výsledek nepřijat. ${why}`]);
    g.pull('shr');
    out.length = 0;
    g.confirm();
    // Další zkouška má na kole ÷ 8: hlášení řekne krystaly a nápis kola, ne podíl 6.
    expect(out).toContain('Správně. Na krystalech je 50, kolo žádá ÷ 8.');
    expect(out.join(' ')).not.toMatch(/(?<!\d)6(?!\d)/);
  });
});

describe('F2: Potvrdit na desce a z klávesnice', () => {
  /** Tlačítko pro instanceof v keys.ts (testy běží bez DOM); visible = co o něm prohlížeč právě říká. */
  class Button {
    constructor(public visible: boolean, readonly onBoard = true) {}
    matches(query: string): boolean {
      return query === ':focus-visible' && this.visible;
    }
    closest(query: string): unknown {
      return query === '.stage' && this.onBoard ? this : null;
    }
  }
  /** Stránka, na které prvky dostávají fokus z klávesnice nebo kliknutím. */
  const listeners: Record<string, (e: { target: unknown; composedPath: () => unknown[] }) => void> = {};
  watchFocus({ addEventListener: (type: string, on: never) => void (listeners[type] = on) } as unknown as Document);
  const send = (type: string, target: unknown) => listeners[type]({ target, composedPath: () => [target] });
  /** Hráč na tlačítko došel klávesou Tab. */
  const tabbed = () => {
    const b = new Button(true);
    send('focusin', b);
    return b;
  };
  /** Hráč na tlačítko klikl. Při stisku klávesy pak prohlížeč hlásí :focus-visible i u něj. */
  const clicked = (onBoard = true) => {
    const b = new Button(false, onBoard);
    send('pointerdown', b);
    send('focusin', b);
    b.visible = true;
    return b;
  };
  const enter = (target: unknown = null) => ({ key: 'Enter', ctrlKey: false, metaKey: false, altKey: false, target }) as unknown as KeyboardEvent;

  it('Enter potvrdí podíl; tlačítko vybrané klávesnicí si Enter nechá; jinde v Přílivu Enter nic nepotvrdí', () => {
    vi.stubGlobal('HTMLButtonElement', Button);
    const { g, events } = game();
    g.pull('shr');
    g.pull('shr');
    expect(puzzleKey(g, enter(tabbed()))).toBe(false);
    expect(g.holding).toBe(false);
    // Po dotyku páky myší zůstane fokus na páce, Enter ale patří hádance: potvrdí.
    expect(puzzleKey(g, enter(clicked()))).toBe(true);
    expect(tideEvents(events).at(-1)?.type).toBe('step');
    const other = game(tideOf('II-6'));
    expect(puzzleKey(other.g, enter())).toBe(false);
    expect(other.events).toHaveLength(0);
  });

  it('kdo na tlačítko došel klávesou Tab a pak na něj klikl, potvrdí Enterem taky', () => {
    vi.stubGlobal('HTMLButtonElement', Button);
    const { g } = game();
    g.pull('shr');
    g.pull('shr');
    const lever = tabbed();
    expect(puzzleKey(g, enter(lever))).toBe(false);
    // Tah prstem jinde po stránce fokus nebere, takže páka si Enter nechá.
    send('pointerdown', {});
    expect(puzzleKey(g, enter(lever))).toBe(false);
    // Fokus už na páce je, focusin tedy nepřijde.
    send('pointerdown', lever);
    expect(puzzleKey(g, enter(lever))).toBe(true);
  });

  it('tlačítko mimo desku (Echo dál, Nápověda, Kodex) si Enter nechá i po kliknutí: nehotovou desku nepotvrdí', () => {
    vi.stubGlobal('HTMLButtonElement', Button);
    const { g, events } = game();
    g.pull('shr');
    expect(puzzleKey(g, enter(clicked(false)))).toBe(false);
    expect(tideEvents(events).filter((e) => e.type === 'wrong')).toHaveLength(0);
  });

  it('deska II-11 má Potvrdit, ostatní Příliv ne', () => {
    expect(render(Tide, { props: { game: game().g, pulse: 0 } }).body).toMatch(/>Potvrdit<\/button>/);
    for (const id of ['II-6', 'II-9', 'II-14']) expect(render(Tide, { props: { game: game(tideOf(id)).g, pulse: 0 } }).body, id).not.toContain('Potvrdit');
  });

  it('zadání a Echo mluví o potvrzení, pečeť přesnosti i o potvrzeních', () => {
    const level = division();
    expect(level.presentation.task).toContain('podíl potvrď');
    // Tlačítko jmenuje celé („dotkni se tlačítka Potvrdit“): holé „dotkni se Potvrdit“ není spisovně.
    expect(level.echo.intro.join(' ')).toContain('dotkni se tlačítka Potvrdit');
    expect(level.echo.skill).toBe('Žádný posun ani potvrzení navíc.');
  });

  it('ukázka kroku v Přílivu bez Potvrdit se nemění (na cíli se tam zkouška uzavře sama)', () => {
    const cfg = { ...division().config, confirm: false };
    expect(tideStep(cfg, initTide(cfg))).toBe('Kolo žádá 45 : 4, to je dvakrát rozpůlit. Nejkratší cesta odsud: 45 → 22 → 11. První krok je páka posun vpravo.');
    expect(tideStep(cfg, { ...initTide(cfg), value: 5 })).toBe('Odsud k podílu 45 : 4 cesta nevede: část světla spadla přes okraj. Vrať tah tlačítkem Zpět.');
  });
});

describe('E7: dotykové plochy Kaskády', () => {
  /** Pravidla CSS jednoho selektoru ze stylu komponenty. */
  const rule = (source: string, selector: string): string => {
    const at = source.indexOf(`${selector} {`);
    expect(at, selector).toBeGreaterThan(-1);
    return source.slice(at, source.indexOf('}', at));
  };

  it('krystal přenosu a vypínač kopie (Spark) mají dotykovou plochu aspoň 44 × 44 px, krystal zůstává 40 px', () => {
    const before = rule(sparkSource, '.spark::before');
    expect(before).toContain('position: absolute;');
    expect(before).toContain('width: max(100%, 44px);');
    expect(before).toContain('height: max(100%, 44px);');
    expect(before).toContain('transform: translate(-50%, -50%);');
    // Vzhled ani rozvržení se nemění: tlačítko i miska mají dál 40 a 30 px.
    const spark = rule(sparkSource, '.spark');
    expect(spark).toContain('position: relative;');
    expect(spark).toContain('width: 40px;');
    expect(spark).toContain('height: 40px;');
    // Plocha nesmí brát dotyky pod sebou: nemá pointer-events none, ale ani pozadí.
    expect(before).not.toMatch(/background|pointer-events/);
  });

  it('II-10 na 360 px: vypínače, šest sloupců i hodnoty („5 · 4“) se vejdou na desku', () => {
    const phone = cascadeSource.slice(cascadeSource.indexOf('@media (max-width: 420px)'));
    const board = rule(phone, '.board.wide');
    const num = (name: string) => Number(new RegExp(`${name}:[^;]*?(\\d+)px`).exec(board)![1]);
    // Stránka má okraje 16 px, deska rámeček 1 px a po stranách odsazení 4 px (telefon do 560 px).
    const inside = 360 - 32 + num('width') - 2 - 8;
    const smallest = Number(/\.grid\.tall \{\s*--cell: clamp\((\d+)px/.exec(cascadeSource)![1]);
    // Nejširší hodnota („7 × 4“ v angličtině) má v prohlížeči i s odsazením do 38 px.
    expect(num('--switch-w') + 6 * smallest + 38).toBeLessThanOrEqual(inside);
    expect(num('--value-min')).toBe(0);
    expect(cascadeSource).toContain("pick ? 'var(--switch-w, 48px)' : '28px'");
    expect(cascadeSource).toContain('class="board stone" class:wide={pick && values}');
  });
});

describe('volná hra po vyřešení: páky zůstanou na desce (Tide.svelte)', () => {
  /** Dohraje komnatu podle ukázky kroku i s kvízem a počká na konec pauzy po vyřešení. */
  function solveByHints(g: TideGame) {
    for (let guard = 0; g.phase !== 'solved' && guard < 400; guard++) {
      if (g.holding) vi.advanceTimersByTime(HOLD_MS);
      else if (g.phase === 'quiz') {
        g.answer(g.question!.correct);
        g.continueQuiz();
      } else {
        g.hintLevel = 3;
        if (g.hintConfirm) g.confirm();
        else if (g.hintOp) g.pull(g.hintOp);
      }
    }
    if (g.holding) vi.advanceTimersByTime(HOLD_MS);
  }

  it('páky jdou dál použít, Potvrdit a kameny Osudu zmizí', () => {
    for (const id of ['II-6', 'II-11', 'II-14']) {
      const level = tideOf(id);
      const { g } = game(level);
      solveByHints(g);
      expect(g.free, id).toBe(true);
      const html = render(Tide, { props: { game: g, pulse: 0 } }).body;
      expect(html, id).toContain('aria-label="Páky"');
      // Ve volné hře nic nečeká na potvrzení ani nehlídá tahy. Páky nejsou vypnuté (krystaly Přílivu jsou jen ukazatel).
      expect(html, id).not.toMatch(/>Potvrdit<\/button>/);
      expect(html, id).not.toContain('Osud dovolí ještě');
      const levers = html.match(/<button[^>]*class="lever[^>]*>/g) ?? [];
      expect(levers.length, id).toBe(level.config.ops.length);
      expect(levers.filter((b) => /\sdisabled/.test(b)), id).toEqual([]);
    }
  });
});
