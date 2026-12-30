<!--
  Perokresba hesla Kodexu: pás kreslený inkoustem na pergamen, vlevo věda Lumenitů, vpravo dnešní zápis.
  Svítící krystal má výplň a paprsky, zhasnutý je prázdný, takže se rozliší i v černobílém tisku. Kresba je
  jen pro oči (aria-hidden): totéž říká text hesla. Heslo bez kresby neukáže nic.
  Props: id (heslo Kodexu). Data kreseb jsou v sketches.ts.
  Použití: KodexPanel.
-->
<script lang="ts">
  import { RUNE_PATH } from '../../content/runes';
  import { richParts } from '../../game/words/text';
  import { CHAR, GEM, HEIGHT, SIZE, SKETCHES, STONE, WIDTH, indexSize } from './sketches';

  let { id }: { id: string } = $props();

  const parts = $derived(Object.hasOwn(SKETCHES, id) ? SKETCHES[id] : null);
</script>

{#if parts}
  <div class="sketch">
    <svg viewBox="0 0 {WIDTH} {HEIGHT}" aria-hidden="true" focusable="false">
      {#each parts as p, k (k)}
        {#if p.kind === 'gem'}
          <g class="gem" class:on={p.on} transform="translate({p.x} {p.y}) scale({p.size})">
            <path class="body" d={GEM.body} />
            <path class="facets" d={GEM.facets} />
            {#if p.on}<path d="{GEM.rays}{GEM[p.rays]}" />{/if}
          </g>
        {:else if p.kind === 'rune'}
          <g transform="translate({p.x} {p.y})">
            <rect x={-STONE} y={-STONE} width={2 * STONE} height={2 * STONE} rx="3" />
            <path class="carving" transform="scale(0.8) translate(-12 -12)" d={RUNE_PATH[p.rune]} />
          </g>
        {:else if p.kind === 'line'}
          <path class:dashed={p.dashed} d={p.d} />
        {:else if p.kind === 'red'}
          <path class="red" d={p.d} />
        {:else if p.kind === 'dot'}
          <circle class:red={p.red} cx={p.x} cy={p.y} r="2.6" />
        {:else if p.kind === 'note'}
          <text class="note" x={p.x} y={p.y + SIZE.small * 0.35} font-size={SIZE.small}>{p.text}</text>
        {:else}
          {@const text = richParts(p.text)}
          {#if p.framed}
            <!-- Index visí pod řádkem, rámeček proto dole sahá níž. -->
            <rect class="red" x={p.x - 7} y={p.y - 9} width={p.text.length * p.size * CHAR + 14} height={text.some((t) => t.kind === 'sub') ? 22 : 18} rx="6" />
          {/if}
          <text x={p.x} y={p.y + p.size * 0.35}>
            {#each text as t, n (n)}{#if t.kind === 'sub'}<tspan font-size={indexSize(p.size)} dy="4">{t.value}</tspan>{:else if t.kind === 'sup'}<tspan font-size={indexSize(p.size)} dy="-6">{t.value}</tspan>{:else if t.kind === 'text'}<tspan font-size={p.size} dy={text[n - 1]?.kind === 'sub' ? -4 : text[n - 1]?.kind === 'sup' ? 6 : 0}>{#each t.value.split(/([∧∨⊻])/) as c, m (m)}{#if m % 2}<tspan class="sign">{c}</tspan>{:else}{c}{/if}{/each}</tspan>{/if}{/each}
          </text>
        {/if}
      {/each}
    </svg>
  </div>
{/if}

<style>
  /* Pás odděluje od textu stejná čárka jako hesla od sebe. */
  .sketch {
    margin-top: 10px;
    padding: 3px 0;
    border-block: 1px dashed rgba(92, 74, 51, 0.4);
  }
  /* 300 jednotek na šířku: na telefonu 360 px kresba vyplní list 1 : 1, na počítači je o kousek větší. */
  svg {
    display: block;
    width: 100%;
    max-width: 20rem;
    margin: 0 auto;
    overflow: visible;
  }
  /* Jedna tloušťka pera pro všechny kresby, ať je krystal jakkoli velký. */
  path,
  rect {
    fill: none;
    stroke: var(--ink);
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
  }
  .dashed {
    stroke: var(--ink-muted);
    stroke-dasharray: 3 4;
  }
  .facets {
    stroke-width: 1;
  }
  .carving {
    stroke-width: 2.2;
  }
  .red {
    stroke: var(--ink-red);
  }
  circle {
    fill: var(--ink);
  }
  circle.red {
    fill: var(--ink-red);
    stroke: none;
  }
  /* Zlatá patří jen světlu. Na pergamenu je --lumen červený inkoust, proto vlastní odstín. */
  .on .body {
    fill: var(--ink-gold);
  }
  text {
    font-family: var(--font-mono);
    font-weight: 700;
    fill: var(--ink-red);
    white-space: pre;
  }
  /* Znaky ∧ ∨ ⊻ má jen tenké písmo Svetlo Logika: obtažením zesílí na tah číslic kolem. */
  .sign {
    stroke: var(--ink-red);
    stroke-width: 0.7;
  }
  .note {
    fill: var(--ink);
    text-anchor: middle;
  }
</style>
