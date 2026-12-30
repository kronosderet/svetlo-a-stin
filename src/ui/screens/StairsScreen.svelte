<!--
  Schody do patra: karta nového patra s vytesaným výjevem (scenes/FloorScene.svelte) a Strážce schodů
  (opakovací kvíz mezi patry). Po kartě se hráč může ptát Strážce, nebo ho přeskočit, a pak vstoupí do první
  komnaty patra dveřmi.
  Prop act: index nového patra v ACTS. Otevírá ji vítězná deska v Level.svelte, když další komnata
  je nultá komnata dalšího patra (entersByStairs), a uzel schodů na mapě. Bez předchozího patra
  nebo bez otázek act.review se Strážce neukáže, zbude jen karta a Vstoupit.
-->
<script lang="ts">
  import { tick, untrack } from 'svelte';
  import { fly } from 'svelte/transition';
  import Glyph from '../Glyph.svelte';
  import Icon from '../Icon.svelte';
  import Rich from '../Rich.svelte';
  import FloorScene, { hasScene } from '../scenes/FloorScene.svelte';
  import { autofocus } from '../actions';
  import { revealQuiz } from '../reveal';
  import { ACTS, basicRooms, floorName, isFinale } from '../../content/levels';
  import { shuffleOptions } from '../../core/random';
  import type { QuizQuestion } from '../../content/types';
  import { enterThroughDoors } from '../../game/doors.svelte.ts';
  import { go } from '../../game/nav.svelte.ts';
  import { progress, recordStairs } from '../../game/progress/progress.svelte.ts';
  import { settings } from '../../game/settings.svelte.ts';
  import { plural } from '../../game/words/text';
  import * as sound from '../../audio/sound';
  import { tr } from '../../i18n';

  /**
   * Schody mezi patry: karta patra (jméno, věta z příběhu, co čeká) a Strážce schodů,
   * tři rychlé otázky ze zákonů, které hráč už zná. Bez pečetí a dá se přeskočit: jde jen o to,
   * aby se staré zákony nevypařily (čtení čísel z Předsíně potřebuje celá Hlubina).
   * Kolik otázek hráč trefil napoprvé, se uloží do postupu (recordStairs) a ukáže přehled třídy.
   */
  let { act: index }: { act: number } = $props();

  // untrack: patro se přečte jednou. App.svelte obrazovku při změně act staví znovu ({#key}),
  // takže otázky se nelosují pod rukama.
  const act = untrack(() => ACTS[index] ?? ACTS[0]);
  const prev = untrack(() => ACTS[index - 1] ?? null);
  /** Nultá komnata patra: do ní schody vedou. V seznamu „co čeká“ se proto nevypisuje. */
  const first = `${act.numeral}-0`;
  const enterLabel = isFinale(act) ? tr('Vstoupit k Srdci') : tr('Vstoupit do patra');
  const rooms = basicRooms(act).filter((l) => l.id !== first);
  /** Výjev nahoře na kartě: jen patra, do kterých vedou schody. Na jeho dolní hraně sedí pečeť patra. */
  const scenic = hasScene(act.numeral);
  /** Finále už je dohrané: Srdce na výjevu svítí a karta to říká. */
  const sung = $derived(isFinale(act) && !!progress.levels['F-3']);
  /** Otázky Strážce: pevné, nebo losované generátorem, se zamíchanými možnostmi. */
  const questions: QuizQuestion[] = (act.review ?? []).map((q) => shuffleOptions(typeof q === 'function' ? q(Math.random) : q));
  /** Násobič délek animací: 0 při omezeném pohybu. */
  const m = $derived(settings.reducedMotion ? 0 : 1);

  /** idle = karta patra, ask = otázky, done = Strážce pouští dál. */
  let phase: 'idle' | 'ask' | 'done' = $state('idle');
  /** Index právě položené otázky. */
  let at = $state(0);
  /** Špatně zvolené možnosti u této otázky (zůstanou vypnuté, hráč zkouší dál). */
  let wrong: number[] = $state([]);
  /** Na otázku už padla správná odpověď: ukáže se vysvětlení a tlačítko dál. */
  let answered = $state(false);
  /** Kolik otázek hráč trefil napoprvé. */
  let clean = $state(0);

  const q = $derived(questions[at]);

  let quizEl: HTMLElement | undefined = $state();
  // Strážce stojí až pod kartou patra: otázka i vysvětlení s tlačítkem se posunou do obrazu samy.
  $effect(() => {
    void quizEl;
    void answered;
    void wrong.length;
    tick().then(() => quizEl?.isConnected && revealQuiz(quizEl, settings.reducedMotion));
  });

  /** Volba možnosti k: správná otázku uzavře, špatná se jen vypne a ukáže radu (why, nebo hint). */
  function answer(k: number) {
    if (answered || wrong.includes(k)) return;
    if (k === q.correct) {
      answered = true;
      if (wrong.length === 0) clean += 1;
      // Výsledek se uloží hned po poslední odpovědi, i když hráč pak odejde bez tlačítka Hotovo.
      if (at === questions.length - 1) recordStairs(act.numeral, clean, questions.length);
      sound.playChime();
    } else {
      wrong = [...wrong, k];
      sound.playFail();
    }
  }

  function next() {
    if (at + 1 < questions.length) {
      at += 1;
      wrong = [];
      answered = false;
    } else phase = 'done';
  }

  /** Do patra se vstupuje kamennými dveřmi, stejně jako z komnaty do komnaty. */
  function enter() {
    enterThroughDoors({ name: 'level', id: first });
  }
</script>

<div class="stairs-screen">
  <header class="topbar">
    <button type="button" class="icon-btn" onclick={() => go({ name: 'map' })} aria-label={tr('Zpět na mapu')}>
      <Icon name="back" />
    </button>
    <span class="place carved">{isFinale(act) ? tr('Schody k Finále') : tr`Schody do patra ${act.numeral}`}</span>
    <span class="spacer" aria-hidden="true"></span>
  </header>

  <article class="card panel" class:scenic in:fly={{ y: 24, duration: 420 * m }}>
    {#if scenic}
      <!-- Srdce na výjevu Finále mlčí, dokud hráč píseň nedohraje. -->
      <div class="view"><FloorScene numeral={act.numeral} {sung} /></div>
    {/if}
    <span class="seal" aria-hidden="true"><Glyph value={act.glyphBase} size={44} /></span>
    <p class="eyebrow carved">{floorName(act)} · {act.theme}</p>
    <h1 class="inlaid">{act.title}</h1>
    {#if sung}
      <p class="lore">{tr('Srdce stojí uprostřed Observatoře a zase zpívá. Píseň je tvoje.')}</p>
    {:else if act.lore}
      <p class="lore">{act.lore}</p>
    {/if}
    {#if act.preview}<p class="preview"><strong>{tr('Co tě čeká:')}</strong> {act.preview}</p>{/if}
    <ol class="rooms" aria-label={tr('Komnaty základní cesty')}>
      {#each rooms as l (l.id)}<li><span class="code">{l.id}</span> {l.title}</li>{/each}
    </ol>

    {#if questions.length && prev}
      <section class="guard stone-inset" aria-labelledby="guard-title">
        <h2 id="guard-title" class="guard-title carved">{tr('Strážce schodů')}</h2>
        {#if phase === 'idle'}
          <!-- Otázky nejsou jen z minulého patra: čtení čísel z Předsíně se vrací i na schodech do III a IV. -->
          <p class="note">
            {tr`Než pustí dál, zeptá se na ${questions.length} ${plural(questions.length, 'zákon, který', 'zákony, které', 'zákonů, které')} už znáš. Bez pečetí, jen aby se staré zákony nevypařily.`}
          </p>
          <div class="actions">
            <button type="button" class="btn btn-ghost" onclick={enter}>{tr('Přeskočit')}</button>
            <button type="button" class="btn btn-primary" onclick={() => (phase = 'ask')} use:autofocus>{tr('Odpovídat')}</button>
          </div>
        {:else if phase === 'ask'}
          {#key at}
            <div class="quiz" bind:this={quizEl} in:fly={{ y: 12, duration: 300 * m }}>
              <p class="count carved">{tr`Otázka ${at + 1} z ${questions.length}`}</p>
              <p class="question"><Rich text={q.question} /></p>
              <div class="options" class:long={q.options.some((o) => o.length > 8)}>
                {#each q.options as opt, k (k)}
                  <button
                    type="button"
                    class="opt"
                    class:wrong={wrong.includes(k)}
                    class:right={answered && k === q.correct}
                    aria-disabled={answered || wrong.includes(k) ? 'true' : undefined}
                    onclick={() => answer(k)}
                    use:autofocus={k === 0}
                  >
                    <Rich text={opt} />
                    {#if wrong.includes(k)}<span class="visually-hidden">{tr('(nesprávně)')}</span>{/if}
                    {#if answered && k === q.correct}<span class="tick" aria-hidden="true">✓</span><span class="visually-hidden">{tr('(správně)')}</span>{/if}
                  </button>
                {/each}
              </div>
              <div class="feedback" role="status">
                {#if answered}
                  <p class="ok"><Rich text={q.explain} /></p>
                  <button type="button" class="btn btn-primary" onclick={next} use:autofocus>
                    {at + 1 < questions.length ? tr('Další otázka') : tr('Hotovo')}
                  </button>
                {:else if wrong.length}
                  <p class="try"><Rich text={q.why?.[wrong[wrong.length - 1]] || q.hint} /></p>
                {/if}
              </div>
            </div>
          {/key}
        {:else}
          <p class="note" role="status">
            {clean === questions.length
              ? tr('Strážce ustoupí. Všechno napoprvé: staré zákony držíš pevně.')
              : tr`Strážce ustoupí. Napoprvé ${clean} z ${questions.length}. Kdyby něco vypadlo, Kodex a Shrnutí patra to připomenou.`}
          </p>
          <div class="actions">
            <button type="button" class="btn btn-primary" onclick={enter} use:autofocus>{enterLabel}</button>
          </div>
        {/if}
      </section>
    {:else}
      <div class="actions">
        <button type="button" class="btn btn-primary" onclick={enter} use:autofocus>{enterLabel}</button>
      </div>
    {/if}
  </article>
</div>

<style>
  /* Šířka karty 920 px: výjev, texty i Strážce se vejdou na školní obrazovku 1366 × 650. */
  .stairs-screen {
    max-width: 952px;
    margin: 0 auto;
    padding: 0 16px 16px;
  }
  .spacer {
    width: 44px;
  }
  .place {
    flex: 1;
    text-align: center;
    font-family: var(--font-display);
    font-size: var(--fs-sm);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .card {
    --scene-h: 168px;
    position: relative;
    margin-top: 6px;
    padding: 28px clamp(16px, 3vw, 24px) 16px;
    text-align: center;
  }
  .card.scenic {
    padding-top: calc(var(--scene-h) + 28px);
  }
  /* Výjev sahá od okraje k okraji karty, hrana pod ním je zkosená jako u desek. */
  .view {
    position: absolute;
    inset: 0 0 auto;
    border-radius: 9px 9px 0 0;
    border-bottom: 2px solid rgba(0, 0, 0, 0.6);
    box-shadow: 0 1px 0 rgba(255, 236, 200, 0.14);
    overflow: hidden;
  }
  .seal {
    display: inline-grid;
    margin-bottom: 6px;
  }
  /* Pečeť patra v mosazném rámečku přes hranu výjevu. */
  .scenic .seal {
    position: absolute;
    left: 50%;
    top: calc(var(--scene-h) - 23px);
    margin: 0;
    padding: 1px;
    border-radius: 8px;
    background: var(--stone-800);
    box-shadow:
      0 0 0 2px var(--brass-dark),
      0 3px 8px rgba(0, 0, 0, 0.6);
    transform: translateX(-50%);
  }
  h1 {
    margin: 0 0 4px;
    font-size: clamp(var(--fs-2xl), 5vw, var(--fs-3xl));
  }
  /* Texty jdou přes celou kartu: anglické věty jsou delší a karta se má vejít na 650 px. Zalomí se do
     stejně dlouhých řádků. */
  .lore,
  .preview,
  .note {
    text-wrap: balance;
  }
  .lore {
    margin: 0 0 6px;
    font-family: var(--font-serif);
    font-style: italic;
    font-size: var(--fs-lg);
    line-height: 1.4;
  }
  .preview {
    margin: 0 0 8px;
    font-size: var(--fs-md);
    color: var(--text-muted);
  }
  .preview strong {
    color: var(--text);
  }
  .rooms {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 2px 14px;
    margin: 0 0 12px;
    padding: 0;
    list-style: none;
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  .rooms .code {
    font-family: var(--font-mono);
    color: var(--stone-200);
  }
  .guard {
    padding: 10px 14px 14px;
    border-radius: 10px;
  }
  .guard-title {
    margin: 0 0 4px;
    font-family: var(--font-display);
    font-size: var(--fs-sm);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--lumen);
  }
  .note {
    margin: 0 0 10px;
    font-size: var(--fs-md);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
  }
  .count {
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .question {
    margin: 6px 0 14px;
    font-size: var(--fs-lg);
  }
  .options {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
  }
  .options.long {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .opt {
    position: relative;
    min-height: 52px;
    padding: 6px 10px;
    border: 1px solid rgba(0, 0, 0, 0.75);
    border-radius: 6px;
    background-color: var(--stone-600);
    background-image: var(--tex-grain), linear-gradient(180deg, rgba(255, 236, 200, 0.14), rgba(0, 0, 0, 0.3));
    box-shadow:
      inset 0 1px 0 rgba(255, 236, 200, 0.2),
      inset 0 -4px 0 rgba(0, 0, 0, 0.4),
      0 4px 0 rgba(0, 0, 0, 0.55);
    font: inherit;
    font-weight: 700;
    color: var(--text);
    cursor: pointer;
  }
  .opt[aria-disabled='true'] {
    cursor: default;
  }
  .opt.wrong {
    opacity: 0.45;
    text-decoration: line-through;
  }
  .opt.right {
    border-color: var(--ok);
    color: var(--ok);
  }
  .feedback p {
    margin: 12px 0 10px;
  }
  .try {
    color: var(--text-muted);
  }
  /* Telefon na výšku i na šířku: nižší výjev, ať je hned pod ním jméno patra. */
  @media (max-width: 560px), (max-height: 500px) and (orientation: landscape) {
    .card {
      --scene-h: 110px;
    }
    /* Menší pečeť níž, ať nezakryje spodní řadu krystalů ve výjevu Archivu. */
    .scenic .seal {
      top: calc(var(--scene-h) - 13px);
    }
    .scenic .seal :global(svg) {
      width: 36px;
      height: 36px;
    }
  }
  @media (max-width: 460px) {
    .options {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
