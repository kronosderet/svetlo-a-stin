<!--
  Zápisník badatele: pergamen vedle krystalů, kam se zapisuje každé správné číslo moderním
  zápisem (dvojkově, rozklad na váhy, šestnáctkově nebo se změněnými krystaly). Spojuje hru
  se školním zápisem. Deska ho ukáže jen v komnatách s presentation.ledger (content/types.ts).
  Props: values (zapsaná čísla), bits, mode, start, empty.
  Použití: Altar, Inscription.
-->
<script lang="ts">
  import { fade } from 'svelte/transition';
  import { isBitSet, notationParts, toBinaryString, toHex } from '../core/bits';
  import { settings } from '../game/settings.svelte.ts';
  import { tr } from '../i18n';

  interface Props {
    /** Čísla k zápisu, v pořadí, jak je hráč složil. */
    values: number[];
    /** Délka dvojkového zápisu (úvodní nuly se píšou). */
    bits: number;
    /**
     * sum = rozklad na váhy; flips = červeně krystaly, které se proti předchozímu číslu změnily;
     * hex = čtveřice zvlášť a jejich glyfy šestnáctkově.
     */
    mode?: 'sum' | 'flips' | 'hex';
    /** Výchozí hodnota pro porovnání v režimu flips. */
    start?: number;
    /** Text prázdného zápisníku, dokud hráč nic nesložil. */
    empty: string;
  }

  let { values, bits, mode = 'sum', start = 0, empty }: Props = $props();

  // Násobitel délky animací: 0 při omezeném pohybu (stejný vzor jako v ostatních komponentách).
  const m = $derived(settings.reducedMotion ? 0 : 1);
  const positions = $derived(Array.from({ length: bits }, (_, k) => bits - 1 - k));
</script>

<!-- Zápisník badatele: moderní zápis na papíře. -->
<aside class="ledger parchment" class:blank={values.length === 0} aria-label={tr('Zápisník')}>
  <h2>{tr('Zápisník')}</h2>
  <p class="sub">{mode === 'flips' ? tr('změněné krystaly červeně') : tr('moderní zápis')}</p>
  {#if values.length === 0}
    <p class="empty">{empty}</p>
  {/if}
  <ol>
    {#each values as v, k (k)}
      {@const n = notationParts(v, bits)}
      <li in:fade={{ duration: 500 * m }}>
        {#if mode === 'hex'}
          {@const bin = toBinaryString(v, bits)}
          <span class="bin">{bin.match(/.{1,4}/g)?.join(' ')}<sub>2</sub></span>
          <span class="op">=</span>
          <span class="terms">{toHex(v, Math.ceil(bits / 4))}<sub>16</sub></span>
          <span class="tail"><span class="op">=</span> <span class="val">{v}</span></span>
        {:else if mode === 'flips'}
          {@const prev = k === 0 ? start : values[k - 1]}
          <span class="flips" aria-label={tr`${n.binary}, změněno ${positions.filter((i) => isBitSet(v ^ prev, i)).length}`}>
            {#each positions as i (i)}<span class:flip={isBitSet(v ^ prev, i)}>{isBitSet(v, i) ? 1 : 0}</span>{/each}<sub>2</sub>
          </span>
          <span class="tail"><span class="op">=</span> <span class="val">{v}</span></span>
        {:else}
          <span class="bin">{n.binary}<sub>2</sub></span>
          <span class="op">=</span>
          {#if n.terms.length > 1}
            <span class="terms">{n.terms.join(' + ')}</span>
          {/if}
          <span class="tail">{#if n.terms.length > 1}<span class="op">=</span> {/if}<span class="val">{n.value}</span></span>
        {/if}
      </li>
    {/each}
  </ol>
</aside>

<style>
  .ledger {
    align-self: center;
    min-height: 210px;
    padding: 18px 20px 20px;
    border-radius: 4px;
    transform: rotate(0.6deg);
  }
  .ledger.blank {
    min-height: 0;
  }
  h2 {
    margin: 0;
    font-size: var(--fs-lg);
    color: var(--ink);
  }
  .sub {
    margin: 0 0 10px;
    font-family: var(--font-body);
    font-style: italic;
    font-size: var(--fs-sm);
    color: var(--ink-muted);
  }
  .empty {
    margin: 0;
    font-size: var(--fs-sm);
  }
  .blank .sub {
    color: inherit;
  }
  ol {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
    font-family: var(--font-mono);
    font-size: var(--fs-md);
  }
  li {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding-bottom: 6px;
    border-bottom: 1px dashed rgba(92, 74, 51, 0.35);
  }
  .bin {
    font-weight: 700;
    color: var(--ink-red);
  }
  sub {
    font-size: 0.7em;
    color: var(--ink-muted);
  }
  .flips {
    letter-spacing: 0.06em;
    color: var(--ink-muted);
  }
  .flip {
    font-weight: 700;
    color: var(--ink-red);
    text-decoration: underline;
    text-decoration-thickness: 2px;
    text-underline-offset: 3px;
  }
  .op,
  .terms {
    color: var(--ink-muted);
  }
  .val {
    font-weight: 700;
    color: var(--ink);
  }
  .tail {
    display: inline-flex;
    gap: 8px;
    white-space: nowrap;
  }

  @media (max-width: 880px) {
    .ledger {
      min-height: 0;
      transform: none;
    }
  }
</style>
