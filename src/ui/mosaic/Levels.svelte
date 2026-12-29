<!--
  Výšky měření (Mozaika, úloha levels): sloupce, na kterých hráč nastaví výšku podle vlny za nimi, nebo
  podle řady glyfů nad nimi. Výška se nastaví dotekem do sloupce, tažením, nebo šipkami na klávesnici.
  Props: game, task, board. Použití: mosaic/Mosaic.svelte.
-->
<script lang="ts">
  import Glyph from '../Glyph.svelte';
  import { waveAt } from '../../core/media';
  import type { LevelsTask, MosaicState } from '../../core/puzzles/mosaic';
  import { toHex } from '../../core/bits';
  import type { MosaicGame } from '../../game/archetypes/mosaicGame.svelte.ts';
  import { tr } from '../../i18n';

  let { game, task, board }: { game: MosaicGame; task: LevelsTask; board: MosaicState } = $props();

  const H = 224;
  const COL = 44;
  const width = $derived(task.target.length * COL);
  const unit = $derived(H / task.levels);
  const hint = $derived(game.hintTarget);
  const active = $derived(game.playing || game.free);
  /** Vlna prochází středem sloupce ve výšce svého měření: měří se uprostřed sloupce. */
  const curve = $derived.by(() => {
    const w = task.wave;
    if (!w) return '';
    const n = task.target.length;
    return Array.from({ length: 141 }, (_, k) => {
      const t = (k / 140) * n - 0.5;
      const y = H - (waveAt(w, t / n) * (task.levels - 1) + 0.5) * unit;
      return `${k ? 'L' : 'M'}${((k / 140) * width).toFixed(1)} ${y.toFixed(1)}`;
    }).join('');
  });

  function fromPointer(e: PointerEvent, k: number) {
    const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
    game.set(k, Math.floor(((box.bottom - e.clientY) / box.height) * task.levels));
  }
  function onDown(e: PointerEvent, k: number) {
    if (!active) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    fromPointer(e, k);
  }
  function onMove(e: PointerEvent, k: number) {
    if (active && (e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) fromPointer(e, k);
  }
  function onKey(e: KeyboardEvent, k: number) {
    const d = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (!active || d === undefined) return;
    e.preventDefault();
    game.set(k, board.values[k] + d);
  }
</script>

<div class="levels" style:--col="{COL}px" style:--h="{H}px">
  {#if !task.wave}
    <p class="glyphs">
      <span class="visually-hidden">{tr`Zápis hlasu: ${task.target.map((v) => toHex(v)).join(', ')}`}</span>
      {#each task.target as v, k (k)}<span class="g" aria-hidden="true"><Glyph value={v} size={24} />{toHex(v)}</span>{/each}
    </p>
  {/if}
  <div class="field stone-inset">
    {#if curve}<svg viewBox="0 0 {width} {H}" preserveAspectRatio="none" aria-hidden="true"><path d={curve} /></svg>{/if}
    {#each board.values as v, k (k)}
      {@const marked = !!hint && 'index' in hint && hint.index === k}
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div
        class="column"
        class:highlight={marked}
        role="slider"
        tabindex={active ? 0 : -1}
        aria-orientation="vertical"
        aria-label={tr`${k + 1}. měření${task.wave ? tr`, vlna ve výšce ${task.target[k]}` : tr`, glyf ${toHex(task.target[k])}`}${marked ? tr(', ukázka kroku') : ''}`}
        aria-valuemin={0}
        aria-valuemax={task.levels - 1}
        aria-valuenow={v}
        onpointerdown={(e) => onDown(e, k)}
        onpointermove={(e) => onMove(e, k)}
        onkeydown={(e) => onKey(e, k)}
      >
        <span class="bar" style:height="{((v + 0.5) / task.levels) * 100}%"></span>
        <span class="mark" style:bottom="{((v + 0.5) / task.levels) * 100}%"></span>
      </div>
    {/each}
  </div>
  <p class="values" aria-hidden="true">{#each board.values as v, k (k)}<span>{v}</span>{/each}</p>
</div>

<style>
  .levels {
    max-width: 100%;
  }
  .field {
    position: relative;
    display: flex;
    height: var(--h);
    border-radius: 8px;
    overflow: hidden;
    touch-action: none;
  }
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 1;
  }
  svg path {
    fill: none;
    stroke: #a9bdf2;
    stroke-width: 2.5;
    stroke-dasharray: 6 4;
  }
  .column {
    position: relative;
    flex: 0 1 var(--col);
    width: var(--col);
    height: 100%;
    border-right: 1px solid rgba(255, 236, 200, 0.1);
    cursor: ns-resize;
  }
  .column:last-child {
    border-right: 0;
  }
  .column:focus-visible {
    outline: 2px solid var(--lumen);
    outline-offset: -3px;
  }
  .column.highlight {
    background: rgba(255, 210, 130, 0.22);
    box-shadow: inset 0 0 0 3px var(--lumen);
  }
  .bar {
    position: absolute;
    inset: auto 5px 0;
    border-radius: 4px 4px 0 0;
    background: linear-gradient(180deg, rgba(255, 217, 138, 0.75), rgba(168, 116, 26, 0.45));
  }
  .mark {
    position: absolute;
    left: 50%;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #fff0c4;
    box-shadow: 0 0 10px rgba(255, 210, 130, 0.9);
    transform: translate(-50%, 50%);
    z-index: 2;
  }
  .glyphs,
  .values {
    display: flex;
    margin: 0 0 6px;
    font-family: var(--font-mono);
    font-weight: 700;
  }
  .values {
    margin: 4px 0 0;
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  .g,
  .values span {
    flex: 0 1 var(--col);
    width: var(--col);
    display: flex;
    flex-direction: column;
    align-items: center;
  }
</style>
