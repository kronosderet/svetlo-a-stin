/**
 * Složení losované otázky kvízu: správná odpověď první, za ní tři různé špatné s vysvětlením. Pořadí
 * zamíchá až hra (shuffleOptions). Používají ho quizzes.ts a generátory pater (generators5.ts).
 */
import type { QuizQuestion } from './types';

/** Špatná možnost, případně s vysvětlením, proč je to typická chyba: [hodnota, proč]. */
export type Wrong = string | number | readonly [string | number, string];

/** Otázka se správnou odpovědí na prvním místě a třemi různými špatnými. */
export function make(question: string, correct: string | number, wrong: Wrong[], hint: string, explain: string): QuizQuestion {
  const c = String(correct);
  const seen = new Set([c]);
  const options = [c];
  const why = [''];
  for (const w of wrong) {
    const [value, reason] = Array.isArray(w) ? [String(w[0]), w[1] as string] : [String(w), ''];
    if (seen.has(value)) continue;
    seen.add(value);
    options.push(value);
    why.push(reason);
    if (options.length === 4) break;
  }
  return { question, options, correct: 0, hint, explain, ...(why.some(Boolean) ? { why } : {}) };
}
