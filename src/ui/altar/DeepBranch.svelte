<!--
  Odbočka do Hlubších síní na vítězné desce a závěrečné kartě: dveře s glyfem síně, věta a tlačítko.
  Stojí ve vlastním rámu nad řadou tlačítek, ne v ní: na místě Další komnaty hráči mačkají tlačítko
  zvykem. Z brány patra I pokračovalo do Hlubších síní 12 z 18 žáků a druhou skupinu musel učitel
  upozornit, kudy vede cesta do patra II (playtest 24. 11. 2026, docs/PLAYTEST.md kap. 11.1).
  Leží v altar/ z historických důvodů, ale je společná pro všechny komnaty.
  Props: text (věta nad tlačítkem), glyph (dveře), onDeep, focus (fokus jen na závěrečné kartě).
  Použití: altar/LevelComplete.svelte, altar/EndCard.svelte.
-->
<script lang="ts">
  import Glyph from '../Glyph.svelte';
  import { autofocus } from '../actions';
  import { tr } from '../../i18n';

  interface Props {
    /** Věta nad tlačítkem: co jsou Hlubší síně, nebo kam vedou. */
    text: string;
    /** Glyf dveří Hlubší síně, kam odbočka vede (jako na mapě: svítí i horní strana). */
    glyph: number;
    onDeep: () => void;
    /** Fokus na tlačítko: jen když jiná cesta dál nevede (závěrečná karta). */
    focus?: boolean;
  }

  let { text, glyph, onDeep, focus = false }: Props = $props();
</script>

<!-- Skupinu pojmenuje věta: čtečka ohlásí, kam odbočka vede, ještě před tlačítkem. -->
<div class="deep" role="group" aria-labelledby="deep-branch-text">
  <span class="door" aria-hidden="true"><Glyph value={glyph} size={30} /></span>
  <p class="text">
    <span class="label">{tr('Odbočka')}</span>
    <span id="deep-branch-text">{text}</span>
  </p>
  <button type="button" class="btn deep-btn" onclick={onDeep} use:autofocus={focus}>{tr('Do Hlubších síní')}</button>
</div>

<style>
  /* Čárkovaný rám a fialový svit Hlubších síní: odbočka, ne další krok základní cesty (zlaté tlačítko). */
  .deep {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 0 0 20px;
    padding: 12px 16px;
    border: 2px dashed rgba(148, 138, 168, 0.8);
    border-radius: 8px;
    background: rgba(18, 14, 28, 0.55);
    box-shadow: 0 0 22px rgba(148, 138, 168, 0.18);
    text-align: left;
  }
  .door {
    flex: none;
    display: grid;
    place-items: center;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    border: 2px solid rgba(148, 138, 168, 0.85);
    background: radial-gradient(circle at 35% 30%, #3d3452, #17121f 75%);
    box-shadow: 0 0 14px rgba(148, 138, 168, 0.35);
  }
  .text {
    flex: 1;
    min-width: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
    color: var(--text);
  }
  .label {
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--umbra);
  }
  .deep-btn {
    flex: none;
    border-color: rgba(10, 6, 18, 0.9);
    background-color: #4a3f63;
    font-weight: 700;
    box-shadow:
      inset 0 1px 0 rgba(230, 220, 255, 0.2),
      inset 0 -3px 0 rgba(0, 0, 0, 0.4),
      0 3px 0 rgba(0, 0, 0, 0.45),
      0 0 18px rgba(148, 138, 168, 0.35);
  }

  @media (max-width: 520px) {
    .deep {
      flex-wrap: wrap;
    }
    .deep-btn {
      flex: 1 1 100%;
    }
  }
</style>
