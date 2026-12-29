/**
 * Obsluha událostí Kaskády (sčítání a odčítání pod sebou) v komnatě: přepnutí krystalu, odmítnutý
 * tah, chybné potvrzení (otřes sloupcem) a splněná úloha → zvuk, Echo, hlášení čtečce. Popisky
 * krystalů a váhy sdílí s deskou (Cascade.svelte). Texty důvodů jsou v game/words/cascadeWords.ts.
 */
import { shownTask, type CascadeCell, type CascadeConfig, type CascadeEvent, type CascadeState } from '../../../core/puzzles/cascade';
import { aidOn, type CascadeLevel } from '../../../content/types';
import * as sound from '../../../audio/sound';
import { sayComplete, type LevelCtx } from './context';
import { cascadeRefusal, cascadeWhy } from '../../../game/words/cascadeWords';
import { settings } from '../../../game/settings.svelte.ts';
import { columnName, crystalName } from '../../../game/words/text';
import { tr } from '../../../i18n';

/** Váhy pod krystaly výsledku: natrvalo, v nastavení, nebo jen v prvních úlohách komnaty (fade.weights, Dvě dvojky). */
export function cascadeWeights(level: CascadeLevel, step: number): boolean {
  const pres = level.presentation;
  return !!pres.showWeights || aidOn(pres, 'weights', step) || settings.alwaysWeights;
}

/**
 * Krystal Kaskády pro čtečku, popisek na desce i hlášení po doteku. Výsledek zprava, s váhou, když
 * je pod krystalem vidět; přenosy a výpůjčky podle sloupce zprava, jak o nich mluví Echo
 * („nad druhým sloupcem zprava“). Přepad a vypínače kopií mají vlastní popisek.
 */
export function cascadeCrystal(cfg: CascadeConfig, cell: CascadeCell, sub: boolean, weights: boolean): string {
  const { row, column } = cell;
  if (row === 'result') return tr`Výsledek, ${crystalName(column, weights ? 2 ** column : null, cfg.width)}`;
  if (row === 'far') return tr`Krystal přenosu o dvě místa ${columnName(column, 'nad')}`;
  return sub ? tr`Krystal výpůjčky ${columnName(column, 'v')}` : tr`Krystal přenosu ${columnName(column, 'nad')}`;
}

/** Kaskáda: počítání pod sebou. */
export function onCascade(ctx: LevelCtx, ev: CascadeEvent, state: CascadeState): void {
  const level = ctx.level();
  if (level.kind !== 'cascade') return;
  const cfg = level.config;
  switch (ev.type) {
    case 'toggle': {
      const { row, column } = ev.cell;
      if (row === 'result') sound.playBit(column, ev.on);
      else sound.playSpark(ev.on);
      let what: string;
      if (row === 'copy') what = tr`Kopie krát ${2 ** column}`;
      else if (row === 'carry' && column === cfg.width) what = tr('Přepad');
      else {
        // Po dokončení (volná hra) ukazuje deska poslední úlohu, stejně jako Cascade.svelte.
        const step = Math.min(state.step, cfg.tasks.length - 1);
        what = cascadeCrystal(cfg, ev.cell, cfg.tasks[step]?.op === 'sub', cascadeWeights(level, step));
      }
      const n = ev.dropped?.length ?? 0;
      // Zachování světla: se zhasnutým zdrojem zhasnou i krystaly, do kterých z něj teklo světlo.
      const lost = n === 0 ? '' : n === 1 ? tr(' Zhasl i krystal, do kterého odtud teklo světlo.') : tr(' Zhasly i krystaly, do kterých odtud teklo světlo.');
      ctx.announce(`${what}: ${ev.on ? tr('světlo') : tr('stín')}.${lost}`);
      break;
    }
    case 'refuse': {
      sound.playSoft();
      const why = cascadeRefusal(cfg, shownTask(cfg, state), state, ev.cell);
      ctx.echo.say([why]);
      ctx.announce(tr`Krystal se nerozsvítil. ${why}`);
      break;
    }
    case 'wrong': {
      ctx.failFx('.strip.wrong', '.chute.wrong', '.board');
      ctx.wobble();
      const why = cascadeWhy(cfg, state, ev);
      ctx.echo.say([why]);
      ctx.announce(tr`Výsledek nepřijat. ${why}`);
      break;
    }
    case 'step': {
      sound.playCascade(cfg.width);
      sound.playGrind(0.7);
      ctx.pulse();
      ctx.stepFx('.board');
      const line = level.echo.step?.[ev.index];
      if (line) ctx.echo.say([line]);
      ctx.announce(state.complete ? tr('Správně.') : tr('Správně. Ve stěně je další úloha.'));
      break;
    }
    case 'complete':
      sayComplete(ctx);
      break;
  }
}
