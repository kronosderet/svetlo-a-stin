<!--
  Bublina Echa, průvodce komnatou: světelný automat vlevo a replika, která se postupně vypisuje.
  Bublina je pro oko a myš: klik dopíše repliku, nebo přejde na další. Čtečka obrazovky čte
  celý text ze skrytého řádku (nové repliky jí ohlásí komnata), klávesnice má tlačítko dál.
  Nápověda (tón hint) má zelenou barvu místo zlaté. Echo jde skrýt a zase zobrazit.
  Kde je místa málo, mluví Echo úsporně: na trámu (počítač s nízkým oknem, telefon na šířku) nebo
  v proužku nad ním (telefon na výšku). Tam má replika dva řádky; delší se dotykem rozbalí nahoru a po
  dalším tahu nebo po přečtení zase sbalí. Když rozbalená nic z ovládání nezakryje, rozbalí se sama.
  Props: echo (fronta replik a stav bubliny, game/echo.svelte.ts), place (kde Echo mluví), quiet (kvíz:
  sama se nerozbalí), folds (roste s každým tahem hráče: rozbalená replika se sbalí), covers (zakryl by
  obdélník něco z ovládání úlohy?).
  Použití: Level.svelte.
-->
<script lang="ts" module>
  /** bubble = volná bublina nad trámem, strip = proužek nad trámem, beam = přímo na trámu. */
  export type EchoPlace = 'bubble' | 'strip' | 'beam';
  /** Obdélník na obrazovce v px. */
  export interface Box {
    top: number;
    bottom: number;
    left: number;
    right: number;
  }
</script>

<script lang="ts">
  import { tick } from 'svelte';
  import EchoText from './EchoText.svelte';
  import type { Echo } from '../game/echo.svelte.ts';
  import { plainLength, plainText } from '../game/words/text';
  import { progress } from '../game/progress/progress.svelte.ts';
  import { settings } from '../game/settings.svelte.ts';
  import { tr } from '../i18n';

  interface Props {
    echo: Echo;
    place?: EchoPlace;
    quiet?: boolean;
    folds?: number;
    covers?: (box: Box) => boolean;
  }

  let { echo, place = 'bubble', quiet = false, folds = 0, covers = () => false }: Props = $props();

  /** Kolik znaků repliky (bez značek slov) už je vypsaných. */
  let visible = $state(0);
  const line = $derived(echo.current);
  const total = $derived(line ? plainLength(line) : 0);
  const typing = $derived(visible < total);
  const who = $derived(echo.tone === 'hint' ? tr('Nápověda') : 'Echo');
  /** Celá replika pro čtečku (ne postupně vypisovaná), přeložená slova čitelná. */
  const spoken = $derived(line ? plainText(line, (key) => progress.kodex.includes(key)) : '');
  let bubbleEl: HTMLElement | undefined = $state();
  let speechEl: HTMLElement | undefined = $state();
  let moreBtn: HTMLButtonElement | undefined = $state();

  /** Úsporná podoba: dva řádky na trámu nebo v proužku. */
  const compact = $derived(place !== 'bubble');
  const LINES = 2;
  /** Replika se do dvou řádků nevejde. */
  let long = $state(false);
  /** Rozbalená replika nic z ovládání nezakryje, takže se ukáže celá rovnou. */
  let roomy = $state(false);
  /** Hráč si repliku rozbalil. */
  let opened = $state(false);
  const full = $derived(!compact || !long || opened || (roomy && !quiet));
  /** Tlačítko vpravo: rozbalit, další replika, sbalit, nebo žádné. */
  const button: 'open' | 'next' | 'fold' | null = $derived(!full ? 'open' : echo.hasMore ? 'next' : compact && opened && long ? 'fold' : null);

  // Tlačítko zmizelo (poslední replika): fokus z něj přejde na bublinu, ať Tab nezačíná od začátku stránky.
  $effect.pre(() => {
    if (!button && moreBtn && document.activeElement === moreBtn) tick().then(() => bubbleEl?.focus({ preventScroll: true }));
  });

  // Postupné vypisování repliky; při omezených animacích hned celá.
  // echo.serial: každá nová replika se vypisuje od začátku, i když má stejný text jako předchozí.
  $effect(() => {
    void echo.serial;
    const t = total;
    if (settings.reducedMotion) {
      visible = t;
      return;
    }
    visible = 0;
    const id = setInterval(() => {
      visible += 1;
      if (visible >= t) clearInterval(id);
    }, 22);
    return () => clearInterval(id);
  });

  /** Změří, jestli se replika vejde do dvou řádků a jestli by celá něco zakryla. */
  function measure() {
    if (!compact || !speechEl || !bubbleEl) {
      long = roomy = false;
      return;
    }
    const row = parseFloat(getComputedStyle(speechEl).lineHeight);
    // Glyfy nečitelných slov řádek o pár pixelů zvednou, další řádek pozná až větší přesah.
    long = speechEl.scrollHeight > row * (LINES + 0.6);
    if (!long) return void (roomy = false);
    // Sbalená bublina roste nahoru: dolní hrana zůstane, horní se posune o řádky navíc.
    const r = bubbleEl.getBoundingClientRect();
    const height = r.height - speechEl.clientHeight + speechEl.scrollHeight;
    roomy = !covers({ top: r.bottom - height, bottom: r.bottom, left: r.left, right: r.right });
  }

  // Nová replika začíná sbalená (další věta téhož tématu zůstane rozbalená, hráč právě čte) a změří se.
  let topic = -1;
  $effect(() => {
    void echo.serial;
    void quiet;
    void compact;
    if (echo.topic !== topic) opened = false;
    topic = echo.topic;
    roomy = false;
    tick().then(measure);
  });
  // Tah hráče rozbalenou repliku sbalí. Replika, kterou tah vyvolá, se změří až po něm.
  $effect(() => {
    if (!folds) return;
    opened = false;
    roomy = false;
  });
  // Šířka se mění otočením telefonu, posun stránky pod Echo přivede jiné ovládání.
  $effect(() => {
    if (!compact) return;
    let frame = 0;
    const again = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    addEventListener('resize', again);
    addEventListener('scroll', again, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('resize', again);
      removeEventListener('scroll', again);
    };
  });
  // Rozbalená replika se po přečtení sbalí sama. Času je dvakrát tolik, kolik Echo dává na čtení běžně.
  $effect(() => {
    if (!opened || typing) return;
    const id = setTimeout(() => (opened = false), Math.max(8000, total * 150));
    return () => clearTimeout(id);
  });

  /** Klik na bublinu: rozepsanou repliku dopíše, zkrácenou rozbalí, dopsanou posune na další. */
  function advance() {
    if (typing) visible = total;
    else press();
  }

  /** Tlačítko vpravo (čtečka i klávesnice mají celý text hned, vypisování neřeší). */
  function press(e?: MouseEvent) {
    e?.stopPropagation();
    if (!full) opened = true;
    else if (echo.hasMore) echo.next();
    else opened = false;
  }
</script>

{#if echo.open && line}
  <div class="echo" class:speaking={typing} class:strip={place === 'strip'} class:beam={place === 'beam'} class:hint={echo.tone === 'hint'}>
    {#if !compact}<span class="orb" aria-hidden="true"></span>{/if}
    <!-- Klávesnice a čtečka mají tlačítko dál; klik kamkoli do bubliny je jen pohodlí pro myš a prst. -->
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div class="bubble stone" bind:this={bubbleEl} tabindex="-1" onclick={advance}>
      {#if compact}<span class="orb" aria-hidden="true"></span>{/if}
      <div class="speech" class:clamp={!full} bind:this={speechEl} aria-hidden="true">
        <span class="who">{who}</span>
        <span class="text"><EchoText text={line} {visible} /></span>
      </div>
      <span class="visually-hidden">{who}: {spoken}</span>
      {#if button}
        <button
          type="button"
          class="more"
          class:typing
          bind:this={moreBtn}
          onclick={press}
          aria-label={button === 'next' ? tr('Další replika') : button === 'open' ? tr('Rozbalit repliku') : tr('Sbalit repliku')}
          aria-expanded={button === 'next' ? undefined : button === 'fold'}
        >
          {#if button === 'next'}{tr('dál')}{/if}
          <svg class="more-tri {button}" viewBox="0 0 8 10" aria-hidden="true"><path d="M1 1L7 5L1 9Z" /></svg>
        </button>
      {/if}
    </div>
    {#if !compact}
      <button type="button" class="icon-btn hide" onclick={() => (echo.open = false)} aria-label={tr('Skrýt Echo')}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    {/if}
  </div>
{:else if line}
  <!-- Skryté Echo: zůstane jen světelný automat, klepnutím se bublina vrátí. -->
  <button type="button" class="reopen" class:compact onclick={() => (echo.open = true)} aria-label={tr('Zobrazit Echo')}>
    <span class="orb" aria-hidden="true"></span>
  </button>
{/if}

<style>
  .echo {
    display: flex;
    align-items: flex-end;
    gap: 14px;
    width: 100%;
    max-width: 780px;
  }
  /* Světelný automat v bronzovém pouzdře */
  .orb {
    position: relative;
    flex: none;
    width: 46px;
    height: 46px;
    margin-bottom: 4px;
    border-radius: 50%;
    border: 3px solid var(--brass-edge);
    background:
      radial-gradient(circle at 42% 38%, #fff6dc 0%, var(--lumen) 30%, rgba(242, 170, 70, 0.15) 62%, transparent 64%),
      radial-gradient(circle, #2a1d0c 60%, #120c05 100%);
    box-shadow:
      0 0 0 2px var(--brass),
      0 0 0 4px #3d2c0c,
      0 0 22px rgba(242, 170, 70, 0.45);
  }
  /* V klidu nehybný prstenec. Když Echo mluví, rozbíhají se ze světla dva prstence ozvěny: hlas bez těla. */
  .orb::before,
  .orb::after {
    --reach: 1.5;
    content: '';
    position: absolute;
    inset: -9px;
    border-radius: 50%;
    border: 1.5px solid rgba(255, 217, 138, 0.4);
    pointer-events: none;
  }
  .orb::before {
    opacity: 0;
  }
  .speaking .orb::before,
  .speaking .orb::after {
    border: 2px solid var(--lumen);
    animation: echo-ring 1.4s ease-out infinite backwards;
  }
  .speaking .orb::after {
    animation-delay: 0.7s;
  }
  .hint .orb::after {
    border-color: rgba(127, 207, 180, 0.45);
  }
  .speaking.hint .orb::before,
  .speaking.hint .orb::after {
    border-color: var(--ok);
  }
  @keyframes echo-ring {
    from {
      transform: scale(0.65);
      opacity: 0.9;
    }
    to {
      transform: scale(var(--reach));
      opacity: 0;
    }
  }
  .hint .orb {
    background:
      radial-gradient(circle at 42% 38%, #e6fffb 0%, var(--ok) 30%, rgba(127, 207, 180, 0.15) 62%, transparent 64%),
      radial-gradient(circle, #10201b 60%, #06100c 100%);
    box-shadow:
      0 0 0 2px var(--brass),
      0 0 0 4px #3d2c0c,
      0 0 22px rgba(127, 207, 180, 0.4);
  }
  .bubble {
    flex: 1;
    min-width: 0;
    display: block;
    padding: 11px 16px 12px;
    border-left: 3px solid var(--brass);
    border-radius: 4px 8px 8px 4px;
    text-align: left;
    cursor: pointer;
  }
  .bubble:hover {
    filter: brightness(1.08);
  }
  /* V bublině text plyne spolu s tlačítkem dál (to si sedne na konec posledního řádku). */
  .bubble > .speech {
    display: contents;
  }
  .hint .bubble {
    border-left-color: var(--ok);
  }
  .who {
    display: block;
    margin-bottom: 2px;
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--lumen);
  }
  .hint .who {
    color: var(--ok);
  }
  .text {
    font-size: var(--fs-base);
    color: var(--text);
  }
  .more {
    float: right;
    margin: 0 -6px -4px 12px;
    padding: 2px 6px;
    border: 0;
    border-radius: 4px;
    background: none;
    font-size: var(--fs-sm);
    color: var(--lumen);
    cursor: pointer;
  }
  /* Během vypisování je dál jen naznačené (klik do bubliny repliku nejdřív dopíše). */
  .more.typing {
    opacity: 0.45;
  }
  .more-tri {
    width: 0.55em;
    height: 0.7em;
    vertical-align: 0;
    fill: currentColor;
  }
  .more-tri.open {
    transform: rotate(-90deg);
  }
  .more-tri.fold {
    transform: rotate(90deg);
  }
  .hide {
    width: 36px;
    height: 36px;
    margin-bottom: 4px;
  }
  .reopen {
    padding: 6px;
    border: 0;
    border-radius: 50%;
    background: none;
    cursor: pointer;
  }

  /* ---------- Úsporně: na trámu a v proužku ----------
     Místo je vždy na dva řádky, ať obsah nad Echem neskáče. Delší replika vyroste nahoru přes obsah. */
  .strip,
  .beam {
    --row: 1.25;
    position: relative;
    height: var(--echo-h, 48px);
  }
  .strip .bubble,
  .beam .bubble {
    position: absolute;
    inset: auto 0 0;
    display: flex;
    align-items: flex-start;
    gap: 8px;
    min-height: 100%;
    max-height: 60dvh;
    padding: 3px 8px 3px 9px;
    overflow: hidden auto;
    line-height: var(--row);
    box-shadow:
      inset 0 1px 0 rgba(255, 236, 200, 0.12),
      0 4px 14px rgba(0, 0, 0, 0.45);
  }
  .strip .bubble:hover,
  .beam .bubble:hover {
    filter: none;
  }
  .strip .orb,
  .beam .orb {
    align-self: flex-start;
    width: 28px;
    height: 28px;
    margin: 6px 0 0 2px;
    border-width: 2px;
  }
  /* V proužku má ozvěna místo jen na výšku dvou řádků: dál by ji uřízl okraj. */
  .strip .orb::before,
  .strip .orb::after,
  .beam .orb::before,
  .beam .orb::after {
    --reach: 1.15;
    inset: -5px;
  }
  .strip .speech,
  .beam .speech {
    display: block;
    flex: 1;
    align-self: center;
    min-width: 0;
    font-size: var(--echo-fs, var(--fs-sm));
    line-height: var(--row);
  }
  .strip .speech.clamp,
  .beam .speech.clamp {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
  }
  .strip .who,
  .beam .who {
    display: inline;
    margin: 0 0.35em 0 0;
    font-size: 0.78em;
    letter-spacing: 0.08em;
  }
  .strip .text,
  .beam .text {
    font-size: inherit;
  }
  /* Celé tlačítko pod prst, i když je v něm jen šipka. Šířka je vždy stejná: záměnou „dál“ za šipku by se
     text přelomil jinak a replika by se podle toho hned zase zkrátila nebo rozbalila. */
  .strip .more,
  .beam .more {
    flex: none;
    align-self: flex-end;
    float: none;
    width: 56px;
    min-height: 44px;
    margin: -3px -8px -3px 0;
    padding: 0 4px;
  }
  .reopen.compact {
    display: grid;
    place-items: center;
    min-width: 48px;
    min-height: 44px;
    padding: 0;
  }
  .reopen.compact .orb {
    width: 28px;
    height: 28px;
    margin: 0;
  }
</style>
