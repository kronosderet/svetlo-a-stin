<!--
  Obraz z čísel: mřížka bodů, každý bod jedna barva. Body stejné barvy se kreslí jednou cestou, takže
  i jemná mřížka je malé SVG. Hodnoty 0 až 1 jsou světlo (stín až světlo), s rgb čísla RRGGBB.
  Props: cells (po řádcích), width, rgb, size (px), dots (spáry mezi body), label (pro čtečku; bez něj ozdoba).
  Použití: mosaic/Shelf.svelte, Runs.svelte, Choice.svelte.
-->
<script lang="ts">
  import { hexColor } from '../../core/media';

  interface Props {
    cells: readonly number[];
    width: number;
    rgb?: boolean;
    size?: number;
    /** Mezi body je mezera, ať jdou spočítat (řady krátkého zápisu). */
    dots?: boolean;
    label?: string;
  }
  let { cells, width, rgb = false, size = 160, dots = false, label }: Props = $props();

  const height = $derived(cells.length / width);
  const pad = $derived(dots ? 0.07 : 0);
  /** Odstín mezi stínem (tmavá) a světlem (teplá světlá). */
  const shade = (v: number): string => `rgb(${Math.round(25 + v * 230)}, ${Math.round(19 + v * 211)}, ${Math.round(32 + v * 141)})`;
  /** Cesta pro každou barvu: čtverečky, které ji mají. */
  const paths = $derived.by(() => {
    const out = new Map<string, string>();
    cells.forEach((c, k) => {
      const color = rgb ? hexColor(c) : shade(c);
      out.set(color, `${out.get(color) ?? ''}M${(k % width) + pad} ${Math.floor(k / width) + pad}h${1 - 2 * pad}v${1 - 2 * pad}h${2 * pad - 1}z`);
    });
    return [...out];
  });
</script>

<svg
  class="picture"
  class:dots
  viewBox="0 0 {width} {height}"
  style:width="{size}px"
  style:height="{(size * height) / width}px"
  shape-rendering={dots ? 'auto' : 'crispEdges'}
  role={label ? 'img' : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : 'true'}
>
  {#each paths as [color, d] (color)}<path {d} fill={color} />{/each}
</svg>

<style>
  .picture {
    display: block;
    max-width: 100%;
    border-radius: 4px;
    background: var(--cell-off);
  }
  /* Řada bodů: spáry světlejší než stín, ať je vidět i počet stínů. */
  .picture.dots {
    background: #6b5d7d;
  }
</style>
