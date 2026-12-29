<!--
  Deska Přílivu: řada krystalů, pod ní páky (posun vlevo a vpravo, +1, −1, převrácení) a nahoře kolo
  s požadovanou vahou. Krystaly hráč nepřepíná, světlo hýbe jen pákami; posun je vidět jako jízda celé řady.
  Varianty z core/puzzles/tide.ts: Váhy Osudu (misky vah místo kola, omezené tahy), Dělení posunem
  (miska zbytku a Potvrdit) a Prázdná nádoba (tip: kotouč Kolik jedniček? a Přidej místo pák).
  Props: game (TideGame), pulse (záblesk po splněné zkoušce).
  Použití: Level.svelte (deska komnaty Příliv).
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import CrystalRow, { type WeightState } from '../CrystalRow.svelte';
  import Disc from '../Disc.svelte';
  import Pips from '../Pips.svelte';
  import Quiz from '../altar/Quiz.svelte';
  import Dial from '../inscription/Dial.svelte';
  import Lever from './Lever.svelte';
  import Scale from './Scale.svelte';
  import TideLedger from './TideLedger.svelte';
  import { GATE, GREAT_GATE, roomNumber } from '../../content/levels';
  import { isBitSet, toBinaryString } from '../../core/bits';
  import MiniPattern from '../MiniPattern.svelte';
  import type { TideOp } from '../../core/puzzles/tide';
  import { settings } from '../../game/settings.svelte.ts';
  import { crystalName, plural, upFirst } from '../../game/words/text';
  import type { TideGame } from '../../game/archetypes/tideGame.svelte.ts';
  import { tr } from '../../i18n';

  /** game: herní stav Přílivu. pulse roste s každou splněnou zkouškou (čítač drží Level.svelte). */
  let { game, pulse }: { game: TideGame; pulse: number } = $props();

  const level = $derived(game.level);
  const cfg = $derived(level.config);
  /** Tip na kotouči (II-13): místo pák kotouč „Kolik jedniček?“ a Přidej. */
  const tip = $derived(cfg.tip);
  // Ukázka kroku s tipem: nejdřív zvýrazní kotouč, s nastaveným počtem tlačítko Přidej.
  const hlDial = $derived(game.hintTip !== null && game.tip !== game.hintTip);
  const hlPour = $derived(game.hintTip !== null && game.tip === game.hintTip);

  // Deska zmizela uprostřed přitékání (odchod z komnaty): jedničky už nedotečou.
  $effect(() => () => game.stopPour());
  const pres = $derived(level.presentation);
  /** Popisky pák: shift = jen směr (posun se teprve objevuje), math = ×2, ÷2, +1, −1. */
  const levers = $derived(pres.levers ?? 'math');
  const digits = $derived(pres.showDigits || settings.alwaysDigits);
  /** Co ukazují krystaly: při Přidej průběh přitékání, během pauzy dosažený cíl (game.value). */
  const value = $derived(game.value);

  /**
   * Páky: symbol podle popisků pák (math, shift), popisek pod symbolem, klávesa v rohu a jméno pro čtečku.
   * Samotné klávesy obsluhuje screens/level/keys.ts.
   */
  const LEVER: Record<TideOp, { math: string; shift: string; caption: string; key: string; name: string }> = {
    shl: { math: '×2', shift: '←', caption: tr('posun vlevo'), key: '←', name: tr('Posun vlevo') },
    shr: { math: '÷2', shift: '→', caption: tr('posun vpravo'), key: '→', name: tr('Posun vpravo') },
    inc: { math: '+1', shift: '+1', caption: tr('přidej jednu'), key: '+', name: tr('Přidej jednu') },
    dec: { math: '−1', shift: '−1', caption: tr('uber jednu'), key: '−', name: tr('Uber jednu') },
    not: { math: '¬', shift: '¬', caption: tr('převrať'), key: 'N', name: tr('Převrať všechna světla') },
  };

  let registerEl: HTMLElement | undefined = $state();

  // Posun: nové rozsvícení se objeví o lůžko vedle a dojede na místo, jako by se posunul
  // celý kamenný pás s krystaly. Třídy .crystal a .crystals jsou z CrystalRow a Crystal,
  // rozteč krystalů se měří na desce.
  $effect(() => {
    const p = game.lastPull;
    if (!p || settings.reducedMotion) return;
    untrack(() => {
      if ((p.op !== 'shl' && p.op !== 'shr') || !registerEl) return;
      const cells = registerEl.querySelectorAll('.crystal');
      if (cells.length < 2) return;
      const pitch = cells[1].getBoundingClientRect().left - cells[0].getBoundingClientRect().left;
      registerEl.querySelector('.crystals')?.animate(
        [
          { transform: `translateX(${p.op === 'shl' ? pitch : -pitch}px)` },
          { transform: `translateX(${p.op === 'shl' ? -6 : 6}px)`, offset: 0.75 },
          { transform: 'translateX(0)' },
        ],
        { duration: 460, easing: 'cubic-bezier(.25,.8,.35,1)' },
      );
    });
  });

  /** Váhy Příliv neukazuje, jen s nastavením „váhy vždy“. CrystalRow chce funkci (stav pro každý krystal). */
  function weightState(): WeightState {
    return settings.alwaysWeights ? 'known' : 'hidden';
  }

  /** Zprava jako na ostatních deskách; váhu jen s nastavením „váhy vždy“, jinak ji Příliv neukazuje. */
  function crystalLabel(i: number): string {
    const name = crystalName(i, weightState() === 'known' ? 2 ** i : null, cfg.bits);
    return `${upFirst(name)}: ${isBitSet(value, i) ? tr('světlo') : tr('stín')}`;
  }

  /** Jméno páky pro čtečku; posuny s popisky math řeknou i ×2 a ÷2. */
  function leverLabel(op: TideOp): string {
    const l = LEVER[op];
    return levers === 'math' && (op === 'shl' || op === 'shr') ? `${l.name}, ${l.math}` : l.name;
  }
</script>

<div class="tide" class:with-ledger={pres.ledger}>
  <!-- Záblesk po splněné zkoušce: s každou změnou pulse se prvek vytvoří znovu a animace přehraje. -->
  {#key pulse}
    {#if pulse > 0}<div class="pulse" aria-hidden="true"></div>{/if}
  {/key}

  <section class="main">
    <header class="task">
      <p class="task-text carved">{pres.task}</p>
      <!--
        Požadovaná váha: ve Vahách Osudu misky vah, jinak kamenné kolo, které se s každou zkouškou
        pootočí. Kolo ukazuje cílovou váhu, nebo vlastní nápis zkoušky (÷ 8, −3); v branách ji žádá
        Brána, jinde Oltář.
      -->
      <div class="side">
        {#if pres.scale}
          <Scale target={game.demand} {value} />
        {:else}
          <Disc value={game.demandShown} turn={game.state.step * 60} label={[GATE, GREAT_GATE].includes(roomNumber(game.level.id)) ? tr('Brána žádá') : tr('Oltář žádá')} />
        {/if}
      </div>
      <Pips total={cfg.tasks.length} done={game.state.step} />
    </header>

    <!--
      Řada světel: páky ji posouvají celou najednou. Krystaly jsou jen k zobrazení (disabled), světlo
      se hýbe pákami. Nad řadou krátké efekty (kapka, přepadnutí, vlna), s omezeným pohybem žádné.
    -->
    <div class="register" bind:this={registerEl}>
      <CrystalRow
        bits={cfg.bits}
        mask={value}
        {weightState}
        {digits}
        disabled={true}
        celebrate={game.phase === 'solved'}
        label={tr`Světla: ${value}`}
        {crystalLabel}
        onToggle={() => {}}
      />
      {#if game.pouring && game.pouring.done > 0 && !settings.reducedMotion}
        <!-- Přidej: každá jednička kápne do nádoby vpravo; co přeteče, přepadne přes levý okraj. -->
        {#key game.pouring.done}
          <span class="drop" aria-hidden="true"></span>
          {#if game.pouring.spill}
            <span class="spill left" aria-hidden="true"></span>
            <span class="wrap" aria-hidden="true"></span>
          {/if}
        {/key}
      {/if}
      <!-- Efekt posledního tahu pákou: lastPull.n roste s každým tahem, přehraje se i stejná páka. -->
      {#key game.lastPull?.n}
        {#if game.lastPull && !settings.reducedMotion}
          {@const p = game.lastPull}
          {#if p.op === 'shl' || p.op === 'shr'}
            <span class="wave {p.op}" aria-hidden="true"></span>
          {/if}
          {#if p.spill === 'left' || p.spill === 'right'}
            <span class="spill {p.spill}" aria-hidden="true"></span>
          {:else if p.spill === 'wrap'}
            <span class="wrap" aria-hidden="true"></span>
          {/if}
        {/if}
      {/key}
    </div>

    <!--
      Po poslední zkoušce kvíz komnaty. Páky a kotouč zůstanou i ve volné hře po vyřešení (hráč si
      dál zkouší, nic se nepočítá), jen Potvrdit a kameny Osudu patří samotné hře.
    -->
    {#if game.phase === 'quiz' && game.question}
      {#key game.quizIndex}
        <Quiz {game} />
      {/key}
    {:else if game.phase !== 'quiz'}
      <!-- Živý součet vah a miska zbytku; prázdný řádek se skryje (:empty ve stylu). -->
      <div class="readouts">
      {#if pres.showSum}
        <div class="sum stone-inset">
          <span>{tr('Světlo váží')}</span>
          <strong class="sum-value">{value}</strong>
        </div>
      {/if}
      {#if pres.remainder}
        {@const rem = game.remainder}
        <!-- Co spadne přes pravý okraj, chytí miska: to je zbytek po dělení. -->
        <div class="remainder stone-inset" role="status" aria-label={tr`Miska zbytku: ${rem.bits ? tr`${toBinaryString(rem.value, rem.bits)}, tedy ${rem.value}` : tr('prázdná')}`}>
          <span class="rem-label carved">{tr('Zbytek')}</span>
          {#if rem.bits}
            <MiniPattern mask={rem.value} bits={rem.bits} size="sm" {digits} />
            <strong class="rem-value">{rem.value}</strong>
          {:else}
            <span class="rem-empty">{tr('miska je zatím prázdná')}</span>
          {/if}
        </div>
      {/if}
      </div>

      {#if tip}
        <!-- Prázdná nádoba (II-13): nejdřív tip na kotouči, pak jediný tah Přidej. Šipky, číslice a Enter jako u Nápisu. -->
        <div class="controls tip">
          <div class="tip-dial">
            <span class="tip-label carved">{tr('Kolik jedniček?')}</span>
            <div class="dial-wrap" class:hl={hlDial}>
              <Dial
                value={game.tip}
                wheels={1}
                span={{ min: tip.min, max: tip.max, name: tr('počet jedniček') }}
                disabled={!game.playing && !game.free}
                onNudge={(_, delta) => game.nudgeTip(delta)}
              />
            </div>
          </div>
          <button
            type="button"
            class="btn btn-primary btn-lg pour"
            class:hl={hlPour}
            aria-label={tr`Přidej ${game.tip} ${plural(game.tip, 'jedničku', 'jedničky', 'jedniček')}${hlPour ? tr(', ukázka kroku') : ''}`}
            onclick={() => game.pour()}
            disabled={!game.playing && !game.free}>{tr('Přidej')}</button
          >
        </div>
        <p class="keys hide-narrow">{tr('Počet můžeš i napsat na klávesnici a přidat klávesou Enter.')}</p>
      {:else}
      <div class="controls">
        <!-- Páky v pořadí cfg.ops (v něm je zkouší i nápověda); počet pák dává sloupce na úzkém displeji. -->
        <div class="levers" role="group" aria-label={tr('Páky')} style:--n={cfg.ops.length}>
          {#each cfg.ops as op (op)}
            <Lever
              symbol={levers === 'math' ? LEVER[op].math : LEVER[op].shift}
              caption={LEVER[op].caption}
              keyHint={LEVER[op].key}
              highlight={game.hintOp === op}
              disabled={!game.playing && !game.free}
              label={leverLabel(op)}
              swing={op === 'shl' ? 'left' : 'right'}
              onPull={() => game.pull(op)}
            />
          {/each}
        </div>
        {#if cfg.confirm && game.phase === 'play'}
          <!-- Dělení posunem: zkoušku uzavře až Potvrdit, kdy přestat, rozhodne hráč (F2). Enter potvrdí i z klávesnice. -->
          <!-- Ve volné hře není co potvrzovat, proto tlačítko zmizí. -->
          <button
            type="button"
            class="btn btn-primary btn-lg confirm"
            class:hl={game.hintConfirm}
            aria-label={game.hintConfirm ? tr('Potvrdit, ukázka kroku') : undefined}
            onclick={() => game.confirm()}
            disabled={!game.playing}>{tr('Potvrdit')}</button
          >
        {/if}
      </div>
      {/if}

      <!-- Váhy Osudu: kolik tahů zkouška ještě dovolí (kameny ubývají); po přečerpání začíná znovu. -->
      {#if game.phase === 'play' && game.limit !== null && game.movesLeft !== null}
        <div class="fate" role="status">
          <span>{tr('Osud dovolí ještě')}</span>
          <span class="stones" aria-hidden="true">
            {#each Array.from({ length: game.limit }, (_, k) => k) as k (k)}
              <span class="stone-pip" class:spent={k >= game.movesLeft}></span>
            {/each}
          </span>
          <strong>{game.movesLeft}</strong>
          <span>{plural(game.movesLeft, 'tah', 'tahy', 'tahů')}</span>
        </div>
      {/if}
    {/if}
  </section>

  <!-- Zápisník: s tipem pokusy s kotoučem (i netrefy), jinak cesty pákami splněných zkoušek. -->
  {#if pres.ledger}
    <TideLedger {cfg} trails={game.trails} {levers} tries={tip ? game.tries : null} />
  {/if}
</div>

<style>
  .tide {
    position: relative;
    width: 100%;
    display: grid;
    gap: var(--gap);
    align-items: center;
  }
  .tide.with-ledger {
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
    gap: 14px;
    width: 100%;
    text-align: center;
  }
  .task-text {
    margin: 0;
    font-size: var(--fs-base);
    color: var(--text-muted);
  }

  /* Řada je užší než u oltáře, aby se pod ni vešly páky i na nižší obrazovku. */
  .register {
    position: relative;
    width: min(100%, 520px);
    padding: 4px 0;
  }
  /* Vlna světla, která proběhne řadou ve směru posunu */
  .wave {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 30%;
    pointer-events: none;
    background: linear-gradient(90deg, transparent, rgba(255, 214, 140, 0.28), transparent);
    mix-blend-mode: screen;
  }
  .wave.shl {
    animation: sweep-left 520ms ease-out forwards;
  }
  .wave.shr {
    animation: sweep-right 520ms ease-out forwards;
  }
  /* Světlo, které přepadlo přes okraj */
  .spill {
    position: absolute;
    top: 38%;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    pointer-events: none;
    background: radial-gradient(circle at 40% 35%, #fff6d6, #ffd98a 45%, #e7a43a);
    box-shadow: 0 0 14px rgba(255, 210, 130, 0.9);
  }
  .spill.left {
    left: 4%;
    animation: fall-left 900ms ease-in forwards;
  }
  .spill.right {
    right: 4%;
    animation: fall-right 900ms ease-in forwards;
  }
  .wrap {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(ellipse, rgba(255, 214, 140, 0.25), transparent 70%);
    animation: pulse 700ms ease-out forwards;
  }
  /* Jednička z Přidej: kápne shora do nejlehčího krystalu vpravo. */
  .drop {
    position: absolute;
    top: -6px;
    right: 6%;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    pointer-events: none;
    background: radial-gradient(circle at 40% 35%, #fff6d6, #ffd98a 45%, #e7a43a);
    box-shadow: 0 0 12px rgba(255, 210, 130, 0.9);
    animation: drop 220ms ease-in forwards;
  }

  .sum {
    display: flex;
    align-items: baseline;
    gap: 12px;
    padding: 6px 18px;
    font-size: var(--fs-base);
    color: var(--text-muted);
  }
  .sum-value {
    min-width: 2ch;
    font-family: var(--font-display);
    font-size: var(--fs-2xl);
    color: var(--text);
  }
  .readouts {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 10px 14px;
    margin-bottom: 8px;
  }
  .readouts:empty {
    display: none;
  }
  .remainder {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 48px;
    padding: 6px 16px;
    color: var(--text-muted);
  }
  .rem-label {
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
  }
  .rem-value {
    font-family: var(--font-display);
    font-size: var(--fs-xl);
    color: var(--text);
  }
  .rem-empty {
    font-style: italic;
    font-size: var(--fs-sm);
  }
  /* Páky a vedle nich Potvrdit (Dělení posunem); na úzkém displeji Potvrdit sjede pod páky. */
  .controls {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 16px 28px;
    width: 100%;
  }
  .levers {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 26px 16px;
    padding-top: 14px;
  }
  .confirm {
    margin-top: 14px;
  }
  /* Tip (II-13): kotouč s popiskem a vedle něj Přidej. */
  .tip-dial {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }
  .tip-label {
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .dial-wrap {
    border-radius: 14px;
  }
  .keys {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  /*
   * Ukázka kroku: Potvrdit, když světlo už váží, kolik zkouška žádá; u tipu kotouč, nebo s nastaveným
   * počtem Přidej.
   */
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
  .fate {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 8px 10px;
    color: var(--text-muted);
  }
  .fate strong {
    font-family: var(--font-display);
    font-size: var(--fs-xl);
    color: var(--text);
  }
  .stones {
    display: inline-flex;
    gap: 6px;
  }
  .stone-pip {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #f6e2a6, #c9a24a 55%, #6b4c14);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
    transition:
      opacity var(--t-med),
      transform var(--t-med);
  }
  .stone-pip.spent {
    opacity: 0.25;
    transform: scale(0.7);
  }

  @keyframes pulse {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }
  @keyframes sweep-left {
    from {
      left: 85%;
      opacity: 1;
    }
    to {
      left: -30%;
      opacity: 0.4;
    }
  }
  @keyframes sweep-right {
    from {
      left: -15%;
      opacity: 1;
    }
    to {
      left: 100%;
      opacity: 0.4;
    }
  }
  @keyframes drop {
    from {
      opacity: 0;
      transform: translateY(-26px) scale(0.6);
    }
    60% {
      opacity: 1;
    }
    to {
      opacity: 0;
      transform: translateY(34px) scale(1);
    }
  }
  @keyframes fall-left {
    0% {
      opacity: 1;
      transform: translate(0, 0);
    }
    100% {
      opacity: 0;
      transform: translate(-40px, 90px) scale(0.4);
    }
  }
  @keyframes fall-right {
    0% {
      opacity: 1;
      transform: translate(0, 0);
    }
    100% {
      opacity: 0;
      transform: translate(40px, 90px) scale(0.4);
    }
  }

  /* Nízká široká obrazovka (1366 × 768): zadání stojí vedle krystalů, ne nad nimi. */
  @media (min-width: 900px) and (max-height: 820px) {
    .main {
      display: grid;
      grid-template-columns: auto minmax(0, 560px);
      justify-content: center;
      align-items: center;
      justify-items: center;
      column-gap: 36px;
      row-gap: 10px;
    }
    .main > :global(*) {
      grid-column: 1 / -1;
    }
    /* Hlavička se rozpustí do mřížky: zadání a puntíky přes celou šířku, kolo nebo váhy vlevo od řady. */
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
    .side {
      grid-column: 1;
      grid-row: 3;
    }
    .register {
      grid-column: 2;
      grid-row: 3;
    }
  }
  @media (max-height: 820px) {
    .levers {
      padding-top: 10px;
    }
    .confirm {
      margin-top: 10px;
    }
    .sum {
      padding: 2px 16px;
    }
    .sum-value {
      font-size: var(--fs-xl);
    }
  }
  @media (max-width: 880px) {
    .tide.with-ledger {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  /* Telefon: páky v jedné řadě stejně širokých sloupců (--n = počet pák). */
  @media (max-width: 560px) {
    .levers {
      display: grid;
      grid-template-columns: repeat(var(--n), minmax(0, 1fr));
      gap: 8px;
      width: 100%;
      max-width: 420px;
    }
  }
</style>
