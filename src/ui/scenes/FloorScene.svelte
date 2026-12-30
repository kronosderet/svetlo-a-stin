<!--
  Výjev patra: vytesaný pás nahoře na kartě schodů. Rozcestník podle čísla patra a to, co mají výjevy
  společné: plátno, přechody světla, zrno kamene a stín výklenku.
  Pravidla všech výjevů:
  - Svítí jen krystaly, světlovody a lampy, a jen podle pravidel hry (přenos doleva, zákony run, měření vlny).
    Stav si výjev počítá stejnými funkcemi jako hra, nezapisuje se ručně.
  - Světlo jde zleva shora. Vzadu opar, vpředu skoro černé siluety.
  - Žádný pohyb ani filtry. Obraz je ozdoba, čtečka ho přeskočí.
  Plátno 1240 × 168 drží výšku pásu a do stran se ořízne: na úzkém telefonu je vidět střed (±273), proto
  hlavní motiv leží tam. Dole uprostřed ho kousek zakrývá pečeť patra.
  Props: numeral (číslo patra v ACTS), sung (Srdce už zpívá: jen výjev Finále). Předsíň výjev nemá.
  Použití: screens/StairsScreen.svelte.
-->
<script module lang="ts">
  /** Patra, která výjev mají. */
  const DRAWN = ['II', 'III', 'IV', 'V', 'F'];
  export const hasScene = (numeral: string): boolean => DRAWN.includes(numeral);
</script>

<script lang="ts">
  import AqueductScene from './AqueductScene.svelte';
  import ArchiveScene from './ArchiveScene.svelte';
  import GardenScene from './GardenScene.svelte';
  import HeartScene from './HeartScene.svelte';
  import MachineScene from './MachineScene.svelte';
  import { EDGE } from './shapes';

  let { numeral, sung = false }: { numeral: string; sung?: boolean } = $props();

  /** Předpona id přechodů: jedinečná v celé stránce, i kdyby na ní byly dva výjevy. */
  const id = $props.id();
  const uid = `vyjev-${id}`;
</script>

<div class="scene" aria-hidden="true">
  <svg viewBox="{-EDGE} 0 {EDGE * 2} 168" focusable="false">
    <defs>
      <radialGradient id="{uid}-halo">
        <stop offset="0" stop-color="#ffdf9a" stop-opacity="0.72" />
        <stop offset="0.35" stop-color="#f7b65c" stop-opacity="0.28" />
        <stop offset="0.7" stop-color="#f2a64e" stop-opacity="0.07" />
        <stop offset="1" stop-color="#f2a64e" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="{uid}-lamp-on" cx="0.4" cy="0.35" r="0.65">
        <stop offset="0" stop-color="#fff6d8" />
        <stop offset="0.5" stop-color="#ffd27a" />
        <stop offset="1" stop-color="#c98a2a" />
      </radialGradient>
      <radialGradient id="{uid}-lamp-off" cx="0.4" cy="0.35" r="0.65">
        <stop offset="0" stop-color="#3a3026" />
        <stop offset="0.8" stop-color="#15100b" />
      </radialGradient>
      <!-- Spáry kvádrů přes tesané plochy: tmavá drážka a pod ní světlá hrana. -->
      <pattern id="{uid}-joints" width="44" height="28" patternUnits="userSpaceOnUse">
        <path d="M0 .7H44M0 14.7H44M10 0V14M32 14V28" fill="none" stroke="#000" stroke-opacity="0.32" stroke-width="1.2" />
        <path d="M0 2H44M0 16H44" fill="none" stroke="#fff0d2" stroke-opacity="0.07" />
      </pattern>
      <!-- Oblost sloupů a pilířů: vlevo světlo, vpravo stín. Leží průhledně přes jejich barvu. -->
      <linearGradient id="{uid}-round">
        <stop offset="0" stop-color="#fff0d2" stop-opacity="0.2" />
        <stop offset="0.3" stop-color="#fff0d2" stop-opacity="0.05" />
        <stop offset="0.55" stop-color="#000" stop-opacity="0.12" />
        <stop offset="1" stop-color="#000" stop-opacity="0.55" />
      </linearGradient>
    </defs>
    {#if numeral === 'II'}
      <AqueductScene {uid} />
    {:else if numeral === 'III'}
      <GardenScene {uid} />
    {:else if numeral === 'IV'}
      <MachineScene {uid} />
    {:else if numeral === 'V'}
      <ArchiveScene {uid} />
    {:else if numeral === 'F'}
      <HeartScene {uid} {sung} />
    {/if}
  </svg>
</div>

<style>
  .scene {
    position: relative;
    height: var(--scene-h, 168px);
    overflow: hidden;
    background: #0d0a08;
  }
  /* Výška plátna = výška pásu, střed plátna = střed karty: užší karta ukáže méně ze stran, nic se nezmenší. */
  svg {
    position: absolute;
    top: 0;
    left: 50%;
    width: calc(var(--scene-h, 168px) * 1240 / 168);
    height: 100%;
    transform: translateX(-50%);
  }
  /* Zrno kamene jako na desce pod výjevem (slabší, ať nešumí krystaly) a stín hrany výklenku. */
  .scene::before,
  .scene::after {
    content: '';
    position: absolute;
    z-index: 1;
    inset: 0;
  }
  .scene::before {
    background: var(--tex-grain) 0 0 / 240px 240px;
    opacity: 0.32;
  }
  .scene::after {
    box-shadow:
      inset 0 5px 14px rgba(0, 0, 0, 0.75),
      inset 0 0 46px rgba(0, 0, 0, 0.5);
  }
</style>
