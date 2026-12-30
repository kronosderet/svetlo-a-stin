<!--
  Deska komnaty Dílna (game.kind 'machine'): stroj (MachineBoard), pod ním živá čísla a tlačítko Tep
  a vedle panel podle úlohy: deska objevů (explore), cíle stroje (goals), nebo co Brána žádá se
  Zkouškou (build): tabulka lamp, u velkých strojů pravidlo slovy, u paměti zkušební posloupnost.
  Deska se zmenšuje podle šířky i výšky okna; na telefonu na šířku jde zadání do bočního panelu. Kde se
  na malé desce točité kameny prstem spolehlivě netrefí, je pod deskou volba zdrojů (gate/SeatPick).
  Props: game (stav MachineGame), pulse (každá změna přehraje záblesk po splněném kroku).
  Použití: Level.svelte (deska komnaty Dílna). Zdroják čte jako text i src/tests/stepHintPlaythrough
  (řádek s popiskem pod chybným krokem zkoušky paměti).
-->
<script lang="ts">
  import { fly } from 'svelte/transition';
  import MachineBoard from './MachineBoard.svelte';
  import SeatPick from '../gate/SeatPick.svelte';
  import { SeatTurn } from '../gate/seatTurn.svelte.ts';
  import MiniPattern from '../MiniPattern.svelte';
  import Icon from '../Icon.svelte';
  import Pips from '../Pips.svelte';
  import Quiz from '../altar/Quiz.svelte';
  import { rowCount } from '../../core/logic';
  import { inputOn, numberValue, rowOf, settle, type MachineLamp } from '../../core/puzzles/machine';
  import { settings } from '../../game/settings.svelte.ts';
  import type { MachineGame } from '../../game/archetypes/machineGame.svelte.ts';
  import { fromWords, lampsWords, rowWords, seatWords } from '../../game/words/machineWords';
  import { scrollable, showInside } from '../scrollable';
  import { PART_ABBR, PART_FULL, seatOrder, sourceMark } from './layout';
  import { tr } from '../../i18n';

  let { game, pulse }: { game: MachineGame; pulse: number } = $props();
  /** Deska se na úzkém displeji nevejde a jde posouvat do strany. */
  let wide = $state(false);
  /** Měřítko desky: pod 0,8 ukazuje zkratky součástek a pod deskou je jejich legenda. */
  let boardScale = $state(1);

  const level = $derived(game.level);
  const cfg = $derived(level.config);
  const view = $derived(game.view);
  const task = $derived(view.task);
  const machine = $derived(task.machine);
  /** Zadání: úloha může mít vlastní (třeba jen u té, kde se vkládají i runy). */
  const taskText = $derived(task.say ?? level.presentation.task);
  const n = $derived(machine.inputs.length);
  const rows = $derived(Array.from({ length: rowCount(n) }, (_, r) => r));
  /** Číslice 0/1 u krystalů, lamp a v tabulkách a moderní značky run (po překladu v Kodexu). */
  const modern = $derived(level.presentation.showDigits || settings.alwaysDigits);
  /** Váhy krystalů a lamp čísel: komnata je smí vypnout (showWeights: false), nastavení je vrátí. */
  const weights = $derived(level.presentation.showWeights !== false || settings.alwaysWeights);
  /** Živé hodnoty čísel pod deskou: komnata je smí skrýt (showValues: false). */
  const values = $derived(level.presentation.showValues !== false);
  /** Násobič délky animací: při omezeném pohybu 0. */
  const m = $derived(settings.reducedMotion ? 0 : 1);
  /** Na stroj jde sahat při hře i ve volné hře po vyřešení. */
  const touch = $derived(game.playing || game.free);
  /** Ukázka kroku ve tvaru pro MachineBoard. Tep ukazuje tlačítko Tep (hlPulse), ne deska. */
  const hl = $derived.by(() => {
    const h = game.hintTarget;
    if (!h) return null;
    if ('input' in h) return { input: h.input };
    if ('pulse' in h) return null;
    return 'node' in h ? { node: h.node } : { socket: h.socket };
  });
  /**
   * Volba zdrojů pro točitý kámen: jen když se plocha 44 px pro prst na desku nevejde (KS-10). Patří kameni,
   * kterého se hráč dotkl naposledy, nebo na který ukazuje ukázka kroku; na začátku úlohy prvnímu.
   */
  const seats = $derived(task.mode === 'build' ? seatOrder(machine) : []);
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
  /** Dotek na točitý kámen: pootočí se a nabídka pod deskou patří jemu. */
  function onSocket(key: string) {
    turn.pick(task, key);
    game.cycleWire(key);
  }
  const hlPulse = $derived(!!game.hintTarget && 'pulse' in game.hintTarget);

  /** Ustálený stroj s tím, co je teď na desce (i paměť): z něj se počítají živá čísla. */
  const settled = $derived(settle(machine, view.runes, view.wires, view.inputs, view.memory));
  /** Stroj bez paměti: lampy pro každý řádek (deska objevů a deska brány). */
  const lampsAt = (r: number) => settle(machine, view.runes, view.wires, r, {}).lamps;
  const lampDot = (lamps: Record<string, number | null>, l: MachineLamp) => lamps[l.id] === 1;

  /** Čísla na desce (krystaly i lampy) s živou hodnotou. */
  const readouts = $derived(
    (machine.numbers ?? []).map((g) => ({
      label: g.label,
      value: numberValue(g, (id) => (machine.inputs.some((i) => i.id === id) ? inputOn(machine, view.inputs, id) : settled.lamps[id])),
    })),
  );
  /** Velký stroj (víc než 8 kombinací vstupů): místo tabulky pravidlo slovy. */
  const bigTable = $derived(!task.script && rows.length > 8);
  /** Zkouška paměti: popisek pod chybným krokem zabere sloupce pořadí, vstupů a tepu. */
  const shownSpan = $derived(1 + n + (game.canBeat ? 1 : 0));
  /** Legenda zkratek součástek, které na desce opravdu jsou. */
  const legend = $derived(
    [...new Set(machine.nodes.flatMap((g) => (g.part ? [g.part] : [])))].map((p) => [PART_ABBR[p], PART_FULL[p]] as const),
  );
  /** Váha krystalu, který patří k číslu (v hlavičce desky odliší krystaly se stejným jménem). */
  const weightOf = $derived.by(() => {
    const out: Record<string, number> = {};
    for (const g of machine.numbers ?? []) {
      if (g.bits.length > 1) g.bits.forEach((id, i) => (out[id] = 2 ** (g.bits.length - 1 - i)));
    }
    return out;
  });
</script>

<div class="workshop">
  <!-- Záblesk po splněném kroku: key blok ho při každé změně pulse přehraje znovu. -->
  {#key pulse}
    {#if pulse > 0}<div class="pulse" aria-hidden="true"></div>{/if}
  {/key}

  <header class="task">
    <p class="task-text carved">{taskText}</p>
    <Pips total={cfg.tasks.length} done={game.state.step} />
  </header>

  <!-- Telefon na šířku: zadání stojí v bočním panelu vedle desky (hlavička nahoře je skrytá). -->
  {#snippet sideTask()}
    <div class="side-task">
      <p class="task-text carved">{taskText}</p>
      <Pips total={cfg.tasks.length} done={game.state.step} />
      {#if (readouts.length && values) || game.canBeat}
        <div class="under">{@render underRow()}</div>
      {/if}
    </div>
  {/snippet}

  <!-- Čísla pod deskou a tlačítko Tep. Na telefonu na šířku stojí v bočním panelu. -->
  {#snippet underRow()}
      <!-- Čísla se mění s každým tahem a čtečka je sama nehlásí: lampy ohlásí hlášení po tahu
           (machineEvents, lampsWords). -->
      {#if readouts.length && values}
        <div class="readouts" aria-live="off">
          {#each readouts as r (r.label)}
            <span class="readout stone-inset"><span class="r-label">{r.label}</span><span class="r-value">{r.value}</span></span>
          {/each}
        </div>
      {/if}

      <!-- Tep jen u strojů s ozvěnou s tepem; key podle počtu tepů přehraje úder srdce (thump). -->
      {#if game.canBeat}
        {#key game.beats}
          <button
            type="button"
            class="beat"
            class:hl={hlPulse}
            class:thump={game.beats > 0}
            disabled={!touch}
            onclick={() => game.pulse()}
            aria-label={tr`Tep Srdce (klávesa T)${hlPulse ? tr(', ukázka kroku') : ''}`}
            title={tr('Tep Srdce (T)')}
          >
            <Icon name="heart" size={26} />
            <span>{tr('Tep')}</span>
          </button>
        {/key}
      {/if}
  {/snippet}

  <!-- Volba zdrojů pro točitý kámen (malý displej). Na telefonu na šířku drží u spodního kraje panelu. -->
  {#snippet seatChoice(compact: boolean)}
    {#if seat}
      {@const h = game.hintTarget}
      <SeatPick
        at={seatAt + 1}
        total={seats.length}
        place={seatWords(machine, seat.key)}
        options={seat.choices.map((source) => ({ source, ...sourceMark(machine, source), words: fromWords(machine, source) }))}
        current={view.wires[seat.key] ?? null}
        hint={h && 'socket' in h && h.socket === seat.key ? h.source : null}
        disabled={!touch}
        {compact}
        onStep={(d) => turn.pick(task, seats[(seatAt + d + seats.length) % seats.length].key)}
        onPick={(source) => game.chooseWire(seat.key, source)}
      />
    {/if}
  {/snippet}

  <div class="work">
    <!-- Deska se zmenší podle výšky okna; řada s čísly a tlačítkem Tep pod ní potřebuje místo navíc. -->
    <div class="bench" class:asked={game.phase === 'quiz'} style:--under="{(readouts.length && values) || game.canBeat ? 58 : 0}px">
      {#key task}
        <div class="board-wrap" bind:this={wrapEl} in:fly={{ y: -12, duration: 360 * m }} use:scrollable={(v) => (wide = v)}>
          <MachineBoard
            {machine}
            inputs={view.inputs}
            runes={view.runes}
            wires={view.wires}
            memory={view.memory}
            canToggle={touch}
            canPlace={touch && task.mode === 'build'}
            {modern}
            {weights}
            highlight={hl}
            celebrate={game.phase === 'solved'}
            bind:scale={boardScale}
            picked={seat?.key ?? null}
            bind:cramped
            onInput={(i) => game.toggleInput(i)}
            onSlot={(id, back) => game.cycleRune(id, back)}
            {onSocket}
          />
        </div>
      {/key}
      {#if seat}<div class="bench-pick">{@render seatChoice(false)}</div>{/if}
      <!-- Malá deska ukazuje zkratky součástek (SHORT_BELOW v MachineBoard), tady je jejich význam. -->
      {#if boardScale < 0.8 && legend.length}
        <p class="legend-short">
          {#each legend as [abbr, full], k (abbr)}{#if k}<span aria-hidden="true">{' · '}</span>{/if}<span><strong>{abbr}</strong> {full}</span>{/each}
        </p>
      {/if}
      <!-- Deska je širší než místo (scrollable): na výšku rada otočit telefon, na šířku jen posunout.
           Kterou větu vidět, vybírá CSS podle orientace. -->
      {#if wide}
        <p class="scroll-hint portrait"><Icon name="rotate" size={18} /> {tr('Deska je širší než displej. Otoč telefon na šířku, nebo desku posouvej do strany.')}</p>
        <p class="scroll-hint landscape">{tr('Deska je širší než displej, desku jde posunout do strany.')}</p>
      {/if}

      <!-- Na telefonu na šířku je tahle řada skrytá a stejný obsah je v bočním panelu (sideTask). -->
      {#if (readouts.length && values) || game.canBeat}
      <div class="under bench-under">
        {@render underRow()}
      </div>
      {/if}

      <!-- Zpětná vazba bez ustálení (třeba Obraceč zapojený sám do sebe): settle nenašel klidný stav. -->
      {#if view.restless}
        <p class="restless carved">{tr('Stroj se neustálí: světlo v kruhu pořád přeskakuje.')}</p>
      {/if}
    </div>

    {#if game.phase === 'quiz' && game.question}
      {#key game.quizIndex}
        <Quiz {game} />
      {/key}
    {:else if task.mode === 'explore'}
      <!-- Deska objevů: vyzkoušené kombinace vstupů a co udělaly lampy -->
      <div class="side">
        {@render sideTask()}
        <p class="side-title carved">{tr`Vyzkoušeno ${view.tried.length} z ${rows.length}`}</p>
        <div class="registry stone" role="list" aria-label={tr('Vyzkoušené kombinace')}>
          {#each rows as r (r)}
            {@const seen = view.tried.includes(r)}
            {@const lamps = lampsAt(r)}
            <!-- Tečky lamp jsou aria-hidden: co lampy ukázaly, řekne čtečce popisek výklenku. -->
            <div class="niche stone-inset" class:found={seen} class:current={r === view.inputs} role="listitem" aria-label={seen ? `${rowWords(machine, r)}, ${lampsWords(machine, lamps)}` : tr('Zatím nevyzkoušeno')}>
              {#if seen}
                <MiniPattern mask={r} bits={n} size="sm" digits={modern} />
                <span class="dots" aria-hidden="true">
                  {#each machine.lamps as l (l.id)}<span class="dot" class:on={lampDot(lamps, l)}></span>{/each}
                </span>
              {:else}
                <span class="unknown carved" aria-hidden="true">?</span>
              {/if}
            </div>
          {/each}
        </div>
        <p class="legend carved">{tr`lampy: ${machine.lamps.map((l) => l.label).join(' · ')}`}</p>
      </div>
    {:else if task.mode === 'goals'}
      <!-- Cíle stroje: splněné odškrtnuté, aktuální zvýrazněný, ostatní tlumené. -->
      <div class="side">
        {@render sideTask()}
        <p class="side-title carved">{tr('Cíle stroje')}</p>
        <ol class="goals stone">
          {#each task.goals ?? [] as goal, k (k)}
            <li class="goal" class:done={k < view.goal} class:now={k === view.goal} class:just={k === view.goal - 1}>
              <span class="mark" aria-hidden="true">{#if k < view.goal}<Icon name="check" size={16} />{:else}{k + 1}{/if}</span>
              <span>{goal.say}</span>
            </li>
          {/each}
        </ol>
      </div>
    {:else}
      <!-- Stavba (build): co má stroj umět (posloupnost, pravidlo, nebo tabulka) a Zkouška. -->
      <div class="side">
        {@render sideTask()}
        {#if task.script}
          <!-- Zkušební posloupnost: kroky, které Zkouška projde od zhasnuté paměti -->
          <p class="side-title carved">{tr('Zkouška paměti')}</p>
          <p class="note small carved">{tr('Kroky jdou po sobě, od zhasnuté paměti.')}</p>
          <div class="tests stone" role="table" aria-label={tr('Zkušební posloupnost')}>
            <div class="trow head" role="row">
              <span role="columnheader">#</span>
              {#each machine.inputs as inp (inp.id)}<span role="columnheader">{inp.label ?? inp.id}{#if weightOf[inp.id]}<sub>{weightOf[inp.id]}</sub>{/if}</span>{/each}
              {#if game.canBeat}<span role="columnheader" aria-label={tr('tep')}><Icon name="heart" size={14} /></span>{/if}
              {#each machine.lamps as l (l.id)}<span role="columnheader">{l.label}</span>{/each}
            </div>
            {#each task.script as stepItem, k (k)}
              {@const row = rowOf(machine, stepItem.set)}
              <div class="trow" class:failed={view.failed?.at === k} role="row">
                <span class="idx" role="cell">{k + 1}</span>
                {#each machine.inputs as inp (inp.id)}
                  <span class="bit" class:one={inputOn(machine, row, inp.id) === 1} role="cell">{modern ? inputOn(machine, row, inp.id) : inputOn(machine, row, inp.id) ? '●' : '○'}</span>
                {/each}
                {#if game.canBeat}<span role="cell" class="beat-cell">{#if stepItem.pulse}<Icon name="heart" size={14} />{/if}</span>{/if}
                {#each machine.lamps as l (l.id)}
                  <span role="cell"><span class="dot" class:on={stepItem.expect[l.id] === 1} aria-label={stepItem.expect[l.id] ? tr('svítí') : tr('mlčí')}></span></span>
                {/each}
              </div>
              {#if view.failed?.at === k && !view.failed.empty}
                <!-- Pod chybným krokem: co lampy při Zkoušce opravdu ukázaly. -->
                {@const shown = view.failed.shown}
                <div class="trow shown" role="row">
                  <!-- aria-colspan: čtečka jinak přiřadí tečky lamp ke sloupcům vstupů (CSS span nezná). -->
                  <span class="shown-label" role="cell" style:grid-column="span {shownSpan}" aria-colspan={shownSpan} aria-label={tr('Stroj ukázal')}>{tr('stroj:')}</span>
                  {#each machine.lamps as l (l.id)}
                    <span role="cell"><span class="dot" class:on={shown[l.id] === 1} class:wrong={l.id in stepItem.expect && (shown[l.id] ?? 0) !== stepItem.expect[l.id]} aria-label={shown[l.id] ? tr('svítí') : tr('mlčí')}></span></span>
                  {/each}
                </div>
              {/if}
            {/each}
          </div>
        {:else if bigTable}
          <!-- Velký stroj: místo dlouhé tabulky pravidlo slovy a první řádek, kde se stroj spletl. -->
          <p class="side-title carved">{tr('Brána žádá')}</p>
          <div class="rule stone">
            <p>{task.rule}</p>
            <p class="small carved">{tr`Zkouška projde všech ${rows.length} kombinací vstupů.`}</p>
          </div>
          {#if view.failed && !view.failed.empty}
            <div class="example stone-inset" role="status">
              <p class="small carved">{tr('Stroj se spletl:')}</p>
              <p>{rowWords(machine, view.failed.at)}</p>
            </div>
          {/if}
        {:else}
          <p class="side-title carved">{tr('Brána žádá')}</p>
          <div class="tests stone" role="table" aria-label={tr('Kdy mají lampy svítit')}>
            <div class="trow head" role="row">
              {#each machine.inputs as inp (inp.id)}<span role="columnheader">{inp.label ?? inp.id}{#if weightOf[inp.id]}<sub>{weightOf[inp.id]}</sub>{/if}</span>{/each}
              {#each machine.lamps as l (l.id)}<span role="columnheader">{l.label}</span>{/each}
            </div>
            {#each rows as r (r)}
              <div class="trow" class:failed={view.failed?.at === r} class:live={r === view.inputs} role="row">
                {#each machine.inputs as inp (inp.id)}
                  <span class="bit" class:one={inputOn(machine, r, inp.id) === 1} role="cell">{modern ? inputOn(machine, r, inp.id) : inputOn(machine, r, inp.id) ? '●' : '○'}</span>
                {/each}
                {#each machine.lamps as l (l.id)}
                  <span role="cell"><span class="dot" class:on={task.target?.[l.id]?.[r] === 1} aria-label={task.target?.[l.id]?.[r] ? tr('svítí') : tr('mlčí')}></span></span>
                {/each}
              </div>
            {/each}
          </div>
        {/if}
        {#if task.rule && !bigTable}<p class="rule-line carved">{task.rule}</p>{/if}
        {#if task.script && (game.phase === 'play' || game.free)}
          <!-- Od tmy: paměť začne jako při Zkoušce, kroky zkoušky jde projít ručně. Není to tah. -->
          <button type="button" class="btn btn-ghost" onclick={() => game.resetMemory()} disabled={!touch} title={tr('Zhasne vstupy i paměť, jako na začátku Zkoušky')}>
            {tr('Od tmy')}
          </button>
        {/if}
        {#if seat || game.phase === 'play'}
          <!-- Telefon na šířku: Zkouška a volba zdrojů drží u spodního kraje panelu, posouvá se jen zadání nad nimi. -->
          <div class="side-dock">
            {#if seat}<div class="side-pick">{@render seatChoice(true)}</div>{/if}
            {#if game.phase === 'play'}
              <button
                type="button"
                class="btn btn-primary btn-lg"
                class:hl={game.hintTest}
                aria-label={game.hintTest ? tr('Zkouška, ukázka kroku') : undefined}
                onclick={() => game.test()}
                disabled={!game.playing}>{tr('Zkouška')}</button
              >
            {/if}
          </div>
        {/if}
      </div>
    {/if}
  </div>
</div>

<style>
  .workshop {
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
    max-width: 760px;
    font-size: var(--fs-base);
    color: var(--text-muted);
  }
  .work {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 24px 36px;
    width: 100%;
  }
  /*
   * --bench-reserve: kolik výšky okna nechat zbytku komnaty (lišty, zadání, Echo). MachineBoard
   * podle ní zmenší desku, aby se vešla na výšku; --under (ze šablony) přidá místo pro řadu s čísly
   * a Tepem pod deskou.
   */
  .bench {
    --bench-reserve: calc(330px + var(--under, 0px));
    flex: 0 1 760px;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }
  /* Deska, která se na úzké obrazovce nevejde (nezmenší se pod 70 %), jde posunout do strany. */
  .board-wrap {
    width: 100%;
    display: flex;
    justify-content: flex-start;
    overflow-x: auto;
    padding: 6px 0 10px;
  }
  .under {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 10px 18px;
  }
  .readouts {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
  }
  .readout {
    display: inline-flex;
    align-items: baseline;
    gap: 8px;
    padding: 4px 12px;
    font-family: var(--font-display);
  }
  .r-label {
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .r-value {
    min-width: 1.5ch;
    font-family: var(--font-mono);
    font-size: var(--fs-md);
    font-weight: 700;
    color: var(--lumen);
    text-align: right;
  }
  /* Tep Srdce */
  .beat {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 48px;
    padding: 6px 20px 6px 14px;
    border: 2px solid #7a2e2a;
    border-radius: 24px;
    background: radial-gradient(circle at 35% 35%, #8f3a33, #4a1916 80%);
    box-shadow:
      inset 0 2px 0 rgba(255, 200, 190, 0.2),
      0 4px 10px rgba(0, 0, 0, 0.45);
    font-family: var(--font-display);
    font-size: var(--fs-md);
    font-weight: 700;
    color: #ffd9cf;
    cursor: pointer;
  }
  .beat:disabled {
    opacity: 0.55;
    cursor: default;
  }
  .beat.thump :global(svg) {
    animation: thump 520ms ease-out;
  }
  @keyframes thump {
    20% {
      transform: scale(1.35);
    }
    40% {
      transform: scale(1);
    }
    60% {
      transform: scale(1.2);
    }
  }
  .restless {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--warn);
  }
  .side {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    max-width: 340px;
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
    min-width: 100px;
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
  .dots {
    display: inline-flex;
    gap: 4px;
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
  .legend {
    margin: 0;
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }
  .goals {
    margin: 0;
    padding: 10px 14px;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 8px;
    /* Tmavší kámen pod číslicemi: světlá místa textury by z nul a hlaviček udělala nečitelnou šeď (KS-21). */
    box-shadow:
      inset 0 0 0 240px rgba(12, 9, 6, 0.5),
      0 12px 32px rgba(0, 0, 0, 0.5);
  }
  .goal {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  .goal.now {
    font-weight: 700;
    color: var(--text);
  }
  .mark {
    flex: none;
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 1px solid var(--line);
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 700;
  }
  .goal.done .mark {
    border-color: var(--ok);
    color: var(--ok);
  }
  .goal.now .mark {
    border-color: var(--lumen);
    color: var(--lumen);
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
    grid-auto-columns: 34px;
    align-items: center;
    justify-items: center;
    min-height: 28px;
    border-radius: 6px;
  }
  .trow.head {
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--text-muted);
  }
  .trow.head sub {
    font-size: 0.75em;
    vertical-align: -0.25em;
  }
  .trow.live {
    background: rgba(255, 236, 200, 0.06);
  }
  .trow.failed {
    background: rgba(240, 149, 122, 0.22);
    box-shadow: inset 0 0 0 1px var(--warn);
  }
  /* Pod chybným krokem: co lampy opravdu ukázaly. Nesedící lampa má výstražný kroužek. */
  .trow.shown {
    min-height: 24px;
  }
  .shown-label {
    justify-self: end;
    padding-right: 6px;
    font-size: var(--fs-xs);
    font-style: italic;
    color: var(--warn);
  }
  .dot.wrong {
    box-shadow: 0 0 0 2px var(--warn);
  }
  .note {
    margin: -6px 0 0;
    text-align: center;
  }
  .idx {
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }
  .beat-cell {
    color: #e08a7a;
  }
  .bit {
    font-family: var(--font-mono);
    font-weight: 700;
    color: var(--text-muted);
  }
  .bit.one {
    color: var(--lumen);
  }
  .rule {
    padding: 12px 16px;
    text-align: center;
  }
  .rule p {
    margin: 0;
  }
  .rule p + p {
    margin-top: 6px;
    color: var(--text);
  }
  .small {
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }
  .rule-line {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--text-muted);
    text-align: center;
  }
  .example {
    padding: 8px 14px;
    text-align: center;
    box-shadow:
      inset 0 3px 8px rgba(0, 0, 0, 0.7),
      0 0 0 1px var(--warn);
  }
  .example p {
    margin: 0;
  }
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
  @media (max-height: 820px) {
    .board-wrap {
      padding: 2px 0 6px;
    }
    .trow {
      min-height: 24px;
    }
  }
  .legend-short {
    margin: 4px 0 0;
    font-size: var(--fs-sm);
    color: var(--text-muted);
    text-align: center;
  }
  .legend-short strong {
    font-family: var(--font-display);
    color: var(--stone-200);
  }
  .scroll-hint {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin: 0 0 6px;
    text-align: center;
    font-size: var(--fs-sm);
    font-style: italic;
    color: var(--text-muted);
  }
  .scroll-hint :global(svg) {
    flex: none;
    color: var(--lumen);
  }
  @media (orientation: portrait) {
    .scroll-hint.landscape {
      display: none;
    }
  }
  @media (orientation: landscape) {
    .scroll-hint.portrait {
      display: none;
    }
  }
  /*
   * Telefon na šířku: panel s cíli vedle desky a deska tak velká, aby se vešla na výšku celá
   * (nad trámem). Smí jít až na 60 %: najednou vidět celý stroj je tu důležitější než větší písmo.
   */
  .side-task,
  .side-pick {
    display: none;
  }
  .bench-pick {
    width: 100%;
  }
  .side-dock {
    display: contents;
  }
  @media (max-height: 500px) and (orientation: landscape) {
    .workshop {
      gap: 4px;
    }
    .task {
      display: none;
    }
    .side-task {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      text-align: center;
    }
    .task-text {
      font-size: var(--fs-sm);
    }
    .work {
      flex-wrap: nowrap;
      align-items: flex-start;
      gap: 16px;
    }
    .bench {
      flex: 1 1 auto;
      --bench-reserve: 80px;
      --k-min: 0.6;
    }
    /* Vedle kvízu pevný díl místa. Podle obsahu by ho měnila rada pod deskou: s ní se deska vejde, rada zmizí,
       deska se zase nevejde, a obraz s kvízem by blikal (IV-9 na 740 × 360). */
    .bench.asked {
      flex: 1 0 40%;
    }
    .bench-under,
    .bench-pick {
      display: none;
    }
    /* Zkouška a volba zdrojů zůstanou na očích, i když se zadání a tabulka nad nimi posouvají. */
    .side-pick {
      display: block;
      width: 100%;
    }
    .side-dock {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      position: sticky;
      bottom: 0;
      z-index: 2;
      width: 100%;
      padding: 4px 0 6px;
      background: var(--stone-900);
      border-top: 1px solid var(--line);
    }
    .niche {
      min-height: 40px;
      padding: 3px 8px;
    }
    /* Dlouhé zadání a tabulka: panel roluje uvnitř, deska vedle zůstane celá vidět. */
    .side {
      flex: 0 1 280px;
      max-width: min(280px, 34vw);
      max-height: calc(100dvh - 52px);
      overflow-y: auto;
      gap: 6px;
    }
    .trow > :global([role='cell']) {
      line-height: 1;
    }
    .trow {
      min-height: 21px;
    }
    .tests {
      padding: 4px 10px;
    }
    .trow .bit {
      font-size: var(--fs-md);
      line-height: 1.2;
    }
    .board-wrap {
      padding: 0;
    }
    .side :global(.btn-lg) {
      min-height: 44px;
    }
  }
</style>
