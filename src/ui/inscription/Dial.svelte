<!--
  Kamenné kotouče s vykládanými číslicemi, jako zámek s heslem: každý válec nese jednu číslici
  (řád), s radix 16 jeden glyf (čtveřici krystalů); se span je to jediný válec s celým počtem min–max.
  Válec se otáčí šipkami nad a pod ním nebo klávesami nahoru a dolů, za krajem dokola.
  Hodnotu nedrží: otočení jen ohlásí přes onNudge a nové value přijde zpátky v props.
  Props: value, wheels (počet válců), radix, span, disabled, onNudge(wheel, delta).
  Použití: inscription/Inscription.svelte (čtení, volná hra), tide/Tide.svelte (tip počtu jedniček).
-->
<script lang="ts">
  import { fly } from 'svelte/transition';
  import Glyph from '../Glyph.svelte';
  import Icon from '../Icon.svelte';
  import { toHex } from '../../core/bits';
  import { settings } from '../../game/settings.svelte.ts';
  import { glyphWords } from '../../game/words/text';
  import { tr } from '../../i18n';

  interface Props {
    /** Nastavené číslo (u span počet), rozkládá se na válce podle radix. */
    value: number;
    /** Počet válců, nejlevější nese nejvyšší řád. Se span se nepoužije. */
    wheels: number;
    disabled?: boolean;
    /** 10 = číslice, 16 = glyfy (každý kotouč nese jednu čtveřici krystalů). */
    radix?: 10 | 16;
    /**
     * Jediný válec s celým počtem min–max místo číslic po řádech (tip v Přílivu, II-13).
     * name jmenuje válec pro čtečku („počet jedniček“).
     */
    span?: { min: number; max: number; name: string } | null;
    /** Otočení válce wheel (index zleva) o delta (+1 nahoru, −1 dolů); nové value spočítá rodič. */
    onNudge: (wheel: number, delta: number) => void;
  }

  let { value, wheels, disabled = false, radix = 10, span = null, onNudge }: Props = $props();

  /** Jména válců pro čtečku, od nejnižšího řádu (proto se indexuje zprava). */
  const PLACES = [tr('jednotky'), tr('desítky'), tr('stovky')];
  const QUARTETS = [tr('pravá čtveřice'), tr('levá čtveřice')];

  /** Násobitel délky animací: 0 při zklidněném pohybu. */
  const m = $derived(settings.reducedMotion ? 0 : 1);
  /** Indexy válců zleva; se span jen jeden. */
  const order = $derived(Array.from({ length: span ? 1 : wheels }, (_, w) => w));
  /** Směr posledního otočení každého kotouče (+1 nahoru, −1 dolů) pro animaci. */
  let dirs: number[] = $state([]);

  /** Číslice na válci w (zleva); se span celé value. */
  function digitAt(w: number): number {
    return span ? value : Math.floor(value / radix ** (wheels - 1 - w)) % radix;
  }

  /** Soused na válci (o d vedle), za krajem dokola: číslice 0–9 (0–F), nebo počet min–max. */
  function beside(n: number, d: number): number {
    const low = span ? span.min : 0;
    const size = span ? span.max - span.min + 1 : radix;
    return low + ((((n - low + d) % size) + size) % size);
  }

  /** Jméno válce pro čtečku (jednotky, levá čtveřice, počet jedniček…); za koncem seznamu číslem. */
  function place(w: number): string {
    if (span) return span.name;
    if (radix === 16) return wheels === 1 ? tr('glyf') : (QUARTETS[wheels - 1 - w] ?? tr`glyf ${w + 1}`);
    return PLACES[wheels - 1 - w] ?? tr`řád ${wheels - w}`;
  }

  /** Znak na válci: číslice, nebo šestnáctková číslice glyfu (i u sousedů nad a pod okénkem). */
  const face = (d: number): string => (radix === 16 ? toHex(d) : String(d));
  /** Čtečka: u glyfu i svítící strany, které vidící hráč na kotouči vidí („A: svítí horní a dolní strana“). */
  const spoken = (d: number): string => (radix === 16 ? `${toHex(d)}: ${glyphWords([d])}` : String(d));

  function nudge(w: number, delta: number) {
    if (disabled) return;
    dirs[w] = delta;
    onNudge(w, delta);
  }

  /** Šipky na zaměřeném válci (role spinbutton); ostatní klávesy (číslice, Enter) řeší komnata. */
  function onKey(e: KeyboardEvent, w: number) {
    if (e.key === 'ArrowUp') nudge(w, 1);
    else if (e.key === 'ArrowDown') nudge(w, -1);
    else return;
    e.preventDefault();
  }
</script>

<div
  class="dial stone"
  class:glyphs={radix === 16 && !span}
  class:span={!!span}
  role="group"
  aria-label={span ? tr`Kotouč, ${span.name}: ${value}` : tr`Kotouče, nastaveno ${radix === 16 ? toHex(value, wheels) : value}`}
>
  {#each order as w (w)}
    {@const d = digitAt(w)}
    {@const dir = dirs[w] ?? 1}
    <div class="wheel">
      <button type="button" class="nudge" {disabled} aria-label={tr`${place(w)} o jedna víc`} onclick={() => nudge(w, 1)}>
        <Icon name="up" size={22} />
      </button>
      <div
        class="drum stone-inset"
        role="spinbutton"
        tabindex={disabled ? -1 : 0}
        aria-label={tr`Kotouč: ${place(w)}`}
        aria-valuenow={d}
        aria-valuetext={span ? String(d) : spoken(d)}
        aria-valuemin={span ? span.min : 0}
        aria-valuemax={span ? span.max : radix - 1}
        onkeydown={(e) => onKey(e, w)}
      >
        <span class="ghost above" aria-hidden="true">{face(beside(d, -1))}</span>
        <!-- Při změně stará číslice odjede a nová přijede ve směru posledního otočení (dirs). -->
        {#key d}
          <span
            class="digit inlaid"
            in:fly={{ y: 30 * dir, duration: 260 * m }}
            out:fly={{ y: -30 * dir, duration: 260 * m }}
          >
            {#if radix === 16 && !span}
              <span class="glyph-face"><Glyph value={d} size={42} /><span class="hexch">{face(d)}</span></span>
            {:else}{d}{/if}
          </span>
        {/key}
        <span class="ghost below" aria-hidden="true">{face(beside(d, 1))}</span>
      </div>
      <button type="button" class="nudge" {disabled} aria-label={tr`${place(w)} o jedna méně`} onclick={() => nudge(w, -1)}>
        <Icon name="down" size={22} />
      </button>
    </div>
  {/each}
</div>

<style>
  .dial {
    display: flex;
    gap: 12px;
    padding: 10px 16px;
    border-radius: 14px;
  }
  .wheel {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .nudge {
    display: grid;
    place-items: center;
    width: 60px;
    height: 34px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--text-muted);
    cursor: pointer;
    transition:
      color var(--t-fast),
      background var(--t-fast);
  }
  .nudge:hover:not(:disabled) {
    color: var(--lumen);
    background: rgba(255, 236, 200, 0.06);
  }
  .nudge:active:not(:disabled) {
    transform: translateY(1px);
  }
  .nudge:disabled {
    opacity: 0.4;
    cursor: default;
  }
  /* Válec: v okénku jedna číslice, nad a pod ní sousedé ve stínu. */
  .drum {
    position: relative;
    display: grid;
    place-items: center;
    width: 60px;
    height: 104px;
    overflow: hidden;
    border-radius: 8px;
    background-image:
      linear-gradient(180deg, rgba(0, 0, 0, 0.7), transparent 32%, transparent 68%, rgba(0, 0, 0, 0.7)),
      var(--tex-grain);
  }
  .drum:focus-visible {
    outline: 2px solid var(--lumen);
    outline-offset: 3px;
  }
  /* Odjíždějící a přijíždějící číslice sdílí jednu buňku; přesah ořízne válec (overflow: hidden). */
  .digit {
    grid-area: 1 / 1;
    font-family: var(--font-display);
    font-size: var(--fs-3xl);
    font-weight: 700;
    line-height: 1;
  }
  .glyph-face {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }
  .hexch {
    font-family: var(--font-mono);
    font-size: var(--fs-base);
    font-weight: 700;
  }
  .glyphs .drum {
    width: 76px;
    height: 124px;
  }
  .glyphs .nudge {
    width: 76px;
  }
  /* Válec s celým počtem: dvojciferné číslo se vejde vedle sebe. */
  .span .drum,
  .span .nudge {
    width: 76px;
  }
  .ghost {
    position: absolute;
    left: 0;
    right: 0;
    text-align: center;
    font-family: var(--font-display);
    font-size: var(--fs-md);
    font-weight: 700;
    line-height: 1;
    color: var(--stone-400);
    opacity: 0.7;
    pointer-events: none;
  }
  .above {
    top: 6px;
  }
  .below {
    bottom: 6px;
  }
</style>
