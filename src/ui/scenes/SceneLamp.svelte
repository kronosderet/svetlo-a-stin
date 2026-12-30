<!--
  Lampa ve výjevu patra: kulatá lucerna v mosazném kruhu jako na desce Brány (Board.svelte).
  Props: x a y (střed), r (poloměr), on, uid (předpona přechodů výjevu), halo (poloměr záře v násobku r).
  Použití: výjevy ve scenes/, vždy uvnitř FloorScene.svelte.
-->
<svelte:options namespace="svg" />

<script lang="ts">
  let { x, y, r = 12, on = false, uid, halo = 3.4 }: { x: number; y: number; r?: number; on?: boolean; uid: string; halo?: number } = $props();
</script>

{#if on}<circle cx={x} cy={y} r={r * halo} fill="url(#{uid}-halo)" />{/if}
<circle class="lamp" class:on cx={x} cy={y} {r} fill="url(#{uid}-lamp-{on ? 'on' : 'off'})" stroke-width={r * 0.16} />

<style>
  .lamp {
    stroke: #8a6a2a;
  }
  .lamp.on {
    stroke: #c99a3e;
  }
</style>
