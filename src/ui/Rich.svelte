<!--
  Text z dat hry s indexy a šipkami vysázenými písmem hry (viz richParts v game/words/text.ts).
  Fonty hry nemají znaky ₂, ⁿ ani →: indexy jdou do sub/sup, šipky kreslí Arrow.
  Props: text (řetězec z obsahu nebo slovníku hlášek).
  Použití: Kodex, kvízy, vítězná deska, účetní knihy Kaskády a Přílivu, páky, souhrn, schody, pracovní list.
-->
<script lang="ts">
  import Arrow from './Arrow.svelte';
  import { richParts } from '../game/words/text';

  let { text }: { text: string } = $props();

  const parts = $derived(richParts(text));
</script>

{#each parts as p, k (k)}{#if p.kind === 'text'}{p.value}{:else if p.kind === 'sub'}<sub>{p.value}</sub>{:else if p.kind === 'sup'}<sup>{p.value}</sup>{:else if p.kind === 'arrow'}<Arrow dir={p.dir} label={p.dir === 'right' ? '→' : '←'} />{/if}{/each}
