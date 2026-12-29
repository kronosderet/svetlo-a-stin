/**
 * Obsluha událostí Nápisu v komnatě: čtení na kotoučích, zápis krystaly a plynoucí nápis. Kromě
 * reakcí na události (zvuk, Echo, čtečka, efekty) tu jsou i texty, které sdílí deska
 * (Inscription.svelte) a hlášení: zadání podle směru úlohy, váhy pod krystaly a popisky krystalů.
 */
import { maxValue, nibbles, toHex } from '../../../core/bits';
import {
  bookSpot,
  dialWheels,
  readSlip,
  streamOn,
  streamSlip,
  type InscriptionConfig,
  type InscriptionEvent,
  type InscriptionState,
} from '../../../core/puzzles/inscription';
import { aidOn, type InscriptionLevel, type PuzzleLevel } from '../../../content/types';
import { bookName, bookReadLine, bookWriteLine, demandLabel, readSlipLine, STREAM_FIRST_DARK, streamArriveWords, streamWrongLine, writeSlipLine } from '../../../game/words/inscriptionWords';
import { settings } from '../../../game/settings.svelte.ts';
import { spokenTile } from '../../../game/words/mosaicWords';
import { crystalName, glyphWords, upFirst } from '../../../game/words/text';
import * as sound from '../../../audio/sound';
import { sayComplete, type LevelCtx } from './context';
import { tr } from '../../../i18n';

/** Repliky po dalších chybných čteních (první říká level.echo.wrong). */
const WRONG_AGAIN = [tr('Ještě ne. Který krystal nesedí?'), tr('Porovnej obě kombinace krystal po krystalu.')];

/**
 * Plynoucí nápis: poslední replika Echa byla „nezapadly“. Po další trefě by na obrazovce zůstala
 * i přes správnou váhu, proto ji příchod krystalu přepíše krátkým potvrzením.
 */
let streamMissed = false;
/** Krátké potvrzení po trefě, která následuje po netrefě v plynoucím nápisu (exportuje se pro testy). */
export const STREAM_BACK_ON_TRACK = tr('Kotouče zapadly. S dalším krystalem znovu zdvoj a přičti.');

/** Hodnota tak, jak ji ukazují kotouče: číslo, nebo u Řeči glyfů šestnáctkově. step = úloha (kvůli knize). */
export function dialText(ctx: LevelCtx, v: number, step = 0): string {
  const level = ctx.level();
  if (level.kind === 'inscription' && level.config.book) return `${toHex(v, 2)}, ${bookName(level.config, step, v)}`;
  return level.kind === 'inscription' && level.config.radix === 16 ? tr`${toHex(v, Math.ceil(ctx.bits() / 4))} šestnáctkově` : String(v);
}

/**
 * Zadání nad deskou. Nápis má pro zápis vlastní writeTask a pro plynoucí nápis streamTask, takže
 * zadání řídí směr úlohy (Inscription.svelte, hlášení při přechodu části: Oktáva v I-15 začíná
 * zápisem, H-I-19). Oltář se skupinami čísel (Druh čísla v I-15) přidá, co žádá: kámen to
 * ukazuje jen očím a čtečka by při přechodu části slyšela zadání bez první skupiny.
 */
export function presentedTask(level: PuzzleLevel, step = 0): string {
  if (level.kind === 'altar' && level.config.goal.kind === 'class') {
    const groups = level.config.goal.targets;
    return tr`${level.presentation.task} Oltář žádá ${groups[Math.min(step, groups.length - 1)].say.toLowerCase()}.`;
  }
  // Míchání barvy podle dlaždice: barvu má čtečka slyšet hned, ne až ji na desce najde (HD-17).
  if (level.kind === 'mosaic') {
    const first = level.config.tasks[0];
    return first.mode === 'mix' ? spokenTile(level.presentation.task, first) : level.presentation.task;
  }
  if (level.kind !== 'inscription') return level.presentation.task;
  const tasks = level.config.tasks;
  const task = tasks[Math.min(step, tasks.length - 1)];
  const pres = level.presentation;
  if (task?.dir === 'write') return pres.writeTask ?? pres.task;
  if (task?.dir === 'stream') return pres.streamTask ?? pres.task;
  return pres.task;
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
  return cfg.radix === 16 && cfg.bits === 8 ? tr`${name} ${i >= 4 ? tr('v levé') : tr('v pravé')} čtveřici` : name;
}

/** Co žádá další úloha zápisu; u glyfů i svítící strany, které vidící hráč vidí na kole (D-I-23). */
export function writeDemandLine(level: InscriptionLevel, value: number, step = 0): string {
  const cfg = level.config;
  if (cfg.book) return `${demandLabel(level.id)} ${bookName(cfg, step, value, 'acc')}${bookSpot(cfg, step)?.lead ? tr`, je v ní písmeno ${bookSpot(cfg, step)!.char}` : ''}.`;
  if (cfg.radix !== 16) return `${demandLabel(level.id)} ${value}.`;
  return tr`${demandLabel(level.id)} ${toHex(value, Math.ceil(cfg.bits / 4))} šestnáctkově: ${glyphWords(nibbles(value, cfg.bits))}.`;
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
      ctx.announce(`${upFirst(inscriptionCrystal(cfg, ev.bit, inscriptionWeights(level, state.step)))} ${ev.on ? tr('rozsvícen') : tr('zhasnut')}.`);
      break;
    case 'wrong': {
      ctx.failFx('.dial', '.wall');
      const task = cfg.tasks[state.step];
      if (task?.dir === 'stream') {
        // Plynoucí nápis: kotouče se vrátily na váhu, která zapadla naposledy (state.dial).
        const on = streamOn(task.value, state.passed);
        ctx.echo.say([streamWrongLine(streamSlip(task.value, state.passed, ev.guess), on)]);
        streamMissed = true;
        const back = state.passed ? tr`Vrátily se na ${state.dial}, na váhu, která zapadla naposledy.` : tr('Vrátily se na nulu.');
        ctx.announce(tr`Kotouče ukazovaly ${ev.guess} a nezapadly. ${back}`);
        break;
      }
      const n = ++ctx.said.wrongCount;
      const slip = readSlip(cfg, ev.guess, ev.target);
      if (cfg.book) ctx.echo.say([bookReadLine(ev.guess, ev.target)]);
      else if (ev.guess > maxValue(bits)) ctx.echo.say([tr`Tolik se do ${bits} krystalů nevejde. Nejvíc je ${maxValue(bits)}.`]);
      else if (slip) ctx.echo.say([readSlipLine(cfg, slip, ev.guess, ev.target)]);
      else if (n === 1 && level.echo.wrong) ctx.echo.say([level.echo.wrong]);
      else ctx.echo.say([WRONG_AGAIN[n % WRONG_AGAIN.length]]);
      const one = dialWheels(cfg.bits, cfg.radix ?? 10) === 1;
      const reads = `${one ? tr('Kotouč ukazuje') : tr('Kotouče ukazují')} ${dialText(ctx, ev.guess, state.step)}.`;
      ctx.announce(cfg.book ? tr`${reads} Nápis je jiný znak.` : tr`${reads} Nápis váží jinak.`);
      break;
    }
    case 'slip': {
      // Zápis: zbytečné doteky jen rozzáří Nápovědu (počítá je obrazovka komnaty), typickou
      // chybu, na které se hráč zastavil, Echo pojmenuje.
      if (!ev.slip) break;
      const line = cfg.book ? bookWriteLine(ev.slip, ev.mask, ev.target, (code, form) => bookName(cfg, state.step, code, form)) : writeSlipLine(cfg, ev.slip, ev.mask, ev.target);
      sound.playSoft();
      ctx.echo.say([line]);
      ctx.announce(line);
      break;
    }
    case 'arrive': {
      // Plynoucí nápis: kotouče zapadly, starší krystaly zhasly a přišel další.
      sound.playGrind(0.4);
      sound.playBit(0, ev.on);
      if (ev.index === 1) ctx.echo.say([STREAM_FIRST_DARK]);
      else if (streamMissed) ctx.echo.say([STREAM_BACK_ON_TRACK]);
      streamMissed = false;
      ctx.announce(streamArriveWords(ev.index, ev.on));
      break;
    }
    case 'step': {
      streamMissed = false;
      sound.playChord(ev.task.value, bits, 0.1);
      sound.playGrind(ev.task.dir === 'write' ? 0.9 : 0.6);
      ctx.pulse();
      ctx.stepFx('.wall');
      const line = level.echo.step?.[ev.index];
      if (line) ctx.echo.say([line]);
      // Kniha znaků: znak, který hráč právě přečetl nebo zapsal, čtečka jinak neuslyší.
      if (cfg.book) ctx.announce(`${bookSpot(cfg, ev.index)?.lead ? tr('Je to') : tr('Znak:')} ${bookName(cfg, ev.index, ev.task.value)}.`);
      const upcoming = cfg.tasks[state.step];
      // Po plynoucím nápisu se rozsvítí celý: čtečka ho uslyší stejně jako vidící hráč.
      if (!upcoming) ctx.announce(ev.task.dir === 'stream' ? tr`Správně. Celý nápis: ${ctx.words(ev.task.value)}.` : tr('Správně.'));
      else if (upcoming.dir === 'read') ctx.announce(tr`Správně. Další nápis: ${ctx.words(upcoming.value)}.`);
      else if (upcoming.dir === 'stream') ctx.announce(tr`Správně. Další nápis plyne zleva. První krystal: ${streamOn(upcoming.value, 0) ? tr('světlo') : tr('stín')}.`);
      else ctx.announce(tr`Správně. ${writeDemandLine(level, upcoming.value, state.step)}`);
      break;
    }
    case 'complete':
      sayComplete(ctx);
      break;
  }
}
