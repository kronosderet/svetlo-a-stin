<!--
  Kniha rozkazů: který levý glyf je který stroj a co udělá s pravým glyfem n. Ukazuje jen rozkazy, které už
  hráč zná (Ticho a Znovu přibudou ve F-3). Na telefonu jsou řádky zkrácené a ve dvou sloupcích.
  Props: ops (rozkazy v knize). Použití: song/Song.svelte.
-->
<script lang="ts">
  import Glyph from '../Glyph.svelte';
  import { OPS, type Op } from '../../core/puzzles/song';
  import { BOOK } from '../../game/words/songWords';
  import { tr } from '../../i18n';

  let { ops }: { ops: readonly Op[] } = $props();
</script>

<section class="book parchment" aria-label={tr('Kniha rozkazů')}>
  <h3>{tr('Kniha rozkazů')}</h3>
  <dl>
    {#each ops as op (op)}
      {@const glyph = OPS.indexOf(op)}
      <div>
        <dt>
          <Glyph value={glyph} size={20} /> <code>{op === 'silence' ? '00' : `${glyph}n`}</code> <strong class="wide">{BOOK[op].name}</strong><strong class="narrow">{BOOK[op].short}</strong>
        </dt>
        <dd>{BOOK[op].what}</dd>
      </div>
    {/each}
  </dl>
</section>

<style>
  .book {
    width: 340px;
    max-width: 100%;
    padding: 10px 14px 12px;
    border-radius: 4px;
    color: var(--ink);
  }
  h3 {
    margin: 0 0 6px;
    font-size: var(--fs-md);
    color: var(--ink);
    text-align: center;
  }
  dl {
    margin: 0;
  }
  dl div {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 3px 0;
    border-top: 1px dashed var(--line);
  }
  dt {
    display: flex;
    align-items: center;
    gap: 7px;
    flex: 0 0 9.2em;
  }
  dd {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--ink-muted);
  }
  code {
    font-family: var(--font-mono);
    font-weight: 700;
  }
  .narrow {
    display: none;
  }
  @media (max-width: 560px) {
    dl {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0 10px;
    }
    dt {
      flex: 1;
      font-size: var(--fs-sm);
    }
    dd,
    .wide {
      display: none;
    }
    .narrow {
      display: inline;
    }
  }
</style>
