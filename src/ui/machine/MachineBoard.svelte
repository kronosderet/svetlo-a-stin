<!--
  Deska stroje v Dílně: krystaly vstupů, kameny s runami, součástky (sčítačky, výhybka, rozdělovač,
  ozvěny) s popsanými kolíky, točité kameny u kolíků, lampy a vodiče mezi nimi.
  Na rozdíl od Board (Brána) stojí prvky volně v mřížce G z layout.ts a vodiče jsou křivky mezi
  kolíky podle natočení prvků. Deska se zmenší podle místa i výšky okna (nejmíň na K_MIN, na telefonu
  na šířku na --k-min z Dílny) a měřítko hlásí zpět přes bind:scale. Stav nedrží: tahy jdou přes callbacky.
  Točitý kámen má neviditelnou plochu pro prst nebo myš v pixelech obrazovky (../gate/hitAreas.ts); když se
  na malou desku nevejde celá, deska to hlásí přes bind:cramped a Dílna nabídne volbu zdrojů pod deskou.
  Props: machine, inputs, runes, wires, memory; canToggle, canPlace, modern, weights, highlight, scale;
  picked (kámen, kterému nabídka pod deskou patří), cramped.
  Použití: Workshop.svelte.
-->
<script lang="ts">
  import LightWire from '../gate/LightWire.svelte';
  import RuneIcon from '../gate/RuneIcon.svelte';
  import { FINGER_PX, MOUSE_PX, areaStyle, cramped as tooSmall, hitAreas } from '../gate/hitAreas';
  import { machineFlow } from '../gate/lightFlow';
  import { finger } from '../finger.svelte.ts';
  import Icon from '../Icon.svelte';
  import type { Rune } from '../../core/logic';
  import {
    LIGHT,
    PARTS,
    SHADOW,
    lampKey,
    outputsOf,
    settle,
    socketKey,
    sourceOf,
    sockets,
    stoneNo,
    type Machine,
    type MachineInput,
    type MachineLamp,
    type MachineNode,
    type Pin,
  } from '../../core/puzzles/machine';
  import { RUNE_KODEX, RUNE_MODERN, RUNE_NAME } from '../../content/runes';
  import { progress } from '../../game/progress/progress.svelte.ts';
  import { settings } from '../../game/settings.svelte.ts';
  import { partWords } from '../screens/level/machineEvents';
  import { G, PART_ABBR, PIN, frameOf, partSize, pinIn, pinLamp, seatAt, sharedLetter, sourceMark, touchBoxes, weightsOf, type PinPos } from './layout';
  import { fromWords, seatWords } from '../../game/words/machineWords';
  import { tr } from '../../i18n';

  interface Props {
    machine: Machine;
    /** Vstupy jako řádek tabulky (první vstup je nejvyšší bit). */
    inputs: number;
    /** Runy, které hráč vložil do prázdných kamenů (pevné runy nese stroj sám). */
    runes: Record<string, Rune>;
    /** Natočení točitých kamenů: klíč kolíku → zdroj světla. */
    wires: Record<string, string>;
    /** Paměť stroje ze hry: světlo na výstupech z minulého ustálení (ozvěny a smyčky z něj vycházejí). */
    memory: Record<string, number>;
    /** Krystaly vstupů jde přepínat. */
    canToggle: boolean;
    /** Prázdné kameny jde osazovat a točité kameny točit. */
    canPlace: boolean;
    /** Číslice 0/1 u krystalů a lamp a moderní značky run (po překladu v Kodexu). */
    modern: boolean;
    /** Váhy pod krystaly a lampami, které tvoří číslo. */
    weights: boolean;
    /** Prvek, na který ukazuje ukázka kroku (obrys a „ukázka kroku“ v popisku pro čtečku). */
    highlight?: { input: number } | { node: string } | { socket: string } | null;
    /** Úloha vyřešená: rozsvícené lampy dvakrát zapulzují. */
    celebrate?: boolean;
    /** Měřítko desky (Dílna podle něj pod deskou ukáže legendu zkratek součástek). */
    scale?: number;
    /** Točitý kámen, kterému patří nabídka zdrojů pod deskou (zlatý prstenec), jinak null. */
    picked?: string | null;
    /** Některý točitý kámen prst na téhle desce spolehlivě netrefí (bind, hitAreas.ts). */
    cramped?: boolean;
    onInput?: (index: number) => void;
    /** back: o runu zpět (šipka vlevo nebo nahoru, myš se Shiftem). */
    onSlot?: (node: string, back: boolean) => void;
    /** key: klíč kolíku s točitým kamenem (socketKey u kamene, lampKey u lampy). */
    onSocket?: (key: string) => void;
  }

  let {
    machine,
    inputs,
    runes,
    wires,
    memory,
    canToggle,
    canPlace,
    modern,
    weights,
    highlight = null,
    celebrate = false,
    scale = $bindable(1),
    picked = null,
    cramped = $bindable(false),
    onInput,
    onSlot,
    onSocket,
  }: Props = $props();

  /**
   * Deska se nezmenší pod tenhle zlomek: písmo by bylo nečitelné. Užší místo desku posouvá do strany.
   * Telefon na šířku smí jít níž (--k-min z Dílny), aby byla vidět celá deska najednou.
   */
  const K_MIN = 0.7;
  /** Pod tímhle měřítkem ukazuje deska zkratky součástek (PS, ÚS, VÝH…). */
  const SHORT_BELOW = 0.8;

  type P = { x: number; y: number };

  /** Ustálený stroj: co svítí na každém výstupu (values) a v každé lampě. */
  const settled = $derived(settle(machine, runes, wires, inputs, memory));
  const values = $derived(settled.values);
  const n = $derived(machine.inputs.length);
  /** Čísla kamenů (k1, k2…) jen u strojů s točitými kameny: ty zdroj jmenují číslem kamene. */
  const numbered = $derived(sockets(machine).length > 0);
  /** Číslo kamene podle polohy na desce (shora dolů, zleva doprava), stejné jako ve čtečce. */
  const nodeNo = (id: string) => stoneNo(machine, id);

  /** Váha krystalu nebo lampy, která je součástí čísla. */
  const weightOf = $derived(weightsOf(machine));

  /** Přirozená velikost desky (W × H) a posun, aby celý stroj i s popisky začínal u okraje desky. */
  const frame = $derived(frameOf(machine));
  const W = $derived(frame.W);
  const H = $derived(frame.H);
  /** Bod mřížky stroje (v jednotkách G) → pixely na desce. */
  const at = (x: number, y: number): P => ({ x: x * G + frame.dx, y: y * G + frame.dy });

  /* ── kolíky ── */
  /** Kolík krystalu vstupu: vpravo, s out down dole. */
  function inputPin(i: MachineInput): PinPos {
    const p = at(i.x, i.y);
    return i.out === 'down' ? { x: p.x, y: p.y + 30, nx: 0, ny: 1 } : { x: p.x + 26, y: p.y, nx: 1, ny: 0 };
  }
  /** Kolík ze souřadnic stroje (layout.ts) na desku, která začíná až za popisky. */
  const moved = (p: PinPos): PinPos => ({ ...p, x: p.x + frame.dx, y: p.y + frame.dy });
  const nodeIn = (g: MachineNode, k: number): PinPos => moved(pinIn(g, k));
  const lampPin = (l: MachineLamp): PinPos => moved(pinLamp(l));
  /** Výstupní kolík j: vpravo (s turn down dole); sloupec má součet dole a přenos vlevo. */
  function nodeOut(g: MachineNode, j: number): PinPos {
    const p = at(g.x, g.y);
    if (g.part) {
      const { w, h } = partSize(g);
      if (g.turn === 'column') return j === 0 ? { x: p.x, y: p.y + h / 2, nx: 0, ny: 1 } : { x: p.x - w / 2, y: p.y, nx: -1, ny: 0 };
      const m = PARTS[g.part].outs.length;
      // U sčítačky je přenos vyšší řád: kolík P je nahoře, součet S pod ním.
      const row = g.part === 'half' || g.part === 'full' ? m - 1 - j : j;
      return { x: p.x + w / 2, y: p.y + (row - (m - 1) / 2) * PIN, nx: 1, ny: 0 };
    }
    if (g.turn === 'down') return { x: p.x, y: p.y + 34, nx: 0, ny: 1 };
    return { x: p.x + 34, y: p.y, nx: 1, ny: 0 };
  }
  /** Kde světlo ze zdroje vychází (null u stálého světla a stínu: ty vodič nemají). */
  function sourcePin(src: string): PinPos | null {
    if (src === SHADOW || src === LIGHT) return null;
    const inp = machine.inputs.find((i) => i.id === src);
    if (inp) return inputPin(inp);
    const [id] = src.split('.');
    const g = machine.nodes.find((x) => x.id === id);
    if (!g) return null;
    return nodeOut(g, Math.max(0, outputsOf(g).indexOf(src)));
  }

  /** Víc vstupů se stejným písmenem (A₂ a A₁): váha patří k písmenu jako index. */
  const sharedName = (inp: MachineInput) => sharedLetter(machine, inp.id);

  /** Krátký název zdroje na točitém kameni: krystal, písmeno vstupu, nebo kámen „k1“ (layout.ts). */
  const sourceLabel = (src: string) => sourceMark(machine, src);

  /** Malý krystal (stálé světlo nebo stín u kolíku) se středem v cx, cy: tvar krystalu vstupu. */
  const gemPoints = (cx: number, cy: number, s = 0.36) =>
    [
      [10, 1.5],
      [18.5, 9],
      [18.5, 23],
      [10, 30.5],
      [1.5, 23],
      [1.5, 9],
    ]
      .map(([x, y]) => `${cx + (x - 10) * s},${cy + (y - 16) * s}`)
      .join(' ');

  /** Vodič: on = teče světlo, dead = zatím nic nedoteklo (čárkovaně), at = kdy jím světlo vyrazí (ms po doteku). */
  type Wire = { key: string; d: string; on: boolean; dead: boolean; at: number };
  /** Točitý kámen před kolíkem: owner = kámen nebo lampa, src = zvolený zdroj, choices = nabídka zdrojů. */
  type Seat = { key: string; at: P; owner: string; src: string | null; choices: string[] };
  /** Značka stálého světla (on) nebo stínu u kolíku, který bere ze stálého zdroje napevno. */
  type Mark = { at: P; on: boolean };

  /** Křivka mezi kolíky: z obou konců vychází ve směru kolíku, u blízkých kolíků méně prohnutá. */
  function curve(a: PinPos, b: PinPos): string {
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const k = Math.max(18, Math.min(110, dist * 0.42));
    return `M${a.x} ${a.y}C${a.x + a.nx * k} ${a.y + a.ny * k} ${b.x + b.nx * k} ${b.y + b.ny * k} ${b.x} ${b.y}`;
  }

  /** Pořadí, ve kterém světlo strojem postupuje (gate/lightFlow.ts). */
  const flow = $derived(machineFlow(machine, wires));
  /** Kdy světlo ze zdroje vychází a kdy dojde na konec vodiče (ms po doteku). */
  const startsAt = (src: string) => (settings.reducedMotion ? 0 : flow.layer(src) * flow.pace);
  const reachesAt = (src: string) => (settings.reducedMotion ? 0 : startsAt(src) + flow.pace);

  /** Vodiče, točité kameny a značky stálého světla či stínu u kolíků. */
  const layout = $derived.by(() => {
    const wiresOut: Wire[] = [];
    const seats: Seat[] = [];
    const marks: Mark[] = [];
    // Kolík jako pole zdrojů = točitý kámen: stojí 17 px před kolíkem a vodič od zdroje končí u něj.
    const connect = (pin: Pin, key: string, target: PinPos, owner: string) => {
      const src = sourceOf(pin, key, wires);
      let end = target;
      if (Array.isArray(pin)) {
        const c = seatAt(target);
        seats.push({ key, at: c, owner, src, choices: pin });
        end = { x: c.x + target.nx * 13, y: c.y + target.ny * 13, nx: target.nx, ny: target.ny };
        // Krátký kousek vodiče od točitého kamene ke kolíku.
        const v = src === null ? null : (values[src] ?? null);
        wiresOut.push({ key: `${key}:pin`, d: `M${c.x} ${c.y}L${target.x} ${target.y}`, on: v === 1, dead: v === null, at: src === null ? 0 : reachesAt(src) });
      }
      if (src === null) return;
      const from = sourcePin(src);
      const v = values[src] ?? null;
      if (!from) {
        if (!Array.isArray(pin)) marks.push({ at: { x: target.x + target.nx * 9, y: target.y + target.ny * 9 }, on: src === LIGHT });
        return;
      }
      wiresOut.push({ key, d: curve(from, end), on: v === 1, dead: v === null, at: startsAt(src) });
    };
    for (const g of machine.nodes) g.in.forEach((pin, k) => connect(pin, socketKey(g.id, k), nodeIn(g, k), g.id));
    for (const l of machine.lamps) connect(l.in, lampKey(l.id), lampPin(l), lampKey(l.id));
    return { wires: wiresOut, seats, marks };
  });

  const pct = (x: number, total: number) => `${(x / total) * 100}%`;
  let boxW = $state(0);
  /** Měřítko prvků: skutečná šířka desky proti přirozené W (do CSS jako --k). */
  const k = $derived(boxW ? Math.min(1, boxW / W) : 1);
  /** Neviditelné plochy točitých kamenů: pro prst 44 px, pro myš aspoň 24 px, bez překrytí sousedů. */
  const areas = $derived(
    hitAreas(
      layout.seats.map((s) => ({ key: s.key, ...s.at })),
      touchBoxes(machine).map((b) => ({ x0: b.x0 + frame.dx, y0: b.y0 + frame.dy, x1: b.x1 + frame.dx, y1: b.y1 + frame.dy })),
      finger.on ? FINGER_PX : MOUSE_PX,
      k,
    ),
  );
  $effect(() => {
    cramped = finger.on && tooSmall(areas, k);
  });
  // Měřítko jde přes bind:scale do Dílny: podle něj ukáže legendu zkratek pod deskou.
  $effect(() => {
    scale = k;
  });
  /**
   * Malá deska (telefon na výšku): místo celých jmen součástek zkratky větším písmem, legenda je
   * pod deskou. Celé jméno by při 70 % mělo asi 8 px.
   */
  const tiny = $derived(k < SHORT_BELOW);
  /** Svítí krystal vstupu i? První vstup je nejvyšší bit řádku. */
  const inputOn = (i: number) => ((inputs >> (n - 1 - i)) & 1) === 1;
  const lampOn = (l: MachineLamp) => settled.lamps[l.id] === 1;
  /** Pevná runa kamene, nebo ta, kterou do něj hráč vložil. */
  const runeOf = (g: MachineNode): Rune | null => g.rune ?? runes[g.id] ?? null;
  /** Svítí j-tý výstup kamene nebo součástky? */
  const outOn = (g: MachineNode, j: number) => values[outputsOf(g)[j]] === 1;

  /** Celá jména součástek na desce (zkratky pro malou desku a legendu má layout.ts). */
  const PART_NAME: Record<string, string> = {
    half: tr('Poloviční sčítačka'),
    full: tr('Úplná sčítačka'),
    mux: tr('Výhybka'),
    dec: tr('Rozdělovač'),
    latch: tr('Ozvěna'),
    flip: tr('Ozvěna s tepem'),
  };
  /** Má jméno součástky slovo, které se vedle ikony na součástku nevejde? */
  const longName = (name: string): boolean => name.split(' ').some((w) => w.length > 8);
  /** Dvě krátká slova (anglicky Full adder): na jednom řádku by se dotkla kolíků po stranách. */
  const shortPair = (name: string): boolean => name.includes(' ') && name.length <= 12;

  /** Popisky kolíků součástky (uvnitř kamene u jeho okraje). */
  function pinLabels(g: MachineNode): { text: string; at: P; on: boolean }[] {
    const c = at(g.x, g.y);
    const spec = PARTS[g.part!];
    const inset = (p: PinPos) => ({ x: p.x - p.nx * 11 - c.x, y: p.y - p.ny * 10 - c.y });
    return [
      ...spec.ins.map((t, j) => ({ text: t, at: inset(nodeIn(g, j)), on: false })),
      ...spec.outs.map((t, j) => ({ text: t, at: inset(nodeOut(g, j)), on: outOn(g, j) })),
    ];
  }

  /** Popisek pro čtečku: součástka s výstupy, pevná runa jménem, prázdný kámen s tím, jak ho změnit. */
  function nodeLabel(g: MachineNode): string {
    if (g.part) {
      const outs = outputsOf(g)
        .map((key, j) => `${PARTS[g.part!].outs[j]} ${values[key] === 1 ? tr('světlo') : tr('stín')}`)
        .join(', ');
      return tr`Součástka ${nodeNo(g.id)}: ${partWords(g.part)}. ${outs}.`;
    }
    const r = runeOf(g);
    if (!g.rune) {
      const step = stepMark(!!highlight && 'node' in highlight && highlight.node === g.id);
      return r
        ? tr`Kámen ${nodeNo(g.id)} s runou ${RUNE_NAME[r]}${step}. Dotykem vyber jinou, šipka vlevo vrátí předchozí.`
        : tr`Prázdný kámen ${nodeNo(g.id)}${step}. Dotykem vlož runu.`;
    }
    return tr`Runa ${RUNE_NAME[r!]}${g.note ? `, ${g.note}` : ''}`;
  }

  function inputLabel(inp: MachineInput, i: number): string {
    const step = stepMark(!!highlight && 'input' in highlight && highlight.input === i);
    return tr`Vstup ${inp.label ?? inp.id}${weightOf[inp.id] ? tr` s váhou ${weightOf[inp.id]}` : ''}: ${inputOn(i) ? tr('světlo') : tr('stín')}${step}`;
  }

  function seatLabel(s: Seat): string {
    const step = stepMark(!!highlight && 'socket' in highlight && highlight.socket === s.key);
    return tr`Točitý kámen ${seatWords(machine, s.key)}: ${s.src ? tr`světlo teče ${fromWords(machine, s.src)}` : tr('nenastavený')}${step}. Dotykem pootočíš.`;
  }

  /** Zvýrazněný prvek řekne čtečce, že na něj ukazuje ukázka kroku (zvýraznění je jen pro oko, H-IV-14). */
  const stepMark = (on: boolean) => (on ? tr(', ukázka kroku') : '');

  /** Klávesnice na kameni: šipky listují runami oběma směry (Enter a mezerník dál jen dopředu). */
  function slotKey(e: KeyboardEvent, id: string) {
    const back = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
    if (!back && e.key !== 'ArrowRight' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    onSlot?.(id, back);
  }

  /** Moderní značka runy se ukáže, až ji Kodex přeloží (nebo když hráč chce vždy moderní zápis). */
  const translated = (r: Rune) => !!RUNE_MODERN[r] && (settings.alwaysDigits || progress.kodex.includes(RUNE_KODEX[r] ?? ''));
</script>

<!-- Šířka: nejvýš celé místo a přirozená W, a jen tolik, aby se deska vešla na výšku okna bez
     --bench-reserve (to omezení ne pod 340 px). Nikdy ne pod W × --k-min: užší místo roluje do strany. -->
<div class="machine stone" class:celebrate class:narrow={k < 0.9} style:width="max(min(100%, {W}px, max(340px, calc((100dvh - var(--bench-reserve, 330px)) * {W / H}))), calc({W}px * var(--k-min, {K_MIN})))" style:aspect-ratio="{W} / {H}" style:--k={k} bind:clientWidth={boxW}>
  <!-- Vodiče (drážka a nad ní tok světla) a značky stálého světla či stínu u kolíků v jednom SVG. -->
  <svg class="wires" viewBox="0 0 {W} {H}" aria-hidden="true">
    {#each layout.wires as w (w.key)}
      <path class="groove" d={w.d} />
      <path class="dark" class:dead={w.dead} d={w.d} />
      {#if w.on}<LightWire d={w.d} at={w.at} pace={flow.pace} />{/if}
    {/each}
    {#each layout.marks as mk, i (i)}
      <polygon class="const" class:on={mk.on} points={gemPoints(mk.at.x, mk.at.y)} />
    {/each}
  </svg>

  {#each machine.inputs as inp, i (inp.id)}
    {@const p = at(inp.x, inp.y)}
    <!-- Vstupy se stejným písmenem nesou váhu jako index (A₂), jako v hlavičce desky a na točitých
         kamenech. Pod krystalem by se váha slila s písmenem vstupu pod ním („2 B“). -->
    {@const indexed = weights && sharedName(inp) && !!weightOf[inp.id]}
    <div class="slot-pos" style:left={pct(p.x, W)} style:top={pct(p.y, H)}>
      <button
        type="button"
        class="input"
        class:on={inputOn(i)}
        class:hl={highlight && 'input' in highlight && highlight.input === i}
        disabled={!canToggle}
        aria-pressed={inputOn(i)}
        aria-label={inputLabel(inp, i)}
        onclick={() => onInput?.(i)}
      >
        <span class="name carved">{inp.label ?? inp.id}{#if indexed}<sub>{weightOf[inp.id]}</sub>{/if}</span>
        <svg class="gem" viewBox="0 0 20 32" aria-hidden="true">
          <polygon points="10,1.5 18.5,9 18.5,23 10,30.5 1.5,23 1.5,9" />
        </svg>
        {#if indexed}
          <!-- váha je v indexu u písmene -->
        {:else if weights && weightOf[inp.id]}
          <span class="under weight">{weightOf[inp.id]}</span>
        {:else if modern}
          <span class="under">{inputOn(i) ? 1 : 0}</span>
        {/if}
      </button>
    </div>
  {/each}

  <!-- Točité kameny ukazují zdroj: písmeno vstupu, kámen (k1), nebo krystal stálého světla či stínu. -->
  {#each layout.seats as s (s.key)}
    <div class="slot-pos seat" style:left={pct(s.at.x, W)} style:top={pct(s.at.y, H)}>
      <button
        type="button"
        class="socket"
        data-seat={s.key}
        style:--at="{reachesAt(s.src ?? '')}ms"
        class:set={!!s.src}
        class:lit={!!s.src && values[s.src] === 1}
        class:letter={!!s.src && machine.inputs.some((i) => i.id === s.src)}
        class:picked={picked === s.key}
        class:hl={highlight && 'socket' in highlight && highlight.socket === s.key}
        disabled={!canPlace}
        aria-label={seatLabel(s)}
        onclick={() => onSocket?.(s.key)}
      >
        {#if s.src}{@const lab = sourceLabel(s.src)}{#if lab.gem}<svg class="mini-gem" class:on={lab.gem === 'on'} viewBox="0 0 20 32" aria-hidden="true"
              ><polygon points="10,1.5 18.5,9 18.5,23 10,30.5 1.5,23 1.5,9" /></svg
            >{:else}{lab.text}{#if lab.sub}<sub>{lab.sub}</sub>{/if}{/if}{:else}·{/if}
        <span class="hit" style={areaStyle(areas[s.key])} aria-hidden="true"></span>
      </button>
    </div>
  {/each}

  <!-- Součástka je jen obrázek s popisem pro čtečku (měnit nejde, ozvěna se rozzáří, když svítí Q).
       Kámen s runou je tlačítko jako na desce Brány: pevná runa zakázaná, prázdný kámen se osazuje. -->
  {#each machine.nodes as g (g.id)}
    {@const p = at(g.x, g.y)}
    <div class="slot-pos" style:left={pct(p.x, W)} style:top={pct(p.y, H)}>
      {#if g.part}
        {@const s = partSize(g)}
        <div
          class="part"
          class:column={g.turn === 'column'}
          class:memory={g.part === 'latch' || g.part === 'flip'}
          class:lit={(g.part === 'latch' || g.part === 'flip') && outOn(g, 0)}
          style:width="{s.w}px"
          style:height="{s.h}px"
          style:--at="{startsAt(g.id)}ms"
          role="img"
          aria-label={nodeLabel(g)}
        >
          <span class="part-name" class:short={tiny} class:long={!tiny && longName(PART_NAME[g.part])} class:pair={!tiny && shortPair(PART_NAME[g.part])}>
            {#if g.part === 'flip'}<Icon name="heart" size={14} />{/if}
            {tiny ? PART_ABBR[g.part] : PART_NAME[g.part]}
          </span>
          {#each pinLabels(g) as pl (pl.text + pl.at.x + pl.at.y)}
            <span class="pin" class:on={pl.on} style:left="calc(50% + {pl.at.x}px)" style:top="calc(50% + {pl.at.y}px)">{pl.text}</span>
          {/each}
          {#if numbered}<span class="no" aria-hidden="true">k{nodeNo(g.id)}</span>{/if}
        </div>
      {:else}
        {@const r = runeOf(g)}
        <button
          type="button"
          class="stone-rune"
          class:slot={!g.rune}
          class:empty={!r}
          class:lit={values[g.id] === 1}
          style:--at="{startsAt(g.id)}ms"
          class:hl={highlight && 'node' in highlight && highlight.node === g.id}
          disabled={!!g.rune || !canPlace}
          aria-label={nodeLabel(g)}
          onclick={(e) => onSlot?.(g.id, e.shiftKey)}
          onkeydown={(e) => slotKey(e, g.id)}
        >
          <RuneIcon rune={r} />
          {#if numbered}<span class="no" aria-hidden="true">k{nodeNo(g.id)}</span>{/if}
        </button>
        {#if r}
          <span class="rune-name"
            >{RUNE_NAME[r]}{#if g.note}{' '}<span class="note">· {g.note}</span>{:else if translated(r)}{' '}<span class="modern">· {RUNE_MODERN[r]}</span>{/if}</span
          >
        {/if}
      {/if}
    </div>
  {/each}

  <!-- Lampy: jméno nad lampou, u lampy napájené shora pod ní (vodič vede shora). -->
  {#each machine.lamps as l (l.id)}
    {@const p = at(l.x, l.y)}
    <div class="slot-pos" style:left={pct(p.x, W)} style:top={pct(p.y, H)}>
      <span class="lamp-label carved" class:below={l.from === 'top'}>{l.label}</span>
      <span class="lamp" class:on={lampOn(l)} style:--at="{reachesAt(sourceOf(l.in, lampKey(l.id), wires) ?? '')}ms" role="img" aria-label={tr`Lampa ${l.label}: ${lampOn(l) ? tr('svítí') : tr('mlčí')}`}>
        {#if modern}<span class="lamp-bit" aria-hidden="true">{lampOn(l) ? 1 : 0}</span>{/if}
      </span>
    </div>
  {/each}
</div>

<style>
  /*
   * Popisky se s deskou nezmenší pod čitelnou velikost: menší deska (--k) dá písmu víc pixelů, takže na
   * obrazovce mají jména run, váhy a kolíky aspoň 11 px a čísla kamenů 10,5 px.
   */
  .machine {
    --fs-name: max(12px, calc(11px / var(--k, 1)));
    --fs-digit: max(14px, calc(11.5px / var(--k, 1)));
    --fs-pin: max(13px, calc(11px / var(--k, 1)));
    --fs-no: max(11px, calc(10.5px / var(--k, 1)));
    position: relative;
    flex: none;
    margin-inline: auto;
    border-radius: 14px;
  }
  .wires {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
  }
  .groove {
    fill: none;
    stroke: rgba(0, 0, 0, 0.55);
    stroke-width: 9;
    stroke-linecap: round;
  }
  /* Zhasnutý vodič; světlo nad ním kreslí LightWire. */
  .dark {
    fill: none;
    stroke: rgba(150, 130, 105, 0.35);
    stroke-width: 3.5;
    stroke-linecap: round;
  }
  .dark.dead {
    stroke-dasharray: 2 9;
  }
  /* Stálé světlo a stín u kolíku: plný a prázdný krystal, stejné značky jako na točitém kameni. */
  .const {
    fill: var(--pit);
    stroke: #8a6a2a;
    stroke-width: 1.4;
    stroke-linejoin: round;
  }
  .const.on {
    fill: var(--lumen);
    stroke: var(--lit-edge);
    filter: drop-shadow(0 0 3px rgba(255, 210, 130, 0.9));
  }
  /* Střed prvku leží v jeho bodě na desce (left a top v %) a prvek se zmenšuje s deskou přes --k. */
  .slot-pos {
    position: absolute;
    transform: translate(-50%, -50%) scale(var(--k, 1));
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  /* Krystal vstupu v kamenné misce */
  .input {
    position: relative;
    display: grid;
    place-items: center;
    width: 46px;
    height: 58px;
    padding: 0;
    border: 0;
    border-radius: 12px;
    background: radial-gradient(circle at 50% 40%, #0d0a07, #2a221a 75%);
    box-shadow:
      inset 0 3px 7px rgba(0, 0, 0, 0.8),
      0 1px 0 rgba(255, 236, 200, 0.12);
    cursor: pointer;
  }
  .input:disabled {
    cursor: default;
  }
  .name {
    position: absolute;
    top: -22px;
    white-space: nowrap;
    font-family: var(--font-display);
    font-size: max(var(--fs-md), calc(11px / var(--k, 1)));
    font-weight: 700;
    color: var(--label);
  }
  .name sub {
    margin-left: 1px;
    font-size: max(0.72em, calc(10px / var(--k, 1)));
    font-family: var(--font-mono);
    color: var(--lumen-glow);
  }
  .gem {
    width: 22px;
    height: 34px;
  }
  /* Přechody #gem-off a #gem-on jsou společné pro celou hru v GemDefs.svelte. */
  .gem polygon {
    fill: url(#gem-off);
    stroke: var(--umbra);
    stroke-width: 1.6;
    stroke-linejoin: round;
  }
  .input.on .gem polygon {
    fill: url(#gem-on);
    stroke: var(--lit-edge);
  }
  .input.on .gem {
    filter: drop-shadow(0 0 6px rgba(255, 210, 130, 0.85));
  }
  .under {
    position: absolute;
    bottom: -20px;
    font-family: var(--font-mono);
    font-size: var(--fs-digit);
    color: var(--label);
  }
  .under.weight {
    color: var(--lumen-glow);
  }
  /* Kámen s runou */
  .stone-rune {
    position: relative;
    display: grid;
    place-items: center;
    width: 68px;
    height: 68px;
    padding: 0;
    border: 2px solid rgba(0, 0, 0, 0.5);
    border-radius: 12px;
    background: linear-gradient(160deg, #6e6252, #4a4136 60%, #3a3229);
    box-shadow:
      inset 0 2px 0 rgba(255, 236, 200, 0.18),
      inset 0 -3px 0 rgba(0, 0, 0, 0.35),
      0 4px 8px rgba(0, 0, 0, 0.45);
    color: var(--stone-200);
    cursor: default;
    transition:
      color var(--t-med),
      box-shadow var(--t-med);
  }
  .stone-rune.slot {
    cursor: pointer;
    border-style: dashed;
    border-color: rgba(255, 217, 138, 0.45);
  }
  .stone-rune.slot:disabled {
    cursor: default;
  }
  /* Pod myší obrys, ne box-shadow: v něm je záře rozsvíceného kamene a čeká na světlo z vodiče. */
  .stone-rune.slot:hover:not(:disabled):not(:focus-visible):not(.hl) {
    outline: 2px solid rgba(255, 217, 138, 0.5);
    outline-offset: 0;
  }
  .stone-rune.empty {
    background: radial-gradient(circle at 50% 40%, #1a140e, #2e261d 75%);
  }
  /* Kámen se rozsvítí, až k němu dojde světlo (--at ze šablony); zhasne hned. */
  .stone-rune.lit {
    color: var(--lumen);
    box-shadow:
      inset 0 2px 0 rgba(255, 236, 200, 0.18),
      inset 0 -3px 0 rgba(0, 0, 0, 0.35),
      0 0 14px rgba(255, 210, 130, 0.4),
      0 4px 8px rgba(0, 0, 0, 0.45);
    transition-delay: var(--at, 0ms);
  }
  .no {
    position: absolute;
    top: 0;
    left: 4px;
    font-family: var(--font-mono);
    font-size: var(--fs-no);
    font-weight: 700;
    line-height: 1.2;
    color: var(--label);
    text-shadow: 0 0 3px rgba(0, 0, 0, 0.85);
  }
  .rune-name {
    position: absolute;
    top: calc(100% + 2px);
    white-space: nowrap;
    line-height: 1.2;
    font-family: var(--font-display);
    font-size: var(--fs-name);
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--label);
  }
  .modern {
    font-family: var(--font-mono);
    color: var(--lumen-glow);
  }
  .note {
    font-family: var(--font-mono);
    letter-spacing: 0;
    color: var(--lumen-glow);
  }
  /* Zmenšená deska: pod kamenem jen jméno runy, moderní značka (· XOR) by se slila se sousedy. */
  .narrow .modern {
    display: none;
  }
  /* Součástka: větší kámen s popsanými kolíky */
  .part {
    position: relative;
    display: grid;
    place-items: center;
    border: 2px solid rgba(0, 0, 0, 0.55);
    border-radius: 14px;
    background:
      linear-gradient(160deg, rgba(255, 236, 200, 0.06), transparent 40%),
      linear-gradient(160deg, #5d5244, #3f372e 60%, #30291f);
    box-shadow:
      inset 0 2px 0 rgba(255, 236, 200, 0.16),
      inset 0 -3px 0 rgba(0, 0, 0, 0.35),
      0 5px 10px rgba(0, 0, 0, 0.5);
    transition:
      box-shadow var(--t-med),
      border-color var(--t-med);
  }
  .part::before {
    content: '';
    position: absolute;
    inset: 7px;
    border: 1px solid rgba(255, 217, 138, 0.16);
    border-radius: 9px;
    pointer-events: none;
  }
  .part.memory.lit {
    transition-delay: var(--at, 0ms);
    border-color: rgba(255, 217, 138, 0.7);
    box-shadow:
      inset 0 0 18px rgba(255, 210, 130, 0.35),
      0 0 16px rgba(255, 210, 130, 0.45),
      0 5px 10px rgba(0, 0, 0, 0.5);
  }
  .part-name {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    max-width: 76px;
    font-family: var(--font-display);
    font-size: 11.5px;
    font-weight: 700;
    line-height: 1.15;
    letter-spacing: 0.02em;
    text-align: center;
    text-transform: uppercase;
    color: var(--label);
  }
  /* Číslo součástky: kolíky jsou vlevo a vpravo, nahoře uprostřed je volno. U sloupce je volný roh. */
  .part .no {
    top: 2px;
    left: 50%;
    transform: translateX(-50%);
  }
  .part.column .no {
    top: auto;
    bottom: 3px;
    left: 6px;
    transform: none;
  }
  .part.column .part-name {
    max-width: 84px;
  }
  /* Dlouhé slovo (anglicky Resonator) by vedle srdce tepu zakrylo kolík: srdce jde nad jméno. */
  .part-name.long {
    flex-direction: column;
    gap: 1px;
    letter-spacing: 0;
  }
  .part .part-name.pair {
    max-width: 58px;
  }
  /* Zkratka na malé desce: větší písmo, aby po zmenšení zůstalo kolem 12 px. */
  .part-name.short {
    font-size: 18px;
    letter-spacing: 0.04em;
  }
  .part.memory.lit .part-name {
    color: var(--lumen);
  }
  .pin {
    position: absolute;
    transform: translate(-50%, -50%);
    font-family: var(--font-mono);
    font-size: var(--fs-pin);
    font-weight: 700;
    color: var(--label);
  }
  .pin.on {
    transition:
      color var(--t-med) var(--at, 0ms),
      text-shadow var(--t-med) var(--at, 0ms);
    color: var(--lumen);
    text-shadow: 0 0 6px rgba(255, 210, 130, 0.8);
  }
  /* Točitý kámen: malé kolečko, dotykem se pootočí k dalšímu zdroji světla. Plocha pro prst a myš (.hit,
     hitAreas.ts) leží nad součástkami a pevnými runami, ovládané prvky nezakrývá. */
  .seat {
    z-index: 1;
  }
  .hit {
    position: absolute;
  }
  /* Kámen, kterému patří nabídka zdrojů pod deskou (../gate/SeatPick.svelte). */
  .socket.picked {
    box-shadow: 0 0 0 2px var(--stone-900), 0 0 0 5px var(--lumen);
  }
  .socket {
    position: relative;
    display: grid;
    place-items: center;
    min-width: 26px;
    height: 26px;
    padding: 0 4px;
    border: 2px dashed rgba(255, 217, 138, 0.5);
    border-radius: 13px;
    background: radial-gradient(circle at 50% 40%, #2a221a, var(--pit));
    font-family: var(--font-mono);
    font-size: var(--fs-pin);
    font-weight: 700;
    color: var(--text-muted);
    cursor: pointer;
  }
  .socket.set {
    border-style: solid;
    border-color: #8a6a2a;
    color: var(--stone-200);
  }
  /* Písmeno zezlátne, až k němu světlo dojde (--at ze šablony). */
  .socket.lit {
    transition: color var(--t-med) var(--at, 0ms);
    color: var(--lumen);
  }
  /* Vstup (A, O…) písmem popisků, ať se písmeno O neplete s nulou. */
  .socket.letter {
    font-family: var(--font-display);
  }
  .socket sub {
    font-size: max(0.8em, calc(10px / var(--k, 1)));
    line-height: 0;
    vertical-align: -0.3em;
  }
  /* Stálé světlo (plný krystal) a stálý stín (prázdný krystal) na točitém kameni. */
  .mini-gem {
    display: block;
    width: 10px;
    height: 16px;
  }
  .mini-gem polygon {
    fill: transparent;
    stroke: var(--stone-200);
    stroke-width: 2.4;
    stroke-linejoin: round;
  }
  .mini-gem.on polygon {
    fill: var(--lumen);
    stroke: var(--lit-edge);
  }
  .mini-gem.on {
    filter: drop-shadow(0 0 3px rgba(255, 210, 130, 0.85));
  }
  /* Nenastavený točitý kámen se na začátku úlohy třikrát připomene: je malý a snadno se přehlédne. */
  .socket:not(.set):not(:disabled):not(.hl) {
    animation: invite 1.4s ease-in-out 3;
  }
  @keyframes invite {
    50% {
      transform: scale(1.35);
      border-color: var(--lumen);
      box-shadow: 0 0 10px rgba(255, 217, 138, 0.6);
    }
  }
  .socket:disabled {
    cursor: default;
  }
  /* Lampa */
  .lamp {
    display: grid;
    place-items: center;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    border: 3px solid var(--brass-edge);
    background: var(--lamp-off);
    box-shadow: inset 0 3px 8px rgba(0, 0, 0, 0.8);
  }
  /* Lampa čeká na světlo z vodiče (--at): dokud nedojde, drží ji animace zhasnutou. */
  .lamp.on {
    background: var(--lamp-on);
    box-shadow:
      0 0 18px rgba(255, 210, 130, 0.85),
      0 0 46px rgba(242, 170, 70, 0.45);
    animation: lamp-lit 120ms linear var(--at, 0ms) backwards;
  }
  @keyframes lamp-lit {
    from {
      background: var(--lamp-off);
      box-shadow: inset 0 3px 8px rgba(0, 0, 0, 0.8);
    }
  }
  .lamp-label {
    position: absolute;
    bottom: calc(100% + 4px);
    white-space: nowrap;
    font-family: var(--font-display);
    font-size: var(--fs-digit);
    font-weight: 700;
    color: var(--label);
  }
  .lamp-label.below {
    bottom: auto;
    top: calc(100% + 4px);
  }
  .lamp-bit {
    font-family: var(--font-mono);
    font-size: var(--fs-digit);
    font-weight: 700;
    color: var(--stone-200);
  }
  .lamp.on .lamp-bit {
    color: #6b4410;
    animation: bit-lit 120ms linear var(--at, 0ms) backwards;
  }
  @keyframes bit-lit {
    from {
      opacity: 0;
    }
  }
  /* Rozsvícení zůstává v seznamu, jinak by se po oslavě přehrálo znovu a lampa by problikla. */
  .celebrate .lamp.on {
    animation:
      lamp-lit 120ms linear var(--at, 0ms) backwards,
      lamp-pulse 1.2s ease-in-out 2;
  }
  @keyframes lamp-pulse {
    50% {
      box-shadow:
        0 0 28px rgba(255, 220, 150, 1),
        0 0 70px rgba(242, 170, 70, 0.7);
    }
  }
</style>
