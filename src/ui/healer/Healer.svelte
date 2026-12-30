<!--
  Deska Léčitele (Hlubší síně Archivu, V-8 až V-10, část V-15): krystaly s hlídači v jedné ze tří podob
  (oktáva, kříž 4 × 4, tři kruhy), nebo několik přijatých oktáv k označení. Skupina s lichým počtem
  světel se ozve: značkou u skupiny i větou pod deskou. Po úlohách kvíz, po vyřešení volná hra, ve které
  jde převrátit kterýkoli krystal a sledovat, kdo se ozve.
  Props: game (HealerGame), pulse (záblesk po splněné úloze).
  Použití: screens/Level.svelte.
-->
<script lang="ts">
  import { fly } from 'svelte/transition';
  import HealCell from './HealCell.svelte';
  import Pips from '../Pips.svelte';
  import Rich from '../Rich.svelte';
  import Quiz from '../altar/Quiz.svelte';
  import { charOf } from '../../core/ascii';
  import { GROUPS, isGuard, ringing, type FindTask, type GuardTask } from '../../core/puzzles/healer';
  import { cellWords, groupWords, messageWords, ringWords } from '../../game/words/healerWords';
  import { upFirst } from '../../game/words/text';
  import { settings } from '../../game/settings.svelte.ts';
  import type { HealerGame } from '../../game/archetypes/healerGame.svelte.ts';
  import { tr } from '../../i18n';

  let { game, pulse }: { game: HealerGame; pulse: number } = $props();

  const view = $derived(game.view);
  const task = $derived(view.task);
  const board = $derived(view.board);
  const hint = $derived(game.hintTarget);
  const m = $derived(settings.reducedMotion ? 0 : 1);
  /** Komu se ozvou hlídači: při hledání hned, při doplňování až po potvrzení, ve volné hře pořád. */
  const rings = $derived(
    task.mode === 'sort' ? [] : game.free || view.done || (task.mode === 'find' && !task.silent) ? ringing(task.layout, board.cells) : board.rang,
  );
  const line = $derived.by(() => {
    if (task.mode === 'sort') return null;
    if (game.free || view.done || (task.mode === 'find' && !task.silent)) return ringWords(task.layout, rings);
    if (rings.length) return ringWords(task.layout, rings);
    return task.mode === 'find' ? tr('Tady se nikdo neozve. Spočítej světla v každé skupině.') : null;
  });
  /** Znak oktávy bez hlídače (sedm krystalů podle knihy). */
  const letter = (cells: readonly number[]): string | null => charOf(cells.slice(1).reduce((v, c) => v * 2 + c, 0));

  /** Místa v obrázku tří kruhů (střed krystalu v souřadnicích 300 × 280). */
  const PLACES = [
    [66, 86],
    [234, 86],
    [150, 62],
    [150, 240],
    [92, 166],
    [208, 166],
    [150, 134],
  ] as const;
  const CIRCLES = [
    { cx: 110, cy: 108, name: [28, 24] },
    { cx: 190, cy: 108, name: [272, 24] },
    { cx: 150, cy: 180, name: [240, 268] },
  ] as const;
</script>

{#snippet cell(t: GuardTask | FindTask, k: number)}
  {@const guard = isGuard(t.layout, k)}
  {@const marked = !!hint && 'cell' in hint && hint.cell === k}
  <HealCell
    on={board.cells[k] === 1}
    {guard}
    text={t.layout === 'circles' ? String(k + 1) : String(board.cells[k])}
    label="{upFirst(cellWords(t.layout, k))}: {board.cells[k] ? tr('svítí') : tr('mlčí')}{marked ? tr(', ukázka kroku') : ''}{board.tried.includes(k) ? tr(', není poškozený') : ''}"
    highlight={marked}
    tried={board.tried.includes(k)}
    disabled={game.free ? false : !game.playing || board.tried.includes(k) || (t.mode === 'guard' && !guard)}
    onTouch={() => game.touch(k)}
  />
{/snippet}

{#snippet bell(group: number)}
  <span class="bell" class:ring={rings.includes(group)} aria-hidden="true">{rings.includes(group) ? '!' : ''}</span>
{/snippet}

<div class="healer">
  {#key pulse}
    {#if pulse > 0}<div class="pulse" aria-hidden="true"></div>{/if}
  {/key}

  <header class="task">
    {#key task}
      <p class="task-text carved" in:fly={{ y: -8, duration: 260 * m }}><Rich text={task.say} /></p>
    {/key}
    <Pips total={game.level.config.tasks.length} done={game.state.step} />
  </header>

  <div class="bench" class:stone={task.mode !== 'sort'}>
    {#if task.mode === 'sort'}
      <div class="boards" role="group" aria-label={tr('Přijaté oktávy')}>
        {#each task.boards as b, k (k)}
          {@const marked = !!hint && 'board' in hint && hint.board === k}
          <button
            type="button"
            class="octave stone"
            class:marked={board.marks[k] === 1}
            class:hl={marked}
            aria-pressed={board.marks[k] === 1}
            aria-label={tr`${k + 1}. oktáva shora, hlídač ${b[0]}, krystaly ${b.slice(1).join(' ')}: ${board.marks[k] ? tr('označená jako poškozená') : tr('bez značky')}${marked ? tr(', ukázka kroku') : ''}`}
            disabled={!game.playing}
            onclick={() => game.touch(k)}
          >
            {#each b as c, i (i)}<span class="bit" class:on={c === 1} class:guard={i === 0} aria-hidden="true">{c}</span>{/each}
            <span class="flag" aria-hidden="true">{board.marks[k] ? tr('poškozená') : ''}</span>
          </button>
        {/each}
      </div>
    {:else if task.layout === 'row'}
      <div class="row" role="group" aria-label={tr('Oktáva s hlídačem')}>
        {#each GROUPS.row[0].cells as k (k)}
          <span class="spot">{@render cell(task, k)}{#if k === 0}<span class="tag">{tr('hlídač')}</span>{/if}</span>
        {/each}
        {@render bell(0)}
      </div>
      {#if letter(board.cells)}<p class="letter">{tr('Znak v knize:')} <strong>{letter(board.cells)}</strong></p>{/if}
    {:else if task.layout === 'cross'}
      <div class="cross" role="group" aria-label={tr('Deska s hlídači řádků a sloupců')}>
        {#each [0, 1, 2, 3] as r (r)}
          {#each [0, 1, 2, 3] as c (c)}{@render cell(task, r * 4 + c)}{/each}
          {@render cell(task, 16 + r)}
          {@render bell(r)}
        {/each}
        {#each [0, 1, 2, 3] as c (c)}{@render cell(task, 20 + c)}{/each}
        <span></span><span></span>
        {#each [0, 1, 2, 3] as c (c)}{@render bell(4 + c)}{/each}
      </div>
    {:else}
      <div class="circles" role="group" aria-label={tr('Tři kruhy s hlídači')}>
        <svg viewBox="0 0 300 280" aria-hidden="true">
          {#each CIRCLES as c, g (g)}
            <circle class:ring={rings.includes(g)} cx={c.cx} cy={c.cy} r="88" />
            <text class:ring={rings.includes(g)} x={c.name[0]} y={c.name[1]}>{groupWords('circles', g)}{rings.includes(g) ? ' !' : ''}</text>
          {/each}
        </svg>
        {#each PLACES as [x, y], k (k)}
          <span class="place" style:left="{(x / 300) * 100}%" style:top="{(y / 280) * 100}%">{@render cell(task, k)}</span>
        {/each}
      </div>
      {#if view.done || game.free}<p class="letter">{messageWords(board.cells)}</p>{/if}
    {/if}
    <p class="line" role="status" class:ring={rings.length > 0}>{line ?? ''}</p>
  </div>

  {#if game.phase === 'quiz' && game.question && !game.holding}
    {#key game.quizIndex}
      <Quiz {game} />
    {/key}
  {:else if task.mode !== 'find' && !game.free}
    <button type="button" class="btn btn-primary btn-lg" onclick={() => game.confirm()} disabled={!game.playing}>{tr('Potvrdit')}</button>
  {/if}
</div>

<style>
  .healer {
    position: relative;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: clamp(10px, 2vh, 20px);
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
    --heal: 48px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    max-width: 100%;
  }
  /* Stejná kamenná deska, na jaké stojí Kaskáda, Brána i Dílna. Oktávy k třídění jsou kameny samy. */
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
  .row {
    display: flex;
    align-items: flex-start;
    gap: 6px;
  }
  .spot {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
  }
  /* Hlídač stojí stranou od sedmi krystalů znaku. */
  .spot:first-child {
    margin-right: 12px;
  }
  .tag,
  .letter,
  .line {
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  .letter,
  .line {
    margin: 0;
    min-height: 1.4em;
    text-align: center;
  }
  .letter strong {
    font-family: var(--font-mono);
    font-size: var(--fs-md);
    color: var(--text);
  }
  .line.ring {
    padding: 1px 14px 2px;
    border-radius: 6px;
    background: rgba(14, 10, 6, 0.6);
    color: var(--warn);
    font-weight: 700;
  }
  .cross {
    display: grid;
    grid-template-columns: repeat(5, var(--heal)) 22px;
    gap: 5px;
    align-items: center;
    justify-items: center;
  }
  .bell {
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    font-family: var(--font-mono);
    font-weight: 700;
  }
  .bell.ring {
    background: var(--alarm);
    color: #fff;
  }
  .row .bell {
    align-self: center;
  }
  .circles {
    position: relative;
    width: min(340px, 86vw);
    aspect-ratio: 300 / 280;
  }
  @media (min-width: 900px) and (max-height: 820px) {
    .circles {
      width: min(340px, 46vh);
    }
  }
  .circles svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
  }
  circle {
    fill: rgba(242, 193, 78, 0.06);
    stroke: rgba(255, 236, 200, 0.55);
    stroke-width: 2;
  }
  circle.ring {
    fill: rgba(194, 65, 12, 0.14);
    stroke: var(--warn);
    stroke-width: 4;
  }
  text {
    fill: var(--text-muted);
    font-size: 14px;
    font-weight: 700;
    text-anchor: middle;
  }
  text.ring {
    fill: var(--warn);
  }
  .place {
    position: absolute;
    transform: translate(-50%, -50%);
  }
  .boards {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .octave {
    display: flex;
    align-items: center;
    gap: 5px;
    min-height: 48px;
    padding: 6px 12px;
    border: 1px solid rgba(255, 236, 200, 0.16);
    border-radius: 10px;
    color: var(--text);
    font: inherit;
    cursor: pointer;
  }
  .octave:disabled {
    cursor: default;
  }
  .octave.marked {
    border-color: var(--warn);
    box-shadow: inset 4px 0 0 var(--warn);
  }
  .octave:focus-visible {
    outline: 3px solid var(--lumen);
    outline-offset: 2px;
  }
  .bit {
    display: grid;
    place-items: center;
    width: 28px;
    height: 32px;
    border-radius: 6px;
    background: var(--cell-off);
    color: var(--cell-off-ink);
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    font-weight: 700;
  }
  .bit.on {
    background: var(--cell-on);
    color: var(--cell-on-ink);
  }
  .bit.guard {
    margin-right: 8px;
    outline: 2px solid #b98a4e;
    outline-offset: 1px;
  }
  .flag {
    width: 5.6em;
    font-size: var(--fs-sm);
    text-align: left;
    color: var(--warn);
  }
  @media (max-width: 480px) {
    .bench {
      --heal: 44px;
    }
    .row {
      display: grid;
      grid-template-columns: repeat(4, 48px);
      justify-content: center;
    }
    .spot:first-child {
      margin-right: 0;
    }
    .octave {
      gap: 3px;
      padding: 6px 8px;
    }
    .bit {
      width: 24px;
    }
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
