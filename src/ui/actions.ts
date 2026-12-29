// Drobné Svelte akce (use:…) sdílené komponentami rozhraní.

/**
 * Přesune fokus na prvek hned po jeho zobrazení (tlačítko vítězné desky, kvíz, nastavení).
 * Mikroúloha počká, až Svelte prvek vloží do stránky; preventScroll, aby stránka neposkočila.
 * enabled = false: akce nic nedělá (komponenta si fokus bere jen někdy).
 */
export function autofocus(node: HTMLElement, enabled: boolean = true): void {
  if (enabled) queueMicrotask(() => node.focus({ preventScroll: true }));
}

/** Co jde v okně zaměřit klávesou Tab. */
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Modální okno (role dialog, aria-modal): Tab a Shift+Tab zůstanou uvnitř a po zavření se fokus vrátí na
 * prvek, který okno otevřel. První fokus si okno bere samo (autofocus, nebo vlastní pravidlo).
 */
export function modal(node: HTMLElement): { destroy: () => void } {
  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;
    const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    const inside = active instanceof Node && node.contains(active);
    if (e.shiftKey ? !inside || active === first : !inside || active === last) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  };
  // Na dokumentu: chytí i Tab z pozadí, kam fokus spadl.
  document.addEventListener('keydown', onKey);
  return {
    destroy() {
      document.removeEventListener('keydown', onKey);
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    },
  };
}
