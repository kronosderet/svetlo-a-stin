<!--
  Epilog po poslední komnatě (F-3): Srdce tluče píseň, kterou hráč napsal, Echo řekne, co se s Lumenity
  stalo, jejich slova dostanou dnešní jména a patra se rozsvítí i se souhrnem komnat, pečetí a zákonů (texty
  v content/ending.ts). Otevře se z vítězné desky tlačítkem Dál, Escape a Zpět k výsledku vracejí na desku.
  Props: song (hráčova píseň), onMap, onBack.
  Použití: screens/Level.svelte.
-->
<script lang="ts">
  import { fade, fly } from 'svelte/transition';
  import Arrow from '../Arrow.svelte';
  import Glyph from '../Glyph.svelte';
  import Icon from '../Icon.svelte';
  import Chip from './Chip.svelte';
  import Heart from './Heart.svelte';
  import { autofocus } from '../actions';
  import { ACTS, floorName, isAdvanced, roomNumber } from '../../content/levels';
  import { EPILOGUE, floorTally, totalTally } from '../../content/ending';
  import { beatAt, run } from '../../core/puzzles/song';
  import { toHex } from '../../core/bits';
  import { go } from '../../game/nav.svelte.ts';
  import { progress } from '../../game/progress/progress.svelte.ts';
  import { settings } from '../../game/settings.svelte.ts';
  import * as sound from '../../audio/sound';
  import { tr } from '../../i18n';

  interface Props {
    /** Oktávy písně, kterou hráč napsal v poslední úloze. */
    song: readonly number[];
    onMap: () => void;
    /** Zpátky na vítěznou desku komnaty. */
    onBack: () => void;
  }

  let { song, onMap, onBack }: Props = $props();

  const act = ACTS[ACTS.length - 1];
  const gate = act.levels[act.levels.length - 1];
  /** Souhrn každého patra (komnaty, pečetě, zákony) z uloženého postupu. */
  const floors = $derived(ACTS.map((a) => floorTally(a, progress.levels, progress.kodex)));
  const total = $derived(totalTally(floors, progress.kodex));
  /** Zbývá nějaká Hlubší síň? Pak je o čem říct, že počká. */
  const deepLeft = $derived(ACTS.some((a) => a.levels.some((l) => isAdvanced(l.id) && !progress.levels[l.id])));
  /** Násobitel délky animací: 0 při zklidněném pohybu. */
  const m = $derived(settings.reducedMotion ? 0 : 1);

  /** Píseň zní dokola: Srdce bije pořád, tóny jen v prvních dvou kolech, ať nepřekřičí čtení. */
  const tune = $derived(run(song));
  let at = $state(0);
  const BEAT_MS = 900;
  const SOUNDING = 8;
  const value = $derived.by(() => {
    let heart = 0;
    let rings = 0;
    for (let k = 0; rings <= at && k < 200; k++) {
      const b = beatAt(tune, k);
      if (!b) break;
      if (b.rings) {
        heart = b.heart;
        rings += 1;
      }
    }
    return heart;
  });
  $effect(() => {
    if (settings.reducedMotion || tune.end !== 'loop') return;
    const timer = setInterval(() => {
      at = (at + 1) % 48;
      if (at < SOUNDING && at > 0) sound.playHeart(value);
    }, BEAT_MS);
    return () => clearInterval(timer);
  });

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

  <div class="card panel" role="dialog" aria-modal="true" aria-labelledby="ep-title" in:fly={{ y: 40, duration: 500 * m, delay: 100 * m }}>
    <p class="eyebrow carved">{act.title}</p>
    <h2 id="ep-title" class="inlaid">{EPILOGUE.title}</h2>

    <div class="stage">
      <Heart {value} beat={at + 1} />
      <p class="song">{tr`Tvoje píseň: ${song.map((c) => toHex(c, 2)).join(' ')}`}</p>
    </div>

    <blockquote class="quote">
      {#each EPILOGUE.lines as l, k (k)}<p>{l}</p>{/each}
      <cite>{tr('Echo')}</cite>
    </blockquote>

    <section class="today parchment" aria-label={tr('Slova Lumenitů a jejich dnešní jména')}>
      <figure>
        <span class="pair" aria-hidden="true"><Glyph value={act.glyphBase + roomNumber(gate.id)} size={64} /><Arrow label={tr('se překládá jako')} /></span>
        <Chip />
        <figcaption>{tr('Srdce v řeči glyfů a Srdce dnes: čip procesoru.')}</figcaption>
      </figure>
      <ul class="words">
        {#each EPILOGUE.words as [old, now] (old)}
          <li><strong class="ancient">{old}</strong> <Arrow label={tr('se překládá jako')} /> <strong>{now}</strong></li>
        {/each}
      </ul>
    </section>

    <!-- Souhrn po patrech, která se jedno po druhém rozsvítí; Shrnutí otevře tisknutelný přehled zákonů. -->
    <section class="tally parchment" aria-labelledby="ep-tally">
      <h3 id="ep-tally">{tr('Patra observatoře')}</h3>
      <ul>
        {#each floors as f, k (f.numeral)}
          <li class="lit" style:--delay="{600 + k * 320}ms">
            <span class="floor">
              <span><strong>{floorName(f)}</strong> · {f.title}</span>
              <span class="nums">{tr`${f.roomsDone} / ${f.rooms} komnat · ${f.seals} / ${f.sealsMax} pečetí · ${f.laws} / ${f.lawsMax} zákonů`}</span>
            </span>
            <button type="button" class="link-btn" onclick={() => go({ name: 'summary', act: k })} aria-label={`${tr('Shrnutí')}: ${floorName(f)}`}>
              <Icon name="print" size={16} /> {tr('Shrnutí')}
            </button>
          </li>
        {/each}
      </ul>
      <p class="total">{tr`Celkem ${total.seals} / ${total.sealsMax} pečetí. Kodex přeložil ${total.laws} z ${total.lawsMax} zákonů.`}</p>
    </section>

    <p class="closing">{EPILOGUE.closing}</p>
    {#if deepLeft}<p class="note">{tr('Hlubší síně, které ještě mlčí, počkají, až na ně přijde chuť.')}</p>{/if}

    <div class="actions">
      <button type="button" class="btn btn-ghost" onclick={onBack}>{tr('Zpět k výsledku')}</button>
      <button type="button" class="btn btn-primary" onclick={onMap} use:autofocus>{tr('Zpět na mapu')}</button>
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
  .card {
    position: relative;
    z-index: 1;
    width: min(680px, 100%);
    padding: 24px clamp(16px, 4vw, 34px);
    text-align: center;
  }
  h2 {
    margin: 4px 0 12px;
    font-size: clamp(1.8rem, 4.6vw, 2.4rem);
  }
  .stage {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    margin-bottom: 14px;
  }
  .song {
    margin: 0;
    font-family: var(--font-mono);
    font-weight: 700;
    color: var(--lumen-glow);
  }
  .quote {
    margin: 0 auto 14px;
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
  .today,
  .tally {
    margin-bottom: 16px;
    padding: 12px 16px;
    border-radius: 4px;
  }
  .today {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 12px 32px;
    color: var(--ink);
  }
  figure {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 6px 14px;
    max-width: 260px;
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
    color: var(--ink-muted);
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
    border: 0;
    padding: 0;
  }
  .ancient {
    min-width: 4.6em;
    color: var(--ink-red);
  }
  .tally {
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
  .lit {
    animation: light 700ms ease-out var(--delay) backwards;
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
    min-height: 44px;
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
  .closing {
    margin: 0 0 12px;
    font-family: var(--font-serif);
    font-style: italic;
    font-size: var(--fs-lg);
  }
  .note {
    margin: 0 0 16px;
    color: var(--text-muted);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
  }
  @keyframes light {
    from {
      opacity: 0.25;
      background: rgba(255, 206, 120, 0);
    }
    40% {
      background: rgba(255, 206, 120, 0.55);
    }
    to {
      opacity: 1;
      background: rgba(255, 206, 120, 0);
    }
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
  @media (max-width: 520px) {
    .tally li {
      flex-wrap: wrap;
    }
  }
</style>
