<!--
  Deska komnaty Oltář: řada krystalů s vahami a nad ní cíl, který oltář právě žádá.
  Podle cfg.goal je cílem vzor na stěně (pattern; s presentation.glyphDoor glyf na dveřích a vedle něj
  glyf z krystalů), požadovaná váha na kamenném kole (value), skupina
  čísel slovy (class), nebo deska výklenků pro všechny kombinace (all); počítadlo (presentation.counter)
  místo cíle ukáže čárky poutníků (Tally). Pod krystaly je živý součet, po vyřešení kvíz (Quiz),
  vedle volitelně zápisník (Ledger). Pravidla jsou v core/puzzles/altar.ts, stav v altarGame.svelte.ts.
  Props: game (stav komnaty, AltarGame), pulse (každé zvýšení přehraje záři za deskou).
  Použití: screens/Level.svelte (deska komnaty Oltář).
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import { fly } from 'svelte/transition';
  import CrystalRow, { type WeightState } from '../CrystalRow.svelte';
  import Disc from '../Disc.svelte';
  import Glyph from '../Glyph.svelte';
  import Ledger from '../Ledger.svelte';
  import MiniPattern from '../MiniPattern.svelte';
  import Pips from '../Pips.svelte';
  import Quiz from './Quiz.svelte';
  import Tally from './Tally.svelte';
  import { combinations, patternWords, toBinaryString } from '../../core/bits';
  import { currentClass, currentTarget, goalCount } from '../../core/puzzles/altar';
  import { settings } from '../../game/settings.svelte.ts';
  import { boardLabel, sumShown } from '../../game/words/altarWords';
  import { glyphWords } from '../../game/words/text';
  import type { AltarGame } from '../../game/archetypes/altarGame.svelte.ts';
  import { altarCrystal, altarWeightKnown } from '../screens/level/altarEvents';
  import { tr } from '../../i18n';

  /** pulse: počítadlo úspěchů z Level.svelte (přijatý cíl, vyřešení); každá změna přehraje záři. */
  let { game, pulse }: { game: AltarGame; pulse: number } = $props();

  const level = $derived(game.level);
  const cfg = $derived(level.config);
  const bits = $derived(cfg.bits);
  const st = $derived(game.state);
  /** Číslice pod krystaly: podle komnaty, nebo natrvalo z nastavení. */
  const digits = $derived(level.presentation.showDigits || settings.alwaysDigits);
  const counter = $derived(!!level.presentation.counter);
  /** Oltář s glyfem (V-0): cíl na dveřích je glyf a krystaly kreslí druhý glyf vedle něj. */
  const glyphDoor = $derived(!!level.presentation.glyphDoor);
  /** Rozpracovaný vzor nebo váha; null po posledním cíli a u skupin a všech kombinací. */
  const target = $derived(currentTarget(cfg, st));
  /** Cíle po řadě (vzory nebo váhy). Skupiny a všechny kombinace seznam čísel nemají. */
  const steps = $derived(cfg.goal.kind === 'all' || cfg.goal.kind === 'class' ? [] : cfg.goal.targets);
  /** Skupina čísel, kterou oltář žádá (Sudé a liché); po vyřešení ta poslední. */
  const group = $derived(cfg.goal.kind === 'class' ? (currentClass(cfg, st) ?? cfg.goal.targets[cfg.goal.targets.length - 1]) : null);
  const pips = $derived(goalCount(cfg));
  /** Zápisník: přijaté váhy, u skupin čísla, která hráč rozsvítil. */
  const solvedTargets = $derived(cfg.goal.kind === 'class' ? st.found.slice(0, st.step) : steps.slice(0, st.step));
  /** Vzor na stěně: rozpracovaný cíl, po vyřešení zůstane poslední. */
  const shownPattern = $derived(target ?? steps[steps.length - 1] ?? 0);
  /** Všechny kombinace 0 až 2^bits − 1: výklenky desky (cíl all). */
  const slots = $derived(Array.from({ length: combinations(bits) }, (_, p) => p));
  /** Plná deska kombinací se rozdělí podle levého krystalu (I-3). */
  const split = $derived(!!level.presentation.splitBoard && st.found.length === slots.length);
  /**
   * Rostoucí deska (I-3): jen nalezené kombinace v pořadí nalezení, bez prázdných výklenků, ať
   * počet neprozradí předem. Rozdělená deska pak ukáže všechny popořadě po polovinách.
   */
  const grow = $derived(!!level.presentation.growBoard && !split);
  const niches = $derived(grow ? st.found : slots);
  /** Některá váha je ještě neznámá: pod krystaly je popisek, jak ji zjistit. */
  const unknownWeights = $derived(cfg.reveal === 'solo' && slots.length - 1 !== st.revealed);
  /** Počítadlo: kolik poutníků už je vyrytých. */
  const counted = $derived(st.step > 0 ? steps[st.step - 1] : (cfg.initial ?? 0));
  /** Živý součet: natrvalo, nebo jen v prvních cílech (Skryté váhy: po dvou cílech zmizí). */
  const showSum = $derived(sumShown(level.presentation, st.step));
  /** Násobitel délky animací: 0 při zklidněném pohybu. */
  const m = $derived(settings.reducedMotion ? 0 : 1);

  /**
   * Co je pod krystalem: známá váha, otazník (váhu jde zjistit rozsvícením nebo dopočítat),
   * nebo nic, když komnata váhy neodhaluje (reveal never).
   */
  function weightState(i: number): WeightState {
    if (altarWeightKnown(cfg, st.revealed, i)) return 'known';
    return cfg.reveal === 'never' ? 'hidden' : 'unknown';
  }

  function crystalLabel(i: number): string {
    return altarCrystal(cfg, st.revealed, i);
  }

  function patternLabel(mask: number): string {
    return digits ? tr`Kombinace ${toBinaryString(mask, bits)}` : tr`Kombinace: ${patternWords(mask, bits)}`;
  }

  /**
   * Tichý krok: krystal, který by vedl na známou kombinaci, se v podstavci zatřese (jako odmítnutý
   * krystal v Kaskádě). Odmítnutí z doby před připojením desky se nepřehrává.
   */
  let mainEl: HTMLElement | undefined = $state();
  let seenRefusal = untrack(() => game.refused?.n ?? 0);
  $effect(() => {
    const r = game.refused;
    if (!r || r.n === seenRefusal) return;
    seenRefusal = r.n;
    untrack(() => {
      // Řada krystalů jde zleva od nejtěžšího: krystal r.bit je (bits − 1 − r.bit)-tý zleva.
      const el = mainEl?.querySelectorAll('.crystal .gem-wrap')[bits - 1 - r.bit];
      if (!el || !m) return;
      el.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-6px)' },
          { transform: 'translateX(5px)' },
          { transform: 'translateX(-3px)' },
          { transform: 'translateX(2px)' },
          { transform: 'translateX(0)' },
        ],
        { duration: 380, easing: 'ease-out' },
      );
    });
  });
</script>

<!-- Šířka řady krystalů (--row-max, asi 100 px na krystal) určuje sloupce na nízké široké obrazovce. -->
<div
  class="altar"
  class:with-ledger={level.presentation.ledger}
  class:solved={game.phase === 'solved'}
  style:--row-max="{Math.max(4, bits) * 100 + 40}px"
>
  {#key pulse}
    {#if pulse > 0}<div class="pulse" aria-hidden="true"></div>{/if}
  {/key}

  <section class="main" bind:this={mainEl}>
    <header class="task">
      <p class="task-text carved">{level.presentation.task}</p>

      <!-- Cíl vedle zadání: čárky poutníků, vzor na stěně, skupina, váha na kole, nebo deska kombinací. -->
      <div class="side">
      {#if counter}
        <Tally count={counted} pending={!st.complete} />
      {:else if cfg.goal.kind === 'pattern' && glyphDoor}
        <!-- Oltář s glyfem (V-0): glyf na dveřích a vedle něj glyf, který kreslí krystaly. -->
        <div class="doors">
          <div class="tablet stone">
            <span class="tablet-label carved">{tr('Dveře')}</span>
            <span class="tablet-recess stone-inset">
              {#key shownPattern}
                <span class="tablet-pattern" in:fly={{ y: -18, duration: 420 * m }}>
                  <Glyph value={shownPattern} size={72} label={tr`Glyf na dveřích: ${glyphWords([shownPattern])}`} />
                </span>
              {/key}
            </span>
          </div>
          <div class="tablet stone">
            <span class="tablet-label carved">{tr('Krystaly')}</span>
            <span class="tablet-recess stone-inset" class:match={st.mask === shownPattern}>
              <Glyph value={st.mask} size={72} label={tr`Glyf z krystalů: ${glyphWords([st.mask])}`} />
            </span>
          </div>
        </div>
      {:else if cfg.goal.kind === 'pattern'}
        <div class="tablet stone">
          <span class="tablet-label carved">{tr('Stěna')}</span>
          <span class="tablet-recess stone-inset">
            {#key shownPattern}
              <span class="tablet-pattern" in:fly={{ y: -18, duration: 420 * m }}>
                <MiniPattern mask={shownPattern} {bits} size="lg" {digits} label={patternLabel(shownPattern)} />
              </span>
            {/key}
          </span>
        </div>
      {:else if group}
        <!-- Oltář žádá kterékoli číslo ze skupiny: slovy, ne číslem. -->
        <div class="tablet stone">
          <span class="tablet-label carved">{tr('Oltář žádá')}</span>
          {#key group}
            <span class="claim" in:fly={{ y: -12, duration: 360 * m }}>{group.say}</span>
          {/key}
        </div>
      {:else if cfg.goal.kind === 'value'}
        <!-- Kamenné kolo oltáře se s každou přijatou váhou pootočí. -->
        <Disc value={target} turn={st.step * 60} label={tr('Požadovaná váha')} />
      {:else}
        <div
          class="registry stone"
          class:dense={slots.length > 8}
          class:split
          class:grow
          role="list"
          aria-label={boardLabel(level.presentation, st.found.length, slots.length, split)}
        >
          {#each niches as p (p)}
            {#if split && p % (slots.length / 2) === 0}
              <!-- Plná deska: horní polovina má levý krystal ve stínu, dolní ve světle. -->
              <p class="half-cap carved" in:fly={{ y: -6, duration: 300 * m }}>
                {tr`Levý krystal ${p ? tr('ve světle') : tr('ve stínu')}: ${slots.length / 2} kombinace ostatních`}
              </p>
            {/if}
            <!-- Nový výklenek přiletí jen na rostoucí desce: jinak jsou výklenky na desce od začátku. -->
            <div class="niche stone-inset" class:found={st.found.includes(p)} class:current={p === st.mask} role="listitem" in:fly={{ y: -10, duration: 320 * m }}>
              {#if st.found.includes(p)}
                <span in:fly={{ y: -10, duration: 320 * m }}><MiniPattern mask={p} {bits} size={slots.length > 8 ? 'sm' : 'md'} {digits} label={patternLabel(p)} /></span>
              {:else}
                <span class="niche-empty carved" aria-label={tr('Nenalezeno')}>?</span>
              {/if}
            </div>
          {/each}
        </div>
      {/if}

      </div>

      <Pips total={pips} done={st.step} />
    </header>

    <CrystalRow
      {bits}
      mask={st.mask}
      {weightState}
      sizes={level.presentation.sizes}
      {digits}
      highlight={game.hintTarget}
      disabled={game.phase !== 'play' && !game.free}
      celebrate={game.phase === 'solved'}
      label={tr('Krystaly')}
      {crystalLabel}
      onToggle={(i) => game.toggle(i)}
    />
    {#if unknownWeights && game.phase === 'play'}
      <p class="weight-note">{tr('? = váha zatím neznámá. Rozsviť krystal samotný, nebo ji dopočítej ze součtu.')}</p>
    {/if}

    {#if game.phase === 'quiz' && game.question}
      <!-- Každá otázka je nová instance Quiz: znovu přiletí a fokus skočí na první odpověď. -->
      {#key game.quizIndex}
        <Quiz {game} />
      {/key}
    {:else if showSum}
      <div class="sum stone-inset">
        <span>{tr('Tvé světlo váží')}</span>
        <strong class="sum-value">{st.mask}</strong>
        {#if target !== null && st.mask !== target}
          {#if st.mask > target}
            <span class="delta over">{tr`o ${st.mask - target} víc`}</span>
          {:else}
            <span class="delta under">{tr`chybí ${target - st.mask}`}</span>
          {/if}
        {/if}
      </div>
    {/if}
  </section>

  {#if level.presentation.ledger}
    <Ledger
      values={solvedTargets}
      {bits}
      mode={counter ? 'flips' : 'sum'}
      start={cfg.initial ?? 0}
      empty={counter ? tr('Zatím prázdný. Každého poutníka si sem zapíšeš.') : tr('Zatím prázdný. Každou přijatou váhu si sem zapíšeš.')}
    />
  {/if}
</div>

<style>
  .altar {
    position: relative;
    width: 100%;
    display: grid;
    gap: var(--gap);
    align-items: center;
  }
  .altar.with-ledger {
    grid-template-columns: minmax(0, 1fr) 270px;
  }

  .pulse {
    position: absolute;
    inset: -12%;
    pointer-events: none;
    background: radial-gradient(ellipse at 50% 58%, rgba(255, 200, 110, 0.24), transparent 62%);
    animation: pulse 1s ease-out forwards;
  }

  .main {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: clamp(16px, 3vh, 30px);
    min-width: 0;
  }
  .task {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    text-align: center;
  }
  .task-text {
    margin: 0;
    font-size: var(--fs-base);
    color: var(--text-muted);
  }

  /* Kamenná deska s reliéfem ve stěně */
  .tablet {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 10px 18px 16px;
  }
  .claim {
    max-width: 22ch;
    font-family: var(--font-display);
    font-size: var(--fs-lg);
    font-weight: 700;
    color: var(--lumen);
    text-align: center;
  }
  .tablet-label {
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--stone-200);
  }
  /* Výklenek ořízne vzor, který při změně cíle přilétá shora; vzory se vrství do jedné buňky. */
  .tablet-recess {
    display: grid;
    place-items: center;
    min-width: 130px;
    min-height: 82px;
    padding: 12px 22px;
    overflow: hidden;
  }
  .tablet-pattern {
    grid-area: 1 / 1;
  }
  /* Oltář s glyfem: dveře a glyf z krystalů vedle sebe, shoda rozzáří výklenek */
  .doors {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 14px;
  }
  .doors .tablet-recess {
    min-width: 112px;
    min-height: 96px;
    transition: box-shadow var(--t-med);
  }
  .doors .tablet-recess.match {
    box-shadow:
      inset 0 3px 8px rgba(0, 0, 0, 0.7),
      inset 0 0 22px rgba(255, 200, 110, 0.4),
      0 0 0 1px rgba(255, 217, 138, 0.5);
  }

  /* Výklenky pro kombinace (I-3) */
  .registry {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
    padding: 12px;
  }
  .niche {
    display: grid;
    place-items: center;
    min-width: 70px;
    min-height: 64px;
    padding: 8px 6px;
    transition: box-shadow var(--t-med);
  }
  .niche.found {
    background-color: rgba(30, 20, 8, 0.55);
    box-shadow:
      inset 0 3px 8px rgba(0, 0, 0, 0.7),
      inset 0 0 18px rgba(242, 170, 70, 0.18),
      0 1px 0 rgba(255, 236, 200, 0.07);
  }
  .niche.found.current {
    box-shadow:
      inset 0 3px 8px rgba(0, 0, 0, 0.7),
      inset 0 0 22px rgba(255, 200, 110, 0.4),
      0 0 0 1px rgba(255, 217, 138, 0.5);
  }
  /* Rozdělená deska (I-3): nadpis každé poloviny přes celou šířku mřížky */
  .half-cap {
    grid-column: 1 / -1;
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--lumen);
    text-align: left;
  }
  .registry.split .half-cap + .niche,
  .registry.split .half-cap ~ .niche {
    border-color: transparent;
  }
  /*
   * Rostoucí deska (I-3, osm kombinací): místo na dvě řady je od začátku, prázdné, bez výklenků,
   * ať krystaly pod deskou neposkočí, když přibude druhá řada.
   */
  .registry.grow {
    grid-template-rows: repeat(2, minmax(64px, auto));
  }
  .weight-note {
    margin: -6px 0 0;
    font-size: var(--fs-sm);
    color: var(--text-muted);
    text-align: center;
  }
  /* Tichý krok: šestnáct výklenků ve dvou řadách */
  .registry.dense {
    grid-template-columns: repeat(8, minmax(0, 1fr));
    gap: 6px;
    padding: 8px;
  }
  .registry.dense .niche {
    min-width: 0;
    min-height: 46px;
    padding: 5px 3px;
  }
  @media (max-width: 700px) {
    .registry.dense {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
  .niche-empty {
    font-family: var(--font-display);
    font-weight: 700;
    color: var(--stone-400);
    font-size: var(--fs-base);
  }

  .sum {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: center;
    gap: 4px 12px;
    padding: 6px 18px;
    font-size: var(--fs-base);
    color: var(--text-muted);
  }
  .sum-value {
    min-width: 2ch;
    font-family: var(--font-display);
    font-size: var(--fs-2xl);
    color: var(--text);
  }
  .delta {
    padding: 1px 10px;
    border: 1px solid rgba(201, 185, 157, 0.35);
    border-radius: 4px;
    font-size: var(--fs-sm);
  }
  .delta.over {
    color: var(--warn);
    border-color: rgba(240, 149, 122, 0.5);
  }

  @keyframes pulse {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }

  /* Nízká široká obrazovka (1366 × 768): zadání stojí vedle krystalů, ne nad nimi. */
  @media (min-width: 900px) and (max-height: 820px) {
    .main {
      display: grid;
      grid-template-columns: auto minmax(0, var(--row-max));
      justify-content: center;
      align-items: center;
      justify-items: center;
      column-gap: 36px;
      row-gap: 10px;
    }
    .main > :global(*) {
      grid-column: 1 / -1;
    }
    /* Hlavička se rozpustí do mřížky .main, aby cíl (.side) mohl stát vedle řady krystalů. */
    .task {
      display: contents;
    }
    .task-text {
      grid-column: 1 / -1;
      grid-row: 1;
    }
    .task > :global(.pips) {
      grid-column: 1 / -1;
      grid-row: 2;
    }
    .side {
      grid-column: 1;
      grid-row: 3;
    }
    /* .row je kořen CrystalRow: řada krystalů ve druhém sloupci přes dva řádky. */
    .main > :global(.row) {
      grid-column: 2;
      grid-row: 3 / span 2;
    }
    .sum {
      grid-column: 1;
      grid-row: 4;
    }
  }
  @media (max-width: 880px) {
    .altar.with-ledger {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  @media (max-width: 560px) {
    .registry {
      gap: 6px;
      padding: 8px;
    }
    .niche {
      min-width: 0;
      min-height: 56px;
    }
    .registry.grow {
      grid-template-rows: repeat(2, minmax(56px, auto));
    }
  }
</style>
