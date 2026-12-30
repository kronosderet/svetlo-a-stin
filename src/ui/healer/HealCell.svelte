<!--
  Krystal na desce Léčitele: malé tlačítko, svítí nebo mlčí. Hlídač má bronzový rámeček a štítek, ať se
  pozná i bez barvy. Zkoušený krystal, který poškozený není, je přeškrtnutý.
  Props: on, guard, label, text (číslo místa nebo 0/1), highlight, tried, disabled, onTouch.
  Použití: healer/Healer.svelte.
-->
<script lang="ts">
  interface Props {
    on: boolean;
    guard?: boolean;
    /** Popisek pro čtečku. */
    label: string;
    /** Co na krystalu stojí: číslice 0/1, u kruhů číslo místa. */
    text: string;
    highlight?: boolean;
    tried?: boolean;
    disabled?: boolean;
    onTouch: () => void;
  }
  let { on, guard = false, label, text, highlight = false, tried = false, disabled = false, onTouch }: Props = $props();
</script>

<button type="button" class="cell" class:on class:guard class:hl={highlight} class:wrong={tried} {disabled} aria-label={label} onclick={onTouch}>
  <svg viewBox="0 0 44 44" aria-hidden="true">
    {#if guard}<rect class="frame" x="2" y="2" width="40" height="40" rx="8" />{/if}
    <!-- Stejný tvar a hrany jako malý krystal v Gem.svelte: krystal je bit i tady. -->
    <polygon class="gem" points="22,2 35,12 35,32 22,42 9,32 9,12" />
    <path class="facet" d="M22 2V9M35 12L29 15M35 32L29 29M22 42V35M9 32L15 29M9 12L15 15" />
    {#if tried}<path class="cross" d="M9 9 35 35M35 9 9 35" />{/if}
  </svg>
  <span class="text" aria-hidden="true">{text}</span>
</button>

<style>
  .cell {
    position: relative;
    display: grid;
    place-items: center;
    width: var(--heal, 48px);
    height: var(--heal, 48px);
    padding: 0;
    border: 0;
    border-radius: 9px;
    background: none;
    color: var(--text);
    cursor: pointer;
  }
  .cell:disabled {
    cursor: default;
  }
  svg {
    width: 100%;
    height: 100%;
    overflow: visible;
  }
  .gem {
    fill: url(#gem-off);
    stroke: var(--umbra);
    stroke-width: 1.8;
    stroke-linejoin: round;
  }
  .facet {
    fill: none;
    stroke: var(--umbra);
    stroke-opacity: 0.4;
    stroke-width: 1;
  }
  .on .gem {
    fill: url(#gem-on);
    stroke: var(--lit-edge);
    filter: drop-shadow(0 0 6px rgba(255, 210, 130, 0.7));
  }
  .on .facet {
    stroke: #fff6dc;
    stroke-opacity: 0.7;
  }
  .frame {
    fill: rgba(176, 120, 60, 0.16);
    stroke: #b98a4e;
    stroke-width: 2;
  }
  .cross {
    fill: none;
    stroke: var(--warn);
    stroke-width: 3;
  }
  .text {
    position: absolute;
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    font-weight: 700;
  }
  .on .text {
    color: var(--cell-on-ink);
  }
  .cell:hover:not(:disabled) .gem {
    stroke: var(--lumen);
  }
  .cell:focus-visible {
    outline: 3px solid var(--lumen);
    outline-offset: 2px;
  }
</style>
