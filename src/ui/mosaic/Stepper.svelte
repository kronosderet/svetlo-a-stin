<!--
  Malý kamenný kotouč s jednou číslicí: šipky nad a pod, dotykové plochy 44 px, vedle sebe se jich vejde
  šest i na telefon. Na zaměřený kotouč jde číslici rovnou napsat. Za krajem jde dokola jen u glyfů.
  Props: value, min, max, hex (glyf 0–F), label (pro čtečku), spoken (hodnota slovy), highlight, disabled, onSet.
  Použití: mosaic/Runs.svelte (délky úseků), mosaic/Mixer.svelte (glyfy barvy).
-->
<script lang="ts">
  import Glyph from '../Glyph.svelte';
  import Icon from '../Icon.svelte';
  import { toHex } from '../../core/bits';
  import { tr } from '../../i18n';

  interface Props {
    value: number;
    min?: number;
    max?: number;
    hex?: boolean;
    label: string;
    spoken?: string;
    highlight?: boolean;
    disabled?: boolean;
    onSet: (value: number) => void;
  }
  let { value, min = 0, max = 15, hex = false, label, spoken, highlight = false, disabled = false, onSet }: Props = $props();

  function step(delta: number) {
    const next = value + delta;
    if (hex) onSet(next > max ? min : next < min ? max : next);
    else if (next >= min && next <= max) onSet(next);
  }
  function onKey(e: KeyboardEvent) {
    if (disabled || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowUp') step(1);
    else if (e.key === 'ArrowDown') step(-1);
    else if ((hex ? /^[0-9a-f]$/i : /^[0-9]$/).test(e.key)) onSet(Math.max(min, parseInt(e.key, 16)));
    else return;
    e.preventDefault();
    e.stopPropagation();
  }
</script>

<span class="stepper stone" class:highlight>
  <button type="button" tabindex="-1" {disabled} aria-label={tr`${label} o jedna víc`} onclick={() => step(1)}><Icon name="up" size={20} /></button>
  <span
    class="face stone-inset"
    role="spinbutton"
    tabindex={disabled ? -1 : 0}
    aria-label={label}
    aria-valuenow={value}
    aria-valuemin={min}
    aria-valuemax={max}
    aria-valuetext={spoken ?? (hex ? toHex(value) : String(value))}
    onkeydown={onKey}
  >
    <span class="digit inlaid">{hex ? toHex(value) : value}</span>
    {#if hex}<Glyph {value} size={18} />{/if}
  </span>
  <button type="button" tabindex="-1" {disabled} aria-label={tr`${label} o jedna méně`} onclick={() => step(-1)}><Icon name="down" size={20} /></button>
</span>

<style>
  .stepper {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    border-radius: 10px;
  }
  .stepper.highlight {
    box-shadow: var(--highlight-ring, 0 0 0 3px var(--lumen), 0 0 18px rgba(255, 210, 130, 0.6));
  }
  button {
    display: grid;
    place-items: center;
    width: 46px;
    height: 44px;
    border: 0;
    background: transparent;
    color: var(--text-muted);
    cursor: pointer;
  }
  button:hover:not(:disabled) {
    color: var(--lumen);
  }
  button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .face {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    width: 40px;
    min-height: 50px;
    border-radius: 6px;
  }
  .face:focus-visible {
    outline: 2px solid var(--lumen);
    outline-offset: 3px;
  }
  .digit {
    font-family: var(--font-display);
    font-size: var(--fs-xl);
    font-weight: 700;
    line-height: 1;
  }
</style>
