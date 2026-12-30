<!--
  Strom kódů (Mozaika, úlohy decode a plant): od kořene vede stín vlevo a světlo vpravo, na konci cesty je
  písmeno. Při čtení (decode) je nahoře zpráva bez mezer a hráč se dotkne písmene, ke kterému krystaly
  vedou. Při sázení (plant) dotek posune písmeno o místo blíž ke kořeni a pod stromem je délka zprávy.
  Props: game, task, board, done. Použití: mosaic/Mosaic.svelte.
-->
<script lang="ts">
  import { codeStream, decoded, plantCost, type DecodeTask, type MosaicState, type PlantTask } from '../../core/puzzles/mosaic';
  import { leafWords } from '../../game/words/mosaicWords';
  import { plural } from '../../game/words/text';
  import type { MosaicGame } from '../../game/archetypes/mosaicGame.svelte.ts';
  import { tr } from '../../i18n';

  let { game, task, board, done }: { game: MosaicGame; task: DecodeTask | PlantTask; board: MosaicState; done: boolean } = $props();

  const hint = $derived(game.hintTarget);
  const codes = $derived(task.mode === 'decode' ? task.codes.map((c) => c.code) : task.codes);
  /** Rozestup listů a pater stromu v souřadnicích obrázku. */
  const [DX, DY] = [64, 58];
  /** Vrcholy stromu podle začátku kódu: listy zleva, rozcestí uprostřed nad svými větvemi. */
  const nodes = $derived.by(() => {
    const at = new Map<string, { x: number; y: number }>();
    [...codes].sort().forEach((c, k) => at.set(c, { x: DX * (k + 0.5), y: 24 + DY * c.length }));
    const place = (prefix: string): { x: number; y: number } => {
      const known = at.get(prefix);
      if (known) return known;
      const [a, b] = [place(`${prefix}0`), place(`${prefix}1`)];
      const p = { x: (a.x + b.x) / 2, y: 24 + DY * prefix.length };
      at.set(prefix, p);
      return p;
    };
    place('');
    return at;
  });
  const width = $derived(DX * codes.length);
  const height = $derived(24 + DY * Math.max(...codes.map((c) => c.length)) + 34);
  /** Kolik krystalů zprávy už je přečtených. */
  const read = $derived(task.mode === 'decode' ? codeStream(task, decoded(task, board.trail)).length : 0);
  const stream = $derived(task.mode === 'decode' ? codeStream(task) : '');
  const cost = $derived(task.mode === 'plant' ? plantCost(task, board.trail) : 0);
  const secret = $derived(task.mode === 'plant' && !!task.hidden && !done && !game.free);
  const letterAt = (k: number): string => (task.mode === 'decode' ? task.codes[k].char : task.letters[board.trail[k]].char);
</script>

<div class="tree-task">
  {#if task.mode === 'decode'}
    <p class="stream" aria-label={tr`Zpráva: přečteno ${read} z ${stream.length} krystalů, dál ${stream.slice(read) || tr('nic')}`}>
      {#each [...stream] as c, k (k)}<span class="bit" class:on={c === '1'} class:read={k < read} class:next={k === read} aria-hidden="true">{c}</span>{/each}
    </p>
    <p class="word" role="status"><span class="visually-hidden">{tr('Zatím přečteno:')} </span>{decoded(task, board.trail) || '·'}</p>
  {/if}

  <div class="tree" style:width="{width}px" style:aspect-ratio="{width} / {height}" role="group" aria-label={tr('Strom kódů')}>
    <svg viewBox="0 0 {width} {height}" aria-hidden="true">
      {#each [...nodes].filter(([p]) => p !== '') as [prefix, p] (prefix)}
        {@const up = nodes.get(prefix.slice(0, -1))!}
        {@const light = prefix.endsWith('1')}
        <line class:light x1={up.x} y1={up.y} x2={p.x} y2={p.y} />
        <text class:light x={(up.x + p.x) / 2 + (light ? 9 : -9)} y={(up.y + p.y) / 2 + 2}>{light ? 1 : 0}</text>
      {/each}
      <circle class="root" cx={nodes.get('')!.x} cy={nodes.get('')!.y} r="7" />
      {#each [...nodes].filter(([p]) => p !== '' && !codes.includes(p)) as [prefix, p] (prefix)}<circle cx={p.x} cy={p.y} r="4" />{/each}
    </svg>
    {#each codes as code, k (code)}
      {@const p = nodes.get(code)!}
      {@const marked = !!hint && 'leaf' in hint && hint.leaf === k}
      <button
        type="button"
        class="leaf stone"
        class:wrong={task.mode === 'decode' && board.tried.includes(k)}
        class:hl={marked}
        style:left="{(p.x / width) * 100}%"
        style:top="{(p.y / height) * 100}%"
        disabled={task.mode === 'decode' ? !game.playing || board.tried.includes(k) : (!game.playing && !game.free) || k === 0}
        aria-label="{task.mode === 'decode' ? tr`Písmeno ${task.codes[k].char}, kód ${code}` : `${leafWords(task, board.trail, k)}${k ? tr(', posunout blíž ke kořeni') : ''}`}{marked ? tr(', ukázka kroku') : ''}"
        onclick={() => game.leaf(k)}
      >
        <span class="char">{letterAt(k)}</span>
        {#if task.mode === 'plant'}<span class="count">{task.letters[board.trail[k]].count}</span>{/if}
      </button>
    {/each}
  </div>

  {#if task.mode === 'plant'}
    <p class="cost" role="status">{tr`Zpráva: ${secret ? '?' : cost} ${secret ? tr('krystalů') : plural(cost, 'krystal', 'krystaly', 'krystalů')}. Dotek posune písmeno o místo blíž ke kořeni.`}</p>
  {/if}
</div>

<style>
  .tree-task {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    max-width: 100%;
  }
  .stream {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 3px;
    margin: 0;
  }
  .bit {
    display: grid;
    place-items: center;
    width: 24px;
    height: 28px;
    border-radius: 5px;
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
  .bit.read {
    opacity: 0.35;
  }
  .bit.next {
    outline: 2px solid var(--lumen);
    outline-offset: 2px;
  }
  .word {
    min-height: 1.3em;
    margin: 0;
    font-family: var(--font-mono);
    font-size: var(--fs-xl);
    font-weight: 700;
    letter-spacing: 0.18em;
    color: var(--lumen);
  }
  .tree {
    position: relative;
    max-width: calc(100vw - 32px);
  }
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  line {
    stroke: #b7a9cc;
    stroke-width: 3;
  }
  line.light {
    stroke: #e6b45c;
  }
  text {
    fill: var(--cell-off-ink);
    font-family: var(--font-mono);
    font-size: 14px;
    font-weight: 700;
    text-anchor: middle;
  }
  text.light {
    fill: var(--lumen-glow);
  }
  circle {
    fill: #b7a9cc;
  }
  .root {
    fill: var(--lumen);
  }
  .leaf {
    position: absolute;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    padding: 0;
    transform: translate(-50%, -30%);
    border: 1px solid rgba(255, 236, 200, 0.2);
    border-radius: 10px;
    color: var(--text);
    font-family: var(--font-mono);
    line-height: 1.05;
    cursor: pointer;
  }
  .leaf:disabled {
    cursor: default;
  }
  .leaf:hover:not(:disabled) {
    border-color: var(--lumen);
  }
  .char {
    font-size: var(--fs-lg);
    font-weight: 700;
  }
  .count {
    font-size: var(--fs-xs);
    color: var(--lumen-glow);
  }
  .leaf.wrong {
    opacity: 0.45;
    text-decoration: line-through;
  }
  .leaf:focus-visible {
    outline: 3px solid var(--lumen);
    outline-offset: 2px;
  }
  .cost {
    margin: 0;
    font-size: var(--fs-sm);
    text-align: center;
    color: var(--text);
  }
</style>
