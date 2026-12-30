<!--
  Pracovní list patra k tisku (učitelský režim): osm otázek ke komnatám, řádek na jméno a třídu,
  slovníček patra a na konci klíč odpovědí. Pevné otázky mají možnosti a) až f), u losovaných číselných
  je místo na výpočet a odpověď. K listu Finále patří Kniha rozkazů. Přepínač nahoře vybere rozsah
  (základní cesta, Hlubší síně, obojí), tlačítko Jiná čísla vylosuje novou variantu. Prop act: index
  patra v ACTS.
  Otevírá ji tlačítko Pracovní list na mapě; losování otázek je v src/content/teacher.ts.
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import Icon from '../Icon.svelte';
  import Rich from '../Rich.svelte';
  import CommandBook from '../song/CommandBook.svelte';
  import { ACTS, GATE, GREAT_GATE, floorName, gateOf, hasDeepHalls } from '../../content/levels';
  import { WORKSHEET_SCOPES, drawWorksheet, needsCommandBook, worksheetSources, worksheetWords, type WorksheetScope } from '../../content/teacher';
  import { OPS } from '../../core/puzzles/song';
  import { go } from '../../game/nav.svelte.ts';
  import { tr } from '../../i18n';

  /**
   * Pracovní list k tisku: otázky z kvízů patra, každý tisk s jinými čísly. Přepínač vybere
   * základní cestu, Hlubší síně, nebo obojí, a záhlaví listu řekne, co list pokrývá (docs/PLAN-OPRAV.md, D5).
   * Na konci je klíč odpovědí pro učitele (na samostatné stránce). Krátký test bez hry na konci
   * hodiny rozliší, kdo bránou prošel autopilotem a kdo to umí.
   */
  let { act: index }: { act: number } = $props();

  /** Počet otázek na listu. */
  const COUNT = 8;
  // untrack: patro se přečte jednou, App.svelte list při změně act postaví znovu ({#key}).
  const act = untrack(() => ACTS[index] ?? ACTS[0]);
  /** Písmena možností na papíře, místo tlačítek z kvízu ve hře. */
  const LETTERS = ['a', 'b', 'c', 'd', 'e', 'f'];
  const first = `${act.numeral}-0`;
  /** Věta do záhlaví listu: které komnaty zvolený rozsah pokrývá. */
  const covers: Record<WorksheetScope, string> = {
    basic: tr`základní cestu (komnaty ${first} až ${gateOf(act)})`,
    deep: tr`Hlubší síně (komnaty ${act.numeral}-${GATE + 1} až ${act.numeral}-${GREAT_GATE})`,
    all: tr`celé patro, základní cestu i Hlubší síně (komnaty ${first} až ${act.numeral}-${GREAT_GATE})`,
  };

  let scope: WorksheetScope = $state('basic');
  let questions = $state(drawWorksheet(act, 'basic', COUNT, Math.random));
  /** Pořadí losu: tiskne se v záhlaví listu i klíče, ať klíč jde přiřadit ke správné variantě. */
  let variant = $state(1);
  /** Komnaty, z jejichž kvízů otázky jsou. */
  const sources = $derived(worksheetSources(act, scope));
  /** Slovníček v záhlaví: slova hry a jejich dnešní jména. */
  const words = $derived(worksheetWords(act, scope, questions));
  /** Pokyn podle toho, jaké otázky se vylosovaly. */
  const task = $derived(
    questions.every((q) => q.written)
      ? tr('Bez hry, jen s tužkou. Ke každé otázce napiš výpočet a odpověď.')
      : questions.some((q) => q.written)
        ? tr('Bez hry, jen s tužkou. Kde jsou možnosti, zakroužkuj jednu. Jinde napiš výpočet a odpověď.')
        : tr('Bez hry, jen s tužkou. U každé otázky zakroužkuj jednu odpověď.'),
  );

  /** Nový los otázek ve stejném rozsahu (Jiná čísla). */
  function another() {
    questions = drawWorksheet(act, scope, COUNT, Math.random);
    variant += 1;
  }

  /** Změna rozsahu listu; otázky se vylosují znovu jen při skutečné změně. */
  function choose(s: WorksheetScope) {
    if (s === scope) return;
    scope = s;
    another();
  }
</script>

<div class="worksheet-screen">
  <header class="topbar">
    <button type="button" class="icon-btn" onclick={() => go({ name: 'map' })} aria-label={tr('Zpět na mapu')}>
      <Icon name="back" />
    </button>
    <span class="place carved">{tr('Pracovní list')}</span>
    <button type="button" class="btn btn-ghost" onclick={another}>{tr('Jiná čísla')}</button>
    <button type="button" class="btn btn-ghost" onclick={() => window.print()}>
      <Icon name="print" /> {tr('Tisknout')}
    </button>
  </header>

  <div class="scopes" role="group" aria-label={tr('Které komnaty list pokrývá')}>
    {#each WORKSHEET_SCOPES as s (s.id)}
      <button
        type="button"
        class="scope"
        aria-pressed={scope === s.id}
        disabled={s.id !== 'basic' && !hasDeepHalls(act)}
        onclick={() => choose(s.id)}
      >
        {s.label}
      </button>
    {/each}
  </div>

  <article class="sheet parchment">
    <p class="eyebrow">{tr('Světlo & Stín')} · {floorName(act)} · {act.theme} · {tr`varianta ${variant}`}</p>
    <h1>{tr`${act.title}: pracovní list`}</h1>
    <p class="covers">
      {tr`Pokrývá ${covers[scope]}. Otázky patří ke komnatám ${sources.join(', ')}.`}
    </p>
    <p class="who">{tr('Jméno:')} <span class="line"></span> {tr('Třída:')} <span class="line short"></span></p>
    {#if words.length}
      <p class="words"><strong>{tr('Slovníček:')}</strong> {#each words as w, k (w)}<span class="pair">{w}{k + 1 < words.length ? ' ·' : ''}</span>{' '}{/each}</p>
    {/if}
    {#if needsCommandBook(act, scope)}
      <div class="commands">
        <CommandBook ops={OPS} />
        <p class="note">{tr('n je pravý glyf rozkazu.')}</p>
      </div>
    {/if}

    {#if questions.length === 0}
      <p class="note">{tr('Tahle část patra zatím kvíz nemá.')}</p>
    {:else}
      <p class="note">{task}</p>
    {/if}
    <ol class="questions">
      {#each questions as q, k (k)}
        <li>
          <p class="q"><Rich text={q.question} /></p>
          {#if q.written}
            <!-- Linky jen pro tužku, čtečka je přeskočí. -->
            <div class="write">
              <span>{tr('Výpočet:')}</span><span class="rule" aria-hidden="true"></span>
              <span class="rule next" aria-hidden="true"></span>
              <span>{tr('Odpověď:')}</span><span class="rule" aria-hidden="true"></span>
            </div>
          {:else}
            <ol class="options" class:long={q.options.some((o) => o.length > 10)}>
              {#each q.options as opt, j (j)}
                <li><span class="letter">{LETTERS[j]})</span> <Rich text={opt} /></li>
              {/each}
            </ol>
          {/if}
        </li>
      {/each}
    </ol>

    <section class="key">
      <h2>{tr`Klíč pro učitele · ${WORKSHEET_SCOPES.find((s) => s.id === scope)?.label} · varianta ${variant}`}</h2>
      <ol>
        {#each questions as q, k (k)}
          <li>
            {#if q.written}<strong><Rich text={q.options[q.correct]} /></strong>{:else}<strong>{LETTERS[q.correct]})</strong> <Rich text={q.options[q.correct]} />{/if}
            <!-- Na vlastním řádku: „16 · 8 · 8 = 64 bodů“ by se četlo jako součin. -->
            <span class="because"><Rich text={q.explain} /></span>
          </li>
        {/each}
      </ol>
    </section>
  </article>
</div>

<style>
  .worksheet-screen {
    max-width: 860px;
    margin: 0 auto;
    padding: 0 16px 48px;
  }
  .place {
    flex: 1;
    text-align: center;
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    color: var(--text-muted);
    text-transform: uppercase;
  }
  .scopes {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    margin-top: 14px;
  }
  .scope {
    min-height: 44px;
    padding: 6px 16px;
    border: 1px solid rgba(0, 0, 0, 0.6);
    border-radius: 6px;
    background: var(--stone-600);
    font: inherit;
    font-weight: 700;
    color: var(--text-muted);
    cursor: pointer;
  }
  .scope[aria-pressed='true'] {
    border-color: var(--lumen);
    color: var(--text);
    box-shadow: inset 0 0 0 1px var(--lumen);
  }
  .scope:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .sheet {
    margin-top: 16px;
    padding: clamp(18px, 4vw, 40px);
    border-radius: 4px;
    color: var(--ink);
  }
  .eyebrow {
    color: var(--ink-muted);
  }
  h1 {
    margin: 4px 0 10px;
    font-size: var(--fs-2xl);
    color: var(--ink);
  }
  h2 {
    margin: 0 0 8px;
    font-size: var(--fs-lg);
    color: var(--ink);
  }
  .covers {
    margin: 0 0 10px;
    font-size: var(--fs-sm);
    color: var(--ink-muted);
  }
  .who {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 6px 10px;
  }
  .line {
    display: inline-block;
    width: 220px;
    border-bottom: 1px solid var(--ink-muted);
  }
  .line.short {
    width: 80px;
  }
  .note {
    color: var(--ink-muted);
    font-style: italic;
  }
  .words {
    margin: 12px 0;
    padding: 8px 12px;
    border: 1px solid rgba(92, 74, 51, 0.35);
    border-radius: 4px;
    font-size: var(--fs-sm);
  }
  /* Dvojice se nezalomí uprostřed: rovnítko patří k oběma slovům. Jen delší než celý řádek (telefon) smí. */
  .pair {
    display: inline-block;
  }
  .commands {
    margin: 12px 0;
    break-inside: avoid;
  }
  /* Kniha z komnaty leží na listu přes celou šířku, ve dvou sloupcích a bez stínů: šetří místo na papíře. */
  .commands :global(.book) {
    box-sizing: border-box;
    width: 100%;
    border: 1px solid rgba(92, 74, 51, 0.35);
    background: none;
    box-shadow: none;
    transform: none;
  }
  @media (min-width: 561px) {
    .commands :global(.book dl) {
      columns: 2;
      column-gap: 24px;
    }
    .commands :global(.book dl div) {
      break-inside: avoid;
    }
  }
  .commands .note {
    margin: 4px 0 0;
    font-size: var(--fs-sm);
  }
  .questions {
    margin: 0;
    padding-left: 1.4em;
  }
  .questions > li {
    padding: 10px 0;
    border-bottom: 1px solid rgba(92, 74, 51, 0.18);
    break-inside: avoid;
  }
  .q {
    margin: 0 0 6px;
    font-size: var(--fs-md);
  }
  .options {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 4px 12px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .options.long {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .letter {
    font-weight: 700;
  }
  /* Dvě linky na výpočet a jedna na odpověď, tak vysoké, aby se do nich dalo psát rukou. */
  .write {
    display: grid;
    grid-template-columns: max-content 1fr;
    align-items: end;
    gap: 0 10px;
    font-size: var(--fs-sm);
    color: var(--ink-muted);
  }
  .rule {
    height: 30px;
    border-bottom: 1px solid var(--ink-muted);
  }
  .rule.next {
    grid-column: 2;
  }
  .key {
    margin-top: 28px;
    padding-top: 12px;
    border-top: 2px dashed rgba(92, 74, 51, 0.4);
    font-size: var(--fs-sm);
  }
  .key ol {
    margin: 0;
    padding-left: 1.4em;
  }
  .key li {
    margin: 0 0 6px;
    break-inside: avoid;
  }
  .because {
    display: block;
  }
  @media (max-width: 560px) {
    .options {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    /* Na telefonu by se vedle nadpisu tlačítko Tisknout nevešlo. Co je to za stránku, říká list sám. */
    .place {
      flex: 1 1 0;
      overflow: hidden;
      font-size: 0;
    }
  }
  @media print {
    .topbar,
    .scopes {
      display: none;
    }
    .worksheet-screen {
      max-width: none;
      padding: 0;
    }
    .sheet {
      margin: 0;
      padding: 0;
      background: #fff;
      box-shadow: none;
      transform: none;
    }
    /* Klíč odpovědí na samostatné stránce, ať ho žáci nedostanou s listem. */
    .key {
      break-before: page;
      border-top: 0;
    }
  }
</style>
