<!--
  Zápisník Kaskády: každá přijatá úloha pod sebou moderním zápisem, dvojkově i desítkově, výsledek
  pod čarou. Řádky skládá ledgerLines (game/words/cascadeWords.ts): násobení píše činitele školně
  s tečkou, přenos, který vytekl z pevné nádoby, přeškrtnutý v závorce, doplněk desítkově se znaménkem.
  Props: cfg (zadání komnaty), tasks (přijaté úlohy v pořadí).
  Použití: Cascade.svelte (jen když má komnata presentation.ledger).
-->
<script lang="ts">
  import { fade } from 'svelte/transition';
  import Rich from '../Rich.svelte';
  import type { CascadeConfig, CascadeTask } from '../../core/puzzles/cascade';
  import { ledgerLines } from '../../game/words/cascadeWords';
  import { settings } from '../../game/settings.svelte.ts';
  import { tr } from '../../i18n';

  let { cfg, tasks }: { cfg: CascadeConfig; tasks: CascadeTask[] } = $props();

  /** Násobek délky animací: s omezeným pohybem 0, řádek se objeví hned. */
  const m = $derived(settings.reducedMotion ? 0 : 1);
</script>

<aside class="ledger parchment" class:blank={tasks.length === 0} aria-label={tr('Zápisník')}>
  <h2>{tr('Zápisník')}</h2>
  <p class="sub">{tr('moderní zápis')}</p>
  {#if tasks.length === 0}
    <p class="empty">{tr('Zatím prázdný. Každý přijatý výsledek si sem zapíšeš.')}</p>
  {/if}
  <ol>
    {#each tasks as task, k (k)}
      <li in:fade={{ duration: 500 * m }}>
        {#each ledgerLines(cfg, task) as line, j (j)}
          <span class="sign" class:result={line.sign === '='}>{line.sign}</span>
          <span class="bin" class:result={line.sign === '='}>
            {#if line.spilled}<span class="spilled" title={tr('vyteklo z nádoby')}>({line.spilled})</span>{/if}{line.bin}<sub>2</sub>
          </span>
          <span class="dec" class:result={line.sign === '='}><Rich text={line.dec} /></span>
        {/each}
      </li>
    {/each}
  </ol>
</aside>

<style>
  /* Pergamen leží vedle desky mírně pootočený; na úzkém displeji pod deskou rovně (viz media dole). */
  .ledger {
    align-self: center;
    min-height: 210px;
    padding: 18px 20px 20px;
    border-radius: 4px;
    transform: rotate(0.6deg);
  }
  .ledger.blank {
    min-height: 0;
  }
  h2 {
    margin: 0;
    font-size: var(--fs-lg);
    color: var(--ink);
  }
  .sub {
    margin: 0 0 10px;
    font-family: var(--font-body);
    font-style: italic;
    font-size: var(--fs-sm);
    color: var(--ink-muted);
  }
  .empty {
    margin: 0;
    font-size: var(--fs-sm);
  }
  .blank .sub {
    color: inherit;
  }
  ol {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
    font-family: var(--font-mono);
    font-size: var(--fs-md);
  }
  li {
    display: grid;
    grid-template-columns: 1.2em auto 1fr;
    column-gap: 8px;
    row-gap: 1px;
    padding-bottom: 8px;
    border-bottom: 1px dashed rgba(92, 74, 51, 0.35);
  }
  .sign {
    color: var(--ink-muted);
    text-align: center;
  }
  .bin {
    justify-self: end;
    letter-spacing: 0.04em;
    color: var(--ink-muted);
  }
  .dec {
    justify-self: end;
    color: var(--ink-muted);
  }
  .bin.result {
    font-weight: 700;
    color: var(--ink-red);
  }
  .dec.result {
    font-weight: 700;
    color: var(--ink);
  }
  /* Čára jako při počítání pod sebou */
  .result {
    padding-top: 2px;
    border-top: 1.5px solid rgba(43, 31, 18, 0.55);
  }
  .spilled {
    margin-right: 1px;
    color: var(--ink-muted);
    text-decoration: line-through;
  }
  sub {
    font-size: 0.7em;
    color: var(--ink-muted);
  }
  @media (max-width: 880px) {
    .ledger {
      min-height: 0;
      transform: none;
    }
  }
</style>
