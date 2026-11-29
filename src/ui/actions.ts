// Drobné Svelte akce (use:…) sdílené komponentami rozhraní.

/**
 * Přesune fokus na prvek hned po jeho zobrazení (tlačítko vítězné desky, kvíz, nastavení).
 * Mikroúloha počká, až Svelte prvek vloží do stránky; preventScroll, aby stránka neposkočila.
 * enabled = false: akce nic nedělá (komponenta si fokus bere jen někdy).
 */
export function autofocus(node: HTMLElement, enabled: boolean = true): void {
  if (enabled) queueMicrotask(() => node.focus({ preventScroll: true }));
}
