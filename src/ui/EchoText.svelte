<!--
  Replika Echa: čitelný text a slova Lumenitů. Slovo, které hráč už přeložil v Kodexu, svítí;
  nepřeložené se ukáže jako řada glyfů a čtečka o něm řekne jen „nečitelné slovo“.
  Props: text (replika se značkami slov, viz segments v game/words/text.ts),
  visible (kolik znaků už je vypsaných; bublina repliku vypisuje postupně).
  Použití: EchoBubble.
-->
<script lang="ts">
  import Glyph from './Glyph.svelte';
  import { isDeciphered, segments } from '../game/words/text';
  import { progress } from '../game/progress/progress.svelte.ts';
  import { tr } from '../i18n';

  let { text, visible = Infinity }: { text: string; visible?: number } = $props();

  const parts = $derived(segments(text));
</script>

{#each parts as seg, k (k)}{#if seg.kind === 'text'}{seg.value.slice(0, Math.max(0, visible - seg.start))}{:else if isDeciphered(seg.key, (id) => progress.kodex.includes(id))}<span class="deciphered" title={tr('Přeloženo v Kodexu')}>{seg.value.slice(0, Math.max(0, visible - seg.start))}</span>{:else if visible > seg.start}<span class="garbled" role="img" aria-label={tr('nečitelné slovo')} title={seg.key ? tr('Zatím nečitelné. Přeloží ho Kodex.') : tr('Zatím nečitelné')}>{#each [...seg.value] as ch, j (j)}<Glyph value={ch.charCodeAt(0) & 15} size={17} />{/each}</span>{/if}{/each}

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
</style>
