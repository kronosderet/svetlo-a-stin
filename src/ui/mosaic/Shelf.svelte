<!--
  Rozpočet police (Mozaika, úloha shelf): předloha, záznam podle zvolené jemnosti a počtu krystalů
  a police, která se plní oktávami. Co přeteče, police nepřijme. S hidden se velikost ukáže až po uložení.
  Props: game, task, board, done. Použití: mosaic/Mosaic.svelte.
-->
<script lang="ts">
  import Icon from '../Icon.svelte';
  import Picture from './Picture.svelte';
  import WaveView from './WaveView.svelte';
  import { measure, picture } from '../../core/media';
  import { octavesOf, type MosaicState, type ShelfTask } from '../../core/puzzles/mosaic';
  import { depthSum, depthWords, recordName, sizeWords } from '../../game/words/mosaicWords';
  import { plural } from '../../game/words/text';
  import { playSamples } from '../../audio/sound';
  import type { MosaicGame } from '../../game/archetypes/mosaicGame.svelte.ts';
  import { tr } from '../../i18n';

  let { game, task, board, done }: { game: MosaicGame; task: ShelfTask; board: MosaicState; done: boolean } = $props();

  const record = $derived(task.record);
  const size = $derived(task.sizes[board.size]);
  const depth = $derived(task.depths[board.depth]);
  const octaves = $derived(octavesOf(record, size, depth));
  const secret = $derived(!!task.hidden && !done);
  const over = $derived(!secret && octaves > task.capacity);
  const hint = $derived(game.hintTarget);
  const active = $derived(game.playing || game.free);
  const marked = (param: 'size' | 'depth', k: number): boolean => !!hint && 'param' in hint && hint.param === param && hint.choice === k;
  const heights = $derived(record.kind === 'sound' ? measure(record.wave, size, 2 ** depth) : []);
  const load = (n: number): string => `${n} ${plural(n, 'oktáva', 'oktávy', 'oktáv')}`;
</script>

<div class="shelf-task">
  <div class="views">
    <figure>
      {#if record.kind === 'picture'}
        <Picture cells={picture(record.scene, 64, 8)} width={64} size={168} label={tr`Předloha: ${recordName(task)}`} />
      {:else}
        <WaveView wave={record.wave} width={250} label={tr`Předloha: ${recordName(task)}`} />
      {/if}
      <figcaption>
        {tr('Předloha')}{#if record.kind === 'sound'}: {record.wave.cycles} {plural(record.wave.cycles, 'kmit', 'kmity', 'kmitů')}{/if}
        {#if record.kind === 'sound'}
          <button type="button" class="play" onclick={() => playSamples(measure(record.wave, 128, 256), 256)}><Icon name="sound-on" size={16} /> {tr('Přehrát')}</button>
        {/if}
      </figcaption>
    </figure>
    <figure>
      {#if record.kind === 'picture'}
        <Picture cells={picture(record.scene, size, depth)} width={size} size={168} label={tr`Záznam: ${sizeWords(task, size)}, ${depthWords(task, depth)}`} />
      {:else}
        <WaveView {heights} levels={2 ** depth} width={250} label={tr`Záznam: ${sizeWords(task, size)}, ${depthWords(task, depth)}`} />
      {/if}
      <figcaption>
        {tr('Záznam')}
        {#if record.kind === 'sound'}
          <button type="button" class="play" onclick={() => playSamples(heights, 2 ** depth)}><Icon name="sound-on" size={16} /> {tr('Přehrát')}</button>
        {/if}
      </figcaption>
    </figure>
  </div>

  <div class="controls">
    {#each [{ param: 'size' as const, title: record.kind === 'picture' ? tr('Mřížka') : tr('Kolik měření'), list: task.sizes }, { param: 'depth' as const, title: record.kind === 'picture' ? tr('Krystalů na bod') : tr('Krystalů na měření'), list: task.depths }] as group (group.param)}
      <div class="choice" role="group" aria-label={group.title}>
        <span class="side-title carved">{group.title}</span>
        <span class="buttons">
          {#each group.list as v, k (v)}
            <button
              type="button"
              class="opt"
              class:on={board[group.param] === k}
              class:highlight={marked(group.param, k)}
              aria-pressed={board[group.param] === k}
              aria-label="{group.param === 'size' ? sizeWords(task, v) : depthWords(task, v)}{marked(group.param, k) ? tr(', ukázka kroku') : ''}"
              disabled={!active}
              onclick={() => game.choose(group.param, k)}
            >{group.param === 'size' && record.kind === 'picture' ? `${v} × ${v}` : v}</button>
          {/each}
        </span>
        <!-- Kolik hodnot ta volba rozliší: bez toho to říkal jen popisek pro čtečku (DD-15). -->
        {#if group.param === 'depth'}<span class="sum">{depthSum(task, depth)}</span>{/if}
      </div>
    {/each}

    <!-- Police: kolik oktáv záznam zabere z toho, co unese. -->
    <div class="shelf" class:over role="status">
      <span class="rail wood" aria-hidden="true"><i style:width="{secret ? 0 : Math.min(100, (octaves / task.capacity) * 100)}%"></i></span>
      <span class="load">
        {#if secret}{tr`Záznam: ? oktáv. Police unese ${task.capacity}.`}
        {:else}{tr`Záznam: ${load(octaves)}. Police unese ${task.capacity}${over ? tr(', nevejde se') : ''}.`}{/if}
      </span>
    </div>
  </div>
</div>

<style>
  .shelf-task {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 16px 32px;
  }
  .views {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 14px;
  }
  figure {
    margin: 0;
  }
  figcaption {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin-top: 6px;
    min-height: 28px;
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  .play {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-height: 44px;
    padding: 4px 12px;
    border: 1px solid rgba(255, 236, 200, 0.2);
    border-radius: 999px;
    background: rgba(10, 7, 4, 0.4);
    color: var(--text);
    font: inherit;
    cursor: pointer;
  }
  .controls {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 270px;
  }
  .choice {
    display: flex;
    flex-direction: column;
    gap: 5px;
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
    gap: 6px;
  }
  .opt {
    flex: 1;
    min-width: 64px;
    min-height: 44px;
    border: 1px solid rgba(255, 236, 200, 0.2);
    border-radius: 8px;
    background: rgba(10, 7, 4, 0.45);
    color: var(--text-muted);
    font-family: var(--font-mono);
    font-size: var(--fs-md);
    font-weight: 700;
    white-space: nowrap;
    cursor: pointer;
  }
  .opt.on {
    border-color: var(--lumen);
    background: rgba(242, 193, 78, 0.2);
    color: var(--text);
    box-shadow: inset 0 -3px 0 var(--lumen);
  }
  .opt.highlight {
    outline: 3px solid var(--lumen);
    outline-offset: 2px;
  }
  .sum {
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  .rail {
    display: block;
    height: 26px;
    padding: 4px;
    border-radius: 6px;
  }
  .rail i {
    display: block;
    height: 100%;
    border-radius: 3px;
    background: linear-gradient(180deg, #ffe6ad, #d79a35);
    transition: width var(--t-med);
  }
  .over .rail i {
    background: repeating-linear-gradient(45deg, #c2410c, #c2410c 8px, #7c2d0c 8px, #7c2d0c 16px);
  }
  .load {
    display: block;
    margin-top: 5px;
    font-size: var(--fs-sm);
    color: var(--text);
  }
  .over .load {
    color: #ffb59a;
  }
</style>
