<!--
  Deska Kaskády: počítání pod sebou jako na papíře. Ve stěně svítí řádky (sčítance, menšenec a menšitel,
  posunuté kopie prvního činitele), hráč pod čarou rozsvěcí krystaly výsledku, nad sloupci krystaly přenosu
  (u odčítání pod spodní řadou krystaly výpůjčky) a výsledek potvrdí.
  Jedna mřížka kreslí všechny varianty z core/puzzles/cascade.ts: bez přenosů, s ručními přenosy, pevnou
  nádobu s přepadem (overflow), tři řady s přenosem o dvě místa (farCarries), násobení s hotovými kopiemi
  i s výběrem kopií (pickCopies). Se zachováním světla (conserve) jsou vidět přesuny světel z buněk do
  krystalů (lightFlow); kaskády v branách zachování nemají a tok ukážou až po přijatém výsledku.
  Props: game (CascadeGame), pulse (záblesk po přijatém výsledku), wobble (otřes žlabu po chybě).
  Použití: Level.svelte (deska komnaty Kaskáda).
-->
<script lang="ts">
  import { tick, untrack } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  import Crystal from '../Crystal.svelte';
  import Gem from '../Gem.svelte';
  import MiniPattern from '../MiniPattern.svelte';
  import Pips from '../Pips.svelte';
  import Quiz from '../altar/Quiz.svelte';
  import CascadeLedger from './CascadeLedger.svelte';
  import Spark from './Spark.svelte';
  import { isBitSet, toBinaryString } from '../../core/bits';
  import {
    carryColumns,
    farColumns,
    lightFlow,
    liveInflow,
    wallRows,
    wallShifts,
    type FlowMove,
    type FlowSink,
    type FlowSource,
  } from '../../core/puzzles/cascade';
  import { settings } from '../../game/settings.svelte.ts';
  import type { CascadeGame } from '../../game/archetypes/cascadeGame.svelte.ts';
  import { aidOn } from '../../content/types';
  import { cascadeCrystal, cascadeWeights } from '../screens/level/cascadeEvents';
  import { plural } from '../../game/words/text';
  import { TIMES, tr } from '../../i18n';

  /**
   * game: herní stav Kaskády. pulse roste s každým přijatým výsledkem, wobble s každým chybným
   * potvrzením; oba čítače drží Level.svelte a deska podle nich přehraje záblesk, nebo otřes žlabu.
   */
  let { game, pulse, wobble }: { game: CascadeGame; pulse: number; wobble: number } = $props();

  // Znaménko mezi řádky ve stěně a jak ho čte čtečka. Násobení posunuté kopie sčítá, proto plus.
  const SIGN = { add: '+', sub: '−', mul: '+' } as const;
  const SAY = { add: 'plus', sub: 'minus', mul: 'plus' } as const;

  const level = $derived(game.level);
  const cfg = $derived(level.config);
  const pres = $derived(level.presentation);
  const width = $derived(cfg.width);
  /** Šířka řádků ve stěně (u násobení šířka prvního činitele), výsledek má width krystalů. */
  const bits = $derived(cfg.bits ?? cfg.width);
  /** Co je na stěně: během pauzy po přijatém výsledku zamrzlý výsledek, jinak rozpracovaná úloha. */
  const view = $derived(game.view);
  const task = $derived(view.task);
  /** Řádky ve stěně a o kolik míst jsou posunuté (při výběru kopií všechny nabízené kopie). */
  const lines = $derived(wallRows(cfg, task));
  const shifts = $derived(wallShifts(cfg, task));
  const sub = $derived(task.op === 'sub');
  /** Násobení s výběrem kopií: u každé nabízené kopie je vypínač. */
  const pick = $derived(!!cfg.pickCopies && task.op === 'mul');
  const carryCols = $derived(carryColumns(cfg));
  /** Tři řady: nad přenosy ještě řada přenosů o dvě místa. */
  const farCols = $derived(sub ? [] : farColumns(cfg));
  /** Pevná nádoba: žlab přepadu vlevo a krystal přepadu jen tam, kde hráč přenosy zapisuje sám. */
  const spout = $derived(!!cfg.overflow && cfg.carries === 'manual');
  /** Číslice 0/1 pod krystaly: po překladu v Kodexu (showDigits), nebo natrvalo v nastavení. */
  const digits = $derived(pres.showDigits || settings.alwaysDigits);
  /**
   * Pořadí úlohy na stěně: během pauzy po splnění ještě ta přijatá, po dokončení komnaty (kvíz, volná hra)
   * ta poslední, stejně jako shownTask. Mizící opory tak ve volné hře svítí tam, kde svítily při hraní.
   */
  const shownStep = $derived(
    game.holding && game.held ? game.state.step - 1 : Math.min(game.state.step, cfg.tasks.length - 1),
  );
  /** Váhy pod krystaly výsledku: natrvalo, nebo jen v prvních úlohách komnaty (fade.weights, Dvě dvojky). */
  const weights = $derived(cascadeWeights(level, shownStep));
  /** Živé počty pod sloupci: natrvalo (columnCounts), nebo v prvních úlohách (fade.counts). Odčítání je nemá. */
  const counts = $derived((!!pres.columnCounts || aidOn(pres, 'counts', shownStep)) && !sub);
  const values = $derived(!!pres.showValues);
  /** Sloupce zleva doprava jako indexy bitů (nejvyšší vlevo). */
  const columns = $derived(Array.from({ length: width }, (_, k) => width - 1 - k));
  /** Buňka, na kterou ukázalo chybné potvrzení; během pauzy s přijatým výsledkem žádná. */
  const wrong = $derived(game.holding ? null : game.state.wrong);
  /** Buňka zvýrazněná ukázkou kroku (nápověda 3. stupně). */
  const hint = $derived(game.hintCell);
  /** Přijaté úlohy do zápisníku (ve volné hře do prohlížené, zadání je pak zkrácené). */
  const solvedTasks = $derived(cfg.tasks.slice(0, game.state.step));
  /** Násobek délek animací: s omezeným pohybem 0, přechody proběhnou hned a lety světel se nespustí. */
  const m = $derived(settings.reducedMotion ? 0 : 1);
  /** Krystaly jdou přepínat při řešení i ve volné hře po vyřešení. */
  const touch = $derived(game.playing || game.free);

  // Mřížka: [znaménko] [přepad] sloupce… [hodnota].
  // Řádky: (přenosy o dvě místa), přenosy nebo půjčené světlo, řady ve stěně, (výpůjčky), počty, čára,
  // výsledek. Přenos se při sčítání píše nad sloupec, výpůjčka při odčítání pod spodní řadu: ve sloupci
  // se pak odečítají dva krystaly od jednoho.
  // Čísla řádků (r…) se počítají shora od 1; 0 znamená, že deska ten řádek nemá.
  const cellStart = $derived(spout ? 3 : 2);
  const valueCol = $derived(cellStart + width);
  const carryTop = $derived(carryCols.length > 0 && !sub);
  const carryBelow = $derived(carryCols.length > 0 && sub);
  const farTop = $derived(farCols.length > 0);
  const rFar = $derived(farTop ? 1 : 0);
  /** Odčítání: nad horní řadou přistane půjčené světlo jako dva krystaly. */
  const rLoan = $derived(carryBelow ? 1 : 0);
  const firstLine = $derived((carryTop || carryBelow ? 2 : 1) + (farTop ? 1 : 0));
  const rCarry = $derived(carryTop ? 1 + rFar : carryBelow ? firstLine + lines.length : 0);
  const afterLines = $derived(firstLine + lines.length + (carryBelow ? 1 : 0));
  const rCounts = $derived(counts ? afterLines : 0);
  const rRule = $derived(afterLines + (counts ? 1 : 0));
  const rResult = $derived(rRule + 1);
  /** Šířky sloupců mřížky: znaménko (s vypínači kopií širší), přepad, krystaly, desítkové hodnoty. */
  const template = $derived(
    `${pick ? 'var(--switch-w, 48px)' : '28px'} ${spout ? 'var(--cell) ' : ''}repeat(${width}, var(--cell))${values ? ' minmax(var(--value-min, 56px), auto)' : ''}`,
  );

  /** Sloupec mřížky pro bit i (nejvyšší vlevo). Bit width je přepad: stojí nad žlabem vlevo od nádoby. */
  const colOf = (i: number): number => (i === width ? 2 : cellStart + (width - 1 - i));
  const lineRow = (j: number): number => firstLine + j;

  /** Kde má řádek ve stěně krystaly (posunuté kopie mají vpravo doplněné nuly). */
  function shown(j: number, i: number): boolean {
    return task.op === 'mul' ? i < shifts[j] + bits : i < bits;
  }

  /** Desítková hodnota řádku vedle stěny (showValues). */
  function lineValue(j: number): string {
    if (task.op !== 'mul') return String(lines[j]);
    // Desítkově školně (R7); vyrytý znak mezi činiteli zůstává lumenitský ×.
    return `${task.operands[0]} ${TIMES} ${2 ** shifts[j]}`;
  }

  /**
   * Světla se přesouvají podle toho, co hráč rozsvítil (lightFlow): do krystalu výsledku sjede
   * nejspodnější světlo sloupce, do krystalu přenosu odletí dvě světla shora, u odčítání se menšitel
   * vyruší a soused půjčuje. Světlo, které odešlo, ve sloupci pohasne a jeho kopie dolétne do cíle.
   * Brána (bez zachování světla) ukáže tok až po přijatém výsledku: let by jinak prozradil, co sedí.
   */
  const flow = $derived(cfg.conserve || game.holding || game.phase !== 'play' ? lightFlow(cfg, task, view) : []);
  // Klíče zdrojů a cílů světla: stejné řetězce nese šablona v data-flow, podle nich launch najde buňky
  // na desce a isSpent ztlumí krystaly, ze kterých světlo odteklo.
  const srcKey = (f: FlowSource): string =>
    f.kind === 'line' ? `line:${f.row}:${f.column}` : f.kind === 'loan' ? `loan:${f.column}:${f.k}` : `${f.kind}:${f.column}`;
  const sinkKey = (t: FlowSink): string => `${t.kind}:${t.column}`;
  const spentKeys = $derived(new Set(flow.map((mv) => srcKey(mv.from))));
  const isSpent = (key: string): boolean => spentKeys.has(key);

  /** Kopie světla, které právě letí na nové místo (nad deskou, jen pro oko). */
  interface Flight {
    id: number;
    x: number;
    y: number;
    dx: number;
    dy: number;
    delay: number;
  }
  let flights: Flight[] = $state([]);
  let flightId = 0;
  /** Přesuny, které už deska ukázala (nové se ukážou letem, zrušené jen znovu rozsvítí zdroj). */
  let shownMoves = new Set<string>();
  /** Úloha (pořadí a obsah), ke které shownMoves patří. Obě proměnné čte jen efekt, proto nejsou $state. */
  let shownTaskKey = '';
  /**
   * Cíle, do kterých světlo viditelně letí. Půjčené světlo (lend) přiletí jako dvojice krystalů přechodem
   * v šabloně, vyrušené světlo (cancel) jen pohasne.
   */
  const FLYING = new Set<FlowSink['kind']>(['result', 'carry', 'far']);
  const moveKey = (mv: FlowMove): string => `${srcKey(mv.from)}>${sinkKey(mv.to)}`;

  // Nové přesuny v téže úloze odletí jako kopie světel. Při změně úlohy (další úloha, konec pauzy,
  // jiná úloha ve volné hře) se přesuny jen zapamatují, ať naráz neodletí všechna světla. Let počká
  // na tick(), až deska vykreslí nový stav, a s omezeným pohybem se nespustí.
  $effect(() => {
    const moves = flow;
    const key = `${shownStep}:${JSON.stringify(task)}`;
    untrack(() => {
      const fresh = key === shownTaskKey ? moves.filter((mv) => FLYING.has(mv.to.kind) && !shownMoves.has(moveKey(mv))) : [];
      shownTaskKey = key;
      shownMoves = new Set(moves.map(moveKey));
      if (!fresh.length || !m) return;
      tick().then(() => launch(fresh));
    });
  });

  /** Pošle kopie světel z jejich buněk do cílových krystalů (souřadnice v rámci mřížky). */
  function launch(moves: FlowMove[]) {
    const grid = gridEl;
    if (!grid) return;
    const box = grid.getBoundingClientRect();
    const centre = (key: string) => {
      const r = grid.querySelector(`[data-flow="${key}"]`)?.getBoundingClientRect();
      return r ? { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top } : null;
    };
    const perSink = new Map<string, number>();
    const next: Flight[] = [];
    for (const mv of moves) {
      const a = centre(srcKey(mv.from));
      const b = centre(sinkKey(mv.to));
      if (!a || !b) continue;
      // Víc světel do jednoho cíle (dvě do přenosu) vyráží po 90 ms za sebou.
      const order = perSink.get(sinkKey(mv.to)) ?? 0;
      perSink.set(sinkKey(mv.to), order + 1);
      next.push({ id: ++flightId, x: a.x, y: a.y, dx: b.x - a.x, dy: b.y - a.y, delay: order * 90 });
    }
    flights = [...flights, ...next];
  }

  /** Let kopie světla: vyrazí ze zdroje, doletí do cíle a tam se rozplyne v krystalu. */
  function flightPath(node: HTMLElement, f: Flight) {
    const end = `translate(calc(-50% + ${f.dx}px), calc(-50% + ${f.dy}px))`;
    const anim = node.animate(
      [
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
        { transform: `${end} scale(0.9)`, opacity: 1, offset: 0.82 },
        { transform: `${end} scale(0.6)`, opacity: 0 },
      ],
      { duration: 620, delay: f.delay, easing: 'cubic-bezier(0.45, 0, 0.3, 1)', fill: 'both' },
    );
    anim.onfinish = () => (flights = flights.filter((x) => x.id !== f.id));
    return { destroy: () => anim.cancel() };
  }

  /**
   * Zachování světla: krystal, který se nerozsvítil, se v podstavci zachvěje (nemá odkud přitéct světlo).
   * Odmítnutí z doby před připojením desky (předchozí část smíšené komnaty) se nepřehrává.
   */
  let seenRefusal = untrack(() => game.refused?.n ?? 0);
  $effect(() => {
    const r = game.refused;
    if (!r || r.n === seenRefusal) return;
    seenRefusal = r.n;
    untrack(() => {
      const el = gridEl?.querySelector(`[data-flow="${r.cell.row}:${r.cell.column}"]`);
      if (!el || !m) return;
      el.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-6px)' },
          { transform: 'translateX(5px)' },
          { transform: 'translateX(-3px)' },
          { transform: 'translateX(2px)' },
          { transform: 'translateX(0)' },
        ],
        { duration: 380, easing: 'ease-out' },
      );
    });
  });

  /** Mřížka desky: v ní se měří lety světel a hledají krystaly pro šipky a zachvění. */
  let gridEl: HTMLElement | undefined = $state();
  const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

  /**
   * Šipky na desce: fokus skočí na nejbližší krystal v daném směru (podle polohy na desce,
   * takže funguje i pro řadu přenosů o dvě místa a vypínače kopií).
   */
  function onGridKey(e: KeyboardEvent) {
    const dir = ARROWS[e.key];
    const from = e.target;
    if (!dir || !(from instanceof HTMLButtonElement) || !gridEl) return;
    const centre = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };
    const here = centre(from);
    let best: HTMLButtonElement | null = null;
    let bestScore = Infinity;
    for (const b of gridEl.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')) {
      if (b === from) continue;
      const c = centre(b);
      const dx = c.x - here.x;
      const dy = c.y - here.y;
      const along = dx * dir[0] + dy * dir[1];
      // Jen krystaly opravdu ve směru šipky; vyhraje nejbližší, odchylka napříč váží trojnásob.
      if (along <= 4) continue;
      const score = along + 3 * Math.abs(dir[0] ? dy : dx);
      if (score < bestScore) {
        bestScore = score;
        best = b;
      }
    }
    if (best) {
      e.preventDefault();
      best.focus();
    }
  }

  // Šipky poslouchá celá mřížka: keydown z krystalů k ní probublá.
  $effect(() => {
    const el = gridEl;
    if (!el) return;
    el.addEventListener('keydown', onGridKey);
    return () => el.removeEventListener('keydown', onGridKey);
  });

  /** Sloupce, které dostaly půjčené světlo (jejich soused vlevo má krystal výpůjčky). */
  const loaned = $derived(carryBelow ? columns.filter((j) => isBitSet(view.carries, j + 1)) : []);

  // Popisky krystalů pro čtečku: výsledek, přenosy a výpůjčky skládá cascadeCrystal stejně jako hlášení
  // po doteku (screens/level/cascadeEvents.ts). Přepad a vypínače kopií mají vlastní text.
  function sparkLabel(i: number): string {
    if (i === width) return tr('Přepad: světlo, které vyteklo z nádoby');
    return cascadeCrystal(cfg, { row: 'carry', column: i }, sub, weights);
  }

  function farLabel(i: number): string {
    return cascadeCrystal(cfg, { row: 'far', column: i }, sub, weights);
  }

  function copyLabel(j: number): string {
    return tr`Kopie prvního činitele posunutá o ${j} ${plural(j, 'místo', 'místa', 'míst')}, tedy krát ${2 ** j}`;
  }

  function resultLabel(i: number): string {
    return cascadeCrystal(cfg, { row: 'result', column: i }, sub, weights);
  }

  /** Pro čtečku: co je ve stěně (řádky dvojkově, u násobení i činitele); s novou úlohou se ohlásí (aria-live). */
  const description = $derived.by(() => {
    const parts = lines.map((l, j) => (j === 0 ? '' : `${SAY[task.op]} `) + toBinaryString(l, task.op === 'mul' ? width : bits));
    const head =
      task.op === 'mul'
        ? tr`Násobení ${task.operands[0].toString(2)} krát ${task.operands[1].toString(2)}, ${pick ? tr('nabízené kopie, rozsviť ty, které patří k jedničkám') : tr('kopie')}: `
        : '';
    return tr`Ve stěně: ${head}${parts.join(' ')}.`;
  });
</script>

<div class="cascade" class:with-ledger={pres.ledger}>
  <!-- Záblesk po přijatém výsledku: s každou změnou pulse se prvek vytvoří znovu a animace přehraje. -->
  {#key pulse}
    {#if pulse > 0}<div class="pulse" aria-hidden="true"></div>{/if}
  {/key}

  <!-- Nejširší deska: sloupce po 76 px (největší buňka), sloupec znamének, hodnoty a okraje. -->
  <section class="main" class:crowded={pick && values} style:--board-max="{(width + (spout ? 1 : 0)) * 76 + 28 + (values ? 76 : 0) + 24}px">
    <header class="task">
      <p class="task-text carved">{pres.task}</p>
      <Pips total={cfg.tasks.length} done={game.state.step} />
    </header>

    <!-- Násobení: oba činitele nad deskou, s novou úlohou vlétnou shora. -->
    {#if task.op === 'mul'}
      {@const [a, b] = task.operands}
      {#key task}
        <div class="factors stone-inset" in:fly={{ y: -10, duration: 320 * m }}>
          <MiniPattern mask={a} {bits} size="md" {digits} />
          <span class="times carved">×</span>
          <MiniPattern mask={b} bits={b.toString(2).length} size="md" {digits} />
          {#if values}<span class="factors-dec">{a} {TIMES} {b}</span>{/if}
        </div>
      {/key}
    {/if}

    <div class="board stone" class:wide={pick && values}>
      <p class="visually-hidden" aria-live="polite">{description}</p>
      <div
        class="grid"
        bind:this={gridEl}
        class:tall={farTop || lines.length > 2}
        style:grid-template-columns={template}
        style:grid-template-rows="repeat({rResult}, auto)"
        style:--cols={width + (spout ? 1 : 0)}
        style:--value-w={values ? '64px' : '0px'}
      >
        <!--
          Kamenné žlaby sloupců: při chybě se otřese ten pravý, při úspěchu jimi proteče světlo.
          Změna wobble žlaby vytvoří znovu, takže se otřes přehraje i při opakované chybě ve stejném sloupci.
        -->
        {#key wobble}
          {#each columns as i (i)}
            <div
              class="strip"
              class:wrong={wrong?.column === i && wrong.row !== 'copy'}
              class:flow={game.holding}
              style:grid-column={colOf(i)}
              style:grid-row="1 / {rResult + 1}"
              style:--d="{i * 110}ms"
            >
              {#if wrong?.column === i && wrong.row !== 'copy'}
                <!-- Kámen žlabu praskne, mechanismus nepovolil. -->
                <svg class="crack" viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M11 0 L8 14 L13 26 L7 41 L12 55 L9 68 L14 80" />
                  <path d="M13 26 L18 32 M7 41 L2 47 M12 55 L17 60" />
                </svg>
              {/if}
            </div>
          {/each}
        {/key}

        <!-- Pevná nádoba: rám kolem krystalů a vlevo žlab přepadu (jeho krystal je v řadě přenosů nad ním). -->
        {#if spout}
          <div class="vessel" style:grid-column="{cellStart} / span {width}" style:grid-row="{firstLine} / {rResult + 1}"></div>
          <div
            class="chute"
            class:on={isBitSet(view.carries, width)}
            class:wrong={wrong?.column === width}
            style:grid-column="2"
            style:grid-row="{firstLine} / {rResult + 1}"
          >
            <span class="chute-label carved">{tr('přepad')}</span>
          </div>
        {/if}

        {#if carryBelow}
          <!-- Půjčené světlo: sloupec vlevo půjčil jedno světlo a vpravo z něj jsou dvě. -->
          <div class="loan-slot" style:grid-column="{cellStart} / span {width}" style:grid-row={rLoan}></div>
          {#each loaned as j (j)}
            <div
              class="cell loan"
              style:grid-column={colOf(j)}
              style:grid-row={rLoan}
              title={tr('půjčené světlo: tady váží dvě')}
              out:fade={{ duration: 200 * m }}
            >
              {#each [0, 1] as k (k)}
                <span
                  class="loan-gem"
                  class:spent={isSpent(`loan:${j}:${k}`)}
                  data-flow="loan:{j}:{k}"
                  in:fly={{ x: -42, y: 6, duration: 460 * m, delay: k * 90 * m }}><Gem on={true} /></span
                >
              {/each}
            </div>
          {/each}
          <!-- Výpůjčky se odečítají spolu se spodní řadou. -->
          <span class="sign carved" style:grid-column="1" style:grid-row={rCarry}>−</span>
        {/if}
        <!-- Tři řady: horní řada krystalů přenosu o dvě místa, na začátku řady vyrytá dvojka. -->
        {#each farCols as i (i)}
          <div class="cell" style:grid-column={colOf(i)} style:grid-row={rFar} data-flow="far:{i}">
            <Spark
              on={isBitSet(view.far, i)}
              spent={isSpent(`far:${i}`)}
              tone="carry"
              highlight={hint?.row === 'far' && hint.column === i}
              wrong={wrong?.row === 'far' && wrong.column === i}
              disabled={!touch}
              label={farLabel(i)}
              onToggle={() => game.toggle({ row: 'far', column: i })}
            />
          </div>
        {/each}
        {#if farTop}
          <span class="sign carved far-mark" style:grid-column="1" style:grid-row={rFar} title={tr('přenos o dvě místa')}>2</span>
        {/if}

        <!-- Krystaly přenosu nad sloupci, u odčítání výpůjčky pod spodní řadou (rCarry). Bit width je přepad. -->
        {#each carryCols as i (i)}
          <div class="cell" style:grid-column={colOf(i)} style:grid-row={rCarry} data-flow="carry:{i}">
            <Spark
              on={isBitSet(view.carries, i)}
              spent={isSpent(`carry:${i}`)}
              tone={i === width ? 'spout' : 'carry'}
              highlight={hint?.row === 'carry' && hint.column === i}
              wrong={wrong?.row === 'carry' && wrong.column === i}
              disabled={!touch}
              label={sparkLabel(i)}
              onToggle={() => game.toggle({ row: 'carry', column: i })}
            />
          </div>
        {/each}

        <!--
          Řady ve stěně: s novou úlohou se vytvoří znovu a krystaly vlétnou shora. U posunutých kopií jsou
          nuly doplněné vpravo bledší (pad), nerozsvícená nabízená kopie zešedne (off).
        -->
        {#key task}
          {#each lines as line, j (j)}
            {#if pick}
              <!-- Vypínač kopie: rozsvítí ji, když k ní druhý činitel má jedničku. -->
              <div class="cell switch" style:grid-column="1" style:grid-row={lineRow(j)}>
                <Spark
                  on={isBitSet(view.copies, j)}
                  tone="carry"
                  highlight={hint?.row === 'copy' && hint.column === j}
                  wrong={wrong?.row === 'copy' && wrong.column === j}
                  disabled={!touch}
                  label={copyLabel(j)}
                  onToggle={() => game.toggle({ row: 'copy', column: j })}
                />
              </div>
            {:else}
              <span class="sign carved" style:grid-column="1" style:grid-row={lineRow(j)}>{j === 0 ? '' : SIGN[task.op]}</span>
            {/if}
            {#each columns as i (i)}
              {#if shown(j, i)}
                <div
                  class="cell"
                  class:spent={isSpent(`line:${j}:${i}`)}
                  data-flow="line:{j}:{i}"
                  class:off={pick && !isBitSet(view.copies, j)}
                  class:pad={task.op === 'mul' && i < shifts[j]}
                  style:grid-column={colOf(i)}
                  style:grid-row={lineRow(j)}
                  in:fly={{ y: -14, duration: 360 * m, delay: (j * 60 + (width - i) * 25) * m }}
                >
                  <Gem on={isBitSet(line, i)} digit={digits} />
                </div>
              {/if}
            {/each}
            {#if values}
              <span class="value" style:grid-column={valueCol} style:grid-row={lineRow(j)}>{lineValue(j)}</span>
            {/if}
          {/each}
        {/key}

        <!-- Živé počty: kolik světla se ve sloupci slévá podle toho, co hráč právě rozsvítil (liveInflow). -->
        {#if counts}
          {#each columns as i (i)}
            {#if cfg.carries !== 'none' || i < bits}
              {@const n = liveInflow(task, view.carries, i, { cfg, far: view.far, copies: view.copies })}
              <!-- Bez krystalů přenosu počet nevidí světlo, které přiteklo zprava: nula by svítila pod rozsvíceným krystalem. -->
              {#if cfg.carries !== 'none' || n > 0}
                <span class="count" class:zero={n === 0} style:grid-column={colOf(i)} style:grid-row={rCounts} title={tr('světel ve sloupci')}>
                  {n}
                </span>
              {/if}
            {/if}
          {/each}
        {/if}

        <div class="rule" style:grid-column="{cellStart} / span {width}" style:grid-row={rRule}></div>

        <!-- Výsledek pod čarou, s vahami pod krystaly (weights); po vyřešení krystaly postupně zazáří. -->
        <span class="sign carved" style:grid-column="1" style:grid-row={rResult}>=</span>
        {#each columns as i, k (i)}
          <div class="cell" style:grid-column={colOf(i)} style:grid-row={rResult} data-flow="result:{i}">
            <Crystal
              on={isBitSet(view.result, i)}
              weight={2 ** i}
              weightState={weights ? 'known' : 'hidden'}
              digit={digits}
              highlight={hint?.row === 'result' && hint.column === i}
              disabled={!touch}
              celebrate={game.phase === 'solved'}
              delay={k * 90}
              label={resultLabel(i)}
              onToggle={() => game.toggle({ row: 'result', column: i })}
            />
          </div>
        {/each}
        {#if values}
          <span class="value live" style:grid-column={valueCol} style:grid-row={rResult}>{view.result}</span>
        {/if}

        <!-- Kopie světel na cestě do nového místa: dolů do výsledku, nahoru do přenosu. -->
        {#each flights as f (f.id)}
          <span class="flight" style:left="{f.x}px" style:top="{f.y}px" use:flightPath={f} aria-hidden="true"><Gem on={true} /></span>
        {/each}
      </div>
    </div>

    {#if spout && game.phase === 'play'}
      <p class="vessel-note">{tr`Nádoba unese nejvýš ${2 ** width - 1}. Co je víc, vyteče do přepadu.`}</p>
    {/if}

    <!-- Po poslední úloze místo tlačítka kvíz komnaty; po vyřešení (volná hra) ani jedno. -->
    {#if game.phase === 'quiz' && game.question}
      {#key game.quizIndex}
        <Quiz {game} />
      {/key}
    {:else if game.phase === 'play'}
      <div class="actions">
        <button type="button" class="btn btn-primary btn-lg" onclick={() => game.confirm()} disabled={!game.playing}>{tr('Potvrdit')}</button>
      </div>
      <p class="visually-hidden">{tr('Na desce se mezi krystaly pohybuješ šipkami a přepínáš je mezerníkem nebo klávesou Enter.')}</p>
      <!-- Legenda k malému krystalu jen tam, kde hráč přenosy zapisuje sám; text podle varianty desky. -->
      {#if cfg.carries === 'manual'}
        <p class="legend">
          <svg class="mini-gem" viewBox="0 0 20 32" aria-hidden="true" focusable="false">
            <polygon points="10,1.5 18.5,9 18.5,23 10,30.5 1.5,23 1.5,9" />
          </svg>
          {#if sub}
            {tr('Krystal pod spodní řadou: výpůjčka. Tady se odečte a sousedovi vpravo přidá dva krystaly.')}
          {:else if farTop}
            {tr('Krystal nad sloupcem: světlo ze sloupce vpravo. Horní řada (2): přenos o dvě místa, když se ve sloupci slijí čtyři světla a víc.')}
          {:else if pick}
            {tr('Krystal u řady: tahle kopie se sčítá. Rozsviť kopie podle jedniček druhého činitele.')}
          {:else}
            {tr('Krystal nad sloupcem: světlo, které do něj přeteklo ze sloupce vpravo.')}
          {/if}
        </p>
      {/if}
    {/if}
  </section>

  {#if pres.ledger}
    <CascadeLedger {cfg} tasks={solvedTasks} />
  {/if}
</div>

<style>
  .cascade {
    position: relative;
    width: 100%;
    display: grid;
    gap: var(--gap);
    align-items: center;
  }
  .cascade.with-ledger {
    grid-template-columns: minmax(0, 1fr) 270px;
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
    gap: clamp(10px, 2vh, 22px);
    min-width: 0;
  }
  .task {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    text-align: center;
  }
  .task-text {
    margin: 0;
    font-size: var(--fs-base);
    color: var(--text-muted);
  }

  /* Světlo, které odteklo do přenosu: krystal pohasne, číslice řádku zůstává. */
  .cell.spent > :global(.gem svg) {
    opacity: 0.22;
    filter: grayscale(0.4);
    transition:
      opacity 420ms ease,
      filter 420ms ease;
  }
  /* Kopie světla, která letí na nové místo. Nad buňkami, klikání neblokuje. */
  .flight {
    position: absolute;
    z-index: 3;
    pointer-events: none;
    transform: translate(-50%, -50%);
    filter: drop-shadow(0 0 6px rgba(255, 210, 130, 0.85));
  }
  /* Půjčené světlo, které se vyrušilo nebo sjelo do výsledku. */
  .loan-gem.spent > :global(.gem svg) {
    opacity: 0.22;
    filter: grayscale(0.4);
    transition:
      opacity 420ms ease,
      filter 420ms ease;
  }
  .cell.off {
    opacity: 0.28;
    filter: grayscale(0.6);
    transition:
      opacity var(--t-med),
      filter var(--t-med);
  }
  .far-mark {
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    opacity: 0.8;
  }
  .factors {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 10px 16px;
    padding: 10px 20px;
  }
  .times {
    font-family: var(--font-display);
    font-size: var(--fs-xl);
    font-weight: 700;
    color: var(--stone-200);
  }
  .factors-dec {
    font-family: var(--font-display);
    font-size: var(--fs-base);
    color: var(--text-muted);
    font-weight: 700;
  }

  /* Kamenná deska s počty pod sebou */
  .board {
    width: min(100%, var(--board-max));
    padding: 16px 10px 12px;
    container-type: inline-size;
  }
  /*
   * Velikost buňky podle šířky desky (cqi, deska je container), výšky okna (vh) a v mezích 46 až 76 px.
   * Krystaly výsledku i řádků se z ní odvozují, takže se deska vejde i s přepadem a hodnotami.
   */
  .grid {
    --cell: clamp(46px, min(calc((100cqi - 40px - var(--value-w)) / var(--cols)), 9.5vh), 76px);
    --gem-w: calc(var(--cell) * 0.34);
    --crystal-w: calc(var(--cell) * 0.52);
    position: relative;
    display: grid;
    justify-content: center;
    align-items: center;
    row-gap: 8px;
  }
  /* Víc řádků (tři řady, nabízené kopie): o něco menší buňky, ať se deska vejde na výšku. */
  .grid.tall {
    --cell: clamp(44px, min(calc((100cqi - 40px - var(--value-w)) / var(--cols)), 8.2vh), 70px);
  }
  .cell {
    position: relative;
    z-index: 1;
    display: grid;
    place-items: center;
  }
  /* Řádek pro půjčené světlo drží místo, i když je prázdný (deska neposkakuje). */
  .loan-slot {
    min-height: calc(var(--gem-w) * 1.1 + 4px);
  }
  .cell.loan {
    --gem-w: calc(var(--cell) * 0.24);
    display: flex;
    justify-content: center;
    gap: 3px;
    filter: drop-shadow(0 0 6px rgba(255, 210, 130, 0.55));
  }
  .cell.pad {
    opacity: 0.6;
  }
  .strip,
  .vessel,
  .chute {
    align-self: stretch;
  }
  /* Žlab přesahuje krajní řádky (záporné okraje) a leží pod krystaly: z-index 0, buňky mají 1. */
  .strip {
    z-index: 0;
    margin: -8px 4px -4px;
    border-radius: 12px;
    background: linear-gradient(180deg, rgba(0, 0, 0, 0.24), rgba(0, 0, 0, 0.4));
    box-shadow:
      inset 0 3px 8px rgba(0, 0, 0, 0.6),
      inset 0 -1px 0 rgba(255, 236, 200, 0.07),
      0 1px 0 rgba(255, 236, 200, 0.06);
  }
  .strip.wrong {
    box-shadow:
      inset 0 2px 6px rgba(0, 0, 0, 0.5),
      inset 0 0 0 2px rgba(240, 149, 122, 0.75),
      0 0 18px rgba(240, 149, 122, 0.3);
    animation: shake 0.5s ease-out;
  }
  /* Kotva pro prasklinu (SVG přes celý žlab). */
  .strip {
    position: relative;
  }
  .crack {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
  }
  /* Prasklina se dokreslí (dasharray a dashoffset), chvíli zůstane a pak vybledne. */
  .crack path {
    fill: none;
    stroke: rgba(10, 6, 3, 0.45);
    stroke-width: 1.4;
    stroke-linecap: round;
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
    stroke-dasharray: 200;
    stroke-dashoffset: 200;
    animation:
      crack 380ms ease-out forwards,
      crack-fade 2.4s ease-in 1s forwards;
    filter: drop-shadow(0 1px 0 rgba(255, 226, 180, 0.18));
  }
  @keyframes crack {
    to {
      stroke-dashoffset: 0;
    }
  }
  @keyframes crack-fade {
    to {
      opacity: 0;
    }
  }
  .strip.flow {
    animation: flow 1s ease-out var(--d) both;
  }
  .vessel {
    z-index: 0;
    margin: -12px 0 -8px;
    border: 3px solid rgba(12, 9, 6, 0.75);
    border-radius: 14px;
    box-shadow:
      inset 0 0 0 1px rgba(255, 236, 200, 0.1),
      0 0 0 1px rgba(255, 236, 200, 0.06);
    pointer-events: none;
  }
  /* Přepad: kamenný žlab vlevo od nádoby, kudy vytéká přenos */
  .chute {
    position: relative;
    z-index: 0;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    margin: -14px 10px -4px;
    padding-bottom: 8px;
    border-radius: 6px 6px 18px 18px;
    background: repeating-linear-gradient(180deg, rgba(0, 0, 0, 0.32) 0 10px, rgba(0, 0, 0, 0.22) 10px 20px);
    box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.7);
    overflow: hidden;
  }
  .chute.on::before {
    content: '';
    position: absolute;
    left: 50%;
    top: 0;
    width: 8px;
    height: 30px;
    margin-left: -4px;
    border-radius: 4px;
    background: linear-gradient(180deg, transparent, #ffd98a);
    box-shadow: 0 0 12px rgba(255, 210, 130, 0.8);
    animation: drip 1.3s ease-in infinite;
  }
  .chute.wrong {
    box-shadow:
      inset 0 2px 8px rgba(0, 0, 0, 0.7),
      inset 0 0 0 2px rgba(240, 149, 122, 0.75);
  }
  .vessel-note {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--text-muted);
    text-align: center;
  }
  /* Nápis přepad svisle podél žlabu, čte se zdola nahoru. */
  .chute-label {
    writing-mode: vertical-rl;
    transform: rotate(180deg);
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--stone-200);
  }
  .sign {
    position: relative;
    z-index: 1;
    justify-self: center;
    font-family: var(--font-display);
    font-size: var(--fs-xl);
    font-weight: 700;
    color: var(--stone-200);
  }
  .value {
    position: relative;
    z-index: 1;
    justify-self: start;
    padding-left: 12px;
    font-family: var(--font-display);
    font-size: var(--fs-base);
    white-space: nowrap;
    color: var(--text-muted);
    font-weight: 700;
  }
  .value.live {
    font-size: var(--fs-xl);
    color: var(--text);
  }
  .count {
    position: relative;
    z-index: 1;
    justify-self: center;
    min-width: 28px;
    padding: 1px 7px;
    border-radius: 12px;
    background: rgba(0, 0, 0, 0.45);
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.6);
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    font-weight: 700;
    text-align: center;
    color: var(--lumen-glow);
  }
  .count.zero {
    color: var(--stone-400);
  }
  .rule {
    position: relative;
    z-index: 1;
    height: 3px;
    margin: 2px 6px;
    background:
      linear-gradient(rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0.75)) top / 100% 2px no-repeat,
      linear-gradient(rgba(255, 236, 200, 0.14), rgba(255, 236, 200, 0.14)) bottom / 100% 1px no-repeat;
  }

  .actions {
    display: flex;
    justify-content: center;
  }
  .legend {
    display: flex;
    align-items: center;
    gap: 10px;
    max-width: 52ch;
    margin: -6px 0 0;
    font-size: var(--fs-sm);
    text-align: left;
    color: var(--text-muted);
  }
  .mini-gem {
    flex: none;
    width: 10px;
    height: 16px;
    overflow: visible;
    filter: drop-shadow(0 0 4px rgba(255, 210, 130, 0.8));
  }
  /* Přechod #gem-on je sdílený pro celou hru (GemDefs.svelte). */
  .mini-gem polygon {
    fill: url(#gem-on);
    stroke: #ffe9b0;
    stroke-width: 1.6;
    stroke-linejoin: round;
  }

  @keyframes pulse {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }
  @keyframes shake {
    0%,
    100% {
      transform: translateX(0);
    }
    20% {
      transform: translateX(-4px);
    }
    40% {
      transform: translateX(4px);
    }
    60% {
      transform: translateX(-3px);
    }
    80% {
      transform: translateX(2px);
    }
  }
  @keyframes flow {
    0% {
      background-color: transparent;
    }
    35% {
      background-color: rgba(255, 200, 110, 0.22);
      box-shadow:
        inset 0 0 26px rgba(255, 210, 130, 0.55),
        0 0 16px rgba(242, 170, 70, 0.25);
    }
    100% {
      background-color: transparent;
    }
  }
  @keyframes drip {
    from {
      transform: translateY(-30px);
      opacity: 0;
    }
    30% {
      opacity: 1;
    }
    to {
      transform: translateY(160px);
      opacity: 0;
    }
  }

  @media (max-width: 880px) {
    .cascade.with-ledger {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  /* Nízká široká obrazovka (1366 × 768): Potvrdit a legenda stojí vedle desky. */
  @media (min-width: 900px) and (max-height: 820px) {
    .main {
      display: grid;
      grid-template-columns: minmax(0, var(--board-max)) minmax(170px, 250px);
      justify-content: center;
      align-items: center;
      column-gap: 28px;
      row-gap: 10px;
    }
    .main > :global(*) {
      grid-column: 1 / -1;
    }
    .task {
      grid-row: 1;
    }
    .board {
      grid-column: 1;
      grid-row: 2 / span 3;
    }
    .factors {
      grid-column: 2;
      grid-row: 2;
    }
    .actions {
      grid-column: 2;
      grid-row: 3;
    }
    .legend {
      grid-column: 2;
      grid-row: 4;
      align-self: start;
      margin: 0;
    }
  }
  /* Velký telefon na šířku a malé okno: vedle kroniky a legendy by na vypínače kopií (II-10) nezbylo místo. */
  @media (min-width: 900px) and (max-width: 1020px) and (max-height: 820px) {
    .with-ledger .crowded {
      grid-template-columns: minmax(0, var(--board-max)) 170px;
      column-gap: 16px;
    }
  }
  @media (max-height: 820px) {
    .grid {
      row-gap: 4px;
    }
    .board {
      padding-top: 12px;
      padding-bottom: 8px;
    }
    .factors {
      padding: 6px 16px;
    }
  }
  @media (max-width: 560px) {
    .board {
      padding: 12px 4px 8px;
    }
    .sign {
      font-size: var(--fs-lg);
    }
  }
  /* Malý telefon: šest sloupců s vypínači kopií a hodnotami (II-10) potřebuje víc než šířku stránky bez
     okrajů. Deska přes okraje přesáhne a krajní sloupce se zúží, ať nic nevyčnívá z kamene. */
  @media (max-width: 420px) {
    .board.wide {
      --switch-w: 40px;
      --value-min: 0px;
      width: calc(100% + 24px);
    }
    .wide .value {
      padding-left: 4px;
      font-size: var(--fs-sm);
    }
    .wide .value.live {
      font-size: var(--fs-lg);
    }
  }
</style>
