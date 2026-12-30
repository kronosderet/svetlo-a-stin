<!--
  Kamenné dveře přes celou hru (hladké desky s bronzovými pásy a pečetí přes spáru): zavřou se nad vítěznou deskou, za nimi se načte další komnata
  a pak se do ní se skřípěním rozjedou. Zavřené dveře zachytí kliknutí i klávesy, otevírající
  propustí kliknutí a nové stisky (podržená klávesa ne, viz doorsPassKey).
  Fáze a časování řídí game/doors.svelte.ts (DOOR_CLOSE_MS, DOOR_OPEN_MS; při omezeném pohybu
  se dveře přeskočí), komponenta je jen kreslí. Bez props.
  Použití: App.svelte (nad všemi obrazovkami).
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { doors, doorsPassKey } from '../game/doors.svelte.ts';

  /** Tesaná pečeť přes spáru: kruhy, rysky po obvodu a osm malých krystalů (střed 0, 0). */
  const ring = (r: number) => `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const turned = (deg: number, r: number): [number, number] => [r * Math.sin((deg * Math.PI) / 180), -r * Math.cos((deg * Math.PI) / 180)];
  const at = (deg: number, r: number) => turned(deg, r).map((v) => v.toFixed(1)).join(' ');
  const SEAL = [
    ...[300, 280, 170, 150, 92].map(ring),
    ...Array.from({ length: 64 }, (_, k) => `M${at(k * 5.625, 280)}L${at(k * 5.625, k % 4 ? 270 : 258)}`),
    ...Array.from({ length: 8 }, (_, k) => {
      const p = at(22.5 + k * 45, 215).split(' ').map(Number);
      const top = (y: number) => `M${p[0]} ${(p[1] - y).toFixed(1)}`;
      return `${top(32)}l18 15v34l-18 15l-18 -15v-34Z${top(18)}l9 8v20l-9 8l-9 -8v-20Z`;
    }),
  ].join('');

  onMount(() => {
    // Ve fázi zachytávání na window: klávesa se nedostane k tlačítkům ani k žádnému onkeydown ve hře.
    const block = (e: KeyboardEvent) => {
      if (doorsPassKey(doors.phase, e.repeat)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    window.addEventListener('keydown', block, true);
    return () => window.removeEventListener('keydown', block, true);
  });
</script>

<!-- Každá čára dvakrát, stín a světlo, jako kolo na zdi. Druhou polovinu pečeti uřízne hrana křídla. -->
{#snippet wing(side: 'left' | 'right')}
  <div class="door {side}">
    <svg class="seal" viewBox="-304 -304 608 608">
      <circle r="300" />
      <path class="shade" d={SEAL} />
      <path class="light" d={SEAL} transform="translate(2 2.5)" />
    </svg>
    <span class="band top"></span>
    <span class="band bottom"></span>
    <span class="seam-glyph"></span>
  </div>
{/snippet}

<!-- key: každý průchod dveřmi (doors.run) spustí animace znovu od začátku. -->
{#if doors.phase !== 'idle'}
  {#key doors.run}
    <div class="doors" class:opening={doors.phase === 'opening'} aria-hidden="true">
      {#if doors.phase === 'opening'}<div class="rays"></div>{/if}
      {@render wing('left')}
      {@render wing('right')}
    </div>
  {/key}
{/if}

<style>
  /* Nad vším ve hře (i nad panely a nabídkou aktualizace); zavřené dveře berou kliknutí. */
  .doors {
    position: fixed;
    inset: 0;
    z-index: 80;
    display: flex;
    overflow: hidden;
    pointer-events: auto;
  }
  .doors.opening {
    pointer-events: none;
    animation: rumble 0.45s linear both;
  }
  .door {
    position: relative;
    z-index: 1;
    flex: 1;
    /* Hladká deska: bez spár zdiva, ať jsou to dveře, a ne kus zdi. */
    background-color: #3c3127;
    background-image: var(--tex-grain), linear-gradient(90deg, rgba(0, 0, 0, 0.35), transparent 12% 88%, rgba(0, 0, 0, 0.3)), var(--tex-relief);
    background-size:
      240px 240px,
      100% 100%,
      512px 512px;
    background-blend-mode: normal, normal, overlay;
    box-shadow: inset 0 0 140px rgba(0, 0, 0, 0.7);
  }
  .seal {
    --seal: min(640px, 98vh, 150vw);
    position: absolute;
    top: calc(50% - var(--seal) / 2);
    width: var(--seal);
    height: var(--seal);
    clip-path: inset(0 50% 0 0);
  }
  .left .seal {
    right: calc(var(--seal) / -2);
  }
  .right .seal {
    left: calc(var(--seal) / -2);
    clip-path: inset(0 0 0 50%);
  }
  .seal circle {
    opacity: 0.14;
  }
  .seal path {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .shade {
    stroke: rgba(0, 0, 0, 0.55);
    stroke-width: 4;
  }
  .light {
    stroke: rgba(255, 226, 180, 0.16);
    stroke-width: 2.4;
  }
  /* Bronzový pás s nýty. */
  .band {
    position: absolute;
    left: 0;
    right: 0;
    height: 34px;
    background:
      radial-gradient(circle at 48% 44%, #f6e2a6 0 2px, var(--brass) 3.5px 6px, #2a1d0c 7px 7.5px, transparent 8.5px) center / 120px 34px repeat-x,
      linear-gradient(180deg, #b39049 0 2px, #8d7034 3px, #6b5220 50%, #3f2f10 32px, #1c1406);
  }
  .band.top {
    top: 8%;
  }
  .band.bottom {
    bottom: 8%;
  }
  /* Zavírání: obě poloviny přijedou od krajů (délka = DOOR_CLOSE_MS). */
  .door.left {
    border-right: 3px solid #120d08;
    animation: close-left 480ms var(--heavy) both;
  }
  .door.right {
    border-left: 2px solid rgba(255, 226, 180, 0.12);
    background-position: right top;
    animation: close-right 480ms var(--heavy) both;
  }
  /* Otevírání do nové obrazovky (délka i se zpožděním = DOOR_OPEN_MS). */
  .opening .door.left {
    animation: open-left 1.15s var(--heavy) both 0.15s;
  }
  .opening .door.right {
    animation: open-right 1.15s var(--heavy) both 0.15s;
  }
  /* Polovina vytesaného krystalu přes spáru dveří */
  .seam-glyph {
    position: absolute;
    top: 50%;
    width: 70px;
    height: 112px;
    margin-top: -56px;
    background: linear-gradient(135deg, #fff1c4, #f2c14e 50%, #b07a1a);
    clip-path: polygon(50% 0, 100% 26%, 100% 74%, 50% 100%, 0 74%, 0 26%);
    filter: drop-shadow(0 0 18px rgba(242, 193, 78, 0.8));
  }
  .left .seam-glyph {
    right: -35px;
    clip-path: polygon(50% 0, 50% 100%, 0 74%, 0 26%);
  }
  .right .seam-glyph {
    left: -35px;
    clip-path: polygon(50% 0, 100% 26%, 100% 74%, 50% 100%);
  }
  /* Světlo nové komnaty, které se vyvalí spárou */
  .rays {
    position: fixed;
    left: 50%;
    top: 50%;
    z-index: 0;
    width: 160vmax;
    height: 160vmax;
    transform: translate(-50%, -50%);
    background:
      radial-gradient(circle, rgba(255, 200, 110, 0.35), rgba(255, 160, 60, 0.1) 30%, transparent 55%),
      repeating-conic-gradient(from 0deg, rgba(255, 210, 140, 0.08) 0deg 6deg, transparent 6deg 18deg);
    mask-image: radial-gradient(circle, #000 0%, transparent 55%);
    animation: rays-out 1.3s ease-out both;
  }

  @keyframes close-left {
    from {
      transform: translateX(-102%);
    }
    to {
      transform: translateX(0);
    }
  }
  @keyframes close-right {
    from {
      transform: translateX(102%);
    }
    to {
      transform: translateX(0);
    }
  }
  @keyframes open-left {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(-102%);
    }
  }
  @keyframes open-right {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(102%);
    }
  }
  @keyframes rumble {
    0%,
    100% {
      transform: translate(0, 0);
    }
    20% {
      transform: translate(-2px, 1px);
    }
    40% {
      transform: translate(2px, -1px);
    }
    60% {
      transform: translate(-1px, 1px);
    }
    80% {
      transform: translate(1px, 0);
    }
  }
  @keyframes rays-out {
    0% {
      opacity: 0;
      transform: translate(-50%, -50%) scale(0.6);
    }
    35% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translate(-50%, -50%) scale(1.1);
    }
  }
</style>
