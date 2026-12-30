<!--
  Kamenné kolo s požadavkem komnaty („Požadovaná váha“, „Oltář žádá“): číslo, nápis nebo glyfy,
  které má hráč složit. S každou další úlohou se kolo pootočí a bronzová kolečka se točí proti němu,
  takže je vidět, že se požadavek změnil. Po poslední úloze ukáže ✓.
  Props: value, turn, label, glyphs, letter (hodnota je znak z knihy).
  Použití: Altar, Inscription, Tide.
-->
<script lang="ts">
  import { fade } from 'svelte/transition';
  import Glyph from './Glyph.svelte';
  import { settings } from '../game/settings.svelte.ts';
  import { glyphWords } from '../game/words/text';
  import { tr } from '../i18n';

  interface Props {
    /** Požadované číslo (nebo nápis jako „÷ 8“); null = hotovo (✓). */
    value: number | string | null;
    /** Pootočení kamenného kola ve stupních (desky dávají 60° za každou splněnou úlohu). */
    turn?: number;
    /** Nápis nad kolem; zároveň ho čte čtečka. */
    label: string;
    /** Řeč glyfů: číslo se ukáže jako glyfy čtveřic (s šestnáctkovým zápisem pod nimi); čtečka slyší i svítící strany. */
    glyphs?: number[] | null;
    /** Znak z knihy: strojové písmo, protože písmo nápisů kreslí malá písmena jako velká. */
    letter?: boolean;
  }

  let { value, turn = 0, label, glyphs = null, letter = false }: Props = $props();

  // Násobitel délky animací: 0 při omezeném pohybu.
  const m = $derived(settings.reducedMotion ? 0 : 1);
  // Rysky po obvodu kola po 15°, každá třetí (po 45°) delší.
  const ticks = Array.from({ length: 24 }, (_, k) => k * 15);

  /** Obrys ozubeného kola (lichoběžníkové zuby). */
  function gear(teeth: number, inner: number, outer: number): string {
    const pts: string[] = [];
    const step = Math.PI / teeth;
    for (let k = 0; k < teeth * 2; k++) {
      const r = k % 2 ? inner : outer;
      const a = k * step;
      for (const da of [-0.3, 0.3]) {
        const b = a + da * step;
        pts.push(`${(r * Math.cos(b)).toFixed(1)},${(r * Math.sin(b)).toFixed(1)}`);
      }
    }
    return `M${pts.join('L')}Z`;
  }
  // Okraj velkého kola a malá bronzová kolečka (souřadnice SVG s nulou uprostřed).
  const RIM = gear(30, 74, 79);
  const COG = gear(10, 13, 18);
</script>

<!-- Kamenné kolo s bronzovými hřeby a vykládaným číslem. -->
<div class="demand">
  <span class="demand-label carved">{label}</span>
  <span class="disc stone">
    <!-- Dvě bronzová kolečka zapadají do ozubení a točí se proti kolu. -->
    <svg class="cog left" viewBox="-20 -20 40 40" style:transform="rotate({-turn * 4.1}deg)" aria-hidden="true">
      <path d={COG} />
      <circle r="5" />
    </svg>
    <svg class="cog right" viewBox="-20 -20 40 40" style:transform="rotate({-turn * 4.1 + 9}deg)" aria-hidden="true">
      <path d={COG} />
      <circle r="5" />
    </svg>
    <svg class="disc-ring" viewBox="-80 -80 160 160" style:transform="rotate({turn}deg)" aria-hidden="true">
      <path d={RIM} class="rim" />
      <circle r="74" class="groove" />
      {#each ticks as deg (deg)}
        <line x1="0" y1="-74" x2="0" y2={deg % 45 === 0 ? -62 : -67} transform="rotate({deg})" />
      {/each}
      {#each [0, 90, 180, 270] as deg (deg)}
        <rect x="-4" y="-79" width="8" height="8" transform="rotate({deg + 45})" class="stud" />
      {/each}
    </svg>
    <span class="disc-face stone-inset">
      <!-- Nový požadavek se vyloupne až po pootočení kola (fade se zpožděním). -->
      {#key value}
        <span class="value inlaid" class:long={value !== null && String(value).length >= 3} class:letter in:fade={{ duration: 300 * m, delay: 250 * m }}>
          {#if value === null}<svg class="check" viewBox="0 0 24 24" aria-label={tr('hotovo')} role="img"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{:else if glyphs}<span class="glyph-value" role="img" aria-label="{value}: {glyphWords(glyphs)}">
              <span class="glyph-row">{#each glyphs as g, k (k)}<Glyph value={g} size={glyphs.length > 1 ? 30 : 40} />{/each}</span>
              <span class="glyph-text">{value}</span>
            </span>{:else}{value}{/if}
        </span>
      {/key}
    </span>
  </span>
</div>

<style>
  .demand {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }
  .demand-label {
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--text-muted);
  }
  /* Šířku hlídá i výška okna (16vh), aby se kolo vešlo na telefon na šířku. */
  .disc {
    position: relative;
    display: grid;
    place-items: center;
    width: min(clamp(118px, 20vw, 152px), 16vh);
    min-width: 96px;
    aspect-ratio: 1;
    border-radius: 50%;
  }
  .disc-ring {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transition: transform 1100ms var(--heavy);
  }
  .disc-ring {
    overflow: visible;
  }
  .disc-ring .rim {
    fill: rgba(30, 22, 14, 0.55);
    stroke: rgba(0, 0, 0, 0.6);
    stroke-width: 1.2;
  }
  /* Kolečka přečnívají přes okraj kola (záporné left/right), aby zapadala do jeho ozubení. */
  .cog {
    position: absolute;
    top: 50%;
    width: 26%;
    aspect-ratio: 1;
    margin-top: -13%;
    overflow: visible;
    transition: transform 1100ms var(--heavy);
  }
  .cog.left {
    left: -19%;
  }
  .cog.right {
    right: -19%;
  }
  .cog path {
    fill: url(#bronze);
    stroke: #3d2c0c;
    stroke-width: 1;
  }
  .cog circle {
    fill: #2a1d0c;
    stroke: var(--brass);
    stroke-width: 1.5;
  }
  .disc-ring .groove {
    fill: none;
    stroke: rgba(0, 0, 0, 0.5);
    stroke-width: 2;
  }
  .disc-ring line {
    stroke: rgba(0, 0, 0, 0.55);
    stroke-width: 2.2;
  }
  .disc-ring .stud {
    fill: url(#bronze);
    stroke: #3d2c0c;
    stroke-width: 0.8;
  }
  /* Číslo leží nad kolem: výplň ozubeného prstence je průsvitný kruh a zakryla by ho. */
  .disc-face {
    position: relative;
    z-index: 1;
    display: grid;
    place-items: center;
    width: 64%;
    aspect-ratio: 1;
    border-radius: 50%;
  }
  .value {
    grid-area: 1 / 1;
    font-family: var(--font-display);
    font-weight: 700;
    font-size: min(clamp(2.4rem, 6vw, 3.4rem), 5.6vh);
    line-height: 1;
  }
  .check {
    width: 0.9em;
    height: 0.9em;
    fill: none;
    stroke: currentColor;
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
    vertical-align: -0.1em;
  }
  .glyph-value {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .glyph-row {
    display: flex;
    gap: 6px;
  }
  .glyph-text {
    font-family: var(--font-mono);
    font-size: var(--fs-base);
  }
  .value.letter {
    font-family: var(--font-mono);
  }
  .value.long {
    font-size: min(clamp(1.7rem, 4.4vw, 2.5rem), 4.2vh);
  }
</style>
