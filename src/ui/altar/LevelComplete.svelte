<!--
  Vítězná deska po vyřešení komnaty: repliky Echa, tři pečetě, přeložený zákon Kodexu a cesta dál.
  Deska se ukáže sama, pak se na ni jedna po druhé otisknou získané pečetě (s ťuknutím kamene).
  Dveře do další komnaty se otevřou až po kliknutí na Další komnatu (enterThroughDoors v Level.svelte).
  Po bráně patra nabízí odbočku do Hlubších síní (DeepBranch). Po poslední komnatě hry se neukáže, místo
  ní přijde epilog (song/Epilogue.svelte). Escape vrací do otevřené komnaty. Pod tlačítky připomínka uložení.
  Leží v altar/ z historických důvodů, ale je společná pro všechny komnaty.
  Props: level, result (pečetě a počty), lines (repliky Echa), kodex, stav patra (floorDone, deepDone,
  nextFloor) a tlačítka (onNext, onMap, onReplay, onBack, onDeep).
  Použití: screens/Level.svelte.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  import Arrow from '../Arrow.svelte';
  import Glyph from '../Glyph.svelte';
  import Icon from '../Icon.svelte';
  import Rich from '../Rich.svelte';
  import Seal from '../Seal.svelte';
  import DeepBranch from './DeepBranch.svelte';
  import { autofocus, modal } from '../actions';
  import { actOf, advancedRooms, isFinale, roomNumber } from '../../content/levels';
  import { openKodex } from '../../game/nav.svelte.ts';
  import { fileLink, saveToFile } from '../../game/progress/progressLink.svelte.ts';
  import { plural } from '../../game/words/text';
  import { settings } from '../../game/settings.svelte.ts';
  import * as sound from '../../audio/sound';
  import type { KodexEntry, LevelDef } from '../../content/types';
  import type { LevelResult } from '../../game/archetypes/baseGame.svelte.ts';
  import { tr } from '../../i18n';

  interface Props {
    level: LevelDef;
    /** Výsledek celé komnaty (u smíšené součet částí): pečetě, kroky, nápovědy, chyby v kvízu. */
    result: LevelResult;
    /** Repliky Echa po vyřešení, případně s replikou navíc za pečeť přesnosti. */
    lines: string[];
    /** Zákon, který komnata přeložila do Kodexu; null, když komnata žádný nepřekládá. */
    kodex: KodexEntry | null;
    /** Je kam pokračovat (nextAfterSolved); jinak zbude jen Zpět na mapu. */
    hasNext: boolean;
    /** Otevřela se brána patra: schody vedou do patra next a otevřely se Hlubší síně. */
    floorDone: { numeral: string; next: string } | null;
    /** Po velké bráně: Hlubší síně patra jsou celé, základní cesta čeká v patře next (null = je hotová). */
    deepDone?: { numeral: string; next: { numeral: string; title: string } | null } | null;
    /** Další komnata leží v pozdějším patře: tlačítko zní Další patro. */
    nextFloor?: boolean;
    /**
     * Po bráně patra: odbočka do první nehotové Hlubší síně. Stojí ve vlastním rámu nad tlačítky,
     * místo Další komnaty patří vždy základní cestě (Další patro).
     */
    onDeep?: () => void;
    /** Hlubší síň, kam odbočka vede (glyf na dveřích). */
    deepId?: string | null;
    /** Další komnata dveřmi, do nulté komnaty dalšího patra po schodech (řeší Level.svelte). */
    onNext: () => void;
    onMap: () => void;
    /** Hrát znovu: komnata od začátku. */
    onReplay: () => void;
    /** Zpátky do otevřené komnaty: hráč v ní může dál zkoušet (volná hra). */
    onBack?: () => void;
  }

  let { level, result, lines, kodex, hasNext, floorDone, deepDone, nextFloor = false, onDeep, deepId, onNext, onMap, onReplay, onBack }: Props = $props();

  /** Odbočka do Hlubších síní. */
  const branch = $derived(onDeep ?? null);
  const act = $derived(actOf(level.id));
  /** Má patro Hlubší síně? Rozestavěné patro je ještě mít nemusí. */
  const halls = $derived(advancedRooms(act).length > 0);
  /** Glyf dveří: Hlubší síň, kam odbočka vede, jinak první z nich (komnata 8). */
  const deepGlyph = $derived(act.glyphBase + (deepId ? roomNumber(deepId) : 8));

  /** Escape zavře výsledek a vrátí hráče do otevřené komnaty. */
  function onKey(e: KeyboardEvent) {
    // Deska se ukáže sama a fokus skočí na Další komnatu: Enter podržený od potvrzení poslední
    // úlohy by ji hned stiskl a hráč by výsledek ani pečetě neviděl. Platí jen nový stisk.
    if (e.repeat && e.key === 'Enter') {
      e.preventDefault();
      return;
    }
    // Escape, kterým se zavřel Kodex otevřený z desky, desku nechá stát.
    if (e.key === 'Escape' && !e.defaultPrevented && onBack) {
      e.preventDefault();
      onBack();
    }
  }

  /** Zavřená deska ještě 200 ms mizí. Otevřená znovu dřív je totéž okno a autofocus se už nespustí. */
  let leaving = false;
  function back(e: Event) {
    if (!leaving) return;
    leaving = false;
    (e.currentTarget as HTMLElement).querySelector<HTMLElement>('.actions .btn-primary')?.focus({ preventScroll: true });
  }

  /** Násobitel délky animací: 0 při zklidněném pohybu. */
  const m = $derived(settings.reducedMotion ? 0 : 1);

  /** Kdy se otiskne pečeť brány, přesnosti a odvahy (ms od zobrazení desky, předává se Seal jako delay). */
  const STAMP_MS = [450, 750, 1050];
  /**
   * Kdy pečeť po začátku otisku dosedne: animace stamp v Seal.svelte (650 ms, cubic-bezier(0.2, 1.6, 0.4, 1))
   * má plnou velikost kolem 150 ms a nejhlubší otisk kolem 270 ms. Ťuknutí patří na dopad.
   */
  const LAND_MS = 160;
  /** Kdy po otevření desky udeří Srdce (echo.beat): pečetě už dozněly a hráč dočetl k pozvání, aby poslouchal. */
  const BEAT_MS = 4000;
  onMount(() => {
    if (!('beat' in level.echo && level.echo.beat)) return;
    const timer = setTimeout(() => sound.playBeat(), BEAT_MS);
    return () => clearTimeout(timer);
  });
  // Ťuknutí jen za získané pečetě. Se zklidněným pohybem se pečetě objeví hned naráz (app.css), bez zvuku.
  onMount(() => {
    if (settings.reducedMotion) return;
    const seals = [result.seals.solved, result.seals.skill, result.seals.pure];
    const timers = seals.flatMap((earned, k) => (earned ? [setTimeout(() => sound.playStone(), STAMP_MS[k] + LAND_MS)] : []));
    return () => timers.forEach(clearTimeout);
  });
  /**
   * Pečeť přesnosti počítá kroky stejně ve všech komnatách: dotek krystalu, páky nebo kotouče,
   * potvrzení a Zkoušku. Vkládání run a natáčení kamenů se nepočítá.
   */
  const unit = $derived(plural(result.moves, 'krok', 'kroky', 'kroků'));
  const movesText = $derived(
    tr`${result.moves} ${unit} · ideál ${result.par}${result.quizMistakes ? tr` · kvíz ${result.quizMistakes}× vedle` : ''}`,
  );
  /** Pečeť odvahy bere jen nápověda, která ukázala konkrétní krok; obecné náznaky ne. */
  const courageText = $derived(
    result.stepHints
      ? tr`ukázka kroku ${result.stepHints}×`
      : result.hintsUsed
        ? tr`jen ${plural(result.hintsUsed, 'náznak', 'náznaky', 'náznaků')}, bez ukázky`
        : tr('bez nápovědy'),
  );
</script>

<svelte:window onkeydown={onKey} />

<!-- Překryv přes celou komnatu: tmavý závoj, záře a karta jako modální dialog. -->
<div class="wrap" transition:fade={{ duration: 200 * m }} onintrostart={back} onoutrostart={() => (leaving = true)}>
  <div class="scrim" aria-hidden="true"></div>
  <div class="rays" aria-hidden="true"></div>


  <div
    class="card panel"
    role="dialog"
    aria-modal="true"
    aria-labelledby="lc-title"
    use:modal
    in:fly={{ y: 40, duration: 500 * m, delay: 100 * m }}
  >
    <p class="eyebrow carved">{level.id} · {level.title}</p>
    <h2 id="lc-title" class="inlaid">{tr('Komnata otevřena')}</h2>

    <blockquote class="quote">
      {#each lines as l, k (k)}<p>{l}</p>{/each}
      <cite>{tr('Echo')}</cite>
    </blockquote>

    <div class="seals">
      <Seal earned={result.seals.solved} title={tr('Pečeť brány')} caption={tr('komnata otevřena')} icon="diamond" delay={STAMP_MS[0]} />
      <Seal earned={result.seals.skill} title={tr('Pečeť přesnosti')} caption={movesText} icon="star" delay={STAMP_MS[1]} />
      <Seal earned={result.seals.pure} title={tr('Pečeť odvahy')} caption={courageText} icon="drop" delay={STAMP_MS[2]} />
    </div>

    {#if kodex}
      <!-- Zákon, který komnata právě přeložila: staré jméno, moderní jméno a cesta rovnou do Kodexu. -->
      <div class="kodex parchment">
        <Glyph value={kodex.glyph} size={30} />
        <p>
          <span class="small">{tr('Kodex přeložil')}</span>
          <span class="names"><strong class="ancient"><Rich text={kodex.ancientName} /></strong> <Arrow label={tr('se překládá jako')} /> <strong><Rich text={kodex.modernName} /></strong></span>
        </p>
        <button type="button" class="btn btn-ghost" onclick={() => openKodex(kodex.id)}>{tr('Otevřít Kodex')}</button>
      </div>
    {/if}

    {#if branch}
      <!-- Po bráně patra: odbočka mimo řadu tlačítek, na místě Další komnaty zůstává Další patro. -->
      <DeepBranch text={tr`Otevřely se Hlubší síně patra ${act.numeral}: nepovinné komnaty pro zvídavé.`} glyph={deepGlyph} onDeep={branch} />
    {/if}

    <div class="actions">
      {#if onBack}<button type="button" class="btn btn-ghost" onclick={onBack}>{tr('Zpět do komnaty')}</button>{/if}
      <button type="button" class="btn btn-ghost" onclick={onReplay}>{tr('Hrát znovu')}</button>
      {#if hasNext}
        <button type="button" class="btn btn-ghost" onclick={onMap}>{tr('Mapa')}</button>
        <button type="button" class="btn btn-primary" onclick={onNext} use:autofocus>
          {nextFloor ? tr('Další patro') : tr('Další komnata')}
        </button>
      {:else}
        <button type="button" class="btn btn-primary" onclick={onMap} use:autofocus>{tr('Zpět na mapu')}</button>
      {/if}
    </div>

    <!-- Připomínka: postup v prohlížeči školního počítače se po odhlášení ztratí. -->
    {#if fileLink.name}
      <p class="save-note saved"><Icon name="check" size={16} /> {tr`Postup se průběžně ukládá do souboru ${fileLink.name}.`}</p>
    {:else}
      <p class="save-note">
        {tr('Postup je zatím jen v tomto prohlížeči.')}
        <button type="button" class="link-btn" onclick={() => saveToFile()}><Icon name="save" size={16} /> {tr('Ulož si ho do souboru')}</button>
      </p>
    {/if}
    {#if fileLink.message && !fileLink.name}<p class="save-note" class:err={fileLink.error} role="status">{fileLink.message}</p>{/if}

    {#if floorDone && hasNext}
      <!-- Že se otevřely Hlubší síně, říká odbočka nad tlačítky; tady jen, když odbočka není. -->
      <p class="proto">
        {tr`Brána patra ${floorDone.numeral} je otevřená. Schody vedou dál: ${floorDone.next}.${branch || !halls
          ? ''
          : tr(' Otevřely se i Hlubší síně tohoto patra, nepovinné komnaty pro zvídavé.')}`}
      </p>
    {:else if deepDone}
      <p class="proto">
        {tr`Všechny Hlubší síně patra ${deepDone.numeral} jsou prozkoumané.${deepDone.next
          ? isFinale(deepDone.next)
            ? tr` Základní cesta vede do Finále: ${deepDone.next.title}.`
            : tr` Základní cesta pokračuje v patře ${deepDone.next.numeral}: ${deepDone.next.title}.`
          : ''}`}
      </p>
    {/if}
  </div>
</div>

<style>
  /*
   * z-index 30: nad komnatou (ta má nejvýš 20), pod Kodexem (40) a Nastavením (50), ať Otevřít Kodex
   * ukáže panel nad deskou. Vysoká karta se na nízké obrazovce posouvá svisle.
   */
  .wrap {
    position: fixed;
    inset: 0;
    z-index: 30;
    display: grid;
    place-items: center;
    padding: 16px;
    overflow: hidden auto;
  }
  .scrim {
    position: fixed;
    inset: 0;
    background: rgba(5, 3, 1, 0.66);
    backdrop-filter: blur(3px);
  }
  /* Záře za vítěznou deskou */
  .rays {
    position: fixed;
    left: 50%;
    top: 50%;
    width: 160vmax;
    height: 160vmax;
    transform: translate(-50%, -50%);
    background:
      radial-gradient(circle, rgba(255, 200, 110, 0.3), rgba(255, 160, 60, 0.08) 30%, transparent 55%),
      repeating-conic-gradient(from 0deg, rgba(255, 210, 140, 0.07) 0deg 6deg, transparent 6deg 18deg);
    mask-image: radial-gradient(circle, #000 0%, transparent 55%);
    animation: rays-in 1.2s ease-out both 0.05s;
  }

  .card {
    position: relative;
    z-index: 1;
    width: min(640px, 100%);
    padding: 24px clamp(18px, 4vw, 34px) 24px;
    text-align: center;
  }
  h2 {
    margin: 4px 0 12px;
    font-size: clamp(1.8rem, 4.6vw, 2.4rem);
  }
  .quote {
    margin: 0 auto 20px;
    max-width: 46ch;
    font-family: var(--font-serif);
    font-style: italic;
    font-size: var(--fs-lg);
    line-height: 1.4;
    color: var(--text);
  }
  .quote p {
    margin: 0 0 6px;
  }
  cite {
    display: block;
    margin-top: 6px;
    font-family: var(--font-display);
    font-style: normal;
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--lumen);
  }
  .seals {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 20px;
  }
  .kodex {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 20px;
    padding: 12px 16px;
    border-radius: 4px;
    text-align: left;
  }
  .kodex p {
    flex: 1;
    margin: 0;
    display: flex;
    flex-direction: column;
  }
  .small {
    font-size: var(--fs-sm);
    color: var(--ink-muted);
  }
  .names .ancient {
    font-family: var(--font-display);
    color: var(--ink-red);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
  }
  .save-note {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 4px 10px;
    margin: 14px 0 0;
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  .save-note.saved {
    color: var(--ok);
  }
  .save-note.err {
    color: var(--warn);
  }
  .link-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border: 1px solid var(--lumen);
    border-radius: 4px;
    background: transparent;
    font: inherit;
    font-weight: 700;
    color: var(--lumen);
    cursor: pointer;
  }
  .link-btn:hover {
    background: rgba(255, 217, 138, 0.1);
  }
  .proto {
    margin: 16px 0 0;
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }

  @keyframes rays-in {
    from {
      opacity: 0;
      transform: translate(-50%, -50%) scale(0.6);
    }
    to {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1);
    }
  }

  @media (max-width: 520px) {
    .kodex {
      flex-wrap: wrap;
    }
    .seals {
      gap: 6px;
    }
  }
</style>
