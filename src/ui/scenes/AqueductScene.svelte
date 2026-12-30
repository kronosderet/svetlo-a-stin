<!--
  Výjev patra II, Síň Počtářů: akvadukt a pět mís na schodech dolů. Voda přetéká z mísy do mísy doleva
  jako přenos. Je to zastavené sčítání 15 + 7 = 22: mísa přeteče, jen když se v ní sejdou aspoň dvě světla,
  a krystal v ní svítí, když jedno zbude. Mísa vpravo má váhu 1, vlevo 16.
  Props: uid (předpona přechodů). Použití: FloorScene.svelte.
-->
<svelte:options namespace="svg" />

<script lang="ts">
  import SceneGem from './SceneGem.svelte';
  import { EDGE, opening, r1, range } from './shapes';

  let { uid }: { uid: string } = $props();

  const [A, B] = [15, 7];
  /** Mísy zprava: krystal je číslice součtu, přetéká ta, ze které jde přenos do vyššího řádu. */
  const bowls = range(5).map((k) => ({
    x: 208 - 104 * k,
    y: 50 + 19 * k,
    on: (((A + B) >> k) & 1) === 1,
    spills: (A % 2 ** (k + 1)) + (B % 2 ** (k + 1)) >= 2 ** (k + 1),
  }));

  /** Podstavec mísy s okrajem ve výšce y: dřík a patka, která stojí ve vodě. Nejnižší mísa má jen patku. */
  const stem = (y: number): string => {
    const foot = Math.max(28, 147 - y);
    return `M-6 22L${r1(-6 - foot / 32)} ${foot}H-17V${foot + 7}H17V${foot}H${r1(6 + foot / 32)}L6 22Z`;
  };

  /** Vzdálený akvadukt o dvou patrech: nad ním i v jeho otvorech prosvítá opar. */
  const far = `M${-EDGE} 62H${EDGE}V168H${-EDGE}Z${range(21).map((k) => opening(k * 62 - 620, 44, 96, 168)).join('')}${range(41).map((k) => opening(k * 31 - 620, 17, 69, 86)).join('')}`;
  /** Hlavní akvadukt: ploché oblouky na pilířích, nahoře žlab s vodou. */
  const PIERS = range(5).map((k) => (k - 2) * 310 + 155);
  const main = `M${-EDGE} 12H${EDGE}V168H${-EDGE}Z${range(5).map((k) => opening((k - 2) * 310, 256, 40, 168, 54)).join('')}`;
  /** Oblouky z klenáků: světlejší pás kolem otvoru a spáry v něm. */
  const ring = range(5).map((k) => opening((k - 2) * 310, 280, 29, 168, 63) + opening((k - 2) * 310, 256, 40, 168, 54)).join('');
  const wedges = range(5)
    .flatMap((k) =>
      range(15).map((j) => {
        const a = (Math.PI * (j + 0.5)) / 15;
        const [cx, c, s] = [(k - 2) * 310, Math.cos(a), Math.sin(a)];
        return `M${r1(cx - 128 * c)} ${r1(94 - 54 * s)}L${r1(cx - 140 * c)} ${r1(93 - 64 * s)}`;
      }),
    )
    .join('');
  /** Popředí: sloupy brány, kterou se hráč do síně dívá. Na telefonu jsou za okrajem. */
  const front = [-430, 430].map((x) => `M${x - 26} 168V158H${x - 22}V26Q${x - 24} 8 ${x - 62} -2H${x + 62}Q${x + 24} 8 ${x + 22} 26V158H${x + 26}V168Z`).join('');
</script>

<defs>
  <linearGradient id="{uid}-air" x2="0" y2="1">
    <stop offset="0" stop-color="#2a423d" />
    <stop offset="0.45" stop-color="#4f756e" />
    <stop offset="1" stop-color="#3b5f59" />
  </linearGradient>
  <linearGradient id="{uid}-far" x2="0" y2="1">
    <stop offset="0" stop-color="#2c4540" />
    <stop offset="1" stop-color="#35514c" />
  </linearGradient>
  <linearGradient id="{uid}-near" x2="0" y2="1">
    <stop offset="0" stop-color="#0a1211" stop-opacity="0.05" />
    <stop offset="1" stop-color="#0a1211" stop-opacity="0.7" />
  </linearGradient>
  <linearGradient id="{uid}-water" x2="0" y2="1">
    <stop offset="0" stop-color="#8fc9bf" />
    <stop offset="1" stop-color="#3f7a73" />
  </linearGradient>
  <linearGradient id="{uid}-pool" x2="0" y2="1">
    <stop offset="0" stop-color="#3b6b65" />
    <stop offset="1" stop-color="#0f1e1c" />
  </linearGradient>
</defs>

<rect x={-EDGE} width={EDGE * 2} height="168" fill="url(#{uid}-air)" />
<path d={far} fill="url(#{uid}-far)" fill-rule="evenodd" />
<path class="edge" d="M{-EDGE} 62.5H{EDGE}M{-EDGE} 89.5H{EDGE}" />

<!-- Akvadukt: kámen, spáry, klenáky, pilíře s oblostí a voda ve žlabu. -->
<path class="stone" d={main} fill-rule="evenodd" />
<path d={main} fill="url(#{uid}-joints)" fill-rule="evenodd" />
<path class="ring-stone" d={ring} fill-rule="evenodd" />
<path class="cut" d={wedges} />
{#each PIERS as x (x)}
  <rect x={x - 27} y="94" width="54" height="74" fill="url(#{uid}-round)" />
  <path class="ledge" d="M{x - 31} 88H{x + 31}V94H{x - 31}Z" />
{/each}
<path d={main} fill="url(#{uid}-near)" fill-rule="evenodd" />
<path class="ledge" d="M{-EDGE} 26H{EDGE}V31H{-EDGE}Z" />
<path class="shade" d="M{-EDGE} 31H{EDGE}V35H{-EDGE}Z" />
<path class="brim" d="M{-EDGE} 11H{EDGE}V15H{-EDGE}Z" />

<!-- Voda dole v síni a v ní odlesky rozsvícených krystalů. -->
<rect x={-EDGE} y="150" width={EDGE * 2} height="18" fill="url(#{uid}-pool)" />
{#each bowls as b (b.x)}
  {#if b.on}<ellipse cx={b.x} cy="159" rx="20" ry="12" fill="url(#{uid}-halo)" opacity="0.55" />{/if}
{/each}
<path class="ripple" d={range(26).map((k) => `M${k * 48 - 616 + ((k * 17) % 23)} ${153 + ((k * 7) % 12)}h${14 + ((k * 11) % 18)}`).join('')} />

<!-- Chrlič: ze žlabu akvaduktu padá voda do první mísy. -->
<path class="spout" d="M221 26H247L243 38H225Z" />

{#each bowls as b, k (b.x)}
  <g transform="translate({b.x} {b.y})">
    <!-- Podstavec: dřík, prstenec a patka ve vodě. -->
    {#each ['stem', 'round'] as skin (skin)}
      <path class={skin} fill={skin === 'round' ? `url(#${uid}-round)` : undefined} d={stem(b.y)} />
    {/each}
    {#if b.y < 110}<path class="ledge" d="M-11 29H11V33H-11Z" />{/if}
    <ellipse class="inside" rx="42" ry="7.5" />
    <ellipse cy="1" rx="38" ry="5.8" fill="url(#{uid}-water)" />
    {#if b.on}<ellipse cy="1" rx="24" ry="4.6" fill="url(#{uid}-halo)" />{/if}
    <ellipse class="ring" cy="1.4" rx="13" ry="2.4" />
    <SceneGem y={-13} x={0} h={34} on={b.on} {uid} />
    {#each ['bowl', 'round'] as skin (skin)}
      <path class={skin} fill={skin === 'round' ? `url(#${uid}-round)` : undefined} d="M-42 0A42 7.5 0 0 0 42 0C40 14 24 23 7 26H-7C-24 23 -40 14 -42 0Z" />
    {/each}
    <path class="rim" d="M-42 0A42 7.5 0 0 0 42 0" />
    {#if b.spills}
      <!-- Přenos: voda přes levý okraj do sousední mísy. -->
      <path class="stream wide" d="M-37 3.5C-54 2 -70 6 -72 19" />
      <path class="stream" d="M-37 1.4C-57 -1 -73 4 -75.5 19" />
      <path class="stream thin" d="M-36 5.6C-52 5 -66 9 -68.6 19" />
      <ellipse class="ring" cx="-72" cy="20" rx="10" ry="2.2" />
    {/if}
  </g>
  {#if k === 0}
    <path class="stream wide" d="M234 38V51" />
    <path class="stream" d="M231 38V51" />
    <path class="stream thin" d="M237 38V52" />
    <ellipse class="ring" cx="234" cy="52" rx="10" ry="2.2" />
  {/if}
{/each}

<path class="front" d={front} />
<path class="rimlight" d="M-452 158V26M408 158V26" />

<style>
  .edge {
    fill: none;
    stroke: #55796f;
    stroke-width: 1.5;
  }
  .stone {
    fill: #22342f;
    stroke: #54756d;
    stroke-width: 1.2;
  }
  .ring-stone {
    fill: #3d5751;
  }
  .cut {
    fill: none;
    stroke: rgba(0, 0, 0, 0.4);
    stroke-width: 1.4;
  }
  .ledge {
    fill: #54746d;
  }
  .shade {
    fill: rgba(0, 0, 0, 0.35);
  }
  .brim {
    fill: #6aa39a;
  }
  .ripple {
    fill: none;
    stroke: #8fc9bf;
    stroke-opacity: 0.35;
    stroke-linecap: round;
  }
  .spout {
    fill: #54746d;
  }
  .stem {
    fill: #3c5650;
  }
  .bowl {
    fill: #5b7d76;
  }
  .inside {
    fill: #15211f;
  }
  .ring {
    fill: none;
    stroke: #d3efe9;
    stroke-opacity: 0.5;
  }
  .rim {
    fill: none;
    stroke: #a5c6bf;
    stroke-width: 1.8;
    stroke-linecap: round;
  }
  .stream {
    fill: none;
    stroke: #bfe6de;
    stroke-width: 2;
    stroke-linecap: round;
  }
  .stream.wide {
    stroke: #5fa198;
    stroke-width: 9;
    stroke-opacity: 0.85;
  }
  .stream.thin {
    stroke-width: 1.2;
    stroke-opacity: 0.6;
  }
  .front {
    fill: #0a100f;
  }
  .rimlight {
    fill: none;
    stroke: #33504a;
    stroke-width: 1.5;
  }
</style>
