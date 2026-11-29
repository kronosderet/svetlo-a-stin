/**
 * Nastavení Svelte: vitePreprocess přeloží <script lang="ts"> v komponentách. Čte ho
 * @sveltejs/vite-plugin-svelte (build i testy) a svelte-check.
 */
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default {
  preprocess: vitePreprocess(),
};
