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

<button type="button" class="cell" class:on class:guard class:highlight class:wrong={tried} {disabled} aria-label={label} onclick={onTouch}>
  <svg viewBox="0 0 44 44" aria-hidden="true">
    {#if guard}<rect class="frame" x="2" y="2" width="40" height="40" rx="8" />{/if}
    <polygon class="gem" points="22,5 36,14 36,30 22,39 8,30 8,14" />
    <path class="facet" d="M8 14 22 20 36 14M22 20V39" />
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
    color: #d9cdf0;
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
    fill: #221a30;
    stroke: rgba(255, 236, 200, 0.35);
    stroke-width: 1.4;
    transition: fill var(--t-fast);
  }
  .facet {
    fill: none;
    stroke: rgba(255, 236, 200, 0.16);
    stroke-width: 1;
  }
  .on .gem {
    fill: #ffd98a;
    stroke: #fff3cf;
    filter: drop-shadow(0 0 6px rgba(255, 210, 130, 0.7));
  }
  .on .facet {
    stroke: rgba(120, 70, 10, 0.35);
  }
  .frame {
    fill: rgba(176, 120, 60, 0.16);
    stroke: #b98a4e;
    stroke-width: 2;
  }
  .cross {
    fill: none;
    stroke: #ff9d7a;
    stroke-width: 3;
  }
  .text {
    position: absolute;
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    font-weight: 700;
  }
  .on .text {
    color: #2a1c06;
  }
  .cell:hover:not(:disabled) .gem {
    stroke: var(--lumen);
  }
  .cell:focus-visible,
  .highlight {
    outline: 3px solid var(--lumen);
    outline-offset: 2px;
  }
  .highlight {
    animation: ask 1.1s ease-in-out infinite alternate;
  }
  @keyframes ask {
    to {
      outline-color: #fff6dc;
    }
  }
</style>
