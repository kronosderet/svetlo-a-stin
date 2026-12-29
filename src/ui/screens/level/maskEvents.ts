/**
 * Obsluha událostí Masky v komnatě (bitové operace s maskou, Tajná řeč s šifrou): přepnutí krystalu
 * masky a splněná úloha, u šifry s rozšifrovaným písmenem pro čtečku. Popisky krystalů a řad
 * sdílí s deskou (Mask.svelte), aby obrazovka i hlášení říkaly totéž.
 */
import { toBinaryString } from '../../../core/bits';
import type { MaskConfig, MaskEvent, MaskState, MaskTask } from '../../../core/puzzles/mask';
import { crystalName } from '../../../game/words/text';
import * as sound from '../../../audio/sound';
import { sayComplete, type LevelCtx } from './context';
import { tr } from '../../../i18n';

/** Krystal masky pro čtečku: maska váhy neukazuje, a tak pořadím zprava („Maska, třetí krystal zprava“). */
export function maskCrystal(i: number, bits: number): string {
  return tr`Maska, ${crystalName(i, null, bits)}`;
}

/**
 * Popisky řad nad maskou a pod ní (Mask.svelte i hlášení po doteku): Nápis a Výsledek, v Tajné řeči
 * Šifra a Zpráva podle toho, jestli se šifruje, nebo rozšifrovává (i u poslední úlohy bez klíče).
 */
export function maskRows(cfg: MaskConfig, task: MaskTask): { top: string; bottom: string } {
  const cipher = task.key !== undefined || cfg.tasks.some((t) => t.key !== undefined);
  if (task.encrypt) return { top: tr('Zpráva'), bottom: tr('Šifra') };
  return cipher ? { top: tr('Šifra'), bottom: tr('Zpráva') } : { top: tr('Nápis'), bottom: tr('Výsledek') };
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
        `${maskCrystal(ev.bit, cfg.bits)}: ${ev.on ? tr('světlo') : tr('stín')}. ${maskRows(cfg, cfg.tasks[ev.index]).bottom} ${toBinaryString(ev.result, cfg.bits)}.`,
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
      // Písmeno hlásí každá úloha, pod jejíž maskou je Zpráva, i ta s neznámým klíčem (klíč nalezen).
      const decoded = !solvedTask.encrypt && maskRows(cfg, solvedTask).bottom === tr('Zpráva');
      const letter = decoded && ev.result >= 32 && ev.result < 127 ? String.fromCharCode(ev.result) : null;
      // Další úloha s maskou z minulé (carry): hráč se dozví, že maska zůstala.
      const kept = !state.complete && !!cfg.tasks[ev.index + 1]?.carry;
      ctx.announce(
        letter
          ? tr`${solvedTask.key === undefined ? tr('Klíč nalezen') : tr('Klíč sedí')}. Rozšifrované písmeno: ${letter}.${solvedTask.key === undefined && kept ? tr(' Klíč zůstává v masce.') : ''}`
          : solvedTask.encrypt
            ? tr('Písmeno je zašifrované. Klíč zůstává v masce.')
            : state.complete
              ? tr('Výsledek sedí.')
              : kept
                ? tr('Výsledek sedí. Ve stěně je další nápis, maska zůstává.')
                : tr('Výsledek sedí. Ve stěně je další nápis.'),
      );
      break;
    }
    case 'complete':
      sayComplete(ctx);
      break;
  }
}
