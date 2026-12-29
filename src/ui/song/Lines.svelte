<!--
  Píseň: řádky pod sebou, každý jedna oktáva (dva glyfy, šestnáctkový zápis a jméno rozkazu). Podle úlohy je
  řádek úder (F-0), místo pro kartu, řádek k úpravě, nebo jen zápis. Při opravě má navíc sloupce má znít a zní.
  Poslední řádek písně Lumenitů (F-3) zůstane pod prachem, dokud píseň nezazní: proč Srdce utichlo, má hráč zjistit.
  Props: game, task, board, now (řádek, který právě zní, −1 = žádný). Použití: song/Song.svelte.
-->
<script lang="ts">
  import Glyph from '../Glyph.svelte';
  import { toHex } from '../../core/bits';
  import { beatAt, editable, run, songOn, wanted, type SongState, type SongTask } from '../../core/puzzles/song';
  import { commandName } from '../../game/words/songWords';
  import type { SongGame } from '../../game/archetypes/songGame.svelte.ts';
  import { tr } from '../../i18n';

  let { game, task, board, now }: { game: SongGame; task: SongTask; board: SongState; now: number } = $props();

  const hint = $derived(game.hintTarget);
  const open = $derived((game.playing || game.free) && !game.playback);
  /** Rozkazy, které hráč už má v knize; ostatní se nejmenují. */
  const known = $derived(task.book ?? game.level.config.book);
  /** Oktávy na řádcích; prázdné místo skládané písně je null. */
  const lines = $derived.by((): (number | null)[] => {
    if (task.mode === 'beat' || task.mode === 'short') return task.lines;
    if (task.mode === 'order') return Array.from({ length: task.slots }, (_, k) => (board.picks[k] === undefined ? null : task.cards[board.picks[k]]));
    return songOn(task, board) ?? [];
  });
  /** Předpis opravované písně a co zatím zaznělo. */
  const want = $derived(task.mode === 'fix' ? wanted(task) : null);
  const song = $derived(want ? run(board.lines) : null);
  const got = (k: number): string => {
    if (!song || k >= game.beats) return '';
    const b = beatAt(song, k);
    return b?.rings && b.line === k ? String(b.heart) : '–';
  };

  /** Řádek, který hráč uvidí, až píseň dozní (−1 = žádný). */
  const veiled = $derived(task.mode === 'why' && board.shown === 0 && !game.free ? task.lines.length - 1 : -1);

  /** Co udělá dotek řádku; null = řádek je jen k přečtení. */
  function touch(k: number): (() => void) | null {
    if (task.mode === 'beat') return () => game.beat(k);
    if (task.mode === 'order') return board.picks[k] === undefined ? null : () => game.takeBack(k);
    return editable(task, board, k) ? () => game.select(k) : null;
  }
  const marked = (k: number): boolean => !!hint && (('beat' in hint && hint.beat === k) || ('line' in hint && hint.line === k) || ('slot' in hint && hint.slot === k));
  const label = (k: number, code: number): string => {
    const name = tr`Řádek ${k + 1}: ${commandName(code, known)}`;
    const what = task.mode === 'beat' ? tr('. Udeř.') : task.mode === 'order' ? tr('. Vrať kartu.') : k === board.at ? tr(', právě píšeš') : tr('. Přepiš.');
    const notes = want ? `${tr`, má znít ${want[k]}`}${got(k) ? tr`, zní ${got(k)}` : ''}` : '';
    return `${name}${notes}${what}${marked(k) ? tr(' Ukázka kroku.') : ''}`;
  };
</script>

{#snippet inside(k: number, code: number | null)}
  <span class="no">{k + 1}</span>
  {#if code === null}
    <span class="empty">{tr('prázdný řádek')}</span>
  {:else if k === veiled}
    <span class="dust" aria-hidden="true"></span>
    <span class="empty">{tr('pod prachem')}</span>
  {:else}
    <!-- V F-0 je řádek jen jméno a dotek je úder; že je to oktáva, přijde až v F-1. -->
    {#if task.mode !== 'beat'}
      <span class="pair"><Glyph value={code >> 4} size={20} /><Glyph value={code & 15} size={20} /></span>
      <code>{toHex(code, 2)}</code>
    {/if}
    <span class="name">{commandName(code, known)}</span>
    {#if task.mode === 'beat'}<span class="hit">{tr('udeř')}</span>{/if}
  {/if}
  {#if want}
    <span class="want">{want[k]}</span>
    <span class="got" class:bad={got(k) !== '' && got(k) !== String(want[k])}>{got(k)}</span>
  {/if}
{/snippet}

<div class="lines" class:fix={!!want}>
  {#if want}
    <p class="head" aria-hidden="true"><span>{tr('má znít')}</span><span>{tr('zní')}</span></p>
  {/if}
  <ol>
    {#each lines as code, k (k)}
      {@const act = code === null ? null : touch(k)}
      <li>
        {#if act && code !== null}
          <button
            type="button"
            class="line stone"
            class:big={task.mode === 'beat'}
            class:now={now === k}
            class:edited={task.mode !== 'beat' && task.mode !== 'order' && board.at === k}
            class:highlight={marked(k)}
            aria-label={label(k, code)}
            disabled={!open}
            onclick={act}
          >
            {@render inside(k, code)}
          </button>
        {:else}
          <div class="line stone-inset" class:plain={task.mode === 'why' || task.mode === 'return'} class:now={now === k}>{@render inside(k, code)}</div>
        {/if}
      </li>
    {/each}
  </ol>
</div>

<style>
  .lines {
    width: 320px;
    max-width: 100%;
  }
  .lines.fix {
    width: 350px;
  }
  @media (max-height: 500px) and (orientation: landscape) {
    .lines,
    .lines.fix {
      width: 262px;
    }
    .lines .want,
    .lines .got,
    .lines .head span {
      width: 30px;
    }
    .line:not(.big) {
      gap: 7px;
      padding: 4px 10px;
    }
  }
  .head {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin: 0 12px 4px 0;
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }
  .head span {
    width: 42px;
    text-align: center;
  }
  ol {
    display: flex;
    flex-direction: column;
    gap: 5px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .line {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 46px;
    padding: 6px 12px;
    border: 1px solid rgba(255, 236, 200, 0.14);
    border-radius: 9px;
    color: var(--text);
    font: inherit;
    text-align: left;
  }
  button.line {
    cursor: pointer;
  }
  button.line:disabled {
    cursor: default;
  }
  button.line:hover:not(:disabled) {
    border-color: var(--lumen);
  }
  /* Řádek jen ke čtení nemusí být velký jako dotykový cíl. */
  .line.plain {
    min-height: 36px;
    padding-block: 3px;
  }
  .line.big {
    min-height: 60px;
    font-size: var(--fs-lg);
  }
  .dust {
    width: 58px;
    height: 20px;
    border-radius: 3px;
    background: repeating-linear-gradient(115deg, rgba(255, 236, 200, 0.22) 0 3px, rgba(255, 236, 200, 0.08) 3px 7px);
  }
  .no {
    width: 1.2em;
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  .pair {
    display: inline-flex;
    gap: 4px;
  }
  code {
    font-family: var(--font-mono);
    font-weight: 700;
  }
  .name {
    flex: 1;
    min-width: 0;
  }
  .hit {
    font-size: var(--fs-sm);
    color: var(--lumen);
  }
  .empty {
    flex: 1;
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  .want,
  .got {
    width: 42px;
    font-family: var(--font-mono);
    font-weight: 700;
    text-align: center;
  }
  .want {
    color: var(--text-muted);
  }
  .got.bad {
    color: #ffb59a;
    text-decoration: underline wavy;
    text-underline-offset: 4px;
  }
  /* Řádek, který právě zní: světlý pruh u kraje, ne jen barva. */
  .now {
    border-color: var(--lumen);
    box-shadow: inset 5px 0 0 var(--lumen);
  }
  .edited {
    border-color: var(--lumen);
    border-style: dashed;
  }
  .line:focus-visible,
  .highlight {
    outline: 3px solid var(--lumen);
    outline-offset: 2px;
  }
</style>
