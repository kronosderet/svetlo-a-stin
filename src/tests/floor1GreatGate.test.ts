/**
 * Velká brána Předsíně I-15 (H-I-15, „Větší zkoušky a druh čísla“): čtyři zkoušky místo
 * tří. Tichý krok na čtyřech krystalech od kombinace, která už svítí (oltář, Zpět, slepé uličky
 * a repliky od nenulového začátku), nový Druh čísla na oktávě (skupiny z generátoru, ukázka kroku,
 * ideál, čtečka), Oktáva a Glyfy se čtyřmi úlohami a nové texty. Hru jen podle ukázky kroku pro
 * všechny čtyři části hlídá společný test stepHintPlaythrough.test.ts.
 * Původně v048brana.test.ts (verze 0.4.8, F5 v docs/PLAN-OPRAV.md).
 */
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { flipBit, gray, hamming, isBitSet, popcount } from '../core/bits';
import {
  backSteps,
  canStepBack,
  hintBit,
  initAltar,
  par,
  stepBack,
  strictDeadEnd,
  strictStuck,
  toggle,
  type AltarClass,
  type AltarConfig,
  type AltarEvent,
  type AltarState,
} from '../core/puzzles/altar';
import { AltarGame } from '../game/archetypes/altarGame.svelte.ts';
import { allStep, boardLabel, foundLine, refuseLine } from '../game/words/altarWords';
import { Echo } from '../game/echo.svelte.ts';
import Altar from '../ui/altar/Altar.svelte';
import { onAltar } from '../ui/screens/level/altarEvents';
import { freshFlags, type LevelCtx } from '../ui/screens/level/context';
import { presentedTask } from '../ui/screens/level/inscriptionEvents';
import levelSource from '../ui/screens/Level.svelte?raw';
import { ACT_I } from '../content/act1';
import { genI15Glyphs, genI15Gray, genI15Kind, genI15Octave, I15_KINDS } from '../content/generators1';
import { KODEX } from '../content/kodex';
import { instantiate, partsOf } from '../content/levels';
import { int, seeded } from '../core/random';
import { FORBIDDEN } from '../content/textRules';
import type { AltarLevel, InscriptionLevel, MixedLevel, PuzzleLevel } from '../content/types';

const SEEDS = 200;
const gate = ACT_I.levels.find((l) => l.id === 'I-15') as MixedLevel;
const part = <L extends PuzzleLevel>(title: string): L => gate.parts.find((p) => p.title === title) as L;
const gray4 = part<AltarLevel>('Tichý krok');
const kinds = part<AltarLevel>('Druh čísla');
const octave = part<InscriptionLevel>('Oktáva');
const glyphs = part<InscriptionLevel>('Glyfy');
const room = (id: string) => ACT_I.levels.find((l) => l.id === id) as PuzzleLevel;

const play = (cfg: AltarConfig, bits: number[], from: AltarState = initAltar(cfg)): AltarState =>
  bits.reduce((st, b) => toggle(cfg, st, b).state, from);

/** Odehraje oltář jen podle ukázky kroku; vrátí stavy a události po každém doteku. */
function followHints(cfg: AltarConfig, from: AltarState = initAltar(cfg)): { states: AltarState[]; events: AltarEvent[][] } {
  const states: AltarState[] = [];
  const events: AltarEvent[][] = [];
  let st = from;
  for (let n = 0; n < 300 && !st.complete; n++) {
    const r = toggle(cfg, st, hintBit(cfg, st)!);
    st = r.state;
    states.push(st);
    events.push(r.events);
  }
  return { states, events };
}

/** Skupiny čísel oltáře (u jiného cíle prázdné). */
const groupsOf = (cfg: AltarConfig): AltarClass[] => (cfg.goal.kind === 'class' ? cfg.goal.targets : []);

/** Druh čísla: pevná podoba a vylosované, každá podoba jednou. */
const KIND_CONFIGS: AltarConfig[] = (() => {
  const seen = new Map<string, AltarConfig>([[JSON.stringify(I15_KINDS), I15_KINDS]]);
  for (let seed = 1; seed <= SEEDS; seed++) {
    const cfg = genI15Kind(seeded(seed));
    seen.set(JSON.stringify(cfg), cfg);
  }
  return [...seen.values()];
})();

/** Krystal i má ve všech číslech skupiny stejný stav: skupina ho pevně určuje. */
const fixedBit = (g: AltarClass, i: number): boolean => g.values.every((v) => isBitSet(v, i) === isBitSet(g.values[0], i));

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
  const game = new AltarGame(level, (e) => {
    if (e.kind === 'altar') onAltar(ctx, e.event, e.state);
  });
  return { game, said, heard };
}

describe('Velká brána Předsíně: čtyři zkoušky (H-I-15)', () => {
  it('části jdou v pořadí tichý krok, druh čísla, oktáva, glyfy a zadání je čísluje', () => {
    expect(gate.kind).toBe('mixed');
    expect(gate.parts.map((p) => p.title)).toEqual(['Tichý krok', 'Druh čísla', 'Oktáva', 'Glyfy']);
    expect(gate.echo.intro[1]).toBe('Čtyři zkoušky: tichý krok, druh čísla, oktáva a glyfy.');
    ['První', 'Druhá', 'Třetí', 'Čtvrtá'].forEach((ordinal, k) => {
      const p = gate.parts[k];
      const lead = `${ordinal} zkouška: `;
      expect(p.presentation.task.startsWith(lead), p.title).toBe(true);
      if (p.presentation.writeTask) expect(p.presentation.writeTask.startsWith(lead), p.title).toBe(true);
      expect(p.echo.intro[0].startsWith(lead), p.title).toBe(true);
    });
  });

  it('závěr každé části ohlásí další zkoušku, závěr brány zmíní nové dovednosti', () => {
    expect(gray4.echo.solved.at(-1)).toMatch(/Teď druh čísla\.$/);
    expect(kinds.echo.solved.at(-1)).toMatch(/Teď oktáva\.$/);
    expect(octave.echo.solved.at(-1)).toMatch(/Teď glyfy\.$/);
    // Za poslední částí mluví brána.
    expect(glyphs.echo.solved).toEqual([]);
    const solved = gate.echo.solved.join(' ');
    expect(solved).toContain('z kterékoli kombinace');
    expect(solved).toContain('poznat druh čísla podle krystalů');
  });

  it('zkoušky jsou větší než dřív: tichý krok na čtyřech krystalech jako I-11, druh čísla na oktávě, po čtyřech úlohách', () => {
    expect(gray4.config.bits).toBe((room('I-11') as AltarLevel).config.bits);
    expect(kinds.config.bits).toBe((room('I-10') as AltarLevel).config.bits);
    expect(kinds.presentation.showSum).toBe(false);
    expect(kinds.config.reveal).toBe('never');
    expect(groupsOf(kinds.config)).toHaveLength(4);
    expect(octave.config.tasks).toHaveLength(4);
    expect(glyphs.config.tasks).toHaveLength(4);
    // Vylosované podoby celé brány drží stejné velikosti.
    for (let seed = 1; seed <= 40; seed++) {
      const parts = partsOf(instantiate(gate, seeded(seed)));
      expect(parts.map((p) => (p.kind === 'altar' ? (p.config.goal.kind === 'class' ? p.config.goal.targets.length : p.config.bits) : p.kind === 'inscription' ? p.config.tasks.length : 0))).toEqual([4, 4, 4, 4]);
    }
  });

  it('přehled zkoušek nahoře se na úzkém displeji zalomí, ať se vejdou čtyři', () => {
    const css = levelSource.slice(levelSource.indexOf('  .trials {'));
    expect(css.slice(0, css.indexOf('}'))).toContain('flex-wrap: wrap');
  });

  it('Kodex Hlubších síní I a Tichého kroku dál sedí s bránou', () => {
    const deep = KODEX.find((e) => e.id === 'predsin-hloub')!;
    expect(deep.ancient).toMatch(/lichost/);
    expect(deep.ancient).toMatch(/tichým krokem/);
    expect(deep.modern).toMatch(/2ⁿ − 1/);
    expect(KODEX.find((e) => e.id === 'gray')!.ancient).toMatch(/žádná kombinace dvakrát/);
  });
});

describe('Tichý krok od kombinace, která už svítí', () => {
  it('pevná podoba začíná 0110, generátor losuje 1 až 15 a nikdy tmu', () => {
    expect(gray4.config).toMatchObject({ bits: 4, goal: { kind: 'all' }, strict: true, initial: 0b0110 });
    expect(gray4.generate).toBe(genI15Gray);
    const starts = new Set<number>();
    for (let seed = 1; seed <= SEEDS; seed++) {
      const cfg = genI15Gray(seeded(seed));
      expect(cfg).toMatchObject({ bits: 4, goal: { kind: 'all' }, reveal: 'never', strict: true });
      expect(cfg.initial).toBeGreaterThanOrEqual(1);
      expect(cfg.initial).toBeLessThanOrEqual(15);
      starts.add(cfg.initial!);
    }
    expect(starts.size).toBe(15);
  });

  it('z každé výchozí kombinace: deska ji zná, Zpět z ní nevede, ukázka jde převráceným Grayovým kódem', () => {
    for (let start = 1; start < 16; start++) {
      const cfg: AltarConfig = { ...gray4.config, initial: start };
      const st0 = initAltar(cfg);
      expect(st0.mask, `${start}`).toBe(start);
      expect(st0.found, `${start}`).toEqual([start]);
      expect(canStepBack(cfg, st0)).toBe(false);
      expect(stepBack(cfg, st0).events).toEqual([]);
      const { states } = followHints(cfg);
      expect(states.map((s) => s.mask), `${start}`).toEqual(Array.from({ length: 15 }, (_, k) => gray(k + 1) ^ start));
      expect(states.at(-1)!.complete).toBe(true);
      expect(states.at(-1)!.moves).toBe(par(cfg));
      expect(par(cfg)).toBe(15);
      // První polovina nechá levý krystal, jak byl na začátku (nápověda 1), druhá ho má přepnutý.
      const left = start & 0b1000;
      expect(states.slice(0, 7).every((s) => (s.mask & 0b1000) === left), `${start}`).toBe(true);
      expect(states.slice(7).every((s) => (s.mask & 0b1000) !== left), `${start}`).toBe(true);
    }
  });

  it('„Teď přijde zrcadlo.“ jen po polovině, která nechala levý krystal, jak byl (i rozsvícený)', () => {
    for (let start = 1; start < 16; start++) {
      const cfg: AltarConfig = { ...gray4.config, initial: start };
      const half = followHints(cfg).states[6];
      expect(half.found).toHaveLength(8);
      expect(foundLine(cfg, half.found), `${start}`).toBe('Teď přijde zrcadlo.');
      expect(foundLine(cfg, half.found, 'Polovina cesty.')).toBe('Polovina cesty. Teď přijde zrcadlo.');
      // Cesta, která levý krystal přepnula hned: zrcadlo nepřijde.
      const other = play(cfg, [3, 2, 3, 1, 3, 2, 3]);
      expect(other.found).toHaveLength(8);
      expect(foundLine(cfg, other.found), `${start}`).toBeNull();
      // Mimo polovinu nic.
      expect(foundLine(cfg, play(cfg, [0, 1]).found)).toBeNull();
    }
    expect(gray4.echo.found).toBeUndefined();
  });

  it('odmítnutý tah a Zpět od nenulového začátku: zpátky na výchozí kombinaci vede jen Zpět', () => {
    for (let start = 1; start < 16; start++) {
      const cfg: AltarConfig = { ...gray4.config, initial: start };
      const one = play(cfg, [2]);
      const r = toggle(cfg, one, 2);
      expect(r.events).toEqual([
        { type: 'refuse', bit: 2, pattern: start },
        { type: 'slip', mask: start },
      ]);
      expect(r.state).toEqual({ ...one, moves: 2 });
      expect(refuseLine(cfg, r.state, gray4.echo.repeat, start)).toBe('Odsud cesta právě přišla. Krok zpět vrátí tlačítko Zpět.');
      expect(refuseLine(cfg, play(cfg, [0, 1]), gray4.echo.repeat, start)).toBe(gray4.echo.repeat);
      const back = stepBack(cfg, one);
      expect(back.state.mask).toBe(start);
      expect(back.state.found).toEqual([start]);
      expect(back.events).toEqual([{ type: 'back', bit: 2, on: isBitSet(start, 2), pattern: flipBit(start, 2) }]);
      expect(canStepBack(cfg, back.state)).toBe(false);
    }
  });

  it('slepé uličky od nenulového začátku: ukázka pošle ke Zpět o tolik kroků, kolik je potřeba, a pak dovede do konce', () => {
    let deadEnds = 0;
    let longer = 0;
    for (let start = 1; start < 16; start++) {
      const cfg: AltarConfig = { ...gray4.config, initial: start };
      for (let seed = 1; seed <= 12; seed++) {
        const rng = seeded(seed * 31 + start);
        let st = initAltar(cfg);
        for (;;) {
          const free = Array.from({ length: 4 }, (_, i) => i).filter((i) => !st.found.includes(flipBit(st.mask, i)));
          if (st.complete || !free.length) break;
          st = toggle(cfg, st, free[int(rng, 0, free.length - 1)]).state;
        }
        if (st.complete) continue;
        deadEnds++;
        expect(strictStuck(cfg, st)).toBe(true);
        expect(strictDeadEnd(cfg, st)).toBe(true);
        expect(hintBit(cfg, st)).toBeNull();
        const back = backSteps(cfg, st);
        expect(back).toBeGreaterThan(0);
        if (back > 1) longer++;
        expect(allStep(cfg, st, null)).toBe(`Odtud už cesta bez opakování nevede. Vrať se ${back === 1 ? 'o krok' : `o ${back} ${back < 5 ? 'kroky' : 'kroků'}`} tlačítkem Zpět.`);
        expect(refuseLine(cfg, st, gray4.echo.repeat)).toBe('Deska už zná všechny kombinace, kam odtud vede jeden dotek. Vrať se o krok tlačítkem Zpět.');
        let s = st;
        for (let k = 0; k < back; k++) s = stepBack(cfg, s).state;
        expect(s.found[0]).toBe(start);
        for (let guard = 0; !s.complete && guard < 20; guard++) s = toggle(cfg, s, hintBit(cfg, s)!).state;
        expect(s.complete).toBe(true);
      }
    }
    expect(deadEnds).toBeGreaterThan(20);
    expect(longer).toBeGreaterThan(0);
  });

  it('hra od 0110: ukázka dává krok na stisk, deska a čtečka znají výchozí kombinaci', () => {
    const fresh = new AltarGame(gray4, () => {});
    let html = render(Altar, { props: { game: fresh, pulse: 0 } }).body;
    expect(html).toContain('aria-label="Deska kombinací: nalezeno 1 z 16"');
    expect(html).toContain('aria-label="Kombinace 0110"');
    expect(html.split('Nenalezeno').length - 1).toBe(15);
    expect(boardLabel(gray4.presentation, 1, 16, false)).toBe('Deska kombinací: nalezeno 1 z 16');
    const { game, heard } = recorded(gray4);
    while (game.phase === 'play') {
      while (game.hintLevel < 3) game.useHint();
      expect(game.stepHint).toBe('Zvýrazněný krystal vede na kombinaci, kterou deska ještě nezná, a odtud jde cesta dál bez opakování.');
      game.toggle(game.hintTarget!);
    }
    expect(game.stepHints).toBe(15);
    expect(game.hintsUsed).toBe(17);
    expect(heard.filter((t) => t.startsWith('Nová kombinace.'))[0]).toBe('Nová kombinace. Nalezeno 2 z 16.');
    html = render(Altar, { props: { game, pulse: 0 } }).body;
    expect(html).toContain('aria-label="Deska kombinací: nalezeno 16 z 16"');
  });
});

describe('Druh čísla na oktávě', () => {
  it('pevná podoba: liché velké, dělitelné čtyřmi od 64, liché malé a největší dělitelné osmi', () => {
    expect(kinds.config).toBe(I15_KINDS);
    expect(kinds.generate).toBe(genI15Kind);
    const groups = groupsOf(I15_KINDS);
    expect(groups.map((g) => g.say)).toEqual([
      'Liché číslo větší než 127',
      'Číslo dělitelné čtyřmi, od 64 do 127',
      'Liché číslo menší než 32',
      'Největší číslo dělitelné osmi',
    ]);
    expect(groups[3].values).toEqual([248]);
    expect(groups[1].values).toEqual(Array.from({ length: 16 }, (_, k) => 64 + 4 * k));
  });

  it('každá podoba: tma do první skupiny nepatří, lichost se střídá a sousední skupiny nemají společné číslo', () => {
    expect(KIND_CONFIGS.length).toBeGreaterThan(20);
    for (const cfg of KIND_CONFIGS) {
      const groups = groupsOf(cfg);
      expect(cfg).toMatchObject({ bits: 8, reveal: 'never' });
      expect(groups).toHaveLength(4);
      expect(groups[0].values).not.toContain(0);
      // Ze tmy aspoň dva doteky: první skupina chce i levé krystaly.
      expect(Math.min(...groups[0].values.map((v) => popcount(v)))).toBeGreaterThanOrEqual(2);
      groups.forEach((g, k) => {
        expect(g.values.length).toBeGreaterThan(0);
        g.values.forEach((v) => expect(v >= 0 && v < 256).toBe(true));
        expect(g.values.every((v) => v % 2 === (k % 2 === 0 ? 1 : 0)), g.say).toBe(true);
        expect(g.hint, g.say).toBeTruthy();
        if (k > 0) {
          expect(g.values.some((v) => groups[k - 1].values.includes(v)), `${groups[k - 1].say} → ${g.say}`).toBe(false);
          expect(g.say).not.toBe(groups[k - 1].say);
        }
      });
      // Nakonec největší číslo s vlastností: jediné (Nejvyšší světlo).
      expect(groups[3].values).toHaveLength(1);
      expect(groups[3].say).toMatch(/^Největší /);
      expect(groups[0].say).not.toBe(groups[2].say);
    }
  });

  it('skupina pevně určí jen některé krystaly a vysvětlení o nich mluví', () => {
    const all = new Map(KIND_CONFIGS.flatMap((cfg) => groupsOf(cfg)).map((g) => [g.say, g]));
    expect(all.size).toBeGreaterThanOrEqual(10);
    for (const g of all.values()) {
      // Čísla skupiny jsou přesně ta, která mají pevné krystaly jako první z nich (jen tak ukázka sedí s vysvětlením).
      const fixed = Array.from({ length: 8 }, (_, i) => i).filter((i) => fixedBit(g, i));
      const free = 8 - fixed.length;
      expect(g.values.length, g.say).toBe(2 ** free);
      const hint = g.hint!;
      if (fixed.includes(0)) expect(hint, g.say).toMatch(/pravý krystal|pravé krystaly/);
      if (fixed.includes(7)) expect(hint, g.say).toMatch(/levý krystal|levé krystaly|krystalů vlevo/);
      expect(`${g.say} ${hint}`).not.toMatch(FORBIDDEN);
      expect(`${g.say} ${hint}`).not.toMatch(/[Pp]arit/);
    }
  });

  it('ukázka kroku zvýrazní krystal, který skupina pevně určuje, a vede blíž k ní (z každé kombinace)', () => {
    for (const cfg of KIND_CONFIGS.slice(0, 40)) {
      groupsOf(cfg).forEach((g, step) => {
        const near = (m: number) => Math.min(...g.values.map((v) => hamming(v, m)));
        for (let m = 0; m < 256; m++) {
          if (g.values.includes(m)) continue;
          const bit = hintBit(cfg, { ...initAltar(cfg), mask: m, step })!;
          expect(fixedBit(g, bit), `${g.say}, ${m}: krystal ${bit}`).toBe(true);
          expect(near(flipBit(m, bit)), `${g.say}, ${m}`).toBe(near(m) - 1);
        }
      });
    }
  });

  it('ideál podle ukázky: každý dotek splní nejvýš jednu skupinu a přijatá čísla patří do skupin', () => {
    for (const cfg of KIND_CONFIGS) {
      const groups = groupsOf(cfg);
      const { states, events } = followHints(cfg);
      const last = states.at(-1)!;
      expect(last.complete).toBe(true);
      expect(last.moves).toBe(par(cfg));
      expect(par(cfg)).toBeGreaterThanOrEqual(8);
      expect(par(cfg)).toBeLessThanOrEqual(20);
      for (const ev of events) expect(ev.filter((e) => e.type === 'step').length).toBeLessThanOrEqual(1);
      last.found.forEach((v, k) => expect(groups[k].values).toContain(v));
    }
  });

  it('hra: ukázka kroku s vysvětlením skupiny, čtečka slyší první žádost při přechodu a další po přijetí', () => {
    expect(presentedTask(kinds)).toBe(
      'Druhá zkouška: oltář žádá druh čísla na celé oktávě. Rozsviť kterékoli číslo, které se hodí. Oltář žádá liché číslo větší než 127.',
    );
    expect(presentedTask(gray4)).toBe(gray4.presentation.task);
    const html = render(Altar, { props: { game: new AltarGame(kinds, () => {}), pulse: 0 } }).body;
    expect(html).toContain('Oltář žádá');
    expect(html).toContain('Liché číslo větší než 127');
    expect(html).not.toContain('Tvé světlo váží');
    const { game, heard } = recorded(kinds);
    const texts: string[] = [];
    while (game.phase === 'play') {
      while (game.hintLevel < 3) game.useHint();
      const text = game.stepHint!;
      texts.push(text);
      expect(text).toMatch(/Zvýrazněný krystal (rozsviť|zhasni)\.$/);
      game.toggle(game.hintTarget!);
    }
    expect(game.phase).toBe('solved');
    expect(game.result?.seals.solved).toBe(true);
    expect(texts[0]).toBe(`${groupsOf(I15_KINDS)[0].hint} Zvýrazněný krystal rozsviť.`);
    expect(heard).toContain('Přijato: 129. Oltář žádá číslo dělitelné čtyřmi, od 64 do 127.');
    expect(heard).toContain('Přijato: 248.');
    for (const t of [...texts, ...heard]) expect(t).not.toMatch(FORBIDDEN);
  });
});

describe('Oktáva a Glyfy: čtyři úlohy', () => {
  const dirs = (cfg: { tasks: { dir: string }[] }) => cfg.tasks.map((t) => t.dir);
  const lettered = (v: number) => v >> 4 >= 10 || (v & 15) >= 10;

  it('pevné podoby: Oktáva začíná zápisem (H-I-19), Glyfy čtením, směry se střídají', () => {
    expect(dirs(octave.config)).toEqual(['write', 'read', 'write', 'read']);
    expect(dirs(glyphs.config)).toEqual(['read', 'write', 'read', 'write']);
    expect(presentedTask(octave)).toBe(octave.presentation.writeTask);
    expect(presentedTask(glyphs)).toBe(glyphs.presentation.task);
    expect(glyphs.config.tasks.filter((t) => lettered(t.value)).length).toBeGreaterThanOrEqual(3);
  });

  it('generátory: čtyři různé nápisy s aspoň třemi světly, u glyfů aspoň tři dvojznaky s písmenem', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const oct = genI15Octave(seeded(seed));
      const gl = genI15Glyphs(seeded(seed));
      expect(dirs(oct)).toEqual(['write', 'read', 'write', 'read']);
      expect(dirs(gl)).toEqual(['read', 'write', 'read', 'write']);
      expect(gl.radix).toBe(16);
      for (const cfg of [oct, gl]) {
        expect(cfg.bits).toBe(8);
        expect(new Set(cfg.tasks.map((t) => t.value)).size).toBe(4);
        cfg.tasks.forEach((t) => expect(popcount(t.value)).toBeGreaterThanOrEqual(3));
      }
      oct.tasks.forEach((t) => expect(t.value >= 60 && t.value <= 250).toBe(true));
      expect(gl.tasks.filter((t) => lettered(t.value)).length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('Nové texty brány', () => {
  it('bez zakázaných obratů, bez rodu k hráči a nápovědy Tichého kroku míří na výchozí kombinaci', () => {
    const texts = [
      ...gate.echo.intro,
      ...gate.echo.solved,
      ...gate.parts.flatMap((p) => [p.presentation.task, p.presentation.writeTask ?? '', ...p.hints, ...p.echo.intro, ...p.echo.solved, p.echo.repeat ?? '']),
    ].filter(Boolean);
    for (const t of texts) expect(t, t).not.toMatch(FORBIDDEN);
    expect(gray4.presentation.task).toBe(
      'První zkouška: projdi všech šestnáct kombinací od té, která už svítí, tak, aby se žádná neopakovala. Tlačítko Zpět vrátí poslední krok.',
    );
    expect(gray4.hints[0]).toMatch(/levý krystal zůstane, jak je teď\.$/);
    expect(gray4.hints[1]).toMatch(/^Zrcadlo: .*přepni levý krystal a projdi těch osm pozpátku\.$/);
    // Nápovědy Tichého kroku nemluví o stínu vlevo: v bráně může levý krystal od začátku svítit.
    expect(gray4.hints.join(' ')).not.toMatch(/stínem vlevo|rozsviť levý/);
    expect(kinds.hints[1]).toMatch(/o jedna méně než jeho váha/);
  });
});
