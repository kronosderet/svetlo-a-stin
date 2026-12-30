<!--
  Výjev patra V, Archiv Hlasů: ulička polic se svitky a knihami, na jejím konci deska s vlnou hlasu.
  Vlna je změřená v deseti chvílích a pod každým měřením stojí jeho výška zapsaná třemi krystaly
  (nahoře váha 4, pak 2, dole 1). Hlas sám nesvítí, svítí až jeho zápis. Čísla počítá measure jako ve hře.
  Police jsou v jednobodové perspektivě: každý bod se promítne funkcí spot.
  Props: uid (předpona přechodů). Použití: FloorScene.svelte.
-->
<svelte:options namespace="svg" />

<script lang="ts">
  import { measure, waveAt } from '../../core/media';
  import SceneGem from './SceneGem.svelte';
  import { EDGE, poly, r1, range, vary } from './shapes';

  let { uid }: { uid: string } = $props();

  // --- Deska s vlnou ---
  const WAVE = { cycles: 1.5, amp: 0.94, phase: -0.02 };
  const N = 10;
  const STEP = 27;
  const LEFT = (-(N - 1) / 2) * STEP;
  const high = (t: number): number => 70 - 48 * waveAt(WAVE, t);
  const curve = `M${range(82).map((k) => `${r1(LEFT - 13 + ((N * STEP - 1) * k) / 81)} ${r1(high(((N * STEP - 1) * k) / 81 / STEP / N - 13 / STEP / N))}`).join('L')}`;
  const samples = measure(WAVE, N, 8).map((v, k) => ({ v, x: LEFT + k * STEP, y: high(k / N) }));

  // --- Ulička: oko v bodě (0, EYE), police stojí WALL od osy, hloubka z od 1 (u oka) do FAR (konec uličky). ---
  const EYE = 82;
  const FAR = 4.1;
  /** Bod na stěně polic: z = hloubka, y = výška proti oku v rovině z = 1. */
  const spot = (z: number, y: number): [number, number] => [-EDGE / z, EYE + y / z];
  /** Výšky prken a mezi nimi šest pater polic. */
  const BOARDS = range(7).map((k) => -300 + k * 100);
  /** Sloupky dělí uličku na čtyři pole; čím dál, tím víc oparu. */
  const POSTS = [1, 1.32, 1.78, 2.5, FAR];
  const TONES = ['#4d4368', '#5d527c', '#6e6290', '#8074a4'];

  /** Pole polic od konce uličky k oku, ať bližší sloupek překryje vzdálenější knihy: knihy jako hranoly hřbetů, svitky jako kruhy čel (v perspektivě elipsy). */
  const bays = [3, 2, 1, 0].map((b) => {
    const [z0, z1] = [POSTS[b], POSTS[b + 1]];
    let [books, bands, rolls, holes] = ['', '', '', ''];
    for (const [s, shelf] of BOARDS.slice(1).entries()) {
      // Co je celé mimo pás, se nekreslí.
      if (EYE + shelf / z1 < 0 || EYE + (shelf - 100) / z1 > 168) continue;
      for (let [k, z] = [b * 97 + s * 31, z0 * 1.03]; z < z1 * 0.97; k++) {
        const t = vary(k);
        const tall = 58 + 26 * vary(k + 500);
        // Tloušťka hřbetu do hloubky; užší vzadu ji udělá až spot.
        const thick = 0.022 + 0.018 * vary(k + 900);
        if (t < 0.74) {
          const e = Math.min(z + thick, z1 * 0.98);
          books += poly([spot(z, shelf), spot(z, shelf - tall), spot(e, shelf - tall), spot(e, shelf)]);
          bands += poly([spot(z, shelf - tall * 0.78), spot(z, shelf - tall * 0.7), spot(e, shelf - tall * 0.7), spot(e, shelf - tall * 0.78)]);
          z = e + 0.004;
        } else if (t < 0.95) {
          // Svitky: tři na sobě.
          const r = 17;
          // Poloměr do hloubky: na stěně z boku vypadá svitek jako elipsa.
          const d = (r / EDGE) * 1.9;
          for (const [dz, up] of [[0, r], [2 * d, r], [d, r * 2.72]]) {
            const zz = z + d + dz;
            if (zz > z1 * 0.98) continue;
            const [x, y] = spot(zz, shelf - up);
            const [rx, ry] = [(EDGE / zz) * (d / zz), r / zz];
            const oval = (f: number) => `M${r1(x - rx * f)} ${r1(y)}a${r1(rx * f)} ${r1(ry * f)} 0 1 0 ${r1(2 * rx * f)} 0a${r1(rx * f)} ${r1(ry * f)} 0 1 0 ${r1(-2 * rx * f)} 0Z`;
            rolls += oval(1);
            holes += oval(0.62) + oval(0.16);
          }
          z += 4 * d + 0.012;
        } else z += 0.05;
      }
    }
    const boards = BOARDS.map((y) => poly([spot(z0, y), spot(z1, y), spot(z1, y + 9), spot(z0, y + 9)])).join('');
    const post = poly([spot(z0, -300), spot(z0 * 1.035, -300), spot(z0 * 1.035, 320), spot(z0, 320)]);
    const fill = poly([spot(z0, -300), spot(z1, -300), spot(z1, 320), spot(z0, 320)]);
    return { tone: TONES[b], books, bands, rolls, holes, boards, post, fill };
  });
  const end = r1(EDGE / FAR);
</script>

<defs>
  <linearGradient id="{uid}-wall">
    <stop offset="0" stop-color="#0f0d15" />
    <stop offset="1" stop-color="#38304c" />
  </linearGradient>
  <radialGradient id="{uid}-end" cx="0.5" cy="0.4" r="0.75">
    <stop offset="0" stop-color="#2a243a" />
    <stop offset="1" stop-color="#14111c" />
  </radialGradient>
  <linearGradient id="{uid}-frame" x2="1" y2="1">
    <stop offset="0" stop-color="#8d80ae" />
    <stop offset="0.5" stop-color="#5a4f77" />
    <stop offset="1" stop-color="#3a324f" />
  </linearGradient>
  <linearGradient id="{uid}-dusk" x1="0" x2="1">
    <stop offset="0" stop-color="#08070c" stop-opacity="0.85" />
    <stop offset="0.5" stop-color="#08070c" stop-opacity="0.35" />
    <stop offset="1" stop-color="#08070c" stop-opacity="0" />
  </linearGradient>
</defs>

{#each [1, -1] as side (side)}
  <g transform="scale({side} 1)">
    <rect x={-EDGE} width={EDGE} height="168" fill="url(#{uid}-wall)" />
    {#each bays as b (b.tone)}
      <path d={b.books} fill={b.tone} class="spine" />
      <path d={b.bands} class="band" />
      <path d={b.rolls} fill={b.tone} class="spine roll" />
      <path d={b.holes} class="hole" />
      <path d={b.boards} fill={b.tone} class="board" />
      <path d={b.post} fill={b.tone} class="board" />
    {/each}
    <rect x={-EDGE} width={EDGE - end} height="168" fill="url(#{uid}-dusk)" />
  </g>
{/each}

<!-- Čelo uličky: deska v tesaném rámu. -->
<rect class="frame" x={-end - 4} y="-6" width={end * 2 + 8} height="164" fill="url(#{uid}-frame)" />
<rect x={-end - 4} y="-6" width={end * 2 + 8} height="164" fill="url(#{uid}-joints)" />
<rect class="slab" x={-end + 8} y="7" width={end * 2 - 16} height="139" rx="4" fill="url(#{uid}-end)" />
<path class="lip" d="M{-end + 9} 145H{end - 9}V9" />
<path class="grid" d={range(3).map((k) => `M${LEFT - 13} ${22 + k * 24}H${-LEFT + 13}`).join('')} />
{#each samples as s (s.x)}
  <path class="stem" d="M{s.x} {s.y}V82" />
{/each}
<path class="voice" d={curve} />
{#each samples as s (s.x)}
  <circle class="dot" cx={s.x} cy={s.y} r="2.6" />
  {#each [4, 2, 1] as w, row (w)}<SceneGem x={s.x} y={91 + row * 20} h={18} on={(s.v & w) !== 0} {uid} halo={26} />{/each}
{/each}
<rect class="floor" x={-EDGE} y="158" width={EDGE * 2} height="10" />

<style>
  .spine {
    stroke: rgba(10, 8, 16, 0.75);
    stroke-width: 1;
  }
  .roll {
    fill-opacity: 0.8;
  }
  .band {
    fill: rgba(220, 200, 150, 0.32);
  }
  /* Čelo svitku: navinutý list a dutinka uprostřed. */
  .hole {
    fill: rgba(10, 8, 16, 0.28);
    stroke: rgba(10, 8, 16, 0.6);
    stroke-width: 0.8;
  }
  .board {
    stroke: rgba(10, 8, 16, 0.8);
    stroke-width: 0.8;
  }
  .frame {
    stroke: #0d0b12;
    stroke-width: 2;
  }
  .slab {
    stroke: #0b0910;
    stroke-width: 2.4;
  }
  .lip {
    fill: none;
    stroke: #6f638f;
    stroke-width: 1.2;
  }
  .grid {
    stroke: rgba(200, 190, 230, 0.12);
  }
  .stem {
    stroke: var(--voice);
    stroke-opacity: 0.38;
    stroke-width: 1.2;
    stroke-dasharray: 2 3;
  }
  .voice {
    fill: none;
    stroke: var(--voice);
    stroke-width: 2.4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .dot {
    fill: #eef2ff;
    stroke: #14111c;
  }
  .floor {
    fill: #0c0a12;
  }
</style>
