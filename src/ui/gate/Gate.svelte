<!--
  Deska komnaty Brána: obvod z run (Board) a vedle něj panel podle úlohy. Při zkoumání (explore)
  deska objevů s vyzkoušenými kombinacemi, při osazování (slots) deska „Brána žádá“ se Zkouškou.
  V Méně je víc stojí vedle starý obvod Lumenitů, který hráč nahradí kratším, a kámen s mnoha
  runami má pod deskou nabídku run. Točité kameny (Prapečeť) mají na malém displeji pod deskou volbu
  zdrojů (SeatPick). Po vyřešení přijde místo panelu kvíz, má-li ho komnata (altar/Quiz).
  Props: game (stav GateGame), pulse (každá změna přehraje záblesk po splněném kroku).
  Použití: Level.svelte (deska komnaty Brána, game.kind 'gate').
-->
<script lang="ts">
  import { fly } from 'svelte/transition';
  import Arrow from '../Arrow.svelte';
  import Board from './Board.svelte';
  import RuneIcon from './RuneIcon.svelte';
  import SeatPick from './SeatPick.svelte';
  import { K_MIN, boardWidth } from './layout';
  import { SeatTurn } from './seatTurn.svelte.ts';
  import MiniPattern from '../MiniPattern.svelte';
  import Pips from '../Pips.svelte';
  import Quiz from '../altar/Quiz.svelte';
  import { inputBit, rowCount, type Rune } from '../../core/logic';
  import { evaluate, slotNodes, sockets } from '../../core/puzzles/gate';
  import { RUNE_KODEX, RUNE_MODERN, RUNE_NAME } from '../../content/runes';
  import { progress } from '../../game/progress/progress.svelte.ts';
  import { settings } from '../../game/settings.svelte.ts';
  import { sourceWords } from '../../game/words/stepWords';
  import type { GateGame } from '../../game/archetypes/gateGame.svelte.ts';
  import { showInside } from '../scrollable';
  import { tr } from '../../i18n';

  let { game, pulse }: { game: GateGame; pulse: number } = $props();

  const level = $derived(game.level);
  const cfg = $derived(level.config);
  const view = $derived(game.view);
  const task = $derived(view.task);
  const circuit = $derived(task.circuit);
  const n = $derived(circuit.inputs.length);
  const rows = $derived(Array.from({ length: rowCount(n) }, (_, r) => r));
  /** Číslice 0/1 místo ● a ○ a moderní značky run (po překladu v Kodexu, nebo podle nastavení). */
  const modern = $derived(level.presentation.showDigits || settings.alwaysDigits);
  const explore = $derived(task.mode === 'explore');
  /** Násobič délky animací: při omezeném pohybu 0. */
  const m = $derived(settings.reducedMotion ? 0 : 1);
  /** Ukázka kroku ve tvaru pro Board. U kamene stačí id, konkrétní runu ukáže nabídka run (pickHint). */
  const hl = $derived.by(() => {
    const h = game.hintTarget;
    if (!h) return null;
    if ('input' in h) return { input: h.input };
    return 'node' in h ? { node: h.node } : { socket: h.socket };
  });
  /** Co dělá lampa v řádku r s tím, co je teď na desce (deska objevů). */
  const lampAt = (r: number) => evaluate(circuit, view.runes, r, view.wires)[circuit.output] ?? 0;
  /** Kombinace vstupů slovy pro čtečku: „A světlo, B stín“. */
  const label = (r: number) => circuit.inputs.map((name, i) => `${name} ${inputBit(r, i, n) ? tr('světlo') : tr('stín')}`).join(', ');

  /**
   * Kámen s mnoha runami (Méně je víc má šest): pod deskou je nabídka run jako na Desce zákona,
   * ať se na dotykové obrazovce nemusí runy proklikávat dokola (E5). Dotek na kámen dál střídá
   * runy, šipka vlevo jde zpět. Nabídka patří kameni, kterého se hráč dotkl naposledy.
   */
  const MENU_FROM = 4;
  const menuSlots = $derived(explore ? [] : slotNodes(circuit).filter((g) => (g.choices?.length ?? 0) >= MENU_FROM));
  /** Kámen, kterého se hráč dotkl naposledy (id); bez dotyku patří nabídka prvnímu kameni s nabídkou. */
  let picking: string | null = $state(null);
  const pickSlot = $derived(menuSlots.find((g) => g.id === picking) ?? menuSlots[0] ?? null);
  /** Ukázka kroku míří na tuhle runu v nabídce run. */
  const pickHint = (rune: Rune) => {
    const h = game.hintTarget;
    return !!h && 'node' in h && h.node === pickSlot?.id && h.rune === rune;
  };

  /** Dotek na kámen: runa se posune o jednu a kámen s mnoha runami si přivlastní nabídku pod deskou. */
  function onSlot(id: string, back: boolean) {
    if (menuSlots.some((g) => g.id === id)) picking = id;
    game.cycleRune(id, back);
  }

  /**
   * Volba zdrojů pro točitý kámen: jen když se plocha 44 px pro prst na desku nevejde (KS-10). Patří kameni,
   * kterého se hráč dotkl naposledy, nebo na který ukazuje ukázka kroku; na začátku úlohy prvnímu.
   */
  const seats = $derived(explore ? [] : sockets(circuit));
  let cramped = $state(false);
  const turn = new SeatTurn();
  const turning = $derived(turn.in(task));
  const seatAt = $derived(Math.max(0, seats.findIndex((s) => s.key === turning)));
  const seat = $derived(cramped && (game.phase === 'play' || game.free) ? (seats[seatAt] ?? null) : null);
  const hintSeat = $derived(hl && 'socket' in hl ? hl.socket : null);
  $effect(() => {
    if (hintSeat) turn.pick(task, hintSeat);
  });
  /** Obal desky: na úzkém displeji se posune ke kameni, který nabídka nebo ukázka kroku právě ukazuje. */
  let wrapEl: HTMLElement | undefined = $state();
  $effect(() => {
    if (turning) showInside(wrapEl, `[data-seat="${turning}"]`);
  });
  /**
   * Kámen nebo krystal, na který ukázka kroku míří: deska se posune jen k nové ukázce, ne po každém tahu.
   * Točitý kámen patří i sem: turning se nezmění, když ukázka míří na kámen, kterého se hráč dotkl naposledy.
   */
  const hintSpot = $derived(!hl ? null : 'node' in hl ? hl.node : 'input' in hl ? `vstup ${hl.input}` : `zdroj ${hl.socket}`);
  $effect(() => {
    if (hintSpot) showInside(wrapEl, '.hl');
  });
  const nodeNo = (id: string) => circuit.nodes.findIndex((g) => g.id === id) + 1;
  const seatPlace = $derived(seat ? tr`${Number(seat.key.split(':')[1]) + 1}. vstup runy ${nodeNo(seat.node)}` : '');

  /** Dotek na točitý kámen: pootočí se a nabídka pod deskou patří jemu. */
  function onSocket(key: string) {
    turn.pick(task, key);
    game.cycleWire(key);
  }

  /** Moderní značka runy se ukáže, až ji Kodex přeloží (nebo když hráč chce vždy moderní zápis). */
  const translated = (r: Rune) => !!RUNE_MODERN[r] && (settings.alwaysDigits || progress.kodex.includes(RUNE_KODEX[r] ?? ''));
</script>

<div class="gate">
  <!-- Záblesk po splněném kroku: key blok ho při každé změně pulse přehraje znovu. -->
  {#key pulse}
    {#if pulse > 0}<div class="pulse" aria-hidden="true"></div>{/if}
  {/key}

  <header class="task">
    <p class="task-text carved">{task.say ?? level.presentation.task}</p>
    <Pips total={cfg.tasks.length} done={game.state.step} />
  </header>

  <div class="work">
    <div class="bench" class:with-ref={!!task.reference}>
      <!-- Nová úloha: deska se postaví znovu a přiletí shora. -->
      {#key task}
        <div class="board-wrap" bind:this={wrapEl} class:with-ref={!!task.reference} in:fly={{ y: -12, duration: 360 * m }}>
          {#if task.reference}
            <!-- Starý obvod Lumenitů: hráč ho nahradí kratším se stejnou deskou. -->
            <div class="reference" style:--least="{Math.round(boardWidth(task.reference) * K_MIN)}px">
              <p class="side-title carved">{tr`Obvod Lumenitů · ${task.reference.nodes.length} runy`}</p>
              <Board circuit={task.reference} inputs={0} runes={{}} canToggle={false} canPlace={false} {modern} staticInputs={true} />
            </div>
            <span class="arrow"><Arrow label={tr('nahraď obvodem')} /></span>
          {/if}
          <Board
            {circuit}
            inputs={view.inputs}
            runes={view.runes}
            wires={view.wires}
            canToggle={game.playing || game.free}
            canPlace={(game.playing || game.free) && !explore}
            {modern}
            highlight={hl}
            celebrate={game.phase === 'solved'}
            onInput={(i) => game.toggleInput(i)}
            picked={seat?.key ?? null}
            bind:cramped
            {onSlot}
            {onSocket}
          />
        </div>
      {/key}
      {#if seat}
        {@const h = game.hintTarget}
        <SeatPick
          at={seatAt + 1}
          total={seats.length}
          place={seatPlace}
          options={seat.choices.map((source) => ({ source, text: circuit.inputs.includes(source) ? source : String(nodeNo(source)), words: sourceWords(circuit, source) }))}
          current={view.wires[seat.key] ?? null}
          hint={h && 'socket' in h && h.socket === seat.key ? h.source : null}
          disabled={!game.playing && !game.free}
          onStep={(d) => turn.pick(task, seats[(seatAt + d + seats.length) % seats.length].key)}
          onPick={(source) => game.chooseWire(seat.key, source)}
        />
      {/if}
    </div>

    <!-- Panel vedle desky: kvíz po vyřešení, deska objevů při zkoumání, jinak deska Brány se Zkouškou. -->
    {#if game.phase === 'quiz' && game.question}
      {#key game.quizIndex}
        <Quiz {game} />
      {/key}
    {:else if explore}
      <!-- Deska objevů: každá vyzkoušená kombinace vstupů a co udělala lampa -->
      <div class="side">
        <p class="side-title carved">{tr`Vyzkoušeno ${view.tried.length} z ${rows.length}`}</p>
        <div class="registry stone" role="list" aria-label={tr('Vyzkoušené kombinace')}>
          {#each rows as r (r)}
            {@const seen = view.tried.includes(r)}
            <div class="niche stone-inset" class:found={seen} class:current={r === view.inputs} role="listitem" aria-label={seen ? tr`${label(r)}: lampa ${lampAt(r) ? tr('svítí') : tr('mlčí')}` : tr('Zatím nevyzkoušeno')}>
              {#if seen}
                <MiniPattern mask={r} bits={n} size="sm" digits={modern} />
                <span class="dot" class:on={lampAt(r) === 1} aria-hidden="true"></span>
              {:else}
                <span class="unknown carved" aria-hidden="true">?</span>
              {/if}
            </div>
          {/each}
        </div>
      </div>
    {:else}
      <!-- Deska zákona: kdy má lampa svítit. Po Zkoušce se nesedící řádky rozsvítí okrově
           a čtečka u nich slyší „nesedí“ (barva je jen pro oko). Pod závojem (Méně je víc) je
           místo lampy otazník, dokud hráč poprvé nespustí Zkoušku. -->
      <div class="side">
        <p class="side-title carved">{tr('Brána žádá')}</p>
        <div
          class="tests stone"
          role="table"
          aria-label={view.veiled ? tr('Brána žádá: deska je pod závojem, ukáže se po první Zkoušce') : tr('Brána žádá: kdy má lampa svítit')}
        >
          <div class="trow head" role="row">
            {#each circuit.inputs as name (name)}<span role="columnheader">{name}</span>{/each}
            <span role="columnheader">{tr('lampa')}</span>
          </div>
          {#each rows as r (r)}
            {@const failed = !!view.failed?.includes(r)}
            <div class="trow" class:failed class:live={r === view.inputs} role="row">
              {#each circuit.inputs as name, i (name)}
                <span class="bit" class:one={inputBit(r, i, n) === 1} role="cell">{modern ? inputBit(r, i, n) : inputBit(r, i, n) ? '●' : '○'}</span>
              {/each}
              <span role="cell"
                >{#if view.veiled}<span class="veil carved" role="img" aria-label={tr('pod závojem')}>?</span>{:else}<span
                    class="dot"
                    class:on={task.target?.[r] === 1}
                    role="img"
                    aria-label="{task.target?.[r] ? tr('svítí') : tr('mlčí')}{failed ? tr(', nesedí') : ''}"
                  ></span>{/if}</span
              >
            </div>
          {/each}
        </div>
        {#if view.veiled}<p class="veil-note" aria-hidden="true">{tr('Deska se ukáže po první Zkoušce.')}</p>{/if}
        <button
          type="button"
          class="btn btn-primary btn-lg"
          class:hl={game.hintTest}
          aria-label={game.hintTest ? tr('Zkouška, ukázka kroku') : undefined}
          onclick={() => game.test()}
          disabled={!game.playing}>{tr('Zkouška')}</button
        >
      </div>
    {/if}
  </div>

  {#if pickSlot && (game.phase === 'play' || game.free)}
    <!-- Nabídka run pro kámen s mnoha runami: pod celou deskou, jako výběr run na Desce zákona. -->
    {@const no = menuSlots.length > 1 ? ` ${menuSlots.indexOf(pickSlot) + 1}` : ''}
    <div class="pick">
      <p class="side-title carved">{tr`Runa do kamene${no}`}</p>
      <div class="choices" role="group" aria-label={tr`Runy do kamene${no}`}>
        {#each pickSlot.choices ?? [] as rune (rune)}
          <button
            type="button"
            class="choice"
            class:on={view.runes[pickSlot.id] === rune}
            class:hl={pickHint(rune)}
            aria-pressed={view.runes[pickSlot.id] === rune}
            aria-label="{RUNE_NAME[rune]}{pickHint(rune) ? tr(', ukázka kroku') : ''}"
            disabled={!game.playing && !game.free}
            onclick={() => game.placeRune(pickSlot.id, rune)}
          >
            <RuneIcon {rune} size={28} />
            <span>{RUNE_NAME[rune]}{#if translated(rune)}{' '}<span class="modern">· {RUNE_MODERN[rune]}</span>{/if}</span>
          </button>
        {/each}
      </div>
    </div>
  {/if}
</div>

<style>
  .gate {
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
  /* Sloupec s deskou a volbou zdrojů pro točitý kámen pod ní. */
  .bench {
    flex: 0 1 600px;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  /* Obvod, který se nevejde ani zmenšený (K_MIN v Board), jde posouvat do strany. */
  .board-wrap {
    display: flex;
    justify-content: flex-start;
    overflow-x: auto;
    padding: 14px 0 24px;
  }
  /* Méně je víc: starý obvod a tvůj obvod vedle sebe (na úzké obrazovce pod sebou). */
  .bench.with-ref {
    flex: 0 1 940px;
  }
  .board-wrap.with-ref {
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 22px;
  }
  .arrow {
    font-family: var(--font-display);
    font-size: var(--fs-2xl);
    color: var(--text-muted);
  }
  .reference {
    width: min(100%, 380px);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    opacity: 0.85;
  }
  /* Starý obvod se čtyřmi runami se do 380 px nevejde ani zmenšený: místo by mu chybělo a ležel by pod šipkou. */
  @media (min-width: 561px) {
    .reference {
      width: max(min(100%, 380px), var(--least));
    }
  }
  /* Vedle sebe se pak oba obvody vejdou, když se hráčův o kousek zmenší. Telefon na šířku má vedle nich ještě
     panel, tam zůstávají pod sebou. */
  @media (min-width: 920px) and (min-height: 501px) {
    .board-wrap.with-ref {
      flex-wrap: nowrap;
      gap: 8px 12px;
    }
    .board-wrap.with-ref > :global(*) {
      flex: none;
    }
    .board-wrap.with-ref > :global(.circuit) {
      flex: 0 1 auto;
    }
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
  .registry {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    padding: 10px;
  }
  .niche {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-width: 92px;
    min-height: 52px;
    padding: 6px 10px;
  }
  .niche.found.current {
    box-shadow:
      inset 0 3px 8px rgba(0, 0, 0, 0.7),
      0 0 0 1px rgba(255, 217, 138, 0.5);
  }
  .unknown {
    font-family: var(--font-display);
    font-weight: 700;
    color: var(--text-muted);
  }
  .dot {
    display: inline-block;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 2px solid #5c4214;
    background: #15100b;
  }
  .dot.on {
    background: radial-gradient(circle at 40% 35%, #fff6d8, #ffd27a 50%, #c98a2a);
    box-shadow: 0 0 8px rgba(255, 210, 130, 0.8);
  }
  /* Deska pod závojem: otazník místo lampy, dokud hráč poprvé nespustí Zkoušku. */
  .veil {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    font-family: var(--font-display);
    font-weight: 700;
    color: var(--text-muted);
  }
  .veil-note {
    margin: 0;
    max-width: 200px;
    font-size: var(--fs-xs);
    text-align: center;
    color: var(--text-muted);
  }
  .tests {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 8px 12px;
    /* Tmavší kámen pod číslicemi: světlá místa textury by z nul a hlaviček udělala nečitelnou šeď (KS-21). */
    box-shadow:
      inset 0 0 0 240px rgba(12, 9, 6, 0.5),
      0 12px 32px rgba(0, 0, 0, 0.5);
  }
  .trow {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 40px;
    align-items: center;
    justify-items: center;
    min-height: 30px;
    border-radius: 6px;
  }
  .trow.head {
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .trow.live {
    background: rgba(255, 236, 200, 0.06);
  }
  .trow.failed {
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
  @media (max-height: 820px) {
    .board-wrap {
      padding: 6px 0 18px;
    }
    .trow {
      min-height: 26px;
    }
  }
  /* Nízké okno školního počítače, úloha s předlohou (III-14): panel se Zkouškou stojí vedle obvodů i s poznámkou
     o závoji. V užším okně se vedle nich nevejde, runy proto stojí vedle Zkoušky, ať není pod trámem. */
  @media (min-width: 1196px) and (min-height: 501px) and (max-height: 820px) {
    .bench.with-ref + .side .veil-note {
      max-width: 160px;
    }
  }
  @media (min-width: 900px) and (max-width: 1195px) and (min-height: 501px) and (max-height: 820px) {
    .board-wrap.with-ref {
      padding-bottom: 10px;
    }
    .board-wrap.with-ref > :global(.circuit) {
      max-width: 372px;
    }
    .bench.with-ref + .side {
      flex-flow: row wrap;
      justify-content: center;
      gap: 6px 24px;
    }
  }
  /* Nabídka run pod deskou (kámen s mnoha runami), stejná jako výběr run na Desce zákona. */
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
    max-width: 620px;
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
  .choice:hover:not(:disabled) {
    border-color: var(--lumen);
  }
  .choice.on {
    border-color: var(--lumen);
    box-shadow: 0 0 8px rgba(255, 210, 130, 0.45);
  }
  .choice:disabled {
    cursor: default;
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
  }
  /* Nízké okno: šest run do dvou řad místo tří, ať nabídka nekončí pod trámem. */
  @media (min-width: 900px) and (max-height: 820px) {
    .choices {
      max-width: 860px;
    }
  }
  /* Ukázka kroku: obvod je hotový, zbývá Zkouška. */
  .hl {
    outline: 3px solid var(--ok);
    outline-offset: 3px;
    animation: hl 1.6s ease-in-out infinite;
  }
  @keyframes hl {
    50% {
      outline-offset: 6px;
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
    .bench {
      flex: 1 1 auto;
    }
    .board-wrap {
      padding: 0;
    }
    .side {
      flex: 0 1 260px;
      max-width: min(260px, 34vw);
      max-height: calc(100dvh - 52px);
      overflow-y: auto;
    }
  }
</style>
