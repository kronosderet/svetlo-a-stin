<!--
  Výjev k Finále, Srdce Observatoře: kruhový stroj ze Heart.svelte uprostřed sloupové síně, od něj vedou
  světlovody ke sloupům. Srdce mlčí: nesvítí krystaly, čelisti ani vodiče. Kdo píseň dohrál (sung), uvidí ho
  rozsvícené: drží 15, takže svítí všechny čtyři krystaly.
  Props: uid (předpona přechodů), sung (Finále je dohrané). Použití: FloorScene.svelte.
-->
<svelte:options namespace="svg" />

<script lang="ts">
  import SceneGem from './SceneGem.svelte';
  import SceneWire from './SceneWire.svelte';
  import { EDGE, r1, range } from './shapes';

  let { uid, sung }: { uid: string; sung: boolean } = $props();

  /** Osa Srdce a zároveň úběžník síně: všechno se v ní sbíhá do krystalů. */
  const Y = 80;
  /** Na boční stěně leží bod x od osy v hloubce úměrné 1/x, takže výška na stěně je přímka z úběžníku. */
  const TOP = -0.18;
  const FOOT = 0.15;
  const at = (x: number, slope: number): string => `${r1(x)} ${r1(Y + Math.abs(x) * slope)}`;
  /** Sloupy podél stěn, od Srdce k oku, a pásy klenby, které je spojují. */
  const XS = [84, 112, 152, 214, 312, 500];
  const flank = (s: number) =>
    XS.map((x) => {
      const w = x * 0.1;
      return {
        x: x * s,
        w,
        top: r1(Y + x * TOP),
        foot: r1(Y + x * FOOT),
        // Výklenek mezi sloupy, s náběhem klenby nahoře.
        niche: `M${at(x * 1.13 * s, 0.07)}L${at(x * 1.13 * s, -0.09)}Q${at(x * 1.22 * s, -0.15)} ${at(x * 1.31 * s, -0.09)}L${at(x * 1.31 * s, 0.07)}Z`,
      };
    });
  const COLUMNS = [...flank(-1), ...flank(1)];
  /** Světlovody v klenbě, na stěnách a v podlaze vedou podél síně, takže se sbíhají k Srdci jako paprsky. */
  const LEADS = [-1.9, -0.72, -0.32, 0.108, 0.26, 0.56].flatMap((slope) =>
    [-1, 1].map((s) => {
      const near = 60 / Math.hypot(1, slope);
      return `M${at(near * s, slope)}L${at(Math.min(EDGE, 100 / Math.abs(slope)) * s, slope)}`;
    }),
  );
  const ticks = range(48).map((k) => `rotate(${k * 7.5})`);
</script>

<defs>
  <radialGradient id="{uid}-air" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 80) scale(400 170)">
    <stop offset="0" stop-color={sung ? '#8a6a34' : '#5f4e30'} />
    <stop offset="0.5" stop-color={sung ? '#54411f' : '#3d3220'} />
    <stop offset="1" stop-color="#17120b" />
  </radialGradient>
  <linearGradient id="{uid}-floor" x2="0" y2="1">
    <stop offset="0" stop-color="#5d4c30" />
    <stop offset="1" stop-color="#14100a" />
  </linearGradient>
</defs>

<rect x={-EDGE} width={EDGE * 2} height="168" fill="url(#{uid}-air)" />
<!-- Klenba s pásy, boční stěny s výklenky, podlaha: jednobodová perspektiva se středem v Srdci. -->
{#each [-1, 1] as s (s)}
  <path class="side" d="M0 {Y}L{at(EDGE * s, TOP)}V{Y + EDGE * FOOT}Z" />
{/each}
<path class="floor" d="M0 {Y}L{at(EDGE, FOOT)}H{-EDGE}Z" fill="url(#{uid}-floor)" />
<path class="crack" d={[-1, 1].flatMap((s) => [0.4, 0.85, 2.4].map((m) => `M0 ${Y}L${at((100 / m) * s, m)}`)).join('') + [96, 107, 122, 143].map((y) => `M${-(y - Y) / FOOT} ${y}H${(y - Y) / FOOT}`).join('')} />
{#each XS as x (x)}
  <path class="rib" d="M{at(-x, TOP)}A{x} {x * 0.62} 0 0 1 {at(x, TOP)}" stroke-width={x * 0.07} />
{/each}
{#each COLUMNS as c (c.x)}<path class="niche" d={c.niche} />{/each}

{#each LEADS as d (d)}<SceneWire {d} on={sung} w={5.5} />{/each}

{#each COLUMNS as c (c.x)}
  <path class="stone" d="M{c.x - c.w / 2} {c.top}H{c.x + c.w / 2}V{c.foot}H{c.x - c.w / 2}Z" />
  {#if c.w > 14}<path class="flute" d={range(3).map((k) => `M${r1(c.x + (k - 1) * c.w * 0.26)} ${c.top}V${c.foot}`).join('')} stroke-width={c.w * 0.07} />{/if}
  <rect x={c.x - c.w / 2} y={c.top} width={c.w} height={c.foot - c.top} fill="url(#{uid}-round)" />
  <path class="cap" d={[c.top, c.foot - c.w * 0.2].map((y) => `M${c.x - c.w * 0.72} ${y}H${c.x + c.w * 0.72}V${y + c.w * 0.2}H${c.x - c.w * 0.72}Z`).join('')} />
{/each}
<!-- Kladí nad sloupy. -->
{#each [-1, 1] as s (s)}
  <path class="beam" d="M{at(74 * s, TOP)}L{at(EDGE * s, TOP)}L{at(EDGE * s, TOP - 0.045)}L{at(74 * s, TOP - 0.045)}Z" />
{/each}

<!-- Stupně pod Srdcem. -->
<path class="step low" d="M-128 158H128V168H-128Z" />
<path class="step" d="M-98 148H98V158H-98Z" />

{#if sung}<circle cy={Y} r="230" fill="url(#{uid}-halo)" />{/if}
<g class="heart" class:sung transform="translate(0 {Y}) scale(0.74)">
  <circle class="cast" cx="4" cy="6" r="99" />
  <circle class="plate" r="98" />
  <circle class="groove" r="95" />
  {#each ticks as turn, k (turn)}<path class="tick" d="M0 -95V{k % 6 === 3 ? -88 : -91.5}" transform={turn} />{/each}
  {#each range(8) as k (k)}
    <g transform="rotate({k * 45})">
      <path class="jaw" d="M-30.5 -81.3A86.8 86.8 0 0 1 30.5 -81.3L25.3 -67.4A72 72 0 0 0 -25.3 -67.4Z" />
      <rect class="gem-seat" x="-4.6" y="-82.6" width="9.2" height="9.2" rx="1" transform="rotate(45 0 -78)" />
    </g>
  {/each}
  <circle class="core" r="68" />
  <!-- Světlo shora zleva na okraji kola. -->
  <path class="gleam" d="M-69 -69A97.6 97.6 0 0 1 30 -92.9" />
  {#each [8, 4, 2, 1] as w, k (w)}<SceneGem x={(k - 1.5) * 29} y={0} h={44} on={sung} {uid} halo={26} />{/each}
</g>

<style>
  .side {
    fill: #2e2516;
  }
  .rib {
    fill: none;
    stroke: #5a492d;
  }
  .niche {
    fill: #120e08;
  }
  .crack {
    fill: none;
    stroke: rgba(10, 7, 4, 0.55);
    stroke-width: 1.2;
  }
  .beam {
    fill: #76623f;
    stroke: #1a140b;
  }
  .stone {
    fill: #6d5a3a;
  }
  .flute {
    stroke: rgba(20, 14, 7, 0.5);
  }
  .cap {
    fill: #7e6a46;
    stroke: #1a140b;
  }
  .step {
    fill: #65543a;
    stroke: #1a140b;
  }
  .step.low {
    fill: #4c3f2b;
  }
  .cast {
    fill: rgba(0, 0, 0, 0.45);
  }
  .plate {
    fill: #2c241c;
    stroke: #0e0a07;
    stroke-width: 2;
  }
  .groove,
  .tick {
    fill: none;
    stroke: rgba(255, 226, 180, 0.2);
  }
  .jaw {
    fill: #5b4d3a;
    stroke: #15100b;
    stroke-width: 1.4;
  }
  .gem-seat {
    fill: none;
    stroke: rgba(0, 0, 0, 0.55);
    stroke-width: 1.4;
  }
  .core {
    fill: #120d09;
    stroke: #6b5638;
    stroke-width: 2;
  }
  .gleam {
    fill: none;
    stroke: #9a8560;
    stroke-width: 2;
    stroke-linecap: round;
  }
  /* Rozsvícené Srdce jako v epilogu (Heart.svelte, whole). */
  .sung .jaw {
    fill: #c08f35;
    stroke: #ffe3a3;
    stroke-width: 1.8;
  }
  .sung .gem-seat {
    fill: #fff1c4;
    stroke: #6b4a12;
  }
  .sung .core {
    stroke: #f2c14e;
    stroke-width: 3;
  }
  .sung .groove,
  .sung .tick {
    stroke: rgba(242, 193, 78, 0.7);
  }
</style>
