<!--
  Krátký zápis (Mozaika, úloha runs): nahoře řada bodů, pod ní úseky. Hráč nastaví délku každého úseku
  a vidí řadu, kterou jeho zápis dá, i kolik krystalů ušetří.
  Props: game, task, board. Použití: mosaic/Mosaic.svelte.
-->
<script lang="ts">
  import Picture from './Picture.svelte';
  import Stepper from './Stepper.svelte';
  import { runsOf } from '../../core/media';
  import { MAX_RUN, type MosaicState, type RunsTask } from '../../core/puzzles/mosaic';
  import { runWords } from '../../game/words/mosaicWords';
  import { plural } from '../../game/words/text';
  import type { MosaicGame } from '../../game/archetypes/mosaicGame.svelte.ts';
  import { tr } from '../../i18n';

  let { game, task, board }: { game: MosaicGame; task: RunsTask; board: MosaicState } = $props();

  const runs = $derived(runsOf(task.cells));
  const written = $derived(board.values.flatMap((n, k) => Array.from({ length: n }, () => runs[k]?.color ?? 0)));
  const hint = $derived(game.hintTarget);
  const active = $derived(game.playing || game.free);
  /** Šířka bodu: řada se vejde i na telefon, zápis delší než předloha smí přesáhnout. */
  const DOT = 20;
  const krystaly = (n: number): string => `${n} ${plural(n, 'krystal', 'krystaly', 'krystalů')}`;
</script>

<div class="runs">
  <div class="rows">
    <span class="side-title carved">{tr('Řada')}</span>
    <Picture cells={task.cells} width={task.cells.length} size={task.cells.length * DOT} dots label={tr`Řada: ${task.cells.map((c) => (c ? tr('světlo') : tr('stín'))).join(', ')}`} />
    <span class="side-title carved">{tr('Podle zápisu')}</span>
    <Picture cells={written} width={written.length} size={written.length * DOT} dots label={tr`Podle zápisu: ${runWords(written)}`} />
  </div>
  <div class="slots">
    {#each runs as run, k (k)}
      <span class="slot">
        <Stepper
          value={board.values[k]}
          min={1}
          max={MAX_RUN}
          label={tr`${k + 1}. úsek, ${run.color ? tr('světla') : tr('stíny')}`}
          highlight={!!hint && 'index' in hint && hint.index === k}
          disabled={!active}
          onSet={(v) => game.set(k, v)}
        />
        <span class="kind" class:on={run.color > 0}>{run.color ? tr('světla') : tr('stíny')}</span>
      </span>
    {/each}
  </div>
  <p class="sum">
    {tr`Řada má ${krystaly(task.cells.length)}. Krátký zápis má ${runs.length} ${plural(runs.length, 'glyf', 'glyfy', 'glyfů')}, tedy ${krystaly(runs.length * 4)}.`}
  </p>
</div>

<style>
  .runs {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    max-width: 100%;
  }
  .rows {
    display: flex;
    flex-direction: column;
    gap: 5px;
    max-width: 100%;
    overflow: hidden;
  }
  .side-title {
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .slots {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
  }
  .slot {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .kind {
    padding: 1px 7px;
    border-radius: 5px;
    background: var(--cell-off);
    color: var(--cell-off-ink);
    font-size: var(--fs-xs);
  }
  .kind.on {
    background: var(--cell-on);
    color: var(--cell-on-ink);
  }
  .sum {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--text-muted);
    text-align: center;
  }
</style>
