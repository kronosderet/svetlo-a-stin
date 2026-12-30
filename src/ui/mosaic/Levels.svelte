<!--
  Výšky měření (Mozaika, úloha levels): sloupce, na kterých hráč nastaví výšku podle vlny za nimi, nebo
  podle řady glyfů nad nimi. Výška se nastaví dotekem do sloupce, tažením, nebo šipkami na klávesnici.
  Vlnu jde nakreslit i jedním tahem přes všechny sloupce; tah vrátí jediné Zpět.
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

  /**
   * Tah prstem nebo myší (HD-30). x je ve sloupcích, y ve výškách. V prvním sloupci výška jde s prstem;
   * sloupce, přes které tah přejede, si nechají výšku, ve které prošel jejich středem, protože tam se měří.
   * Kreslí jen prst, který tah začal (id): druhý prst nebo dlaň by jinak vlnu přetáhly k sobě.
   */
  let stroke: { id: number; x: number; y: number; column: number; left: boolean; middle: number | null } | null = null;
  const put = (k: number, y: number) => game.set(k, Math.floor(y));
  function place(e: PointerEvent): { x: number; y: number } {
    const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const n = task.target.length;
    return { x: Math.max(0, Math.min(n - 0.001, ((e.clientX - box.left) / box.width) * n)), y: ((box.bottom - e.clientY) / box.height) * task.levels };
  }
  function onDown(e: PointerEvent) {
    if (!active || e.button !== 0 || (stroke && !e.isPrimary)) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const at = place(e);
    game.startStroke();
    stroke = { id: e.pointerId, ...at, column: Math.floor(at.x), left: false, middle: null };
    put(stroke.column, at.y);
  }
  function onMove(e: PointerEvent) {
    if (!active || stroke?.id !== e.pointerId) return;
    const at = place(e);
    const from = stroke;
    const column = Math.floor(at.x);
    if (column !== from.column) {
      if (from.middle !== null) put(from.column, from.middle);
      stroke = { ...from, column, left: true, middle: null };
    }
    for (let k = 0; k < task.target.length; k++) {
      const middle = k + 0.5;
      if (middle <= Math.min(from.x, at.x) || middle > Math.max(from.x, at.x)) continue;
      const y = from.y + ((at.y - from.y) * (middle - from.x)) / (at.x - from.x);
      put(k, y);
      if (k === column) stroke.middle = y;
    }
    if (!stroke.left || stroke.middle === null) put(column, at.y);
    stroke = { ...stroke, ...at };
  }
  function onUp(e: PointerEvent) {
    if (stroke?.id !== e.pointerId) return;
    stroke = null;
    game.endStroke();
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
  <!-- svelte-ignore a11y_no_static_element_interactions (tah je zkratka, sloupce mají role slider a šipky) -->
  <div class="field stone-inset" onpointerdown={onDown} onpointermove={onMove} onpointerup={onUp} onpointercancel={onUp}>
    {#if curve}<svg viewBox="0 0 {width} {H}" preserveAspectRatio="none" aria-hidden="true"><path d={curve} /></svg>{/if}
    {#each board.values as v, k (k)}
      {@const marked = !!hint && 'index' in hint && hint.index === k}
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div
        class="column"
        class:hl={marked}
        role="slider"
        tabindex={active ? 0 : -1}
        aria-orientation="vertical"
        aria-label={tr`${k + 1}. měření${task.wave ? tr`, vlna ve výšce ${task.target[k]}` : tr`, glyf ${toHex(task.target[k])}`}${marked ? tr(', ukázka kroku') : ''}`}
        aria-valuemin={0}
        aria-valuemax={task.levels - 1}
        aria-valuenow={v}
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
  /* Tah přes sloupce nesmí označit text: další tah by pak prohlížeč vzal jako přetahování výběru a zrušil ho. */
  .levels {
    max-width: 100%;
    -webkit-user-select: none;
    user-select: none;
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
    stroke: var(--voice);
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
  /* Sloupce stojí těsně vedle sebe: prstenec dovnitř. */
  .column.hl {
    background: rgba(127, 207, 180, 0.16);
    --hl-focus: inset 0 0 0 6px var(--lumen-glow);
    outline-offset: -3px;
    animation: none;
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
