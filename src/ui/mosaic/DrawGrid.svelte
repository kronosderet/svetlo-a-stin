<!--
  Kreslení do mřížky (Mozaika, úloha draw): vlevo předloha řádku (glyfy, nebo krátký zápis), vpravo body.
  Dotek posune barvu bodu o jednu. Mezi body se jde šipkami, Tab vede mřížkou jen jednou.
  Props: game, task, board (rozpracovaná, nebo v pauze splněná úloha).
  Použití: mosaic/Mosaic.svelte.
-->
<script lang="ts">
  import Glyph from '../Glyph.svelte';
  import { PALETTE, runsOf } from '../../core/media';
  import { rowGlyphs, type DrawTask, type MosaicState } from '../../core/puzzles/mosaic';
  import { toHex } from '../../core/bits';
  import { cellColor, cellName, rowWords } from '../../game/words/mosaicWords';
  import { upFirst } from '../../game/words/text';
  import type { MosaicGame } from '../../game/archetypes/mosaicGame.svelte.ts';
  import { tr } from '../../i18n';

  let { game, task, board }: { game: MosaicGame; task: DrawTask; board: MosaicState } = $props();

  const height = $derived(task.target.length / task.width);
  const rows = $derived(Array.from({ length: height }, (_, r) => r));
  const hint = $derived(game.hintTarget);
  const given = $derived((task.given ?? 0) * task.width);
  /** Bod, na kterém stojí Tab. */
  let at = $state(-1);
  const tabStop = $derived(at >= given && at < task.target.length ? at : given);
  let grid: HTMLElement | undefined = $state();

  const css = (color: number): string => (task.colors === 2 ? PALETTE[color ? 3 : 0].css : PALETTE[color].css);

  function onKey(e: KeyboardEvent, k: number) {
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -task.width, ArrowDown: task.width }[e.key];
    if (d === undefined) return;
    e.preventDefault();
    const next = k + d;
    if (next < given || next >= task.target.length || (Math.abs(d) === 1 && Math.floor(next / task.width) !== Math.floor(k / task.width))) return;
    at = next;
    grid?.querySelector<HTMLElement>(`[data-cell="${next}"]`)?.focus();
  }
</script>

<div class="draw" bind:this={grid} style:--w={task.width}>
  {#each rows as r (r)}
    <div class="line" role="group" aria-label={tr`Řádek ${r + 1}, předloha: ${rowWords(task, r)}`}>
      <span class="model" class:runs={task.from === 'runs'} class:wide={task.from === 'glyphs' && task.colors > 2} aria-hidden="true">
        {#if task.from === 'glyphs'}
          {#each rowGlyphs(task, r) as g, k (k)}<span class="g"><Glyph value={g} size={22} />{toHex(g)}</span>{/each}
        {:else}
          {#each runsOf(task.target.slice(r * task.width, (r + 1) * task.width)) as run, k (k)}
            <span class="run" class:on={run.color > 0}>{run.length}</span>
          {/each}
        {/if}
      </span>
      {#each Array.from({ length: task.width }, (_, c) => r * task.width + c) as k (k)}
        {@const on = board.cells[k] ?? 0}
        {@const marked = !!hint && 'cell' in hint && hint.cell === k}
        <button
          type="button"
          class="cell"
          class:on={on > 0}
          class:given={k < given}
          class:hl={marked}
          data-cell={k}
          style:background={css(on)}
          tabindex={k === tabStop ? 0 : -1}
          disabled={k < given || (!game.playing && !game.free)}
          aria-label="{upFirst(cellName(task, k))}: {cellColor(task, on)}{marked ? tr(', ukázka kroku') : ''}"
          onclick={() => {
            at = k;
            game.paint(k);
          }}
          onkeydown={(e) => onKey(e, k)}
        >
          {#if task.colors > 2}<span class="no" aria-hidden="true">{on.toString(2).padStart(2, '0')}</span>{/if}
        </button>
      {/each}
    </div>
  {/each}
</div>
{#if task.colors > 2}
  <p class="legend">
    {#each PALETTE as p, k (p.name)}<span><i style:background={p.css}></i>{k.toString(2).padStart(2, '0')} {p.name}</span>{/each}
  </p>
{/if}

<style>
  .draw {
    --cell: min(44px, calc((100vw - 96px) / var(--w)));
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .line {
    display: flex;
    align-items: center;
    gap: 2px;
  }
  .model {
    display: inline-flex;
    justify-content: flex-end;
    gap: 6px;
    min-width: 62px;
    padding-right: 8px;
    font-family: var(--font-mono);
    font-size: var(--fs-md);
    font-weight: 700;
    color: var(--text);
  }
  .model.runs {
    min-width: 92px;
    gap: 4px;
  }
  .g {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }
  /* Krátký zápis: úsek stínů tmavý, úsek světel světlý, číslo je délka. */
  .run {
    min-width: 22px;
    padding: 1px 4px;
    border: 1px solid rgba(255, 236, 200, 0.25);
    border-radius: 5px;
    text-align: center;
    background: var(--cell-off);
    color: var(--cell-off-ink);
  }
  .run.on {
    background: var(--cell-on);
    color: var(--cell-on-ink);
  }
  .cell {
    display: grid;
    place-items: center;
    width: var(--cell);
    height: var(--cell);
    padding: 0;
    border: 1px solid rgba(255, 236, 200, 0.16);
    border-radius: 5px;
    cursor: pointer;
    transition: background-color var(--t-fast);
  }
  .cell.on {
    box-shadow: 0 0 10px rgba(255, 210, 130, 0.35);
  }
  .cell:hover:not(:disabled) {
    border-color: var(--lumen);
  }
  .cell:focus-visible {
    outline: 2px solid var(--lumen);
    outline-offset: 2px;
    z-index: 1;
  }
  .cell:disabled {
    cursor: default;
  }
  .cell.given {
    border-style: dashed;
  }
  /* V těsné mřížce prstenec těsněji a nad sousedy. */
  .cell.hl {
    position: relative;
    z-index: 2;
    --hl-focus: inset 0 0 0 3px var(--lumen-glow);
    outline-offset: 1px;
    animation: none;
  }
  .no {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 700;
    color: #fff;
    text-shadow:
      0 0 3px #000,
      0 0 3px #000;
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 6px 14px;
    margin: 10px 0 0;
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  .legend i {
    display: inline-block;
    width: 14px;
    height: 14px;
    margin-right: 5px;
    border: 1px solid rgba(255, 236, 200, 0.4);
    border-radius: 3px;
    vertical-align: -2px;
  }
  /* Čtyři glyfy na řádek: na užších obrazovkách stačí jejich číslice, ať zbyde místo na mřížku. */
  .model.wide {
    min-width: 152px;
  }
  @media (max-width: 640px) {
    .model.wide {
      min-width: 52px;
      gap: 3px;
    }
    .model.wide .g :global(svg) {
      display: none;
    }
  }
  @media (max-width: 480px) {
    .draw {
      --cell: min(44px, calc((100vw - 76px) / var(--w)));
    }
    .model {
      min-width: 44px;
      padding-right: 4px;
      gap: 2px;
      font-size: var(--fs-sm);
    }
    .model.runs {
      min-width: 62px;
      gap: 2px;
      font-size: var(--fs-xs);
    }
    .run {
      min-width: 16px;
      padding: 1px 2px;
    }
    .g :global(svg) {
      display: none;
    }
  }
</style>
