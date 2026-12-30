/**
 * Nastavení testů (Vitest): všechny soubory *.test.ts ve src/, v Node, bez prohlížeče. Odděleně
 * od vite.config.ts: bez PWA a bez __APP_VERSION__ (content/about.ts v testech ukáže 0.0.0).
 */
import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  // Hry (src/game/archetypes/*.svelte.ts) stojí na runách Svelte. Test „hraj jen podle ukázky“ je hraje přímo,
  // ať hlídá skutečné ukázky kroku a stupně nápovědy, ne jejich opis.
  plugins: [svelte()],
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
    // Odehrát patro trvá na vytíženém stroji i přes výchozích 5 s a nasazení by zastavila náhoda, ne chyba.
    testTimeout: 30_000,
    // Test kontrastu (roomUi.test.ts) čte barvy z app.css, ostatní styly testy nepotřebují.
    css: { include: [/app\.css/] },
  },
});
