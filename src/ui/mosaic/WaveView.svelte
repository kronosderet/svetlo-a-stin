<!--
  Vlna a její měření: hladká čára je hlas, body a schody zápis, který z ní Lumenité udělali.
  Props: wave (předloha, null ji skryje), heights a levels (měření), size, label.
  Použití: mosaic/Shelf.svelte, Choice.svelte.
-->
<script lang="ts">
  import { waveAt, type Wave } from '../../core/media';

  interface Props {
    wave?: Wave | null;
    heights?: readonly number[];
    levels?: number;
    width?: number;
    height?: number;
    label?: string;
  }
  let { wave = null, heights = [], levels = 2, width = 260, height = 110, label }: Props = $props();

  const PAD = 6;
  const y = (v: number): number => PAD + (1 - v) * (height - 2 * PAD);
  const curve = $derived(
    wave ? Array.from({ length: 161 }, (_, k) => `${k ? 'L' : 'M'}${((k / 160) * width).toFixed(1)} ${y(waveAt(wave, k / 160)).toFixed(1)}`).join('') : '',
  );
  const points = $derived(heights.map((h, k) => ({ x: (k / heights.length) * width, y: y(h / (levels - 1)) })));
  const steps = $derived(points.length ? points.map((p, k) => `${k ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}L${(((k + 1) / points.length) * width).toFixed(1)} ${p.y.toFixed(1)}`).join('') : '');
</script>

<svg class="wave" viewBox="0 0 {width} {height}" style:width="{width}px" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'}>
  {#if steps}<path class="steps" d={steps} />{/if}
  {#if curve}<path class="curve" d={curve} />{/if}
  {#each points as p, k (k)}<circle cx={p.x} cy={p.y} r="3" />{/each}
</svg>

<style>
  .wave {
    display: block;
    max-width: 100%;
    height: auto;
    border-radius: 6px;
    background: rgba(10, 7, 4, 0.5);
  }
  path {
    fill: none;
    stroke-linejoin: round;
  }
  .curve {
    stroke: #8fa8e8;
    stroke-width: 2;
    stroke-dasharray: 5 4;
  }
  .steps {
    stroke: var(--lumen);
    stroke-width: 2.4;
  }
  circle {
    fill: #fff0c4;
  }
</style>
