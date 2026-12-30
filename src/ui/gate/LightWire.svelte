<!--
  Světlo ve vodiči (uvnitř SVG desky): rozběhne se od zdroje k cíli, až na něj přijde řada. Záři dělá širší
  průsvitný tah, ne filtr. Prvek je na desce, jen když vodičem světlo teče, takže se tok přehraje při každém
  rozsvícení; při omezeném pohybu je vodič rozsvícený hned.
  Props: d (dráha od zdroje), at (kdy tok začne, ms), pace (jak dlouho vodičem teče, ms).
  Použití: Board.svelte, machine/MachineBoard.svelte.
-->
<svelte:options namespace="svg" />

<script lang="ts">
  let { d, at, pace }: { d: string; at: number; pace: number } = $props();
</script>

<g class="light" style:--at="{at}ms" style:--pace="{pace}ms">
  <path class="glow" {d} pathLength="100" />
  <path class="flow" {d} pathLength="100" />
</g>

<style>
  path {
    fill: none;
    stroke-linecap: round;
    /* Mezera delší než dráha: další dílek by na jejím konci udělal svítící tečku dřív, než světlo dojde. */
    stroke-dasharray: 100 200;
    animation: flow var(--pace) linear var(--at) both;
  }
  .glow {
    stroke: rgba(242, 193, 78, 0.28);
    stroke-width: 9;
  }
  .flow {
    stroke: var(--lumen);
    stroke-width: 3.5;
  }
  @keyframes flow {
    from {
      stroke-dashoffset: 101;
    }
    to {
      stroke-dashoffset: 0;
    }
  }
</style>
