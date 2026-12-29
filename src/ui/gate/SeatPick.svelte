<!--
  Volba zdroje pro točitý kámen velkými tlačítky pod deskou (nález KS-10). Na malém displeji se vedle sebe
  na desku nevejdou plochy 44 px, takže prst snadno trefí souseda. Nabídka patří kameni, kterého se
  hráč dotkl naposledy (na desce má zlatý prstenec), šipky přejdou na jiný. Dotek na kámen ho dál
  pootočí, stejně jako u kamene s mnoha runami (Gate.svelte). Stav nedrží, volbu hlásí přes callbacky.
  Props: at, total (pořadí kamene), place (kde kámen sedí, slovy), options (zdroje se značkou jako na
  kameni), current (zvolený zdroj), hint (zdroj, na který ukazuje ukázka kroku), disabled; compact
  (úzký boční panel na telefonu na šířku: místo nadpisu jen pořadí kamene).
  Použití: Gate.svelte, ../machine/Workshop.svelte.
-->
<script lang="ts">
  import Icon from '../Icon.svelte';
  import { tr } from '../../i18n';

  interface Option {
    source: string;
    /** Značka jako na točitém kameni: krátký text s indexem, nebo krystal stálého světla či stínu. */
    text: string;
    sub?: string;
    gem?: 'on' | 'off';
    /** Odkud světlo teče, slovy: „ze vstupu A“. */
    words: string;
  }
  interface Props {
    at: number;
    total: number;
    place: string;
    options: Option[];
    current: string | null;
    hint?: string | null;
    disabled?: boolean;
    compact?: boolean;
    onStep: (delta: 1 | -1) => void;
    onPick: (source: string) => void;
  }
  let { at, total, place, options, current, hint = null, disabled = false, compact = false, onStep, onPick }: Props = $props();
</script>

<div class="seat-pick" class:compact role="group" aria-label={tr('Odkud teče světlo do točitého kamene')}>
  <div class="which">
    {#if total > 1}
      <button type="button" class="step" onclick={() => onStep(-1)} aria-label={tr('Předchozí točitý kámen')}><Icon name="back" size={22} /></button>
    {/if}
    <!-- Po šipce čtečka řekne, který kámen nabídka teď točí. -->
    <p class="place" aria-live="polite"><span class="title carved">{compact ? tr`${at} z ${total}` : tr`Točitý kámen ${at} z ${total}`}</span> <span class="where">{place}</span></p>
    {#if total > 1}
      <button type="button" class="step next" onclick={() => onStep(1)} aria-label={tr('Další točitý kámen')}><Icon name="back" size={22} /></button>
    {/if}
  </div>
  <div class="choices">
    {#each options as o (o.source)}
      <button
        type="button"
        class="choice"
        class:on={current === o.source}
        class:hl={hint === o.source}
        aria-pressed={current === o.source}
        aria-label={tr`Světlo teče ${o.words}${hint === o.source ? tr(', ukázka kroku') : ''}`}
        {disabled}
        onclick={() => onPick(o.source)}
      >
        {#if o.gem}<svg class="gem" class:on={o.gem === 'on'} viewBox="0 0 20 32" aria-hidden="true"><polygon points="10,1.5 18.5,9 18.5,23 10,30.5 1.5,23 1.5,9" /></svg
          >{:else}<span aria-hidden="true">{o.text}{#if o.sub}<sub>{o.sub}</sub>{/if}</span>{/if}
      </button>
    {/each}
  </div>
</div>

<style>
  .seat-pick {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    width: 100%;
  }
  .which {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    max-width: 320px;
  }
  .place {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    margin: 0;
    text-align: center;
    line-height: 1.25;
  }
  .title {
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .where {
    font-size: var(--fs-sm);
    color: var(--text);
  }
  .compact .which {
    gap: 4px;
  }
  .compact .where {
    font-size: var(--fs-xs);
  }
  .step,
  .choice {
    flex: none;
    display: grid;
    place-items: center;
    min-width: 44px;
    min-height: 44px;
    border: 1px solid rgba(255, 236, 200, 0.18);
    border-radius: 8px;
    background: linear-gradient(160deg, #5a4f42, #3c342b);
    color: var(--text);
    cursor: pointer;
  }
  .step.next :global(svg) {
    transform: scaleX(-1);
  }
  .choices {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
  }
  .choice {
    min-width: 52px;
    padding: 4px 10px;
    font-family: var(--font-mono);
    font-size: var(--fs-md);
    font-weight: 700;
  }
  .choice sub {
    font-size: 0.8em;
    line-height: 0;
    vertical-align: -0.3em;
  }
  .choice.on {
    border-color: var(--lumen);
    box-shadow: 0 0 0 1px var(--lumen);
  }
  .choice:disabled {
    cursor: default;
  }
  /* Stálé světlo (plný krystal) a stálý stín (prázdný), stejné značky jako na desce. */
  .gem {
    display: block;
    width: 15px;
    height: 24px;
  }
  .gem polygon {
    fill: transparent;
    stroke: var(--stone-200);
    stroke-width: 2.4;
    stroke-linejoin: round;
  }
  .gem.on polygon {
    fill: var(--lumen);
    stroke: #ffe9b0;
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
</style>
