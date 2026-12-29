/**
 * Prozradí správnou odpověď její délka? (DD-03) Kdo bez přemýšlení sáhne po nejdelší větě, nemá v žádném patře
 * uspět častěji než ve třetině slovních otázek. Počítá česky texts.test.ts, anglicky englishRooms.test.ts:
 * co je česky krátké, může být v překladu nejdelší.
 */
import { ACTS, partsOf } from '../content/levels';
import { seeded } from '../core/random';
import type { ActDef, QuizItem, QuizQuestion } from '../content/types';

/** Čísla, kombinace a jednotlivá slova délkou nic neprozradí: slovní otázka má aspoň jednu možnost delší. */
const WORDY = 13;
const SEEDS = 16;

/** Patra, která se počítají. Finále srovnává jiná větev: po sloučení sem patří všechna, tedy ACTS bez filtru. */
export const MEASURED: readonly ActDef[] = ACTS.filter((a) => a.numeral !== 'F');

/** Je správná možnost delší než všechny ostatní? */
const longestIsRight = (q: QuizQuestion): boolean => q.options.every((o, k) => k === q.correct || o.length < q.options[q.correct].length);

/** Slovní otázky patra a kolik z nich prozradí délka; losovaná otázka se počítá podílem losů. */
export function lengthLeaks(act: ActDef): { wordy: number; leaks: number; where: string[] } {
  const samples = (item: QuizItem): QuizQuestion[] => (typeof item === 'function' ? Array.from({ length: SEEDS }, (_, s) => item(seeded(s + 1))) : [item]);
  const out = { wordy: 0, leaks: 0, where: [] as string[] };
  for (const level of act.levels) {
    for (const item of partsOf(level).flatMap((p) => p.quiz ?? [])) {
      const all = samples(item);
      const wordy = all.filter((q) => q.options.some((o) => o.length > WORDY));
      const leaks = wordy.filter(longestIsRight);
      out.wordy += wordy.length / all.length;
      out.leaks += leaks.length / all.length;
      if (leaks.length) out.where.push(`${level.id}: ${leaks[0].options[leaks[0].correct]}`);
    }
  }
  return out;
}
