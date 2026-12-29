<!--
  Chůze po policích Archivu (Mozaika, úloha walk): šestnáct polic s adresami. Hráč stojí na jedné z nich
  a dotkne se té, kam ho posílá číslo, které na ní leží. Nad policemi se skládá slovo.
  Props: game, task, board. Použití: mosaic/Mosaic.svelte.
-->
<script lang="ts">
  import AddressCard from './AddressCard.svelte';
  import { toHex } from '../../core/bits';
  import { lettersOn, type MosaicState, type WalkTask } from '../../core/puzzles/mosaic';
  import { shelfWords } from '../../game/words/mosaicWords';
  import type { MosaicGame } from '../../game/archetypes/mosaicGame.svelte.ts';
  import { tr } from '../../i18n';

  let { game, task, board }: { game: MosaicGame; task: WalkTask; board: MosaicState } = $props();

  const hint = $derived(game.hintTarget);
  const here = $derived(board.trail[board.trail.length - 1]);
  const word = $derived(lettersOn(task, board.trail));
</script>

<div class="walk">
  <p class="word" role="status"><span class="visually-hidden">{tr('Zatím přečteno:')} </span>{word || '·'}</p>
  <div class="shelves" role="group" aria-label={tr('Police Archivu')}>
    {#each task.shelves as s, k (s.at)}
      {@const marked = !!hint && 'shelf' in hint && hint.shelf === k}
      <button
        type="button"
        class="shelf"
        class:here={s.at === here}
        class:been={s.at !== here && board.trail.includes(s.at)}
        class:wrong={board.tried.includes(k)}
        class:highlight={marked}
        aria-current={s.at === here ? 'location' : undefined}
        aria-label="{tr`Police ${toHex(s.at, 2)}`}: {shelfWords(s)}{s.at === here ? tr(', tady stojíš') : ''}{marked ? tr(', ukázka kroku') : ''}"
        disabled={(!game.playing && !game.free) || board.tried.includes(k)}
        onclick={() => game.go(k)}
      >
        <AddressCard shelf={s} />
      </button>
    {/each}
  </div>
</div>

<style>
  .walk {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
  .word {
    min-height: 1.3em;
    margin: 0;
    font-family: var(--font-mono);
    font-size: var(--fs-xl);
    font-weight: 700;
    letter-spacing: 0.18em;
    color: var(--lumen);
  }
  .shelves {
    display: grid;
    grid-template-columns: repeat(4, auto);
    gap: 10px 14px;
  }
  .shelf {
    padding: 4px;
    border: 0;
    border-radius: 8px;
    background: none;
    font: inherit;
    cursor: pointer;
  }
  .shelf:disabled {
    cursor: default;
  }
  .shelf:hover:not(:disabled) {
    background: rgba(242, 193, 78, 0.12);
  }
  .here {
    background: rgba(242, 193, 78, 0.24);
    box-shadow: 0 0 0 2px var(--lumen), 0 0 18px rgba(255, 210, 130, 0.4);
  }
  .been {
    background: rgba(242, 193, 78, 0.1);
  }
  .wrong {
    opacity: 0.45;
  }
  .shelf:focus-visible,
  .highlight {
    outline: 3px solid #fff6dc;
    outline-offset: 2px;
  }
  @media (max-width: 480px) {
    .shelves {
      gap: 6px 0;
    }
    .shelf {
      padding: 3px 2px;
    }
  }
</style>
