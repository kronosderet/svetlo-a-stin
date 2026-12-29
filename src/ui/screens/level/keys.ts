/**
 * Klávesy hádanek v komnatě: číslice na kotoučích Nápisu a tipu Přílivu, šipky a znaménka pro páky,
 * T pro tep Srdce a Enter, který potvrdí nebo spustí Zkoušku, jen když fokus nestojí na tlačítku
 * vybraném klávesnicí (to si Enter stiskne samo). Společné klávesy (Ctrl+Z, H) řeší Level.svelte.
 */
import type { TideOp } from '../../../core/puzzles/tide';
import type { AltarGame } from '../../../game/archetypes/altarGame.svelte.ts';
import type { CascadeGame } from '../../../game/archetypes/cascadeGame.svelte.ts';
import type { InscriptionGame } from '../../../game/archetypes/inscriptionGame.svelte.ts';
import type { TideGame } from '../../../game/archetypes/tideGame.svelte.ts';
import type { GateGame } from '../../../game/archetypes/gateGame.svelte.ts';
import type { TableGame } from '../../../game/archetypes/tableGame.svelte.ts';
import type { MaskGame } from '../../../game/archetypes/maskGame.svelte.ts';
import type { MachineGame } from '../../../game/archetypes/machineGame.svelte.ts';
import { canConfirm } from '../../../core/puzzles/mosaic';
import type { HealerGame } from '../../../game/archetypes/healerGame.svelte.ts';
import type { MosaicGame } from '../../../game/archetypes/mosaicGame.svelte.ts';
import type { SongGame } from '../../../game/archetypes/songGame.svelte.ts';
import * as sound from '../../../audio/sound';

/** Hra kteréhokoli archetypu; podle kind se zúží na konkrétní třídu. */
export type AnyGame = AltarGame | InscriptionGame | CascadeGame | TideGame | GateGame | TableGame | MaskGame | MachineGame | MosaicGame | HealerGame | SongGame;

/** Klávesy pák Přílivu; minus i jako typografické „−“ a N v obou velikostech. */
const TIDE_KEYS: Record<string, TideOp> = {
  ArrowLeft: 'shl',
  ArrowRight: 'shr',
  '+': 'inc',
  '-': 'dec',
  '−': 'dec',
  n: 'not',
  N: 'not',
};

/** Klávesy hádanky (kotouče, potvrzení, páky). Vrací true, když klávesu zpracovala. */
export function puzzleKey(game: AnyGame, ev: KeyboardEvent): boolean {
  const plain = !ev.ctrlKey && !ev.metaKey && !ev.altKey;
  if (!plain) return false;
  if (game.kind === 'inscription' && (game.reading || game.free)) {
    // Kotouče jdou nastavit i z klávesnice: číslice se přidávají zprava (u glyfů i A–F).
    if (/^[0-9]$/.test(ev.key) || (game.radix === 16 && /^[a-fA-F]$/.test(ev.key))) {
      game.typeDigit(parseInt(ev.key, 16));
      sound.playTick();
      return true;
    }
    if (ev.key === 'Backspace') {
      game.eraseDigit();
      sound.playTick();
      return true;
    }
    // Enter potvrdí kotouče i po kliknutí na šipku; jiná tlačítka (Potvrdit, Nápověda…) stiskne normálně.
    const target = ev.target as HTMLElement | null;
    const otherButton = target instanceof HTMLButtonElement && !target.closest('.dial');
    if (ev.key === 'Enter' && !otherButton && game.reading) {
      game.confirm();
      return true;
    }
  }
  if (game.kind === 'cascade' && game.playing && ev.key === 'Enter') {
    // Buňku vybranou klávesnicí přepne Enter sám; po kliknutí myší Enter výsledek potvrdí.
    const keyboardFocus = ev.target instanceof HTMLButtonElement && ev.target.matches(':focus-visible');
    if (!keyboardFocus) {
      game.confirm();
      return true;
    }
  }
  if ((game.kind === 'gate' || game.kind === 'table') && game.playing && ev.key === 'Enter') {
    // Kámen nebo buňku vybranou klávesnicí přepne Enter sám; jinak Enter spustí Zkoušku nebo potvrdí desku.
    const keyboardFocus = ev.target instanceof HTMLButtonElement && ev.target.matches(':focus-visible');
    if (!keyboardFocus) {
      if (game.kind === 'gate' && game.view.task.mode === 'slots') game.test();
      else if (game.kind === 'table' && game.view.task.mode === 'fill') game.confirm();
      else return false;
      return true;
    }
  }
  if (game.kind === 'machine' && (game.playing || game.free)) {
    const keyboardFocus = ev.target instanceof HTMLButtonElement && ev.target.matches(':focus-visible');
    // T = tep Srdce (u strojů s ozvěnami s tepem); Enter spustí Zkoušku, když není vybraný kámen.
    if ((ev.key === 't' || ev.key === 'T') && game.canBeat) {
      game.pulse();
      return true;
    }
    if (ev.key === 'Enter' && !keyboardFocus && game.playing && game.view.task.mode === 'build') {
      game.test();
      return true;
    }
  }
  if (game.kind === 'healer' && game.playing && ev.key === 'Enter' && game.view.task.mode !== 'find') {
    // Hlídače nebo oktávu vybranou klávesnicí stiskne Enter sám; jinak potvrdí desku.
    if (!(ev.target instanceof HTMLButtonElement && ev.target.matches(':focus-visible'))) {
      game.confirm();
      return true;
    }
  }
  if (game.kind === 'mosaic' && game.playing && ev.key === 'Enter') {
    // Bod nebo kartu vybranou klávesnicí stiskne Enter sám; jinak potvrdí záznam.
    const keyboardFocus = ev.target instanceof HTMLButtonElement && ev.target.matches(':focus-visible');
    if (!keyboardFocus && canConfirm(game.view.task, game.state)) {
      game.confirm();
      return true;
    }
  }
  if (game.kind === 'song' && (game.playing || game.free)) {
    if (/^[0-9]$/.test(ev.key) && game.view.task.mode === 'tip') {
      game.typeTip(Number(ev.key));
      return true;
    }
    // Krystal, kartu nebo řádek vybraný klávesnicí stiskne Enter sám; jinak udeří rozkaz nebo zazpívá píseň.
    const target = ev.target as HTMLElement | null;
    const ownButton = target instanceof HTMLButtonElement && !target.closest('.dial') && target.matches(':focus-visible');
    if (ev.key === 'Enter' && !ownButton && game.playing && game.ready) {
      game.sing();
      return true;
    }
    return false;
  }
  if (game.kind === 'tide' && (game.playing || game.free) && game.level.config.tip) {
    // Tip na kotouči (II-13): počet jde napsat číslicemi jako kotouče Nápisu, Enter ho přidá.
    if (/^[0-9]$/.test(ev.key)) {
      game.typeTip(Number(ev.key));
      sound.playTick();
      return true;
    }
    if (ev.key === 'Backspace') {
      game.eraseTip();
      sound.playTick();
      return true;
    }
    // Enter přidá i po dotyku šipky kotouče; jiná tlačítka (Přidej, Nápověda…) stiskne normálně.
    const target = ev.target as HTMLElement | null;
    const otherButton = target instanceof HTMLButtonElement && !target.closest('.dial');
    if (ev.key === 'Enter' && !otherButton) {
      game.pour();
      return true;
    }
    return false;
  }
  if (game.kind === 'tide' && (game.playing || game.free)) {
    const op = TIDE_KEYS[ev.key];
    if (op && game.level.config.ops.includes(op)) {
      game.pull(op);
      return true;
    }
    // Potvrdit (Dělení posunem): páku vybranou klávesnicí stiskne Enter sám, jinak Enter potvrdí.
    if (ev.key === 'Enter' && game.playing && game.level.config.confirm) {
      const keyboardFocus = ev.target instanceof HTMLButtonElement && ev.target.matches(':focus-visible');
      if (!keyboardFocus) {
        game.confirm();
        return true;
      }
    }
  }
  return false;
}
