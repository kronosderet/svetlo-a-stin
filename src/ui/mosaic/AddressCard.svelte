<!--
  Police Archivu s adresou: nahoře štítek s číslem police (adresa), dole co na ní leží (písmeno a číslo
  další police). Adresa a obsah mají jiný tvar i barvu, protože jejich záměna je hlavní chyba komnaty.
  Props: shelf. Použití: mosaic/Walk.svelte, mosaic/Choice.svelte.
-->
<script lang="ts">
  import { toHex } from '../../core/bits';
  import { tr } from '../../i18n';
  import type { AddressShelf } from '../../core/puzzles/mosaic';

  let { shelf }: { shelf: AddressShelf } = $props();
</script>

<span class="card">
  <span class="at">{toHex(shelf.at, 2)}</span>
  <span class="inside">
    <span class="char">{shelf.char ?? ''}</span>
    <span class="next">{shelf.next === undefined ? tr('konec') : `▸ ${toHex(shelf.next, 2)}`}</span>
  </span>
</span>

<style>
  .card {
    display: flex;
    flex-direction: column;
    width: 78px;
    font-family: var(--font-mono);
    font-weight: 700;
  }
  /* Mosazný štítek na hraně police. */
  .at {
    align-self: center;
    padding: 1px 12px;
    border-radius: 4px 4px 0 0;
    background: linear-gradient(180deg, #d9b36c, #a87c36);
    color: var(--cell-on-ink);
    font-size: var(--fs-sm);
  }
  .inside {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 40px;
    border: 1px solid rgba(255, 236, 200, 0.22);
    border-bottom: 5px solid #6b4a26;
    border-radius: 4px;
    background: rgba(10, 7, 4, 0.5);
    color: var(--text);
  }
  .char:not(:empty) {
    font-size: var(--fs-lg);
  }
  .next {
    font-size: var(--fs-sm);
    color: var(--address);
  }
</style>
