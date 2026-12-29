/**
 * Klávesy hádanek v komnatě: číslice na kotoučích Nápisu a tipu Přílivu, šipky a znaménka pro páky,
 * T pro tep Srdce a Enter, který potvrdí nebo spustí Zkoušku, jen když fokus nestojí na tlačítku
 * vybraném klávesnicí (to si Enter stiskne samo). Společné klávesy všech komnat (Ctrl+Z, H) pozná commonKey.
 * Páky a tep jsou počítané tahy, proto platí jen nový stisk, ne podržená klávesa.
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

/**
 * Číslice pro kotouče, nebo null. Horní řada české klávesnice píše bez Shiftu + ě š č ř ž ý á í é:
 * tam rozhodne, která klávesa to je (Digit0 až Digit9). Se Shiftem platí jen skutečně napsaný znak.
 */
export function digitKey(ev: Pick<KeyboardEvent, 'key' | 'code' | 'shiftKey'>): number | null {
  if (/^[0-9]$/.test(ev.key)) return Number(ev.key);
  const top = ev.shiftKey ? null : /^Digit([0-9])$/.exec(ev.code);
  return top ? Number(top[1]) : null;
}

/**
 * Společná klávesa komnaty: Ctrl+Z = Zpět, H = Nápověda, jinak null. Podržené H neplatí: vzalo by všechny
 * tři nápovědy najednou, i s pečetí odvahy.
 */
export function commonKey(ev: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'repeat'>): 'undo' | 'hint' | null {
  const key = ev.key.toLowerCase();
  if ((ev.ctrlKey || ev.metaKey) && key === 'z') return 'undo';
  return key === 'h' && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !ev.repeat ? 'hint' : null;
}

/** Klávesy hádanky (kotouče, potvrzení, páky). Vrací true, když klávesu zpracovala. */
export function puzzleKey(game: AnyGame, ev: KeyboardEvent): boolean {
  const plain = !ev.ctrlKey && !ev.metaKey && !ev.altKey;
  if (!plain) return false;
  const digit = digitKey(ev);
  if (game.kind === 'inscription' && (game.reading || game.free)) {
    // Kotouče jdou nastavit i z klávesnice: číslice se přidávají zprava (u glyfů i A–F).
    const typed = digit ?? (game.radix === 16 && /^[a-fA-F]$/.test(ev.key) ? parseInt(ev.key, 16) : null);
    if (typed !== null) {
      game.typeDigit(typed);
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
      if (!ev.repeat) game.pulse();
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
    if (digit !== null && game.view.task.mode === 'tip') {
      game.typeTip(digit);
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
    if (digit !== null) {
      game.typeTip(digit);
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
      if (!ev.repeat) game.pull(op);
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
