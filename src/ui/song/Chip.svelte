<!--
  Srdce, jak vypadá dnes: vlastní kresba procesoru (pouzdro s vývody a na něm křemíková destička se čtyřmi
  jádry, pamětí a řadičem). Jen obrázek, popis pro čtečku nese popisek vedle.
  Bez props. Použití: song/Epilogue.svelte.
-->
<script lang="ts">
  const PINS = Array.from({ length: 9 }, (_, k) => 22 + k * 9.5);
  const CORES = [
    [38, 38],
    [64, 38],
    [38, 58],
    [64, 58],
  ] as const;
</script>

<svg class="chip" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
  {#each PINS as p (p)}
    <path class="pin" d="M{p} 4V14M{p} 106V116M4 {p}H14M106 {p}H116" />
  {/each}
  <rect class="case" x="12" y="12" width="96" height="96" rx="5" />
  <circle class="mark" cx="20" cy="20" r="2.4" />
  <rect class="die" x="30" y="30" width="60" height="60" rx="1.5" />
  {#each CORES as [x, y], k (k)}
    <rect class="core" {x} {y} width="18" height="16" rx="1" />
    <path class="wire" d="M{x + 3} {y + 4}h12M{x + 3} {y + 8}h12M{x + 3} {y + 12}h7" />
  {/each}
  <path class="memory" d="M38 78h44M38 80.5h44M38 83h44M38 85.5h44" />
  <path class="bus" d="M60 34V88M34 56H86" />
</svg>

<style>
  .chip {
    width: 92px;
    height: 92px;
    overflow: visible;
  }
  .pin {
    stroke: var(--brass);
    stroke-width: 2.4;
    fill: none;
  }
  .case {
    fill: #1c2420;
    stroke: #3c4a42;
    stroke-width: 1.5;
  }
  .mark {
    fill: #6d7c72;
  }
  .die {
    fill: #4a3a5c;
    stroke: #d9b7ff;
    stroke-width: 0.8;
  }
  .core {
    fill: #7f5a34;
    stroke: #ffd98a;
    stroke-width: 0.8;
  }
  .wire,
  .memory {
    stroke: #ffd98a;
    stroke-width: 0.8;
    stroke-opacity: 0.75;
    fill: none;
  }
  .memory {
    stroke: #8fd4e8;
  }
  .bus {
    stroke: #f0e7d4;
    stroke-width: 1.2;
    stroke-opacity: 0.8;
    fill: none;
  }
</style>
