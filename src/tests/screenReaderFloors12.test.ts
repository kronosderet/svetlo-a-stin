/**
 * Čtečka obrazovky v patrech I a II (docs/PLAN-OPRAV.md, E1 a E2): jedno číslování krystalů
 * (zprava, s váhou jen tam, kde ji hra ukázala), vzory ze stěny slovy, svítící strany glyfů
 * a zadání při přechodu části podle první úlohy.
 * Původně v046ctecka12.test.ts (verze 0.4.6, E1 a E2 v docs/PLAN-OPRAV.md).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ACT_I } from '../content/act1';
import { ACT_II } from '../content/act2';
import { partsOf } from '../content/levels';
import { FORBIDDEN } from '../content/textRules';
import type { AltarLevel, CascadeLevel, InscriptionLevel, PuzzleLevel } from '../content/types';
import { nibbles } from '../core/bits';
import { altarCrystal, altarNextLine, onAltar } from '../ui/screens/level/altarEvents';
import { cascadeCrystal, cascadeWeights } from '../ui/screens/level/cascadeEvents';
import { freshFlags, type LevelCtx } from '../ui/screens/level/context';
import { inscriptionCrystal, onInscription, presentedTask, writeDemandLine } from '../ui/screens/level/inscriptionEvents';
import { maskCrystal } from '../ui/screens/level/maskEvents';
import { AltarGame } from '../game/archetypes/altarGame.svelte.ts';
import { Echo } from '../game/echo.svelte.ts';
import { InscriptionGame } from '../game/archetypes/inscriptionGame.svelte.ts';
import { settings } from '../game/settings.svelte.ts';
import { columnName, crystalName, glyphWords } from '../game/words/text';

const rooms: PuzzleLevel[] = [...ACT_I.levels, ...ACT_II.levels].flatMap(partsOf);
const room = <L extends PuzzleLevel>(id: string, title?: string): L => rooms.find((l) => l.id === id && (!title || l.title === title)) as L;

/** Náhradní rozhraní komnaty: zapisuje jen hlášení čtečce. */
function recorder(level: PuzzleLevel, out: string[]): LevelCtx {
  return {
    level: () => level,
    bits: () => (level.kind === 'cascade' ? level.config.width : (level.config as { bits: number }).bits),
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

/** Oltář, kterým projde hráč: krystaly přepne na každý cíl a hlášení čtečce vrátí. */
function playPatterns(level: AltarLevel): string[] {
  const out: string[] = [];
  const ctx = recorder(level, out);
  const g = new AltarGame(level, (e) => e.kind === 'altar' && onAltar(ctx, e.event, e.state));
  const targets = level.config.goal.kind === 'pattern' ? level.config.goal.targets : [];
  for (const target of targets) {
    for (let i = 0; i < level.config.bits; i++) if (((g.state.mask ^ target) >> i) & 1) g.toggle(i);
    vi.advanceTimersByTime(1500);
  }
  return out;
}

beforeEach(() => {
  vi.useFakeTimers();
  settings.alwaysWeights = false;
  settings.alwaysDigits = false;
});
afterEach(() => {
  vi.useRealTimers();
  settings.alwaysWeights = false;
});

describe('E1: jeden popis krystalu pro čtečku', () => {
  it('se známou váhou jmenuje váhu, bez ní pořadí zprava', () => {
    expect(crystalName(2, 4)).toBe('krystal s váhou 4');
    expect(crystalName(2, null)).toBe('třetí krystal zprava');
    expect(crystalName(0, null, 4)).toBe('první krystal zprava');
    expect(crystalName(7, null, 8)).toBe('osmý krystal zprava');
    // Jediný krystal (Ticho) pořadí nepotřebuje.
    expect(crystalName(0, null, 1)).toBe('krystal');
  });

  it('sloupce Kaskády jmenuje zprava stejnými tvary jako Echo', () => {
    expect(columnName(1, 'nad')).toBe('nad druhým sloupcem zprava');
    expect(columnName(2, 'nad')).toBe('nad třetím sloupcem zprava');
    expect(columnName(0, 'v')).toBe('v prvním sloupci zprava');
    expect(columnName(1, 'v')).toBe('ve druhém sloupci zprava');
    expect(columnName(3, 'v')).toBe('ve čtvrtém sloupci zprava');
    expect(columnName(4, 'v')).toBe('v pátém sloupci zprava');
  });

  it('oltář řekne váhu, jen když už je pod krystalem vidět', () => {
    const weights = room<AltarLevel>('I-4');
    expect(altarCrystal(weights.config, 0, 2)).toBe('Třetí krystal zprava');
    expect(altarCrystal(weights.config, 0b100, 2)).toBe('Krystal s váhou 4');
    // Vzory váhy neukazují ani s nastavením „váhy vždy“, cíle s váhou ano.
    const two = room<AltarLevel>('I-2');
    settings.alwaysWeights = true;
    expect(altarCrystal(two.config, 0, 1)).toBe('Druhý krystal zprava');
    expect(altarCrystal({ ...two.config, goal: { kind: 'value', targets: [3] } }, 0, 1)).toBe('Krystal s váhou 2');
  });

  it('dotek na oltáři hlásí krystal stejně jako jeho popisek, zprava a s odhalenou váhou', () => {
    const level = room<AltarLevel>('I-4');
    const out: string[] = [];
    const ctx = recorder(level, out);
    const g = new AltarGame(level, (e) => e.kind === 'altar' && onAltar(ctx, e.event, e.state));
    g.toggle(2);
    expect(out[0]).toBe('Krystal s váhou 4 rozsvícen. Světlo váží 4.');
    expect(out.join(' ')).not.toMatch(/zleva/);
  });

  it('Nápis: s vahami po čtveřicích u dvojznaku, bez vah pořadím zprava', () => {
    const pair = room<InscriptionLevel>('I-14').config;
    expect(inscriptionCrystal(pair, 6, true)).toBe('krystal s váhou 4 v levé čtveřici');
    expect(inscriptionCrystal(pair, 2, true)).toBe('krystal s váhou 4 v pravé čtveřici');
    expect(inscriptionCrystal(pair, 6, false)).toBe('sedmý krystal zprava');
    const decimal = room<InscriptionLevel>('I-6').config;
    expect(inscriptionCrystal(decimal, 3, true)).toBe('krystal s váhou 8');
  });

  it('zápis v Nápisu hlásí krystal zprava, váhu jen s nastavením „váhy vždy“', () => {
    const level = room<InscriptionLevel>('I-15', 'Oktáva');
    const out: string[] = [];
    const ctx = recorder(level, out);
    const g = new InscriptionGame(level, (e) => e.kind === 'inscription' && onInscription(ctx, e.event, e.state));
    g.toggle(7);
    settings.alwaysWeights = true;
    g.toggle(6);
    expect(out).toEqual(['Osmý krystal zprava rozsvícen.', 'Krystal s váhou 64 rozsvícen.']);
  });

  it('Kaskáda: výsledek s váhou, dokud je pod krystaly vidět, přenosy podle sloupce zprava', () => {
    const twos = room<CascadeLevel>('II-2');
    expect(cascadeWeights(twos, 0)).toBe(true);
    expect(cascadeWeights(twos, 3)).toBe(false);
    const cfg = twos.config;
    expect(cascadeCrystal(cfg, { row: 'result', column: 2 }, false, true)).toBe('Výsledek, krystal s váhou 4');
    expect(cascadeCrystal(cfg, { row: 'result', column: 2 }, false, false)).toBe('Výsledek, třetí krystal zprava');
    expect(cascadeCrystal(cfg, { row: 'carry', column: 1 }, false, true)).toBe('Krystal přenosu nad druhým sloupcem zprava');
    expect(cascadeCrystal(cfg, { row: 'carry', column: 1 }, true, true)).toBe('Krystal výpůjčky ve druhém sloupci zprava');
    expect(cascadeCrystal(cfg, { row: 'far', column: 2 }, false, true)).toBe('Krystal přenosu o dvě místa nad třetím sloupcem zprava');
  });

  it('maska váhy neukazuje: krystaly pořadím zprava', () => {
    expect(maskCrystal(0, 8)).toBe('Maska, první krystal zprava');
    expect(maskCrystal(7, 8)).toBe('Maska, osmý krystal zprava');
  });
});

describe('E2: čtečka v patře I', () => {
  it('u vzorů hlásí, co ukazuje stěna, slovy a bez čísla (H-I-03)', () => {
    const two = room<AltarLevel>('I-2');
    expect(altarNextLine(two.config, 0b10, false, 0b01)).toBe('Přijato. Stěna ukazuje: světlo, stín.');
    for (const id of ['I-1', 'I-2']) {
      const said = playPatterns(room<AltarLevel>(id));
      const accepted = said.filter((t) => t.startsWith('Přijato'));
      expect(accepted.length, id).toBeGreaterThan(1);
      for (const t of accepted) expect(t, id).not.toMatch(/\d|Oltář žádá/);
      expect(accepted.slice(0, -1).every((t) => t.startsWith('Přijato. Stěna ukazuje: ')), id).toBe(true);
    }
    expect(playPatterns(room<AltarLevel>('I-1'))).toContain('Přijato. Stěna ukazuje: stín.');
  });

  it('dotek u vzoru hlásí krystal pořadím zprava, váhy vzory neukazují', () => {
    const said = playPatterns(room<AltarLevel>('I-2'));
    expect(said[0]).toBe('První krystal zprava rozsvícen.');
    expect(said).toContain('Druhý krystal zprava rozsvícen.');
    expect(playPatterns(room<AltarLevel>('I-1'))[0]).toBe('Krystal rozsvícen.');
  });

  it('strany glyfu v pořadí horní 8, pravá 4, dolní 2, levá 1 (D-I-23)', () => {
    expect(glyphWords([0xa])).toBe('svítí horní a dolní strana');
    expect(glyphWords([0x8])).toBe('svítí horní strana');
    expect(glyphWords([0x1])).toBe('svítí levá strana');
    expect(glyphWords([0xe])).toBe('svítí horní, pravá a dolní strana');
    expect(glyphWords([0x7])).toBe('svítí pravá, dolní a levá strana');
    expect(glyphWords([0xf])).toBe('svítí všechny čtyři strany');
    expect(glyphWords([0x0])).toBe('nesvítí žádná strana');
    // Dvojznak na kole: levý glyf, pak pravý.
    expect(glyphWords(nibbles(0xb6, 8))).toBe('vlevo svítí horní, dolní a levá strana, vpravo svítí pravá a dolní strana');
    expect(glyphWords(nibbles(0x50, 8))).toBe('vlevo svítí pravá a levá strana, vpravo nesvítí žádná strana');
  });

  it('další zápis glyfů hlásí i svítící strany, jako je ukazuje kolo', () => {
    expect(writeDemandLine(room<InscriptionLevel>('I-14'), 0xa5)).toBe(
      'Nápis žádá A5 šestnáctkově: vlevo svítí horní a dolní strana, vpravo svítí pravá a levá strana.',
    );
    expect(writeDemandLine(room<InscriptionLevel>('I-13'), 0xc)).toBe('Nápis žádá C šestnáctkově: svítí horní a pravá strana.');
    expect(writeDemandLine(room<InscriptionLevel>('I-6'), 13)).toBe('Nápis žádá 13.');
  });

  it('zadání části podle první úlohy: Oktáva začíná zápisem (H-I-19)', () => {
    const octave = room<InscriptionLevel>('I-15', 'Oktáva');
    expect(octave.config.tasks[0].dir).toBe('write');
    expect(presentedTask(octave)).toBe(octave.presentation.writeTask);
    const glyphs = room<InscriptionLevel>('I-15', 'Glyfy');
    expect(presentedTask(glyphs)).toBe(glyphs.presentation.task);
    expect(presentedTask({ ...glyphs, config: { ...glyphs.config, tasks: [{ dir: 'write', value: 0x5b }] } })).toBe(glyphs.presentation.writeTask);
    // Nápis bez writeTask a ostatní desky: zadání komnaty.
    const altar = room<AltarLevel>('I-15', 'Tichý krok');
    expect(presentedTask(altar)).toBe(altar.presentation.task);
    // Nad deskou po splnění zůstane zadání poslední úlohy (od 0.4.8 má Oktáva čtyři nápisy, poslední čtení).
    expect(octave.config.tasks.at(-1)?.dir).toBe('read');
    expect(presentedTask(octave, 99)).toBe(octave.presentation.task);
    expect(presentedTask(octave, 1)).toBe(octave.presentation.task);
    expect(presentedTask(octave, 2)).toBe(octave.presentation.writeTask);
  });

  it('nová hlášení nemají zakázané obraty', () => {
    const texts = [
      ...playPatterns(room<AltarLevel>('I-1')),
      ...playPatterns(room<AltarLevel>('I-2')),
      glyphWords(nibbles(0xb6, 8)),
      writeDemandLine(room<InscriptionLevel>('I-14'), 0x3c),
      inscriptionCrystal(room<InscriptionLevel>('I-14').config, 5, true),
    ];
    for (const t of texts) expect(t).not.toMatch(FORBIDDEN);
  });
});
