import { maxValue, nibbles, toHex } from '../../../core/bits';
import { dialWheels, readSlip, type InscriptionConfig, type InscriptionEvent, type InscriptionState } from '../../../core/puzzles/inscription';
import { aidOn, type InscriptionLevel, type PuzzleLevel } from '../../../content/types';
import { demandLabel, readSlipLine, writeSlipLine } from '../../../game/inscriptionWords';
import { settings } from '../../../game/settings.svelte.ts';
import { crystalName, glyphWords, upFirst } from '../../../game/text';
import * as sound from '../../../audio/sound';
import { sayComplete, type LevelCtx } from './context';

/** Repliky po dalších chybných čteních (první říká level.echo.wrong). */
const WRONG_AGAIN = ['Ještě ne. Který krystal nesedí?', 'Porovnej obě kombinace krystal po krystalu.'];

/** Hodnota tak, jak ji ukazují kotouče: číslo, nebo u Řeči glyfů šestnáctkově. */
export function dialText(ctx: LevelCtx, v: number): string {
  const level = ctx.level();
  return level.kind === 'inscription' && level.config.radix === 16 ? `${toHex(v, Math.ceil(ctx.bits() / 4))} šestnáctkově` : String(v);
}

/**
 * Zadání nad deskou. Nápis má pro zápis vlastní writeTask, takže zadání řídí směr úlohy
 * (Inscription.svelte, hlášení při přechodu části: Oktáva v I-15 začíná zápisem, H-I-19).
 */
export function presentedTask(level: PuzzleLevel, step = 0): string {
  if (level.kind !== 'inscription') return level.presentation.task;
  const tasks = level.config.tasks;
  const task = tasks[Math.min(step, tasks.length - 1)];
  return task?.dir === 'write' ? (level.presentation.writeTask ?? level.presentation.task) : level.presentation.task;
}

/** Váhy pod krystaly Nápisu: natrvalo v nastavení, nebo jako mizící opora prvních úloh (Čtení nápisů). */
export function inscriptionWeights(level: InscriptionLevel, step: number): boolean {
  return settings.alwaysWeights || aidOn(level.presentation, 'weights', step);
}

/** Váha pod krystalem Nápisu: glyfy se čtou po čtveřicích 8, 4, 2, 1, čísla 1, 2, 4… */
export const inscriptionWeightOf = (cfg: InscriptionConfig, i: number): number => (cfg.radix === 16 ? 2 ** (i % 4) : 2 ** i);

/**
 * Krystal Nápisu pro čtečku: s váhou, když je pod krystalem vidět. Dvojznak má váhy 8, 4, 2, 1
 * v každé čtveřici, proto řekne i čtveřici („krystal s váhou 4 v levé čtveřici“).
 */
export function inscriptionCrystal(cfg: InscriptionConfig, i: number, known: boolean): string {
  if (!known) return crystalName(i, null, cfg.bits);
  const name = crystalName(i, inscriptionWeightOf(cfg, i));
  return cfg.radix === 16 && cfg.bits === 8 ? `${name} ${i >= 4 ? 'v levé' : 'v pravé'} čtveřici` : name;
}

/** Co žádá další úloha zápisu; u glyfů i svítící strany, které vidící hráč vidí na kole (D-I-23). */
export function writeDemandLine(level: InscriptionLevel, value: number): string {
  const cfg = level.config;
  if (cfg.radix !== 16) return `${demandLabel(level.id)} ${value}.`;
  return `${demandLabel(level.id)} ${toHex(value, Math.ceil(cfg.bits / 4))} šestnáctkově: ${glyphWords(nibbles(value, cfg.bits))}.`;
}

/** Nápis: čtení na kotoučích a zápis krystaly. */
export function onInscription(ctx: LevelCtx, ev: InscriptionEvent, state: InscriptionState): void {
  const level = ctx.level();
  if (level.kind !== 'inscription') return;
  const cfg = level.config;
  const bits = ctx.bits();
  switch (ev.type) {
    case 'toggle':
      sound.playBit(ev.bit, ev.on);
      ctx.announce(`${upFirst(inscriptionCrystal(cfg, ev.bit, inscriptionWeights(level, state.step)))} ${ev.on ? 'rozsvícen' : 'zhasnut'}.`);
      break;
    case 'wrong': {
      ctx.failFx('.dial', '.wall');
      const n = ++ctx.said.wrongCount;
      const slip = readSlip(cfg, ev.guess, ev.target);
      if (ev.guess > maxValue(bits)) ctx.echo.say([`Tolik se do ${bits} krystalů nevejde. Nejvíc je ${maxValue(bits)}.`]);
      else if (slip) ctx.echo.say([readSlipLine(cfg, slip, ev.guess, ev.target)]);
      else if (n === 1 && level.echo.wrong) ctx.echo.say([level.echo.wrong]);
      else ctx.echo.say([WRONG_AGAIN[n % WRONG_AGAIN.length]]);
      const one = dialWheels(cfg.bits, cfg.radix ?? 10) === 1;
      ctx.announce(`${one ? 'Kotouč ukazuje' : 'Kotouče ukazují'} ${dialText(ctx, ev.guess)}. Nápis váží jinak.`);
      break;
    }
    case 'slip': {
      // Zápis: zbytečné doteky jen rozzáří Nápovědu (počítá je obrazovka komnaty), typickou
      // chybu, na které se hráč zastavil, Echo pojmenuje.
      if (!ev.slip) break;
      const line = writeSlipLine(cfg, ev.slip, ev.mask, ev.target);
      sound.playSoft();
      ctx.echo.say([line]);
      ctx.announce(line);
      break;
    }
    case 'step': {
      sound.playChord(ev.task.value, bits, 0.1);
      sound.playGrind(ev.task.dir === 'read' ? 0.6 : 0.9);
      ctx.pulse();
      ctx.stepFx('.wall');
      const line = level.echo.step?.[ev.index];
      if (line) ctx.echo.say([line]);
      const upcoming = cfg.tasks[state.step];
      if (!upcoming) ctx.announce('Správně.');
      else if (upcoming.dir === 'read') ctx.announce(`Správně. Další nápis: ${ctx.words(upcoming.value)}.`);
      else ctx.announce(`Správně. ${writeDemandLine(level, upcoming.value)}`);
      break;
    }
    case 'complete':
      sayComplete(ctx);
      break;
  }
}
