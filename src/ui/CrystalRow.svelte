<!--
  Řada krystalů, na které hráč klepe (hlavní ovladač Oltáře, Nápisu, Přílivu a Masky).
  Rozmístí krystaly podle šířky místa (osm se v úzkém místě zalomí na dvě čtveřice) a každému
  předá stav, váhu a popisek pro čtečku. Bity drží herní stav, řada jen hlásí klepnutí přes onToggle.
  Props: bits, mask, weightState, digits, disabled, label, crystalLabel, onToggle; volitelně
  weightOf, sizes, highlight, celebrate.
  Použití: Altar, Inscription, Tide, Mask.
-->
<script lang="ts" module>
  /** Váha pod krystalem: hidden = žádná, unknown = otazník (hráč ji teprve objeví), known = číslo. */
  export type WeightState = 'hidden' | 'unknown' | 'known';
</script>

<script lang="ts">
  import Crystal from './Crystal.svelte';
  import { isBitSet } from '../core/bits';

  interface Props {
    /** Počet krystalů. */
    bits: number;
    /** Které krystaly svítí (bit 0 je vpravo). */
    mask: number;
    /** Jak ukázat váhu krystalu i (podle toho, co už hráč v komnatě objevil). */
    weightState: (i: number) => WeightState;
    /** Váha pod krystalem, když je vidět (glyfy ji počítají po čtveřicích: 8, 4, 2, 1). */
    weightOf?: (i: number) => number;
    /** weighted = vyšší řád je větší krystal (rané komnaty Oltáře, viz Presentation.sizes). */
    sizes?: 'equal' | 'weighted';
    /** Pod krystaly ukázat číslice 0/1. */
    digits: boolean;
    /** Krystal, na který ukazuje ukázka kroku (index bitu, game.hintTarget), nebo null. */
    highlight?: number | null;
    disabled: boolean;
    /** Oslava po otevření komnaty: krystaly zleva postupně poskočí, rozsvícené vyšlou sloup světla. */
    celebrate?: boolean;
    /** Popisek skupiny pro čtečku. */
    label: string;
    /** Popisek krystalu: i = index bitu, k = pořadí zleva. */
    crystalLabel: (i: number, k: number) => string;
    onToggle: (i: number) => void;
  }

  let {
    bits,
    mask,
    weightState,
    weightOf = (i: number) => 2 ** i,
    sizes = 'equal',
    digits,
    highlight = null,
    disabled,
    celebrate = false,
    label,
    crystalLabel,
    onToggle,
  }: Props = $props();

  // Pořadí bitů zleva: nejvyšší řád první, jak se číslo čte.
  const positions = $derived(Array.from({ length: bits }, (_, k) => bits - 1 - k));

  /** Velikost krystalu u sizes = 'weighted': nejnižší řád 64 %, nejvyšší plná velikost. */
  function scaleFor(i: number): number {
    if (sizes === 'equal' || bits === 1) return 1;
    return 0.64 + 0.36 * (i / (bits - 1));
  }
</script>

<!-- Velikost krystalů se řídí šířkou místa, ne okna: osm krystalů se vejde i vedle zápisníku. -->
<div class="row" class:byte={bits >= 7}>
  <div class="crystals" role="group" aria-label={label} style:--n={bits}>
    {#each positions as i, k (i)}
      <Crystal
        on={isBitSet(mask, i)}
        weight={weightOf(i)}
        weightState={weightState(i)}
        scale={scaleFor(i)}
        digit={digits}
        highlight={highlight === i}
        {disabled}
        {celebrate}
        delay={k * 90}
        label={crystalLabel(i, k)}
        onToggle={() => onToggle(i)}
      />
    {/each}
  </div>
</div>

<style>
  .row {
    width: 100%;
    container-type: inline-size;
  }
  /* --crystal-vh: kolik z výšky okna smí krystal zabrat (Oltář má na nízké obrazovce místa víc). */
  .crystals {
    --per-row: var(--n);
    --crystal-w: min(104px, calc(70cqi / var(--per-row)), var(--crystal-vh, 11vh));
    display: grid;
    grid-template-columns: repeat(var(--per-row), auto);
    justify-content: center;
    align-items: end;
    gap: 12px min(22px, 2.4cqi);
  }
  /* Oktáva (bajt) se čte po čtveřicích: mezi nimi je větší mezera. */
  .byte .crystals > :global(:nth-child(5)) {
    margin-left: min(28px, 3cqi);
  }
  /* Osm krystalů v řadě se vejde i vedle kotoučů; po čtveřicích pod sebou až na úzkém místě. */
  @container (max-width: 480px) {
    .byte .crystals {
      --per-row: 4;
      /* Dvě čtveřice pod sebou: menší krystaly, aby se řady vešly i na nízkou obrazovku. */
      --crystal-w: min(104px, calc(70cqi / 4), 7.5vh);
    }
    .byte .crystals > :global(:nth-child(5)) {
      margin-left: 0;
    }
  }
</style>
