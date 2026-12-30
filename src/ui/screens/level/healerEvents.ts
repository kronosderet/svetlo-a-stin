/**
 * Obsluha událostí Léčitele v komnatě (Hlubší síně Archivu): hlídači, značky na oktávách a hledání
 * praskliny. Na každou událost zvuk, Echo, hlášení čtečce a efekt; texty v game/words/healerWords.ts.
 */
import { ringing, shownTask, type HealerEvent, type HealerState } from '../../../core/puzzles/healer';
import { cellWords, healerWrong, messageWords, pickWrong, ringWords } from '../../../game/words/healerWords';
import { upFirst } from '../../../game/words/text';
import * as sound from '../../../audio/sound';
import { sayComplete, type LevelCtx } from './context';
import { tr } from '../../../i18n';

const lit = (on: boolean): string => (on ? tr('svítí') : tr('mlčí'));

export function onHealer(ctx: LevelCtx, ev: HealerEvent, state: HealerState): void {
  const level = ctx.level();
  if (level.kind !== 'healer') return;
  const cfg = level.config;
  const task = shownTask(cfg, state);
  switch (ev.type) {
    case 'guard':
    case 'flip':
      if (task.mode === 'sort') break;
      sound.playBit(ev.cell % 8, ev.on);
      ctx.announce(`${upFirst(cellWords(task.layout, ev.cell))}: ${lit(ev.on)}.${ev.type === 'flip' ? ` ${ringWords(task.layout, ringing(task.layout, state.cells))}` : ''}`);
      break;
    case 'mark':
      sound.playTick();
      break;
    case 'pick': {
      if (ev.correct) break;
      ctx.failFx('.healer .cell.wrong', '.healer .bench');
      const why = pickWrong(task, state, ev.cell);
      ctx.echo.say([why]);
      ctx.announce(why);
      break;
    }
    case 'wrong': {
      ctx.failFx('.healer .bench');
      const why = healerWrong(task, state);
      ctx.echo.say([ctx.said.wrongCount++ === 0 && level.echo.wrong ? level.echo.wrong : why]);
      ctx.announce(tr`Hlídači desku nepřijali. ${why}`);
      break;
    }
    case 'step': {
      const done = cfg.tasks[ev.index];
      sound.playChord(0b1011, 4, 0.1);
      sound.playGrind(0.6);
      ctx.pulse();
      ctx.stepFx('.healer .bench');
      const line = level.echo.step?.[ev.index];
      if (line) ctx.echo.say([line]);
      const result = done.mode !== 'sort' && done.layout === 'circles' ? ` ${messageWords(done.good)}` : '';
      const next = state.complete ? null : cfg.tasks[state.step];
      // Zkouška, kterou velká brána přidala po chybě (DD-09).
      if (next?.extra) {
        // Naváže na repliku kroku („5C. Tam cesta začíná.“), ať ji nepřepíše.
        ctx.echo.follow([tr('Ještě jednou, s jinými čísly.')]);
        if (line) ctx.readOn();
      }
      ctx.announce(next ? tr`Správně.${result} ${next.say}` : tr`Správně.${result}`);
      break;
    }
    case 'complete':
      sayComplete(ctx);
      break;
  }
}
