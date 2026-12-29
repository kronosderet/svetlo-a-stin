/**
 * Autorství a licence hry: na jednom místě pro titulní obrazovku, Nastavení i dokumentaci.
 * Čtou ho ui/screens/Title.svelte a ui/SettingsPanel.svelte.
 */

import { lang } from '../i18n';

/** Autor hry. */
export const AUTHOR = 'Jakub Kotyza';
/** Kontakt na autora (odkaz v Nastavení). */
export const CONTACT = 'kotyza.jakub@centrum.cz';
/** Rok v řádku autorství. */
export const YEAR = 2026;
/** Zkratka licence. */
export const LICENSE_NAME = 'CC BY-NC-SA 4.0';
/** Plné znění licence v jazyce hry. */
export const LICENSE_URL = `https://creativecommons.org/licenses/by-nc-sa/4.0/deed.${lang}`;

/** Verze hry pro lidi: 0.4.0-alpha → „0.4 alpha“ (verze se mění jen v package.json). */
export function versionLabel(v: string): string {
  const [num, tag] = v.split('-');
  const short = num.replace(/\.0$/, '');
  return tag ? `${short} ${tag}` : short;
}

/** Verze z package.json, kterou do buildu vloží vite.config.ts (__APP_VERSION__); v testech 0.0.0. */
export const VERSION = versionLabel(typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '0.0.0');
