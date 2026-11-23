import { toBinaryString } from '../../../core/bits';
import type { MaskConfig, MaskEvent, MaskState, MaskTask } from '../../../core/puzzles/mask';
import { crystalName } from '../../../game/text';
import * as sound from '../../../audio/sound';
import { sayComplete, type LevelCtx } from './context';

/** Krystal masky pro čtečku: maska váhy neukazuje, a tak pořadím zprava („Maska, třetí krystal zprava“). */
export function maskCrystal(i: number, bits: number): string {
  return `Maska, ${crystalName(i, null, bits)}`;
}

/**
 * Popisky řad nad maskou a pod ní (Mask.svelte i hlášení po doteku): Nápis a Výsledek, v Tajné řeči
 * Šifra a Zpráva podle toho, jestli se šifruje, nebo rozšifrovává (i u poslední úlohy bez klíče).
 */
export function maskRows(cfg: MaskConfig, task: MaskTask): { top: string; bottom: string } {
  const cipher = task.key !== undefined || cfg.tasks.some((t) => t.key !== undefined);
  if (task.encrypt) return { top: 'Zpráva', bottom: 'Šifra' };
  return cipher ? { top: 'Šifra', bottom: 'Zpráva' } : { top: 'Nápis', bottom: 'Výsledek' };
}

/** Maska: bitové operace s oktávou a šifra. */
export function onMask(ctx: LevelCtx, ev: MaskEvent, state: MaskState): void {
  const level = ctx.level();
  if (level.kind !== 'mask') return;
  const cfg = level.config;
  switch (ev.type) {
    case 'toggle':
      sound.playBit(ev.bit, ev.on);
      // Řada pod maskou se jmenuje jako na desce (v Tajné řeči Zpráva nebo Šifra), podle úlohy, ve které se krystal přepnul.
      ctx.announce(
        `${maskCrystal(ev.bit, cfg.bits)}: ${ev.on ? 'světlo' : 'stín'}. ${maskRows(cfg, cfg.tasks[ev.index]).bottom} ${toBinaryString(ev.result, cfg.bits)}.`,
      );
      break;
    case 'step': {
      sound.playChord(ev.result, cfg.bits, 0.1);
      sound.playGrind(0.8);
      ctx.pulse();
      ctx.stepFx('.mask-rows');
      const line = level.echo.step?.[ev.index];
      if (line) ctx.echo.say([line]);
      const solvedTask = cfg.tasks[ev.index];
      const letter = solvedTask.key !== undefined && !solvedTask.encrypt && ev.result >= 32 && ev.result < 127 ? String.fromCharCode(ev.result) : null;
      ctx.announce(
        letter
          ? `Klíč sedí. Rozšifrované písmeno: ${letter}.`
          : solvedTask.encrypt
            ? 'Písmeno je zašifrované. Klíč zůstává v masce.'
            : state.complete
              ? 'Výsledek sedí.'
              : 'Výsledek sedí. Ve stěně je další nápis.',
      );
      break;
    }
    case 'complete':
      sayComplete(ctx);
      break;
  }
}
