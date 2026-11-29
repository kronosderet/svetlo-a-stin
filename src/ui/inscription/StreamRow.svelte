<!--
  Plynoucí nápis: řada roste bez prázdných míst, ať není vidět, kolik krystalů přijde. Nový krystal
  přibude vpravo a starší se posunou o místo doleva (jejich váha se zdvojí). Zhaslé krystaly jsou
  jen tmavé kameny bez číslice: přečíst znovu nejdou. Svítit může jen nejnovější krystal.
  Props: passed (kolik zhaslo), on (nejnovější svítí), digits, label a newestLabel (texty pro čtečku).
  Použití: inscription/Inscription.svelte (úloha stream místo CrystalRow).
-->
<script lang="ts">
  import { flip } from 'svelte/animate';
  import { fly } from 'svelte/transition';
  import Crystal from '../Crystal.svelte';
  import { settings } from '../../game/settings.svelte.ts';

  interface Props {
    /** Kolik krystalů už zhaslo. */
    passed: number;
    /** Svítí nejnovější krystal? */
    on: boolean;
    digits: boolean;
    /** Celá řada pro čtečku (kolik zhaslo a co ukazuje nejnovější). */
    label: string;
    newestLabel: string;
  }

  let { passed, on, digits, label, newestLabel }: Props = $props();

  const m = $derived(settings.reducedMotion ? 0 : 1);
  /** Krystaly zleva v pořadí, jak přišly; poslední je nejnovější. */
  const slots = $derived(Array.from({ length: passed + 1 }, (_, k) => k));
  /** Obrys krystalu (stejný jako v Crystal.svelte), ze kterého je zhaslý kámen. */
  const OUTER = '50,4 94,46 94,114 50,156 6,114 6,46';
</script>

<div class="stream-wrap">
  <div class="stream" role="group" aria-label={label}>
    {#each slots as k (k)}
      <div class="slot" animate:flip={{ duration: 380 * m }} in:fly={{ x: 48, duration: 380 * m }}>
        {#if k === passed}
          <Crystal {on} weight={1} weightState="hidden" digit={digits} disabled label={newestLabel} onToggle={() => {}} />
        {:else}
          <span class="spent" aria-hidden="true">
            <svg viewBox="0 0 100 160" focusable="false"><polygon points={OUTER} /></svg>
          </span>
        {/if}
      </div>
    {/each}
  </div>
</div>

<style>
  .stream-wrap {
    width: 100%;
    container-type: inline-size;
  }
  /* Krystal stejně velký jako v osmibitové řadě CrystalRow (cqi = šířka .stream-wrap), ale nejvýš 11vh. */
  .stream {
    --crystal-w: min(104px, calc(70cqi / 8), 11vh);
    display: flex;
    justify-content: flex-end;
    align-items: flex-end;
    gap: 10px min(16px, 2cqi);
    width: min(100%, 440px);
    margin-inline: auto;
  }
  .slot {
    display: flex;
    align-items: flex-end;
  }
  /* Zhaslý kámen sedí zhruba ve výšce podstavce nejnovějšího krystalu (podstavec a řádek s číslicí pod ním). */
  .spent {
    display: block;
    width: max(18px, calc(var(--crystal-w) * 0.55));
    margin-bottom: calc(var(--crystal-w) * 0.32 + 34px);
    opacity: 0.6;
  }
  .spent svg {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }
  /* Přechod #gem-off je společný pro celou hru (GemDefs.svelte). */
  .spent polygon {
    fill: url(#gem-off);
    stroke: var(--umbra);
    stroke-width: 5;
    stroke-dasharray: 12 9;
    stroke-linejoin: round;
  }
</style>
