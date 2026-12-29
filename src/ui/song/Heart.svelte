<!--
  Srdce Observatoře: čtyři krystaly s vahami 8, 4, 2, 1 a číslo, které právě drží. Při každém úderu (beat)
  se krátce stáhne jako srdce. Hráč na krystaly nesahá, mění je jen rozkazy písně.
  Props: value (co drží), goal (co držet má, je-li dané), beat (pořadí úderu, spouští stah), still (ztichlé).
  Použití: song/Song.svelte, song/Epilogue.svelte.
-->
<script lang="ts">
  import Gem from '../Gem.svelte';
  import { heartWords } from '../../game/words/songWords';
  import { tr } from '../../i18n';

  let { value, goal = null, beat = 0, still = false }: { value: number; goal?: number | null; beat?: number | string; still?: boolean } = $props();
</script>

<div class="heart stone" class:still>
  {#key beat}
    <div class="row" class:beat={beat !== 0} role="img" aria-label={heartWords(value)}>
      {#each [8, 4, 2, 1] as w (w)}
        <span class="cell"><Gem on={(value & w) !== 0} /><span class="weight">{w}</span></span>
      {/each}
      <span class="value inlaid">{value}</span>
    </div>
  {/key}
  {#if goal !== null}<p class="goal" class:met={goal === value}>{tr`má držet ${goal}`}</p>{/if}
</div>

<style>
  .heart {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 14px 20px 12px;
    border-radius: 18px;
  }
  .row {
    --gem-w: clamp(28px, 8vw, 40px);
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .cell {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
  }
  .weight {
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    font-weight: 700;
    color: var(--text-muted);
  }
  .value {
    min-width: 1.5em;
    margin-left: 6px;
    font-family: var(--font-display);
    font-size: var(--fs-3xl);
    font-weight: 700;
    text-align: center;
  }
  .goal {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  .goal.met {
    color: var(--ok);
  }
  .beat {
    animation: thump 420ms ease-out;
  }
  .still {
    opacity: 0.8;
  }
  @keyframes thump {
    0% {
      transform: scale(1);
    }
    18% {
      transform: scale(1.09);
    }
    42% {
      transform: scale(0.98);
    }
    60% {
      transform: scale(1.04);
    }
    100% {
      transform: scale(1);
    }
  }
</style>
