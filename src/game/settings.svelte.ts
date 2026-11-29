/**
 * Nastavení hráče v localStorage (zvuk, číslice, váhy, omezený pohyb, úsporná grafika, učitelský režim).
 * Reaktivní objekt settings čtou komponenty, zvuky i herní třídy; mění ho ui/SettingsPanel.svelte
 * a hra sama (App.svelte zapne úspornou grafiku, když perf.ts zjistí trhání); uloží se voláním saveSettings().
 */
const KEY = 'svetlo-stin.settings.v1';
/** Klíč z doby, kdy se hra jmenovala Lumen & Umbra; nastavení se z něj převezme. */
const LEGACY_KEY = 'lumen-umbra.settings.v1';

/** Uložené volby hráče. Chybějící pole doplní výchozí hodnoty (starší uložení zůstanou platná). */
export interface Settings {
  sound: boolean;
  /** Ukazovat číslice 0/1 pod krystaly vždy, i před „překladem“. */
  alwaysDigits: boolean;
  /** Ukazovat váhy i v komnatách, kde už zmizely (od I-6). */
  alwaysWeights: boolean;
  /** Omezený pohyb: kratší pauzy a bez animací (výchozí podle prefers-reduced-motion). */
  reducedMotion: boolean;
  /** Učitelský režim (zapíná se PINem v Nastavení): všechny komnaty jsou otevřené. */
  teacher: boolean;
  /** Úsporná grafika: bez rozostření a částic, pro pomalé školní počítače. */
  lite: boolean;
  /** Úspornou grafiku zapnula hra sama, protože se trhala. */
  liteAuto: boolean;
  /** Hráč úspornou grafiku přepnul sám: hra ji pak už sama nezapíná. */
  liteSet: boolean;
}

/** Výchozí nastavení; omezený pohyb převezme z nastavení systému. */
function defaults(): Settings {
  let reduced = false;
  try {
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    /* prostředí bez matchMedia */
  }
  return { sound: true, alwaysDigits: false, alwaysWeights: false, reducedMotion: reduced, teacher: false, lite: false, liteAuto: false, liteSet: false };
}

/** Načte uložené nastavení (i ze starého klíče) přes výchozí hodnoty. */
function load(): Settings {
  const base = defaults();
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (raw) return { ...base, ...JSON.parse(raw) };
  } catch {
    /* úložiště nedostupné */
  }
  return base;
}

/** Sdílené nastavení celé hry (načtené při startu). */
export const settings: Settings = $state(load());

/** Uloží nastavení; bez dostupného úložiště platí jen do zavření stránky. */
export function saveSettings(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* úložiště nedostupné */
  }
}
