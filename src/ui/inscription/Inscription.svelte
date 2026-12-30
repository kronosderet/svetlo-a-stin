<!--
  Deska komnaty Nápis: řada krystalů a kamenné kotouče (Dial), kterými se nápis čte jako číslo.
  Podle směru úlohy hráč nápis čte (read: krystaly rozsvítí chrám, hráč nastaví kotouče a potvrdí),
  zapisuje (write: kamenné kolo ukáže číslo a hráč rozsvítí krystaly) nebo čte plynoucí nápis, kde
  krystaly přicházejí po jednom (stream, StreamRow). S radix 16 mluví kotouče i kolo glyfy po čtveřicích.
  S config.book (Kniha znaků, V-2) je oktáva znak: kolo ukáže písmeno, místo zápisníku stojí kniha (Book)
  a nad krystaly se skládá slovo.
  Po chybném čtení porovná nápis s tím, co by svítilo; po vyřešení kvíz a volná hra s propojenými kotouči.
  Props: game (InscriptionGame), pulse (každé zvýšení přehraje záři), onNudge (otočení kotouče).
  Použití: screens/Level.svelte (deska komnaty Nápis).
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import { fly } from 'svelte/transition';
  import CrystalRow, { type WeightState } from '../CrystalRow.svelte';
  import Disc from '../Disc.svelte';
  import Ledger from '../Ledger.svelte';
  import MiniPattern from '../MiniPattern.svelte';
  import Pips from '../Pips.svelte';
  import Quiz from '../altar/Quiz.svelte';
  import Book from './Book.svelte';
  import Dial from './Dial.svelte';
  import StreamRow from './StreamRow.svelte';
  import { letterName } from '../../core/ascii';
  import { isBitSet, maxValue, nibbles, patternWords, toBinaryString, toHex } from '../../core/bits';
  import { FX } from '../../game/fx.svelte.ts';
  import { settings } from '../../game/settings.svelte.ts';
  import { bookSpot } from '../../core/puzzles/inscription';
  import type { InscriptionGame } from '../../game/archetypes/inscriptionGame.svelte.ts';
  import { bookName, demandLabel, streamRowWords } from '../../game/words/inscriptionWords';
  import { upFirst } from '../../game/words/text';
  import { aidOn } from '../../content/types';
  import { inscriptionCrystal, inscriptionWeightOf, inscriptionWeights, presentedTask } from '../screens/level/inscriptionEvents';
  import { tr } from '../../i18n';

  /**
   * pulse: počítadlo úspěchů z Level.svelte, každá změna přehraje záři. onNudge: otočení kotouče
   * jde přes Level.svelte, který ho předá hře (game.nudge) a cvakne zvukem.
   */
  let { game, pulse, onNudge }: { game: InscriptionGame; pulse: number; onNudge: (wheel: number, delta: number) => void } =
    $props();

  const level = $derived(game.level);
  const cfg = $derived(level.config);
  const bits = $derived(cfg.bits);
  const st = $derived(game.state);
  const task = $derived(game.task);
  /** Poslední úloha zůstává vidět i po dokončení (kvíz, výsledek). */
  const shownTask = $derived(task ?? cfg.tasks[cfg.tasks.length - 1]);
  /** Nápis rozsvítil chrám (čtení i plynoucí nápis), krystaly nejdou přepnout. */
  const reading = $derived(shownTask.dir !== 'write');
  /** Plynoucí nápis během hry: svítí jen nejnovější krystal, celý nápis se ukáže až po dokončení. */
  const streaming = $derived(game.streaming);
  /** Plynoucí nápis ukazuje jen nejnovější krystal, takže svítí, když je maska právě 1. */
  const newestOn = $derived(streaming && game.mask === 1);
  /** Číslice pod krystaly: podle komnaty, nebo natrvalo z nastavení. */
  const digits = $derived(level.presentation.showDigits || settings.alwaysDigits);
  /** Hodnoty splněných úloh pro zápisník. */
  const solvedValues = $derived(cfg.tasks.slice(0, st.step).map((t) => t.value));
  /** Řeč glyfů: kotouče a brána mluví šestnáctkovými glyfy. */
  const hex = $derived(cfg.radix === 16);
  /** Číslo tak, jak ho ukazují kotouče: desítkově, nebo glyfy (jeden na kotouč). */
  const fmt = (v: number): string => (hex ? toHex(v, game.wheels) : String(v));
  /** Kniha znaků: oktáva je znak a úlohy po znacích skládají slova. */
  const book = $derived(cfg.book ?? null);
  /** Písmeno, které skládá právě řešená oktáva, a kniha, ve které se hledá. */
  const spot = $derived(bookSpot(cfg, st.step));
  /** Slovo, které se právě skládá (po poslední úloze poslední), a kolik jeho znaků už je hotových. */
  const word = $derived.by(() => {
    if (!book || !spot) return null;
    let from = 0;
    for (const [k, w] of book.words.entries()) {
      const size = [...w].length;
      if (spot.index < from + size || k === book.words.length - 1) return { text: w, done: st.complete ? size : spot.index - from };
      from += size;
    }
    return null;
  });
  /** Při čtení slovo vzniká (neznámé znaky jsou prázdné), při zápisu ho hráč vidí celé. */
  const letters = $derived(word ? [...word.text].map((ch, k) => ({ ch, done: k < word.done, now: k === word.done, hidden: reading && k >= word.done })) : []);
  /** Na co v knize ukazují kotouče (čtení) nebo krystaly (zápis, volná hra). */
  const pointed = $derived(game.reading ? st.dial : game.mask);
  /** Zadání nad deskou: zápis a plynoucí nápis mají vlastní text, takže se mění se směrem úlohy. */
  const taskText = $derived(presentedTask(level, st.step));
  /** Násobitel délky animací: 0 při zklidněném pohybu. */
  const m = $derived(settings.reducedMotion ? 0 : 1);
  /** Opory, které v komnatě postupně mizí (Čtení nápisů: nejdřív váhy, pak velikosti); váhy i natrvalo v nastavení. */
  const shownWeights = $derived(inscriptionWeights(level, st.step));
  const sizes = $derived(aidOn(level.presentation, 'sizes', st.step) ? 'weighted' : level.presentation.sizes);

  /** Čtečka (kotouče s Potvrdit): ta se při chybném čtení zatřese. */
  let readerEl: HTMLElement | undefined = $state();

  // Chybné čtení: kotouče se zaseknou a zarachotí, zámek nepovolil. Síla otřesu je v FX.dialRattle.
  $effect(() => {
    const n = st.mistakes;
    untrack(() => {
      if (!n || settings.reducedMotion || !readerEl) return;
      const s = FX.dialRattle;
      readerEl.animate(
        [
          [0, 0],
          [-10, -1],
          [9, 0.8],
          [-6, 0],
          [3, 0],
          [0, 0],
        ].map(([x, r]) => ({ transform: `translateX(${x * s}px) rotate(${r * s}deg)` })),
        { duration: 480, easing: 'ease-out' },
      );
    });
  });

  /** Glyfy se čtou po čtveřicích: pod krystaly každé čtveřice váhy 8, 4, 2, 1, stejně jako v ukázce kroku. */
  const weightOf = (i: number): number => inscriptionWeightOf(cfg, i);

  /** Váha pod krystalem: mizící opora, nebo po nápovědě 3. stupně u svítících krystalů; otazník Nápis nemá. */
  function weightState(i: number): WeightState {
    if (shownWeights) return 'known';
    return game.hintWeights && isBitSet(game.mask, i) ? 'known' : 'hidden';
  }

  function words(mask: number): string {
    return digits ? toBinaryString(mask, bits) : patternWords(mask, bits);
  }

  /** Krystal pro čtečku jako v hlášení po doteku: zprava, s váhou, když je pod krystalem vidět. */
  function crystalLabel(i: number): string {
    const name = inscriptionCrystal(cfg, i, weightState(i) === 'known');
    return reading ? tr`Nápis, ${name}: ${isBitSet(game.mask, i) ? tr('světlo') : tr('stín')}` : upFirst(name);
  }
</script>

<div class="inscription" class:with-ledger={level.presentation.ledger} class:with-book={!!book} class:writes={!reading}>
  {#key pulse}
    {#if pulse > 0}<div class="pulse" aria-hidden="true"></div>{/if}
  {/key}

  <section class="main">
    <header class="task">
      <p class="task-text carved">{taskText}</p>
      <!-- Zápis: kamenné kolo ukazuje číslo, které má hráč rozsvítit (při čtení je číslo úkolem hráče). -->
      {#if !reading}
        <div class="side">
          <Disc
            value={task ? (spot ? spot.char : fmt(task.value)) : null}
            glyphs={task && hex && !book ? nibbles(task.value, bits) : null}
            letter={!!book}
            turn={st.step * 60}
            label={demandLabel(level.id)}
          />
        </div>
      {/if}
      <Pips total={cfg.tasks.length} done={st.step} />
      {#if word}
        <p class="word">
          <span class="visually-hidden">{tr('Slovo:')} {letters.map((l) => (l.hidden ? tr('neznámý znak') : letterName(l.ch))).join(', ')}</span>
          {#each letters as l, k (k)}<span class="letter" class:done={l.done} class:now={l.now} aria-hidden="true">{l.hidden ? '·' : l.ch}</span>{/each}
        </p>
      {/if}
    </header>

    <!-- Při čtení krystaly rozsvítí chrám: jsou zasazené ve stěně a nejdou přepnout. -->
    <div class="wall" class:reading>
      {#if reading}<span class="wall-label carved">{streaming ? tr('Plynoucí nápis') : tr('Nápis')}</span>{/if}
      {#if streaming}
        <StreamRow
          passed={st.passed}
          on={newestOn}
          {digits}
          label={streamRowWords(st.passed, newestOn)}
          newestLabel={tr`Nový krystal: ${newestOn ? tr('světlo') : tr('stín')}`}
        />
      {:else}
        <CrystalRow
          {bits}
          mask={game.mask}
          {weightState}
          {weightOf}
          {sizes}
          {digits}
          highlight={game.hintTarget}
          disabled={!game.writing && !game.free}
          celebrate={game.phase === 'solved'}
          label={reading ? tr`Nápis: ${words(game.mask)}` : tr('Krystaly')}
          {crystalLabel}
          onToggle={(i) => game.toggle(i)}
        />
      {/if}
    </div>

    {#if game.phase === 'quiz' && game.question}
      <!-- Každá otázka je nová instance Quiz: znovu přiletí a fokus skočí na první odpověď. -->
      {#key game.quizIndex}
        <Quiz {game} />
      {/key}
    {:else if game.reading}
      <!-- Čtení: kotouče a Potvrdit. Nápověda ke klávesnici se na úzké obrazovce (telefon) schová. -->
      <div class="reader side" bind:this={readerEl}>
        <Dial value={st.dial} wheels={game.wheels} radix={game.radix} {onNudge} />
        <button type="button" class="btn btn-primary btn-lg" onclick={() => game.confirm()}>{tr('Potvrdit')}</button>
      </div>
      <p class="keys hide-narrow">
        {hex
          ? tr('Glyf můžeš vybrat i na klávesnici (0–9 a A–F) a potvrdit klávesou Enter.')
          : tr('Číslo můžeš i napsat na klávesnici a potvrdit klávesou Enter.')}
      </p>

      {#if st.lastGuess !== null && task && streaming}
        <!-- Plynoucí nápis: porovnání by prozradilo zhaslé krystaly. Čtečka slyší totéž z hlášení. -->
        {#key st.moves}
          <div class="compare stone-inset" in:fly={{ y: 12, duration: 300 * m }}>
            <p>
              {tr`Číslo ${st.lastGuess} nezapadlo. Kotouče se vrátily ${st.passed ? tr('na váhu, která zapadla naposledy') : tr('na nulu')}.`}
            </p>
          </div>
        {/key}
      {:else if st.lastGuess !== null && task}
        {#key st.moves}
          <div class="compare stone-inset" in:fly={{ y: 12, duration: 300 * m }} role="status">
            {#if st.lastGuess > maxValue(bits)}
              <p>{tr`Číslo ${st.lastGuess} se do ${bits} krystalů nevejde. Nejvíc unesou ${maxValue(bits)}.`}</p>
            {:else}
              <p class="cmp-title">{tr`${game.wheels === 1 ? tr('Kotouč nezapadl') : tr('Kotouče nezapadly')}. Porovnej kombinace:`}</p>
              <div class="cmp-grid">
                <span class="cmp-name">{tr('nápis')}</span>
                <MiniPattern mask={task.value} {bits} size="md" {digits} label={tr`Nápis: ${words(task.value)}`} />
                <span class="cmp-name">{fmt(st.lastGuess)}</span>
                <MiniPattern mask={st.lastGuess} {bits} size="md" {digits} label={tr`${fmt(st.lastGuess)} by svítilo: ${words(st.lastGuess)}`} />
              </div>
            {/if}
          </div>
        {/key}
      {/if}
    {:else if game.free}
      <!-- Volná hra po vyřešení: kotouče a krystaly jsou propojené. -->
      <div class="reader side">
        <Dial value={game.mask} wheels={game.wheels} radix={game.radix} {onNudge} />
      </div>
      <p class="keys">{tr('Kotouče a krystaly jsou teď propojené. Zkus, jak se mění jedno s druhým.')}</p>
    {/if}
  </section>

  {#if book}
    <Book
      code={pointed}
      by={game.reading ? tr('Kotouče') : tr('Krystaly')}
      page={spot?.page ?? null}
      utf8={!!book.utf8}
      name={bookName(cfg, st.step, pointed, 'acc')}
      folded={reading}
    />
  {/if}
  {#if level.presentation.ledger}
    <Ledger
      values={solvedValues}
      {bits}
      mode={hex ? 'hex' : 'sum'}
      empty={cfg.tasks.some((t) => t.dir === 'write')
        ? tr('Zatím prázdný. Každou splněnou zkoušku si sem zapíšeš.')
        : tr('Zatím prázdný. Každý přečtený nápis si sem zapíšeš.')}
    />
  {/if}
</div>

<style>
  .inscription {
    position: relative;
    width: 100%;
    display: grid;
    gap: var(--gap);
    align-items: center;
  }
  .inscription.with-ledger {
    grid-template-columns: minmax(0, 1fr) 270px;
  }
  .inscription.with-book {
    grid-template-columns: minmax(0, 1fr) minmax(0, 440px);
    justify-items: center;
  }
  /* Slovo po znacích: hotové svítí, právě skládané má podtržení. */
  .word {
    display: flex;
    gap: 8px;
    margin: 0;
  }
  .letter {
    min-width: 0.9em;
    border-bottom: 3px solid transparent;
    font-family: var(--font-mono);
    font-size: var(--fs-xl);
    font-weight: 700;
    line-height: 1.25;
    text-align: center;
    color: var(--stone-200);
  }
  .letter.done {
    color: var(--lumen);
    text-shadow: 0 0 12px rgba(255, 210, 130, 0.6);
  }
  .letter.now {
    border-bottom-color: var(--lumen);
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
    gap: clamp(14px, 2.6vh, 26px);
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

  /* Výklenek ve zdi, do kterého chrám zasadil nápis */
  .wall {
    position: relative;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 10px 8px 8px;
    border-radius: 14px;
    transition:
      background-color var(--t-slow),
      box-shadow var(--t-slow);
  }
  .wall.reading {
    width: min(100%, 600px);
    padding: 10px 18px 12px;
    background-color: rgba(10, 7, 4, 0.35);
    box-shadow:
      inset 0 4px 14px rgba(0, 0, 0, 0.65),
      inset 0 -1px 0 rgba(255, 236, 200, 0.06),
      0 1px 0 rgba(255, 236, 200, 0.08);
  }
  .wall-label {
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--stone-200);
  }

  .reader {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 16px 22px;
  }
  .keys {
    margin: -6px 0 0;
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }

  .compare {
    width: min(440px, 100%);
    padding: 10px 16px 12px;
    text-align: center;
    color: var(--text-muted);
  }
  .compare p {
    margin: 0;
  }
  /* !important přebije .compare p (vyšší specificita), které okraje nuluje. */
  .cmp-title {
    margin-bottom: 8px !important;
  }
  .cmp-grid {
    display: inline-grid;
    grid-template-columns: auto auto;
    align-items: end;
    gap: 8px 16px;
  }
  .cmp-name {
    justify-self: end;
    font-family: var(--font-display);
    font-weight: 700;
    color: var(--text);
    font-size: var(--fs-base);
  }

  @keyframes pulse {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }

  /* Nízká široká obrazovka (1366 × 768): kotouče stojí vedle nápisu, ne pod ním. */
  @media (min-width: 900px) and (max-height: 820px) {
    .main {
      display: grid;
      grid-template-columns: minmax(0, 600px) auto;
      justify-content: center;
      align-items: center;
      justify-items: center;
      column-gap: 36px;
      row-gap: 10px;
    }
    .main > :global(*) {
      grid-column: 1 / -1;
    }
    /* Hlavička se rozpustí do mřížky .main, aby kolo zápisu i kotouče (obojí .side) stály vedle nápisu. */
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
    /* Kniha znaků: slovo stojí vedle kosočtverečků úloh. */
    .with-book .task > :global(.pips) {
      grid-column: 1;
    }
    .word {
      grid-column: 2;
      grid-row: 2;
    }
    .wall {
      grid-column: 1;
      grid-row: 3 / span 2;
    }
    .side {
      grid-column: 2;
      grid-row: 3;
    }
    /* Vyřešený zápis: propojené kotouče stojí pod kolem s číslem, ne přes ně. */
    .writes .main > .reader {
      grid-row: 4;
    }
    /* contain: delší text porovnání (hlavně anglický) sloupec neroztáhne a krystaly zůstanou na obraze. */
    .compare {
      contain: inline-size;
      grid-column: 2;
      grid-row: 4;
      width: min(360px, 100%);
      padding: 8px 12px 10px;
    }
    .keys {
      margin: 0;
    }
  }
  /* Menší tablet na šířku a zúžené okno: kniha zůstává vedle, jen Potvrdit stojí pod kotouči a porovnání
     po chybě pod nápisem i kotouči. Kniha je tak nad trámem celá i po chybném čtení. */
  @media (min-width: 900px) and (max-width: 1100px) and (min-height: 501px) and (max-height: 820px) {
    .inscription.with-book {
      gap: 16px;
    }
    /* Pevný sloupec pro kotouče: dlouhá otázka nebo zadání (hlavně anglické) by ho roztáhly na úkor krystalů. */
    .with-book .main {
      grid-template-columns: minmax(0, 1fr) 200px;
      column-gap: 14px;
      width: 100%;
    }
    .with-book .wall {
      grid-row: 3;
    }
    .with-book .wall.reading {
      padding: 8px 10px 10px;
    }
    .with-book .wall.reading :global(.crystals) {
      --crystal-w: min(44px, 17cqi);
      row-gap: 4px;
    }
    .with-book .wall.reading :global(.crystal) {
      min-width: 0;
    }
    .with-book .main > .reader {
      flex-direction: column;
      gap: 10px;
    }
    .with-book .compare {
      grid-column: 1 / -1;
      grid-row: 4;
      width: min(440px, 100%);
    }
    .with-book .keys {
      display: none;
    }
  }
  /* Tablet na šířku s lištami prohlížeče: nápis i kotouče nižší jako na telefonu, ať je vidět i porovnání. */
  @media (min-width: 900px) and (max-width: 1100px) and (min-height: 501px) and (max-height: 750px) {
    .with-book .wall-label {
      display: none;
    }
    .with-book .wall.reading {
      padding: 4px 10px;
    }
    .with-book .wall.reading :global(.crystals) {
      --crystal-w: min(34px, 17cqi);
    }
    .with-book .wall.reading :global(.crystal) {
      padding: 8px 0 2px;
    }
    .with-book .reader :global(.dial) {
      padding: 4px 16px;
    }
    .with-book .reader :global(.drum) {
      height: 78px;
    }
    .with-book .reader :global(.ghost) {
      display: none;
    }
    .with-book .compare {
      padding: 4px 12px 6px;
    }
    .with-book .cmp-title {
      margin-bottom: 4px !important;
      font-size: var(--fs-sm);
    }
    .with-book .cmp-grid {
      row-gap: 4px;
    }
  }
  @media (max-width: 880px) {
    .inscription.with-ledger {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  /* Kniha znaků na telefonu a tabletu (HD-20): krystaly i kotouče s Potvrdit jsou vidět naráz, kniha je pod nimi.
     Při čtení jsou krystaly jen k pohledu, takže smí být menší než prst a stojí v jedné řadě. Úlohy bez knihy
     (Čtení nápisů a další komnaty patra I) zůstávají, jak byly. */
  @media (max-width: 899px), (max-height: 500px) {
    .inscription.with-book {
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
    }
    .with-book .main {
      gap: 10px;
      width: 100%;
    }
    .with-book .task {
      flex-flow: row wrap;
      justify-content: center;
      gap: 6px 22px;
    }
    .with-book .task-text {
      flex-basis: 100%;
      line-height: 1.35;
    }
    /* Kolo s písmenem jen malé: totéž písmeno je podtržené ve slově. Popisek zůstane jen čtečce. */
    .with-book .side :global(.disc) {
      width: 60px;
      min-width: 0;
    }
    .with-book .side :global(.value) {
      font-size: 1.6rem;
    }
    .with-book .side :global(.demand-label) {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    .with-book .wall {
      padding: 2px 4px;
    }
    .with-book .wall-label {
      display: none;
    }
    .with-book .wall :global(.crystals) {
      --crystal-w: 33px;
      row-gap: 0;
    }
    .with-book .wall.reading {
      padding: 4px 8px;
    }
    .with-book .wall.reading :global(.crystals) {
      --per-row: 8;
      --crystal-w: min(34px, 9cqi);
      column-gap: min(12px, 1.6cqi);
    }
    .with-book .wall.reading :global(.crystals > :nth-child(5)) {
      margin-left: min(16px, 3cqi);
    }
    .with-book .wall.reading :global(.crystal) {
      min-width: 0;
      padding: 8px 0 2px;
    }
    .with-book .reader {
      flex-wrap: nowrap;
      gap: 14px;
    }
    .with-book .reader :global(.dial) {
      padding: 2px 10px;
    }
    .with-book .reader :global(.drum) {
      height: 74px;
    }
    .with-book .reader :global(.ghost) {
      display: none;
    }
    .with-book .reader :global(.nudge) {
      height: 44px;
    }
    .with-book .reader .btn {
      padding: 0 18px;
    }
    .with-book .keys {
      display: none;
    }
  }
  /* Telefon na šířku: kotouče vedle krystalů, při zápisu kniha vedle krystalů. */
  @media (max-height: 500px) and (orientation: landscape) {
    .inscription.with-book.writes {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    }
    .with-book .main {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 6px 16px;
    }
    .with-book .main > :global(*) {
      grid-column: 1 / -1;
    }
    .with-book .task {
      display: flex;
    }
    .with-book .main > .wall.reading {
      grid-column: 1;
      grid-row: auto;
      width: 100%;
    }
    .with-book .main > .reader {
      grid-column: 2;
      grid-row: auto;
    }
    /* Porovnání po chybě přes celou šířku, od 620 px obě kombinace v jednom řádku: ať se vejde nad trám. */
    .with-book .main > .compare {
      grid-column: 1 / -1;
      grid-row: auto;
      width: min(640px, 100%);
    }
  }
  /* Na nejužších telefonech se obě kombinace do jednoho řádku nevejdou (anglicky) a zůstanou pod sebou. */
  @media (min-width: 620px) and (max-height: 500px) and (orientation: landscape) {
    .with-book .cmp-grid {
      grid-template-columns: repeat(4, auto);
    }
  }
</style>
