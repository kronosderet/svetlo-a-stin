/**
 * Komu patří Enter: tlačítku s fokusem, nebo hádance (potvrdí desku). Prvek, na který hráč došel klávesnicí, si
 * Enter stiskne sám. Po kliknutí myší nebo doteku na krystal, kámen či volbu patří Enter hádance, ať je nepřepne
 * zpátky. Rozhoduje chvíle, kdy prvek dostal fokus: prohlížeč při stisku klávesy hlásí :focus-visible i u tlačítka,
 * na které se předtím kliklo, takže zeptat se až při Enteru je pozdě.
 */
let chosen: EventTarget | null = null;

/** Sleduje fokus na stránce. Volá se samo při načtení; testy předají vlastní dokument. */
export function watchFocus(doc: Pick<Document, 'addEventListener'>): void {
  doc.addEventListener('focusin', (e) => {
    chosen = (e.target as Element).matches(':focus-visible') ? e.target : null;
  });
  // Kliknutí na prvek, který už fokus z klávesnice má, focusin nepošle. Dotek jinde (posun stránky) fokus nebere.
  doc.addEventListener('pointerdown', (e) => {
    if (chosen && e.composedPath().includes(chosen)) chosen = null;
  }, true);
}

/**
 * Tlačítka na desce, která na odpovědi nic nemění nebo se mačkají víckrát za sebou: poslech, popis slovy, listování
 * točitými kameny, tep a vedlejší tlačítka (Úder, Přidat řádek). Enter po kliknutí je stiskne znovu.
 */
const ASIDE = '.play, .describe, .step, .beat, .btn-ghost';

/** Nechá si tlačítko Enter samo? Tlačítka mimo desku (Echo, trám, lišta) vždycky: potvrzení by sebralo pečeť. */
export const ownsEnter = (target: EventTarget | null): boolean =>
  target instanceof HTMLButtonElement && (target === chosen || !target.closest('.stage') || target.matches(ASIDE));

if (typeof document !== 'undefined') watchFocus(document);
