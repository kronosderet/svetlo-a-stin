<!--
  Zápisník Přílivu: u každé splněné zkoušky odkud kam (dvojkově i desítkově) a kterými pákami.
  V Prázdné nádobě (tip) místo cest pákami každý pokus s kotoučem, i netrefy („3 + 12 = 15“).
  Props: cfg, trails (páky splněných zkoušek), levers (jak se páky píšou), tries (pokusy s tipem, jinak null).
  Použití: Tide.svelte (jen když má komnata presentation.ledger).
-->
<script lang="ts">
  import { fade } from 'svelte/transition';
  import Arrow from '../Arrow.svelte';
  import Rich from '../Rich.svelte';
  import { toBinaryString } from '../../core/bits';
  import { targetLabel, taskStart, type TideConfig, type TideOp } from '../../core/puzzles/tide';
  import { settings } from '../../game/settings.svelte.ts';
  import type { TipTry } from '../../game/archetypes/tideGame.svelte.ts';
  import { tr } from '../../i18n';

  interface Props {
    cfg: TideConfig;
    /** Páky použité v každé splněné zkoušce, v pořadí zkoušek (game.trails). */
    trails: TideOp[][];
    /** Jak se páky zapisují: šipkami (posun teprve objevuješ), nebo ·2, :2, +1, −1. */
    levers: 'shift' | 'math';
    /** Tip na kotouči (II-13): zápisník píše každý pokus, i netrefu („3 + 12 = 15“). */
    tries?: TipTry[] | null;
  }

  let { cfg, trails, levers, tries = null }: Props = $props();

  /** Násobek délky animací: s omezeným pohybem 0, řádek se objeví hned. */
  const m = $derived(settings.reducedMotion ? 0 : 1);
  /** Zápisník píše školně · a : (R7); páky a kolo mají lumenitské ×2 a ÷2. */
  const MARK: Record<'shift' | 'math', Record<TideOp, string>> = {
    shift: { shl: '←', shr: '→', inc: '+1', dec: '−1', not: '¬' },
    math: { shl: '·2', shr: ':2', inc: '+1', dec: '−1', not: '¬' },
  };
  /** Čtečka slyší páky tak, jak se jmenují na stěně. */
  const LEVER: Record<TideOp, string> = { shl: '×2', shr: '÷2', inc: '+1', dec: '−1', not: '¬' };
</script>

<aside class="ledger parchment" class:blank={(tries ?? trails).length === 0} aria-label={tr('Zápisník')}>
  <h2>{tr('Zápisník')}</h2>
  {#if tries}
    <!-- Tip: odkud, kolik jedniček a kam nádoba došla. Netrefy jsou bledší, pravý počet výrazný. -->
    <p class="sub">{tr('pokusy s kotoučem')}</p>
    {#if tries.length === 0}
      <p class="empty">{tr('Zatím prázdný. Každý pokus si sem zapíšeš.')}</p>
    {/if}
    <ol>
      {#each tries as t, k (k)}
        <li class:miss={!t.hit} in:fade={{ duration: 500 * m }}>
          <span class="path">
            <span class="bin">{toBinaryString(t.from, cfg.bits)}</span>
            <span class="arrow"><Arrow label={tr('na')} /></span>
            <span class="bin to">{toBinaryString(t.to, cfg.bits)}<sub>2</sub></span>
          </span>
          <span class="dec">{t.from} + {t.count} = {t.to}</span>
        </li>
      {/each}
    </ol>
  {:else}
  <p class="sub">{levers === 'shift' ? tr('moderní zápis') : tr('cesta pákami')}</p>
  {#if trails.length === 0}
    <p class="empty">{tr('Zatím prázdný. Každou splněnou zkoušku si sem zapíšeš.')}</p>
  {/if}
  <!-- Ve volné hře má konfigurace jen úlohy do prohlížené (freeShow): zápisník ukáže jen ty, jako Kaskáda. -->
  <ol>
    {#each trails.slice(0, cfg.tasks.length) as trail, k (k)}
      {@const from = taskStart(cfg, k)}
      {@const to = cfg.tasks[k].target}
      <li in:fade={{ duration: 500 * m }}>
        <span class="path">
          <span class="bin">{toBinaryString(from, cfg.bits)}</span>
          <span class="arrow"><Arrow label={tr('na')} /></span>
          <span class="bin to">{toBinaryString(to, cfg.bits)}<sub>2</sub></span>
        </span>
        <span class="dec">{from} <Arrow label={tr('na')} /> {targetLabel(cfg.tasks[k])}</span>
        <span class="ops" aria-label={tr`páky: ${trail.map((o) => LEVER[o]).join(', ')}`}>
          {#each trail as op, j (j)}<span class="op"><Rich text={MARK[levers][op]} /></span>{/each}
        </span>
      </li>
    {/each}
  </ol>
  {/if}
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
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
    font-family: var(--font-mono);
    font-size: var(--fs-md);
  }
  li {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 2px 10px;
    padding-bottom: 7px;
    border-bottom: 1px dashed rgba(92, 74, 51, 0.35);
  }
  .path {
    display: inline-flex;
    gap: 6px;
    white-space: nowrap;
  }
  .bin {
    color: var(--ink-muted);
  }
  .bin.to {
    font-weight: 700;
    color: var(--ink-red);
  }
  .arrow,
  sub {
    color: var(--ink-muted);
  }
  sub {
    font-size: 0.7em;
  }
  .dec {
    font-weight: 700;
    color: var(--ink);
  }
  .miss .bin.to,
  .miss .dec {
    font-weight: 400;
    color: var(--ink-muted);
  }
  .ops {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    width: 100%;
  }
  .op {
    padding: 0 5px;
    border: 1px solid rgba(92, 74, 51, 0.45);
    border-radius: 3px;
    font-size: var(--fs-sm);
    color: var(--ink);
  }
  @media (max-width: 880px) {
    .ledger {
      min-height: 0;
      transform: none;
    }
  }
</style>
