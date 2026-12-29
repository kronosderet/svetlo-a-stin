<!--
  Replika Echa: čitelný text a slova Lumenitů. Slovo, které hráč už přeložil v Kodexu, svítí;
  nepřeložené se ukáže jako řada glyfů a čtečka o něm řekne jen „nečitelné slovo“.
  Props: text (replika se značkami slov, viz segments v game/words/text.ts),
  visible (kolik znaků už je vypsaných; bublina repliku vypisuje postupně). Nevypsaný zbytek drží místo
  neviditelně: slova při vypisování neskáčou na další řádek a bublina má od začátku konečnou výšku.
  Použití: EchoBubble.
-->
<script lang="ts">
  import Glyph from './Glyph.svelte';
  import { isDeciphered, segments } from '../game/words/text';
  import { progress } from '../game/progress/progress.svelte.ts';
  import { tr } from '../i18n';

  let { text, visible = Infinity }: { text: string; visible?: number } = $props();

  const parts = $derived(segments(text));
  /** Kolik znaků části je už vypsaných. */
  const cut = (start: number) => Math.max(0, visible - start);
</script>

{#snippet typed(value: string, start: number)}{value.slice(0, cut(start))}{#if cut(start) < value.length}<span class="rest">{value.slice(cut(start))}</span>{/if}{/snippet}

{#each parts as seg, k (k)}{#if seg.kind === 'text'}{@render typed(seg.value, seg.start)}{:else if isDeciphered(seg.key, (id) => progress.kodex.includes(id))}<span class="deciphered" title={tr('Přeloženo v Kodexu')}>{@render typed(seg.value, seg.start)}</span>{:else}<span class="garbled" class:rest={visible <= seg.start} role="img" aria-label={tr('nečitelné slovo')} title={seg.key ? tr('Zatím nečitelné. Přeloží ho Kodex.') : tr('Zatím nečitelné')}>{#each [...seg.value] as ch, j (j)}<Glyph value={ch.charCodeAt(0) & 15} size={17} />{/each}</span>{/if}{/each}

<style>
  /* Slovo, které Kodex přeložil: v Echově řeči se rozsvítí. */
  .deciphered {
    color: var(--lumen);
    text-shadow: 0 0 8px rgba(255, 210, 130, 0.35);
  }
  .garbled {
    display: inline-flex;
    gap: 1px;
    vertical-align: -3px;
    padding: 0 2px;
  }
  /* Zbytek, který Echo teprve vysloví. */
  .rest {
    visibility: hidden;
  }
</style>
