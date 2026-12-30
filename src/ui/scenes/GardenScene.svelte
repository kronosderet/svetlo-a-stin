<!--
  Výjev patra III, Zahrada Bran: tři kamenné brány, nahoře v klenáku runa, na sloupcích krystaly vstupů.
  Světlo vede ze vstupů obloukem k runě a dál jen tam, kde to její zákon dovolí: Poutu nestačí jeden
  krystal, Rozcestí jeden stačí, Výluce jsou dva moc. Lampa svítí podle applyRune, stejně jako ve hře.
  Props: uid (předpona přechodů). Použití: FloorScene.svelte.
-->
<svelte:options namespace="svg" />

<script lang="ts">
  import { applyRune, type Rune } from '../../core/logic';
  import RuneIcon from '../gate/RuneIcon.svelte';
  import SceneGem from './SceneGem.svelte';
  import SceneLamp from './SceneLamp.svelte';
  import SceneWire from './SceneWire.svelte';
  import { EDGE, opening, r1, range, vary } from './shapes';

  let { uid }: { uid: string } = $props();

  const gate = (x: number, rune: Rune, a: number, b: number) => ({ x, rune, ins: [a, b], out: applyRune(rune, a, b) === 1 });
  const GATES = [gate(-186, 'and', 1, 0), gate(0, 'or', 0, 1), gate(186, 'xor', 1, 1)];

  /** Keře a koruny: řada obloučků od kraje ke kraji, výš ke stranám, ať je uprostřed průhled. */
  const crowns = (base: number, rise: number, size: number, seed: number): string => {
    let [x, d] = [-EDGE, `M${-EDGE} 168V${base}`];
    for (let k = seed; x < EDGE; k++) {
      const w = size * (0.7 + 0.6 * vary(k));
      x += w;
      const y = base - rise * Math.min(1, Math.abs(x) / 420) - 7 * vary(k + 50);
      d += `A${r1(w * 0.56)} ${r1(w * 0.56)} 0 0 1 ${r1(x)} ${r1(y)}`;
    }
    return `${d}V168Z`;
  };
  /** Cypřiše v oparu. */
  const cypress = [-560, -452, -330, -286, -92, 96, 292, 338, 470, 572].map((x, k) => {
    const [top, w] = [20 + 34 * vary(k), 13 + 7 * vary(k + 9)];
    return `M${x} ${r1(top)}C${r1(x + w)} ${r1(top + 40)} ${r1(x + w)} 130 ${x} 150C${r1(x - w)} 130 ${r1(x - w)} ${r1(top + 40)} ${x} ${r1(top)}Z`;
  });

  /** Kámen brány v souřadnicích kolem osy brány: oblouk na dvou sloupcích. */
  const WALL = `${opening(0, 126, 13, 156)}${opening(0, 74, 39, 156)}`;
  /** Klenáky: spáry kolmo na oblouk. */
  const WEDGES = range(10)
    .map((k) => {
      const a = (Math.PI * k) / 9;
      return `M${r1(-37 * Math.cos(a))} ${r1(76 - 37 * Math.sin(a))}L${r1(-63 * Math.cos(a))} ${r1(76 - 63 * Math.sin(a))}`;
    })
    .join('');
  /** Světlovod od krystalu na sloupku obloukem ke klenáku; side −1 je levý vstup, 1 pravý. */
  const lead = (side: number): string => `M${50 * side} 98V76A50 50 0 0 ${side < 0 ? 1 : 0} ${15 * side} 28.3`;

  /** Úponek s listy: křivka od from o (dx, dy), listy se po ní střídají. Každý list je jedna čočka. */
  const vine = (x: number, y: number, dx: number, dy: number, n: number, size = 1) => {
    const at = (t: number): [number, number] => [x + dx * t, y + dy * t * t + Math.sin(t * 7) * 3];
    const leaves = range(n).map((k) => {
      const [px, py] = at((k + 1) / n);
      const a = (k % 2 ? 0.5 : 2.3) + 0.5 * vary(k + x);
      const l = (9 + 4 * vary(k + 3 + y)) * size;
      const [tx, ty, nx, ny] = [px + Math.cos(a) * l, py + Math.sin(a) * l, -Math.sin(a) * l * 0.42, Math.cos(a) * l * 0.42];
      const [mx, my] = [(px + tx) / 2, (py + ty) / 2];
      return `M${r1(px)} ${r1(py)}Q${r1(mx + nx)} ${r1(my + ny)} ${r1(tx)} ${r1(ty)}Q${r1(mx - nx)} ${r1(my - ny)} ${r1(px)} ${r1(py)}Z`;
    });
    return { stem: `M${range(13).map((k) => at(k / 12).map(r1).join(' ')).join('L')}`, leaves: leaves.join('') };
  };
  const VINES = [vine(-250, 30, -8, 78, 7), vine(-138, 22, 16, 58, 6), vine(-60, 44, -13, 62, 6), vine(52, 28, 22, 46, 5), vine(250, 34, 6, 80, 7)];
  /** Větve v popředí: tmavé listy shora do rohů, mezi branami nechávají místo. */
  const FRONT = [vine(-425, 6, 100, 34, 9, 2), vine(-432, 4, 60, 78, 8, 2), vine(440, 6, -92, 30, 9, 2), vine(446, 4, -52, 84, 8, 2)];
  /** Tráva v popředí. */
  const grass = range(150)
    .map((k) => {
      const [x, h, lean] = [k * 8.4 - 626 + 5 * vary(k), 7 + 13 * vary(k + 200) * (0.5 + Math.min(1, Math.abs(k - 75) / 60)), 7 * vary(k + 400) - 3.5];
      return `M${r1(x - 2.4)} 168Q${r1(x)} ${r1(168 - h / 2)} ${r1(x + lean)} ${r1(168 - h)}Q${r1(x + 2)} ${r1(168 - h / 2)} ${r1(x + 2.6)} 168Z`;
    })
    .join('');
</script>

<defs>
  <linearGradient id="{uid}-air" x2="0" y2="1">
    <stop offset="0" stop-color="#1c200f" />
    <stop offset="0.7" stop-color="#5a6236" />
    <stop offset="1" stop-color="#3d4526" />
  </linearGradient>
  <linearGradient id="{uid}-inner" x2="0" y2="1">
    <stop offset="0" stop-color="#0c0e07" />
    <stop offset="1" stop-color="#262c17" />
  </linearGradient>
  <linearGradient id="{uid}-ground" x2="0" y2="1">
    <stop offset="0" stop-color="#14180c" stop-opacity="0" />
    <stop offset="0.4" stop-color="#2b311b" />
    <stop offset="1" stop-color="#12150a" />
  </linearGradient>
  <linearGradient id="{uid}-wall" x2="1" y2="1">
    <stop offset="0" stop-color="#7d8262" />
    <stop offset="0.5" stop-color="#565c42" />
    <stop offset="1" stop-color="#343927" />
  </linearGradient>
  <radialGradient id="{uid}-path" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 154) scale(96 18)">
    <stop offset="0" stop-color="#ffcf7d" stop-opacity="0.62" />
    <stop offset="1" stop-color="#ffb04e" stop-opacity="0" />
  </radialGradient>
</defs>

<rect x={-EDGE} width={EDGE * 2} height="168" fill="url(#{uid}-air)" />
{#each cypress as d (d)}<path class="cypress" {d} />{/each}
<path class="bush far" d={crowns(112, 34, 34, 1)} />
<path class="bush" d={crowns(130, 36, 42, 20)} />
<rect x={-EDGE} y="138" width={EDGE * 2} height="30" fill="url(#{uid}-ground)" />
<!-- Vzdálené brány po stranách: jen obrysy, runu jim teprve někdo dá. -->
{#each [-336, 336, -548, 548] as x (x)}
  <path class="ruin" d="{opening(x, 84, 52, 150)}{opening(x, 52, 70, 150)}" fill-rule="evenodd" />
  <path class="ruin-light" d="M{x - 41} 150V94A41 41 0 0 1 {x + 12} 54.8" />
{/each}

{#each GATES as g (g.x)}
  <g transform="translate({g.x} 0)">
    <path d={opening(0, 74, 39, 156)} fill="url(#{uid}-inner)" />
    {#if g.out}<path class="lit-inner" d={opening(0, 74, 39, 156)} />{/if}
    <path class="cast" d="M66 156V76A64 64 0 0 0 40 22L78 60V156Z" />
    <path d={WALL} fill="url(#{uid}-wall)" fill-rule="evenodd" />
    <path class="cut" d="{WEDGES}M-63 104H-37M37 104H63M-63 132H-37M37 132H63" />
    <!-- Hrany: zleva shora světlo, na vnitřní straně a vpravo stín. -->
    <path class="light" d="M-62 156V76A62 62 0 0 1 24 18.8M38 156V76A38 38 0 0 0 28 50" />
    <path class="dark" d="M62 156V76A62 62 0 0 0 40 28M-38 156V76A38 38 0 0 1 -12 40" />
    <path class="impost" d="M-67 72H-34V79H-67ZM34 72H67V79H34Z" />
    <path class="impost" d="M-68 150H-33V157H-68ZM33 150H68V157H33Z" />
    {#each g.ins as on, i (i)}<SceneWire d={lead(i ? 1 : -1)} on={on === 1} w={7} />{/each}
    <SceneWire d="M0 46V58" on={g.out} w={7} />
    {#each g.ins as on, i (i)}
      <rect class="niche" x={i ? 38.5 : -61.5} y="92" width="23" height="36" rx="5" />
      <SceneGem x={i ? 50 : -50} y={110} h={29} on={on === 1} {uid} halo={30} />
    {/each}
    <path class="key" d="M-19 6H19L14.5 47H-14.5Z" />
    <path class="light" d="M-18 7H18M-18.6 7L-14.4 46" />
    <g class="rune" class:on={g.out} transform="translate(-13 13)"><RuneIcon rune={g.rune} size={26} /></g>
    <SceneLamp x={0} y={68} r={11} on={g.out} {uid} halo={5} />
  </g>
{/each}
<!-- Světlo z otevřené brány leží na cestě před ní. -->
<path class="road" d="M-36 157H36L96 168H-96Z" />
<path d="M-36 157H36L96 168H-96Z" fill="url(#{uid}-path)" />

{#each VINES as v (v.stem)}
  <path class="stem" d={v.stem} />
  <path class="leaf shadow" d={v.leaves} transform="translate(1.6 2)" />
  <path class="leaf" d={v.leaves} />
{/each}
<path class="front" d={grass} />
<!-- Popředí: kmeny a větve po stranách. -->
<path class="front" d="M-470 168C-458 120 -462 60 -486 0H-418C-428 40 -428 120 -408 168ZM452 168C462 110 456 50 430 0H500C486 60 492 120 520 168Z" />
{#each FRONT as v (v.stem)}<path class="front" d={v.leaves} /><path class="twig" d={v.stem} />{/each}

<style>
  .cypress {
    fill: #434a29;
  }
  .bush {
    fill: #1d2212;
  }
  .bush.far {
    fill: #323820;
  }
  .ruin {
    fill: #3a4027;
  }
  .ruin-light {
    fill: none;
    stroke: #5c6340;
    stroke-width: 1.4;
  }
  .cast {
    fill: rgba(0, 0, 0, 0.35);
  }
  .lit-inner {
    fill: rgba(255, 190, 96, 0.14);
  }
  .cut {
    fill: none;
    stroke: rgba(0, 0, 0, 0.45);
    stroke-width: 1.3;
  }
  .light {
    fill: none;
    stroke: #aeb38c;
    stroke-width: 1.6;
  }
  .dark {
    fill: none;
    stroke: rgba(0, 0, 0, 0.45);
    stroke-width: 2.4;
  }
  .impost {
    fill: #7a805f;
    stroke: #1b1f11;
  }
  .niche {
    fill: #14170c;
    stroke: rgba(0, 0, 0, 0.6);
  }
  .key {
    fill: #6b7053;
    stroke: #14170c;
    stroke-width: 1.4;
  }
  .rune {
    color: var(--stone-200);
  }
  .rune.on {
    color: var(--lumen-glow);
  }
  .road {
    fill: #2f3420;
  }
  .stem {
    fill: none;
    stroke: #3e4a22;
    stroke-width: 1.8;
  }
  .leaf {
    fill: #6f8038;
  }
  .leaf.shadow {
    fill: rgba(0, 0, 0, 0.45);
  }
  .front {
    fill: #0a0c06;
  }
  .twig {
    fill: none;
    stroke: #0a0c06;
    stroke-width: 2.4;
  }
</style>
