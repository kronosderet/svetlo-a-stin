/**
 * Svelte akce: hlásí, jestli se obsah prvku vejde do šířky, nebo jde posouvat do strany
 * (deska Dílny na úzkém telefonu). Podle toho se pod deskou ukáže výzva k posunu.
 * Deska Brány jde posouvat také, akci ale zatím nepoužívá, takže výzvu nemá.
 * Hlídá i velikost dětí, protože deska může narůst, aniž se změní velikost obalu.
 */
export function scrollable(node: HTMLElement, onChange: (wide: boolean) => void) {
  let last: boolean | null = null;
  const check = () => {
    const wide = node.scrollWidth > node.clientWidth + 2;
    if (wide !== last) {
      last = wide;
      onChange(wide);
    }
  };
  const ro = new ResizeObserver(check);
  ro.observe(node);
  for (const child of node.children) ro.observe(child);
  check();
  return { destroy: () => ro.disconnect() };
}

/**
 * Posune desku do strany (jen ji, ne stránku), ať je prvek vidět. Volba zdrojů pod deskou a ukázka kroku tak
 * na úzkém displeji neukazují na točitý kámen za okrajem.
 */
export function showInside(node: HTMLElement | undefined, selector: string): void {
  const el = node?.querySelector(selector);
  if (!node || !el) return;
  const box = node.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const gap = 24;
  if (r.left < box.left + gap) node.scrollLeft += r.left - box.left - gap;
  else if (r.right > box.right - gap) node.scrollLeft += r.right - box.right + gap;
}
