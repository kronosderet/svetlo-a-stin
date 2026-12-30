<!--
  Krystal ve výjevu patra: stejný tvar a přechody (#gem-on, #gem-off) jako Gem.svelte, jen kreslený rovnou
  do SVG výjevu. Svítí = 1. Záři dělá přechod kolem něj, ne filtr.
  Props: x a y (střed), h (výška), on, uid (předpona přechodů výjevu), halo (velikost záře proti krystalu).
  Použití: výjevy ve scenes/, vždy uvnitř FloorScene.svelte.
-->
<svelte:options namespace="svg" />

<script lang="ts">
  let { x, y, h = 32, on = false, uid, halo = 34 }: { x: number; y: number; h?: number; on?: boolean; uid: string; halo?: number } = $props();
</script>

<g class:on transform="translate({x} {y}) scale({h / 32})">
  {#if on}<circle r={halo} fill="url(#{uid}-halo)" />{/if}
  <polygon points="0,-14.5 8.5,-7 8.5,7 0,14.5 -8.5,7 -8.5,-7" />
  <path d="M0 -14.5V-8M8.5 -7L4 -5M8.5 7L4 5M0 14.5V8M-8.5 7L-4 5M-8.5 -7L-4 -5" />
</g>

<style>
  polygon {
    fill: url(#gem-off);
    stroke: var(--umbra);
    stroke-width: 1.6;
    stroke-linejoin: round;
  }
  path {
    fill: none;
    stroke: var(--umbra);
    stroke-opacity: 0.35;
  }
  .on polygon {
    fill: url(#gem-on);
    stroke: #ffe9b0;
  }
  .on path {
    stroke: #fff6dc;
    stroke-opacity: 0.55;
  }
</style>
