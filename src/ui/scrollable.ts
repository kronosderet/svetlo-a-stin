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
