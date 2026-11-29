/**
 * Statistiky komnat v postupu: čistý modul bez Svelte, aby šel použít i v testech.
 * Zapisuje je progress.svelte.ts, čte přehled třídy (teacher/classOverview.ts).
 */

/** Jak se v komnatě dařilo (pro přehled třídy). Součty přes všechny pokusy. */
export interface RoomStats {
  /** Kolikrát hráč komnatu otevřel. */
  entered: number;
  /** Kolikrát ji dokončil. */
  solved: number;
  /** Kroky (tahy, potvrzení a Zkoušky) nad ideál. */
  extra: number;
  /** Všechny nápovědy. */
  hints: number;
  /** Nápovědy, které ukázaly konkrétní krok. */
  stepHints: number;
  /** Špatné odpovědi v kvízu. */
  quizMistakes: number;
}

/** Statistiky komnaty, do které hráč ještě nevstoupil. */
export const emptyStats = (): RoomStats => ({ entered: 0, solved: 0, extra: 0, hints: 0, stepHints: 0, quizMistakes: 0 });

/**
 * Strážce schodů do patra (pro přehled třídy). Platí výsledek prvního průchodu: ten ukáže,
 * co z minulých pater vydrželo přes přestávku. Další průchody jen zvýší počet pokusů (mergeStairs).
 */
export interface StairsResult {
  /** Kolik otázek hráč trefil napoprvé. */
  clean: number;
  /** Kolik otázek Strážce dal. */
  total: number;
  /** Kolikrát hráč odpověděl na všechny otázky. */
  tries: number;
}
