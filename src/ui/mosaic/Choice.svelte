<!--
  Předpověď nebo rozhodnutí (Mozaika, úloha choice): otázka s ukázkou a karty možností. Špatná karta se
  přeškrtne a hráč zkouší dál. Každá možnost má popisek slovy, ukázka sama nikdy nenese informaci navíc.
  Props: game, task, board, done. Použití: mosaic/Mosaic.svelte.
-->
<script lang="ts">
  import Picture from './Picture.svelte';
  import AddressCard from './AddressCard.svelte';
  import WaveView from './WaveView.svelte';
  import { hexColor, measure } from '../../core/media';
  import type { ChoiceTask, ChoiceView, MosaicState } from '../../core/puzzles/mosaic';
  import type { MosaicGame } from '../../game/archetypes/mosaicGame.svelte.ts';
  import { tr } from '../../i18n';

  let { game, task, board, done }: { game: MosaicGame; task: ChoiceTask; board: MosaicState; done: boolean } = $props();

  const hint = $derived(game.hintTarget);
</script>

{#snippet view(v: ChoiceView, big: boolean)}
  {#if v.kind === 'color'}
    <span class="swatch" class:big style:background={hexColor(v.value)}></span>
  {:else if v.kind === 'wave'}
    <WaveView wave={v.wave} heights={v.count ? measure(v.wave, v.count, 16) : []} levels={16} width={big ? 300 : 170} height={big ? 110 : 70} />
  {:else if v.kind === 'shelves'}
    <span class="cards">{#each v.shelves as s (s.at)}<AddressCard shelf={s} />{/each}</span>
  {:else}
    <Picture cells={v.cells} width={v.width} rgb={v.kind === 'colors'} size={v.cells.length === v.width ? v.width * (big ? 20 : 12) : big ? 150 : 132} dots={v.cells.length === v.width} />
  {/if}
{/snippet}

<div class="choice">
  {#if task.show}
    <div class="show">
      {#if task.show.kind === 'code'}<span class="code">{task.show.text}</span>{:else}{@render view(task.show, true)}{/if}
    </div>
  {/if}
  <div class="options">
    {#each task.options as o, k (k)}
      {@const marked = !!hint && 'option' in hint && hint.option === k}
      <button
        type="button"
        class="option stone"
        class:wrong={board.tried.includes(k)}
        class:right={done && k === task.correct}
        class:highlight={marked}
        disabled={!game.playing || board.tried.includes(k)}
        onclick={() => game.pick(k)}
      >
        {#if o.view}<span aria-hidden="true">{@render view(o.view, false)}</span>{/if}
        <span class="label">{o.label}</span>
        {#if o.note}<span class="note">{o.note}</span>{/if}
        {#if board.tried.includes(k)}<span class="visually-hidden">{tr('(nesprávně)')}</span>{/if}
        {#if marked}<span class="visually-hidden">{tr(', ukázka kroku')}</span>{/if}
      </button>
    {/each}
  </div>
</div>

<style>
  .choice {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    max-width: 100%;
  }
  .code {
    padding: 6px 18px;
    border-radius: 8px;
    background: rgba(10, 7, 4, 0.5);
    font-family: var(--font-mono);
    font-size: var(--fs-2xl);
    font-weight: 700;
    letter-spacing: 0.06em;
  }
  .options {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
  }
  .option {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-width: 128px;
    max-width: 230px;
    min-height: 56px;
    padding: 10px 14px;
    border: 1px solid rgba(255, 236, 200, 0.16);
    border-radius: 10px;
    color: var(--text);
    font: inherit;
    font-size: var(--fs-md);
    cursor: pointer;
  }
  .option:hover:not(:disabled) {
    border-color: var(--lumen);
  }
  .option:focus-visible,
  .option.highlight {
    outline: 3px solid var(--lumen);
    outline-offset: 2px;
  }
  .option:disabled {
    cursor: default;
  }
  .option.wrong {
    opacity: 0.5;
  }
  .option.wrong .label {
    text-decoration: line-through;
  }
  .option.right {
    border-color: var(--lumen);
    box-shadow: 0 0 18px rgba(255, 210, 130, 0.5);
  }
  .cards {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
  }
  .label {
    font-weight: 700;
  }
  .note {
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  .swatch {
    display: block;
    width: 110px;
    height: 56px;
    border: 1px solid rgba(255, 236, 200, 0.35);
    border-radius: 8px;
  }
  .swatch.big {
    width: 200px;
  }
</style>
