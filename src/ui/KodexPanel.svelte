<!--
  Kodex: vysouvací kniha vpravo s přeloženými záznamy vědy Lumenitů, po kapitolách podle pater.
  Záznam se odemkne v komnatě, která ho učí (level.kodex); nepřeložený ukáže jen glyf. Každý záznam
  má starý název a jeho překlad, citát Lumenitů, moderní výklad, případně vzorec a „Dnes:“.
  Bez props: otevírá se přes ui.kodexOpen a openKodex (game/nav.svelte.ts), i rovnou na záznamu.
  Použití: App.svelte (nad všemi obrazovkami).
-->
<script lang="ts">
  import { tick, untrack } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  import Glyph from './Glyph.svelte';
  import Arrow from './Arrow.svelte';
  import Icon from './Icon.svelte';
  import Rich from './Rich.svelte';
  import KodexSketch from './kodex/KodexSketch.svelte';
  import { isTopModal, modal } from './actions';
  import { KODEX, kodexById } from '../content/kodex';
  import { ACTS, actOf, isFinale } from '../content/levels';
  import type { KodexEntry } from '../content/types';
  import { nav, ui } from '../game/nav.svelte.ts';
  import { markKodexSeen, progress, unseenKodex } from '../game/progress/progress.svelte.ts';
  import { settings } from '../game/settings.svelte.ts';
  import { plural } from '../game/words/text';
  import { lang, tr } from '../i18n';

  let drawer: HTMLElement | undefined = $state();
  /** Záznamy, které při tomto otevření hráč vidí poprvé (štítek „nové“). */
  let fresh: string[] = $state([]);

  const m = $derived(settings.reducedMotion ? 0 : 1);
  const translated = $derived(progress.kodex.length);
  /** Kodex po kapitolách: jedna kapitola za každé patro observatoře. */
  const chapters = ACTS.map((a) => ({
    numeral: a.numeral,
    title: a.title,
    entries: a.levels.flatMap((l) => (l.kodex ? [kodexById(l.kodex)] : [])).filter((e): e is KodexEntry => !!e),
  }));

  // Při otevření: zapamatovat si nové záznamy dřív, než se označí jako viděné, pak fokus na
  // zavírací tlačítko a posun na požadovaný záznam. untrack, aby změna progress efekt nespustila znovu.
  $effect(() => {
    if (!ui.kodexOpen) return;
    const focus = ui.kodexFocus;
    untrack(() => {
      fresh = unseenKodex();
      markKodexSeen();
    });
    tick().then(() => {
      drawer?.querySelector<HTMLElement>('.close')?.focus({ preventScroll: true });
      if (focus) {
        // Společný záznam (Čtveřicový glyf v I-13 i ve V-1) stojí ve dvou kapitolách: ukázat ten v patře komnaty.
        const floor = nav.screen.name === 'level' ? actOf(nav.screen.id).numeral : null;
        const inFloor = floor ? drawer?.querySelector<HTMLElement>(`[data-entry="${focus}"][data-floor="${floor}"]`) : null;
        (inFloor ?? drawer?.querySelector<HTMLElement>(`[data-entry="${focus}"]`))?.scrollIntoView({ block: 'start' });
      }
    });
  });

  function close() {
    ui.kodexOpen = false;
  }

  function onKey(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !ui.kodexOpen || !isTopModal(drawer)) return;
    // Okno pod Kodexem (vítězná deska) si z téhož stisku nic nevezme.
    e.preventDefault();
    close();
  }
</script>

<svelte:window onkeydown={onKey} />

{#if ui.kodexOpen}
  <div class="layer">
    <button type="button" class="backdrop" tabindex="-1" aria-label={tr('Zavřít Kodex')} onclick={close} transition:fade={{ duration: 180 * m }}></button>
    <div
      class="drawer"
      bind:this={drawer}
      role="dialog"
      aria-modal="true"
      aria-labelledby="kodex-title"
      use:modal
      transition:fly={{ x: 48, duration: 260 * m }}
    >
      <div class="pages parchment">
      <header>
        <div>
          <h2 id="kodex-title">{tr('Kodex')}</h2>
          <p class="sub">{tr`Překlad vědy Lumenitů · ${translated} z ${KODEX.length}`}</p>
        </div>
        <button type="button" class="icon-btn close" onclick={close} aria-label={tr('Zavřít Kodex')}>
          <Icon name="close" />
        </button>
      </header>

      <div class="entries">
        <!-- Kapitola, ve které hráč ještě nic nepřeložil, se sbalí do jednoho řádku s počtem stránek. -->
        {#each chapters as ch (ch.numeral)}
          <h3 class="chapter">{isFinale(ch) ? `${tr('Finále')} · ${ch.title}` : tr`Kapitola ${ch.numeral} · ${ch.title}`}</h3>
          {#if !ch.entries.some((e) => progress.kodex.includes(e.id))}
            <p class="chapter-locked">{tr`${ch.entries.length} ${plural(ch.entries.length, 'nepřeložená stránka', 'nepřeložené stránky', 'nepřeložených stránek')}. Otevřou se v komnatách tohoto patra.`}</p>
          {:else}
        {#each ch.entries as entry (entry.id)}
          {#if progress.kodex.includes(entry.id)}
            <article class="entry" data-entry={entry.id} data-floor={ch.numeral}>
              <div class="entry-head">
                <span class="glyph-box"><Glyph value={entry.glyph} size={30} /></span>
                <h3>
                  <span class="ancient"><Rich text={entry.ancientName} /></span>
                  <span class="arrow"><Arrow label={tr('se překládá jako')} /></span>
                  <span class="modern"><Rich text={entry.modernName} /></span>
                </h3>
                {#if fresh.includes(entry.id)}<span class="badge">{tr('nové')}</span>{/if}
              </div>
              <p class="quote">{lang === 'cs' ? '„' : '“'}<Rich text={entry.ancient} />{lang === 'cs' ? '“' : '”'}</p>
              <KodexSketch id={entry.id} />
              <p><Rich text={entry.modern} /></p>
              {#if entry.formula}<p class="formula"><Rich text={entry.formula} /></p>{/if}
              <p class="today"><strong>{tr('Dnes:')}</strong> <Rich text={entry.today} /></p>
            </article>
          {:else}
            <article class="entry locked">
              <div class="entry-head">
                <span class="glyph-box"><Glyph value={entry.glyph} size={30} /></span>
                <h3 class="unknown">{tr('Nepřeloženo')}</h3>
              </div>
            </article>
          {/if}
        {/each}
          {/if}
        {/each}
      </div>
      </div>
    </div>
  </div>
{/if}

<style>
  .chapter {
    margin: 18px 0 4px;
    padding-bottom: 4px;
    border-bottom: 1.5px solid var(--line-strong);
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--ink-muted);
    font-weight: 700;
  }
  .chapter:first-child {
    margin-top: 0;
  }
  .chapter-locked {
    margin: 6px 0 0;
    font-family: var(--font-body);
    font-style: italic;
    font-size: var(--fs-md);
    color: var(--ink-muted);
  }
  /* Vrstvy nad obrazovkami: Kodex 40, Nastavení 50, dveře 80. */
  .layer {
    position: fixed;
    inset: 0;
    z-index: 40;
  }
  /* Kožená vazba badatelova Kodexu s pergamenovými listy */
  .drawer {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    width: min(600px, 100vw);
    display: flex;
    padding: 14px 14px 14px 22px;
    background:
      var(--tex-grain),
      linear-gradient(90deg, #2a170b, #4a2a14 8%, #3b2110 60%, #2a170b);
    background-size:
      240px 240px,
      100% 100%;
    border-left: 2px solid #120a04;
    box-shadow: -20px 0 60px rgba(0, 0, 0, 0.6);
  }
  .drawer::before {
    /* prošití vazby */
    content: '';
    position: absolute;
    inset: 6px 6px 6px 10px;
    border: 1px dashed rgba(214, 170, 110, 0.45);
    border-radius: 6px;
    pointer-events: none;
  }
  .pages {
    position: relative;
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    border-radius: 3px;
  }
  header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding: 18px 14px 12px 22px;
    border-bottom: 2px solid rgba(92, 74, 51, 0.35);
  }
  h2 {
    margin: 0;
    font-size: var(--fs-xl);
    color: var(--ink);
  }
  .sub {
    margin: 2px 0 0;
    font-family: var(--font-body);
    font-style: italic;
    font-size: var(--fs-sm);
    color: var(--ink-muted);
  }
  .close {
    color: var(--ink-muted);
  }
  .close:hover {
    color: var(--ink);
    background: rgba(92, 74, 51, 0.12);
    border-color: rgba(92, 74, 51, 0.35);
  }
  .entries {
    flex: 1;
    overflow-y: auto;
    padding: 6px 22px 32px;
    scroll-behavior: smooth;
  }
  .entry {
    padding: 18px 0;
    border-bottom: 1px dashed rgba(92, 74, 51, 0.4);
    scroll-margin-top: 8px;
  }
  .entry p {
    margin: 10px 0 0;
    max-width: 62ch;
    line-height: 1.55;
  }
  .entry-head {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .glyph-box {
    flex: none;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 1.5px solid rgba(92, 74, 51, 0.55);
    border-radius: 4px;
    background: rgba(255, 250, 235, 0.35);
  }
  h3 {
    flex: 1;
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 10px;
    font-size: var(--fs-lg);
  }
  .ancient {
    color: var(--ink-red);
  }
  .arrow {

    font-size: var(--fs-md);
    color: var(--ink-muted);
  }
  .modern {
    font-family: var(--font-body);
    font-size: var(--fs-md);
    font-weight: 700;
    letter-spacing: 0;
    color: var(--ink);
  }
  .badge {
    padding: 1px 8px;
    border: 1.5px solid var(--ink-red);
    border-radius: 3px;
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-red);
    transform: rotate(-4deg);
  }
  .quote {
    font-family: var(--font-serif);
    font-style: italic;
    font-size: var(--fs-lg);
    color: var(--ink);
  }
  .formula {
    /* Vzorec smí mít víc řádků (\n v datech), třeba dělení dvěma krok po kroku pod sebou. */
    white-space: pre-line;
    padding: 8px 12px;
    border: 1.5px solid rgba(92, 74, 51, 0.45);
    border-radius: 3px;
    background: rgba(255, 250, 235, 0.35);
    font-family: var(--font-mono);
    font-size: var(--fs-md);
    font-weight: 700;
    color: var(--ink-red);
  }
  .today {
    color: var(--ink-muted);
  }
  .today strong {
    color: var(--ink);
  }
  .locked .unknown {
    font-family: var(--font-body);
    font-style: italic;
    font-size: var(--fs-md);
    letter-spacing: 0;
    color: var(--ink-muted);
  }
  @media (max-width: 520px) {
    .drawer {
      padding: 8px;
    }
    .drawer::before {
      display: none;
    }
  }
</style>
