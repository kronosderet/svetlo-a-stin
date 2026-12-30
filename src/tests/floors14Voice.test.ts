/**
 * Hlas Echa v patrech I až IV (recenze celé hry): představení v I-0 (HD-05), replika po poslední úloze před
 * kvízem (HD-06), Srdce, které v patře IV mlčí (HD-12), jeden úder po IV-7 (HD-22), úvody, které nezačínají
 * jménem komnaty (HD-26), a hlášení cíle Dílny, který platil předem (KS-02).
 */
import { describe, expect, it } from 'vitest';
import { ACTS, getLevel, partsOf } from '../content/levels';
import { ACT_IV } from '../content/act4';
import { mux } from '../content/machines';
import { sentences } from '../content/textRules';
import type { LevelDef, MachineLevel, MixedLevel } from '../content/types';
import { initMachine } from '../core/puzzles/machine';
import { Echo } from '../game/echo.svelte.ts';
import { plainText } from '../game/words/text';
import type { LevelCtx } from '../ui/screens/level/context';
import { onMachine } from '../ui/screens/level/machineEvents';

/** Komnaty patra I až IV. Úvody a závěry patra V a Finále hlídají jejich vlastní testy. */
const ROOMS = ACTS.slice(0, 4).flatMap((a) => a.levels);
const lastPart = (l: LevelDef) => partsOf(l)[partsOf(l).length - 1];

describe('HD-05: kdo je Echo', () => {
  const room = getLevel('I-0')!;
  it('řekne to srozumitelně na vítězné desce, kterou nikdo nemine', () => {
    expect(room.echo.solved).toContain('Jsem Echo, hlas, který tu zůstal.');
    // Vítězná deska glyfy místo slov neumí: závěr musí být čitelný celý.
    for (const line of room.echo.solved) expect(line).not.toContain('{{');
  });
  it('první slova zůstala nečitelná, aby je měla V-7 co přeložit', () => {
    expect(plainText(room.echo.intro[0])).toBe('…(nečitelné)… (nečitelné) ticha…');
    expect(plainText(room.echo.intro[0], (id) => id === 'archiv')).toBe('…ticho… věky ticha…');
    // Pokyn k doteku přijde hned druhý: jméno v něm se přečte, až ho Kodex přeloží.
    expect(plainText(room.echo.intro[1])).toBe('Někdo přišel. (nečitelné) tě slyší. Dotkni se krystalu.');
  });
});

describe('HD-06: po poslední úloze Echo promluví', () => {
  it('každá komnata s kvízem má před kvízem repliku', () => {
    for (const l of ROOMS) {
      const part = lastPart(l);
      if (!part.quiz?.length) continue;
      expect(part.echo.complete, l.id).toBeTruthy();
      expect(part.echo.complete!.length, l.id).toBeLessThanOrEqual(130);
    }
  });
});

describe('HD-12 a HD-22: Srdce v patře IV mlčí', () => {
  it('netluče, zbyl po něm jen tep, a patro není nejhlubší', () => {
    const lines = ACT_IV.levels.flatMap((l) => [...l.echo.intro, ...l.echo.solved, ...partsOf(l).flatMap((p) => [...p.echo.intro, ...p.echo.solved])]);
    for (const t of [ACT_IV.lore ?? '', ...lines]) {
      expect(t).not.toMatch(/Srdce( Observatoře)? tluče|tluče Srdce/);
      expect(t).not.toMatch(/[Nn]ejhlubší/);
    }
    expect(getLevel('IV-0')!.echo.intro.join(' ')).toMatch(/Srdce Observatoře, mlčí/);
    // Do Hlubších síní zve i epilog, a po něm už Srdce tluče: věta musí platit před Finále i po něm.
    for (const id of ['IV-9', 'IV-15']) {
      expect(getLevel(id)!.echo.intro.join(' '), id).toMatch(/Srdce Observatoře kdysi utichlo/);
      expect(getLevel(id)!.echo.intro.join(' '), id).not.toMatch(/mlčí/);
    }
  });
  it('úder zazní právě tam, kde závěr zve k poslechu', () => {
    for (const l of ROOMS) {
      const beat = 'beat' in l.echo && !!(l as MixedLevel).echo.beat;
      expect(beat, l.id).toBe(/jeden úder/.test(l.echo.solved.join(' ')));
    }
    expect((getLevel('IV-7') as MixedLevel).echo.beat).toBe(true);
  });
});

describe('HD-26: úvod začíná obrazem nebo otázkou', () => {
  it('první věta není jen jméno komnaty, části ani brány', () => {
    for (const l of ROOMS) {
      for (const { title, echo } of [l, ...partsOf(l)]) {
        const first = sentences(plainText(echo.intro[0]))[0].replace(/[.?!]$/, '');
        expect(first, l.id).not.toBe(title.replace(/[.?!]$/, ''));
        expect(first, l.id).not.toMatch(/^(Velká brána|Brána) \p{Lu}\p{L}+( \p{L}+)?$/u);
      }
    }
  });
});

describe('KS-02: cíl, který už platil', () => {
  it('Echo řekne obě repliky a čtečka slyší, který cíl je na řadě', () => {
    const goals = ['Rozsviť lampu.', 'Zhasni A.', 'Zhasni lampu.'].map((say) => ({ say, lamps: {} }));
    const level = { kind: 'machine', config: { tasks: [{ mode: 'goals', machine: mux(), goals }] }, echo: { intro: [], solved: [], found: { 1: 'Lampa svítí.' } } } as unknown as MachineLevel;
    const echo = new Echo();
    const heard: string[] = [];
    let read = 0;
    const ctx = { level: () => level, echo, readOn: () => read++, announce: (t: string) => heard.push(t), stepFx: () => {} } as unknown as LevelCtx;
    const state = { ...initMachine(level.config), goal: 2 };
    onMachine(ctx, { type: 'goal', index: 0 }, state);
    onMachine(ctx, { type: 'goal', index: 1, already: true }, state);
    expect(echo.lines).toEqual(['Lampa svítí.', 'I další cíl už platí.']);
    expect(read).toBe(1);
    expect(heard).toEqual(['Cíl splněn. Další cíl: Zhasni A.', 'I další cíl už platí. Další cíl: Zhasni lampu.']);
  });
});
