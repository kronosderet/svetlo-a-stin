<!--
  Shrnutí patra k tisku: pergamen se zákony Kodexu patra (staré jméno → moderní, výklad, vzorec),
  zvlášť základní cesta a Hlubší síně. Hráč vidí jen zákony, které už přeložil; v učitelském
  režimu je vidět všechno a pod tím karta patra pro učitele (odhad času, cíle, tabulka komnat
  s pojmem, zápisem a tím, co ověřuje kvíz), která se tiskne na vlastní stránku.
  Prop act: index patra v ACTS. Otevírá ji tlačítko Shrnutí patra na mapě a epilog.
-->
<script lang="ts">
  import Arrow from '../Arrow.svelte';
  import Glyph from '../Glyph.svelte';
  import Icon from '../Icon.svelte';
  import Rich from '../Rich.svelte';
  import { ACTS, advancedRooms, basicRooms, floorName, hasDeepHalls } from '../../content/levels';
  import { kodexById } from '../../content/kodex';
  import { TEACHER_FLOORS, cardRows, deepOnlyGoals, goalsIn, type CardRow, type GoalUse } from '../../content/teacher';
  import type { KodexEntry, LevelDef } from '../../content/types';
  import { go } from '../../game/nav.svelte.ts';
  import { progress } from '../../game/progress/progress.svelte.ts';
  import { settings } from '../../game/settings.svelte.ts';
  import { tr } from '../../i18n';

  let { act: index }: { act: number } = $props();

  const act = $derived(ACTS[index] ?? ACTS[0]);
  /** Učitel vidí celé shrnutí, hráč jen zákony, které Kodex už přeložil. */
  const shown = (e: KodexEntry) => settings.teacher || progress.kodex.includes(e.id);
  /** Zákony Kodexu, které komnaty překládají, v pořadí komnat (jen ty, které smí hráč vidět). */
  const entries = (levels: LevelDef[]) =>
    levels.flatMap((l) => (l.kodex ? [kodexById(l.kodex)] : [])).filter((e): e is KodexEntry => !!e && shown(e));
  const basic = $derived(entries(basicRooms(act)));
  const deep = $derived(entries(advancedRooms(act)));

  // Karta patra pro učitele (docs/PLAN-OPRAV.md, D6): jen v učitelském režimu, tiskne se na samostatnou stránku.
  const time = $derived(TEACHER_FLOORS[act.numeral]);
  /** Finále Hlubší síně nemá, karta o nich proto mlčí. */
  const halls = $derived(hasDeepHalls(act));
  const basicGoals = $derived(goalsIn(basicRooms(act)));
  const deepGoals = $derived(deepOnlyGoals(act));
  const basicRows = $derived(cardRows(basicRooms(act)));
  const deepRows = $derived(cardRows(advancedRooms(act)));
  /** Cíl s komnatami, kde se cvičí, např. „co je bit (I-0, I-1)“. */
  const goalText = (g: GoalUse) => `${g.label} (${g.rooms.join(', ')})`;
</script>

{#snippet laws(list: KodexEntry[])}
  <ol class="laws">
    {#each list as e (e.id)}
      <li>
        <span class="glyph"><Glyph value={e.glyph} size={26} /></span>
        <div>
          <p class="names">
            <strong class="ancient"><Rich text={e.ancientName} /></strong>
            <Arrow label={tr('se překládá jako')} />
            <strong><Rich text={e.modernName} /></strong>
          </p>
          <p><Rich text={e.modern} /></p>
          {#if e.formula}<p class="formula"><Rich text={e.formula} /></p>{/if}
        </div>
      </li>
    {/each}
  </ol>
{/snippet}

{#snippet rows(list: CardRow[])}
  {#each list as r (r.level.id)}
    <tr>
      <th scope="row"><span class="code">{r.level.id}</span> {r.level.title}</th>
      <td><Rich text={r.note?.concept ?? ''} /></td>
      <td class="notation">{#if r.note?.notation}<Rich text={r.note.notation} />{:else}–{/if}</td>
      <td>
        {#if r.quiz.length}
          <ul class="quiz">
            {#each r.quiz as q, k (k)}<li><Rich text={q.text} />{#if q.drawn}{' '}<span class="drawn">{tr('(losovaná čísla)')}</span>{/if}</li>{/each}
          </ul>
        {:else}–{/if}
      </td>
    </tr>
  {/each}
{/snippet}

<div class="summary-screen">
  <header class="topbar">
    <button type="button" class="icon-btn" onclick={() => go({ name: 'map' })} aria-label={tr('Zpět na mapu')}>
      <Icon name="back" />
    </button>
    <span class="place carved">{tr('Shrnutí patra')}</span>
    <button type="button" class="btn btn-ghost" onclick={() => window.print()}>
      <Icon name="print" /> {tr('Tisknout')}
    </button>
  </header>

  <article class="sheet parchment">
    <p class="eyebrow">{tr('Světlo & Stín')} · {floorName(act)} · {act.theme}</p>
    <h1>{act.title}</h1>

    {#if basic.length === 0 && deep.length === 0}
      <p class="empty">{tr('Kodex zatím z tohoto patra nic nepřeložil. Zákony se tu objeví, jak budeš otevírat komnaty.')}</p>
    {/if}
    {#if basic.length}
      <h2>{tr('Základ')}</h2>
      {@render laws(basic)}
    {/if}
    {#if deep.length}
      <h2>{tr('Hlubší síně')}</h2>
      {@render laws(deep)}
    {/if}

    {#if settings.teacher}
      <section class="teacher-card" aria-labelledby="teacher-card-title">
        <h2 id="teacher-card-title">{tr('Karta patra pro učitele')}</h2>
        {#if time}
          <p><strong>{tr('Odhad času:')}</strong> {halls ? tr`základní cesta ${time.basic}; Hlubší síně ${time.deep}.` : `${time.basic}.`}</p>
        {/if}
        <p>
          <strong>{tr('Cíle hry na základní cestě:')}</strong>
          {#if basicGoals.length}<Rich text={basicGoals.map(goalText).join('; ')} />{:else}–{/if}
        </p>
        {#if halls}
          <p>
            <strong>{tr('Jen v Hlubších síních:')}</strong>
            {#if deepGoals.length}<Rich text={deepGoals.map(goalText).join('; ')} />{:else}{tr('nic, cíle patra pokrývá základní cesta')}{/if}
          </p>
        {/if}
        <div class="scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">{tr('Komnata')}</th>
                <th scope="col">{tr('Nový pojem')}</th>
                <th scope="col">{tr('Formální zápis')}</th>
                <th scope="col">{tr('Kvíz ověřuje')}</th>
              </tr>
            </thead>
            <tbody>
              <tr class="part"><th colspan="4" scope="rowgroup">{tr('Základní cesta')}</th></tr>
              {@render rows(basicRows)}
              {#if deepRows.length}
                <tr class="part"><th colspan="4" scope="rowgroup">{tr('Hlubší síně (nepovinné)')}</th></tr>
                {@render rows(deepRows)}
              {/if}
            </tbody>
          </table>
        </div>
        <p class="small">
          {tr('Cíle jsou ze seznamu vzdělávacích cílů hry (docs/PLAN.md, kap. 1.1).')}
          <!-- Patro I má čas z hodiny se třídou (TEACHER_FLOORS v content/teacher.ts), ostatní patra zatím jen odhad. -->
          {#if act.numeral === 'I'}
            {tr('Čas vychází z hodiny se třídou (24. 11. 2026, 18 žáků).')}
          {:else}
            {tr('Čas je odhad z modelového playtestu a recenze, upřesní ho hodina se třídou.')}
          {/if}
          {tr('Výstupy RVP přibudou, až bude jejich znění ověřené.')}
        </p>
      </section>
    {/if}
  </article>
</div>

<style>
  .summary-screen {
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
  .sheet {
    margin-top: 22px;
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
    margin: 22px 0 6px;
    padding-bottom: 4px;
    border-bottom: 1.5px solid rgba(92, 74, 51, 0.4);
    font-size: var(--fs-lg);
    color: var(--ink);
  }
  .empty {
    color: var(--ink-muted);
    font-style: italic;
  }
  .laws {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .laws li {
    display: flex;
    gap: 14px;
    padding: 10px 0;
    border-bottom: 1px solid rgba(92, 74, 51, 0.18);
    break-inside: avoid;
  }
  .laws p {
    margin: 0 0 4px;
    font-size: var(--fs-md);
    line-height: 1.45;
  }
  .glyph {
    flex: none;
    padding-top: 2px;
    --umbra: rgba(61, 44, 12, 0.3);
    --lumen: #2e1f06;
  }
  .names {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
  }
  .ancient {
    font-family: var(--font-display);
    color: var(--ink-red);
  }
  .formula {
    /* Vzorec smí mít víc řádků (\n v datech), třeba dělení dvěma krok po kroku pod sebou. */
    white-space: pre-line;
    font-family: var(--font-mono);
    font-size: var(--fs-sm) !important;
    color: var(--ink-muted);
  }
  .teacher-card {
    margin-top: 32px;
    padding-top: 6px;
    border-top: 2px dashed rgba(92, 74, 51, 0.4);
  }
  .teacher-card p {
    margin: 0 0 8px;
    font-size: var(--fs-md);
    line-height: 1.45;
  }
  .teacher-card .small {
    margin-top: 10px;
    font-size: var(--fs-sm);
    color: var(--ink-muted);
  }
  .scroll {
    overflow-x: auto;
  }
  .teacher-card table {
    width: 100%;
    margin-top: 6px;
    border-collapse: collapse;
    font-size: var(--fs-sm);
  }
  .teacher-card th,
  .teacher-card td {
    padding: 6px 8px;
    border-bottom: 1px solid rgba(92, 74, 51, 0.25);
    text-align: left;
    vertical-align: top;
  }
  .teacher-card thead th {
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--ink-muted);
  }
  .teacher-card tbody th {
    font-weight: 700;
  }
  .teacher-card tr.part th {
    padding-top: 12px;
    font-family: var(--font-display);
    color: var(--ink-red);
  }
  .teacher-card .code {
    font-family: var(--font-mono);
    white-space: nowrap;
  }
  .teacher-card .notation {
    font-family: var(--font-mono);
  }
  .quiz {
    margin: 0;
    padding-left: 1.1em;
  }
  .drawn {
    color: var(--ink-muted);
  }
  @media print {
    .topbar {
      display: none;
    }
    /* Karta pro učitele na samostatné stránce: shrnutí pro žáky jde vytisknout bez ní. */
    .teacher-card {
      break-before: page;
      border-top: 0;
    }
    .teacher-card tr {
      break-inside: avoid;
    }
    .summary-screen {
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
  }
</style>
