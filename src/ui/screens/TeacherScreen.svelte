<!--
  Přehled třídy (učitelský režim): učitel přetáhne nebo vybere soubory s postupem od studentů
  a obrazovka z nich sestaví dvě tabulky. Studenti: postup po patrech, pečetě, další komnata
  základní cesty, ukázky kroku a výsledky Strážce schodů. Komnaty: kolik studentů prošlo,
  nedokončilo, opakovalo, chtělo ukázku kroku nebo šlo nad ideál; komnaty s potížemi se zvýrazní
  (pravidla a výpočty jsou v src/game/teacher/classOverview.ts). Soubory se čtou jen v paměti
  okna, nic se neukládá ani neodesílá. Bez props; otevírá ji ikona na mapě a Nastavení.
-->
<script lang="ts">
  import Glyph from '../Glyph.svelte';
  import Icon from '../Icon.svelte';
  import { ACTS, BASIC_PATH, LEVELS, actOf, floorName, hasDeepHalls, roomNumber } from '../../content/levels';
  import { KODEX } from '../../content/kodex';
  import {
    RETRIES,
    floorProgress,
    nextBasicRoom,
    roomSummaries,
    sealTotal,
    stairsOf,
    stairsSummary,
    troubleNotes,
    type Student,
  } from '../../game/teacher/classOverview';
  import { go } from '../../game/nav.svelte.ts';
  import { parseProgress } from '../../game/progress/progressFile';
  import type { StairsResult } from '../../game/progress/roomStats';
  import { settings } from '../../game/settings.svelte.ts';
  import { plural } from '../../game/words/text';
  import { lang, tr } from '../../i18n';

  /** Načtení studenti, seřazení podle jména; jen v paměti, po odchodu z obrazovky zmizí. */
  let students: Student[] = $state([]);
  /** Soubory, které nešly přečíst, s důvodem (z posledního nahrání). */
  let problems: string[] = $state([]);
  /** Nad místem pro soubory se právě něco táhne (zvýraznění). */
  let dragging = $state(false);
  /** Skrytý výběr souborů, otevírá ho tlačítko Vybrat soubory. */
  let picker: HTMLInputElement | undefined = $state();

  /** Souhrn každé komnaty přes všechny studenty (tabulka Komnaty). */
  const rooms = $derived(roomSummaries(students, LEVELS));
  /** Číslo s jedním desetinným místem česky, nula jako pomlčka. */
  const fmt = (n: number) => (n ? n.toLocaleString(lang === 'cs' ? 'cs-CZ' : 'en-GB', { maximumFractionDigits: 1 }) : '–');
  /** Patra se Strážcem schodů (do prvního patra schody nevedou). */
  const guarded = ACTS.filter((a, i) => i > 0 && (a.review?.length ?? 0) > 0);
  /** Strážce u studenta: napoprvé z kolika, v závorce průchody, když jich bylo víc. */
  const fmtStairs = (r: StairsResult | null) => (r ? `${r.clean}/${r.total}${r.tries > 1 ? ` (${r.tries}×)` : ''}` : '–');
  /** Souhrn Strážce za celou třídu po patrech, jeden řádek pod tabulkou studentů. */
  const stairsLine = $derived(
    guarded
      .map((a) => ({ numeral: a.numeral, sum: stairsSummary(students, a.numeral) }))
      .filter(({ sum }) => sum.students > 0)
      .map(
        ({ numeral, sum }) =>
          tr`do ${numeral} ${Math.round((100 * sum.clean) / sum.total)} % napoprvé (${sum.students} ${plural(sum.students, 'student', 'studenti', 'studentů')})`,
      )
      .join(' · '),
  );

  /**
   * Přečte soubory s postupem a přidá studenty. Jméno bere ze souboru, jinak z názvu souboru
   * (bez výchozí předpony, kterou dává hra). Chybné soubory přeskočí a vypíše proč.
   */
  async function addFiles(files: FileList | File[]) {
    const fresh: Student[] = [];
    const errors: string[] = [];
    for (const file of Array.from(files)) {
      const r = parseProgress(
        await file.text(),
        LEVELS.map((l) => l.id),
        KODEX.map((k) => k.id),
      );
      if (!r.ok) {
        errors.push(`${file.name}: ${r.reason}`);
        continue;
      }
      const name = r.data.name || file.name.replace(/\.json$/i, '').replace(/^Svetlo-a-Stin-postup-?/, '') || file.name;
      fresh.push({ name, file: file.name, data: r.data });
    }
    // Stejný soubor nahraný podruhé nahradí ten předchozí.
    const files_ = new Set(fresh.map((s) => s.file));
    students = [...students.filter((s) => !files_.has(s.file)), ...fresh].sort((a, b) => a.name.localeCompare(b.name, lang));
    problems = errors;
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    dragging = false;
    if (e.dataTransfer?.files.length) addFiles(e.dataTransfer.files);
  }
</script>

<div class="teacher-screen">
  <header class="topbar">
    <button type="button" class="icon-btn" onclick={() => go({ name: 'map' })} aria-label={tr('Zpět na mapu')}>
      <Icon name="back" />
    </button>
    <span class="place carved">{tr('Přehled třídy')}</span>
    <button type="button" class="icon-btn" onclick={() => window.print()} aria-label={tr('Tisknout přehled')} title={tr('Tisknout')}>
      <Icon name="print" />
    </button>
  </header>

  <div class="sheet parchment">
    {#if !settings.teacher}
      <p class="note">{tr('Přehled třídy je součástí učitelského režimu. Zapni ho v Nastavení.')}</p>
    {:else}
      <h1>{tr('Přehled třídy')}</h1>
      <p class="lead">
        {tr('Přetáhni sem soubory s postupem od studentů (třeba celou složku ze sdíleného OneDrive), nebo je vyber tlačítkem. Soubory zůstanou jen v tomto okně: nic se neukládá ani neodesílá.')}
      </p>

      <div
        class="drop"
        class:dragging
        role="region"
        aria-label={tr('Místo pro soubory s postupem')}
        ondragover={(e) => {
          e.preventDefault();
          dragging = true;
        }}
        ondragleave={() => (dragging = false)}
        ondrop={onDrop}
      >
        <button type="button" class="btn btn-primary" onclick={() => picker?.click()}>{tr('Vybrat soubory')}</button>
        <span>{tr('nebo je sem přetáhni')}</span>
        <input
          bind:this={picker}
          class="visually-hidden"
          type="file"
          accept=".json,application/json"
          multiple
          tabindex="-1"
          onchange={(e) => e.currentTarget.files && addFiles(e.currentTarget.files)}
        />
        {#if students.length}
          <button type="button" class="btn btn-ghost" onclick={() => (students = [])}>{tr('Vymazat seznam')}</button>
        {/if}
      </div>
      {#each problems as p (p)}<p class="problem" role="status">{p}</p>{/each}

      {#if students.length}
        <h2>{tr('Studenti')} <span class="count">({students.length})</span></h2>
        <div class="scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">{tr('Jméno')}</th>
                {#each ACTS as a (a.numeral)}
                  <th scope="col">{floorName(a)}<span class="sub">{hasDeepHalls(a) ? tr('základ · hlubší') : tr('základ')}</span></th>
                {/each}
                <th scope="col">{tr('Pečetě')}</th>
                <th scope="col">{tr('Další na základní cestě')}</th>
                <th scope="col">{tr('Ukázky kroku')}</th>
                {#if guarded.length}
                  <th scope="col">{tr('Strážce schodů')}<span class="sub">{tr`do ${guarded.map((a) => a.numeral).join(' · ')}`}</span></th>
                {/if}
              </tr>
            </thead>
            <tbody>
              {#each students as s (s.file)}
                {@const here = nextBasicRoom(s, BASIC_PATH)}
                <tr>
                  <th scope="row" title={s.file}>{s.name}</th>
                  {#each ACTS as a (a.numeral)}
                    {@const f = floorProgress(s, a)}
                    <td class:full={f.basic === f.basicTotal}>{f.basic}/{f.basicTotal}{f.deepTotal ? ` · ${f.deep}/${f.deepTotal}` : ''}</td>
                  {/each}
                  <td>{sealTotal(s)}</td>
                  <td>{here ? `${here.id} ${here.title}` : tr('základ hotov')}</td>
                  <td>{Object.values(s.data.stats).reduce((n, st) => n + st.stepHints, 0) || '–'}</td>
                  {#if guarded.length}
                    <td>{guarded.map((a) => fmtStairs(stairsOf(s, a.numeral))).join(' · ')}</td>
                  {/if}
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
        <p class="lead small">
          {tr('Strážce schodů: otázky trefené napoprvé při prvním průchodu schody do patra (ukáže, co vydrželo přes přestávku). V závorce je počet průchodů, když jich bylo víc. Pomlčka: na schodech zatím žádné odpovědi, nebo přeskočené otázky.')}
          {#if stairsLine}<br />{tr`Třída: ${stairsLine}.`}{/if}
        </p>

        <h2>{tr('Komnaty')}</h2>
        <p class="lead">
          {tr`Nedokončili: komnatu otevřeli a zatím ji nedokončili, i když ji třeba právě hráli, když skončila hodina. Pokus je každý vstup do komnaty i nový začátek tlačítkem Znovu. Zvýrazněné komnaty dělají třídě potíže. Rozhoduje podíl studentů, kteří do komnaty vstoupili, ne průměr, který zkreslí jeden student: ukázku kroku chtěl aspoň každý třetí, aspoň každý třetí komnatu otevřel aspoň dvakrát a nedokončil, nebo aspoň každý pátý měl ${RETRIES} a více pokusů bez dokončení. Vždy jde aspoň o dva studenty. Pod názvem zvýrazněné komnaty stojí proč.`}
        </p>
        <p class="lead small">
          {tr('Ukázky kroku: průměr na studenta, který do komnaty vstoupil, a pod ním kolik studentů ukázku chtělo. Kroky nad ideál: průměr na jedno dokončení a kolik studentů z těch, kdo komnatu dokončili, šlo nad ideál. Chyby v kvízu: průměr na jedno dokončení.')}
        </p>
        <div class="scroll">
          <table class="rooms">
            <thead>
              <tr>
                <th scope="col">{tr('Komnata')}</th>
                <th scope="col">{tr('Prošlo')}</th>
                <th scope="col">{tr('Nedokončili')}</th>
                <th scope="col">{tr('Opakované pokusy')}<span class="sub">{tr`${RETRIES} a více bez dokončení`}</span></th>
                <th scope="col">{tr('Ukázky kroku')}<span class="sub">{tr('průměr · studentů')}</span></th>
                <th scope="col">{tr('Kroky nad ideál')}<span class="sub">{tr('průměr · studentů')}</span></th>
                <th scope="col">{tr('Ø chyb v kvízu')}</th>
              </tr>
            </thead>
            <tbody>
              {#each rooms as r (r.level.id)}
                {#if r.reached > 0}
                  {@const why = troubleNotes(r)}
                  <tr class:trouble={why.length > 0}>
                    <th scope="row">
                      <span class="room"><Glyph value={actOf(r.level.id).glyphBase + roomNumber(r.level.id)} size={18} /> {r.level.id} {r.level.title}</span>
                      {#if why.length}<span class="why">{tr`Potíže: ${why.join('; ')}`}</span>{/if}
                    </th>
                    <td>{r.solved} / {students.length}</td>
                    <td>{r.unfinished || '–'}</td>
                    <td>{r.retried ? tr`${r.retried} z ${r.reached}` : '–'}</td>
                    <td>
                      {fmt(r.stepHints)}{#if r.hinted}<span class="share">{tr`${r.hinted} z ${r.reached}`}</span>{/if}
                    </td>
                    <td>
                      {fmt(r.extra)}{#if r.overPar}<span class="share">{tr`${r.overPar} z ${r.finishers}`}</span>{/if}
                    </td>
                    <td>{fmt(r.quizMistakes)}</td>
                  </tr>
                {/if}
              {/each}
            </tbody>
          </table>
        </div>
        <p class="lead small">
          {tr`Do komnat, které tu chybí, zatím nikdo nevstoupil. Statistiky se sbírají od verze s přehledem třídy, výsledky Strážce schodů od verze 0.4.6; starší soubory ukážou jen hotové komnaty (${plural(students.length, 'soubor', 'soubory', 'souborů')}: ${students.length}).`}
        </p>
      {/if}
    {/if}
  </div>
</div>

<style>
  .teacher-screen {
    max-width: 1080px;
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
    padding: clamp(16px, 3vw, 32px);
    border-radius: 4px;
    color: var(--ink);
  }
  h1 {
    margin: 0 0 6px;
    font-size: var(--fs-2xl);
    color: var(--ink);
  }
  h2 {
    margin: 26px 0 8px;
    font-size: var(--fs-xl);
    color: var(--ink);
  }
  .count {
    font-family: var(--font-body);
    font-size: var(--fs-md);
    color: var(--ink-muted);
  }
  .lead,
  .note {
    margin: 0 0 12px;
    font-size: var(--fs-md);
    color: var(--ink-muted);
  }
  .small {
    margin-top: 10px;
    font-size: var(--fs-sm);
  }
  .drop {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    padding: 18px;
    border: 2px dashed rgba(92, 74, 51, 0.5);
    border-radius: 8px;
    color: var(--ink-muted);
  }
  .drop.dragging {
    border-color: var(--ink-red);
    background: rgba(143, 47, 23, 0.06);
  }
  .problem {
    margin: 8px 0 0;
    color: var(--ink-red);
    font-size: var(--fs-sm);
  }
  .scroll {
    overflow-x: auto;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--fs-sm);
  }
  th,
  td {
    padding: 7px 10px;
    border-bottom: 1px solid rgba(92, 74, 51, 0.25);
    text-align: left;
    white-space: nowrap;
  }
  thead th {
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--ink-muted);
    vertical-align: bottom;
  }
  .sub {
    display: block;
    font-family: var(--font-body);
    font-size: 0.85em;
    text-transform: none;
    letter-spacing: 0;
  }
  tbody th {
    font-weight: 700;
  }
  td.full {
    color: #2f6b3a;
    font-weight: 700;
  }
  .room {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    --umbra: rgba(61, 44, 12, 0.35);
    --lumen: #2e1f06;
  }
  tr.trouble {
    background: rgba(143, 47, 23, 0.1);
  }
  tr.trouble th {
    color: var(--ink-red);
  }
  /* Proč je komnata zvýrazněná: slovy, ne jen barvou (čtečka i tisk černobíle). */
  .why {
    display: block;
    margin-top: 2px;
    font-size: 0.9em;
    font-weight: 400;
    white-space: normal;
  }
  /* Podíl studentů pod průměrem: jeden student s mnoha ukázkami je vidět hned. */
  .share {
    display: block;
    font-size: 0.85em;
    color: var(--ink-muted);
  }
  @media print {
    .topbar,
    .drop {
      display: none;
    }
    .sheet {
      margin: 0;
      box-shadow: none;
      background: #fff;
    }
  }
</style>
