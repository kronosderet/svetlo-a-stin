<!--
  Deska Zpěvu (Finále): řádky písně, Srdce s melodií a stůl, na kterém hráč čte nebo píše oktávu rozkazu
  podle knihy. Tlačítko pod deskou rozkaz udeří, porovná, nebo píseň zazpívá. Po úlohách kvíz, po vyřešení
  volná hra.
  Props: game (SongGame), pulse (záblesk po splněné úloze).
  Použití: screens/Level.svelte.
-->
<script lang="ts">
  import { fly } from 'svelte/transition';
  import CommandBook from './CommandBook.svelte';
  import Heart from './Heart.svelte';
  import Lines from './Lines.svelte';
  import Octave from './Octave.svelte';
  import Tune from './Tune.svelte';
  import Glyph from '../Glyph.svelte';
  import Pips from '../Pips.svelte';
  import Rich from '../Rich.svelte';
  import Quiz from '../altar/Quiz.svelte';
  import Dial from '../inscription/Dial.svelte';
  import { toHex } from '../../core/bits';
  import { FREE_LINES, HEART_MAX, MAX_LINES, beatAt, canStep, differsAt, editedCode, run, songOn } from '../../core/puzzles/song';
  import { commandName, shortWrong, singLabel, songSize } from '../../game/words/songWords';
  import { settings } from '../../game/settings.svelte.ts';
  import type { SongGame } from '../../game/archetypes/songGame.svelte.ts';
  import { tr } from '../../i18n';

  let { game, pulse }: { game: SongGame; pulse: number } = $props();

  const view = $derived(game.view);
  const task = $derived(view.task);
  const board = $derived(view.board);
  const hint = $derived(game.hintTarget);
  const m = $derived(settings.reducedMotion ? 0 : 1);
  const open = $derived((game.playing || game.free) && !game.playback);

  /** Píseň na desce (null u úloh s jediným rozkazem) a její právě zaznělý úder. */
  const song = $derived.by(() => {
    const lines = songOn(task, board);
    return lines && run(lines);
  });
  const beat = $derived(song && game.beats ? beatAt(song, game.beats - 1) : undefined);
  const heart = $derived(song ? (beat?.heart ?? 0) : board.heart);
  const goal = $derived(task.mode === 'beat' || task.mode === 'write' || task.mode === 'order' ? task.goal : null);
  const code = $derived(editedCode(board));
  const book = $derived(task.book ?? game.level.config.book ?? null);
  const quiz = $derived(game.phase === 'quiz' && !!game.question && !game.holding);

  // Deska zmizela (odchod z komnaty, další část): nedoznělá píseň nesmí hrát dál.
  $effect(() => () => game.stop());
</script>

<div class="song">
  {#key pulse}
    {#if pulse > 0}<div class="pulse" aria-hidden="true"></div>{/if}
  {/key}

  <header class="task">
    {#key task}
      <p class="task-text carved" in:fly={{ y: -8, duration: 260 * m }}><Rich text={task.say} /></p>
    {/key}
    <Pips total={game.level.config.tasks.length} done={game.state.step} />
  </header>

  <div class="bench">
    {#if task.mode !== 'tip' && task.mode !== 'write'}
      <div class="col">
        <Lines {game} {task} {board} now={beat?.line ?? -1} />
        {#if task.mode === 'own' && !quiz}
          <div class="edit">
            <button type="button" class="btn btn-ghost" class:highlight={!!hint && 'drop' in hint} disabled={!open || board.lines.length <= 1} onclick={() => game.dropLine()}>{tr('Ubrat řádek')}</button>
            <button type="button" class="btn btn-ghost" class:highlight={!!hint && 'add' in hint} disabled={!open || board.lines.length >= (game.free ? FREE_LINES : MAX_LINES)} onclick={() => game.addLine()}>{tr('Přidat řádek')}</button>
          </div>
          {#if game.free}<p class="note">{songSize(board.lines)}</p>{/if}
        {:else if task.mode === 'order'}
          <div class="cards" role="group" aria-label={tr('Karty s rozkazy')}>
            {#each task.cards as c, k (k)}
              {@const used = board.picks.includes(k)}
              {@const marked = !!hint && 'card' in hint && hint.card === k}
              <button type="button" class="card stone" class:used class:highlight={marked} disabled={!open || used || board.picks.length >= task.slots} onclick={() => game.placeCard(k)}>
                <span class="pair" aria-hidden="true"><Glyph value={c >> 4} size={20} /><Glyph value={c & 15} size={20} /><code>{toHex(c, 2)}</code></span>
                {commandName(c)}
                {#if marked}<span class="visually-hidden">{tr(', ukázka kroku')}</span>{/if}
              </button>
            {/each}
          </div>
        {/if}
      </div>
    {/if}

    <!-- Prostřední sloupec je cesta rozkazu: co Srdce drží, co hráč píše a tlačítko, které to udeří. -->
    <div class="col desk">
      {#if task.mode === 'write' && !game.free}
        <ol class="found" aria-label={tr('Nalezené rozkazy')}>
          {#each Array.from({ length: task.need }, (_, k) => board.found[k]) as c, k (k)}
            <li class:full={c !== undefined}>{c === undefined ? '?' : commandName(c)}</li>
          {/each}
        </ol>
      {/if}
      {#if task.mode !== 'short'}
        <Heart value={heart} goal={goal !== null && !game.free ? goal : null} beat={song ? game.beats : `${board.heart}:${board.moves}`} />
      {/if}
      {#if song && task.mode !== 'fix'}<Tune run={song} beats={game.beats} />{/if}
      {#if task.mode === 'tip'}
        <Octave code={task.code} />
        <div class="tip">
          <span class="caption" aria-hidden="true">{tr('Po úderu bude držet')}</span>
          <div class="dial" class:highlight={!!hint && 'tip' in hint}>
            <Dial value={view.done ? board.heart : board.tip} wheels={1} span={{ min: 0, max: HEART_MAX, name: tr('co bude Srdce držet') }} disabled={!open} onNudge={(_, d) => game.nudgeTip(d)} />
          </div>
        </div>
      {/if}
      <!-- V kvízu stůl s krystaly zmizí: píseň a kniha zůstanou, otázka se vejde pod ně. -->
      {#if code !== null && !quiz}
        <Octave {code} disabled={!open} hintBit={hint && 'bit' in hint ? hint.bit : null} onToggle={(bit) => game.toggle(bit)} />
        <p class="note">{`${task.mode === 'write' || task.mode === 'short' ? tr('Rozkaz') : tr`Řádek ${board.at + 1}`}: ${commandName(code, book ?? undefined)}`}</p>
      {:else if task.mode === 'fix' && !quiz}
        <p class="note">{tr('Dotkni se řádku, který chceš opravit.')}</p>
      {/if}
      {#if task.mode === 'short' && game.free}
        <p class="note">{differsAt(task.lines, board.lines[0]) === null ? tr('Od každého čísla vyjde totéž co dlouhá píseň.') : shortWrong(task, board.lines[0])}</p>
      {/if}
      {#if !quiz && task.mode !== 'beat' && !(task.mode === 'short' && game.free)}
        <div class="actions">
          {#if canStep(task) || (game.free && song)}
            <button type="button" class="btn btn-ghost btn-lg" onclick={() => game.next()} disabled={!open || song?.beats.length === 0}>{tr('Úder')}</button>
          {/if}
          <button
            type="button"
            class="btn btn-lg"
            class:btn-primary={task.mode !== 'why' || board.shown === 0}
            class:btn-ghost={task.mode === 'why' && board.shown > 0}
            class:highlight={!!hint && 'play' in hint}
            onclick={() => game.sing()}
            disabled={!game.ready || !!game.playback}>{singLabel(task)}</button
          >
        </div>
      {/if}
    </div>

    {#if book && task.mode !== 'order'}
      <!-- Na telefonu stojí kniha u čtení a zápisu rozkazu nahoře, u písně pod tlačítkem. -->
      <div class="col" class:lead={task.mode === 'tip' || task.mode === 'write'}><CommandBook ops={book} /></div>
    {/if}
  </div>

  {#if quiz}
    {#key game.quizIndex}
      <Quiz {game} />
    {/key}
  {:else if task.mode === 'why' && (board.shown > 0 || view.done)}
    <div class="options">
      {#each task.options as o, k (k)}
        {@const marked = !!hint && 'option' in hint && hint.option === k}
        <button type="button" class="option stone" class:wrong={board.tried.includes(k)} class:right={(view.done || game.free) && k === task.correct} class:highlight={marked} disabled={!game.playing || board.tried.includes(k)} onclick={() => game.pick(k)}>
          <span class="label">{o.label}</span>
          {#if board.tried.includes(k)}<span class="visually-hidden">{tr('(nesprávně)')}</span>{/if}
          {#if marked}<span class="visually-hidden">{tr(', ukázka kroku')}</span>{/if}
        </button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .song {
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
  .task-text {
    max-width: 46rem;
    margin: 0;
    font-size: var(--fs-base);
    color: var(--text-muted);
  }
  .bench {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: center;
    gap: 16px 28px;
    width: 100%;
  }
  .col {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    max-width: 100%;
    min-width: 0;
  }
  .edit,
  .actions,
  .cards {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
  }
  .cards {
    max-width: 380px;
  }
  .card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    min-width: 104px;
    min-height: 58px;
    padding: 8px 12px;
    border: 1px solid rgba(255, 236, 200, 0.16);
    border-radius: 9px;
    color: var(--text);
    font: inherit;
    cursor: pointer;
  }
  .card:hover:not(:disabled) {
    border-color: var(--lumen);
  }
  .card:disabled {
    cursor: default;
  }
  .card.used {
    opacity: 0.35;
  }
  .pair {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  code {
    margin-left: 4px;
    font-family: var(--font-mono);
    font-weight: 700;
  }
  .found {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .found li {
    min-width: 88px;
    padding: 6px 10px;
    border: 1px dashed rgba(255, 236, 200, 0.3);
    border-radius: 8px;
    font-size: var(--fs-sm);
    text-align: center;
    color: var(--text-muted);
  }
  .found li.full {
    border-style: solid;
    border-color: var(--lumen);
    color: var(--text);
  }
  .note {
    max-width: 340px;
    margin: 0;
    font-size: var(--fs-sm);
    text-align: center;
    color: var(--text-muted);
  }
  /* Čtená oktáva se vejde vedle sebe, psaná má čtveřice pod sebou: vedle zbude místo na píseň i knihu. */
  .desk {
    width: 380px;
  }
  .tip {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .caption {
    max-width: 7em;
    font-size: var(--fs-sm);
    text-align: right;
    color: var(--text-muted);
  }
  .dial {
    border-radius: 16px;
  }
  .options {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
    gap: 10px;
    width: min(680px, 100%);
  }
  .option {
    min-height: 56px;
    padding: 10px 14px;
    border: 1px solid rgba(255, 236, 200, 0.16);
    border-radius: 10px;
    color: var(--text);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .option:hover:not(:disabled) {
    border-color: var(--lumen);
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
  .card:focus-visible,
  .option:focus-visible,
  .highlight {
    outline: 3px solid var(--lumen);
    outline-offset: 2px;
  }
  /* Telefon na šířku: píseň a Srdce vedle sebe, ať se při zpěvu neposouvá. */
  @media (max-height: 500px) and (orientation: landscape) {
    .bench {
      gap: 12px 20px;
    }
    .desk {
      width: 340px;
    }
  }
  @media (max-width: 560px) {
    .lead {
      order: -1;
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
