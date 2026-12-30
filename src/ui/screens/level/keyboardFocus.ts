/**
 * Který prvek hráč vybral klávesnicí. Enter na něm patří jemu, po kliknutí myší nebo doteku patří hádance
 * (potvrdí desku). Rozhoduje chvíle, kdy prvek dostal fokus: prohlížeč při stisku klávesy hlásí :focus-visible
 * i u tlačítka, na které se předtím kliklo, takže zeptat se až při Enteru je pozdě.
 */
let chosen: EventTarget | null = null;

/** Sleduje fokus na stránce. Volá se samo při načtení; testy předají vlastní dokument. */
export function watchFocus(doc: Pick<Document, 'addEventListener'>): void {
  doc.addEventListener('focusin', (e) => {
    chosen = (e.target as Element).matches(':focus-visible') ? e.target : null;
  });
  // Kliknutí na prvek, který už fokus z klávesnice má, focusin nepošle.
  doc.addEventListener('pointerdown', () => (chosen = null), true);
}

/** Vybral hráč prvek klávesnicí? */
export const byKeyboard = (target: EventTarget | null): boolean => target !== null && target === chosen;

if (typeof document !== 'undefined') watchFocus(document);
