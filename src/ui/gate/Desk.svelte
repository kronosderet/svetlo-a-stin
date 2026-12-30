<!--
  Deska komnaty Deska zákona (game.kind 'table'): obvod z run (Board) a vedle pravdivostní tabulka.
  Při vyplňování (fill) hráč rozsvěcí lampy v řádcích a desku potvrdí; při poznávání (identify) je
  runa v obvodu pod závojem a hráč ji podle hotové tabulky vybere z nabídky run pod deskou.
  Obvod ukazuje kombinaci řádku, který hráč vybere; s veilLamp je lampa zahalená, ať desku neopíše.
  Props: game (stav TableGame), pulse (každá změna přehraje záblesk po splněném kroku).
  Použití: Level.svelte (deska komnaty Deska zákona).
-->
<script lang="ts">
  import { fly } from 'svelte/transition';
  import Board from './Board.svelte';
  import RuneIcon from './RuneIcon.svelte';
  import Pips from '../Pips.svelte';
  import Quiz from '../altar/Quiz.svelte';
  import { isBitSet } from '../../core/bits';
  import { inputBit, type Rune } from '../../core/logic';
  import { rowsOf, tableOf } from '../../core/puzzles/table';
  import { RUNE_KODEX, RUNE_MODERN, RUNE_NAME } from '../../content/runes';
  import { progress } from '../../game/progress/progress.svelte.ts';
  import { settings } from '../../game/settings.svelte.ts';
  import { deskRowWords } from '../../game/words/stepWords';
  import type { TableGame } from '../../game/archetypes/tableGame.svelte.ts';
  import { tr } from '../../i18n';

  let { game, pulse }: { game: TableGame; pulse: number } = $props();

  const level = $derived(game.level);
  const cfg = $derived(level.config);
  const view = $derived(game.view);
  const task = $derived(view.task);
  const circuit = $derived(task.circuit);
  const n = $derived(circuit.inputs.length);
  const rows = $derived(Array.from({ length: rowsOf(task) }, (_, r) => r));
  /** Správná tabulka obvodu: lampa v každém řádku. */
  const answer = $derived(tableOf(task));
  /** Číslice 0/1 místo ● a ○ a moderní značky run (po překladu v Kodexu, nebo podle nastavení). */
  const modern = $derived(level.presentation.showDigits || settings.alwaysDigits);
  const fill = $derived(task.mode === 'fill');
  const hint = $derived(game.hintTarget);
  /** Násobič délky animací: při omezeném pohybu 0. */
  const m = $derived(settings.reducedMotion ? 0 : 1);

  /** Svítí lampa v řádku r? Při vyplňování podle hráče, při poznávání je deska hotová. */
  const lit = (r: number) => (fill ? isBitSet(view.cells, r) : answer[r] === 1);
  /** Řádek slovy pro čtečku: „A 1, B 0“. */
  const rowLabel = (r: number) => circuit.inputs.map((name, i) => `${name} ${inputBit(r, i, n)}`).join(', ');

  /** Moderní značka runy se ukáže, až ji Kodex přeloží (nebo když hráč chce vždy moderní zápis). */
  const translated = (r: Rune) => !!RUNE_MODERN[r] && (settings.alwaysDigits || progress.kodex.includes(RUNE_KODEX[r] ?? ''));

  /**
   * Obvod ukazuje kombinaci vstupů, kterou si hráč vybere: kliknutím na řádek desky (i na jeho buňku),
   * krystaly vstupů v obvodu, nebo klávesnicí. Najetí myší na řádek jeho kombinaci jen ukáže, po odjetí
   * se obvod vrátí na vybraný řádek. Sám se nepřepíná: hráč desku prochází svým tempem.
   */
  let selected = $state(0);
  let preview: number | null = $state(null);
  const shownRow = $derived(preview ?? selected);
  /** Hlášení výběru pro čtečku: kterou kombinaci obvod ukazuje a co dělá jeho lampa (H-III-26). */
  let rowSpeech = $state('');

  // Nová úloha (void task je jen závislost efektu): výběr zpět na první řádek, staré hlášení pryč.
  $effect(() => {
    void task;
    selected = 0;
    preview = null;
    rowSpeech = '';
  });

  /** Lampa obvodu ve vybraném řádku, jak ji vidí oko (stejně jako lampVeiled u Board): pod závojem nic neprozradí. */
  function sayRow(r: number) {
    const veiledLamp = fill && !!level.presentation.veilLamp && game.playing;
    const text = deskRowWords(circuit.inputs, r, veiledLamp ? null : answer[r]);
    // Stejný text by živá oblast podruhé neohlásila: mezera navíc ho odliší.
    rowSpeech = rowSpeech === text ? `${text} ` : text;
  }

  /** Krystal vstupu v obvodu přepne svůj bit ve vybraném řádku (A je nejvyšší bit). */
  function toggleInput(i: number) {
    selected ^= 1 << (n - 1 - i);
    preview = null;
    sayRow(selected);
  }

  /** Výběr řádku kliknutím, fokusem nebo šipkou: obvod ukáže jeho kombinaci a čtečka ji ohlásí. */
  function choose(r: number) {
    // Dotek na buňku už vybraného řádku obvod nemění: hlášení by jen přehlušilo hlášku buňky.
    if (r !== selected || !rowSpeech) sayRow(r);
    selected = r;
    preview = null;
  }

  /** Klávesnice: šipky nahoru a dolů posouvají výběr po řádcích desky (fokus jde s ním). */
  function rowKey(e: KeyboardEvent, r: number) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const next = Math.max(0, Math.min(rows.length - 1, r + (e.key === 'ArrowDown' ? 1 : -1)));
    choose(next);
    const row = (e.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLElement>('.drow:not(.head)')[next];
    (row?.querySelector<HTMLElement>('button') ?? row)?.focus();
  }
</script>

<div class="desk-room" class:fills={fill}>
  <!-- Záblesk po splněném kroku: key blok ho při každé změně pulse přehraje znovu. -->
  {#key pulse}
    {#if pulse > 0}<div class="pulse" aria-hidden="true"></div>{/if}
  {/key}

  <header class="task">
    <p class="task-text carved">{level.presentation.task}</p>
    <Pips total={cfg.tasks.length} done={game.state.step} />
  </header>

  <div class="work">
    <!-- Obvod jen ukazuje, runy se neosazují. Při poznávání jsou runy pod závojem, dokud se deska
         neodhalí (view.revealed); lampa pod závojem jen během hry, po vyřešení se ukáže. -->
    {#key task}
      <div class="board-wrap" in:fly={{ y: -12, duration: 360 * m }}>
        <Board
          {circuit}
          inputs={shownRow}
          runes={{}}
          canPlace={false}
          {modern}
          veiled={!fill && !view.revealed}
          lampVeiled={fill && !!level.presentation.veilLamp && game.playing}
          canToggle
          onInput={toggleInput}
        />
      </div>
    {/key}

    <div class="side" class:fill>
      <p class="side-title carved">{tr('Deska zákona')}</p>
      <p class="desk-note">{tr('Vyber řádek a obvod ukáže jeho kombinaci.')}</p>
      <!-- Jen pro čtečku: hlášení vybraného řádku (sayRow). -->
      <p class="visually-hidden" aria-live="polite">{rowSpeech}</p>
      <div class="desk stone" role="table" aria-label={tr('Deska zákona')}>
        <div class="drow head" role="row">
          <span role="columnheader" class="rowno" title={tr('Řádek desky je dvojkové číslo: 10 = 2')}>#</span>
          {#each circuit.inputs as name (name)}<span role="columnheader">{name}</span>{/each}
          <span role="columnheader">{tr('lampa')}</span>
        </div>
        <!-- Řádek desky: klik nebo fokus ho vybere, najetí myší (ne prstem) ho jen ukáže. Při vyplňování
             se fokus drží na tlačítku lampy uvnitř, proto řádek sám není v pořadí Tabu. -->
        {#each rows as r (r)}
          <div
            class="drow"
            class:wrong={view.wrongRow === r}
            class:now={shownRow === r}
            role="row"
            tabindex={fill ? -1 : 0}
            onclick={() => choose(r)}
            onkeydown={(e) => rowKey(e, r)}
            onpointerenter={(e) => e.pointerType === 'mouse' && (preview = r)}
            onpointerleave={() => (preview = null)}
            onfocusin={() => choose(r)}
          >
            <!-- Řádek je dvojkové číslo ze vstupů (řádek 10 = 2): čtení z Předsíně se vrací. -->
            <span class="rowno" role="cell" aria-label={tr`řádek ${r}`}>{r}</span>
            {#each circuit.inputs as name, i (name)}
              <span class="bit" class:one={inputBit(r, i, n) === 1} role="cell">{modern ? inputBit(r, i, n) : inputBit(r, i, n) ? '●' : '○'}</span>
            {/each}
            <span role="cell">
              {#if fill}
                <button
                  type="button"
                  class="cell"
                  class:on={lit(r)}
                  class:hl={hint && 'row' in hint && hint.row === r}
                  disabled={!game.playing && !(game.free && fill)}
                  aria-pressed={lit(r)}
                  aria-label={tr`${rowLabel(r)}: lampa ${lit(r) ? tr('svítí') : tr('mlčí')}${hint && 'row' in hint && hint.row === r ? tr(', ukázka kroku') : ''}`}
                  onclick={() => game.toggleCell(r)}
                ></button>
              {:else}
                <span class="cell static" class:on={lit(r)} role="img" aria-label={tr`lampa ${lit(r) ? tr('svítí') : tr('mlčí')}`}></span>
              {/if}
            </span>
          </div>
        {/each}
      </div>

      {#if game.phase === 'play' && fill}
        <button type="button" class="btn btn-primary btn-lg" onclick={() => game.confirm()} disabled={!game.playing}>{tr('Potvrdit')}</button>
      {/if}
    </div>
  </div>

  {#if game.phase === 'play' && task.mode === 'identify'}
    <!-- Runy k výběru pod celou deskou: celá Zahrada jich má sedm. -->
    <div class="pick">
          <p class="side-title carved">{tr('Která runa je pod závojem?')}</p>
          <div class="choices" class:many={task.choices.length > 5} role="group" aria-label={tr('Runy')}>
            {#each task.choices as rune (rune)}
              <button
                type="button"
                class="choice"
                class:wrong={view.wrongPicks.includes(rune)}
                class:hl={hint && 'rune' in hint && hint.rune === rune}
                disabled={!game.playing || view.wrongPicks.includes(rune)}
                aria-label={hint && 'rune' in hint && hint.rune === rune ? tr`${RUNE_NAME[rune]}, ukázka kroku` : undefined}
                onclick={() => game.pick(rune)}
              >
                <RuneIcon {rune} size={28} />
                <span>{RUNE_NAME[rune]}{#if translated(rune)}{' '}<span class="modern">· {RUNE_MODERN[rune]}</span>{/if}</span>
              </button>
            {/each}
          </div>
    </div>
  {/if}

  {#if game.phase === 'quiz' && game.question}
    {#key game.quizIndex}
      <Quiz {game} />
    {/key}
  {/if}
</div>

<style>
  .desk-room {
    position: relative;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: clamp(10px, 2vh, 20px);
  }
  /* Záblesk přesahuje desku do stran a nechytá kliknutí. */
  .pulse {
    position: absolute;
    inset: -10%;
    pointer-events: none;
    background: radial-gradient(ellipse, rgba(255, 214, 140, 0.22), transparent 65%);
    animation: pulse 700ms ease-out forwards;
  }
  @keyframes pulse {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }
  .task {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    text-align: center;
  }
  .task-text {
    margin: 0;
    font-size: var(--fs-base);
    color: var(--text-muted);
  }
  .work {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 24px 40px;
    width: 100%;
  }
  .board-wrap {
    flex: 0 1 520px;
    min-width: 0;
    display: flex;
    justify-content: flex-start;
    overflow-x: auto;
    padding: 14px 0 24px;
  }
  .side {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
  .side-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .desk {
    /* Výška řádku. S mezerou pod ním je to i výška dotykové plochy lampy (.cell::before). */
    --row: 40px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 8px 12px;
    /* Tmavší kámen pod číslicemi: světlá místa textury by z nul a hlaviček udělala nečitelnou šeď (KS-21). */
    box-shadow:
      inset 0 0 0 240px rgba(12, 9, 6, 0.5),
      0 12px 32px rgba(0, 0, 0, 0.5);
  }
  .drow {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 44px;
    align-items: center;
    justify-items: center;
    min-height: var(--row);
    border-radius: 6px;
  }
  /* Číslo řádku: malé a tlumené, ať neruší čtení vstupů. */
  .rowno {
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  .drow.head .rowno {
    font-family: var(--font-mono);
  }
  /* Vybraný řádek má světlejší podklad, na něm by tlumené číslo i nula zanikly (KS-21). */
  .drow.now .rowno,
  .drow.now .bit:not(.one) {
    color: var(--text);
  }
  .drow.head {
    min-height: 26px;
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .desk-note {
    margin: -4px 0 2px;
    max-width: 26ch;
    font-size: var(--fs-sm);
    color: var(--text-muted);
    text-align: center;
  }
  .drow[role='row']:not(.head) {
    cursor: pointer;
  }
  /* Bez obrysu fokusu: fokus řádek vybere a ten má zvýraznění .now. */
  .drow {
    outline: none;
    transition: background var(--t-fast);
  }
  /* Řádek, jehož kombinaci právě ukazuje obvod. */
  .drow.now {
    background: rgba(255, 217, 138, 0.12);
    box-shadow: inset 0 0 0 1px rgba(255, 217, 138, 0.35);
  }
  .drow.wrong {
    background: rgba(240, 149, 122, 0.22);
    box-shadow: inset 0 0 0 1px var(--warn);
  }
  .bit {
    font-family: var(--font-mono);
    font-weight: 700;
    color: var(--text-muted);
  }
  .bit.one {
    color: var(--lumen);
  }
  .cell {
    position: relative;
    display: block;
    width: 30px;
    height: 30px;
    padding: 0;
    border-radius: 50%;
    border: 2px solid #5c4214;
    background: radial-gradient(circle at 40% 35%, #3a3026, #15100b 70%);
    box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.8);
    cursor: pointer;
  }
  /* Dotyková plocha: celá šířka sloupce a výška řádku i s mezerou, takže se sousední lampy nepřekryjí.
     Vzhled lampy se nemění. */
  button.cell::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 44px;
    height: calc(var(--row) + 2px);
    transform: translate(-50%, -50%);
  }
  .cell:disabled,
  .cell.static {
    cursor: default;
  }
  .cell.on {
    background: radial-gradient(circle at 40% 35%, #fff6d8, #ffd27a 45%, #c98a2a 80%);
    box-shadow: 0 0 10px rgba(255, 210, 130, 0.8);
  }
  .pick {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }
  .choices {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    max-width: 480px;
  }
  .choice {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 4px 12px 4px 8px;
    border: 1px solid rgba(255, 236, 200, 0.18);
    border-radius: 8px;
    background: linear-gradient(160deg, #5a4f42, #3c342b);
    font: inherit;
    font-weight: 700;
    color: var(--text);
    cursor: pointer;
  }
  /* Celá Zahrada (sedm run): menší kameny, ať se vejdou do dvou řad. */
  .choices.many {
    max-width: 620px;
    gap: 6px;
  }
  .many .choice {
    min-height: 36px;
    padding: 2px 10px 2px 6px;
    font-size: var(--fs-sm);
  }
  .choice:hover:not(:disabled) {
    border-color: var(--lumen);
  }
  .choice.wrong {
    opacity: 0.45;
    text-decoration: line-through;
  }
  .modern {
    font-family: var(--font-mono);
    color: var(--lumen);
  }
  /* Telefon: těsnější tlačítka, ať i s moderní značkou nepřibude řada. */
  @media (max-width: 560px) {
    .choices {
      gap: 6px;
    }
    .choice {
      gap: 6px;
      padding-inline: 6px 10px;
    }
    .many .choice {
      padding-inline: 5px 8px;
    }
  }
  .hl {
    outline: 3px solid var(--ok);
    outline-offset: 3px;
  }
  /* Nízká obrazovka (1366 × 768 s lištami prohlížeče): hustší deska. */
  @media (max-height: 820px) {
    .board-wrap {
      padding: 6px 0 18px;
    }
    .desk {
      --row: 32px;
    }
    .pick {
      gap: 4px;
    }
    .many .choice {
      min-height: 34px;
    }
    .side {
      gap: 8px;
    }
  }
  /* Pro prst jsou řádky s lampami k rozsvícení tak vysoké, aby plocha lampy měla 44 × 44 px. Menší kameny
     celé Zahrady mají plochu 44 px na výšku: 36 a po čtyřech nahoře a dole, tedy půl mezery mezi řadami. */
  @media (pointer: coarse) {
    .fill .desk {
      --row: 42px;
    }
    .choices.many {
      row-gap: 8px;
    }
    .many .choice {
      position: relative;
      min-height: 36px;
    }
    .many .choice::before {
      content: '';
      position: absolute;
      inset: -5px -1px;
    }
  }
  /* Telefon: o co řádky povyrostly, to uspoří okraje kolem nich, ať Potvrdit neklesne pod trám. */
  @media (pointer: coarse) and (max-width: 560px), (pointer: coarse) and (max-height: 500px) {
    .work {
      row-gap: 14px;
    }
    .side.fill {
      gap: 4px;
    }
    .fill .desk-note {
      margin: -4px 0 0;
      line-height: 1.3;
    }
    .fill .desk {
      padding-block: 4px;
    }
    .fill .drow.head {
      min-height: 20px;
    }
  }
  /* Menší políčka jen pro myš: na dotykové obrazovce zůstávají velká pro prst. */
  @media (max-height: 820px) and (pointer: fine) {
    .cell {
      width: 26px;
      height: 26px;
    }
  }
  /* Telefon na šířku: panel vedle desky (roluje uvnitř), deska se zmenší do zbylé šířky. */
  @media (max-height: 500px) and (orientation: landscape) {
    .task-text {
      font-size: var(--fs-sm);
    }
    .work {
      flex-wrap: nowrap;
      align-items: flex-start;
      gap: 14px;
    }
    .board-wrap {
      flex: 1 1 auto;
      padding: 0;
    }
    .side {
      flex: 0 1 260px;
      max-width: min(260px, 34vw);
      max-height: calc(100dvh - 52px);
      overflow-y: auto;
    }
    /* Vyplňování: panel začíná až nahoře vedle zadání, ne pod ním. Řádky pro prst jsou vysoké a Potvrdit by
       jinak zůstalo pod trámem. */
    .desk-room.fills {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      grid-template-rows: auto 1fr;
      gap: 10px 14px;
      align-items: start;
    }
    /* Záře po splněném kroku leží přes celou desku: zarovnání na střed by ji smrsklo na nulu. */
    .fills > :global(:not(.pulse)) {
      grid-column: 1 / -1;
      justify-self: center;
    }
    .fills .work {
      display: contents;
    }
    .fills .task,
    .fills .board-wrap {
      grid-column: 1;
    }
    .fills .side {
      grid-column: 2;
      grid-row: 1 / span 2;
    }
    /* Potvrdit se vejde nad trám: vysvětlivka jde až pod něj. */
    .fill .desk-note {
      order: 1;
      margin: 2px 0 0;
    }
    .fill .btn {
      min-height: 44px;
    }
  }
  /* Telefon na šířku s lištou prohlížeče: nadpis desky ustoupí, ať je Potvrdit celé nad trámem. Tabulka se
     pro čtečku jmenuje stejně. */
  @media (max-height: 345px) and (orientation: landscape) {
    .fill .side-title {
      display: none;
    }
    .fill .desk {
      padding-block: 2px;
    }
  }
</style>
