<script lang="ts">
  import { fly } from 'svelte/transition';
  import Arrow from '../Arrow.svelte';
  import Board from './Board.svelte';
  import RuneIcon from './RuneIcon.svelte';
  import MiniPattern from '../MiniPattern.svelte';
  import Pips from '../Pips.svelte';
  import Quiz from '../altar/Quiz.svelte';
  import { inputBit, rowCount, type Rune } from '../../core/logic';
  import { evaluate, slotNodes } from '../../core/puzzles/gate';
  import { RUNE_KODEX, RUNE_MODERN, RUNE_NAME } from '../../content/runes';
  import { progress } from '../../game/progress.svelte.ts';
  import { settings } from '../../game/settings.svelte.ts';
  import type { GateGame } from '../../game/gateGame.svelte.ts';

  let { game, pulse }: { game: GateGame; pulse: number } = $props();

  const level = $derived(game.level);
  const cfg = $derived(level.config);
  const view = $derived(game.view);
  const task = $derived(view.task);
  const circuit = $derived(task.circuit);
  const n = $derived(circuit.inputs.length);
  const rows = $derived(Array.from({ length: rowCount(n) }, (_, r) => r));
  const modern = $derived(level.presentation.showDigits || settings.alwaysDigits);
  const explore = $derived(task.mode === 'explore');
  const m = $derived(settings.reducedMotion ? 0 : 1);
  const hl = $derived.by(() => {
    const h = game.hintTarget;
    if (!h) return null;
    if ('input' in h) return { input: h.input };
    return 'node' in h ? { node: h.node } : { socket: h.socket };
  });
  const lampAt = (r: number) => evaluate(circuit, view.runes, r, view.wires)[circuit.output] ?? 0;
  const label = (r: number) => circuit.inputs.map((name, i) => `${name} ${inputBit(r, i, n) ? 'světlo' : 'stín'}`).join(', ');

  /**
   * Kámen s mnoha runami (Méně je víc má šest): pod deskou je nabídka run jako na Desce zákona,
   * ať se na dotykové obrazovce nemusí runy proklikávat dokola (E5). Dotek na kámen dál střídá
   * runy, šipka vlevo jde zpět. Nabídka patří kameni, kterého se hráč dotkl naposledy.
   */
  const MENU_FROM = 4;
  const menuSlots = $derived(explore ? [] : slotNodes(circuit).filter((g) => (g.choices?.length ?? 0) >= MENU_FROM));
  let picking: string | null = $state(null);
  const pickSlot = $derived(menuSlots.find((g) => g.id === picking) ?? menuSlots[0] ?? null);
  const pickHint = (rune: Rune) => {
    const h = game.hintTarget;
    return !!h && 'node' in h && h.node === pickSlot?.id && h.rune === rune;
  };

  function onSlot(id: string, back: boolean) {
    if (menuSlots.some((g) => g.id === id)) picking = id;
    game.cycleRune(id, back);
  }

  /** Moderní značka runy se ukáže, až ji Kodex přeloží (nebo když hráč chce vždy moderní zápis). */
  const translated = (r: Rune) => !!RUNE_MODERN[r] && (settings.alwaysDigits || progress.kodex.includes(RUNE_KODEX[r] ?? ''));
</script>

<div class="gate">
  {#key pulse}
    {#if pulse > 0}<div class="pulse" aria-hidden="true"></div>{/if}
  {/key}

  <header class="task">
    <p class="task-text carved">{task.say ?? level.presentation.task}</p>
    <Pips total={cfg.tasks.length} done={game.state.step} />
  </header>

  <div class="work">
    {#key task}
      <div class="board-wrap" class:with-ref={!!task.reference} in:fly={{ y: -12, duration: 360 * m }}>
        {#if task.reference}
          <!-- Starý obvod Lumenitů: hráč ho nahradí kratším se stejnou deskou. -->
          <div class="reference">
            <p class="side-title carved">Obvod Lumenitů · {task.reference.nodes.length} runy</p>
            <Board circuit={task.reference} inputs={0} runes={{}} canToggle={false} canPlace={false} {modern} staticInputs={true} />
          </div>
          <span class="arrow"><Arrow label="nahraď obvodem" /></span>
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
          {onSlot}
          onSocket={(key) => game.cycleWire(key)}
        />
      </div>
    {/key}

    {#if game.phase === 'quiz' && game.question}
      {#key game.quizIndex}
        <Quiz {game} />
      {/key}
    {:else if explore}
      <!-- Deska objevů: každá vyzkoušená kombinace vstupů a co udělala lampa -->
      <div class="side">
        <p class="side-title carved">Vyzkoušeno {view.tried.length} z {rows.length}</p>
        <div class="registry stone" role="list" aria-label="Vyzkoušené kombinace">
          {#each rows as r (r)}
            {@const seen = view.tried.includes(r)}
            <div class="niche stone-inset" class:found={seen} class:current={r === view.inputs} role="listitem" aria-label={seen ? `${label(r)}: lampa ${lampAt(r) ? 'svítí' : 'mlčí'}` : 'Zatím nevyzkoušeno'}>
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
        <p class="side-title carved">Brána žádá</p>
        <div
          class="tests stone"
          role="table"
          aria-label={view.veiled ? 'Brána žádá: deska je pod závojem, ukáže se po první Zkoušce' : 'Brána žádá: kdy má lampa svítit'}
        >
          <div class="trow head" role="row">
            {#each circuit.inputs as name (name)}<span role="columnheader">{name}</span>{/each}
            <span role="columnheader">lampa</span>
          </div>
          {#each rows as r (r)}
            {@const failed = !!view.failed?.includes(r)}
            <div class="trow" class:failed class:live={r === view.inputs} role="row">
              {#each circuit.inputs as name, i (name)}
                <span class="bit" class:one={inputBit(r, i, n) === 1} role="cell">{modern ? inputBit(r, i, n) : inputBit(r, i, n) ? '●' : '○'}</span>
              {/each}
              <span role="cell"
                >{#if view.veiled}<span class="veil carved" role="img" aria-label="pod závojem">?</span>{:else}<span
                    class="dot"
                    class:on={task.target?.[r] === 1}
                    role="img"
                    aria-label="{task.target?.[r] ? 'svítí' : 'mlčí'}{failed ? ', nesedí' : ''}"
                  ></span>{/if}</span
              >
            </div>
          {/each}
        </div>
        {#if view.veiled}<p class="veil-note" aria-hidden="true">Deska se ukáže po první Zkoušce.</p>{/if}
        <button
          type="button"
          class="btn btn-primary btn-lg"
          class:hl={game.hintTest}
          aria-label={game.hintTest ? 'Zkouška, ukázka kroku' : undefined}
          onclick={() => game.test()}
          disabled={!game.playing}>Zkouška</button
        >
      </div>
    {/if}
  </div>

  {#if pickSlot && (game.phase === 'play' || game.free)}
    <!-- Nabídka run pro kámen s mnoha runami: pod celou deskou, jako výběr run na Desce zákona. -->
    {@const no = menuSlots.length > 1 ? ` ${menuSlots.indexOf(pickSlot) + 1}` : ''}
    <div class="pick">
      <p class="side-title carved">Runa do kamene{no}</p>
      <div class="choices" role="group" aria-label="Runy do kamene{no}">
        {#each pickSlot.choices ?? [] as rune (rune)}
          <button
            type="button"
            class="choice"
            class:on={view.runes[pickSlot.id] === rune}
            class:hl={pickHint(rune)}
            aria-pressed={view.runes[pickSlot.id] === rune}
            aria-label="{RUNE_NAME[rune]}{pickHint(rune) ? ', ukázka kroku' : ''}"
            disabled={!game.playing && !game.free}
            onclick={() => game.placeRune(pickSlot.id, rune)}
          >
            <RuneIcon {rune} size={28} />
            <span>{RUNE_NAME[rune]}{#if translated(rune)}<span class="modern"> · {RUNE_MODERN[rune]}</span>{/if}</span>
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
    flex: 0 1 600px;
    min-width: 0;
    display: flex;
    justify-content: flex-start;
    overflow-x: auto;
    padding: 14px 0 24px;
  }
  /* Méně je víc: starý obvod a tvůj obvod vedle sebe (na úzké obrazovce pod sebou). */
  .board-wrap.with-ref {
    flex: 0 1 940px;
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
    color: var(--stone-400);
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
    color: var(--stone-400);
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
    color: var(--stone-400);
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
  }
</style>
