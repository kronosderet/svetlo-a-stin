<!--
  Kořen hry. Přepíná obrazovky podle nav.screen (src/game/nav.svelte.ts): titul, mapa, komnata,
  Strážce schodů, Shrnutí patra, přehled třídy a pracovní list. Kolem nich drží vrstvy, které žijí
  napříč obrazovkami: pozadí chrámu, definice drahokamů pro SVG, Kodex, Nastavení, nabídku nové
  verze a přechod dveří. Obrazovku mění jen go() z nav, ne tento soubor.
-->
<script lang="ts">
  import { nav } from './game/nav.svelte.ts';
  import { onMount, untrack } from 'svelte';
  import { doors } from './game/doors.svelte.ts';
  import { watchFrameRate } from './game/perf';
  import { startPwa } from './game/pwa.svelte.ts';
  import { saveSettings, settings } from './game/settings.svelte.ts';
  import Background from './ui/Background.svelte';
  import GemDefs from './ui/GemDefs.svelte';
  import KodexPanel from './ui/KodexPanel.svelte';
  import SettingsPanel from './ui/SettingsPanel.svelte';
  import UpdateToast from './ui/UpdateToast.svelte';
  import DoorTransition from './ui/DoorTransition.svelte';
  import Title from './ui/screens/Title.svelte';
  import MapScreen from './ui/screens/MapScreen.svelte';
  import Level from './ui/screens/Level.svelte';
  import TeacherScreen from './ui/screens/TeacherScreen.svelte';
  import SummaryScreen from './ui/screens/SummaryScreen.svelte';
  import StairsScreen from './ui/screens/StairsScreen.svelte';
  import WorksheetScreen from './ui/screens/WorksheetScreen.svelte';

  /** Jak dlouho se nová obrazovka rozsvěcuje. */
  const SCREEN_IN_MS = 160;

  // Nastavení se promítne do atributů na <html>: na data-motion a data-lite visí globální
  // pravidla v app.css (vypnuté animace, úsporná grafika) i styly jednotlivých komponent.
  $effect(() => {
    document.documentElement.dataset.motion = settings.reducedMotion ? 'reduced' : 'full';
    document.documentElement.dataset.lite = settings.lite ? 'on' : 'off';
  });

  // Nová obrazovka se rozsvítí místo tvrdého střihu. Na nic se nečeká a mezi komnatami přechod dělají dveře.
  let app: HTMLElement | undefined = $state();
  $effect(() => {
    void nav.screen;
    untrack(() => {
      if (doors.phase === 'idle' && !settings.reducedMotion) app?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SCREEN_IN_MS, easing: 'ease-out' });
    });
  });

  // Uložení hry do zařízení (offline), instalace na plochu a nabídka nových verzí.
  onMount(startPwa);

  // Trhá-li se hra (pomalý školní počítač), zapne si úspornou grafiku sama. Ruční volba má přednost.
  onMount(() => {
    if (settings.lite || settings.liteSet) return;
    return watchFrameRate(() => {
      settings.lite = true;
      settings.liteAuto = true;
      saveSettings();
    });
  });
</script>

<GemDefs />
<Background />

<main class="app" bind:this={app}>
  {#if nav.screen.name === 'title'}
    <Title />
  {:else if nav.screen.name === 'map'}
    <MapScreen />
  {:else if nav.screen.name === 'level'}
    <!-- Klíč s run: nový pokus o stejnou komnatu ji postaví od nuly, s novou hrou a novým losem. -->
    {#key `${nav.screen.id}:${nav.screen.run ?? 0}`}
      <Level id={nav.screen.id} />
    {/key}
  {:else if nav.screen.name === 'teacher'}
    <TeacherScreen />
  {:else if nav.screen.name === 'summary'}
    <SummaryScreen act={nav.screen.act} />
  {:else if nav.screen.name === 'stairs'}
    {#key nav.screen.act}
      <StairsScreen act={nav.screen.act} />
    {/key}
  {:else if nav.screen.name === 'worksheet'}
    {#key nav.screen.act}
      <WorksheetScreen act={nav.screen.act} />
    {/key}
  {/if}
</main>

<KodexPanel />
<SettingsPanel />
<UpdateToast />
<DoorTransition />

<style>
  .app {
    position: relative;
    z-index: 1;
    min-height: 100dvh;
    /* Záře krystalů a pulzy oltáře smí přesahovat, ale nesmí roztáhnout stránku do strany. */
    overflow-x: clip;
  }
</style>
