/**
 * Obsluha událostí Oltáře (a Počítadla) v komnatě: tah nebo odhalení váhy → zvuk, replika Echa,
 * hlášení čtečce a efekt. Popisky krystalů pro čtečku odtud bere i Altar.svelte, aby obrazovka
 * i hlášení mluvily stejně. Texty hlášek jsou v src/game/words/altarWords.ts.
 */
import { isBitSet, patternWords } from '../../../core/bits';
import type { AltarConfig, AltarEvent, AltarState } from '../../../core/puzzles/altar';
import type { Echo } from '../../../game/echo.svelte.ts';
import { foundLine, foundNews, refuseLine, sumShown } from '../../../game/words/altarWords';
import { settings } from '../../../game/settings.svelte.ts';
import { crystalName, glyphWords, upFirst } from '../../../game/words/text';
import * as sound from '../../../audio/sound';
import { sayComplete, type LevelCtx } from './context';
import { tr } from '../../../i18n';

/**
 * Ukazuje oltář u krystalu váhu? Komnaty bez odhalování (reveal never) jen s nastavením „váhy vždy“
 * a jen u cílů s váhou, ostatní od chvíle, kdy se váha krystalu odhalila (Altar.svelte i čtečka).
 */
export function altarWeightKnown(cfg: AltarConfig, revealed: number, i: number): boolean {
  if (cfg.reveal === 'never') return settings.alwaysWeights && cfg.goal.kind === 'value';
  return isBitSet(revealed, i);
}

/** Krystal oltáře pro čtečku (popisek i hlášení po doteku): s váhou, když je pod krystalem vidět. */
export function altarCrystal(cfg: AltarConfig, revealed: number, i: number): string {
  return upFirst(crystalName(i, altarWeightKnown(cfg, revealed, i) ? 2 ** i : null, cfg.bits));
}

/**
 * Hlášení po přijatém cíli s dalším cílem. Vzor ze stěny slovy, ne číslem: čísla hra zavádí až
 * ve Váze světla a vidící hráč vidí reliéf ve stěně, ne oltář s číslem (H-I-03).
 */
export function altarNextLine(cfg: AltarConfig, upcoming: number, counter: boolean, accepted: number, glyphDoor = false): string {
  if (counter) return tr`Přijato. Poutníků: ${accepted}. Přichází další.`;
  // Oltář s glyfem (V-0): dveře ukazují glyf, vidící hráč vidí jeho strany, ne krystaly.
  if (cfg.goal.kind === 'pattern' && glyphDoor) return tr`Přijato. Na dalších dveřích ${glyphWords([upcoming])}.`;
  if (cfg.goal.kind === 'pattern') return tr`Přijato. Stěna ukazuje: ${patternWords(upcoming, cfg.bits)}.`;
  return tr`Přijato. Oltář žádá ${upcoming}.`;
}

/**
 * Echo, které právě ukázalo dopočet váhy. Události jednoho doteku jdou za sebou (toggle, reveal,
 * step): replika kroku se pak za dopočet přidá, ať ho nepřepíše (I-4, první cíl).
 */
let deducedBy: Echo | null = null;

/** Oltář a Počítadlo: zvuky, repliky a hlášení pro čtečku. */
export function onAltar(ctx: LevelCtx, ev: AltarEvent, state: AltarState): void {
  const level = ctx.level();
  if (level.kind !== 'altar') return;
  const cfg = level.config;
  const bits = ctx.bits();
  const counter = !!level.presentation.counter;
  switch (ev.type) {
    case 'toggle': {
      deducedBy = null;
      sound.playBit(ev.bit, ev.on);
      let msg = `${altarCrystal(cfg, state.revealed, ev.bit)} ${ev.on ? tr('rozsvícen') : tr('zhasnut')}.`;
      // Součet jen tam, kde je i na obrazovce (ve Skrytých váhách po dvou cílech zmizí).
      if (sumShown(level.presentation, state.step)) msg += tr` Světlo váží ${state.mask}.`;
      // Oltář s glyfem: vidící hráč vidí, kterou stranu glyfu krystal rozsvítil.
      if (level.presentation.glyphDoor) msg += tr` Na glyfu z krystalů ${glyphWords([state.mask])}.`;
      ctx.announce(msg);
      break;
    }
    case 'reveal':
      sound.playReveal();
      if (ev.source === 'deduce') {
        // Váha dopočtená ze součtu: Echo ukáže, jak se uvažuje (odměna za dedukci).
        const w = 2 ** ev.bit;
        const known = ev.known ?? 0;
        ctx.echo.say([tr`${known + w} − ${known} = ${w}. Kámen váhu dopočítal ze součtu.${ev.allRevealed && level.echo.allRevealed ? ` ${level.echo.allRevealed}` : ''}`]);
        ctx.said.firstReveal = true;
        deducedBy = ctx.echo;
      } else if (ev.allRevealed && level.echo.allRevealed) ctx.echo.say([level.echo.allRevealed]);
      else if (!ctx.said.firstReveal && level.echo.firstReveal) {
        ctx.echo.say([level.echo.firstReveal]);
        ctx.said.firstReveal = true;
      }
      break;
    case 'found': {
      sound.playChord(ev.pattern, bits, 0.08);
      ctx.stepFx('.niche.current', '.row');
      const line = foundLine(cfg, state.found, level.echo.found?.[ev.count]);
      if (line) ctx.echo.say([line]);
      ctx.announce(foundNews(level.presentation, ev.count, 2 ** bits));
      break;
    }
    case 'slip':
      // Zbytečné doteky (i odmítnuté tahy tichého kroku) jen rozzáří Nápovědu (počítá je obrazovka komnaty).
      break;
    case 'refuse': {
      // Tichý krok: krystal se nepohnul (zatřese jím Altar.svelte). Echo řekne proč a co dál.
      sound.playSoft();
      const why = refuseLine(cfg, state, level.echo.repeat, ev.pattern);
      ctx.echo.say([why]);
      ctx.announce(tr`${altarCrystal(cfg, state.revealed, ev.bit)} se nepohnul. ${why}`);
      break;
    }
    case 'back':
      // Tichý krok, Zpět: krystal se vrátí a poslední kombinace zmizí z desky.
      sound.playBit(ev.bit, ev.on);
      ctx.announce(tr`Krok zpět. ${altarCrystal(cfg, state.revealed, ev.bit)} ${ev.on ? tr('rozsvícen') : tr('zhasnut')}, kombinace zmizela z desky.`);
      break;
    case 'repeat':
      sound.playSoft();
      ctx.puff(ctx.centerOf('.niche.current', '.row'), 10);
      if (!ctx.said.repeat && level.echo.repeat) {
        ctx.echo.say([level.echo.repeat]);
        ctx.said.repeat = true;
      }
      break;
    case 'step': {
      sound.playChord(ev.target, bits, 0.1);
      if (counter) sound.playCarve();
      else if (cfg.goal.kind === 'value') sound.playGrind();
      ctx.pulse();
      ctx.stepFx('.row');
      const line = level.echo.step?.[ev.index];
      if (line && deducedBy === ctx.echo) ctx.echo.add([line]);
      else if (line) ctx.echo.say([line]);
      if (cfg.goal.kind === 'class') {
        const nextGroup = cfg.goal.targets[state.step];
        ctx.announce(nextGroup ? tr`Přijato: ${ev.target}. Oltář žádá ${nextGroup.say.toLowerCase()}.` : tr`Přijato: ${ev.target}.`);
        break;
      }
      const targets = cfg.goal.kind === 'all' ? [] : cfg.goal.targets;
      const upcoming = targets[state.step];
      ctx.announce(upcoming === undefined ? tr('Přijato.') : altarNextLine(cfg, upcoming, counter, ev.target, !!level.presentation.glyphDoor));
      break;
    }
    case 'complete':
      sayComplete(ctx);
      break;
  }
}
