/**
 * Hra jako webová aplikace (PWA). Service worker uloží celou hru do zařízení, takže po první
 * návštěvě běží i bez internetu, a hra jde nainstalovat na plochu počítače i telefonu.
 * Nová verze se nenačte sama: hráč dostane nabídku a potvrdí ji, až se mu to hodí
 * (ne uprostřed komnaty). Potvrzení v jedné kartě přepne na novou verzi všechny, ostatní se ale
 * načtou, až když v nich hráč nic nerozehrál (KS-15).
 * Spouští ho App.svelte, stav čtou ui/UpdateToast.svelte, ui/SettingsPanel.svelte a titulní obrazovka.
 */
import { registerSW } from 'virtual:pwa-register';
import { nav, ui } from './nav.svelte.ts';

/** Událost, kterou Chrome a Edge nabízejí instalaci (ve standardních typech DOM zatím není). */
interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** Reaktivní stav aplikace: podpora, nová verze, offline, instalace. */
export const pwa = $state({
  /** Service worker v tomhle prohlížeči jde (ne u souboru otevřeného z disku). */
  supported: false,
  /** Na webu je nová verze hry, stačí ji načíst. */
  update: false,
  /** Hráč nabídku nové verze zatím odložil. */
  later: false,
  /** Novou verzi už načetla jiná karta, tahle ještě běží na staré a načte se v klidné chvíli. */
  stale: false,
  /** Celá hra je uložená v zařízení a poběží i bez internetu. */
  offline: false,
  /** Prohlížeč umí hru nainstalovat jedním tlačítkem (Chrome, Edge, Android). */
  canInstall: false,
  /** Hra běží jako nainstalovaná aplikace. */
  installed: false,
  /** iPhone nebo iPad: instaluje se ručně přes Sdílet → Přidat na plochu. */
  ios: false,
});

/** Schovaná nabídka instalace od prohlížeče (jde použít jen jednou). */
let installEvent: InstallPromptEvent | null = null;
/** Od registerSW: aktivuje čekající service worker a načte stránku znovu. */
let reloadToUpdate: (() => Promise<void>) | null = null;
/** Novou verzi chtěl hráč v téhle kartě: načte se hned, i kdyby na ni klepl uprostřed komnaty. */
let asked = false;
let started = false;

const HOUR = 60 * 60 * 1000;

/**
 * Jednou při startu: zjistí, jestli hra běží nainstalovaná, poslouchá nabídku instalace
 * a zaregistruje service worker (jen na zabezpečeném webu, ne ze souboru na disku).
 */
export function startPwa() {
  if (started || typeof window === 'undefined') return;
  started = true;
  pwa.supported = 'serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:';

  const standalone = matchMedia('(display-mode: standalone)');
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  pwa.installed = standalone.matches || iosStandalone;
  standalone.addEventListener('change', (e) => (pwa.installed = e.matches || iosStandalone));
  pwa.ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // Událost si jen schováme: prohlížeč dál ukazuje svou vlastní nabídku a hra má navíc tlačítko.
  addEventListener('beforeinstallprompt', (e) => {
    installEvent = e as InstallPromptEvent;
    pwa.canInstall = true;
  });
  addEventListener('appinstalled', () => {
    installEvent = null;
    pwa.canInstall = false;
    pwa.installed = true;
  });

  if (!pwa.supported) return;

  reloadToUpdate = registerSW({
    onNeedRefresh: () => (pwa.update = true),
    // Nová verze převzala hru. Přijde do všech otevřených karet, ne jen do té, kde ji hráč potvrdil.
    onNeedReload: () => {
      if (asked) return location.reload();
      // Nabídka se vrátí i po Později: kdo má spojený soubor s postupem, načte novou verzi až sám.
      Object.assign(pwa, { stale: true, update: true, later: false });
    },
    onOfflineReady: () => (pwa.offline = true),
    onRegisteredSW(_url, reg) {
      if (!reg) return;
      // Hra už byla uložená při některé z předchozích návštěv.
      if (reg.active) pwa.offline = true;
      // Kdo nechá nainstalovanou hru otevřenou celé dny, dozví se o nové verzi nejpozději do hodiny.
      setInterval(() => {
        if (navigator.onLine) reg.update().catch(() => {});
      }, HOUR);
    },
  });

  // Nainstalovaná hra si řekne o trvalé úložiště, aby prohlížeč postup nesmazal, když místo dochází.
  if (pwa.installed) navigator.storage?.persist?.().catch(() => {});
}

/** Otevře nabídku instalace prohlížeče. */
export async function install() {
  if (!installEvent) return;
  const event = installEvent;
  installEvent = null;
  pwa.canInstall = false;
  await event.prompt();
  const { outcome } = await event.userChoice;
  if (outcome === 'accepted') pwa.installed = true;
}

/** Načte novou verzi hry (postup je uložený v prohlížeči, nic se neztratí). */
export function applyUpdate() {
  pwa.update = false;
  asked = true;
  // Novou verzi už spustila jiná karta: stačí načíst stránku.
  if (pwa.stale) location.reload();
  else {
    void reloadToUpdate?.();
    // První návštěva: stránku ještě service worker neřídí, o převzetí se nedozví a sama by se nenačetla.
    if (!navigator.serviceWorker?.controller) setTimeout(() => location.reload(), 1000);
  }
}

/**
 * Má se karta, kterou předběhla jiná, načíst teď? Jen na mapě a na úvodní obrazovce bez otevřeného okna:
 * jinde by hráč přišel o rozehranou komnatu nebo otázky na schodech a učitel o načtenou třídu.
 */
export const calmForReload = (): boolean => (nav.screen.name === 'map' || nav.screen.name === 'title') && !ui.settingsOpen && !ui.kodexOpen;

/** Načte stránku, když na ni čeká nová verze a hráč zrovna nic nedělá. Volá ui/UpdateToast.svelte po každém přechodu. */
export function reloadWhenCalm() {
  if (pwa.stale && calmForReload()) location.reload();
}
