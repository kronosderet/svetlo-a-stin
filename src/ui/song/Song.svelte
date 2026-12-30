<!--
  Deska Zpěvu (Finále): řádky písně, Srdce s melodií a stůl, na kterém hráč čte nebo píše oktávu rozkazu
  podle knihy. Tlačítko pod deskou rozkaz udeří, porovná, nebo píseň zazpívá. Delší vlastní píseň Srdce přijme
  a hráč si vybere, jestli zkusí kratší. Po úlohách kvíz, po vyřešení volná hra.
  Rozložení: na počítači tři sloupce vedle sebe, ať je tlačítko vidět nad bublinou Echa i v nízkém okně, na
  telefonu u čtení rozkazu Srdce s oktávou vlevo a kotouč vpravo.
  Props: game (SongGame), pulse (záblesk po splněné úloze).
  Použití: screens/Level.svelte.
-->
<script lang="ts">
  import { tick } from 'svelte';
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
  import { autofocus } from '../actions';
  import { ACTS } from '../../content/levels';
  import { toHex } from '../../core/bits';
  import { FREE_LINES, HEART_MAX, MAX_LINES, beatAt, canStep, differsAt, editedCode, run, songLength, songOn } from '../../core/puzzles/song';
  import { commandName, shortWrong, singLabel, songSize } from '../../game/words/songWords';
  import { progress } from '../../game/progress/progress.svelte.ts';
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
  /** Zvýrazněný řádek: ten, který zní, a když píseň dozní, ten, na kterém Srdce přestalo (má-li ho píseň). */
  const now = $derived.by(() => {
    // Bez jediného úderu se ještě nezpívalo: nová vlastní píseň (samé Ticho) by jinak svítila hned.
    const stop = song && game.beats > 0 && game.beats >= songLength(song) ? song.stop : null;
    return stop !== null && songOn(task, board)?.[stop] !== undefined ? stop : (beat?.line ?? -1);
  });
  const goal = $derived(task.mode === 'beat' || task.mode === 'write' || task.mode === 'order' ? task.goal : null);
  const code = $derived(editedCode(board));
  const book = $derived(task.book ?? game.level.config.book ?? null);
  /** Kniha má i rozkazy, které hráč teprve uvidí (Ticho a Znovu na začátku F-3). */
  const closed = $derived((task.book?.length ?? Infinity) < (game.level.config.book?.length ?? 0));
  const quiz = $derived(game.phase === 'quiz' && !!game.question && !game.holding);
  /** Kolik komnat Finále je dohraných: tolik dvojic čelistí na Srdci svítí. */
  const light = $derived(ACTS[ACTS.length - 1].levels.filter((l) => progress.levels[l.id]).length);
  /** Možnosti (proč Srdce utichlo) se otevřou, až píseň zazní, a stojí na místě knihy. */
  const answers = $derived(task.mode === 'why' && (board.shown > 0 || view.done));

  /**
   * Co se po dozpívání nově objeví (možnosti, rozhodnutí o délce), je na telefonu pod trámem. Stránka se
   * posune jen o tolik, kolik chybí, ať zůstane vidět i konec písně nad tím.
   */
  let answersEl: HTMLElement | undefined = $state();
  let actionsEl: HTMLElement | undefined = $state();
  const fresh = $derived(!game.playing ? undefined : game.offered ? actionsEl : answers ? answersEl : undefined);
  /** Úloha, u které stránka k možnostem už sjela: při dalším poslechu zůstane tam, kde ji hráč má. */
  let answered: typeof task | null = null;
  $effect(() => {
    const el = fresh;
    if (!el) return;
    if (!game.offered) {
      if (answered === task) return;
      answered = task;
    }
    tick().then(() => {
      const box = el.getBoundingClientRect();
      // data-dock: co všechno drží nad spodním okrajem (trám, případně Echo nad ním).
      const dock = Math.min(innerHeight, ...[...document.querySelectorAll('.actionbar, [data-dock]')].map((d) => d.getBoundingClientRect().top));
      const by = Math.min(box.bottom + 10 - dock, box.top - 10);
      if (by > 0) scrollBy({ top: by, behavior: settings.reducedMotion ? 'instant' : 'smooth' });
    });
  });

  /** Nová úloha začíná zadáním: stránka posunutá k možnostem nebo ke kvízu by ho nechala nad horním okrajem. */
  let taskEl: HTMLElement | undefined = $state();
  $effect(() => {
    void task;
    tick().then(() => {
      const top = taskEl?.getBoundingClientRect().top ?? 0;
      if (top < 0) scrollBy({ top: top - 8, behavior: 'instant' });
    });
  });

  /** Zkusit kratší: tlačítka rozhodnutí zmizí, fokus přejde na první úpravu, která píseň zkrátí. */
  let dropBtn: HTMLButtonElement | undefined = $state();
  function shorter() {
    game.shorter();
    tick().then(() => dropBtn?.focus());
  }

  // Deska zmizela (odchod z komnaty, další část): nedoznělá píseň nesmí hrát dál.
  $effect(() => () => game.stop());
</script>

<div class="song">
  {#key pulse}
    {#if pulse > 0}<div class="pulse" aria-hidden="true"></div>{/if}
  {/key}

  <header class="task" bind:this={taskEl}>
    {#key task}
      <p class="task-text carved" in:fly={{ y: -8, duration: 260 * m }}><Rich text={task.say} /></p>
    {/key}
    <Pips total={game.level.config.tasks.length} done={game.state.step} />
  </header>

  <div class="bench {task.mode}" class:asking={quiz}>
    {#if task.mode !== 'tip' && task.mode !== 'write'}
      <div class="col">
        <Lines {game} {task} {board} {now} />
        {#if task.mode === 'own' && !quiz}
          <div class="edit">
            <button type="button" class="btn btn-ghost" class:highlight={!!hint && 'drop' in hint} bind:this={dropBtn} disabled={!open || board.lines.length <= 1} onclick={() => game.dropLine()}>{tr('Ubrat řádek')}</button>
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
      {#if task.mode !== 'short'}
        <div class="machine">
          <Heart value={heart} goal={goal !== null && !game.free ? goal : null} beat={song ? game.beats : `${board.heart}:${board.moves}`} {light} beside={task.mode === 'write'} />
          {#if song && task.mode === 'order'}
            <Tune run={song} beats={game.beats} />
          {:else if song && task.mode !== 'fix'}
            <!-- Rámeček drží místo i před zpěvem, ať Srdce při prvním tónu neuskočí. -->
            <div class="score stone-inset">
              <span class="caption" aria-hidden="true">{tr('melodie')}</span>
              <Tune run={song} beats={game.beats} />
            </div>
          {/if}
          {#if task.mode === 'write' && !game.free}
            <ol class="found" aria-label={tr('Nalezené rozkazy')}>
              {#each Array.from({ length: task.need }, (_, k) => board.found[k]) as c, k (k)}
                <li class:full={c !== undefined}>{c === undefined ? '?' : commandName(c)}</li>
              {/each}
            </ol>
          {/if}
        </div>
      {/if}
      {#if task.mode === 'tip'}<Octave code={task.code} />{/if}
      <!-- V kvízu stůl s krystaly zmizí: píseň a kniha zůstanou, otázka se vejde pod ně. -->
      {#if code !== null && !quiz}
        <Octave {code} disabled={!open} hintBit={hint && 'bit' in hint ? hint.bit : null} onToggle={(bit) => game.toggle(bit)} />
      {/if}
      {#if task.mode === 'short' && game.free}
        <p class="note">{differsAt(task.lines, board.lines[0]) === null ? tr('Od každého čísla vyjde totéž co dlouhá píseň.') : shortWrong(task, board.lines[0])}</p>
      {/if}
      {#if !quiz && task.mode !== 'beat' && task.mode !== 'tip'}
        <div class="run">
          {#if game.offered}
            <p class="note whole">{tr('Píseň sedí. Jde to i kratší.')}</p>
          {:else if code !== null}
            <p class="note">{`${task.mode === 'write' || task.mode === 'short' ? tr('Rozkaz') : tr`Řádek ${board.at + 1}`}: ${commandName(code, book ?? undefined)}`}</p>
          {:else if task.mode === 'fix'}
            <p class="note">{tr('Dotkni se řádku, který chceš opravit.')}</p>
          {/if}
          {#if !(task.mode === 'short' && game.free)}{@render actions()}{/if}
        </div>
      {/if}
    </div>

    {#if task.mode === 'tip' && !quiz}
      <div class="col ask">
        <span class="caption" aria-hidden="true">{tr('Po úderu bude držet')}</span>
        <div class="dial" class:highlight={!!hint && 'tip' in hint}>
          <Dial value={view.done ? board.heart : board.tip} wheels={1} span={{ min: 0, max: HEART_MAX, name: tr('co bude Srdce držet') }} disabled={!open} onNudge={(_, d) => game.nudgeTip(d)} />
        </div>
        {@render actions()}
      </div>
    {/if}

    {#if answers && task.mode === 'why'}
      <!-- Zkoušená možnost je jen aria-disabled (hra ji sama nepřijme): fokus po chybě zůstane na ní, jako v kvízu. -->
      <div class="col options" bind:this={answersEl}>
        {#each task.options as o, k (k)}
          {@const marked = !!hint && 'option' in hint && hint.option === k}
          <button type="button" class="option stone" class:wrong={board.tried.includes(k)} class:right={(view.done || game.free) && k === task.correct} class:highlight={marked} disabled={!game.playing} aria-disabled={board.tried.includes(k) ? 'true' : undefined} onclick={() => game.pick(k)}>
            <span class="label">{o.label}</span>
            {#if board.tried.includes(k)}<span class="visually-hidden">{tr('(nesprávně)')}</span>{/if}
            {#if marked}<span class="visually-hidden">{tr(', ukázka kroku')}</span>{/if}
          </button>
        {/each}
      </div>
    {:else if book && task.mode !== 'order'}
      <div class="col"><CommandBook ops={book} {closed} /></div>
    {/if}
  </div>

  {#if quiz}
    {#key game.quizIndex}
      <Quiz {game} />
    {/key}
  {/if}
</div>

{#snippet actions()}
  <div class="actions" bind:this={actionsEl}>
    {#if game.offered}
      <!-- Přijatá píseň, která jde zkrátit: rozhoduje hráč. Enter stiskne tlačítko s fokusem. -->
      <button type="button" class="btn btn-lg btn-primary" class:highlight={!!hint && 'shorter' in hint} onclick={shorter} use:autofocus>{tr('Zkusit kratší')}</button>
      <button type="button" class="btn btn-lg btn-ghost" onclick={() => game.keep()}>{tr('Nechat takhle')}</button>
    {:else}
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
    {/if}
  </div>
{/snippet}

<style>
  .song {
    position: relative;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: clamp(8px, 1.6vh, 20px);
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
    gap: clamp(6px, 1.4vh, 12px);
    text-align: center;
  }
  .task-text {
    max-width: 60rem;
    margin: 0;
    font-size: var(--fs-base);
    line-height: 1.35;
    color: var(--text-muted);
  }
  /*
   * Průměr Srdce podle výšky okna: Echo s trámem zabírá dole asi 140 px, hlavička a zadání nahoře stejně.
   * V F-0 a při skládání z karet je místa víc, tam je Srdce největší věc na obrazovce.
   */
  .bench {
    --heart: clamp(150px, 100vh - 510px, 220px);
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: center;
    gap: 14px 20px;
    width: 100%;
  }
  .bench.beat {
    --heart: clamp(220px, 100vh - 400px, 340px);
    align-items: center;
    gap: 14px 56px;
  }
  .bench.order {
    --heart: clamp(160px, 100vh - 500px, 240px);
  }
  .bench.asking {
    --heart: 150px;
  }
  .col {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    max-width: 100%;
    min-width: 0;
  }
  /* Srdce a melodie vedle sebe: pod nimi zbude výška na oktávu a tlačítko. */
  .machine {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px 14px;
    max-width: 100%;
  }
  .order .machine,
  .write .machine {
    flex-direction: column;
  }
  .why .machine,
  .return .machine,
  .own .machine {
    width: 100%;
  }
  .score {
    flex: 0 1 250px;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    min-height: 100px;
    padding: 8px 10px;
    border-radius: 12px;
  }
  /* Šířka dvou čtveřic: poznámka vedle tlačítek se raději zalomí, než aby odsunula knihu na další řádek. */
  .desk {
    width: 426px;
  }
  .tip .desk,
  .write .desk,
  .beat .desk,
  .order .desk {
    width: auto;
  }
  .run {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 6px 16px;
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
    padding: 6px 12px;
    border: 1px solid rgba(255, 236, 200, 0.16);
    border-radius: 9px;
    color: var(--text);
    font: inherit;
    line-height: 1.3;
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
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .found li {
    min-width: 76px;
    padding: 4px 8px;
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
  .run .note {
    flex: 0 1 auto;
    max-width: 10em;
  }
  .run .note.whole {
    flex-basis: 100%;
    max-width: none;
  }
  .caption {
    font-size: var(--fs-sm);
    line-height: 1.2;
    text-align: center;
    color: var(--text-muted);
  }
  .dial {
    border-radius: 16px;
  }
  /* Šipky kotouče na šířku prstu: na výšku tu na ně místo je. */
  .dial :global(.nudge) {
    height: 44px;
  }
  .options {
    align-items: stretch;
    gap: 8px;
    width: 320px;
  }
  .option {
    min-height: 48px;
    padding: 8px 14px;
    border: 1px solid rgba(255, 236, 200, 0.16);
    border-radius: 10px;
    color: var(--text);
    font: inherit;
    line-height: 1.3;
    text-align: left;
    cursor: pointer;
  }
  .option:hover:not(:disabled, [aria-disabled='true']) {
    border-color: var(--lumen);
  }
  .option:disabled,
  .option[aria-disabled='true'] {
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
  /* Telefon na šířku: zadání na jednom řádku s kosočtverečky, píseň a Srdce vedle sebe, ať se při zpěvu neposouvá. */
  @media (max-height: 500px) and (orientation: landscape) {
    .task {
      flex-flow: row wrap;
      justify-content: center;
      gap: 4px 16px;
    }
    .task-text {
      font-size: var(--fs-md);
      line-height: 1.25;
    }
    .actions .btn-lg {
      min-height: 44px;
    }
    /* Totéž říká Echo a popisky tlačítek: tady by poznámka odsunula tlačítka pod trám. */
    .run .note.whole {
      display: none;
    }
    .bench,
    .bench.order {
      --heart: 128px;
      gap: 8px 14px;
    }
    .bench.beat {
      --heart: 190px;
    }
    .bench.write,
    .bench.fix,
    .bench.return,
    .bench.own {
      --heart: 90px;
    }
    .col {
      gap: 7px;
    }
    .order .machine,
    .write .machine {
      flex-direction: row;
    }
    .bench.tip .ask {
      display: grid;
      grid-template-columns: auto auto;
      align-items: center;
    }
    .bench.tip .caption {
      grid-column: 1 / -1;
    }
    .score {
      min-height: 90px;
      padding: 4px 8px;
    }
  }
  /*
   * Telefon na výšku. Čtení rozkazu má dva sloupce, ať je naráz vidět číslo Srdce, rozkaz i kotouč, kniha
   * pod nimi. Ostatní úlohy jdou pod sebe.
   */
  @media (max-width: 560px) {
    .bench {
      --heart: 150px;
    }
    .bench.beat {
      --heart: clamp(200px, 66vw, 260px);
    }
    .bench.order,
    .bench.fix,
    .bench.return,
    .bench.own {
      --heart: 116px;
    }
    .order .machine {
      flex-direction: row;
      min-width: 300px;
    }
    .options {
      width: 100%;
    }
    .actions .btn-lg {
      padding: 0 16px;
    }
    .bench.tip {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 124px;
      gap: 12px 8px;
    }
    .bench.tip .col:last-child {
      grid-column: 1 / -1;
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
