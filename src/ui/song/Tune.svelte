<!--
  Melodie: co Srdce drželo po jednotlivých úderech, zleva doprava. Návrat na dřívější řádek je šipka, za
  písní, která skončila, je ticho (malým písmenem: rozkaz Ticho hráč pozná až ve F-3). Sloupec nad číslem ukazuje výšku tónu.
  Props: run (celá píseň), beats (kolik úderů už zaznělo). Použití: song/Song.svelte, song/Epilogue.svelte.
-->
<script lang="ts">
  import Icon from '../Icon.svelte';
  import { HEART_MAX, beatAt, songLength, type Run } from '../../core/puzzles/song';
  import { tr } from '../../i18n';

  let { run, beats }: { run: Run; beats: number } = $props();

  const shown = $derived(Array.from({ length: beats }, (_, k) => beatAt(run, k)).filter((b) => !!b));
  const over = $derived(beats >= songLength(run));
</script>

<ol class="tune" aria-label={tr('Melodie po úderech')}>
  {#each shown as b, k (k)}
    <li class:jump={!b.rings} class:last={k === shown.length - 1}>
      {#if b.rings}
        <span class="bar" style:height="{4 + (b.heart / HEART_MAX) * 30}px" aria-hidden="true"></span>
        <span class="num">{b.heart}</span>
      {:else}
        <span class="visually-hidden">{tr('zpátky na dřívější řádek')}</span>
        <span aria-hidden="true"><Icon name="restart" size={18} /></span>
      {/if}
    </li>
  {/each}
  {#if beats > 0 && over}
    <li class="end">{run.end === 'loop' ? tr('a tak dál') : tr('ticho')}</li>
  {/if}
</ol>

<style>
  .tune {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: center;
    gap: 4px 6px;
    min-height: 62px;
    max-width: 340px;
    line-height: 1.2;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    min-width: 24px;
  }
  .bar {
    width: 12px;
    border-radius: 3px 3px 0 0;
    background: linear-gradient(180deg, #ffe3a3, #b9812f);
  }
  .num {
    font-family: var(--font-mono);
    font-weight: 700;
  }
  .last .num {
    color: var(--lumen-glow);
  }
  .jump {
    padding-bottom: 3px;
    color: var(--text-muted);
  }
  .end {
    padding: 0 0 2px 4px;
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
</style>
