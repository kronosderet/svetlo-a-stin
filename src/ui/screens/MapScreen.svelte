<!--
  Mapa observatoře: pergamen na dřevěné desce s jedním patrem najednou. Ukazuje trasu základní cesty
  (komnaty 0 až 7 a brána patra), schody do dalšího patra (Strážce schodů), mřížku Hlubších síní
  8 až 15 a souhrn komnat a pečetí. Odtud se vstupuje do komnat, na Shrnutí patra, v učitelském
  režimu na pracovní list a přehled třídy. Kdo dohrál, má za poslední komnatou Finále svou píseň a znovu
  otevře epilog. Patro se všemi pečetěmi má zlatý rám a větu Echa. Lišta nahoře: zpět na titul, stav
  ukládání, Nastavení a Kodex. Otevírá ji titul (Pokračovat) a návrat z komnat a ostatních obrazovek; nemá props.
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import Glyph from '../Glyph.svelte';
  import Icon from '../Icon.svelte';
  import Epilogue from '../song/Epilogue.svelte';
  import { fade } from 'svelte/transition';
  import { ACTS, BASIC_PATH, GATE, LEVELS, actOf, advancedRooms, basicRooms, floorName, gateOf, isFinale, roomNumber } from '../../content/levels';
  import { GOLD_LINES, floorTally, goldOf } from '../../content/ending';
  import { go, openKodex, ui } from '../../game/nav.svelte.ts';
  import { isUnlocked, progress, sealCount, unseenKodex } from '../../game/progress/progress.svelte.ts';
  import { settings } from '../../game/settings.svelte.ts';
  import { fileLink } from '../../game/progress/progressLink.svelte.ts';
  import { toHex } from '../../core/bits';
  import { tr } from '../../i18n';

  /** Tři pečetě komnaty v pořadí, v jakém se kreslí u uzlu. */
  const SEALS = ['solved', 'skill', 'pure'] as const;

  /** Komnata čeká na hráče: je odemčená, ale ještě ji neotevřel. */
  const open = (id: string) => !progress.levels[id] && isUnlocked(id);
  /** Nejbližší neotevřená komnata na základní cestě (napříč patry). */
  const basicNext = $derived(BASIC_PATH.find((l) => open(l.id))?.id ?? null);
  /**
   * Zobrazené patro: to s naposledy hranou komnatou (po bráně patra tak hráč hned vidí otevřené
   * Hlubší síně), po návratu odjinud naposledy prohlížené, jinak patro nejbližší komnaty.
   */
  // untrack: počáteční patro se spočítá jednou při otevření mapy. ui.lastRoom se tu zároveň
  // vynuluje, aby další návrat na mapu odjinud nepřepnul patro podle staré komnaty.
  let shown = $state(
    untrack(() => {
      const from = ui.lastRoom;
      ui.lastRoom = null;
      if (from && LEVELS.some((l) => l.id === from)) return ACTS.indexOf(actOf(from));
      if (ui.mapAct !== null) return ui.mapAct;
      return ACTS.indexOf(actOf(basicNext ?? LEVELS.find((l) => open(l.id))?.id ?? LEVELS[LEVELS.length - 1].id));
    }),
  );
  // Prohlížené patro si pamatuje nav: mapa se k němu vrátí i po Shrnutí, pracovním listu nebo přehledu třídy.
  $effect(() => {
    ui.mapAct = shown;
  });
  /** Nejbližší komnata, která čeká na otevření: na základní cestě, a když je hotová, v Hlubších síních tohoto patra. */
  const nextId = $derived(
    basicNext ?? ACTS[shown].levels.find((l) => open(l.id))?.id ?? LEVELS.find((l) => open(l.id))?.id ?? null,
  );

  const act = $derived(ACTS[shown]);
  /** Patro, do kterého vedou schody (null u Finále: tam cesta končí). */
  const below = $derived(ACTS[shown + 1] ?? null);
  const basic = $derived(basicRooms(act));
  const deep = $derived(advancedRooms(act));
  const done = $derived(basic.filter((l) => progress.levels[l.id]).length);
  const deepDone = $derived(deep.filter((l) => progress.levels[l.id]).length);
  /** Brána patra je otevřená: schody vedou dál a Hlubší síně se otevřely. */
  const actDone = $derived(!!progress.levels[gateOf(act)]);
  /**
   * První Hlubší síň zobrazeného patra, do které jde vstoupit: razítko Vstoupit dostane i ona (vedle
   * schodů Jít dál), i když další komnata základní cesty leží v jiném patře.
   */
  const deepNext = $derived(actDone ? (deep.find((l) => open(l.id))?.id ?? null) : null);
  const roomIds = $derived(act.levels.map((l) => l.id));
  /** Místa pro Hlubší síně 8–15; komnaty, které prototyp ještě nemá, jsou zapečetěné. */
  const deepSlots = $derived(
    Array.from({ length: 8 }, (_, k) => {
      const n = GATE + 1 + k;
      return { n, level: deep.find((l) => roomNumber(l.id) === n) ?? null };
    }),
  );
  /** Píseň, kterou hráč napsal Srdci: na mapě Finále je za poslední komnatou a otevře epilog. */
  const song = $derived(isFinale(act) && actDone && progress.song?.length ? progress.song : null);
  const songText = $derived(song?.map((c) => toHex(c, 2)).join(' ') ?? '');
  let epilogue = $state(false);
  /** Zlatá patra: všechny pečetě základní cesty, nebo celého patra. */
  const golds = $derived(ACTS.map((a) => goldOf(floorTally(a, progress.levels, progress.kodex))));
  const gold = $derived(golds[shown]);
  /** Uzly na trase: komnaty a na konci schodiště do dalšího patra, ve Finále hráčova píseň. */
  const stops = $derived(basic.length + (below || song ? 1 : 0));
  /** Další komnata leží na trase tohoto patra: trasa pak dosáhne do půli cesty k ní. */
  const actNext = $derived(basic.some((l) => l.id === nextId));
  /** Jak daleko vede červená trasa (podíl výšky cesty). */
  const routeShare = $derived(Math.min(1, (done + (actNext ? 0.5 : 0)) / Math.max(1, stops - 1)));
  /** Násobič délek animací: 0 při omezeném pohybu. */
  const m = $derived(settings.reducedMotion ? 0 : 1);
  /** Po Řeči glyfů umí hráč číslo komnaty přečíst i šestnáctkově. */
  const hexKnown = $derived(progress.kodex.includes('glyf'));

  /** Patro jde zobrazit, jakmile je odemčená jeho první komnata. */
  function floorOpen(k: number): boolean {
    return isUnlocked(ACTS[k].levels[0].id);
  }

  /** Popisek uzlu pro čtečku: číslo, název a stav komnaty, který jinak nese jen vzhled. */
  function nodeLabel(id: string, title: string): string {
    const rec = progress.levels[id];
    if (!isUnlocked(id)) return tr`${id} ${title}, zamčeno`;
    if (!rec) return tr`${id} ${title}, neprozkoumáno`;
    const n = SEALS.filter((s) => rec.seals[s]).length;
    return tr`${id} ${title}, otevřeno, pečetě ${n} ze 3`;
  }
</script>

<div class="map">
  <header class="topbar centered">
    <button type="button" class="icon-btn" onclick={() => go({ name: 'title' })} aria-label={tr('Na úvodní obrazovku')}>
      <Icon name="back" />
    </button>
    <span class="place carved hide-xs">{tr('Observatoř Světla a Stínu')}</span>
    <span class="spacer-xs" aria-hidden="true"></span>
    <div class="tools">
      {#if settings.teacher}
        <button type="button" class="icon-btn" onclick={() => go({ name: 'teacher' })} aria-label={tr('Přehled třídy')} title={tr('Přehled třídy')}>
          <Icon name="teacher" />
        </button>
      {/if}
      <!-- Značka ukládání: zelená = postup se průběžně ukládá do souboru, okrová = jen v prohlížeči. -->
      <button
        type="button"
        class="icon-btn save-state"
        class:linked={!!fileLink.name}
        onclick={() => (ui.settingsOpen = true)}
        aria-label={fileLink.name ? tr`Postup se ukládá do souboru ${fileLink.name}` : tr('Postup je jen v tomto prohlížeči. Ulož si ho do souboru.')}
        title={fileLink.name ? tr`Ukládá se do souboru ${fileLink.name}` : tr('Postup je jen v tomto prohlížeči')}
      >
        <Icon name="save" />
        <span class="state-dot" aria-hidden="true"></span>
      </button>
      <button type="button" class="icon-btn" onclick={() => (ui.settingsOpen = true)} aria-label={tr('Nastavení')} title={tr('Nastavení')}>
        <Icon name="settings" />
      </button>
      <button type="button" class="btn btn-ghost kodex-btn" onclick={() => openKodex()}>
        <Icon name="book" /> <span class="hide-narrow">{tr('Kodex')}</span>
        {#if unseenKodex().length > 0}<span class="new-dot" aria-label={tr('nové záznamy')}></span>{/if}
      </button>
    </div>
  </header>

  <!-- Mapa badatele na pergamenu, připíchnutá na dřevěné desce. -->
  <div class="board wood">
    <div class="sheet parchment" class:gold={!!gold} class:full={gold === 'all'}>
      <span class="pin tl" aria-hidden="true"></span>
      <span class="pin tr" aria-hidden="true"></span>
      <!-- Kompas ukazuje první písmeno severu. Samotné „S“ se do slovníku nehodí: přeložilo by i písmena úloh. -->
      <svg class="compass" viewBox="-50 -50 100 100" aria-hidden="true">
        <circle r="44" />
        <circle r="36" />
        <path d="M0 -46 L7 0 L0 46 L-7 0Z M-46 0 L0 -7 L46 0 L0 7Z" />
        <text y="-31" text-anchor="middle">{tr('Sever')[0]}</text>
      </svg>

      {#if ACTS.length > 1}
        <div class="floors" role="group" aria-label={tr('Patra observatoře')}>
          {#each ACTS as a, k (a.numeral)}
            <button
              type="button"
              class="floor"
              class:active={k === shown}
              aria-pressed={k === shown}
              disabled={!floorOpen(k)}
              onclick={() => (shown = k)}
              aria-label={`${floorName(a)}${floorOpen(k) ? '' : tr(', zamčeno')}${golds[k] ? (golds[k] === 'all' ? tr(', všechny pečetě') : tr(', všechny pečetě základní cesty')) : ''}`}
            >
              {#if !floorOpen(k)}<Icon name="lock" size={14} />{:else if golds[k]}<span class="star"><Icon name="hint" size={14} /></span>{/if}
              {#if isFinale(a)}<span class="word">{tr('Finále')}</span><span class="short">{a.numeral}</span>{:else}<span class="word">{tr('Patro')}&nbsp;</span>{a.numeral}{/if}
            </button>
          {/each}
        </div>
      {/if}

      {#key shown}
      <div class="floor-sheet" in:fade={{ duration: 260 * m }}>
      <section class="head">
        <p class="eyebrow">{floorName(act)} · {act.theme}</p>
        <h1>{act.title}</h1>
        <p class="stats">
          <span>{tr`${done} / ${basic.length} komnat`}</span>
          {#if deep.length}
            <span class="sep" aria-hidden="true">·</span>
            <span>{tr`Hlubší síně ${deepDone} / ${deep.length}`}</span>
          {/if}
          <span class="sep" aria-hidden="true">·</span>
          <span>{tr`${sealCount(roomIds)} / ${roomIds.length * 3} pečetí`}</span>
        </p>
        {#if gold}<p class="praise"><span class="star" aria-hidden="true"><Icon name="hint" size={16} /></span> {GOLD_LINES[gold]} <cite>{tr('Echo')}</cite></p>{/if}
        <button type="button" class="summary-btn" onclick={() => go({ name: 'summary', act: shown })}>
          <Icon name="print" size={16} /> {isFinale(act) ? tr('Shrnutí Finále') : tr('Shrnutí patra')}
        </button>
        {#if settings.teacher}
          <!-- Učitel: krátký test bez hry na papír, s klíčem odpovědí. -->
          <button type="button" class="summary-btn" onclick={() => go({ name: 'worksheet', act: shown })}>
            <Icon name="print" size={16} /> {tr('Pracovní list')}
          </button>
        {/if}
      </section>

      <ol class="path" style:--route={routeShare}>
        {#each basic as l (l.id)}
          {@const unlocked = isUnlocked(l.id)}
          {@const rec = progress.levels[l.id]}
          <li class="node" class:done={!!rec} class:current={l.id === nextId} class:locked={!unlocked}>
            <button
              type="button"
              class="node-btn"
              disabled={!unlocked}
              onclick={() => go({ name: 'level', id: l.id })}
              aria-label={nodeLabel(l.id, l.title)}
            >
              <span class="medallion">
                {#if unlocked}
                  <Glyph value={act.glyphBase + roomNumber(l.id)} size={32} />
                  {#if hexKnown}<span class="hex" aria-hidden="true">{toHex(roomNumber(l.id))}</span>{/if}
                {:else}
                  <Icon name="lock" size={20} />
                {/if}
              </span>
              <span class="info">
                <span class="code">{l.id}</span>
                <span class="name">{l.title}</span>
                <span class="seals" aria-hidden="true">
                  {#each SEALS as s (s)}<span class="s" class:on={rec?.seals[s]}></span>{/each}
                </span>
              </span>
              {#if l.id === nextId}<span class="go">{tr('Vstoupit')}</span>{/if}
            </button>
          </li>
        {/each}
        {#if below}
          <!-- Schody do dalšího patra nebo k Finále -->
          <li class="node upcoming" class:locked={!actDone} class:done={actDone}>
            <button
              type="button"
              class="node-btn"
              disabled={!actDone}
              onclick={() => go({ name: 'stairs', act: shown + 1 })}
              aria-label={`${isFinale(below) ? tr('Schody k Finále') : tr`Schody do patra ${below.numeral}`}: ${below.title}${actDone ? '' : tr(', zatím zavřeno')}`}
            >
              <span class="medallion stairs" aria-hidden="true">
                <svg viewBox="0 0 32 32">
                  <path d="M4 27h7v-6h6v-6h6V9h5" />
                </svg>
              </span>
              <span class="info">
                <span class="code">{floorName(below)} · {below.theme}</span>
                <span class="name">{below.title}</span>
                <span class="soon">{actDone ? tr('schody jsou volné') : tr('otevře se po bráně patra')}</span>
              </span>
              {#if actDone}<span class="go">{tr('Jít dál')}</span>{/if}
            </button>
          </li>
        {:else if song}
          <!-- Za poslední komnatou zní hráčova píseň: znovu otevře epilog. -->
          <li class="node done">
            <button type="button" class="node-btn" onclick={() => (epilogue = true)} aria-label={tr`Srdce zpívá: ${songText}. Otevřít epilog.`}>
              <span class="medallion heart" aria-hidden="true"><Icon name="heart" size={30} /></span>
              <span class="info">
                <span class="code">{songText}</span>
                <span class="name">{tr('Srdce zpívá')}</span>
                <span class="soon">{tr('tvoje píseň a konec příběhu')}</span>
              </span>
              <span class="go">{tr('Poslouchat')}</span>
            </button>
          </li>
        {/if}
      </ol>

      <!-- Hlubší síně: nepovinné komnaty 8–15, glyf má rozsvícenou i horní stranu. Finále je nemá. -->
      {#if !isFinale(act)}
      <section class="deep" aria-labelledby="deep-title">
        <h2 id="deep-title" class="deep-title">{tr('Hlubší síně')}</h2>
        <p class="deep-note">
          {actDone
            ? tr('Nepovinné komnaty pro zvídavé. Na dveřích svítí i čtvrtá strana glyfu.')
            : tr`Nepovinné komnaty pro zvídavé. Otevřou se po bráně patra (komnata ${GATE}).`}
        </p>
        <ol class="deep-grid">
          {#each deepSlots as slot (slot.n)}
            {#if slot.level}
              {@const l = slot.level}
              {@const unlocked = isUnlocked(l.id)}
              {@const rec = progress.levels[l.id]}
              <li class="node small" class:done={!!rec} class:current={l.id === nextId} class:locked={!unlocked}>
                <button
                  type="button"
                  class="node-btn"
                  disabled={!unlocked}
                  onclick={() => go({ name: 'level', id: l.id })}
                  aria-label={nodeLabel(l.id, l.title)}
                >
                  <span class="medallion">
                    {#if unlocked}
                      <Glyph value={act.glyphBase + slot.n} size={26} />
                      {#if hexKnown}<span class="hex" aria-hidden="true">{toHex(slot.n)}</span>{/if}
                    {:else}
                      <Icon name="lock" size={17} />
                    {/if}
                  </span>
                  <span class="info">
                    <span class="code">{l.id}</span>
                    <span class="name">{l.title}</span>
                    <span class="seals" aria-hidden="true">
                      {#each SEALS as s (s)}<span class="s" class:on={rec?.seals[s]}></span>{/each}
                    </span>
                  </span>
                  {#if l.id === nextId || l.id === deepNext}<span class="go">{tr('Vstoupit')}</span>{/if}
                </button>
              </li>
            {:else}
              <li class="node small sealed">
                <div class="node-btn">
                  <span class="medallion" aria-hidden="true"><Glyph value={act.glyphBase + slot.n} size={26} /></span>
                  <span class="info">
                    <span class="code">{act.numeral}-{slot.n}</span>
                    <span class="name">{tr('Zapečetěná síň')}</span>
                    <span class="soon">{tr('v prototypu zatím spí')}</span>
                  </span>
                </div>
              </li>
            {/if}
          {/each}
        </ol>
      </section>
      {/if}
      </div>
      {/key}
    </div>
  </div>
</div>

{#if epilogue && song}<Epilogue {song} onMap={() => (epilogue = false)} />{/if}

<style>
  .map {
    max-width: 900px;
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
  .kodex-btn {
    position: relative;
    padding: 0 14px;
  }
  .save-state {
    position: relative;
  }
  .state-dot {
    position: absolute;
    top: 8px;
    right: 8px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--warn);
    box-shadow: 0 0 6px rgba(240, 149, 122, 0.6);
  }
  .save-state.linked .state-dot {
    background: var(--ok);
    box-shadow: 0 0 6px rgba(127, 207, 180, 0.6);
  }
  .summary-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 10px;
    padding: 4px 12px;
    border: 1.5px solid var(--ink-muted);
    border-radius: 4px;
    background: transparent;
    font-family: var(--font-body);
    font-size: var(--fs-sm);
    font-weight: 700;
    color: var(--ink-muted);
    cursor: pointer;
  }
  .summary-btn:hover {
    border-color: var(--ink-red);
    color: var(--ink-red);
  }
  /* Šestnáctkový znak komnaty (po Řeči glyfů) */
  .hex {
    position: absolute;
    right: -4px;
    bottom: -4px;
    display: grid;
    place-items: center;
    min-width: 20px;
    height: 20px;
    padding: 0 4px;
    border-radius: 10px;
    background: var(--parchment);
    border: 1.5px solid var(--brass-edge);
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 700;
    color: #2e1f06;
  }
  .kodex-btn .new-dot {
    position: absolute;
    top: 7px;
    right: 7px;
  }

  .board {
    margin-top: 22px;
    padding: clamp(10px, 2.4vw, 22px);
    border-radius: 8px;
    box-shadow:
      inset 0 1px 0 rgba(255, 210, 150, 0.2),
      inset 0 -3px 0 rgba(0, 0, 0, 0.45),
      0 20px 50px rgba(0, 0, 0, 0.55);
  }
  .sheet {
    position: relative;
    padding: clamp(18px, 4vw, 34px) clamp(14px, 4vw, 40px) 36px;
    border-radius: 3px;
    transform: rotate(-0.4deg);
  }
  /* Zlaté patro: rám kolem listu, u celého patra dvojitý. Totéž říká hvězda v záložce a věta Echa. */
  .sheet.gold {
    outline: 4px solid var(--brass);
    outline-offset: -9px;
  }
  .sheet.full {
    outline: 9px double var(--brass);
    outline-offset: -14px;
  }
  .star {
    display: inline-flex;
    color: #8a5f10;
  }
  .praise {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 2px 8px;
    margin: 10px auto 0;
    max-width: 34em;
    font-family: var(--font-serif);
    font-style: italic;
    font-size: var(--fs-lg);
    line-height: 1.3;
    color: var(--ink);
  }
  .praise cite {
    font-family: var(--font-display);
    font-style: normal;
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--ink-red);
  }
  .pin {
    position: absolute;
    top: 12px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--nail);
    box-shadow: 0 2px 2px rgba(0, 0, 0, 0.5);
  }
  .pin.tl {
    left: 12px;
  }
  .pin.tr {
    right: 12px;
  }
  /* Dole: nahoře by střelka procházela nápisem poslední záložky pater. */
  .compass {
    position: absolute;
    bottom: 18px;
    pointer-events: none;
    right: 26px;
    width: 64px;
    height: 64px;
    opacity: 0.5;
  }
  .compass circle,
  .compass path {
    fill: none;
    stroke: var(--ink-muted);
    stroke-width: 1.5;
  }
  .compass text {
    font-family: var(--font-display);
    font-size: 11px;
    font-weight: 700;
    fill: var(--ink-muted);
  }

  .head {
    margin-bottom: 26px;
    text-align: center;
  }
  /* Přepínač pater: záložky vlepené do mapy */
  .floors {
    display: flex;
    justify-content: center;
    gap: 8px;
    margin: 0 0 18px;
  }
  .floor {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 44px;
    padding: 0 16px;
    border: 1.5px solid var(--ink-muted);
    border-radius: 4px;
    background: transparent;
    font-family: var(--font-body);
    font-size: var(--fs-md);
    font-weight: 700;
    color: var(--ink-muted);
    cursor: pointer;
  }
  .floor:hover:not(:disabled) {
    background: rgba(92, 74, 51, 0.1);
  }
  /* Na úzkém telefonu zbude z „Finále“ jen F, jako z „Patro V“ jen V. */
  .floor .short {
    display: none;
  }
  .floor.active {
    border-color: var(--ink-red);
    background: rgba(143, 47, 23, 0.08);
    color: var(--ink-red);
  }
  /* Zamčené patro: čárkovaný rámeček a zámek, ne průhlednost, ať jde název přečíst. */
  .floor:disabled {
    border-style: dashed;
    border-color: rgba(92, 74, 51, 0.55);
    cursor: default;
  }
  .head .eyebrow {
    color: var(--ink-muted);
  }
  h1 {
    margin: 6px 0 8px;
    font-size: clamp(var(--fs-2xl), 5vw, 2.5rem);
    color: var(--ink);
  }
  .stats {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 2px 10px;
    margin: 0;
    font-family: var(--font-body);
    font-style: italic;
    font-size: var(--fs-md);
    color: var(--ink-muted);
  }

  .path {
    position: relative;
    max-width: 540px;
    margin: 0 auto;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  /* Trasa: prozkoumaná část červeným inkoustem, zbytek tužkou */
  .path::before {
    content: '';
    position: absolute;
    left: 35px;
    top: 34px;
    bottom: 34px;
    width: 3px;
    background: linear-gradient(
      var(--ink-red) 0,
      var(--ink-red) calc(var(--route) * 100%),
      rgba(92, 74, 51, 0.45) calc(var(--route) * 100%)
    );
    mask-image: repeating-linear-gradient(180deg, #000 0 9px, transparent 9px 16px);
  }
  .node-btn {
    position: relative;
    display: flex;
    align-items: center;
    gap: 16px;
    width: 100%;
    padding: 6px 12px 6px 6px;
    border: 1px solid transparent;
    border-radius: 6px;
    background: transparent;
    color: var(--ink);
    text-align: left;
    cursor: pointer;
    transition:
      background var(--t-fast),
      border-color var(--t-fast);
  }
  button.node-btn:hover:not(:disabled) {
    background: rgba(92, 74, 51, 0.1);
    border-color: rgba(92, 74, 51, 0.3);
  }
  .node-btn:disabled {
    cursor: default;
  }
  .medallion {
    position: relative;
    z-index: 1;
    flex: none;
    display: grid;
    place-items: center;
    width: 60px;
    height: 60px;
    border-radius: 50%;
    border: 2px solid var(--ink-muted);
    background: var(--parchment);
    color: var(--ink-muted);
  }
  .done .medallion {
    border-color: var(--brass-edge);
    background: var(--medal);
    box-shadow: 0 2px 3px rgba(60, 40, 10, 0.4);
    --umbra: rgba(61, 44, 12, 0.35);
    --lumen: #2e1f06;
  }
  .current .medallion {
    border: 2.5px solid var(--ink-red);
  }
  .current .medallion::after {
    /* „tady“ – červený inkoustový kroužek */
    content: '';
    position: absolute;
    inset: -8px;
    border: 2px dashed var(--ink-red);
    border-radius: 50%;
    animation: spin 20s linear infinite;
  }
  .info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }
  .code {
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    font-weight: 700;
    color: var(--ink-red);
  }
  .name {
    font-family: var(--font-display);
    font-size: var(--fs-lg);
    font-weight: 700;
    line-height: 1.1;
    color: var(--ink);
  }
  .seals {
    display: flex;
    gap: 7px;
    margin-top: 5px;
  }
  .s {
    width: 10px;
    height: 10px;
    transform: rotate(45deg);
    border: 1.5px solid var(--ink-muted);
  }
  .s.on {
    background: var(--medal);
    border-color: var(--brass-edge);
  }
  /* Razítko „Vstoupit“ */
  .go {
    padding: 4px 12px;
    border: 2px solid var(--ink-red);
    border-radius: 4px;
    font-family: var(--font-display);
    font-size: var(--fs-sm);
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-red);
    transform: rotate(-5deg);
  }
  /* Zamčená komnata: že je zamčená, říká zámek a prázdné pečetě. Název jen světlejším inkoustem (8 : 1). */
  .locked .name {
    color: #4a3a26;
  }
  .locked .code {
    color: var(--ink-muted);
  }
  .upcoming .code {
    color: var(--ink-muted);
  }
  .stairs svg {
    width: 30px;
    height: 30px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .done .stairs,
  .done .heart {
    color: #2e1f06;
  }
  .soon {
    font-family: var(--font-body);
    font-style: italic;
    font-size: var(--fs-sm);
    color: var(--ink-muted);
  }
  .stats span {
    white-space: nowrap;
  }
  /* Hlubší síně: menší uzly ve dvou sloupcích pod hlavní cestou */
  .deep {
    max-width: 640px;
    margin: 30px auto 0;
    padding-top: 22px;
    border-top: 1.5px dashed rgba(92, 74, 51, 0.45);
  }
  .deep-title {
    margin: 0;
    text-align: center;
    font-size: var(--fs-xl);
    color: var(--ink);
  }
  .deep-note {
    margin: 4px 0 16px;
    text-align: center;
    font-family: var(--font-body);
    font-style: italic;
    font-size: var(--fs-md);
    color: var(--ink-muted);
  }
  .deep-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4px 14px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .small .node-btn {
    gap: 12px;
  }
  .small .medallion {
    width: 46px;
    height: 46px;
  }
  .small .name {
    font-size: var(--fs-base);
  }
  .small .go {
    padding: 3px 8px;
    font-size: var(--fs-xs);
  }
  .sealed {
    opacity: 0.55;
  }
  .sealed .medallion {
    border-style: dashed;
  }
  .sealed .name {
    font-weight: 400;
    font-style: italic;
  }
  .spacer-xs {
    display: none;
  }
  .floor {
    white-space: nowrap;
  }
  /* Kompas jen na široké mapě: na užší by dole ležel přes poslední síně. Do 919 px, protože posuvník
     prohlížeče ubere mapě dalších 15 px. */
  @media (max-width: 919px) {
    .compass {
      display: none;
    }
  }
  /*
   * Širší obrazovka: celé patro najednou. Trasa se vine po listu (pět komnat doprava, ohyb a zpátky doleva ke
   * schodům), Hlubší síně jsou pod ní ve čtyřech sloupcích. Pořadí v kódu i pro Tab zůstává, mění se jen místa.
   */
  @media (min-width: 1000px) {
    .map {
      max-width: 1180px;
      padding-bottom: 16px;
    }
    .board {
      margin-top: 8px;
      padding: 12px;
    }
    .sheet {
      padding: 14px 34px 16px;
      transform: none;
    }
    .pin {
      top: 9px;
    }
    .compass {
      display: none;
    }
    .floors {
      margin-bottom: 8px;
    }
    .floor {
      min-height: 38px;
    }
    /* Hlava patra na jednom řádku: název vlevo, čísla a tlačítka vpravo, věta Echa pod nimi. */
    .head {
      display: grid;
      grid-template-columns: 1fr auto auto;
      align-items: center;
      column-gap: 18px;
      margin-bottom: 10px;
      padding-bottom: 8px;
      border-bottom: 1.5px dashed rgba(92, 74, 51, 0.45);
      text-align: left;
    }
    .head .eyebrow {
      grid-area: 1 / 1;
    }
    h1 {
      grid-area: 2 / 1;
      margin: 0;
      font-size: 2rem;
    }
    .stats {
      grid-area: 1 / 2 / 3 / 3;
    }
    .summary-btn {
      grid-row: 1 / 3;
      margin-top: 0;
    }
    .praise {
      grid-area: 3 / 1 / 4 / 4;
      justify-content: flex-start;
      max-width: none;
      margin: 6px 0 0;
    }
    .path {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 8px 0;
      max-width: none;
    }
    .path::before {
      display: none;
    }
    .path > .node {
      position: relative;
    }
    .path > .node:nth-child(6) {
      grid-area: 2 / 5;
    }
    .path > .node:nth-child(7) {
      grid-area: 2 / 4;
    }
    .path > .node:nth-child(8) {
      grid-area: 2 / 3;
    }
    .path > .node:nth-child(9) {
      grid-area: 2 / 1 / 3 / 3;
    }
    .path .node-btn {
      flex-direction: column;
      gap: 5px;
      padding: 5px 4px 4px;
      text-align: center;
    }
    .path .info {
      align-items: center;
    }
    .path .name {
      font-size: 1.0625rem;
    }
    .path .code {
      font-size: 13px;
    }
    .path .medallion {
      width: 54px;
      height: 54px;
    }
    /* Inkoustová spojnice od předchozí komnaty: červená = projitá, tužka = neprozkoumaná. */
    .path > .node::before {
      content: '';
      position: absolute;
      top: 31px;
      height: 0;
      border-top: 3px dashed rgba(92, 74, 51, 0.45);
    }
    .path > .node.done::before,
    .path > .node.current::before {
      border-color: var(--ink-red);
    }
    .path > .node:nth-child(1)::before {
      display: none;
    }
    .path > .node:nth-child(-n + 5)::before {
      right: calc(50% + 36px);
      width: calc(100% - 72px);
    }
    .path > .node:nth-child(n + 7)::before {
      left: calc(50% + 36px);
      width: calc(100% - 72px);
    }
    .path > .node:nth-child(9)::before {
      width: calc(75% - 72px);
    }
    /* Ohyb na konci řady */
    .path > .node:nth-child(6)::before {
      top: auto;
      bottom: calc(100% - 31px);
      left: calc(50% + 40px);
      width: calc(50% - 42px);
      height: calc(100% + 5px);
      border: 3px dashed rgba(92, 74, 51, 0.45);
      border-left: 0;
      border-radius: 0 40px 40px 0;
    }
    .path > .node.done:nth-child(6)::before,
    .path > .node.current:nth-child(6)::before {
      border-color: var(--ink-red);
    }
    /* Razítko vpravo od medailonu; v posledním sloupci vlevo, ať nepřečnívá přes rám. */
    .path .go {
      position: absolute;
      top: 2px;
      left: calc(50% + 29px);
      padding: 2px 6px;
      background: var(--parchment);
      font-size: 13px;
      letter-spacing: 0.04em;
    }
    .path > .node:nth-child(5) .go,
    .path > .node:nth-child(6) .go {
      right: calc(50% + 29px);
      left: auto;
    }
    .deep {
      display: grid;
      grid-template-columns: auto 1fr;
      align-items: baseline;
      column-gap: 16px;
      max-width: none;
      margin-top: 8px;
      padding-top: 8px;
    }
    .deep-title {
      text-align: left;
      font-size: var(--fs-base);
    }
    .deep-note {
      margin: 0;
      text-align: left;
      font-size: var(--fs-sm);
    }
    .deep-grid {
      grid-column: 1 / -1;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0 8px;
      margin-top: 2px;
    }
    .small .medallion {
      width: 38px;
      height: 38px;
    }
    .small .node-btn {
      gap: 10px;
      padding: 4px;
    }
    .small .name {
      font-size: 0.9375rem;
    }
    .small .code {
      font-size: var(--fs-xs);
    }
    .small .seals {
      margin-top: 3px;
    }
    /* Razítko vedle kódu komnaty: u pravého kraje by zakrylo konec názvu. */
    .small .go {
      position: absolute;
      top: -3px;
      left: 112px;
      padding: 0 6px;
      background: var(--parchment);
      line-height: 1.25;
      transform: rotate(-2deg);
    }
  }
  /* Tablet na šířku: záložky zůstanou velké pro prst. */
  @media (min-width: 1000px) and (pointer: coarse) {
    .floor {
      min-height: 44px;
    }
  }
  /* Velký monitor: větší medailony a písmo, ať mapa vyplní, co má k dispozici. */
  @media (min-width: 1600px) and (min-height: 860px) {
    .map {
      max-width: 1440px;
    }
    .sheet {
      padding: 22px 48px 26px;
    }
    .head {
      margin-bottom: 20px;
      padding-bottom: 14px;
    }
    h1 {
      font-size: 2.5rem;
    }
    .path {
      row-gap: 22px;
    }
    .path .name {
      font-size: var(--fs-lg);
    }
    .path .code {
      font-size: var(--fs-sm);
    }
    .deep {
      margin-top: 20px;
      padding-top: 16px;
    }
    .deep-title {
      font-size: var(--fs-xl);
    }
    .deep-note {
      font-size: var(--fs-md);
    }
    .deep-grid {
      row-gap: 8px;
      margin-top: 8px;
    }
    .small .medallion {
      width: 46px;
      height: 46px;
    }
    .small .name {
      font-size: var(--fs-base);
    }
    .small .go {
      left: 122px;
    }
  }
  /* Ve dvou úzkých sloupcích by razítko Vstoupit zakrylo konec názvu Hlubší síně. */
  @media (max-width: 740px) {
    .deep-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  @media (max-width: 560px) {
    /* Statistika pod sebou: oddělovač by jinak mohl začínat řádek. */
    .stats {
      flex-direction: column;
      align-items: center;
      gap: 0;
    }
    .stats .sep {
      display: none;
    }
    .name {
      font-size: var(--fs-base);
    }
  }
  /* Telefon a menší tablet: šest záložek se slovem „Patro“ by přeteklo přes kraj mapy, stačí římská číslice. */
  @media (max-width: 819px) {
    .floors {
      gap: 6px;
    }
    .floor {
      min-width: 48px;
      justify-content: center;
      padding: 0 10px;
    }
    .floor .word {
      display: none;
    }
    .floor .short {
      display: inline;
    }
  }
  /* Malý telefon: na liště jen ikony, razítko u komnaty užší, ať nezakryje konec názvu. */
  @media (max-width: 420px) {
    /* Šest záložek se zámkem nebo hvězdou se vejde na pergamen. */
    .floors {
      gap: 4px;
    }
    .floor {
      gap: 2px;
      min-width: 44px;
      padding: 0 2px;
    }
    .spacer-xs {
      display: block;
      flex: 1;
    }
    .node-btn {
      gap: 10px;
      padding-right: 6px;
    }
    .go {
      padding: 3px 6px;
      font-size: var(--fs-xs);
      letter-spacing: 0.04em;
    }
  }
</style>
