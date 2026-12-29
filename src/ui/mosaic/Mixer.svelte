<!--
  Mísič barev (Mozaika, úloha mix): tři světla, červené, zelené a modré, každé má dva glyfy od 00 do FF.
  Kruhy světla se překrývají a sčítají jako na obrazovce. Barva je vždy i kódem a slovy. S blind se
  výsledek ukáže až po potvrzení.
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
    <span class="swatch" style:background={hidden ? '#0b0810' : hexColor(color)} aria-hidden="true"></span>
    <span class="code">{hexColor(color)}</span>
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
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }
  svg {
    width: 160px;
    height: 160px;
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
  .swatch {
    width: 160px;
    height: 26px;
    border: 1px solid rgba(255, 236, 200, 0.35);
    border-radius: 6px;
  }
  .code {
    font-family: var(--font-mono);
    font-size: var(--fs-md);
    font-weight: 700;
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
</style>
