/**
 * Navigace mezi obrazovkami bez routeru: jediný reaktivní stav nav.screen, podle kterého
 * App.svelte vykreslí titul, mapu, komnatu a další obrazovky. Vedle něj drží ui otevřené
 * panely (Kodex, Nastavení) a kam se mapa vrací.
 */

/**
 * Obrazovka hry. U komnaty run znamená nový pokus o stejnou komnatu (komnata se vytvoří znovu
 * a vylosuje nové úlohy).
 */
export type Screen =
  | { name: 'title' }
  | { name: 'map' }
  | { name: 'level'; id: string; run?: number }
  /** Přehled třídy z přetažených souborů s postupem (učitelský režim). */
  | { name: 'teacher' }
  /** Shrnutí patra k tisku (act = index patra v ACTS). */
  | { name: 'summary'; act: number }
  /** Schody do dalšího patra: karta patra a Strážce schodů (act = index patra v ACTS). */
  | { name: 'stairs'; act: number }
  /** Pracovní list patra k tisku s klíčem odpovědí (učitelský režim). */
  | { name: 'worksheet'; act: number };

/** Aktuální obrazovka. Měnit ji přes go(), ať se zapamatuje komnata a zavře Kodex. */
export const nav: { screen: Screen } = $state({ screen: { name: 'title' } });

/** Stav panelů nad obrazovkami a paměť mapy. */
export const ui = $state({
  kodexOpen: false,
  /** Záznam Kodexu, na který se panel po otevření posune (id z content/kodex.ts). */
  kodexFocus: null as string | null,
  settingsOpen: false,
  /** Komnata, ze které hráč právě odešel (mapa pak ukáže její patro). */
  lastRoom: null as string | null,
  /** Patro, které mapa ukazovala naposledy (index v ACTS). */
  mapAct: null as number | null,
});

/** Přejde na obrazovku: zapamatuje opuštěnou komnatu, zavře Kodex a odroluje nahoru. */
export function go(screen: Screen): void {
  if (nav.screen.name === 'level' && screen.name !== 'level') ui.lastRoom = nav.screen.id;
  nav.screen = screen;
  ui.kodexOpen = false;
  try {
    window.scrollTo(0, 0);
  } catch {
    /* mimo prohlížeč */
  }
}

/** Otevře Kodex, případně rovnou na daném záznamu. */
export function openKodex(focus: string | null = null): void {
  ui.kodexFocus = focus;
  ui.kodexOpen = true;
}
