<!--
  Observatoř jako věž: kupole a pod ní patra, jak vedou schody dolů, úplně dole Srdce. V epilogu se od Srdce
  nahoru patro po patru rozsvítí. Okna jsou komnaty základní cesty. Rozsvícené patro má okna plná a jméno
  jasné, takže rozdíl není jen v barvě. Se zklidněným pohybem svítí celá hned (app.css).
  Bez props. Použití: song/Epilogue.svelte.
-->
<script lang="ts">
  import { ACTS, basicRooms, floorName } from '../../content/levels';
  import { tr } from '../../i18n';

  /** Kdy se které patro rozsvítí: nejdřív Finále, kde Srdce stojí, nakonec Předsíň pod kupolí. */
  const delay = (k: number): number => 500 + (ACTS.length - 1 - k) * 420;
</script>

<div class="tower">
  <svg class="dome" viewBox="0 0 200 54" aria-hidden="true" focusable="false">
    <path class="shell" d="M22 54C22 22 54 4 100 4S178 22 178 54Z" />
    <path class="slit" style:--delay="{delay(-1)}ms" d="M92 5.6L104 4.8L112 54H88Z" />
    <path class="rib" d="M52 54C52 28 66 12 84 6M148 54C148 28 134 12 116 6" />
  </svg>
  <ol aria-label={tr('Patra observatoře')}>
    {#each ACTS as act, k (act.numeral)}
      <li style:--delay="{delay(k)}ms">
        <span class="name"><strong>{act.numeral}</strong><span class="visually-hidden">{floorName(act)}</span> <span class="title">{act.title}</span></span>
        <span class="windows" aria-hidden="true">{#each basicRooms(act) as l (l.id)}<i></i>{/each}</span>
      </li>
    {/each}
  </ol>
</div>

<style>
  .tower {
    width: 298px;
    max-width: 100%;
  }
  .dome {
    display: block;
    width: 78%;
    margin: 0 auto -1px;
  }
  .shell {
    fill: #4a3e31;
    stroke: var(--pit);
    stroke-width: 2;
  }
  .rib {
    fill: none;
    stroke: rgba(0, 0, 0, 0.45);
    stroke-width: 2;
  }
  .slit {
    fill: #ffd98a;
    animation: light 900ms ease-out var(--delay) backwards;
  }
  ol {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 27px;
    padding: 2px 10px;
    border: 1px solid var(--pit);
    border-radius: 3px;
    background: linear-gradient(180deg, #7a5a2a, #4e3a1f);
    font-size: var(--fs-sm);
    line-height: 1.2;
    text-align: left;
    color: #fff1c4;
    animation: light 900ms ease-out var(--delay) backwards;
  }
  .name {
    display: flex;
    gap: 8px;
    min-width: 0;
  }
  strong {
    width: 1.6em;
    font-family: var(--font-display);
  }
  .windows {
    display: flex;
    flex: none;
    gap: 3px;
  }
  i {
    width: 5px;
    height: 11px;
    border-radius: 3px 3px 0 0;
    background: #ffe3a3;
    box-shadow: 0 0 6px rgba(255, 200, 110, 0.9);
  }
  :global(:root[data-lite='on']) i {
    box-shadow: none;
  }
  /* Na telefonu stojí věž vedle Srdce: jména pater zůstanou jen čtečce. */
  @media (max-width: 560px) {
    .tower {
      width: 124px;
    }
    .title {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
    li {
      min-height: 22px;
      padding: 1px 7px;
      gap: 4px;
    }
    i {
      width: 4px;
      height: 9px;
    }
    .windows {
      gap: 2px;
    }
  }
  @keyframes light {
    from {
      filter: brightness(0.3) saturate(0.35);
    }
    45% {
      filter: brightness(1.5);
    }
    to {
      filter: none;
    }
  }
</style>
