<!--
  Přepínač jazyka: tlačítko pro každý jazyk, popsané jménem v tom jazyce, ať ho najde i ten, kdo
  současnému jazyku nerozumí. Volba stránku načte znovu (src/i18n/index.ts), postup zůstane.
  Použití: screens/Title.svelte. Bez props.
-->
<script lang="ts">
  import { LANGS, lang, setLang } from '../i18n';
</script>

<div class="langs" role="group" aria-label="Jazyk / Language">
  {#each LANGS as l (l.id)}
    <button type="button" lang={l.id} class:on={l.id === lang} aria-pressed={l.id === lang} onclick={() => setLang(l.id)}>{l.name}</button>
  {/each}
</div>

<style>
  .langs {
    display: inline-flex;
    padding: 3px;
    gap: 3px;
    border-radius: 999px;
    background: rgba(10, 7, 4, 0.55);
    box-shadow:
      inset 0 2px 6px rgba(0, 0, 0, 0.6),
      0 1px 0 rgba(255, 236, 200, 0.1);
  }
  button {
    min-width: 44px;
    min-height: 44px;
    padding: 6px 16px;
    border: 0;
    border-radius: 999px;
    background: none;
    color: var(--text-muted);
    font: inherit;
    font-size: var(--fs-sm);
    cursor: pointer;
    transition:
      color var(--t-fast),
      background-color var(--t-fast);
  }
  button:hover {
    color: var(--text);
  }
  /* Zvolený jazyk nese kromě barvy i podtržení: informace nikdy nenese jen barva. */
  button.on {
    background: rgba(242, 193, 78, 0.16);
    color: var(--text);
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
  }
</style>
