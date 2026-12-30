<!--
  Výjev patra IV, Hlubina Strojů: soukolí, které pohání jediná runa. Vlevo dva krystaly vstupů (jeden svítí,
  druhý ne), v náboji velkého kola Výluka, v náboji pravého kola lampa. Signál jde zleva doprava jako na
  desce Dílny a lampa svítí podle applyRune. Kola do sebe opravdu zapadají (meshed) a žádná tři se
  nedrží navzájem, takže by se soukolí mohlo točit.
  Props: uid (předpona přechodů). Použití: FloorScene.svelte.
-->
<svelte:options namespace="svg" />

<script lang="ts">
  import { applyRune, type Rune } from '../../core/logic';
  import RuneIcon from '../gate/RuneIcon.svelte';
  import SceneGem from './SceneGem.svelte';
  import SceneLamp from './SceneLamp.svelte';
  import SceneWire from './SceneWire.svelte';
  import { EDGE, cogPath, meshed, range, type Cog } from './shapes';

  let { uid }: { uid: string } = $props();

  const RUNE: Rune = 'xor';
  const INS = [1, 0];
  const lit = applyRune(RUNE, INS[0], INS[1]) === 1;

  const Y = 80;
  /** Hnací kolo s runou, vlevo předloha a dvě kola s krystaly, vpravo kolo s lampou a za ním další. */
  const main: Cog = { x: 0, y: Y, teeth: 16, turn: 0.1 };
  const idle = meshed(main, 12, Math.PI);
  /** Kola s krystaly stojí nad sebou, 44 jednotek od osy: předlohy se dotýkají, sebe navzájem ne. */
  const tilt = Math.asin(44 / ((12 + 9) * 4));
  const inputs = [meshed(idle, 9, Math.PI + tilt), meshed(idle, 9, Math.PI - tilt)];
  const lamp = meshed(main, 16, 0);
  const beyond = meshed(lamp, 11, -0.62);
  /** Druhé soukolí o vrstvu dál: jen obrysy v žáru. */
  const back: Cog[] = [
    { x: -300, y: 60, teeth: 26, turn: 0 },
    { x: 330, y: 118, teeth: 24, turn: 0.05 },
    { x: -62, y: 10, teeth: 19, turn: 0.2 },
    { x: 510, y: 40, teeth: 20, turn: 0.1 },
    { x: -520, y: 124, teeth: 22, turn: 0.1 },
  ];
  const front = [
    { cog: idle, spokes: 5, tone: 'mid' },
    ...inputs.map((cog) => ({ cog, spokes: 0, tone: 'low' })),
    { cog: beyond, spokes: 5, tone: 'mid' },
    { cog: lamp, spokes: 6, tone: 'high' },
    { cog: main, spokes: 6, tone: 'high' },
  ];
  /** Roury a sloupy v popředí. */
  const POSTS = [-428, 428, -604, 604];
</script>

<defs>
  <radialGradient id="{uid}-air" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(20 168) scale(520 190)">
    <stop offset="0" stop-color="#8a3f24" />
    <stop offset="0.45" stop-color="#54281a" />
    <stop offset="1" stop-color="#1b100c" />
  </radialGradient>
  <linearGradient id="{uid}-high" x2="1" y2="1">
    <stop offset="0" stop-color="#b07e5c" />
    <stop offset="0.45" stop-color="#7c5340" />
    <stop offset="1" stop-color="#432a21" />
  </linearGradient>
  <linearGradient id="{uid}-mid" x2="1" y2="1">
    <stop offset="0" stop-color="#8a604a" />
    <stop offset="0.5" stop-color="#5d3e31" />
    <stop offset="1" stop-color="#33201a" />
  </linearGradient>
  <linearGradient id="{uid}-low" x2="1" y2="1">
    <stop offset="0" stop-color="#75513f" />
    <stop offset="1" stop-color="#35221b" />
  </linearGradient>
  <linearGradient id="{uid}-block" x2="0.6" y2="1">
    <stop offset="0" stop-color="#8b7a66" />
    <stop offset="0.6" stop-color="#5a4c3e" />
    <stop offset="1" stop-color="#3f352b" />
  </linearGradient>
</defs>

<rect x={-EDGE} width={EDGE * 2} height="168" fill="url(#{uid}-air)" />
<!-- Klenba strojovny a táhla. -->
<path class="rib" d={range(9).map((k) => `M${(k - 4) * 150} -4V172`).join('')} />
<path class="beam" d="M{-EDGE} 22H{EDGE}M{-EDGE} 142H{EDGE}" />
{#each back as cog (cog.x)}
  <path class="back" d={cogPath(cog, 6, 0.24, 0.8)} fill-rule="evenodd" transform="translate({cog.x} {cog.y})" />
{/each}

{#each front as { cog, spokes, tone } (cog.x + cog.y)}
  {@const d = cogPath(cog, spokes)}
  {@const r = cog.teeth * 4}
  <g transform="translate({cog.x} {cog.y})" fill-rule="evenodd">
    <path class="cast" {d} transform="translate(3 4)" />
    <path class="gleam" {d} transform="translate(-0.9 -1.1)" />
    <path {d} fill="url(#{uid}-{tone})" />
    <circle class="groove" r={r * 0.82} />
    <circle class="hub" r={r * 0.3} fill="url(#{uid}-{tone})" />
  </g>
{/each}
<!-- Světlo lampy na ramenech jejího kola. -->
{#if lit}<circle cx={lamp.x} cy={lamp.y} r="66" fill="url(#{uid}-halo)" opacity="0.7" />{/if}

{#each inputs as at, i (i)}
  <SceneWire d="M{at.x + 14} {at.y}H{at.x + 30}C{idle.x + 16} {at.y} {idle.x + 14} {Y + (i ? 11 : -11)} {idle.x + 62} {Y + (i ? 11 : -11)}H-24" on={INS[i] === 1} />
{/each}
<SceneWire d="M26 {Y}H{lamp.x - 18}" on={lit} />

{#each inputs as at, i (i)}
  <rect class="niche" x={at.x - 14} y={at.y - 21} width="28" height="42" rx="7" />
  <SceneGem x={at.x} y={at.y} h={34} on={INS[i] === 1} {uid} halo={30} />
{/each}

<rect class="cast" x="-23" y={Y - 22} width="52" height="52" rx="9" />
<rect class="block" x="-26" y={Y - 26} width="52" height="52" rx="9" fill="url(#{uid}-block)" />
<path class="gleam-line" d="M-25 {Y + 17}V{Y - 17}A8 8 0 0 1 -17 {Y - 25}H17" />
<g class="rune" class:on={lit} transform="translate(-17 {Y - 17})"><RuneIcon rune={RUNE} size={34} /></g>
<SceneLamp x={lamp.x} y={lamp.y} r={19} on={lit} {uid} halo={3.4} />

{#each POSTS as x (x)}
  <path class="post" d="M{x - 22} -2H{x + 22}V170H{x - 22}Z" />
  <path class="post-light" d="M{x - 20} 0V168" />
  <path class="post" d={[14, 74, 134].map((y) => `M${x - 30} ${y}H${x + 30}V${y + 14}H${x - 30}Z`).join('')} />
  <path class="post-light" d={[14, 74, 134].map((y) => `M${x - 29} ${y + 13}V${y + 1}H${x + 28}`).join('')} />
{/each}

<style>
  .rib {
    stroke: #160c09;
    stroke-opacity: 0.55;
    stroke-width: 14;
  }
  .beam {
    stroke: #160c09;
    stroke-opacity: 0.6;
    stroke-width: 9;
  }
  .back {
    fill: #2c1812;
  }
  .cast {
    fill: rgba(8, 4, 2, 0.55);
  }
  .gleam {
    fill: #d3a27c;
  }
  .groove {
    fill: none;
    stroke: rgba(12, 6, 4, 0.45);
    stroke-width: 1.6;
  }
  .hub {
    stroke: rgba(12, 6, 4, 0.7);
    stroke-width: 1.4;
  }
  .niche {
    fill: #140d09;
    stroke: #8a604a;
    stroke-width: 1.4;
  }
  .block {
    stroke: #140d09;
    stroke-width: 1.6;
  }
  .gleam-line {
    fill: none;
    stroke: #c3b093;
    stroke-width: 1.4;
    stroke-linecap: round;
  }
  .rune {
    color: var(--stone-200);
  }
  .rune.on {
    color: var(--lumen-glow);
  }
  .post {
    fill: #0f0806;
  }
  .post-light {
    fill: none;
    stroke: #4e2e22;
    stroke-width: 1.4;
  }
</style>
