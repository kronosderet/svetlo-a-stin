<!--
  Čtveřicový glyf Lumenitů: čtyři strany čtverce = čtyři bity.
  horní = 8, pravá = 4, dolní = 2, levá = 1. Rozsvícený střed (16) mají glyfy Síně Počtářů,
  kosočtverec uprostřed (32) glyfy Zahrady Bran, čtvereček s tečkou (48) glyfy Hlubiny Strojů
  tři řádky zápisu (64) glyfy Archivu Hlasů a srdce (80) glyfy Finále.
  Props: value (bity 0–3 strany, bity 4–6 znak patra, viz glyphBase v content/types.ts), size (px),
  label (pro čtečku; bez něj ozdoba).
  Použití: Echova řeč, kotouč a kolo, Kodex, mapa, schody, vítězná deska, souhrn, učitelská obrazovka.
-->
<script lang="ts">
  let { value, size = 24, label }: { value: number; size?: number; label?: string } = $props();

  const sides = [
    { bit: 3, d: 'M5 5H19' },
    { bit: 2, d: 'M19 5V19' },
    { bit: 1, d: 'M19 19H5' },
    { bit: 0, d: 'M5 19V5' },
  ];
  /** Znak patra uprostřed glyfu (glyphBase patra). */
  const sign = $derived(value & 112);
</script>

<svg
  class="glyph"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  role={label ? 'img' : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : 'true'}
  focusable="false"
>
  {#each sides as s (s.bit)}
    <path d={s.d} class:lit={((value >> s.bit) & 1) === 1} />
  {/each}
  {#if sign === 80}
    <path class="lit heart" d="M12 15.6L8.7 12.1A2 2 0 0 1 12 9.9A2 2 0 0 1 15.3 12.1Z" />
  {:else if sign === 64}
    <path class="lit script" d="M9.2 9.6H14.8M9.2 12H14.8M9.2 14.4H13" />
  {:else if sign === 48}
    <path class="lit gear" d="M9.4 9.4H14.6V14.6H9.4Z" />
    <circle class="lit hub" cx="12" cy="12" r="1" />
  {:else if sign === 32}
    <path class="lit diamond" d="M12 8.6L15.4 12L12 15.4L8.6 12Z" />
  {:else}
    <circle cx="12" cy="12" r={sign === 16 ? 2.6 : 1.6} class:lit={sign === 16} />
  {/if}
</svg>

<style>
  .glyph {
    flex: none;
    display: inline-block;
    overflow: visible;
  }
  path {
    stroke: var(--umbra);
    stroke-opacity: 0.4;
    stroke-width: 2.4;
    stroke-linecap: round;
    fill: none;
  }
  path.gear {
    stroke-width: 1.6;
    stroke-linejoin: round;
  }
  path.script {
    stroke-width: 1.3;
  }
  circle.hub {
    fill: var(--lumen);
  }
  path.heart {
    fill: var(--lumen);
    stroke-width: 1;
    stroke-linejoin: round;
  }
  path.diamond {
    fill: var(--lumen);
    stroke-width: 1.4;
  }
  path.lit {
    stroke: var(--lumen);
    stroke-opacity: 1;
    filter: drop-shadow(0 0 2px rgba(255, 217, 138, 0.7));
  }
  circle {
    fill: var(--umbra);
    opacity: 0.6;
  }
  circle.lit {
    fill: var(--lumen);
    opacity: 1;
    filter: drop-shadow(0 0 2px rgba(255, 217, 138, 0.7));
  }
</style>
