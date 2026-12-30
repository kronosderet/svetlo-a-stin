/**
 * Co má být vidět: posune stránku tak, aby prvek nezůstal za okrajem ani pod tím, co v komnatě drží dole
 * (dřevěný trám a Echo nad ním, prvky s atributem data-dock). Používá ho kvíz (altar/Quiz.svelte), Strážce
 * schodů (screens/StairsScreen.svelte) a příchod do komnaty (screens/Level.svelte). Výpočet posunu je čistá
 * funkce, ať jde vyzkoušet bez prohlížeče.
 */

/** Svislý pás na obrazovce v px od jejího horního okraje. */
export interface Span {
  top: number;
  bottom: number;
}

/** Mezera mezi ukázaným prvkem a okrajem viditelné plochy. */
const GAP = 8;

/**
 * O kolik px posunout stránku (kladně dolů), aby byl vidět první z pásů, který se do view vejde. Pásy
 * jdou od nejlepšího (celý kvíz) k nejnutnějšímu (vysvětlení s tlačítkem). Nevejde-li se žádný, ukáže se
 * začátek posledního. Co už vidět je, tím se nehýbe.
 */
export function scrollNeeded(spans: readonly Span[], view: Span): number {
  const span = spans.find((s) => s.bottom - s.top <= view.bottom - view.top) ?? spans[spans.length - 1];
  if (!span) return 0;
  if (span.top < view.top || span.bottom - span.top > view.bottom - view.top) return span.top - view.top;
  return Math.max(0, span.bottom - view.bottom);
}

/** Horní hrana toho, co drží dole přes obsah (trám, Echo nad ním); bez nich dolní okraj okna. */
export function dockTop(): number {
  const tops = [...document.querySelectorAll('[data-dock]')].map((el) => el.getBoundingClientRect()).filter((r) => r.height > 0).map((r) => r.top);
  return Math.min(innerHeight, ...tops);
}

/** Viditelná plocha pro obsah: od horního okraje po trám. */
export const freeView = (gap = GAP): Span => ({ top: gap, bottom: dockTop() - gap });

/** Posune stránku o by px; při omezeném pohybu hned, jinak plynule. */
export function scrollPage(by: number, calm: boolean): void {
  if (Math.abs(by) >= 1) scrollBy({ top: by, behavior: calm ? 'instant' : 'smooth' });
}

/**
 * Kvíz (Quiz.svelte i Strážce schodů mají stejné třídy .question, .options a .feedback): před odpovědí
 * má být vidět otázka s možnostmi, po odpovědi vysvětlení s tlačítkem dál a k nim co nejvíc z kvízu.
 */
export function revealQuiz(root: HTMLElement, calm: boolean): void {
  // Kvíz teprve přilétá zdola: měří se místo, kam dosedne.
  const lift = new DOMMatrixReadOnly(getComputedStyle(root).transform).m42;
  const at = (el: Element): Span => {
    const r = el.getBoundingClientRect();
    return { top: r.top - lift, bottom: r.bottom - lift };
  };
  const part = (cls: string) => root.querySelector(`.${cls}`);
  const question = part('question');
  const options = part('options');
  const feedback = part('feedback');
  if (!question || !options || !feedback) return;
  const said = feedback.childElementCount > 0;
  const end = at(said ? feedback : options).bottom;
  const spans: Span[] = [at(root), { top: at(question).top, bottom: end }];
  if (said) spans.push({ top: at(options).top, bottom: end }, { top: at(feedback).top, bottom: end });
  scrollPage(scrollNeeded(spans, freeView()), calm);
}
