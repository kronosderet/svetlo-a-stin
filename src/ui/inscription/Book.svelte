<!--
  Kniha znaků (V-2): tabulka ASCII, jak se tiskne dodnes. Řádek je levý glyf oktávy, sloupec pravý.
  Rozsvítí řádek, sloupec a znak, na který právě ukazují kotouče (čtení) nebo krystaly (zápis), takže
  hráč vidí, co jeho oktáva znamená. Znaky nejdou vybírat dotykem, vybírají je kotouče a krystaly.
  Háčky a čárky (V-11, utf8): v řádku C stojí odkazy na knihy C3, C4 a C5 a pod tabulkou je rejstřík
  českých písmen. Po odkazu se otevře další kniha (page) s řádky 8 až B.
  Na úzkém displeji jde sbalit do titulku a věty o znaku, na který se ukazuje. Při čtení tak začíná (folded),
  ať jsou naráz vidět krystaly i kotouče s Potvrdit (HD-20); při zápisu hráč znak v tabulce hledá, a tak je otevřená.
  Props: code (oktáva, na kterou se ukazuje), by (čím se ukazuje, pro popisek), name (co tam stojí, ve 4. pádě),
  page (další kniha, nebo null), utf8 (jsou knihy víc než jedna), folded (začít sbalená, kde na to jde).
  Použití: inscription/Inscription.svelte v komnatách s config.book.
-->
<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity';
  import Glyph from '../Glyph.svelte';
  import Icon from '../Icon.svelte';
  import { BOOK_ROWS, charOf } from '../../core/ascii';
  import { toHex } from '../../core/bits';
  import { INDEX, PAGE_ROWS, charOnPage, isLead } from '../../core/utf8';
  import { tr } from '../../i18n';

  interface Props {
    code: number;
    by: string;
    name: string;
    page?: number | null;
    utf8?: boolean;
    folded?: boolean;
  }
  let { code, by, name, page = null, utf8 = false, folded = false }: Props = $props();

  /** Úzký displej, nebo telefon na šířku: kniha stojí pod kotouči, ne vedle nich (stejná mez jako v Inscription.svelte). */
  const narrow = new MediaQuery('(max-width: 880px), (max-height: 500px)', false);
  /** Volba hráče; dokud žádná není, rozhoduje folded. */
  let choice: boolean | null = $state(null);
  const open = $derived(!narrow.current || (choice ?? !folded));

  const row = $derived(code >>> 4);
  const column = $derived(code & 15);
  const columns = Array.from({ length: 16 }, (_, k) => k);
  /** Mezera a prázdné místo na konci knihy (127) by v tabulce nebyly vidět. */
  const face = (c: number): string => {
    if (page !== null) return charOnPage(page, c) ?? '';
    if (utf8 && isLead(c)) return '▸';
    return c === 32 ? '␣' : (charOf(c) ?? '');
  };
  const rows = $derived<readonly number[]>(page !== null ? PAGE_ROWS : utf8 ? [...BOOK_ROWS, 12] : BOOK_ROWS);
  const title = $derived(page === null ? tr('Kniha znaků') : tr`Kniha ${toHex(page, 2)}`);
</script>

<div class="book parchment" class:closed={!open}>
  {#if narrow.current}
    <button type="button" class="title fold" aria-expanded={open} onclick={() => (choice = !open)}>
      {title} <span class="how">{open ? tr('zavřít') : tr('otevřít')}</span> <Icon name={open ? 'up' : 'down'} size={18} />
    </button>
  {:else}
    <p class="title">{title}</p>
  {/if}
  {#if open}
    <!-- Písmena knihy jsou obsah, ne text: překladač prohlížeče na ně nemá sahat. -->
    <table translate="no">
      <caption class="visually-hidden">{tr`${title}: řádek je levý glyf, sloupec pravý glyf`}</caption>
      <thead>
        <tr>
          <td></td>
          {#each columns as c (c)}
            <th scope="col" class:lit={c === column}><Glyph value={c} size={15} /><span>{toHex(c)}</span></th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each rows as r (r)}
          <tr class:lit={r === row}>
            <th scope="row" class:lit={r === row}><Glyph value={r} size={15} /><span>{toHex(r)}</span></th>
            {#each columns as c (c)}
              <td class:lit={c === column} class:here={r === row && c === column} aria-current={r === row && c === column ? 'true' : undefined}>{face(r * 16 + c)}</td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
    {#if utf8 && page === null}
      <!-- Rejstřík: ve které knize písmeno s háčkem nebo čárkou hledat. -->
      <ul class="index" aria-label={tr('Rejstřík písmen s háčkem a čárkou')}>
        {#each INDEX as x (x.page)}
          <li class:lit={code === x.page}><strong>▸ {toHex(x.page, 2)}</strong> {[...x.letters].join(' ')}</li>
        {/each}
      </ul>
    {/if}
  {/if}
  <!-- Čtečka slyší po každém otočení i doteku, kam v knize oktáva ukazuje. -->
  <p class="at" role="status">{tr`${by} ukazují na ${name === tr('žádný znak') ? tr('místo, kde žádný znak nestojí') : name}: řádek ${toHex(row)}, sloupec ${toHex(column)}.`}</p>
</div>

<style>
  .book {
    width: min(100%, 460px);
    padding: 12px 12px 10px;
    border-radius: 4px;
    color: var(--ink);
  }
  .title {
    margin: 0 0 6px;
    font-family: var(--font-display);
    font-size: var(--fs-md);
    font-weight: 700;
    text-align: center;
  }
  .fold {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    min-height: 44px;
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    cursor: pointer;
  }
  .fold:focus-visible {
    outline: 2px solid var(--ink-red);
    outline-offset: 2px;
  }
  .how {
    font-family: var(--font-body);
    font-size: var(--fs-sm);
    font-weight: 400;
    color: var(--ink-muted);
  }
  @media (max-width: 880px), (max-height: 500px) {
    .book {
      padding: 0 12px 8px;
    }
  }
  .closed .at {
    margin-top: 0;
  }
  /* Telefon na šířku: sbalená kniha je jediný řádek, ať se vejde pod krystaly a kotouče. */
  @media (max-height: 500px) {
    .closed {
      display: flex;
      align-items: center;
      gap: 12px;
      width: min(100%, 640px);
      padding: 0 12px;
    }
    .closed .fold {
      width: auto;
      white-space: nowrap;
    }
    .closed .at {
      flex: 1;
    }
  }
  table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-family: var(--font-mono);
    font-size: clamp(12px, 3.4vw, 16px);
    line-height: 1.55;
    text-align: center;
  }
  th,
  td {
    padding: 0;
    border-radius: 3px;
  }
  th {
    font-size: 11px;
    font-weight: 700;
    line-height: 1.1;
    color: var(--ink-muted);
  }
  th :global(svg) {
    display: block;
    margin: 0 auto 1px;
  }
  th span {
    display: block;
  }
  /* Hlavička řádku má glyf a číslici vedle sebe, ať řádky zůstanou nízké. */
  tbody th {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2px;
    height: 1.55em;
    font-size: 11px;
  }
  tbody th :global(svg) {
    margin: 0;
    width: 12px;
  }
  /* Glyf na pergamenu: svítící strany tmavým inkoustem, ne zlatě. */
  th :global(path),
  th :global(circle) {
    stroke: rgba(92, 74, 51, 0.35);
  }
  th :global(path.lit) {
    stroke: var(--ink-red);
    filter: none;
  }
  th :global(circle) {
    display: none;
  }
  tr.lit td,
  td.lit {
    background: rgba(162, 92, 30, 0.14);
  }
  th.lit {
    color: var(--ink-red);
  }
  /* Znak, na který oktáva ukazuje: rámeček a tučné písmo, ne jen barva. */
  td.here {
    background: rgba(162, 92, 30, 0.34);
    outline: 2px solid var(--ink-red);
    font-weight: 700;
  }
  .index {
    margin: 8px 0 0;
    padding: 6px 0 0;
    border-top: 1px solid rgba(92, 74, 51, 0.35);
    list-style: none;
    font-family: var(--font-mono);
    font-size: clamp(11px, 3.1vw, 14px);
  }
  .index li {
    padding: 2px 6px;
    border-radius: 3px;
  }
  .index li.lit {
    background: rgba(162, 92, 30, 0.24);
    font-weight: 700;
  }
  .at {
    margin: 8px 0 0;
    font-size: var(--fs-sm);
    text-align: center;
    color: var(--ink-muted);
  }
</style>
