// Typy prostředí pro TypeScript: soubory .svelte, importy Vite (?raw, assets), virtuální modul
// vite-plugin-pwa a globální konstanty, které doplní vite.config.ts (define).
/// <reference types="svelte" />
/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/vanillajs" />

/** Verze hry z package.json (doplní ji Vite při sestavení). */
declare const __APP_VERSION__: string;
