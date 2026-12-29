/**
 * Obsluha událostí Dílny (patro IV) v komnatě: vstupy a tep Srdce, zkoumání stroje, cíle,
 * vkládání run a natáčení točitých kamenů, Zkouška a Od tmy. Hlášení čtečce vždy řekne i stav
 * lamp, které vidící hráč vidí. Texty jsou v game/words/machineWords.ts.
 */
import { rowCount } from '../../../core/logic';
import { PARTS, settle, type MachineEvent, type MachineState, type MachineTask } from '../../../core/puzzles/machine';
import { RUNE_NAME } from '../../../content/runes';
import { failureWords, fromWords, inputName, lampsWords, seatWords, triedWords } from '../../../game/words/machineWords';
import * as sound from '../../../audio/sound';
import { sayComplete, type LevelCtx } from './context';
import { tr } from '../../../i18n';

/** Úloha, ke které událost patří (po poslední úloze zůstává poslední, jako na desce). */
function taskOf(ctx: LevelCtx, state: MachineState): MachineTask | null {
  const level = ctx.level();
  if (level.kind !== 'machine') return null;
  return level.config.tasks[Math.min(state.step, level.config.tasks.length - 1)];
}

/** Dílna: zkoumání strojů, cíle s tepem a stavba z run a součástek. */
export function onMachine(ctx: LevelCtx, ev: MachineEvent, state: MachineState): void {
  const level = ctx.level();
  const task = taskOf(ctx, state);
  if (level.kind !== 'machine' || !task) return;
  const m = task.machine;
  const n = m.inputs.length;
  const lamps = () => settle(m, state.runes, state.wires, state.inputs, state.memory).lamps;
  switch (ev.type) {
    case 'input':
      sound.playBit(n - 1 - ev.index, ev.on);
      ctx.announce(tr`Vstup ${inputName(m, m.inputs[ev.index].id)}: ${ev.on ? tr('světlo') : tr('stín')}. ${lampsWords(m, lamps())}.`);
      break;
    case 'pulse':
      sound.playBeat();
      ctx.announce(tr`Tep. ${lampsWords(m, lamps())}.`);
      break;
    case 'tried': {
      sound.playChord(ev.row, n, 0.08);
      ctx.stepFx('.niche.current', '.machine');
      const line = level.echo.found?.[ev.count];
      if (line) ctx.echo.say([line]);
      // Hlášení přepíše to po vstupu, proto musí samo říct, co lampy ukázaly.
      const shown = settle(m, state.runes, state.wires, ev.row, state.memory).lamps;
      ctx.announce(triedWords(m, ev.row, shown, ev.count));
      break;
    }
    case 'goal': {
      const line = level.echo.found?.[ev.index + 1];
      const next = task.goals?.[ev.index + 1];
      const then = next ? tr` Další cíl: ${next.say}` : '';
      if (ev.already) {
        // Další cíl platil už teď: Echo to řekne za replikou předchozího cíle, ať ji nepřepíše.
        ctx.echo.follow([line ?? tr('I další cíl už platí.')]);
        ctx.readOn();
        ctx.announce(tr`I další cíl už platí.${then}`);
        break;
      }
      sound.playChime();
      ctx.stepFx('.goal.just', '.machine');
      if (line) ctx.echo.say([line]);
      ctx.announce(tr`Cíl splněn.${then}`);
      break;
    }
    case 'rune':
      sound.playSpark(true);
      ctx.announce(tr`Do kamene vložena runa ${RUNE_NAME[ev.rune]}.`);
      break;
    case 'wire': {
      sound.playTick();
      ctx.announce(tr`Točitý kámen ${seatWords(m, ev.key)}: světlo teče ${fromWords(m, ev.source)}.`);
      break;
    }
    case 'wrong': {
      ctx.failFx('.trow.failed', '.example', '.machine');
      const f = ev.failure;
      const why = failureWords(task, f);
      // Losovaná podoba úlohy (velká brána) má vlastní první repliku: replika komnaty by mluvila o jiné.
      const first = task.wrong ?? level.echo.wrong;
      ctx.echo.say([ctx.said.wrongCount++ === 0 && first && !f.empty ? first : why]);
      ctx.announce(tr`Brána se nepohnula. ${why}`);
      break;
    }
    case 'dark':
      sound.playTick();
      ctx.announce(tr`Od tmy: vstupy i paměť zhasly. ${lampsWords(m, lamps())}.`);
      break;
    case 'step': {
      sound.playChord(rowCount(Math.min(n, 4)) - 1, Math.min(n, 4), 0.1);
      sound.playGrind(0.8);
      ctx.pulse();
      ctx.stepFx('.machine');
      const line = level.echo.step?.[ev.index];
      if (line) ctx.echo.say([line]);
      // Další úloha může mít vlastní zadání (task je už ta nová): čtečka ho jinak neuslyší.
      ctx.announce(state.complete ? tr('Brána se otevřela.') : tr`Brána se pohnula. V dílně je další stroj.${task.say ? ` ${task.say}` : ''}`);
      break;
    }
    case 'complete':
      sayComplete(ctx);
      break;
  }
}

/** Popisek součástky pro čtečku (MachineBoard.svelte). */
export function partWords(kind: keyof typeof PARTS): string {
  return {
    half: tr('poloviční sčítačka'),
    full: tr('úplná sčítačka'),
    mux: tr('výhybka'),
    dec: tr('rozdělovač'),
    latch: tr('ozvěna'),
    flip: tr('ozvěna s tepem'),
  }[kind];
}
