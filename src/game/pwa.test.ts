/**
 * Nová verze ve více kartách (KS-15, pwa.svelte.ts): karta, ve které ji hráč potvrdil, se načte hned,
 * ostatní počkají, až hráč odejde z komnaty na mapu. Service worker je tu náhrada: test sám ohlásí,
 * že nová verze převzala hru (onNeedReload), což workbox pošle do všech otevřených karet.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const sw = vi.hoisted(() => ({ options: null as null | { onNeedRefresh(): void; onNeedReload(): void }, activated: 0 }));
vi.mock('virtual:pwa-register', () => ({
  registerSW: (options: typeof sw.options) => {
    sw.options = options;
    return async () => void sw.activated++;
  },
}));

let reloads: number;
let pwa: typeof import('./pwa.svelte.ts');
let nav: typeof import('./nav.svelte.ts');

beforeEach(async () => {
  reloads = 0;
  sw.activated = 0;
  vi.stubGlobal('window', { isSecureContext: true, scrollTo: () => {} });
  vi.stubGlobal('navigator', { serviceWorker: { controller: {} }, userAgent: '', platform: '', maxTouchPoints: 0, onLine: true });
  vi.stubGlobal('location', { protocol: 'https:', reload: () => reloads++ });
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {} }));
  vi.stubGlobal('addEventListener', () => {});
  vi.resetModules();
  pwa = await import('./pwa.svelte.ts');
  nav = await import('./nav.svelte.ts');
  pwa.startPwa();
  sw.options!.onNeedRefresh();
});
afterEach(() => vi.unstubAllGlobals());

it('karta s rozehranou komnatou počká na odchod na mapu', () => {
  pwa.pwa.later = true;
  nav.go({ name: 'level', id: 'I-7' });
  sw.options!.onNeedReload();
  pwa.reloadWhenCalm();
  expect(reloads).toBe(0);
  // Další komnata, schody ani přehled třídy se nepřeruší také.
  for (const screen of [{ name: 'level', id: 'II-0' }, { name: 'stairs', act: 1 }, { name: 'teacher' }, { name: 'worksheet', act: 0 }] as const) {
    nav.go(screen);
    pwa.reloadWhenCalm();
  }
  expect(reloads).toBe(0);
  nav.go({ name: 'map' });
  nav.ui.settingsOpen = true;
  pwa.reloadWhenCalm();
  expect(reloads).toBe(0);
  nav.ui.settingsOpen = false;
  // Nabídka je zpátky, i když ji hráč předtím odložil (karta se spojeným souborem se sama nenačte).
  expect(pwa.pwa).toMatchObject({ update: true, later: false });
  pwa.reloadWhenCalm();
  expect(reloads).toBe(1);
});

it('karta, ve které hráč novou verzi potvrdil, se načte hned', () => {
  nav.go({ name: 'level', id: 'I-7' });
  pwa.applyUpdate();
  expect([sw.activated, reloads]).toEqual([1, 0]);
  sw.options!.onNeedReload();
  expect(reloads).toBe(1);
});

it('první návštěva: stránku service worker neřídí a o převzetí se nedozví, načte se proto sama', () => {
  vi.useFakeTimers();
  (navigator.serviceWorker as { controller: unknown }).controller = null;
  pwa.applyUpdate();
  expect([sw.activated, reloads]).toEqual([1, 0]);
  vi.advanceTimersByTime(1500);
  expect(reloads).toBe(1);
  vi.useRealTimers();
});

it('tlačítko Načíst funguje i v kartě, kterou jiná předběhla', () => {
  nav.go({ name: 'level', id: 'I-7' });
  sw.options!.onNeedReload();
  pwa.applyUpdate();
  expect([sw.activated, reloads]).toEqual([0, 1]);
});

it('bez nové verze se nic nenačítá', () => {
  nav.go({ name: 'map' });
  pwa.reloadWhenCalm();
  expect(reloads).toBe(0);
});
