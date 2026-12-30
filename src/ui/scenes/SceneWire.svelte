<!--
  Světlovod ve výjevu patra: drážka v kameni a v ní světlo, jako na desce Brány. Tmavý je jen drážka.
  Záři dělají dva širší průhledné tahy místo filtru.
  Props: d (cesta), on (teče jím světlo), w (šířka drážky).
  Použití: výjevy ve scenes/.
-->
<svelte:options namespace="svg" />

<script lang="ts">
  let { d, on = false, w = 8 }: { d: string; on?: boolean; w?: number } = $props();
</script>

<g class:on style:--w={w}>
  <path class="groove" {d} />
  {#if on}<path class="glow" {d} />{/if}
  <path class="flow" {d} />
</g>

<style>
  path {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .groove {
    stroke: rgba(8, 5, 3, 0.75);
    stroke-width: calc(var(--w) * 1px);
  }
  .flow {
    stroke: rgba(170, 150, 122, 0.4);
    stroke-width: calc(var(--w) * 0.4px);
  }
  .glow {
    stroke: rgba(255, 200, 110, 0.26);
    stroke-width: calc(var(--w) * 1.7px);
  }
  .on .flow {
    stroke: #ffd98a;
  }
</style>
