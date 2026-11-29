/**
 * Mechaniky patra III, Zahrada (docs/PLAN-OPRAV.md F3 a F4): v III-14 je deska brány pod závojem až do
 * první Zkoušky, v III-12 platí maska i pro druhý nápis a v III-13 klíč nalezený z písmene E
 * rozšifruje celou druhou zprávu EXIL. Komponenty se vykreslí na serveru (svelte/server), ať jde
 * ověřit i to, co slyší čtečka.
 * Původně v047zahrada.test.ts (verze 0.4.7, F3 a F4 v docs/PLAN-OPRAV.md).
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { render } from 'svelte/server';
import { popcount } from '../core/bits';
import { lampTable, solutions, test as runTest, initGate, type GateConfig } from '../core/puzzles/gate';
import { cipherWords, hintBit, par, solved, type MaskConfig } from '../core/puzzles/mask';
import type { GameEvent } from '../game/archetypes/baseGame.svelte.ts';
import { Echo } from '../game/echo.svelte.ts';
import { GateGame } from '../game/archetypes/gateGame.svelte.ts';
import { MaskGame } from '../game/archetypes/maskGame.svelte.ts';
import Gate from '../ui/gate/Gate.svelte';
import Mask from '../ui/gate/Mask.svelte';
import { freshFlags, type LevelCtx } from '../ui/screens/level/context';
import { onGate } from '../ui/screens/level/gateEvents';
import { maskRows, onMask } from '../ui/screens/level/maskEvents';
import { ACT_III } from '../content/act3';
import { genIII12, genIII13, genIII14, genIII15Mask, lessIsMore, secretSpeech } from '../content/generators3';
import { ACTS, instantiate, partsOf } from '../content/levels';
import { seeded } from '../core/random';
import { RUNE_NAME } from '../content/runes';
import { FORBIDDEN } from '../content/textRules';
import type { GateLevel, LevelDef, MaskLevel, PuzzleLevel } from '../content/types';

const SEEDS = Array.from({ length: 60 }, (_, k) => k + 1);
/** Pauza po splněné úloze (BaseGame.hold) je nejvýš 1,1 s. */
const HOLD_MS = 1500;

const room = (id: string): LevelDef => ACT_III.levels.find((l) => l.id === id)!;
const gateRoom = (id: string): GateLevel => room(id) as GateLevel;
const maskRoom = (id: string): MaskLevel => room(id) as MaskLevel;
/** Ručně vybraná podoba a vylosované podoby komnaty. */
const variants = <L extends PuzzleLevel>(id: string): L[] => [room(id), ...SEEDS.map((s) => instantiate(room(id), seeded(s)))] as L[];

/** Obrazovka komnaty jen s hlášeními pro čtečku (efekty nic nedělají). */
function ctxFor(level: PuzzleLevel, out: string[]): LevelCtx {
  return {
    level: () => level,
    bits: () => 8,
    echo: new Echo(),
    readOn: () => {},
    announce: (text) => out.push(text),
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

/** Hra s hlášeními pro čtečku: každá událost projde obsluhou obrazovky komnaty. */
function withReader<G>(make: (emit: (e: GameEvent) => void) => G, level: PuzzleLevel): { game: G; said: string[]; events: GameEvent[] } {
  const said: string[] = [];
  const events: GameEvent[] = [];
  const ctx = ctxFor(level, said);
  const game = make((e) => {
    events.push(e);
    if (e.kind === 'gate') onGate(ctx, e.event, e.state);
    if (e.kind === 'mask') onMask(ctx, e.event, e.state);
  });
  return { game, said, events };
}

const gateHtml = (game: GateGame) => render(Gate, { props: { game, pulse: 0 } }).body;
const maskHtml = (game: MaskGame) => render(Mask, { props: { game, pulse: 0 } }).body;
const count = (text: string, s: string) => text.split(s).length - 1;
const letters = (codes: number[]) => String.fromCharCode(...codes);

beforeAll(() => {
  vi.useFakeTimers();
});

afterAll(() => {
  vi.useRealTimers();
});

describe('F3: III-14 ukáže desku brány až po první Zkoušce', () => {
  it('příznak veilTarget mají jen úlohy Méně je víc, i losované', () => {
    for (const l of variants<GateLevel>('III-14')) for (const t of l.config.tasks) expect(t.veilTarget).toBe(true);
    expect(lessIsMore(['or']).tasks[0].veilTarget).toBe(true);
    for (const s of SEEDS) for (const t of genIII14(seeded(s)).tasks) expect(t.veilTarget).toBe(true);
    // Jinde deska zůstává vidět: změna je vratná jedním příznakem v shorter().
    for (const act of ACTS)
      for (const l of act.levels)
        for (const p of partsOf(l))
          if (p.kind === 'gate' && p.id !== 'III-14') for (const t of p.config.tasks) expect(t.veilTarget, p.id).toBeUndefined();
  });

  it('jádro: první Zkouška desku odhalí (událost unveiled), další už ne; nová úloha je zase pod závojem', () => {
    const cfg = gateRoom('III-14').config;
    let st = initGate();
    expect(st.tested).toBe(false);
    let r = runTest(cfg, st);
    expect(r.events[0]).toMatchObject({ type: 'wrong', empty: true, unveiled: true });
    expect(r.state.tested).toBe(true);
    st = r.state;
    r = runTest(cfg, st);
    expect(r.events[0]).toMatchObject({ type: 'wrong', unveiled: false });
    // Správná runa: úloha splněná, další začíná bez Zkoušky.
    const sol = solutions(cfg.tasks[0])[0];
    r = runTest(cfg, { ...r.state, runes: sol.runes });
    expect(r.state.step).toBe(1);
    expect(r.state.tested).toBe(false);
    // Bez příznaku se nic neodhaluje (vratnost).
    const plain: GateConfig = { tasks: cfg.tasks.map((t) => ({ ...t, veilTarget: undefined })) };
    expect(runTest(plain, initGate()).events[0]).toMatchObject({ unveiled: false });
  });

  it('panel Brána žádá ukáže otazníky s popiskem pro čtečku, po Zkoušce desku i s „nesedí“', () => {
    const level = gateRoom('III-14');
    const { game: g, said } = withReader((emit) => new GateGame(level, emit), level);
    expect(g.view.veiled).toBe(true);
    let body = gateHtml(g);
    expect(body).toContain('aria-label="Brána žádá: deska je pod závojem, ukáže se po první Zkoušce"');
    expect(count(body, 'aria-label="pod závojem"')).toBe(4);
    expect(body).toContain('Deska se ukáže po první Zkoušce.');
    expect(body).not.toMatch(/aria-label="(svítí|mlčí)/);
    // Nabídka run pro dotyk funguje i pod závojem.
    expect(body).toContain('Runa do kamene');

    // Špatná runa a Zkouška: deska se odhalí a čtečka to uslyší.
    const task = level.config.tasks[0];
    const want = lampTable(task.reference!).map((v) => v ?? 0);
    const right = solutions(task)[0].runes.r;
    const choices = task.circuit.nodes[0].choices!;
    const wrong = choices.find((rune) => rune !== right)!;
    g.placeRune('r', wrong);
    g.test();
    expect(g.view.veiled).toBe(false);
    expect(said.at(-1)).toMatch(/^Brána se nepohnula\. Panel Brána žádá teď ukazuje desku\. Lampa nesvítí správně/);
    body = gateHtml(g);
    expect(body).toContain('aria-label="Brána žádá: kdy má lampa svítit"');
    expect(count(body, 'aria-label="pod závojem"')).toBe(0);
    // Deska brány je deska starého obvodu, nesedící řádky mají „nesedí“.
    const labels = [...body.matchAll(/aria-label="(svítí|mlčí)(, nesedí)?"/g)].map((m) => m[0]);
    expect(labels).toEqual(want.map((v, r) => `aria-label="${v ? 'svítí' : 'mlčí'}${g.state.failed!.includes(r) ? ', nesedí' : ''}"`));
    // Druhá chybná Zkouška už o odhalení nemluví.
    g.placeRune('r', choices.find((rune) => rune !== wrong && rune !== right)!);
    g.test();
    expect(said.at(-1)).not.toContain('teď ukazuje desku');
    for (const t of said) expect(t).not.toMatch(FORBIDDEN);
  });

  it('splněná úloha zůstane během pauzy odhalená, další obvod je zase pod závojem', () => {
    const level = gateRoom('III-14');
    const g = new GateGame(level, () => {});
    g.placeRune('r', solutions(level.config.tasks[0])[0].runes.r);
    g.test();
    expect(g.holding).toBe(true);
    expect(g.view.veiled).toBe(false);
    vi.advanceTimersByTime(HOLD_MS);
    expect(g.step).toBe(1);
    expect(g.view.veiled).toBe(true);
  });

  it('ukázka kroku dovede k runě i pod závojem, se zvýrazněnou runou v nabídce a pak ke Zkoušce', () => {
    const level = gateRoom('III-14');
    const events: GameEvent[] = [];
    const g = new GateGame(level, (e) => events.push(e));
    for (let k = 0; k < 3; k++) g.useHint();
    const h = g.hintTarget;
    if (!h || !('node' in h)) throw new Error('III-14');
    expect(h.rune).toBe(solutions(level.config.tasks[0])[0].runes.r);
    expect(g.stepHint).toMatch(new RegExp(`^Do zvýrazněného kamene patří ${RUNE_NAME[h.rune]}: `));
    let body = gateHtml(g);
    expect(body).toContain(`aria-label="${RUNE_NAME[h.rune]}, ukázka kroku"`);
    expect(g.view.veiled).toBe(true);
    g.placeRune('r', h.rune);
    // Jeden krok na stisk (R2). Na hotovém obvodu další stisk jen řekne, co zbývá, i pod závojem.
    expect(g.hintLevel).toBe(2);
    g.useHint();
    expect(events.at(-1)).toEqual({ kind: 'settled', text: 'Obvod je hotový. Spusť Zkoušku.' });
    expect(g.view.veiled).toBe(true);
    body = gateHtml(g);
    expect(body).toContain(`aria-pressed="true" aria-label="${RUNE_NAME[h.rune]}"`);
    g.test();
    expect(g.holding).toBe(true);
    expect(g.view.veiled).toBe(false);
  });

  it('nápověda 1 mluví o starém obvodu, Echo závoj ohlásí', () => {
    const l = gateRoom('III-14');
    expect(l.hints[0]).toContain('starým obvodem');
    expect(l.hints[0]).toContain('po první Zkoušce');
    expect(l.echo.intro.join(' ')).toContain('po první Zkoušce');
    for (const t of [...l.hints, ...l.echo.intro]) expect(t).not.toMatch(FORBIDDEN);
  });
});

describe('F4: III-12 jedna maska pro dva nápisy', () => {
  it('za první úlohou je druhý nápis se stejnou maskou; obě projdou jen s maskou 0000 1111', () => {
    for (const l of variants<MaskLevel>('III-12')) {
      const [first, second] = l.config.tasks;
      expect(l.config.tasks).toHaveLength(7);
      expect(second).toMatchObject({ op: 'and', ideal: 0x0f, carry: true, target: second.value & 0x0f });
      expect(second.say).toContain('Maska zůstala');
      expect(first.ideal).toBe(0x0f);
      // Úlohu nesplní prázdná maska a obě dohromady splní jen maska ze zadání.
      expect(solved(second, 0)).toBe(false);
      const both = Array.from({ length: 256 }, (_, m) => m).filter((m) => solved(first, m) && solved(second, m));
      expect(both).toEqual([0x0f]);
      // Druhý nápis nepřidá do ideálu nic: maska ze zadání už je hotová.
      expect(par(l.config)).toBe(par({ ...l.config, tasks: l.config.tasks.filter((_, k) => k !== 1) }));
    }
  });

  it('losované pořadí run sedí a velká brána bere úlohy bez masky z minulé úlohy', () => {
    for (const s of SEEDS) {
      const tasks = genIII12(seeded(s)).tasks;
      expect(tasks.map((t) => t.op)).toEqual(['and', 'and', 'and', 'or', 'or', 'xor', 'xor']);
      const gate = genIII15Mask(seeded(s)).tasks;
      expect(gate).toHaveLength(2);
      expect(['and', 'or']).toContain(gate[0].op);
      expect(gate[0].ideal).toBeUndefined();
      expect(gate[1]).toMatchObject({ op: 'xor' });
      expect(gate[1].ideal).toBeUndefined();
      for (const t of gate) expect(t.carry).toBeUndefined();
    }
  });

  it('hra: maska opsaná z prvního nápisu na druhý nestačí, maska 0000 1111 projde sama', () => {
    for (const l of variants<MaskLevel>('III-12')) {
      const { game: g, said, events } = withReader((emit) => new MaskGame(l, emit), l);
      const [first, second] = l.config.tasks;
      // Hráč rozsvítí jen krystaly, kde první nápis v pravé čtveřici svítí.
      const copied = first.value & 0x0f;
      for (let b = 0; b < 8; b++) if ((copied >> b) & 1) g.toggle(b);
      expect(said.some((t) => t.endsWith('Ve stěně je další nápis, maska zůstává.'))).toBe(true);
      vi.runOnlyPendingTimers();
      const steps = () => events.filter((e) => e.kind === 'mask' && e.event.type === 'step').length;
      if (copied === 0x0f) {
        // Maska už je obecná: druhý nápis se vyřeší sám, jakmile se objeví.
        expect(steps()).toBe(2);
        continue;
      }
      expect(g.step).toBe(1);
      expect(g.view.mask).toBe(copied);
      expect(solved(second, g.view.mask)).toBe(false);
      // Ukázka kroku vede k masce ze zadání a důvod sedí se slovesem.
      for (let k = 0; k < 3; k++) g.useHint();
      const bit = g.hintTarget!;
      expect(bit).not.toBeNull();
      expect(g.stepHint).toMatch(/rozsviť\.$/);
      for (let b = 0; b < 8; b++) if (!((copied >> b) & 1) && b < 4) g.toggle(b);
      expect(steps()).toBe(2);
      expect(g.view.mask).toBe(0x0f);
    }
  });

  it('repliky kroku sedí na posunuté úlohy', () => {
    const l = maskRoom('III-12');
    const step = l.echo.step!;
    expect(Object.keys(step).map(Number)).toEqual([1, 2, 4]);
    expect(step[1]).toContain('0000 1111');
    expect(step[2]).toMatch(/^Pouto vybírá/);
    expect(step[4]).toMatch(/^Rozcestí rozsvěcí/);
    const ops = l.config.tasks.map((t) => t.op);
    // Replika páru zazní po jeho druhé úloze: další úloha už má jinou runu.
    expect([ops[2], ops[3]]).toEqual(['and', 'or']);
    expect([ops[4], ops[5]]).toEqual(['or', 'xor']);
    expect(l.echo.complete).toContain('Šest masek, tři runy');
  });

  it('ukázka kroku u krystalu, kde nápis mlčí a maska ze zadání také, radí zhasnout bez rozporu', () => {
    const l = maskRoom('III-12');
    const g = new MaskGame(l, () => {});
    // Krystal v levé čtveřici, kde první nápis mlčí: na výsledek nemá vliv, maska ze zadání tu ale mlčí.
    const dark = [4, 5, 6, 7].find((b) => !((l.config.tasks[0].value >> b) & 1))!;
    g.toggle(dark);
    for (let k = 0; k < 3; k++) g.useHint();
    expect(g.hintTarget).toBe(dark);
    expect(g.stepHint).toBe('Nápis tu mlčí a maska ze zadání tu mlčí také. Zvýrazněný krystal masky zhasni.');
  });
});

describe('F4: III-13 klíč z písmene E rozšifruje celou druhou zprávu EXIL', () => {
  it('zprávy jsou ECHO a EXIL, druhá má jiný klíč a ten vyjde z písmene E', () => {
    const configs: MaskConfig[] = [
      ...variants<MaskLevel>('III-13').map((l) => l.config),
      ...SEEDS.map((s) => genIII13(seeded(s))),
      secretSpeech(0b10110001, 0b01011010),
    ];
    for (const cfg of configs) {
      const words = cipherWords(cfg);
      expect(words.map((w) => letters(w.codes))).toEqual(['ECHO', 'EXIL']);
      const [echo, exil] = words;
      expect(exil.key).not.toBe(echo.key);
      const found = cfg.tasks[exil.tasks[0]];
      expect(found).toMatchObject({ op: 'xor', target: 0x45 });
      expect(found.key).toBeUndefined();
      expect(found.value ^ found.target!).toBe(exil.key);
      // Zbytek druhé zprávy rozšifruje nalezený klíč, který zůstal v masce.
      for (const k of exil.tasks.slice(1)) {
        expect(cfg.tasks[k]).toMatchObject({ op: 'xor', key: exil.key, carry: true });
        expect(solved(cfg.tasks[k], exil.key)).toBe(true);
      }
      expect(exil.tasks).toEqual([5, 6, 7, 8]);
      expect(par(cfg)).toBe(popcount(echo.key) + popcount(exil.key));
    }
    // Masky (bez klíče) žádnou zprávu nemají.
    expect(cipherWords(maskRoom('III-12').config)).toEqual([]);
  });

  it('hra: po nalezení klíče se X, I a L rozšifrují samy, čtečka slyší písmena a řadu Zpráva', () => {
    for (const l of variants<MaskLevel>('III-13')) {
      const { game: g, said, events } = withReader((emit) => new MaskGame(l, emit), l);
      const cfg = l.config;
      const [echo, exil] = cipherWords(cfg);
      const setMask = (m: number) => {
        for (let b = 0; b < 8; b++) if (((g.state.mask ^ m) >> b) & 1) g.toggle(b);
      };
      setMask(echo.key);
      // E, C, H, O se rozšifrují samy, každé písmeno po pauze (jedna pauza na jedno spuštění časovačů).
      for (let k = 0; k < 8 && (g.step < 5 || g.holding); k++) vi.runOnlyPendingTimers();
      expect(g.step).toBe(5);
      expect(g.playing).toBe(true);
      // Druhá zpráva má na desce vlastní řádek, zatím bez písmen.
      let body = maskHtml(g);
      expect(body).toContain('aria-label="Rozšifrováno: ECHO"');
      expect(body).toContain('aria-label="Druhá zpráva: zatím nic"');
      const togglesBefore = events.filter((e) => e.kind === 'mask' && e.event.type === 'toggle').length;
      setMask(exil.key);
      for (let k = 0; k < 6 && g.phase === 'play'; k++) vi.runOnlyPendingTimers();
      expect(g.phase).toBe('quiz');
      // Během pauzy po posledním písmenu zůstanou zprávy vidět celé, kvíz přijde po ní.
      expect(g.holding).toBe(true);
      const toggles = events.filter((e) => e.kind === 'mask' && e.event.type === 'toggle');
      // Doteky jen v úloze s neznámým klíčem, zbytek zprávy bez jediného doteku.
      expect(toggles.length - togglesBefore).toBe(popcount(exil.key));
      for (const e of toggles.slice(togglesBefore)) if (e.kind === 'mask' && e.event.type === 'toggle') expect(e.event.index).toBe(5);
      expect(said.filter((t) => t.startsWith('Maska,')).slice(togglesBefore).every((t) => / Zpráva [01 ]+\.$/u.test(t))).toBe(true);
      expect(said).toContain('Klíč nalezen. Rozšifrované písmeno: E. Klíč zůstává v masce.');
      for (const ch of 'XIL') expect(said).toContain(`Klíč sedí. Rozšifrované písmeno: ${ch}.`);
      body = maskHtml(g);
      expect(body).toContain('aria-label="Rozšifrováno: ECHO"');
      expect(body).toContain('aria-label="Druhá zpráva: EXIL"');
      expect(body).not.toContain('class="quiz');
      vi.runOnlyPendingTimers();
      expect(maskHtml(g)).toContain('class="quiz');
      expect(g.moves).toBe(par(cfg));
    }
  });

  it('druhá zpráva se na desce ukáže, až na ni přijde řada', () => {
    const g = new MaskGame(maskRoom('III-13'), () => {});
    const body = maskHtml(g);
    expect(body).toContain('aria-label="Rozšifrováno: zatím nic"');
    expect(body).not.toContain('Druhá zpráva');
    expect(maskHtml(new MaskGame(maskRoom('III-12'), () => {}))).not.toContain('Rozšifrováno');
  });

  it('řady pro čtečku: všechny úlohy kromě šifrování mají pod maskou Zprávu, Masky Výsledek', () => {
    const cfg = maskRoom('III-13').config;
    expect(cfg.tasks.map((t) => maskRows(cfg, t))).toEqual([
      { top: 'Zpráva', bottom: 'Šifra' },
      ...Array(8).fill({ top: 'Šifra', bottom: 'Zpráva' }),
    ]);
    const masks = maskRoom('III-12').config;
    for (const t of masks.tasks) expect(maskRows(masks, t)).toEqual({ top: 'Nápis', bottom: 'Výsledek' });
  });

  it('texty: zadání a nápověda jmenují druhou zprávu, Echo na konci krátce a tajemně, kvíz sedí', () => {
    const l = maskRoom('III-13');
    expect(l.config.tasks[5].say).toMatch(/^Druhá zpráva má jiný klíč/);
    expect(l.hints[0]).toMatch(/^Klíč je v panelu Klíč\./);
    expect(l.hints[0]).toContain('Klíč druhé zprávy');
    const complete = l.echo.complete!;
    expect(complete).toContain('EXIL');
    expect(complete).toContain('Lumenité zmizeli');
    expect(complete.length).toBeLessThanOrEqual(120);
    // Nic dalšího neprozradí: slovo rozvede až patro V.
    expect(complete).not.toMatch(/vyhn|vyhoš|Archiv|Hlas|patr/i);
    expect(l.echo.step?.[5]).toBeDefined();
    expect(l.echo.step?.[l.config.tasks.length - 1]).toBeUndefined();
    const quiz = l.quiz![0];
    if (typeof quiz === 'function') throw new Error('III-13');
    expect((quiz.why ?? []).join(' ')).not.toContain('poslední úloze');
    for (const t of [complete, ...Object.values(l.echo.step ?? {}), ...l.hints, ...l.config.tasks.map((t) => t.say ?? '')]) expect(t).not.toMatch(FORBIDDEN);
  });

  it('ukázka kroku v úloze s neznámým klíčem dovede k nalezenému klíči', () => {
    const l = maskRoom('III-13');
    const cfg = l.config;
    const task = cfg.tasks[5];
    let st = { step: 5, mask: 0, moves: 0, complete: false };
    for (let guard = 0; guard < 9 && !solved(task, st.mask); guard++) st = { ...st, mask: st.mask ^ (1 << hintBit(cfg, st)!) };
    expect(st.mask).toBe(task.value ^ task.target!);
  });
});
