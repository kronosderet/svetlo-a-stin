<!--
  Deska Mozaiky (patro V, Archiv Hlasů): zadání, pracovní stůl podle druhu úlohy (kreslení, výšky měření,
  police, krátký zápis, mísič barev, předpověď) a potvrzení. Po úlohách kvíz, po vyřešení volná hra.
  Props: game (MosaicGame), pulse (záblesk po splněné úloze).
  Použití: screens/Level.svelte.
-->
<script lang="ts">
  import { fly } from 'svelte/transition';
  import Icon from '../Icon.svelte';
  import Pips from '../Pips.svelte';
  import Rich from '../Rich.svelte';
  import Quiz from '../altar/Quiz.svelte';
  import Choice from './Choice.svelte';
  import DrawGrid from './DrawGrid.svelte';
  import Levels from './Levels.svelte';
  import Mixer from './Mixer.svelte';
  import Runs from './Runs.svelte';
  import Shelf from './Shelf.svelte';
  import Estimate from './Estimate.svelte';
  import Tree from './Tree.svelte';
  import Walk from './Walk.svelte';
  import { canConfirm, selfDone } from '../../core/puzzles/mosaic';
  import { confirmLabel } from '../../game/words/mosaicWords';
  import { tr } from '../../i18n';
  import { settings } from '../../game/settings.svelte.ts';
  import { playSamples } from '../../audio/sound';
  import type { MosaicGame } from '../../game/archetypes/mosaicGame.svelte.ts';

  let { game, pulse }: { game: MosaicGame; pulse: number } = $props();

  const view = $derived(game.view);
  const task = $derived(view.task);
  const board = $derived(view.board);
  const m = $derived(settings.reducedMotion ? 0 : 1);
  const confirms = $derived(!selfDone(task));
  /** Hádanka stojí na kamenné desce; možnosti k výběru jsou kamenné karty samy. */
  const slab = $derived(task.mode !== 'choice');
</script>

<div class="mosaic">
  {#key pulse}
    {#if pulse > 0}<div class="pulse" aria-hidden="true"></div>{/if}
  {/key}

  <header class="task">
    {#key task}
      <p class="task-text carved" in:fly={{ y: -8, duration: 260 * m }}><Rich text={task.say} /></p>
    {/key}
    <Pips total={game.level.config.tasks.length} done={game.state.step} />
  </header>

  <!-- Poslední úloha zůstane vidět i během kvízu: otázky se na ni často ptají. -->
  <div class="bench" class:stone={slab}>
    {#if task.mode === 'draw'}
      <DrawGrid {game} {task} {board} />
    {:else if task.mode === 'levels'}
      <Levels {game} {task} {board} />
    {:else if task.mode === 'shelf'}
      <Shelf {game} {task} {board} done={view.done} />
    {:else if task.mode === 'runs'}
      <Runs {game} {task} {board} />
    {:else if task.mode === 'mix'}
      <Mixer {game} {task} {board} done={view.done} />
    {:else if task.mode === 'decode' || task.mode === 'plant'}
      <Tree {game} {task} {board} done={view.done} />
    {:else if task.mode === 'estimate'}
      <Estimate {game} {task} {board} done={view.done} />
    {:else if task.mode === 'walk'}
      <Walk {game} {task} {board} />
    {:else}
      <Choice {game} {task} {board} done={view.done} />
    {/if}
  </div>

  {#if game.phase === 'quiz' && game.question && !game.holding}
    {#key game.quizIndex}
      <Quiz {game} />
    {/key}
  {:else if confirms && !game.free}
    <div class="actions">
      {#if task.mode === 'levels'}
        <button type="button" class="btn btn-ghost" onclick={() => playSamples(board.values, task.levels)}><Icon name="sound-on" /> {tr('Poslechnout')}</button>
      {/if}
      <button type="button" class="btn btn-primary btn-lg" onclick={() => game.confirm()} disabled={!game.playing || !canConfirm(task, board)}>{confirmLabel(task)}</button>
    </div>
  {:else if game.free && task.mode === 'levels'}
    <div class="actions">
      <button type="button" class="btn btn-ghost" onclick={() => playSamples(board.values, task.levels)}><Icon name="sound-on" /> {tr('Poslechnout')}</button>
    </div>
  {/if}
</div>

<style>
  .mosaic {
    position: relative;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: clamp(12px, 2.2vh, 22px);
  }
  .pulse {
    position: absolute;
    inset: -12%;
    pointer-events: none;
    background: radial-gradient(ellipse at 50% 55%, rgba(255, 200, 110, 0.24), transparent 62%);
    animation: pulse 1s ease-out forwards;
  }
  .task {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    text-align: center;
  }
  .bench {
    max-width: 100%;
  }
  /* Stejná kamenná deska, na jaké stojí Kaskáda, Brána i Dílna. */
  .bench.stone {
    /* Popisky na kameni potřebují světlejší písmo než na tmavé zdi. */
    --text-muted: var(--label);
    padding: 14px 28px;
    border-radius: 14px;
  }
  @media (max-width: 560px) {
    .bench.stone {
      padding: 10px 8px;
    }
  }
  /* Telefon na šířku: deska nesmí odsunout Potvrdit pod trám. */
  @media (max-height: 500px) and (orientation: landscape) {
    .bench.stone {
      padding: 4px 14px;
    }
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
  }
  @keyframes pulse {
    from {
      opacity: 0;
      transform: scale(0.86);
    }
    30% {
      opacity: 1;
    }
    to {
      opacity: 0;
      transform: scale(1.12);
    }
  }
</style>
