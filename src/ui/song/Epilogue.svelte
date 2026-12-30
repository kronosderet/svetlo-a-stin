<!--
  Epilog po poslední komnatě (F-3), tři krátké obrazovky a za nimi souhrn: 1. Srdce tluče píseň, kterou hráč
  napsal, a Observatoř se patro po patru rozsvítí, 2. slova Lumenitů dostanou dnešní jména, 3. poslední věta
  Echa, pečetě, přeložený zákon a připomínka uložení. Souhrn pater s tiskem se otevírá odkazem z třetí.
  Texty a podmíněné věty (EXIL, Zář) jsou v content/ending.ts. Obsah se vejde bez posouvání, a kde ne, posouvá
  se jen on: tlačítka dole zůstanou vidět.
  Přijde sám po poslední písni místo vítězné desky a kdykoli znovu z mapy Finále.
  Props: song (hráčova píseň), onMap (na mapu; z mapy jen zavře), onBack (do otevřené komnaty, z mapy chybí),
  start (kterou obrazovkou začít; testy tak vykreslí každou).
  Použití: screens/Level.svelte, screens/MapScreen.svelte.
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  import Arrow from '../Arrow.svelte';
  import Glyph from '../Glyph.svelte';
  import Icon from '../Icon.svelte';
  import Rich from '../Rich.svelte';
  import Seal from '../Seal.svelte';
  import Chip from './Chip.svelte';
  import Heart from './Heart.svelte';
  import Tower from './Tower.svelte';
  import { autofocus, modal } from '../actions';
  import { ACTS, floorName, roomNumber } from '../../content/levels';
  import { EPILOGUE, GOLD_LINES, THREADS, floorTally, goldOf, totalTally, type FloorTally } from '../../content/ending';
  import { kodexById } from '../../content/kodex';
  import { beatAt, run } from '../../core/puzzles/song';
  import { toHex } from '../../core/bits';
  import { go, openKodex, ui } from '../../game/nav.svelte.ts';
  import { isCompleted, progress } from '../../game/progress/progress.svelte.ts';
  import { fileLink, saveToFile } from '../../game/progress/progressLink.svelte.ts';
  import { settings } from '../../game/settings.svelte.ts';
  import { plural } from '../../game/words/text';
  import * as sound from '../../audio/sound';
  import { tr } from '../../i18n';

  interface Props {
    /** Oktávy písně, kterou hráč napsal v poslední úloze. */
    song: readonly number[];
    onMap: () => void;
    /** Zpátky do otevřené komnaty; z mapy se neotevírá, tam epilog jen zavře onMap. */
    onBack?: () => void;
    start?: number;
  }

  let { song, onMap, onBack, start = 0 }: Props = $props();

  const act = ACTS[ACTS.length - 1];
  const gate = act.levels[act.levels.length - 1];
  const law = kodexById(gate.kodex ?? '');
  /** Pečetě poslední komnaty, jak je má postup: jednou získaná zůstane. */
  const seals = $derived(progress.levels[gate.id]?.seals);
  const floors = $derived(ACTS.map((a) => floorTally(a, progress.levels, progress.kodex)));
  const total = $derived(totalTally(floors, progress.kodex));
  /** Násobitel délky animací: 0 při zklidněném pohybu. */
  const m = $derived(settings.reducedMotion ? 0 : 1);

  /** Obrazovky: tři po sobě, čtvrtá (souhrn) jen odkazem. */
  const PAGES = ['heart', 'words', 'echo', 'tally'] as const;
  const STORY = 3;
  let at = $state(untrack(() => start));
  const page = $derived(PAGES[at]);
  const title = $derived({ heart: EPILOGUE.title, words: EPILOGUE.wordsTitle, echo: EPILOGUE.echoTitle, tally: tr('Patra observatoře') }[page]);
  /** Co Echo na obrazovce řekne; podmíněná věta patří tomu, kdo nitku v Hlubších síních našel. */
  const thread = (t: { room: string; line: string }) => (isCompleted(t.room) ? [t.line] : []);
  const lines = $derived(
    page === 'heart' ? EPILOGUE.heart
    : page === 'words' ? [EPILOGUE.vanished, ...thread(THREADS.exile)]
    : page === 'echo' ? [EPILOGUE.closing, ...thread(THREADS.archivist)]
    : [],
  );
  /** Další obrazovka čtečce: dialog zůstal otevřený, sama by přečetla jen tlačítko s fokusem. */
  let spoken = $state('');
  /**
   * Zavřený epilog ještě 200 ms mizí. Svelte v něm už nic nepřepočítává, takže by dotek i úder Srdce
   * pracovaly se starými hodnotami (varování derived_inert): do konce se proto nic nemění.
   */
  let leaving = false;
  function leave(how: () => void) {
    leaving = true;
    how();
  }
  /** Epilog otevřený znovu dřív, než zmizel: Svelte oživí totéž okno a autofocus se už nespustí. */
  function back(e: Event) {
    if (!leaving) return;
    leaving = false;
    (e.currentTarget as HTMLElement).querySelector<HTMLElement>('.actions .btn-primary')?.focus({ preventScroll: true });
  }
  function show(next: number) {
    if (leaving) return;
    at = next;
    spoken = [title, ...lines].join('. ').replaceAll('..', '.');
  }

  /**
   * Píseň zní dokola. Tóny jen v prvních dvou kolech, ať nepřekřičí čtení. Se zklidněným pohybem zazní totéž
   * a pak Srdce zůstane rozsvícené, jinak bije, dokud je obrazovka otevřená.
   */
  const tune = $derived(run(song));
  const BEAT_MS = 900;
  const SOUNDING = 8;
  let beat = $state(0);
  /** Hodnoty písně po úderech, bez návratů. */
  const values = $derived(Array.from({ length: 200 }, (_, k) => beatAt(tune, k)).flatMap((b) => (b?.rings ? [b.heart] : [])));
  const still = $derived(settings.reducedMotion && beat >= SOUNDING);
  const value = $derived(still ? Math.max(0, ...values) : (values[beat % 48] ?? values.at(-1) ?? 0));
  $effect(() => {
    if (page !== 'heart' || tune.end !== 'loop' || still) return;
    const timer = setInterval(() => {
      if (leaving) return;
      beat += 1;
      if (beat < SOUNDING) sound.playHeart(value);
    }, BEAT_MS);
    return () => clearInterval(timer);
  });

  /** Jedna cesta patra: celá základní cesta je hotová věc, ne zlomek. */
  const mainText = (f: FloorTally): string =>
    f.main.done === f.main.rooms ? tr`základní cesta celá · ${f.main.seals} / ${f.main.sealsMax} pečetí` : tr`${f.main.done} / ${f.main.rooms} komnat · ${f.main.seals} / ${f.main.sealsMax} pečetí`;
  const deepText = (f: FloorTally): string =>
    !f.deep ? '' : f.deep.done ? tr`Hlubší síně ${f.deep.done} / ${f.deep.rooms} · ${f.deep.seals} ${plural(f.deep.seals, 'pečeť', 'pečetě', 'pečetí')}` : tr`Hlubší síně ${0} / ${f.deep.rooms}`;

  /** Escape epilog opustí: do otevřené komnaty, z mapy zpátky na ni. */
  function onKey(e: KeyboardEvent) {
    // Fokus skočí na hlavní tlačítko: podržený Enter by hned stiskl i to další.
    if (e.repeat && e.key === 'Enter') {
      e.preventDefault();
      return;
    }
    // Kodex a Nastavení leží nad epilogem a Escape si berou samy (proto onkeydowncapture: tady jsou ještě otevřené).
    if (e.key === 'Escape' && !ui.kodexOpen && !ui.settingsOpen) {
      e.preventDefault();
      leave(onBack ?? onMap);
    }
  }
</script>

<svelte:window onkeydowncapture={onKey} />

<div class="wrap" transition:fade={{ duration: 200 * m }} onintrostart={back} onoutrostart={() => (leaving = true)}>
  <div class="scrim" aria-hidden="true"></div>
  <div class="rays" aria-hidden="true"></div>

  <div class="card panel" role="dialog" aria-modal="true" aria-labelledby="ep-title" aria-describedby="ep-lines" use:modal in:fly={{ y: 40, duration: 500 * m, delay: 100 * m }}>
    <header>
      <p class="eyebrow carved">{at < STORY ? `${act.title} · ${at + 1} / ${STORY}` : act.title}</p>
      <h2 id="ep-title" class="inlaid">{title}</h2>
    </header>

    {#key page}
      <div class="content" class:last={page === 'echo'} in:fade={{ duration: 300 * m }}>
        {#if page === 'heart'}
          <div class="stage">
            <div class="beating">
              <Heart {value} beat={beat + 1} light={4} />
              <p class="song">{tr`Tvoje píseň: ${song.map((c) => toHex(c, 2)).join(' ')}`}</p>
            </div>
            <Tower />
          </div>
        {/if}

        {#if lines.length}
          <blockquote class="quote" id="ep-lines">
            {#each lines as l, k (k)}<p>{l}</p>{/each}
            <cite>{tr('Echo')}</cite>
          </blockquote>
        {/if}

        {#if page === 'heart' && song.length === 2}
          <p class="note">{EPILOGUE.shortest}</p>
        {:else if page === 'words'}
          <section class="today parchment" aria-label={tr('Slova Lumenitů a jejich dnešní jména')}>
            <figure>
              <span class="pair" aria-hidden="true"><Glyph value={act.glyphBase + roomNumber(gate.id)} size={56} /><Arrow label={tr('se překládá jako')} /></span>
              <Chip />
              <figcaption>{tr('Srdce v řeči glyfů a Srdce dnes: čip procesoru.')}</figcaption>
            </figure>
            <ul class="words">
              {#each EPILOGUE.words as [old, now] (old)}
                <li><strong class="ancient">{old}</strong> <Arrow label={tr('se překládá jako')} /> <strong>{now}</strong></li>
              {/each}
            </ul>
          </section>
          <p class="pocket">{EPILOGUE.pocket}</p>
        {:else if page === 'echo'}
          <div class="seals">
            <Seal earned={!!seals?.solved} title={tr('Pečeť brány')} caption={tr('Srdce zpívá')} icon="diamond" delay={300} />
            <Seal earned={!!seals?.skill} title={tr('Pečeť přesnosti')} caption={tr('dva řádky a nic navíc')} icon="star" delay={600} />
            <Seal earned={!!seals?.pure} title={tr('Pečeť odvahy')} caption={tr('bez ukázky kroku')} icon="drop" delay={900} />
          </div>
          {#if law}
            <div class="law parchment">
              <Glyph value={law.glyph} size={30} />
              <p><span class="small">{tr('Kodex přeložil')}</span> <span><strong class="ancient"><Rich text={law.ancientName} /></strong> <Arrow label={tr('se překládá jako')} /> <strong><Rich text={law.modernName} /></strong></span></p>
              <button type="button" class="link-btn ink" onclick={() => openKodex(law.id)}>{tr('Otevřít Kodex')}</button>
            </div>
          {/if}
          <!-- Vítězná deska tu není, a tak připomene uložení postupu epilog: v prohlížeči školního počítače se ztratí. -->
          <p class="save">
            {#if fileLink.name}
              <span class="saved"><Icon name="check" size={16} /> {tr`Postup se průběžně ukládá do souboru ${fileLink.name}.`}</span>
            {:else}
              <button type="button" class="link-btn" onclick={() => saveToFile()}><Icon name="save" size={16} /> {tr('Ulož si postup do souboru')}</button>
            {/if}
            <button type="button" class="link-btn" onclick={() => show(STORY)}><Icon name="print" size={16} /> {tr('Souhrn pater a tisk')}</button>
          </p>
          {#if fileLink.message && !fileLink.name}<p class="note" role="status">{fileLink.message}</p>{/if}
        {:else if page === 'tally'}
          <!-- Základní cesta je hotová věc, Hlubší síně stojí zvlášť. Shrnutí otevře tisknutelný přehled zákonů. -->
          <ul class="tally parchment">
            {#each floors as f, k (f.numeral)}
              <li>
                <span class="floor">
                  <span><strong>{floorName(f)}</strong> · {f.title}{#if goldOf(f)}<span class="gold" title={GOLD_LINES[goldOf(f)!]}><Icon name="hint" size={14} /><span class="visually-hidden">{GOLD_LINES[goldOf(f)!]}</span></span>{/if}</span>
                  <span class="nums">{mainText(f)}{#if f.deep}<br />{deepText(f)}{/if}</span>
                </span>
                <button type="button" class="link-btn ink" onclick={() => go({ name: 'summary', act: k })} aria-label={`${tr('Shrnutí')}: ${floorName(f)}`}>
                  <Icon name="print" size={16} /> <span class="label">{tr('Shrnutí')}</span>
                </button>
              </li>
            {/each}
          </ul>
          <p class="note">
            {tr`Základní cesta: ${total.main.seals} / ${total.main.sealsMax} pečetí. Kodex přeložil ${total.laws} ${plural(total.laws, 'zákon', 'zákony', 'zákonů')}.`}
            {#if total.deep.done < total.deep.rooms}{tr('Hlubší síně, které ještě mlčí, počkají, až na ně přijde chuť.')}{/if}
          </p>
        {/if}
      </div>

      <footer class="actions">
        {#if at > 0}
          <button type="button" class="btn btn-ghost" onclick={() => show(at - 1)}>{tr('Předchozí')}</button>
        {/if}
        {#if onBack && (at === 0 || page === 'echo')}<button type="button" class="btn btn-ghost" onclick={() => leave(onBack)}>{tr('Zpět do komnaty')}</button>{/if}
        {#if at < STORY - 1}
          <button type="button" class="btn btn-primary" onclick={() => show(at + 1)} use:autofocus>{tr('Dál')}</button>
        {:else}
          <button type="button" class="btn btn-primary" onclick={() => leave(onMap)} use:autofocus>{tr('Zpět na mapu')}</button>
        {/if}
      </footer>
    {/key}
    <p class="visually-hidden" role="status">{spoken}</p>
  </div>
</div>

<style>
  /* Stejné patro jako vítězná deska (LevelComplete): nad komnatou, pod Kodexem a Nastavením. */
  .wrap {
    position: fixed;
    inset: 0;
    z-index: 30;
    display: grid;
    place-items: center;
    padding: 12px;
    overflow: hidden;
  }
  .scrim {
    position: fixed;
    inset: 0;
    background: rgba(5, 3, 1, 0.78);
    backdrop-filter: blur(3px);
  }
  /* Plná záře: Srdce se probudilo. */
  .rays {
    position: fixed;
    left: 50%;
    top: 50%;
    width: 160vmax;
    height: 160vmax;
    transform: translate(-50%, -50%);
    background: radial-gradient(circle, rgba(255, 206, 120, 0.42), rgba(255, 160, 70, 0.12) 32%, transparent 60%);
    animation: beat 1.8s ease-in-out infinite;
  }
  /* Karta se vejde do okna celá: když obsah ne, posouvá se jen on a tlačítka zůstanou vidět. */
  .card {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    width: min(720px, 100%);
    max-height: calc(100dvh - 24px);
    padding: 16px 0 14px;
    text-align: center;
  }
  header,
  .content,
  .actions {
    padding-inline: clamp(14px, 4vw, 32px);
  }
  h2 {
    margin: 2px 0 4px;
    font-size: clamp(1.6rem, 4.4vw, 2.2rem);
  }
  .content {
    flex: 0 1 auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    min-height: 0;
    padding-block: 10px 12px;
    overflow: hidden auto;
  }
  .stage {
    --heart: clamp(150px, 100dvh - 400px, 250px);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px 44px;
    width: 100%;
  }
  .beating {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }
  .song {
    margin: 0;
    font-family: var(--font-mono);
    font-weight: 700;
    color: var(--lumen-glow);
  }
  .quote {
    margin: 0;
    max-width: 34em;
    font-family: var(--font-serif);
    font-style: italic;
    font-size: var(--fs-lg);
    line-height: 1.35;
    color: var(--text);
  }
  .quote p {
    margin: 0 0 4px;
  }
  /* Poslední věta hry má místo jen pro sebe. */
  .last .quote {
    margin-block: 8px;
    font-size: var(--fs-xl);
  }
  cite {
    display: block;
    margin-top: 4px;
    font-family: var(--font-display);
    font-style: normal;
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--lumen);
  }
  .today {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px 40px;
    width: 100%;
    padding: 12px 16px;
    border-radius: 4px;
    color: var(--ink);
  }
  figure {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 6px 14px;
    max-width: 250px;
    margin: 0;
  }
  .pair {
    display: inline-flex;
    align-items: center;
    gap: 14px;
  }
  figcaption {
    flex-basis: 100%;
    font-size: var(--fs-sm);
    line-height: 1.35;
    color: var(--ink-muted);
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .words {
    display: grid;
    gap: 4px;
    text-align: left;
  }
  .words li {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .ancient {
    min-width: 4.2em;
    color: var(--ink-red);
  }
  .pocket {
    max-width: 34em;
    margin: 0;
    font-family: var(--font-serif);
    font-style: italic;
    font-size: var(--fs-lg);
    line-height: 1.35;
  }
  .seals {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    width: 100%;
    max-width: 560px;
  }
  .law {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    max-width: 560px;
    padding: 8px 14px;
    border-radius: 4px;
    line-height: 1.35;
    text-align: left;
  }
  .law p {
    flex: 1;
    display: flex;
    flex-direction: column;
    margin: 0;
  }
  .small {
    font-size: var(--fs-sm);
    color: var(--ink-muted);
  }
  .save {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 8px 12px;
    margin: 0;
    font-size: var(--fs-sm);
  }
  .saved {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--ok);
  }
  .note {
    max-width: 40em;
    margin: 0;
    font-size: var(--fs-sm);
    line-height: 1.4;
    color: var(--text-muted);
  }
  .tally {
    width: 100%;
    padding: 6px 16px;
    border-radius: 4px;
    text-align: left;
  }
  .tally li {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 5px 0;
    border-bottom: 1px dashed var(--line);
  }
  .tally li:last-child {
    border: 0;
  }
  .floor {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0 16px;
    line-height: 1.35;
  }
  .nums {
    font-size: var(--fs-sm);
    color: var(--ink-muted);
  }
  .gold {
    display: inline-block;
    margin-left: 6px;
    color: #8a5f10;
    vertical-align: -2px;
  }
  .link-btn {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-width: 44px;
    min-height: 44px;
    padding: 4px 12px;
    border: 1.5px solid var(--lumen);
    border-radius: 4px;
    background: transparent;
    font: inherit;
    font-size: var(--fs-sm);
    font-weight: 700;
    color: var(--lumen);
    cursor: pointer;
  }
  .link-btn:hover {
    background: rgba(255, 217, 138, 0.1);
  }
  .link-btn.ink {
    border-color: var(--ink-muted);
    color: var(--ink-muted);
  }
  .link-btn.ink:hover {
    border-color: var(--ink-red);
    color: var(--ink-red);
  }
  .actions {
    flex: none;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px 10px;
    padding-top: 10px;
    border-top: 1px solid rgba(255, 236, 200, 0.1);
  }
  @keyframes beat {
    0%,
    100% {
      opacity: 0.6;
    }
    50% {
      opacity: 1;
    }
  }
  @media (max-width: 560px) {
    .wrap {
      padding: 8px;
    }
    .card {
      max-height: calc(100dvh - 16px);
    }
    .stage {
      --heart: 148px;
      gap: 10px;
    }
    .song {
      font-size: var(--fs-sm);
    }
    .quote,
    .pocket {
      font-size: 1.125rem;
    }
    .content {
      gap: 9px;
      padding-block: 8px;
    }
    .last .quote {
      margin-block: 0;
      font-size: var(--fs-lg);
    }
    .seals :global(svg) {
      width: 54px;
      height: 54px;
      margin-bottom: 2px;
    }
    .today {
      gap: 8px 14px;
      padding: 10px;
    }
    figure {
      max-width: 118px;
    }
    .pair {
      flex-direction: column;
      gap: 4px;
    }
    figcaption {
      font-size: var(--fs-xs);
    }
    .words li {
      gap: 5px;
      font-size: var(--fs-md);
    }
    .law {
      flex-wrap: wrap;
    }
    /* Vedle řádku patra zbude jen ikona, jméno tlačítka nese aria-label. */
    .tally .label {
      display: none;
    }
    .tally {
      padding: 4px 10px;
    }
    .actions .btn {
      padding: 0 12px;
    }
  }
  /* Telefon na šířku: méně vzduchu, zbytek se posouvá pod stálými tlačítky. */
  @media (max-height: 500px) {
    .card {
      padding: 8px 0;
    }
    h2 {
      margin-bottom: 4px;
      font-size: 1.4rem;
    }
    .stage {
      --heart: 150px;
    }
    /* Věty Echa před Srdcem: pod ním by byly celé pod ohybem a hráč by je přešel. */
    .quote {
      order: -1;
    }
  }
</style>
