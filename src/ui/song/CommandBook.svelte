<!--
  Kniha rozkazů: který levý glyf je který stroj a co udělá s pravým glyfem n. Ukazuje jen rozkazy, které už
  hráč zná (Ticho a Znovu přibudou ve F-3, do té doby kniha řekne, že poslední list drží zavřený). Dole
  připomene přetečení: Srdce má jen čtyři krystaly. Na telefonu jsou řádky zkrácené a ve dvou sloupcích.
  Props: ops (rozkazy v knize), closed (poslední list se ještě neotevřel). Použití: song/Song.svelte.
-->
<script lang="ts">
  import Glyph from '../Glyph.svelte';
  import { OPS, type Op } from '../../core/puzzles/song';
  import { BOOK } from '../../game/words/songWords';
  import { tr } from '../../i18n';

  let { ops, closed = false }: { ops: readonly Op[]; closed?: boolean } = $props();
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
  <p class="foot">{tr('Co se nevejde, přeteče.')}</p>
  {#if closed}<p class="foot closed">{tr('Poslední list knihy je slepený.')}</p>{/if}
</section>

<style>
  .book {
    width: 320px;
    max-width: 100%;
    padding: 8px 14px 8px;
    border-radius: 4px;
    color: var(--ink);
  }
  .foot {
    margin: 0;
    padding: 5px 0 0;
    border-top: 1px dashed var(--line);
    font-size: var(--fs-sm);
    font-weight: 700;
    text-align: center;
  }
  .closed {
    padding-top: 2px;
    border: 0;
    font-weight: 400;
    font-style: italic;
    color: var(--ink-muted);
  }
  h3 {
    margin: 0 0 4px;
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
    padding: 2px 0;
    border-top: 1px dashed var(--line);
  }
  dt {
    display: flex;
    align-items: center;
    gap: 6px;
    flex: 0 0 8em;
  }
  dd {
    margin: 0;
    font-size: var(--fs-sm);
    line-height: 1.3;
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
