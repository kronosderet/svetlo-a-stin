<!--
  Okno Nastavení: přepínače (zvuk, číslice, váhy, omezené animace, úsporná grafika), jméno pro
  učitele, soubor s postupem, instalace hry jako aplikace, učitelský režim, informace o hře
  a smazání postupu. Změny se ukládají hned (saveSettings), tlačítko Uložit není.
  Bez props: otevírá se přes ui.settingsOpen (game/nav.svelte.ts).
  Použití: App.svelte (nad všemi obrazovkami).
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  import Icon from './Icon.svelte';
  import ProgressFile from './ProgressFile.svelte';
  import { autofocus, isTopModal, modal } from './actions';
  import { go, ui } from '../game/nav.svelte.ts';
  import { progress, resetProgress, setName } from '../game/progress/progress.svelte.ts';
  import { unlinkFile } from '../game/progress/progressLink.svelte.ts';
  import { applyUpdate, install, pwa } from '../game/pwa.svelte.ts';
  import { saveSettings, settings, type Settings } from '../game/settings.svelte.ts';
  import { checkTeacherPin } from '../game/teacher/pin';
  import { AUTHOR, CONTACT, LICENSE_NAME, LICENSE_URL, VERSION } from '../content/about';
  import { unlock } from '../audio/sound';
  import { tr } from '../i18n';

  /** Smazání postupu má dva kroky: první klik se zeptá, druhý maže. */
  let confirmReset = $state(false);
  let resetDone = $state(false);
  let pin = $state('');
  let pinWrong = $state(false);
  /** Okno samo (kvůli Escapu: zavírá se jen to, které leží nahoře). */
  let panel: HTMLElement | undefined = $state();
  /**
   * Jméno, jak ho hráč píše. Postup ukládá oříznuté: pole navázané přímo na něj by při opravě („Jan N“,
   * smazat N) sebralo i mezeru a z dalšího písmena by bylo „JanK“.
   */
  let nameDraft = $state(progress.name);
  // Jméno se změnilo jinde (smazaný nebo načtený postup): pole ho převezme.
  $effect(() => {
    const saved = progress.name;
    untrack(() => {
      if (nameDraft.trim() !== saved) nameDraft = saved;
    });
  });

  /** Zapne učitelský režim, když PIN sedí (ověření otiskem v game/teacher/pin.ts). */
  function teacherOn(e: SubmitEvent) {
    e.preventDefault();
    if (!checkTeacherPin(pin)) {
      pinWrong = true;
      return;
    }
    settings.teacher = true;
    saveSettings();
    pin = '';
    pinWrong = false;
  }

  function teacherOff() {
    settings.teacher = false;
    saveSettings();
  }

  function openOverview() {
    close();
    go({ name: 'teacher' });
  }

  const m = $derived(settings.reducedMotion ? 0 : 1);

  /** Zavře okno a vrátí rozpracované potvrzení smazání do výchozího stavu. */
  function close() {
    ui.settingsOpen = false;
    confirmReset = false;
    resetDone = false;
  }

  function flip(key: 'sound' | 'alwaysDigits' | 'alwaysWeights' | 'reducedMotion' | 'lite') {
    settings[key] = !settings[key];
    // Kdo úspornou grafiku přepne sám, tomu ji hra už sama nezapne.
    if (key === 'lite') {
      settings.liteAuto = false;
      settings.liteSet = true;
    }
    saveSettings();
    // Prohlížeč pustí zvuk až po gestu hráče: zapnutí zvuku je takové gesto.
    if (key === 'sound' && settings.sound) unlock();
  }

  function reset() {
    if (!confirmReset) {
      confirmReset = true;
      return;
    }
    // Nejdřív odpojit soubor, aby se do něj nezapsal prázdný postup dalšího hráče.
    unlinkFile();
    resetProgress();
    confirmReset = false;
    resetDone = true;
  }

  function onKey(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !ui.settingsOpen || !isTopModal(panel)) return;
    e.preventDefault();
    close();
  }
</script>

<svelte:window onkeydown={onKey} />

<!-- Jeden řádek s přepínačem (role switch); popisek ho pojmenuje přes aria-labelledby. -->
{#snippet toggle(key: 'sound' | 'alwaysDigits' | 'alwaysWeights' | 'reducedMotion' | 'lite', label: string, desc: string)}
  <div class="row">
    <div class="row-text">
      <p class="label" id="lbl-{key}">{label}</p>
      <p class="desc">{desc}</p>
    </div>
    <button
      type="button"
      class="switch"
      class:on={settings[key]}
      role="switch"
      aria-checked={settings[key]}
      aria-labelledby="lbl-{key}"
      onclick={() => flip(key)}
    >
      <span class="knob"></span>
    </button>
  </div>
{/snippet}

{#if ui.settingsOpen}
  <div class="layer" transition:fade={{ duration: 160 * m }}>
    <button type="button" class="backdrop" tabindex="-1" aria-label={tr('Zavřít nastavení')} onclick={close}></button>
    <div class="modal panel" role="dialog" aria-modal="true" aria-labelledby="settings-title" bind:this={panel} use:modal in:fly={{ y: 20, duration: 240 * m }}>
      <header>
        <h2 id="settings-title">{tr('Nastavení')}</h2>
        <button type="button" class="icon-btn" onclick={close} aria-label={tr('Zavřít nastavení')} use:autofocus>
          <Icon name="close" />
        </button>
      </header>

      {@render toggle('sound', tr('Zvuk'), tr('Tóny krystalů a ozvěny observatoře.'))}
      {@render toggle('alwaysDigits', tr('Vždy ukazovat 0 a 1'), tr('Číslice pod krystaly i v komnatách, kde je Kodex ještě nepřeložil.'))}
      {@render toggle('alwaysWeights', tr('Vždy ukazovat váhy'), tr('Váhy krystalů i v komnatách, kde už zmizely. Opora pro ty, kdo si řadu 1, 2, 4, 8… ještě nepamatují.'))}
      {@render toggle('reducedMotion', tr('Omezit animace'), tr('Vypne pohyb pozadí, částice a přechody.'))}
      {@render toggle(
        'lite',
        tr('Úsporná grafika'),
        settings.liteAuto
          ? tr('Zapnula se sama, protože se hra na tomto počítači trhala. Bez rozostření a částic.')
          : tr('Bez rozostření a částic. Pomůže na pomalejších počítačích.'),
      )}

      <div class="row name-row">
        <label class="row-text" for="player-name">
          <span class="label">{tr('Tvé jméno pro učitele')}</span>
          <span class="desc">{tr('Uloží se do souboru s postupem, aby ho učitel v přehledu třídy poznal. Nepovinné.')}</span>
        </label>
        <!-- oninput, ne onchange: Escape okno zavře dřív, než pole ztratí fokus, a rozepsané jméno by zmizelo. -->
        <input
          id="player-name"
          class="text-input"
          type="text"
          maxlength="40"
          autocomplete="off"
          bind:value={nameDraft}
          oninput={(e) => setName(e.currentTarget.value)}
        />
      </div>

      <div class="file-row">
        <ProgressFile />
      </div>

      <!-- Instalace: podle prohlížeče tlačítko, návod pro Safari na iOS, nebo odkaz na nabídku prohlížeče. -->
      {#if pwa.supported}
        <section class="sub" aria-labelledby="app-title">
          <h3 id="app-title"><Icon name="install" size={18} /> {tr('Hra jako aplikace')}</h3>
          {#if pwa.installed}
            <p class="desc">{tr('Hra je nainstalovaná a spouští se jako aplikace.')}</p>
          {:else if pwa.canInstall}
            <p class="desc">{tr('Nainstaluj si hru: spustí se z plochy v celém okně, bez lišty prohlížeče.')}</p>
            <div class="sub-actions">
              <button type="button" class="btn btn-ghost" onclick={install}>{tr('Nainstalovat')}</button>
            </div>
          {:else if pwa.ios}
            <p class="desc">
              {tr('V Safari klepni na Sdílet a pak na Přidat na plochu. Hra se pak spouští jako aplikace a Safari postup nesmaže, ani když hru delší dobu nespustíš.')}
            </p>
          {:else}
            <p class="desc">{tr('Hru jde nainstalovat z nabídky prohlížeče (Nainstalovat aplikaci nebo Přidat na plochu).')}</p>
          {/if}
          {#if pwa.offline}<p class="desc">{tr('Hra je uložená v zařízení a poběží i bez internetu.')}</p>{/if}
          {#if pwa.update}
            <div class="sub-actions">
              <button type="button" class="btn btn-primary" onclick={applyUpdate}>{tr('Načíst novou verzi')}</button>
            </div>
          {/if}
        </section>
      {/if}

      <!-- Učitelský režim otevře všechna patra a přehled třídy; PIN jen brání, aby si ho žáci zapnuli sami. -->
      <section class="teacher sub" aria-labelledby="teacher-title">
        <h3 id="teacher-title"><Icon name="teacher" size={18} /> {tr('Učitelský režim')}</h3>
        {#if settings.teacher}
          <p class="desc">{tr('Zapnuto: všechna patra i komnaty jsou otevřené, ať jde ukázat cokoli.')}</p>
          <div class="teacher-actions">
            <button type="button" class="btn btn-primary" onclick={openOverview}>{tr('Přehled třídy')}</button>
            <button type="button" class="btn btn-ghost" onclick={teacherOff}>{tr('Vypnout')}</button>
          </div>
        {:else}
          <form class="pin" onsubmit={teacherOn}>
            <label class="visually-hidden" for="teacher-pin">{tr('PIN učitelského režimu')}</label>
            <input
              id="teacher-pin"
              class="text-input"
              type="password"
              inputmode="numeric"
              autocomplete="off"
              placeholder={tr('PIN')}
              maxlength="16"
              bind:value={pin}
              oninput={() => (pinWrong = false)}
            />
            <button type="submit" class="btn btn-ghost">{tr('Zapnout')}</button>
          </form>
          {#if pinWrong}<p class="desc err" role="status">{tr('Nesprávný PIN.')}</p>{/if}
          <p class="desc">{tr('PIN učitelům posílá autor hry:')} <a href="mailto:{CONTACT}">{CONTACT}</a></p>
        {/if}
      </section>

      <section class="sub about" aria-labelledby="about-title">
        <h3 id="about-title"><Icon name="info" size={18} /> {tr('O hře')}</h3>
        <p class="desc">
          {tr('Hru vytvořil')} <strong>{AUTHOR}</strong> {tr('ve spolupráci s')} <strong>{tr('Claude')}</strong>{tr`, umělou inteligencí od Anthropic. Verze ${VERSION}.`}
        </p>
        <p class="desc">
          {tr('Licence')} <a href={LICENSE_URL} target="_blank" rel="noopener">{LICENSE_NAME}</a>{tr(': ve veřejných školách, doma a k jiným nekomerčním účelům ji můžete volně používat, upravovat a sdílet, když uvedete autora. Soukromé školy, placené kurzy a jiné komerční užití:')} <a href="mailto:{CONTACT}">{CONTACT}</a>.
        </p>
        <p class="desc">{tr('Písma Cinzel, Cormorant Garamond, Atkinson Hyperlegible Next a Mono a výřez z Noto Sans Math: SIL Open Font License.')}</p>
      </section>

      <div class="danger">
        <button type="button" class="btn btn-ghost" class:confirm={confirmReset} onclick={reset}>
          {confirmReset ? tr('Opravdu smazat celý postup?') : tr('Smazat postup')}
        </button>
        {#if resetDone}<p role="status">{tr('Postup smazán.')}</p>{/if}
      </div>
    </div>
  </div>
{/if}

<style>
  .layer {
    position: fixed;
    inset: 0;
    z-index: 50;
    display: grid;
    place-items: center;
    padding: 16px;
  }
  /* Na nízké obrazovce (telefon na šířku) se okno posouvá uvnitř, stránka zůstane stát. */
  .modal {
    position: relative;
    width: min(480px, 100%);
    max-height: calc(100dvh - 32px);
    overflow-y: auto;
    padding: 18px 22px 22px;
    /* Tmavší kámen: okno je samý drobný text a na světlých zrnech by popisy zanikaly. */
    background-color: var(--stone-800);
  }
  .name-row label {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .text-input {
    width: 170px;
    min-height: 40px;
    padding: 6px 10px;
    border: 1px solid var(--stone-400);
    border-radius: 6px;
    background: rgba(0, 0, 0, 0.35);
    font: inherit;
    font-size: var(--fs-md);
    color: var(--text);
  }
  .text-input:focus-visible {
    outline: 2px solid var(--lumen);
    outline-offset: 2px;
  }
  .sub {
    margin-top: 18px;
    padding-top: 14px;
    border-top: 2px solid rgba(0, 0, 0, 0.35);
  }
  .sub h3 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 8px;
    font-size: var(--fs-md);
    color: var(--text);
  }
  .sub .desc {
    margin: 0 0 10px;
  }
  .teacher .err {
    color: var(--warn);
  }
  .pin,
  .sub-actions,
  .teacher-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .pin .text-input {
    width: 120px;
    letter-spacing: 0.3em;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 6px;
  }
  h2 {
    margin: 0;
    font-size: var(--fs-xl);
    color: var(--lumen);
    text-shadow: 0 2px 0 rgba(0, 0, 0, 0.6);
  }
  .row {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 14px 0;
    border-bottom: 2px solid rgba(0, 0, 0, 0.35);
    box-shadow: 0 1px 0 rgba(255, 226, 180, 0.06);
  }
  .row-text {
    flex: 1;
  }
  .row p {
    margin: 0;
  }
  .label {
    font-weight: 700;
  }
  .desc {
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  /* Páka: vytesaná drážka a mosazný jezdec */
  .switch {
    position: relative;
    flex: none;
    width: 58px;
    height: 32px;
    border: 0;
    border-radius: 999px;
    background-color: rgba(8, 6, 4, 0.55);
    box-shadow:
      inset 0 3px 7px rgba(0, 0, 0, 0.8),
      0 1px 0 rgba(255, 236, 200, 0.1);
    cursor: pointer;
  }
  .knob {
    position: absolute;
    top: 4px;
    left: 4px;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #8d806e, #4d4134 70%);
    box-shadow:
      0 2px 3px rgba(0, 0, 0, 0.6),
      inset 0 1px 0 rgba(255, 236, 200, 0.25);
    transition: transform var(--t-med) var(--heavy);
  }
  .switch.on {
    box-shadow:
      inset 0 3px 7px rgba(0, 0, 0, 0.8),
      inset 0 0 12px rgba(242, 170, 70, 0.35),
      0 1px 0 rgba(255, 236, 200, 0.1);
  }
  .switch.on .knob {
    transform: translateX(26px);
    background: radial-gradient(circle at 35% 30%, #fbe7ad, #c9a24a 55%, #6e5019);
    box-shadow:
      0 2px 3px rgba(0, 0, 0, 0.6),
      0 0 10px rgba(242, 193, 78, 0.55);
  }
  .file-row {
    padding: 14px 0 4px;
    border-top: 1px solid var(--line);
  }
  .danger {
    margin-top: 18px;
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  .danger p {
    margin: 0;
    color: var(--text-muted);
  }
  .sub a {
    color: var(--lumen);
    text-underline-offset: 2px;
  }
  .sub strong {
    color: var(--text);
  }
  .confirm {
    border-color: var(--warn);
    color: var(--warn);
  }
</style>
