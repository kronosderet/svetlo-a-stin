<!--
  Obvod na kamenné desce: krystaly vstupů vlevo, kameny s runami uprostřed, lampa vpravo a mezi nimi
  světlovody, které svítí podle toho, kudy světlo teče (evaluate z core/puzzles/gate.ts).
  Prvky stojí v mřížce sloupců a řádků obvodu (col, row), poloha je v procentech desky. Na úzké
  obrazovce se deska zmenší (nejvýš na K_MIN) a prvky s ní přes --k. Prázdné kameny hráč osazuje
  runami, točitými kameny volí, odkud runa bere světlo. Stav nedrží: tahy hlásí přes callbacky.
  Točitý kámen má neviditelnou plochu pro prst nebo myš v pixelech obrazovky (hitAreas.ts); když se na malou
  desku nevejde celá, deska to hlásí přes bind:cramped a Gate pod ní nabídne volbu zdrojů.
  Props: circuit, inputs, runes, wires; canToggle, canPlace, závoje (veiled, lampVeiled), staticInputs;
  picked (kámen, kterému nabídka pod deskou patří), cramped.
  Použití: Gate.svelte (deska Brány i starý obvod Lumenitů), Desk.svelte (obvod u Desky zákona).
-->
<script lang="ts">
  import LightWire from './LightWire.svelte';
  import RuneIcon from './RuneIcon.svelte';
  import { FINGER_PX, MOUSE_PX, areaStyle, cramped as tooSmall, hitAreas } from './hitAreas';
  import { CW, K_MIN, PX, PY, RH, arity, boardWidth, inputPos, lampColumn, nodePos, pinY, seatPos, seatSpots, touchAreas } from './layout';
  import { circuitFlow } from './lightFlow';
  import { finger } from '../finger.svelte.ts';
  import type { Rune } from '../../core/logic';
  import { evaluate, socketKey, sourcesOf, type Circuit, type GateNode } from '../../core/puzzles/gate';
  import { RUNE_KODEX, RUNE_MODERN, RUNE_NAME } from '../../content/runes';
  import { progress } from '../../game/progress/progress.svelte.ts';
  import { settings } from '../../game/settings.svelte.ts';
  import { sourceWords } from '../../game/words/stepWords';
  import { tr } from '../../i18n';

  interface Props {
    circuit: Circuit;
    /** Vstupy jako řádek tabulky (A nejvyšší bit). */
    inputs: number;
    /** Runy, které hráč vložil do prázdných kamenů (pevné runy nese obvod sám). */
    runes: Record<string, Rune>;
    /** Natočení točitých kamenů (klíč „runa:vstup“ → zdroj). */
    wires?: Record<string, string>;
    /** Krystaly vstupů jde přepínat. */
    canToggle: boolean;
    /** Prázdné kameny jde osazovat runami. */
    canPlace: boolean;
    /** Pod runami i moderní značka (po překladu v Kodexu). */
    modern: boolean;
    /** Runy pod závojem (Deska zákona: hráč je pozná podle tabulky). */
    veiled?: boolean;
    /** Lampa a poslední runa před ní pod závojem (Deska zákona v bráně: výsledek se skládá z run). */
    lampVeiled?: boolean;
    /** Bez krystalů vstupů, jen jejich jména (obvod na Desce zákona). */
    staticInputs?: boolean;
    /** Prvek, na který ukazuje ukázka kroku (obrys a „ukázka kroku“ v popisku pro čtečku). */
    highlight?: { input: number } | { node: string } | { socket: string } | null;
    /** Úloha vyřešená: rozsvícená lampa dvakrát zapulzuje. */
    celebrate?: boolean;
    /** Točitý kámen, kterému patří nabídka zdrojů pod deskou (zlatý prstenec), jinak null. */
    picked?: string | null;
    /** Některý točitý kámen prst na téhle desce spolehlivě netrefí (bind, hitAreas.ts). */
    cramped?: boolean;
    onInput?: (index: number) => void;
    /** back: o runu zpět (šipka vlevo nebo nahoru, myš se Shiftem). */
    onSlot?: (node: string, back: boolean) => void;
    /** key: klíč točitého kamene (socketKey runy a jejího vstupu). */
    onSocket?: (key: string) => void;
  }

  let {
    circuit,
    inputs,
    runes,
    wires = {},
    canToggle,
    canPlace,
    modern,
    veiled = false,
    lampVeiled = false,
    staticInputs = false,
    highlight = null,
    celebrate = false,
    picked = null,
    cramped = $bindable(false),
    onInput,
    onSlot,
    onSocket,
  }: Props = $props();

  const n = $derived(circuit.inputs.length);
  /** Co svítí na každém vstupu a runě (null = nic nedoteklo). Obvod bez krystalů se nepočítá: nic nesvítí. */
  const values = $derived(staticInputs ? null : evaluate(circuit, runes, inputs, wires));
  /** Obvod s točitými kameny: runy mají čísla, ať jde na kameni poznat, odkud světlo bere. */
  const numbered = $derived(circuit.nodes.some((g) => g.free));
  const nodeNo = (id: string) => circuit.nodes.findIndex((g) => g.id === id) + 1;
  const sourceName = (src: string) => (circuit.inputs.includes(src) ? src : String(nodeNo(src)));
  const outNode = $derived(circuit.nodes.find((g) => g.id === circuit.output) ?? null);
  const maxRow = $derived(Math.max(n - 1, ...circuit.nodes.map((g) => g.row)));
  /** Přirozená velikost desky v px (i viewBox SVG s vodiči). */
  const W = $derived(boardWidth(circuit));
  const H = $derived(PY * 2 + maxRow * RH);

  /** Lampa stojí v řádku výstupní runy; v obvodu bez run v řádku vstupu, který do ní svítí. */
  const lampPos = $derived({
    x: PX + lampColumn(circuit) * CW,
    y: outNode ? nodePos(outNode).y : inputPos(Math.max(0, circuit.inputs.indexOf(circuit.output))).y,
  });
  /** Pevná runa kamene, nebo ta, kterou do něj hráč vložil. */
  const runeOf = (g: GateNode): Rune | null => g.rune ?? runes[g.id] ?? null;

  /** Kde světlo z daného zdroje vychází (pravý okraj krystalu nebo kamene). */
  function outAnchor(src: string): { x: number; y: number } {
    const i = circuit.inputs.indexOf(src);
    if (i >= 0) {
      const p = inputPos(i);
      return { x: p.x + 24, y: p.y };
    }
    const p = nodePos(circuit.nodes.find((g) => g.id === src)!);
    return { x: p.x + 34, y: p.y };
  }

  /** Pořadí, ve kterém světlo obvodem postupuje (lightFlow.ts). */
  const flow = $derived(circuitFlow(circuit, wires));
  /** Kdy světlo ze zdroje vychází (ms po doteku): kámen svítí, až k němu dojde poslední vstup. */
  const startsAt = (src: string) => (settings.reducedMotion ? 0 : flow.layer(src) * flow.pace);

  /**
   * Světlovody do každého vstupu každé runy a z výstupu do lampy (křivky S mezi body).
   * on = teče světlo, dead = zatím nic nedoteklo (čárkovaně, třeba za prázdným kamenem), at = kdy světlo vyrazí.
   */
  const paths = $derived.by(() => {
    const out: { key: string; d: string; on: boolean; dead: boolean; at: number }[] = [];
    const path = (a: { x: number; y: number }, b: { x: number; y: number }) => {
      const m = (a.x + b.x) / 2;
      return `M${a.x} ${a.y}C${m} ${a.y} ${m} ${b.y} ${b.x} ${b.y}`;
    };
    for (const g of circuit.nodes) {
      const p = nodePos(g);
      const k = arity(g);
      // U točitých kamenů vede vodič jen tam, kam je kámen natočený, a končí u kamene.
      const endX = g.free ? p.x - 62 : p.x - 34;
      sourcesOf(g, wires)
        .slice(0, k)
        .forEach((src, j) => {
          if (src === null) return;
          const v = values ? values[src] : null;
          out.push({ key: socketKey(g.id, j), d: path(outAnchor(src), { x: endX, y: p.y + pinY(g, j) }), on: v === 1, dead: !staticInputs && v === null, at: startsAt(src) });
        });
    }
    const v = values ? values[circuit.output] : null;
    out.push({ key: 'lamp', d: path(outAnchor(circuit.output), { x: lampPos.x - 26, y: lampPos.y }), on: !lampVeiled && v === 1, dead: !staticInputs && !lampVeiled && v === null, at: startsAt(circuit.output) });
    return out;
  });

  const pct = (x: number, total: number) => `${(x / total) * 100}%`;
  /** Na úzké obrazovce se deska zmenší; kameny a krystaly se zmenší s ní, ať se nepřekrývají. */
  let boxW = $state(0);
  /** Měřítko prvků: skutečná šířka desky proti přirozené W (do CSS jako --k). */
  const k = $derived(boxW ? Math.min(1, boxW / W) : 1);

  /** Neviditelné plochy točitých kamenů: pro prst 44 px, pro myš aspoň 24 px, bez překrytí sousedů. */
  const areas = $derived(hitAreas(seatSpots(circuit), touchAreas(circuit), finger.on ? FINGER_PX : MOUSE_PX, k));
  $effect(() => {
    cramped = finger.on && tooSmall(areas, k);
  });

  /** Svítí krystal vstupu i? První vstup je nejvyšší bit řádku. */
  const inputOn = (i: number) => ((inputs >> (n - 1 - i)) & 1) === 1;
  const lampOn = $derived(!lampVeiled && values?.[circuit.output] === 1);
  /** Zahalený výsledek: poslední runa nesvítí, jinak by prozradila lampu. */
  const hiddenLit = (id: string) => lampVeiled && id === circuit.output;

  /** Prázdné kameny k osazení: čtečka je čísluje, když je jich víc (v pořadí obvodu). */
  const slotIds = $derived(circuit.nodes.filter((g) => !g.rune).map((g) => g.id));

  /** Popisek kamene pro čtečku: pevná runa jménem, prázdný kámen s pořadím a tím, jak ho změnit. */
  function nodeLabel(g: GateNode): string {
    const r = runeOf(g);
    if (veiled) return tr('Runa pod závojem');
    if (!g.rune) {
      const no = slotIds.length > 1 ? tr` ${slotIds.indexOf(g.id) + 1} z ${slotIds.length}` : '';
      const step = stepMark(!!highlight && 'node' in highlight && highlight.node === g.id);
      return r ? tr`Kámen${no} s runou ${RUNE_NAME[r]}${step}. Dotykem vyber jinou, šipka vlevo vrátí předchozí.` : tr`Prázdný kámen${no}${step}. Dotykem vlož runu.`;
    }
    return tr`Runa ${RUNE_NAME[r!]}`;
  }

  /** Popisek točitého kamene pro čtečku: ke kterému vstupu které runy patří a odkud bere světlo. */
  function socketLabel(g: GateNode, j: number, src: string | undefined): string {
    const step = stepMark(!!highlight && 'socket' in highlight && highlight.socket === socketKey(g.id, j));
    return tr`Točitý kámen ${j + 1}. vstupu runy ${nodeNo(g.id)}: ${src ? tr`bere světlo ${sourceWords(circuit, src)}` : tr('zatím nenatočený')}${step}. Dotykem pootočíš.`;
  }

  /** Zvýrazněný prvek řekne čtečce, že na něj ukazuje ukázka kroku (zvýraznění je jen pro oko). */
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

<!-- Šířka: celé místo, nejvýš přirozená W, nejmíň W × K_MIN (pak rodič roluje do strany).
     Výšku dopočítá aspect-ratio, prvky uvnitř stojí v procentech a zmenšují se přes --k. -->
<div class="circuit stone" class:celebrate class:narrow={k < 0.9} style:width="max(min(100%, {W}px), {Math.round(W * K_MIN)}px)" style:aspect-ratio="{W} / {H}" style:--k={k} bind:clientWidth={boxW}>
  <!-- Světlovody v jednom SVG přes celou desku: tmavá drážka a nad ní tok světla. -->
  <svg class="wires" viewBox="0 0 {W} {H}" aria-hidden="true">
    {#each paths as w (w.key)}
      <path class="groove" d={w.d} />
      <path class="dark" class:dead={w.dead} d={w.d} />
      {#if w.on}<LightWire d={w.d} at={w.at} pace={flow.pace} />{/if}
    {/each}
  </svg>

  <!-- Krystaly vstupů; u obvodu bez krystalů (starý obvod Lumenitů) jen jména vstupů. -->
  {#each circuit.inputs as name, i (name)}
    {@const p = inputPos(i)}
    <div class="slot-pos" style:left={pct(p.x, W)} style:top={pct(p.y, H)}>
      {#if staticInputs}
        <span class="input-name static carved">{name}</span>
      {:else}
        <button
          type="button"
          class="input"
          class:on={inputOn(i)}
          class:hl={highlight && 'input' in highlight && highlight.input === i}
          disabled={!canToggle}
          aria-pressed={inputOn(i)}
          aria-label={tr`Vstup ${name}: ${inputOn(i) ? tr('světlo') : tr('stín')}${stepMark(!!highlight && 'input' in highlight && highlight.input === i)}`}
          onclick={() => onInput?.(i)}
        >
          <span class="input-name carved">{name}</span>
          <svg class="gem" viewBox="0 0 20 32" aria-hidden="true">
            <polygon points="10,1.5 18.5,9 18.5,23 10,30.5 1.5,23 1.5,9" />
          </svg>
          {#if modern}<span class="bit">{inputOn(i) ? 1 : 0}</span>{/if}
        </button>
      {/if}
    </div>
  {/each}

  {#each circuit.nodes as g (g.id)}
    {#if g.free}
      <!-- Točité kameny: každý vstup runy ukazuje, odkud bere světlo. -->
      {#each Array.from({ length: arity(g) }, (_, j) => j) as j (j)}
        {@const key = socketKey(g.id, j)}
        {@const src = wires[key]}
        {@const at = seatPos(g, j)}
        <div class="slot-pos seat" style:left={pct(at.x, W)} style:top={pct(at.y, H)}>
          <button
            type="button"
            class="socket"
            data-seat={key}
            class:set={!!src}
            class:picked={picked === key}
            class:hl={highlight && 'socket' in highlight && highlight.socket === key}
            disabled={!canPlace}
            aria-label={socketLabel(g, j, src)}
            onclick={() => onSocket?.(key)}
          >{src ? sourceName(src) : '·'}<span class="hit" style={areaStyle(areas[key])} aria-hidden="true"></span></button>
        </div>
      {/each}
    {/if}
  {/each}

  <!-- Kameny s runami: pevná runa je zakázané tlačítko, prázdný kámen hráč osazuje dotykem nebo
       šipkami. Pod závojem (Deska zákona, poznávání runy) jen otazník a žádné jméno. -->
  {#each circuit.nodes as g (g.id)}
    {@const p = nodePos(g)}
    {@const r = runeOf(g)}
    <div class="slot-pos" style:left={pct(p.x, W)} style:top={pct(p.y, H)}>
      <button
        type="button"
        class="stone-rune"
        class:slot={!g.rune}
        class:empty={!r}
        class:lit={!veiled && !hiddenLit(g.id) && values?.[g.id] === 1}
        class:veiled
        style:--at="{startsAt(g.id)}ms"
        class:hl={highlight && 'node' in highlight && highlight.node === g.id}
        disabled={!!g.rune || !canPlace || veiled}
        aria-label={nodeLabel(g)}
        onclick={(e) => onSlot?.(g.id, e.shiftKey)}
        onkeydown={(e) => slotKey(e, g.id)}
      >
        {#if veiled}
          <span class="veil" aria-hidden="true">?</span>
        {:else}
          <RuneIcon rune={r} />
        {/if}
        {#if numbered}<span class="no" aria-hidden="true">{nodeNo(g.id)}</span>{/if}
      </button>
      {#if r && !veiled}
        <span class="rune-name">{RUNE_NAME[r]}{#if translated(r) && (circuit.nodes.length === 1 || RUNE_NAME[r].length + RUNE_MODERN[r].length < 15)}{' '}<span class="modern">· {RUNE_MODERN[r]}</span>{/if}</span>
      {/if}
    </div>
  {/each}

  <!-- Lampa: u obvodu bez krystalů jen „Lampa“, pod závojem otazník (výsledek se nesmí prozradit). -->
  <div class="slot-pos" style:left={pct(lampPos.x, W)} style:top={pct(lampPos.y, H)}>
    <span class="lamp" class:on={lampOn} class:veiled={lampVeiled} style:--at="{startsAt(circuit.output) + flow.pace}ms" role="img" aria-label={staticInputs ? tr('Lampa') : lampVeiled ? tr('Lampa pod závojem') : tr`Lampa ${lampOn ? tr('svítí') : tr('mlčí')}`}
      >{#if lampVeiled}<span class="veil" aria-hidden="true">?</span>{/if}</span
    >
  </div>
</div>

<style>
  .circuit {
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
  /* Střed prvku leží v bodě mřížky (left a top v %) a prvek se zmenšuje s deskou přes --k. */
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
    width: 50px;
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
  .input-name {
    position: absolute;
    top: -22px;
    font-family: var(--font-display);
    font-size: var(--fs-md);
    font-weight: 700;
    color: var(--label);
  }
  .input-name.static {
    position: static;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.35);
    color: var(--text);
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
  .bit {
    position: absolute;
    bottom: -20px;
    font-family: var(--font-mono);
    font-size: max(14px, calc(11.5px / var(--k, 1)));
    color: var(--label);
  }
  /* Kámen s runou */
  .stone-rune {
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
  .stone-rune.veiled {
    background: repeating-linear-gradient(135deg, #3b2a3e 0 6px, #2f2132 6px 12px);
  }
  .veil {
    font-family: var(--font-display);
    font-size: var(--fs-2xl);
    font-weight: 700;
    color: var(--text-muted);
  }
  /* Kotva pro číslo kamene (.no) v rohu. */
  .stone-rune {
    position: relative;
  }
  .no {
    position: absolute;
    top: 3px;
    left: 6px;
    font-family: var(--font-mono);
    font-size: max(11px, calc(10.5px / var(--k, 1)));
    font-weight: 700;
    color: var(--label);
    text-shadow: 0 0 3px rgba(0, 0, 0, 0.85);
  }
  /* Točitý kámen: malé kolečko, dotykem se pootočí k dalšímu zdroji světla. 30 px, aby byl vedle runy
     vidět (Prapečeť). Plochu pro prst a myš zvětšuje .hit (hitAreas.ts), leží nad pevnou runou. */
  .seat {
    z-index: 1;
  }
  .socket {
    position: relative;
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    padding: 0;
    border: 2px dashed rgba(255, 217, 138, 0.5);
    border-radius: 50%;
    background: radial-gradient(circle at 50% 40%, #2a221a, var(--pit));
    font-family: var(--font-mono);
    font-size: 13px;
    font-weight: 700;
    color: var(--text-muted);
    cursor: pointer;
  }
  .socket.set {
    border-style: solid;
    border-color: #8a6a2a;
    color: var(--lumen);
  }
  .socket:disabled {
    cursor: default;
  }
  .hit {
    position: absolute;
  }
  /* Kámen, kterému patří nabídka zdrojů pod deskou (SeatPick.svelte). */
  .socket.picked {
    box-shadow: 0 0 0 2px var(--stone-900), 0 0 0 5px var(--lumen);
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
  .rune-name {
    position: absolute;
    top: calc(100% + 4px);
    white-space: nowrap;
    font-family: var(--font-display);
    font-size: max(13px, calc(11px / var(--k, 1)));
    font-weight: 700;
    letter-spacing: 0.04em;
    color: var(--label);
  }
  .modern {
    font-family: var(--font-mono);
    color: var(--lumen-glow);
  }
  /* Zmenšená deska: pod kamenem jen jméno runy, moderní značka (· XOR) by se slila se sousedy. */
  .narrow .modern {
    display: none;
  }
  /* Lampa: kamenná lucerna, která se rozzáří */
  .lamp {
    display: block;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    border: 3px solid var(--brass-edge);
    background: var(--lamp-off);
    box-shadow: inset 0 3px 8px rgba(0, 0, 0, 0.8);
  }
  /* Zahalená lampa: výsledek se ukáže až po potvrzení desky. */
  .lamp.veiled {
    display: grid;
    place-items: center;
    background: repeating-linear-gradient(135deg, #2a221a 0 6px, #1d1813 6px 12px);
  }
  .lamp .veil {
    font-family: var(--font-display);
    font-size: var(--fs-lg);
    font-weight: 700;
    color: var(--text-muted);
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
