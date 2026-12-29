<!--
  Rozkaz jako oktáva: levá čtveřice vybírá stroj, pravá dává číslo. Pod každou čtveřicí je její glyf. Když
  ji hráč píše (onToggle), jsou krystaly tlačítka; jinak jen svítí ve stěně.
  Props: code, onToggle(bit), hintBit (krystal, na který ukazuje ukázka kroku), disabled.
  Použití: song/Song.svelte.
-->
<script lang="ts">
  import Gem from '../Gem.svelte';
  import Glyph from '../Glyph.svelte';
  import HealCell from '../healer/HealCell.svelte';
  import { toHex } from '../../core/bits';
  import { octaveWords } from '../../game/words/songWords';
  import { tr } from '../../i18n';

  let { code, onToggle, hintBit = null, disabled = false }: { code: number; onToggle?: (bit: number) => void; hintBit?: number | null; disabled?: boolean } = $props();

  const QUADS = [
    { bits: [7, 6, 5, 4], shift: 4, name: tr('co udělat'), quad: tr('levá čtveřice') },
    { bits: [3, 2, 1, 0], shift: 0, name: tr('s jakým číslem'), quad: tr('pravá čtveřice') },
  ];
  const lit = (bit: number): boolean => ((code >> bit) & 1) === 1;
  const label = (bit: number, quad: string): string =>
    tr`Krystal s váhou ${2 ** (bit % 4)}, ${quad}: ${lit(bit) ? tr('svítí') : tr('mlčí')}${hintBit === bit ? tr(', ukázka kroku') : ''}`;
</script>

<div class="octave" role="group" aria-label={onToggle ? tr`Oktáva, kterou píšeš: ${octaveWords(code)}` : tr`Oktáva ve stěně: ${octaveWords(code)}`}>
  {#each QUADS as q (q.shift)}
    <div class="quad stone-inset">
      <div class="cells" class:still={!onToggle}>
        {#each q.bits as bit (bit)}
          {#if onToggle}
            <HealCell on={lit(bit)} text={lit(bit) ? '1' : '0'} label={label(bit, q.quad)} highlight={hintBit === bit} {disabled} onTouch={() => onToggle(bit)} />
          {:else}
            <Gem on={lit(bit)} digit />
          {/if}
        {/each}
      </div>
      <p class="sign" aria-hidden="true">
        <Glyph value={(code >> q.shift) & 15} size={26} /> <strong>{toHex((code >> q.shift) & 15)}</strong> <span>{q.name}</span>
      </p>
    </div>
  {/each}
</div>

<style>
  .octave {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
  }
  .quad {
    --heal: 48px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 10px 12px 8px;
    border-radius: 12px;
  }
  .cells {
    display: flex;
    gap: 5px;
  }
  .cells.still {
    --gem-w: 24px;
    gap: 14px;
    padding: 2px 8px;
  }
  .sign {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  .sign strong {
    font-family: var(--font-mono);
    font-size: var(--fs-lg);
    color: var(--text);
  }
</style>
