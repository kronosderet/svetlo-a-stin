<!--
  Srdce Observatoře: kruhový mechanismus, který kolem čtyř krystalů svírá osm čelistí. Uvnitř je číslo, které
  Srdce drží, a krystaly s vahami 8, 4, 2, 1. Hráč na krystaly nesahá, mění je jen rozkazy písně. S úderem
  (beat) se čelisti sevřou, s každou dohranou komnatou Finále se dvě z nich rozsvítí (light), v epilogu svítí
  všechny. Zklidněný pohyb stah vypne (app.css), úsporná grafika vezme záři.
  Velikost udává rodič proměnnou --heart (průměr kruhu), všechno uvnitř se s ní měří.
  Props: value (co drží), goal (co držet má, je-li dané), beat (pořadí úderu, spouští stah), light (0 až 4),
  beside (cíl vedle kruhu místo pod ním, kde je málo výšky).
  Použití: song/Song.svelte, song/Epilogue.svelte.
-->
<script lang="ts">
  import Gem from '../Gem.svelte';
  import Icon from '../Icon.svelte';
  import { heartWords } from '../../game/words/songWords';
  import { tr } from '../../i18n';

  let { value, goal = null, beat = 0, light = 0, beside = false }: { value: number; goal?: number | null; beat?: number | string; light?: number; beside?: boolean } = $props();

  /** Čelisti po obvodu: v jakém pořadí se rozsvěcují, vždycky dvě proti sobě. */
  const JAWS = [0, 2, 1, 3].flatMap((k) => [k, k + 4]);
  /** Tesané kolo jako v pozadí a na titulní obrazovce: 48 rysek na okraji. */
  const ticks = Array.from({ length: 48 }, (_, k) => k * 7.5);
  const lit = (jaw: number): boolean => JAWS.indexOf(jaw) < light * 2;
</script>

<div class="heart" class:whole={light >= 4} class:beside>
  <div class="ring" role="img" aria-label={heartWords(value)}>
    <svg class="mechanism" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
      <circle class="plate" r="98" />
      <circle class="groove" r="95" />
      {#each ticks as deg (deg)}
        <line x1="0" y1="-95" x2="0" y2={deg % 45 === 22.5 ? -88 : -91.5} transform="rotate({deg})" />
      {/each}
      {#key beat}
        <g class:beat={beat !== 0}>
          {#each JAWS as jaw (jaw)}
            <!-- Čelist: výseč prstence s drážkou pro glyf. Stah ji posune ke krystalům. -->
            <g transform="rotate({jaw * 45})">
              <g class="jaw" class:lit={lit(jaw)}>
                <path d="M-30.5 -81.3A86.8 86.8 0 0 1 30.5 -81.3L25.3 -67.4A72 72 0 0 0 -25.3 -67.4Z" />
                <rect x="-4.6" y="-82.6" width="9.2" height="9.2" rx="1" transform="rotate(45 0 -78)" />
              </g>
            </g>
          {/each}
        </g>
      {/key}
      <circle class="core" r="68" />
    </svg>
    {#key beat}
      <div class="inside" class:beat={beat !== 0}>
        <span class="value inlaid">{value}</span>
        <span class="row">
          {#each [8, 4, 2, 1] as w (w)}
            <span class="cell"><Gem on={(value & w) !== 0} /><span class="weight">{w}</span></span>
          {/each}
        </span>
      </div>
    {/key}
  </div>
  {#if goal !== null}
    <p class="goal" class:met={goal === value}>
      <span>{tr('má držet')}</span> <strong>{goal}</strong>
      {#if goal === value}<Icon name="check" size={22} />{/if}
    </p>
  {/if}
</div>

<style>
  .heart {
    --s: var(--heart, 200px);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .heart.beside {
    flex-direction: row;
    gap: 16px;
  }
  .ring {
    position: relative;
    display: grid;
    place-items: center;
    width: var(--s);
    height: var(--s);
  }
  .mechanism {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.55));
  }
  .plate {
    fill: #2c241c;
    stroke: #0e0a07;
    stroke-width: 2;
  }
  .groove,
  line {
    fill: none;
    stroke: rgba(255, 226, 180, 0.2);
    stroke-width: 1;
  }
  .core {
    fill: #120d09;
    stroke: #6b5638;
    stroke-width: 2;
    transition: stroke 1.2s ease-out;
  }
  /* Tmavá čelist je kámen, rozsvícená vykládaná zlatem a silnější linkou: rozdíl je vidět i bez barvy. */
  .jaw path {
    fill: #4a3e31;
    stroke: var(--pit);
    stroke-width: 1.4;
    transition: fill 1.2s ease-out;
  }
  .jaw rect {
    fill: none;
    stroke: rgba(0, 0, 0, 0.55);
    stroke-width: 1.4;
  }
  .jaw.lit path {
    fill: #c08f35;
    stroke: #ffe3a3;
    stroke-width: 1.8;
  }
  .jaw.lit rect {
    fill: #fff1c4;
    stroke: #6b4a12;
  }
  .whole .core {
    stroke: #f2c14e;
    stroke-width: 3;
  }
  .whole .groove,
  .whole line {
    stroke: rgba(242, 193, 78, 0.7);
  }
  .whole .mechanism {
    filter: drop-shadow(0 0 9px rgba(255, 190, 90, 0.6));
  }
  :global(:root[data-lite='on']) .mechanism {
    filter: none;
  }
  /* Výš než střed a krystaly těsně u sebe: krajní váhy 8 a 1 by jinak ležely na prstenci. */
  .inside {
    position: relative;
    bottom: calc(var(--s) * 0.045);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(var(--s) * 0.015);
  }
  .value {
    font-family: var(--font-display);
    font-size: calc(var(--s) * 0.2);
    font-weight: 700;
    line-height: 1;
  }
  .row {
    --gem-w: calc(var(--s) * 0.12);
    display: flex;
    gap: calc(var(--s) * 0.016);
  }
  .cell {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }
  .weight {
    font-family: var(--font-mono);
    font-size: max(12px, calc(var(--s) * 0.06));
    font-weight: 700;
    line-height: 1.1;
    color: var(--text-muted);
  }
  .goal {
    display: flex;
    align-items: baseline;
    gap: 8px;
    margin: 0;
    font-size: var(--fs-base);
    line-height: 1.1;
    color: var(--text-muted);
  }
  .goal strong {
    font-family: var(--font-display);
    font-size: var(--fs-3xl);
    color: var(--text);
  }
  .goal :global(svg) {
    align-self: center;
  }
  .goal.met,
  .goal.met strong {
    color: var(--ok);
  }
  .inside.beat {
    animation: thump 420ms ease-out;
  }
  .beat .jaw {
    animation: squeeze 420ms ease-out;
  }
  @keyframes thump {
    18% {
      transform: scale(1.07);
    }
    42% {
      transform: scale(0.98);
    }
    60% {
      transform: scale(1.03);
    }
  }
  /* V jednotkách viewBoxu: čelist se posune ke středu a odskočí zpátky. */
  @keyframes squeeze {
    18% {
      transform: translateY(5px);
    }
    42% {
      transform: translateY(-1.5px);
    }
    60% {
      transform: translateY(2px);
    }
  }
</style>
