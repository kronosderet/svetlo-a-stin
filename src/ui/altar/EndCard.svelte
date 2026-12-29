<!--
  Závěrečná karta prototypu po bráně posledního patra: Echo, souhrn komnat, pečetí a přeložených
  zákonů po patrech s odkazem na Shrnutí patra a věta, že další patro spí (texty v content/ending.ts).
  Otevře se z vítězné desky tlačítkem Dál; Escape a Zpět k výsledku vracejí na desku. Dokud zbývá
  Hlubší síň, nabídne stejnou odbočku jako deska (DeepBranch) a fokus dostane ona: základní cesta končí.
  Leží v altar/ z historických důvodů, ale je společná pro všechny komnaty.
  Props: level (brána posledního patra), onDeep a deepId (odbočka), onMap, onBack, test (výstupní test).
  Použití: screens/Level.svelte.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  import Glyph from '../Glyph.svelte';
  import Icon from '../Icon.svelte';
  import DeepBranch from './DeepBranch.svelte';
  import { autofocus } from '../actions';
  import { ACTS, actOf, roomNumber } from '../../content/levels';
  import { deepLine, endEcho, floorTally, sleepLine, totalTally } from '../../content/ending';
  import type { LevelDef } from '../../content/types';
  import { go } from '../../game/nav.svelte.ts';
  import { progress } from '../../game/progress/progress.svelte.ts';
  import { settings } from '../../game/settings.svelte.ts';
  import { tr } from '../../i18n';

  interface Props {
    /** Brána posledního patra, po které karta přišla (7 nebo 15). */
    level: LevelDef;
    /** Po bráně patra: do první nehotové Hlubší síně, dokud nějaká zbývá. */
    onDeep?: () => void;
    /** Hlubší síň, kam odbočka vede (glyf na dveřích). */
    deepId?: string | null;
    onMap: () => void;
    /** Zpátky na vítěznou desku komnaty. */
    onBack: () => void;
    /** Místo pro nabídku zkoušky zasvěcení (výstupní test). Podle R3 přijde s patrem V. */
    test?: Snippet;
  }

  let { level, onDeep, deepId, onMap, onBack, test }: Props = $props();

  const act = $derived(actOf(level.id));
  /** Titulek a repliky Echa podle brány, po které karta přišla. */
  const echo = $derived(endEcho(level.id));
  /** Souhrn každého patra (komnaty, pečetě, zákony) z uloženého postupu. */
  const floors = $derived(ACTS.map((a) => floorTally(a, progress.levels, progress.kodex)));
  const total = $derived(totalTally(floors, progress.kodex));
  /** Násobitel délky animací: 0 při zklidněném pohybu. */
  const m = $derived(settings.reducedMotion ? 0 : 1);
  /** Glyf dveří odbočky: Hlubší síň, kam vede, jinak první z nich (komnata 8). */
  const deepGlyph = $derived(act.glyphBase + (deepId ? roomNumber(deepId) : 8));

  /** Escape vrátí hráče na vítěznou desku. */
  function onKey(e: KeyboardEvent) {
    // Fokus skočí na hlavní tlačítko: podržený Enter z desky by ho hned stiskl.
    if (e.repeat && e.key === 'Enter') {
      e.preventDefault();
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      onBack();
    }
  }
</script>

<svelte:window onkeydown={onKey} />

<div class="wrap" transition:fade={{ duration: 200 * m }}>
  <div class="scrim" aria-hidden="true"></div>
  <div class="rays" aria-hidden="true"></div>

  <div class="card panel" role="dialog" aria-modal="true" aria-labelledby="ec-title" in:fly={{ y: 40, duration: 500 * m, delay: 100 * m }}>
    <span class="medal" aria-hidden="true"><Glyph value={act.glyphBase + roomNumber(level.id)} size={40} /></span>
    <p class="eyebrow carved">{tr`Konec prototypu · Patro ${act.numeral}`}</p>
    <h2 id="ec-title" class="inlaid">{echo.title}</h2>

    <blockquote class="quote">
      {#each echo.lines as l, k (k)}<p>{l}</p>{/each}
      <cite>{tr('Echo')}</cite>
    </blockquote>

    <!-- Souhrn po patrech; Shrnutí otevře tisknutelný přehled zákonů patra (SummaryScreen). -->
    <section class="tally parchment" aria-labelledby="ec-tally">
      <h3 id="ec-tally">{tr('Patra observatoře')}</h3>
      <ul>
        {#each floors as f, k (f.numeral)}
          <li>
            <span class="floor">
              <strong>{tr`Patro ${f.numeral}`}</strong> · {f.title}
              <span class="nums">{tr`${f.roomsDone} / ${f.rooms} komnat · ${f.seals} / ${f.sealsMax} pečetí · ${f.laws} / ${f.lawsMax} zákonů`}</span>
            </span>
            <button type="button" class="link-btn" onclick={() => go({ name: 'summary', act: k })} aria-label={tr`Shrnutí patra ${f.numeral}`}>
              <Icon name="print" size={16} /> {tr('Shrnutí')}
            </button>
          </li>
        {/each}
      </ul>
      <p class="total">{tr`Celkem ${total.seals} / ${total.sealsMax} pečetí. Kodex přeložil ${total.laws} z ${total.lawsMax} zákonů.`}</p>
    </section>

    <p class="note">{sleepLine(act)}</p>
    <!-- Místo pro zkoušku zasvěcení: stejné úlohy na začátku a na konci hry (PLAN 3.8, R3). -->
    {#if test}<div class="test">{@render test()}</div>{/if}

    {#if onDeep}
      <!-- Stejná odbočka jako na vítězné desce. Základní cesta tu končí, takže fokus dostane ona. -->
      <DeepBranch text={deepLine(act)} glyph={deepGlyph} {onDeep} focus />
    {/if}

    <div class="actions">
      <button type="button" class="btn btn-ghost" onclick={onBack}>{tr('Zpět k výsledku')}</button>
      {#if onDeep}
        <button type="button" class="btn btn-ghost" onclick={onMap}>{tr('Mapa')}</button>
      {:else}
        <button type="button" class="btn btn-primary" onclick={onMap} use:autofocus>{tr('Zpět na mapu')}</button>
      {/if}
    </div>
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
    padding: 16px;
    overflow: hidden auto;
  }
  .scrim {
    position: fixed;
    inset: 0;
    background: rgba(5, 3, 1, 0.72);
    backdrop-filter: blur(3px);
  }
  /* Tlumená záře: Srdce se teprve probouzí. */
  .rays {
    position: fixed;
    left: 50%;
    top: 50%;
    width: 160vmax;
    height: 160vmax;
    transform: translate(-50%, -50%);
    background: radial-gradient(circle, rgba(255, 140, 90, 0.26), rgba(255, 120, 60, 0.06) 30%, transparent 55%);
    animation: beat 2.4s ease-in-out infinite;
  }
  .card {
    position: relative;
    z-index: 1;
    width: min(640px, 100%);
    padding: 24px clamp(18px, 4vw, 34px);
    text-align: center;
  }
  /* Zlatá medaile: Glyph kreslí barvami --lumen a --umbra, tady tmavými, ať je glyf vyražený do zlata. */
  .medal {
    display: inline-grid;
    place-items: center;
    width: 64px;
    height: 64px;
    margin-bottom: 6px;
    border-radius: 50%;
    border: 2px solid rgba(0, 0, 0, 0.6);
    background: radial-gradient(circle at 35% 30%, #f6e2a6, #c9a24a 55%, #7d5c1e);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
    --umbra: rgba(61, 44, 12, 0.35);
    --lumen: #2e1f06;
  }
  h2 {
    margin: 4px 0 12px;
    font-size: clamp(1.8rem, 4.6vw, 2.4rem);
  }
  .quote {
    margin: 0 auto 12px;
    max-width: 46ch;
    font-family: var(--font-serif);
    font-style: italic;
    font-size: var(--fs-lg);
    line-height: 1.4;
    color: var(--text);
  }
  .quote p {
    margin: 0 0 6px;
  }
  cite {
    display: block;
    margin-top: 6px;
    font-family: var(--font-display);
    font-style: normal;
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--lumen);
  }
  .note {
    margin: 0 0 16px;
    color: var(--text-muted);
  }
  .tally {
    margin-bottom: 16px;
    padding: 12px 16px;
    border-radius: 4px;
    text-align: left;
  }
  h3 {
    margin: 0 0 6px;
    font-size: var(--fs-lg);
    text-align: center;
    color: var(--ink);
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 0;
    border-bottom: 1px dashed var(--line);
  }
  .floor {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .nums {
    font-size: var(--fs-sm);
    color: var(--ink-muted);
  }
  .total {
    margin: 8px 0 0;
    font-size: var(--fs-sm);
    font-weight: 700;
    text-align: center;
  }
  .link-btn {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    padding: 4px 10px;
    border: 1.5px solid var(--ink-muted);
    border-radius: 4px;
    background: transparent;
    font: inherit;
    font-size: var(--fs-sm);
    font-weight: 700;
    color: var(--ink-muted);
    cursor: pointer;
  }
  .link-btn:hover {
    border-color: var(--ink-red);
    color: var(--ink-red);
  }
  .test {
    margin-bottom: 16px;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
  }

  @keyframes beat {
    0%,
    100% {
      opacity: 0.55;
    }
    12% {
      opacity: 1;
    }
    30% {
      opacity: 0.7;
    }
  }
  @media (max-width: 520px) {
    li {
      flex-wrap: wrap;
    }
  }
</style>
