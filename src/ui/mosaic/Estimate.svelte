<!--
  Odhad velikosti (Mozaika, úloha estimate): nejdřív z čeho odhad vychází, pak řád výsledku. Převod
  jednotek je pořád na očích, protože komnata učí odhadovat, ne si jednotky pamatovat. Po potvrzení
  ukáže výpočet.
  Props: game, task, board, done. Použití: mosaic/Mosaic.svelte.
-->
<script lang="ts">
  import Rich from '../Rich.svelte';
  import type { EstimateTask, MosaicState } from '../../core/puzzles/mosaic';
  import type { MosaicGame } from '../../game/archetypes/mosaicGame.svelte.ts';
  import { tr } from '../../i18n';

  let { game, task, board, done }: { game: MosaicGame; task: EstimateTask; board: MosaicState; done: boolean } = $props();

  const hint = $derived(game.hintTarget);
  const groups = $derived([
    { param: 'size' as const, title: tr('Z čeho vycházíš'), list: task.bases.map((b) => b.label) },
    { param: 'depth' as const, title: tr('Kolik to asi je'), list: task.values.map((v) => tr`asi ${v}`) },
  ]);
</script>

<div class="estimate">
  {#each groups as g (g.param)}
    <div class="group" role="group" aria-label={g.title}>
      <span class="side-title carved">{g.title}</span>
      <span class="buttons">
        {#each g.list as label, k (label)}
          {@const marked = !!hint && 'param' in hint && hint.param === g.param && hint.choice === k}
          <button
            type="button"
            class="opt"
            class:on={board[g.param] === k}
            class:highlight={marked}
            aria-pressed={board[g.param] === k}
            disabled={!game.playing && !game.free}
            onclick={() => game.choose(g.param, k)}
          ><Rich text={label} />{#if marked}<span class="visually-hidden">{tr(', ukázka kroku')}</span>{/if}</button>
        {/each}
      </span>
    </div>
  {/each}
  <p class="units">{tr('1 GB = 1000 MB · 1 MB = 1000 kB · 1 kB = 1000 oktáv')}</p>
  <p class="sum" role="status">{done ? task.sum : ''}</p>
</div>

<style>
  .estimate {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
  }
  .group {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 7px;
  }
  .side-title {
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .buttons {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
  }
  .opt {
    min-height: 44px;
    padding: 6px 14px;
    border: 1px solid rgba(255, 236, 200, 0.2);
    border-radius: 8px;
    background: rgba(10, 7, 4, 0.45);
    color: var(--text);
    font: inherit;
    font-size: var(--fs-md);
    font-weight: 700;
    cursor: pointer;
  }
  .opt.on {
    border-color: var(--lumen);
    background: rgba(242, 193, 78, 0.2);
    box-shadow: inset 0 -3px 0 var(--lumen);
  }
  .opt.highlight,
  .opt:focus-visible {
    outline: 3px solid var(--lumen);
    outline-offset: 2px;
  }
  .units,
  .sum {
    margin: 0;
    font-size: var(--fs-sm);
    text-align: center;
    color: var(--text-muted);
  }
  .sum {
    min-height: 1.4em;
    color: var(--text);
  }
</style>
