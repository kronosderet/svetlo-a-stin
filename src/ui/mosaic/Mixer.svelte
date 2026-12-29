<!--
  Mísič barev (Mozaika, úloha mix): tři světla, červené, zelené a modré, každé má dva glyfy od 00 do FF.
  Kruhy světla se překrývají a sčítají jako na obrazovce. Hráč míchá okem: vedle dlaždice s barvou, kterou
  hledá, svítí ta jeho. Kdo barvy nerozezná nebo chce počítat, řekne si o popis slovy, nic nestojí; čtečka
  popis slyší hned (barva nesmí být jediný nosič informace). S blind dlaždice není a výsledek se ukáže až po
  potvrzení.
  Props: game, task, board, done. Použití: mosaic/Mosaic.svelte.
-->
<script lang="ts">
  import Stepper from './Stepper.svelte';
  import { CHANNELS, channelOf, hexColor, withChannel } from '../../core/media';
  import type { MixTask, MosaicState } from '../../core/puzzles/mosaic';
  import { toHex } from '../../core/bits';
  import { STRENGTHS, colorWords } from '../../game/words/mosaicWords';
  import { upFirst } from '../../game/words/text';
  import type { MosaicGame } from '../../game/archetypes/mosaicGame.svelte.ts';
  import { tr } from '../../i18n';

  let { game, task, board, done }: { game: MosaicGame; task: MixTask; board: MosaicState; done: boolean } = $props();

  const color = $derived(board.color);
  const hidden = $derived(!!task.blind && !done && !game.free);
  const hint = $derived(game.hintTarget);
  const active = $derived(game.playing || game.free);
  /** Popis dlaždice slovy: kdo si o něj řekl, má ho i u další barvy. */
  let described = $state(false);
  /** Středy tří kruhů světla. */
  const SPOTS = [
    { x: 80, y: 62 },
    { x: 56, y: 102 },
    { x: 104, y: 102 },
  ];

  /** Změní jeden glyf kanálu k: place 1 = levý (váží šestnáctkrát víc), 0 = pravý. */
  function setGlyph(k: number, place: number, glyph: number) {
    const v = channelOf(color, k);
    game.setColor(withChannel(color, k, place ? (glyph << 4) | (v & 15) : (v & 0xf0) | glyph));
  }
</script>

<div class="mixer">
  <div class="light">
    <svg viewBox="0 0 160 160" role="img" aria-label={hidden ? tr('Barva se ukáže po potvrzení') : tr`Barva: ${colorWords(color)}`}>
      <rect width="160" height="160" rx="12" fill="#0b0810" />
      {#if hidden}
        <text x="80" y="98" text-anchor="middle">?</text>
      {:else}
        <g class="spots">
          {#each SPOTS as s, k (k)}<circle cx={s.x} cy={s.y} r="44" fill={hexColor(withChannel(0, k, channelOf(color, k)))} />{/each}
        </g>
      {/if}
    </svg>
    <div class="beside">
      <!-- Dvě barvy těsně vedle sebe: rozdíl je vidět na jejich hraně. -->
      <div class="match" class:single={task.blind}>
        {#if !task.blind}
          <figure>
            <span class="swatch" role="img" aria-label={tr`Dlaždice: ${colorWords(task.value)}`} style:background={hexColor(task.value)}></span>
            <figcaption>{tr('Dlaždice')}</figcaption>
          </figure>
        {/if}
        <figure>
          <span class="swatch" style:background={hidden ? '#0b0810' : hexColor(color)} aria-hidden="true"></span>
          <figcaption>{#if !task.blind}{tr('Tvoje světlo')}{/if} <span class="code">{hexColor(color)}</span></figcaption>
        </figure>
      </div>
      {#if !task.blind}
        <div class="words">
          <button type="button" class="describe" aria-expanded={described} onclick={() => (described = !described)}>{tr('Popsat slovy')}</button>
          {#if described}<p>{upFirst(colorWords(task.value))}</p>{/if}
        </div>
      {/if}
    </div>
  </div>

  <div class="wheels">
    {#each CHANNELS as c, k (c.id)}
      {@const v = channelOf(color, k)}
      {@const marked = !!hint && 'channel' in hint && hint.channel === k}
      <div class="channel {c.id}" role="group" aria-label="{upFirst(c.name)}: {toHex(v, 2)}">
        <span class="name">{upFirst(c.name)}</span>
        <span class="pair" class:highlight={marked}>
          {#each [1, 0] as place (place)}
            <Stepper
              value={place ? v >> 4 : v & 15}
              hex
              label="{upFirst(c.name)}, {place ? tr('levý glyf') : tr('pravý glyf')}{marked ? tr(', ukázka kroku') : ''}"
              disabled={!active}
              onSet={(g) => setGlyph(k, place, g)}
            />
          {/each}
        </span>
      </div>
    {/each}
  </div>
  <p class="legend">{#each STRENGTHS as s (s.name)}<span><b>{toHex(s.value, 2)}</b> {s.name}</span>{/each}</p>
</div>

<style>
  .mixer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 16px 28px;
  }
  .light {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
  }
  .beside {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }
  .light svg {
    flex: none;
    width: 124px;
    height: 124px;
  }
  .spots circle {
    mix-blend-mode: screen;
  }
  text {
    font-family: var(--font-display);
    font-size: 56px;
    font-weight: 700;
    fill: var(--stone-400);
  }
  .match {
    display: grid;
    grid-template-columns: repeat(2, 104px);
  }
  .match.single {
    grid-template-columns: 124px;
  }
  figure {
    margin: 0;
    text-align: center;
  }
  .swatch {
    display: block;
    height: 52px;
    border: 1px solid rgba(255, 236, 200, 0.35);
    border-radius: 6px;
  }
  /* Dlaždice a hráčovo světlo se dotýkají, uprostřed bez rámečku a oblých rohů. */
  .match:not(.single) figure:first-child .swatch {
    border-right: 0;
    border-radius: 6px 0 0 6px;
  }
  .match:not(.single) figure:last-child .swatch {
    border-left: 0;
    border-radius: 0 6px 6px 0;
  }
  figcaption {
    margin-top: 4px;
    font-size: var(--fs-sm);
    line-height: 1.25;
    color: var(--text-muted);
  }
  .code {
    display: inline-block;
    font-family: var(--font-mono);
    font-weight: 700;
    color: var(--text);
  }
  .words {
    display: flex;
    flex-direction: column;
    align-items: center;
    max-width: 208px;
    text-align: center;
  }
  .words p {
    margin: 4px 0 0;
    font-size: var(--fs-sm);
  }
  .describe {
    min-height: 44px;
    padding: 4px 16px;
    border: 1px solid rgba(255, 236, 200, 0.2);
    border-radius: 999px;
    background: rgba(10, 7, 4, 0.4);
    color: var(--text);
    font: inherit;
    font-size: var(--fs-sm);
    cursor: pointer;
  }
  .describe[aria-expanded='true'] {
    border-color: var(--lumen);
  }
  .wheels {
    display: flex;
    gap: 10px;
  }
  .channel {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }
  .name {
    padding: 0 8px;
    border-bottom: 4px solid;
    font-size: var(--fs-sm);
    font-weight: 700;
  }
  .r .name {
    border-color: #e5484d;
  }
  .g .name {
    border-color: #3fb950;
  }
  .b .name {
    border-color: #4c86ff;
  }
  .pair {
    display: flex;
    gap: 2px;
    border-radius: 12px;
  }
  .pair.highlight {
    outline: 3px solid var(--lumen);
    outline-offset: 3px;
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    flex-basis: 100%;
    gap: 4px 16px;
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  .legend b {
    font-family: var(--font-mono);
    color: var(--text);
  }
  @media (max-width: 420px) {
    .wheels {
      gap: 6px;
    }
  }
  /* Dlaždice, kotouče i Potvrdit se mají vejít na telefon naráz. */
  @media (max-width: 880px), (max-height: 500px) {
    .mixer {
      gap: 10px 20px;
    }
    .light svg {
      width: 100px;
      height: 100px;
    }
  }
</style>
