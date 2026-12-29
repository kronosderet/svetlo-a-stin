/**
 * Věta místo ukázky kroku na desce, která už sedí („Stačí potvrdit.“, „Spusť Zkoušku.“).
 * Čistá funkce nad stavem kteréhokoli archetypu; volá ji archetypes/baseGame.svelte.ts (useHint),
 * aby ukázka kroku, která nemá co ukázat, nebrala pečeť odvahy.
 */
import type { PuzzleLevel } from '../../content/types';
import { currentTask as cascadeTask, firstWrong, type CascadeState } from '../../core/puzzles/cascade';
import { currentTask as tableTask, firstWrongRow, type TableState } from '../../core/puzzles/table';
import { dialTarget, type InscriptionState } from '../../core/puzzles/inscription';
import { currentTask as gateTask, hint as gateHint, type GateState } from '../../core/puzzles/gate';
import { currentTask as machineTask, hint as machineHint, type MachineState } from '../../core/puzzles/machine';
import { currentTask as healerTask, hint as healerHint, type HealerState } from '../../core/puzzles/healer';
import { currentTask as mosaicTask, hint as mosaicHint, type MosaicState } from '../../core/puzzles/mosaic';
import { currentTask as songTask, hint as songHint, type SongState } from '../../core/puzzles/song';
import { awaitsConfirm, divisorOf, type TideState } from '../../core/puzzles/tide';
import { healerSettled } from './healerWords';
import { mosaicSettled } from './mosaicWords';
import { songSettled } from './songWords';
import { tr } from '../../i18n';

/**
 * Ukázka kroku, která nemá co ukázat: deska sedí a chybí jen potvrzení (u obvodu Zkouška).
 * Vrátí, co má hra říct místo ní (ukázka se pak nezapočítá), jinak null. Oltář, zápis nápisu,
 * Příliv bez Potvrdit a Maska se posunou samy, jakmile výsledek sedí, takže tam to nenastane.
 */
export function settledHint(level: PuzzleLevel, state: unknown): string | null {
  switch (level.kind) {
    case 'tide': {
      // Dělení posunem (F2): podíl je na krystalech, zbývá Potvrdit.
      const st = state as TideState;
      if (!awaitsConfirm(level.config, st)) return null;
      return divisorOf(level.config.tasks[st.step]) ? tr('Podíl je na krystalech. Stačí potvrdit.') : tr('Světlo váží, kolik kolo žádá. Stačí potvrdit.');
    }
    case 'cascade': {
      const st = state as CascadeState;
      return cascadeTask(level.config, st) && !firstWrong(level.config, st) ? tr('Všechno sedí. Stačí potvrdit.') : null;
    }
    case 'table': {
      const st = state as TableState;
      return tableTask(level.config, st)?.mode === 'fill' && firstWrongRow(level.config, st) === null
        ? tr('Deska zákona sedí. Stačí ji potvrdit.')
        : null;
    }
    case 'inscription': {
      // Čtení i plynoucí nápis (tam váha všeho, co zatím prošlo); zápis se posune sám.
      const st = state as InscriptionState;
      const want = dialTarget(level.config, st);
      return want !== null && st.dial === want ? tr('Kotouče ukazují správné číslo. Stačí potvrdit.') : null;
    }
    case 'gate': {
      const st = state as GateState;
      return gateTask(level.config, st)?.mode === 'slots' && !gateHint(level.config, st) ? tr('Obvod je hotový. Spusť Zkoušku.') : null;
    }
    case 'machine': {
      const st = state as MachineState;
      return machineTask(level.config, st)?.mode === 'build' && !machineHint(level.config, st) ? tr('Stroj je hotový. Spusť Zkoušku.') : null;
    }
    case 'mosaic': {
      // Kreslení a volba se splní samy; měření, police, krátký zápis a barva čekají na potvrzení.
      const st = state as MosaicState;
      const task = mosaicTask(level.config, st);
      return task && !mosaicHint(level.config, st) ? mosaicSettled(task) : null;
    }
    case 'song': {
      // Údery řádků a volba se splní samy; rozkaz a píseň čekají, až je hráč udeří nebo zazpívá.
      const st = state as SongState;
      const task = songTask(level.config, st);
      return task && !songHint(level.config, st) ? songSettled(task) : null;
    }
    case 'healer': {
      // Hledání praskliny se splní samo; hlídači a značky čekají na potvrzení.
      const st = state as HealerState;
      const task = healerTask(level.config, st);
      return task && !healerHint(level.config, st) ? healerSettled(task) : null;
    }
    default:
      return null;
  }
}
