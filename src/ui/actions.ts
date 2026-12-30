// Drobné Svelte akce (use:…) sdílené komponentami rozhraní.

/**
 * Přesune fokus na prvek hned po jeho zobrazení (tlačítko vítězné desky, kvíz, nastavení).
 * Mikroúloha počká, až Svelte prvek vloží do stránky; preventScroll, aby stránka neposkočila.
 * enabled = false: akce nic nedělá (komponenta si fokus bere jen někdy).
 */
export function autofocus(node: HTMLElement, enabled: boolean = true): void {
  if (enabled) queueMicrotask(() => node.focus({ preventScroll: true }));
}

/**
 * Zaměřený prvek zmizel (stará obrazovka, dohraná část komnaty) a fokus spadl na <body>: vezme si ho node.
 * Co si fokus mezitím vzalo samo (kvíz, otevřené okno), tomu zůstane. Stránka se neposune.
 */
export function catchFocus(node: HTMLElement | null | undefined): void {
  const active = document.activeElement;
  if (!active || active === document.body) node?.focus({ preventScroll: true });
}

/** Co jde v okně zaměřit klávesou Tab. */
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Otevřená modální okna odspodu nahoru: klávesy patří jen hornímu (Kodex otevřený z vítězné desky). */
const openModals: HTMLElement[] = [];

/** Leží okno úplně nahoře? Podle toho poznají okna nad sebou, komu patří Escape. */
export const isTopModal = (node: HTMLElement | undefined): boolean => !!node && openModals[openModals.length - 1] === node;

/**
 * Modální okno (role dialog, aria-modal): Tab a Shift+Tab zůstanou uvnitř a po zavření se fokus vrátí na
 * prvek, který okno otevřel. První fokus si okno bere samo (autofocus, nebo vlastní pravidlo).
 * Okna smí ležet nad sebou: hlídá jen to horní, spodní počká, až se horní zavře.
 */
export function modal(node: HTMLElement): { destroy: () => void } {
  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  /** Vrstva okna: vedle něj v ní leží i tlačítko pozadí, které okno zavírá a zmizí s ním. */
  const layer = node.parentElement ?? node;
  openModals.push(node);
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Tab' || !isTopModal(node)) return;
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
      const at = openModals.indexOf(node);
      if (at >= 0) openModals.splice(at, 1);
      // Fokus, který si mezitím vzalo něco jiného (nová obrazovka, další okno), zůstane, kde je.
      const active = document.activeElement;
      if (active && active !== document.body && !layer.contains(active)) return;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    },
  };
}
