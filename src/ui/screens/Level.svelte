<!--
  Komnata: hlavní herní obrazovka. Podle archetypu části vytvoří hru (src/game/archetypes/*Game)
  a vykreslí její desku (Oltář, Nápis, Kaskáda, Příliv, Brána, Deska zákona, Maska, Dílna, Mozaika,
  Léčitel, Zpěv).
  Kolem desky drží společné věci všech komnat: lištu s názvem, Echo s replikami, nápovědy
  a pobídku k nápovědě, čtečku (živá oblast), efekty a otřesy scény, klávesy, části smíšené
  brány, volnou hru po vyřešení a vítěznou desku s pečetěmi, po poslední komnatě epilog.
  Události her rozdělí obsluhám archetypů v ./level/*Events.ts, které dostanou LevelCtx.
  Prop id: id komnaty („II-7“). Otevírá ji mapa, titul (první komnata), schody a dveře
  z předchozí komnaty; App.svelte ji staví znovu pro každé id i nový pokus (run).
-->
<script lang="ts">
  import { onMount, tick, untrack } from 'svelte';
  import { fade } from 'svelte/transition';
  import Altar from '../altar/Altar.svelte';
  import LevelComplete from '../altar/LevelComplete.svelte';
  import Inscription from '../inscription/Inscription.svelte';
  import Cascade from '../cascade/Cascade.svelte';
  import Tide from '../tide/Tide.svelte';
  import Gate from '../gate/Gate.svelte';
  import Desk from '../gate/Desk.svelte';
  import Mask from '../gate/Mask.svelte';
  import Workshop from '../machine/Workshop.svelte';
  import Healer from '../healer/Healer.svelte';
  import Mosaic from '../mosaic/Mosaic.svelte';
  import Song from '../song/Song.svelte';
  import Epilogue from '../song/Epilogue.svelte';
  import EchoBubble, { type Box, type EchoPlace } from '../EchoBubble.svelte';
  import FxLayer, { type Area, type Point } from '../FxLayer.svelte';
  import Icon from '../Icon.svelte';
  import { ACTS, GREAT_GATE, actOf, advancedRooms, endsGame, entersByStairs, gateOf, getLevel, instantiate, isLaterFloor, nextAfterSolved, partsOf, roomNumber } from '../../content/levels';
  import type { PuzzleLevel } from '../../content/types';
  import { kodexById } from '../../content/kodex';
  import { patternWords, toBinaryString } from '../../core/bits';
  import { AltarGame } from '../../game/archetypes/altarGame.svelte.ts';
  import { combineResults, type GameEvent, type LevelResult } from '../../game/archetypes/baseGame.svelte.ts';
  import { CascadeGame } from '../../game/archetypes/cascadeGame.svelte.ts';
  import { InscriptionGame } from '../../game/archetypes/inscriptionGame.svelte.ts';
  import { TideGame } from '../../game/archetypes/tideGame.svelte.ts';
  import { GateGame } from '../../game/archetypes/gateGame.svelte.ts';
  import { TableGame } from '../../game/archetypes/tableGame.svelte.ts';
  import { MaskGame } from '../../game/archetypes/maskGame.svelte.ts';
  import { MachineGame } from '../../game/archetypes/machineGame.svelte.ts';
  import { HealerGame } from '../../game/archetypes/healerGame.svelte.ts';
  import { MosaicGame } from '../../game/archetypes/mosaicGame.svelte.ts';
  import { SongGame } from '../../game/archetypes/songGame.svelte.ts';
  import { Echo, EchoReader } from '../../game/echo.svelte.ts';
  import { browse } from '../../game/browse.svelte.ts';
  import { FX, fxState } from '../../game/fx.svelte.ts';
  import { DOOR_OPEN_MS, doors, enterThroughDoors } from '../../game/doors.svelte.ts';
  import { go, openKodex, ui } from '../../game/nav.svelte.ts';
  import { isCompleted, isUnlocked, progress, recordEntry, recordHint, recordResult, recordSong, unseenKodex } from '../../game/progress/progress.svelte.ts';
  import { saveSettings, settings } from '../../game/settings.svelte.ts';
  import { plainText } from '../../game/words/text';
  import * as sound from '../../audio/sound';
  import { freshFlags, mergeSpeech, tidyEcho, type LevelCtx } from './level/context';
  import { onAltar } from './level/altarEvents';
  import { onInscription, presentedTask } from './level/inscriptionEvents';
  import { onCascade } from './level/cascadeEvents';
  import { onTide } from './level/tideEvents';
  import { onGate, onTable } from './level/gateEvents';
  import { onMask } from './level/maskEvents';
  import { onMachine } from './level/machineEvents';
  import { onHealer } from './level/healerEvents';
  import { onMosaic } from './level/mosaicEvents';
  import { onSong } from './level/songEvents';
  import { commonKey, puzzleKey } from './level/keys';
  import { catchFocus } from '../actions';
  import { dockTop, freeView, revealQuiz, scrollNeeded, scrollPage } from '../reveal';
  import { tr } from '../../i18n';

  let { id }: { id: string } = $props();

  // Komponenta se v App.svelte vytváří znovu pro každé id ({#key}).
  // Komnaty na procvičování dostanou při každém vstupu nově vylosované úlohy.
  const room = instantiate(getLevel(untrack(() => id))!);
  /** Hádanky komnaty; smíšená brána jich má víc a hrají se po sobě. */
  const parts = partsOf(room);
  /** Kam vede deska: po velké bráně zpátky na základní cestu, k první neotevřené komnatě. */
  const next = nextAfterSolved(room.id, isCompleted);
  /** Záznam Kodexu, který komnata přeloží (vítězná deska ho ukáže). */
  const kodex = room.kodex ? (kodexById(room.kodex) ?? null) : null;
  const act = actOf(room.id);
  /** Poslední komnata hry: místo vítězné desky přijde rovnou epilog, pečetě ukáže on. */
  const ending = endsGame(room.id);
  /** Brána patra (komnata 7): po ní deska nabídne Další patro a Hlubší síně. */
  const isGate = room.id === gateOf(act) && !ending;

  /** Šířka hádanky v bitech (krystaly, sloupce, vstupy obvodu): podle ní se píší vzory slovy. */
  const bitsOf = (l: PuzzleLevel): number => {
    if (l.kind === 'cascade') return l.config.width;
    if (l.kind === 'gate' || l.kind === 'table') return l.config.tasks[0].circuit.inputs.length;
    if (l.kind === 'mask') return l.config.bits;
    if (l.kind === 'mosaic' || l.kind === 'healer') return 8;
    if (l.kind === 'song') return 4;
    if (l.kind === 'machine') return l.config.tasks[0].machine.inputs.length;
    return l.config.bits;
  };
  /** Aktuální část komnaty (u obyčejné komnaty celá komnata). */
  let partIndex = $state(0);
  // level a bits nejsou $state: mění se jen spolu s partIndex a game, které překreslení spustí.
  let level: PuzzleLevel = parts[0];
  let bits = bitsOf(level);
  /** Výsledky dohraných částí; po poslední se sečtou do result. */
  const partResults: LevelResult[] = [];
  /** Výsledek celé komnaty (u smíšené součet všech částí). */
  let result: LevelResult | null = $state(null);
  /** Po bráně patra: první nehotová Hlubší síň, do které už jde vstoupit. */
  const deepId = $derived(isGate && result ? (advancedRooms(act).find((l) => !isCompleted(l.id) && isUnlocked(l.id))?.id ?? null) : null);
  /** Po velké bráně: všechny Hlubší síně patra jsou hotové. */
  const deepDone = $derived(roomNumber(room.id) === GREAT_GATE && !!result && advancedRooms(act).every((l) => isCompleted(l.id)));
  /** Píseň, kterou hráč v poslední komnatě napsal: v epilogu ji zpívá Srdce. */
  let ownSong: readonly number[] = $state.raw([]);

  /** Text živé oblasti pro čtečku (aria-live na konci šablony). */
  let announcement = $state('');
  /** Hlášení z jedné chvíle (tah, replika Echa, nápověda): čtečka je dostane najednou a bez opakování. */
  let speech: string[] = [];
  /** Roste po splněné úloze, části i komnatě: deska na každou změnu odpoví pulzem světla. */
  let pulse = $state(0);
  /** Je otevřená vítězná deska (nebo epilog). */
  let showComplete = $state(false);
  /** Komnata je otevřená: výsledek je zapsaný a hráč si v ní může dál zkoušet (volná hra). */
  let ready = $state(false);
  /**
   * Hráč se z vítězné desky vrátil do otevřené komnaty. Jen pak je na trámu tlačítko Pokračovat,
   * kterým se k desce vrátí. Po vyřešení se deska ukáže sama.
   */
  let returned = $state(false);
  /** Prvek, který měl fokus, když se výsledek otevřel. */
  let resultFrom: Element | null = null;
  /** Po vyřešení se ještě chvíli dívá na hotovou hádanku (vlna světla, poslední úloha), pak přijde deska. */
  let resultTimer: ReturnType<typeof setTimeout> | undefined;
  /** Replika Echa po návratu z vítězné desky do otevřené komnaty. */
  const READY_LINE = tr('Komnata je vyřešená. Experimentuj tu, jak dlouho chceš, a pak pokračuj.');
  /** Závěrečné repliky Echa na vítězné desce (solved, s pečetí skill i replika skill). */
  let solvedLines: string[] = $state([]);
  /** Vrstva částicových efektů (jiskry, prach) nad celou obrazovkou. */
  let fx: FxLayer | undefined = $state();
  /** Scéna s deskou: odtud se měří, kde efekty začínají, a ta se otřese. */
  let stageEl: HTMLElement | undefined = $state();
  /** Roste s každým chybným potvrzením Kaskády (otřese sloupcem). */
  let wobble = $state(0);
  /** Pauza mezi splněnou částí smíšené brány a další hádankou. */
  let partTimer: ReturnType<typeof setTimeout> | undefined;

  const echo = new Echo();
  /** Slova, která Kodex už přeložil, čtečka přečte. */
  const known = (key: string) => progress.kodex.includes(key);
  // Repliky Echa slyší i čtečka obrazovky: každou, která se objeví v bublině (bublina sama je jen pro oko).
  echo.onLine = (line) => announce(plainText(line, known));
  /** Úvod komnaty, závěr části i replika posledního kroku: další věty přicházejí samy, dokud hráč nehraje. */
  const reader = new EchoReader(echo, (line) => plainText(line).length, () => ui.kodexOpen || ui.settingsOpen || document.hidden);

  /**
   * Uvíznutí: kdo v úloze dvakrát chybuje, tomu se rozzáří tlačítko nápovědy (náznak nic nestojí).
   * Kdo dlouho nic neudělá, tomu Echo náznak řekne samo. Talentovaný hráč si toho nevšimne,
   * slabší nemusí umět o pomoc požádat.
   */
  const NUDGE_SLIPS = 2;
  const NUDGE_IDLE_MS = 45_000;
  /** Chyby od posledního splněného kroku. */
  let slips = 0;
  /** Čas posledního tahu, kliknutí nebo klávesy (pro náznak po nečinnosti). */
  let lastActive = Date.now();
  /** Tlačítko nápovědy se rozzáří. */
  let nudgeHint = $state(false);

  /** Počítá chyby v úloze pro pobídku k nápovědě; splněný krok počítadlo vynuluje. */
  function watchSlips(e: GameEvent) {
    if (!('event' in e)) return;
    lastActive = Date.now();
    const ev = e.event as { type: string; correct?: boolean };
    if (ev.type === 'step' || ev.type === 'complete') {
      slips = 0;
      nudgeHint = false;
    } else if (ev.type === 'wrong' || ev.type === 'slip' || ev.type === 'reset' || (ev.type === 'pick' && ev.correct === false)) {
      slips += 1;
      if (slips >= NUDGE_SLIPS) nudgeHint = true;
    }
  }

  // Hlídač nečinnosti: po NUDGE_IDLE_MS bez akce řekne Echo první nápovědu. Hodiny stojí, když hráč
  // čte Kodex nebo Nastavení, je na jiné kartě, dívá se na desku, nebo už nápovědu má.
  $effect(() => {
    const poke = () => (lastActive = Date.now());
    const timer = setInterval(() => {
      const busy = ui.kodexOpen || ui.settingsOpen || document.hidden || showComplete;
      if (busy || game.phase !== 'play' || game.hintLevel > 0) return poke();
      if (Date.now() - lastActive >= NUDGE_IDLE_MS) {
        poke();
        game.useHint();
      }
    }, 5000);
    addEventListener('pointerdown', poke);
    addEventListener('keydown', poke);
    return () => {
      clearInterval(timer);
      removeEventListener('pointerdown', poke);
      removeEventListener('keydown', poke);
    };
  });

  /**
   * Kde Echo mluví. Volná bublina nad trámem patří na vysokou obrazovku, kde se hádanka celá vejde.
   * V nízkém okně (školní počítač) a na telefonu na šířku by zakryla ovládání nebo kvíz, proto Echo mluví
   * přímo z trámu mezi tlačítky. Úzká obrazovka na to nemá šířku: nad trámem drží proužek o dvou řádcích.
   */
  const LOW = '(max-height: 820px), (max-width: 560px)';
  const WIDE = '(min-width: 900px), (min-width: 561px) and (max-height: 500px)';
  const media = (query: string) => typeof matchMedia !== 'undefined' && matchMedia(query).matches;
  let low = $state(media(LOW));
  let wide = $state(media(WIDE));
  /** Ani na vysoké obrazovce se hádanka (nebo kvíz pod ní) s bublinou nevešla; do konce komnaty platí úsporná podoba. */
  let tight = $state(false);
  const echoPlace: EchoPlace = $derived(!low && !tight ? 'bubble' : wide ? 'beam' : 'strip');
  $effect(() => {
    const change = () => {
      low = media(LOW);
      wide = media(WIDE);
      tight = false;
      tick().then(check);
    };
    const check = () => {
      if (echoPlace === 'bubble' && document.documentElement.scrollHeight > innerHeight + 2) tight = true;
    };
    const ro = new ResizeObserver(check);
    // Hlídá se i celá komnata: dlouhá nápověda zvedne bublinu a scéna, která už nemá kam ustoupit, svou
    // velikost nezmění. Bublina by pak zakryla tlačítko pod hádankou (V-5 anglicky).
    for (const el of [stageEl, stageEl?.parentElement]) if (el) ro.observe(el);
    addEventListener('resize', change);
    return () => {
      ro.disconnect();
      removeEventListener('resize', change);
    };
  });

  /** Roste s každým dotykem scény a klávesou hádanky: rozbalená replika Echa se před tahem sbalí. */
  let folds = $state(0);
  /** Zakryl by obdélník něco, čeho se hráč v úloze (nebo v kvízu) dotýká? Podle toho se replika smí rozbalit sama. */
  function coversControls(box: Box): boolean {
    return [...(stageEl?.querySelectorAll('button, input, [tabindex="0"], .quiz') ?? [])].some((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.bottom > box.top && r.top < box.bottom && r.right > box.left && r.left < box.right;
    });
  }

  // Tab nesmí nechat zaměřený prvek pod trámem: prohlížeč při posunu k fokusu počítá s tím, co drží dole.
  $effect(() => {
    void echoPlace;
    const root = document.documentElement;
    const fit = () => (root.style.scrollPaddingBottom = `${Math.max(0, Math.round(innerHeight - dockTop())) + 8}px`);
    const ro = new ResizeObserver(fit);
    document.querySelectorAll('[data-dock]').forEach((el) => ro.observe(el));
    addEventListener('resize', fit);
    return () => {
      ro.disconnect();
      removeEventListener('resize', fit);
      root.style.scrollPaddingBottom = '';
    };
  });

  /**
   * Telefon na šířku: hádanka se posune nahoru (hlavička odjede nad okraj), ať je nad trámem vidět
   * celá. Stejně po další části komnaty a po otočení telefonu. Jinde se stránka posune, jen když by
   * ovládání úlohy (hlavně tlačítko, kterým se potvrzuje) zůstalo pod trámem, a nejvýš po zadání.
   */
  const PHONE_LANDSCAPE = '(max-height: 500px) and (orientation: landscape)';
  /** Hádanky skládané pod sebe (krystaly, nápis, sloupce, páky): celé se vejdou na výšku. */
  const TALL = ['altar', 'inscription', 'cascade', 'tide'];
  /** Výzva otočit telefon na výšku: krátce nahoře, když se hádanka na šířku nevejde. */
  let rotateTip = $state(false);
  let tipTimer: ReturnType<typeof setTimeout> | undefined;
  /** Posune hádanku na telefonu na šířku do zorného pole a případně ukáže výzvu k otočení. */
  function showStage() {
    rotateTip = false;
    clearTimeout(tipTimer);
    tick().then(() => {
      // Otevřený kvíz (otočení telefonu, zkratka rovnou k otázkám) má přednost před začátkem desky.
      const quiz = stageEl?.querySelector<HTMLElement>('.quiz');
      if (quiz) return revealQuiz(quiz, true);
      if (!matchMedia(PHONE_LANDSCAPE).matches) {
        // Kvíz uprostřed komnaty (F-3) nechal stránku posunutou dolů: další část začíná zadáním.
        scrollPage(Math.min(0, stageEl?.getBoundingClientRect().top ?? 0), true);
        return showControls(true);
      }
      stageEl?.scrollIntoView({ block: 'start', behavior: 'instant' });
      const content = stageEl?.firstElementChild?.getBoundingClientRect();
      const bar = document.querySelector('.actionbar')?.getBoundingClientRect();
      if (TALL.includes(game.kind) && content && bar && content.bottom > bar.top + 4) {
        rotateTip = true;
        tipTimer = setTimeout(() => (rotateTip = false), 7000);
      }
    });
  }
  /** Posune stránku dolů, aby bylo ovládání úlohy nad trámem; zadání přitom zůstane na obraze. */
  function showControls(calm: boolean) {
    const top = stageEl?.getBoundingClientRect().top ?? 0;
    const bottoms = [...(stageEl?.querySelectorAll('button, input') ?? [])].map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0).map((r) => r.bottom);
    if (!bottoms.length || top <= 0) return;
    const need = scrollNeeded([{ top, bottom: Math.max(...bottoms) }], freeView());
    scrollPage(Math.min(need, top), calm);
  }
  // void partIndex: závislost efektu, ať se scéna posune znovu po každé další části.
  $effect(() => {
    void partIndex;
    showStage();
  });
  $effect(() => {
    const mq = matchMedia(PHONE_LANDSCAPE);
    mq.addEventListener('change', showStage);
    return () => mq.removeEventListener('change', showStage);
  });

  /** Co potřebuje obsluha událostí jednotlivých archetypů (src/ui/screens/level). */
  const ctx: LevelCtx = {
    // Hra drží i zkoušku navíc, kterou brána přidá po ukázce kroku.
    level: () => game.level,
    bits: () => bits,
    echo,
    readOn: () => reader.read(),
    announce,
    words,
    failFx,
    stepFx,
    puff: (at, amount) => fx?.puff(at, amount),
    centerOf,
    stage: () => stageEl,
    pulse: () => (pulse += 1),
    wobble: () => (wobble += 1),
    said: freshFlags(),
  };

  // $state.raw: reaktivní je jen výměna celé hry (další část, listování ve volné hře). Stav uvnitř
  // si hra drží sama ($state ve třídě).
  let game = $state.raw(createGame());

  // Nová úloha může být vyšší než ta předchozí (vlastní píseň ve Finále) a tlačítko odsune pod trám.
  const taskAt = $derived(game.phase === 'play' && !game.holding ? game.step : -1);
  $effect(() => {
    if (taskAt > 0) tick().then(() => showControls(settings.reducedMotion));
  });

  /**
   * Ukázka kroku slovy (Dílna a Brána): mění se s každým tahem, takže ji Echo po tahu řekne znovu,
   * třeba „Do zvýrazněného kamene patří Výluka…“ a nakonec „Stroj je hotový. Spusť Zkoušku.“
   */
  const stepText = $derived('stepHint' in game ? game.stepHint : null);
  /** Naposledy řečená ukázka kroku: stejná věta podruhé nezazní (nastavuje ji i nápověda 3). */
  let saidStep: string | null = null;
  $effect(() => {
    const text = stepText;
    if (!text || text === saidStep) return;
    saidStep = text;
    untrack(() => {
      echo.say([text], 'hint');
      announce(text);
    });
  });

  /** Dohrané části komnaty (u smíšené brány všechny, jinak jediná): ve volné hře se jimi listuje. */
  const finished: ReturnType<typeof createGame>[] = [];

  /** Volná hra: všechny úlohy komnaty po řadě, u smíšené brány přes všechny její části. */
  const browseList = $derived(ready ? finished.flatMap((g, p) => Array.from({ length: g.freeCount }, (_, k) => ({ p, k }))) : []);
  /** Pořadí právě ukázané úlohy v browseList (−1 mimo volnou hru). */
  const browseAt = $derived(browseList.findIndex((e) => e.p === partIndex && e.k === game.freeAt));

  /** Volná hra: přejde na úlohu s daným pořadím. Ukáže se vyřešená a dá se s ní dál experimentovat. */
  function showTask(at: number) {
    const target = browseList[at];
    if (!target) return;
    if (target.p !== partIndex) {
      game.dispose();
      partIndex = target.p;
      level = parts[target.p];
      bits = bitsOf(level);
      ctx.said = freshFlags();
      game = finished[target.p];
    }
    keepBrowsing(document.activeElement?.closest('.browse button')?.getAttribute('aria-label'));
    game.freeShow(target.k);
    sound.playTick();
    announce(tr`Úloha ${at + 1} z ${browseList.length}${parts.length > 1 ? `: ${level.title}` : ''}.`);
  }

  // Kosočtverečky úloh nad hádankou podle tohohle ukážou šipky listování.
  $effect(() => {
    browse.total = browseList.length;
    browse.at = browseAt;
    browse.show = showTask;
  });
  // Při odchodu z komnaty listování vypnout, ať šipky jinde neukazují na zmizelou hru.
  $effect(() => () => {
    browse.total = 0;
    browse.show = null;
  });

  /** Hra pro aktuální část podle archetypu; všechny hlásí události do handle. */
  function createGame() {
    switch (level.kind) {
      case 'altar':
        return new AltarGame(level, handle);
      case 'inscription':
        return new InscriptionGame(level, handle);
      case 'cascade':
        return new CascadeGame(level, handle);
      case 'tide':
        return new TideGame(level, handle);
      case 'gate':
        return new GateGame(level, handle);
      case 'table':
        return new TableGame(level, handle);
      case 'mask':
        return new MaskGame(level, handle);
      case 'machine':
        return new MachineGame(level, handle);
      case 'mosaic':
        return new MosaicGame(level, handle);
      case 'healer':
        return new HealerGame(level, handle);
      case 'song':
        return new SongGame(level, handle);
    }
  }

  // Vstup do komnaty: úvod Echa (smíšená brána nejdřív svůj, pak úvod první části) a zápis pokusu
  // do postupu (přehled třídy počítá vstupy). Čtení úvodu začíná, až se rozjedou dveře.
  echo.say(room.kind === 'mixed' ? [...room.echo.intro, ...level.echo.intro] : level.echo.intro);
  reader.read(doors.phase === 'idle' ? 0 : -DOOR_OPEN_MS);
  recordEntry(room.id);

  // Úklid časovačů při odchodu, ať nic nedoběhne do další obrazovky.
  $effect(() => () => {
    clearTimeout(partTimer);
    reader.stop();
    clearTimeout(tipTimer);
    clearTimeout(resultTimer);
    game.dispose();
  });

  /**
   * Zkratka přes první část smíšené komnaty (příznak knownBoard). „Desku znám“ (III-2 až III-4): kdo
   * zákon runy zná, smí zkoumání přeskočit a desku pak vyplní zpaměti, s lampou pod závojem, takže ji
   * nemůže opsat z obvodu. „Glyfy znám“ (V-1): kdo má glyfy přeložené z Hlubších síní, jde rovnou na oktávu,
   * a kdo má i Dvojznak (I-14), přeskočí s nimi i oktávu a zbudou mu jen otázky (HD-04).
   */
  let knownBoard = false;
  const KNOWN = {
    gate: { label: tr('Desku znám'), title: tr('Přeskočit zkoumání a vyplnit desku zákona zpaměti'), echo: tr('Dobře. Desku napiš zpaměti, lampu zahalím.') },
    inscription: { label: tr('Glyfy znám'), title: tr('Přeskočit čtení jednoho glyfu a jít rovnou na oktávu'), echo: tr('Dobře. Glyfy už číst umíš, jdeme rovnou na oktávu.') },
  } as const;
  const ALL_GLYPHS = { label: KNOWN.inscription.label, title: tr('Přeskočit čtení glyfů a jít rovnou na otázky'), echo: tr('Dobře. Glyfy i oktávu už číst umíš. Zbývají otázky.') } as const;
  /** Má hráč to, co část učí, přeložené v Kodexu? */
  const knows = (l: PuzzleLevel | undefined): boolean => {
    const mark = l?.presentation.knownBoard;
    return !!mark && (mark === true || progress.kodex.includes(mark.kodex));
  };
  /** Smí tahle část nabídnout zkratku? Zkoumání Brány jen před deskou zákona, Nápis před další částí nebo otázkami. */
  function knownFits(l: PuzzleLevel, nextPart: PuzzleLevel | undefined): boolean {
    if (!nextPart) return l.kind === 'inscription' && !!l.quiz?.length;
    if (l.kind === 'gate') return l.config.tasks.every((t) => t.mode === 'explore') && nextPart.kind === 'table';
    return l.kind === 'inscription';
  }
  // Podle game (je $state.raw), ne podle level: ten se mění spolu s hrou, ale sám reaktivní není.
  const shortcut = $derived.by(() => {
    if (game.kind === 'inscription' && (partIndex + 1 === parts.length || knows(parts[partIndex + 1]))) return ALL_GLYPHS;
    return game.kind === 'gate' || game.kind === 'inscription' ? KNOWN[game.kind] : null;
  });
  const canKnow = $derived(
    !ready &&
      game.phase === 'play' &&
      game.kind === level.kind &&
      !!shortcut &&
      knows(level) &&
      knownFits(level, parts[partIndex + 1]),
  );
  /** Tlačítko zkratky: přeskočí část. Za zkoumáním dostane Deska zákona lampu pod závojem. */
  function knowBoard() {
    if (!canKnow || !shortcut) return;
    knownBoard = true;
    if (partIndex + 1 === parts.length) echo.say([shortcut.echo]);
    game.skip();
  }

  /** Smíšená brána: po splněné části přijde další hádanka. */
  function nextPart() {
    const done = knownBoard && shortcut ? [shortcut.echo] : level.echo.solved;
    /** Zkratka přeskočí i další část: hráč ji má přeloženou také a zbydou z ní otázky. */
    const through = knownBoard && level.kind === 'inscription' && knows(parts[partIndex + 1]);
    announce(tr`Část ${partIndex + 1} z ${parts.length} splněna.`);
    // Replika posledního kroku přišla v téže chvíli: nezmizí, závěr části se za ni jen přidá.
    const kept = echo.fresh;
    if (done.length) echo.follow(done);
    const topic = echo.topic;
    const doneSerial = echo.serial;
    const said = Date.now();
    pulse += 1;
    sound.playGrind(0.8);
    stepFx('.row', '.board', '.register', '.wall');
    partTimer = setTimeout(
      () => {
        finished[partIndex] = game;
        // Dohraná část se odkládá na později (volná hra): nic z ní už nesmí doběhnout do další.
        game.dispose();
        partIndex += 1;
        level = parts[partIndex];
        if (knownBoard && level.kind === 'table') {
          const pres = level.presentation;
          level = { ...level, presentation: { ...pres, veilLamp: true, task: tr`${pres.task} Lampa je pod závojem: piš zpaměti.` } };
        }
        knownBoard = false;
        bits = bitsOf(level);
        ctx.said = freshFlags();
        slips = 0;
        nudgeHint = false;
        game = createGame();
        // Kvíz si vezme fokus sám, úvod části, kterou hráč umí, nezazní.
        if (through) return game.skip();
        // Tlačítko, kterým část skončila, zmizelo s deskou. Fokus dostane jméno nové části hned nad ní:
        // Tab pokračuje prvním prvkem desky, Enter dál potvrzuje a zadání přečte čtečce jen hlášení níž.
        focusPart();
        // Závěr části (i replika kroku před ním) často nese hlavní myšlenku („Stejná deska… Zrcadlo!“):
        // úvod další části se za něj jen přidá a Echo na něj přejde samo, až jde závěr přečíst
        // (vypisování a čtení). Kdo mezitím listoval dál sám, má na aktuální replice čas od začátku.
        if ((kept || done.length) && echo.topic === topic) {
          echo.add(level.echo.intro);
          reader.read(echo.serial === doneSerial ? Date.now() - said : 0);
        } else {
          echo.say(level.echo.intro);
          reader.read();
        }
        // Zadání podle první úlohy části, jako nad deskou (Oktáva začíná zápisem, H-I-19).
        announce(tr`Část ${partIndex + 1} z ${parts.length}: ${level.title}. ${presentedTask(level)}`);
      },
      settings.reducedMotion ? 400 : 1600,
    );
  }

  /** Hlášení pro čtečku: sbírá se do konce téhle chvíle (mikroúloha), pak zazní spojené. */
  function announce(text: string) {
    if (speech.length === 0) queueMicrotask(flushSpeech);
    speech.push(text);
  }

  // Stejný text podruhé by živá oblast nepřečetla (obsah se nezměnil), proto mezera navíc.
  function flushSpeech() {
    const text = mergeSpeech(speech);
    speech = [];
    if (text) announcement = announcement === text ? `${text} ` : text;
  }

  /** Vzor krystalů pro hlášky: číslicemi, kde je hra ukazuje (nebo je hráč chce), jinak slovy. */
  function words(mask: number): string {
    return level.presentation.showDigits || settings.alwaysDigits ? toBinaryString(mask, bits) : patternWords(mask, bits);
  }

  /** Střed prvního nalezeného prvku scény (odkud efekt vychází). */
  function centerOf(...selectors: string[]): Point {
    for (const sel of selectors) {
      const el = stageEl?.querySelector(sel);
      if (el) {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }
    }
    const r = stageEl?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 };
  }

  /** Vodorovný rozsah scény a její horní okraj: odtud padá prach při chybě a výhře. */
  function stageArea(): Area {
    const r = stageEl?.getBoundingClientRect();
    return r ? { left: r.left, right: r.right, top: Math.max(0, r.top) } : { left: 0, right: innerWidth, top: 0 };
  }

  /** Otřes scény: při chybě prudký ráz, při otevření komnaty dlouhé dunění. */
  function shake(kind: 'fail' | 'win') {
    if (settings.reducedMotion || !stageEl) return;
    const s = kind === 'fail' ? FX.fail : FX.win;
    // [x px, y px, otočení °] pro ráz při chybě; dunění při otevření komnaty je drobné chvění.
    const hits = [
      [0, 0, 0],
      [-9, 2, -0.4],
      [8, -2, 0.35],
      [-5, 1, -0.2],
      [3, 0, 0.1],
      [0, 0, 0],
    ];
    const frames =
      kind === 'fail'
        ? hits.map(([x, y, r]) => ({ transform: `translate(${x * s}px, ${y * s}px) rotate(${r * s}deg)` }))
        : Array.from({ length: 14 }, (_, k) => ({
            transform: k === 13 ? 'none' : `translate(${(Math.random() * 2 - 1) * 3 * s}px, ${(Math.random() * 2 - 1) * 2 * s}px)`,
          }));
    stageEl.animate(frames, { duration: kind === 'fail' ? 520 : 1100, easing: 'ease-out' });
  }

  /** Chyba: mechanismus nepovolí (zvuk, otřes, prach ze stropu). */
  function failFx(...selectors: string[]) {
    sound.playFail();
    tick().then(() => {
      fx?.fail(centerOf(...selectors), stageArea());
      shake('fail');
    });
  }

  /** Splněný krok: vlna světla a jiskry z místa, kde se to stalo. */
  function stepFx(...selectors: string[]) {
    tick().then(() => fx?.step(centerOf(...selectors)));
  }

  /**
   * Jediný příjemce událostí hry. Události archetypů jdou obsluhám v ./level/*Events.ts, společné
   * události (nápověda, kvíz, vyřešení části nebo komnaty) zpracuje komnata sama.
   */
  function handle(e: GameEvent) {
    // Tah hráče: Echo přestane listovat úvodem samo, kdo už hraje, bublinu nečte.
    if ('event' in e) reader.stop();
    watchSlips(e);
    switch (e.kind) {
      case 'altar':
        onAltar(ctx, e.event, e.state);
        break;
      case 'inscription':
        onInscription(ctx, e.event, e.state);
        break;
      case 'cascade':
        onCascade(ctx, e.event, e.state);
        break;
      case 'tide':
        onTide(ctx, e.event, e.state);
        break;
      case 'gate':
        onGate(ctx, e.event, e.state);
        break;
      case 'table':
        onTable(ctx, e.event, e.state);
        break;
      case 'mask':
        onMask(ctx, e.event, e.state);
        break;
      case 'machine':
        onMachine(ctx, e.event, e.state);
        break;
      case 'healer':
        onHealer(ctx, e.event, e.state);
        break;
      case 'mosaic':
        onMosaic(ctx, e.event, e.state);
        break;
      case 'song':
        onSong(ctx, e.event, e.state);
        break;
      case 'hint': {
        nudgeHint = false;
        const step = e.level >= 3 ? stepText : null;
        if (step) saidStep = step;
        // Úloha Brány může mít vlastní nápovědy (zkoumání nebo větvení uprostřed komnaty s řetězy).
        const hints: readonly (string | undefined)[] = ('taskHints' in game && game.taskHints) || level.hints;
        // Třetí text mají jen komnaty, kde ukázka kroku nemusí mít vlastní větu. Kde chybí, ukázka
        // kroku jen zvýrazní a větu řekne, jakmile ji má (třeba po pauze se splněnou úlohou).
        const said = step ?? hints[e.level - 1];
        const extra = e.extra ? tr('Na konec pak přibude ještě jedna podobná zkouška, tu zkus bez ukázky.') : '';
        recordHint(room.id, e.level >= 3);
        if (!said && !extra) break;
        const text = said && extra ? `${said} ${extra}` : said || extra;
        echo.say([text], 'hint');
        announce(tr`Nápověda ${e.level}: ${plainText(text, known)}`);
        break;
      }
      case 'settled':
        // Deska sedí a ukázka kroku by nic neukázala: hra jen řekne, co zbývá, a nic nezapočítá.
        nudgeHint = false;
        echo.say([e.text], 'hint');
        announce(tr`Nápověda: ${e.text}`);
        break;
      case 'quiz': {
        const btn = document.activeElement instanceof HTMLElement ? document.activeElement.getBoundingClientRect() : null;
        const at = btn ? { x: btn.left + btn.width / 2, y: btn.top + btn.height / 2 } : centerOf('.quiz');
        if (e.correct) {
          sound.playChime();
          fx?.step(at);
        } else {
          sound.playFail();
          fx?.puff(at, 22 * FX.fail);
          shake('fail');
        }
        break;
      }
      case 'solved': {
        partResults.push(e.result);
        if (partIndex + 1 < parts.length) {
          nextPart();
          break;
        }
        if (ending && game.kind === 'song') {
          ownSong = game.state.lines;
          recordSong(ownSong);
        }
        const total = combineResults(partResults);
        result = total;
        const lines = room.echo;
        sound.playSolved(bits);
        recordResult(room.id, total, room.kodex);
        // S pečetí přesnosti věta navíc, po delší cestě náznak, že to šlo kratší.
        const extra = total.seals.skill ? lines.skill : total.moves > total.par ? lines.longer : undefined;
        solvedLines = extra ? [...lines.solved, extra] : [...lines.solved];
        pulse += 1;
        fxState.wins += 1;
        sound.playRumble();
        tick().then(() => {
          fx?.win(centerOf('.row', '.board', '.register', '.wall'), stageArea());
          shake('win');
        });
        // Vítězná deska přijde sama, jen co se hotová hádanka ukáže. Komnata zůstává otevřená:
        // z desky se do ní hráč může vrátit a dál v ní zkoušet.
        finished[partIndex] = game;
        ready = true;
        // Závěr hry řekne i čtečce až epilog, tady by zazněl podruhé a jen jí.
        announce(tr`Komnata otevřena. ${ending ? '' : solvedLines.map((t) => plainText(t, known)).join(' ')}`);
        resultTimer = setTimeout(autoResult, ending ? END_DELAY_MS : settings.reducedMotion ? RESULT_DELAY_CALM_MS : RESULT_DELAY_MS);
        break;
      }
    }
    if ('event' in e) tidyEcho(echo, e.event.type);
  }

  /** Pootočení kotouče Nápisu o delta (šipky nahoru a dolů, ovládání kotouče v Dial.svelte). */
  function nudge(wheel: number, delta: number) {
    if (game.kind !== 'inscription') return;
    game.nudge(wheel, delta);
    sound.playTick();
  }

  /**
   * Za jak dlouho po vyřešení přijde vítězná deska: poslední úloha zůstane chvíli na očích a doběhne
   * vlna světla (otřes scény při otevření komnaty trvá 1,1 s). Se zklidněným pohybem dřív.
   */
  const RESULT_DELAY_MS = 1300;
  const RESULT_DELAY_CALM_MS = 450;
  /** Po posledním tahu hry: Srdce celé zezlátne a Echo má poslední větu, ať se dá přečíst, než přijde epilog. */
  const END_DELAY_MS = 3200;

  /**
   * Vítězná deska (výsledek, pečetě, cesta dál): po vyřešení sama, po návratu do komnaty tlačítkem
   * Pokračovat. Kamenné dveře se otevřou až cestou do další komnaty (enterThroughDoors).
   */
  function openResult() {
    clearTimeout(resultTimer);
    if (!result || showComplete) return;
    // Píseň puštěná ve volné hře by zněla dál pod epilogem, který zpívá svou.
    if (game.kind === 'song') game.stop();
    resultFrom = document.activeElement;
    showComplete = true;
    sound.playReveal();
  }

  /** Deska sama po vyřešení: s otevřeným Kodexem nebo nastavením počká, až je hráč zavře (jinak by byla pod nimi). */
  function autoResult() {
    if (ui.kodexOpen || ui.settingsOpen) resultTimer = setTimeout(autoResult, 400);
    else openResult();
  }

  /** Z výsledku zpátky do vyřešené komnaty, ať v ní hráč může dál experimentovat. */
  function backToRoom() {
    showComplete = false;
    // Poprvé se deska otevřela sama, takže fokus nemá kam se vrátit: dostane ho nadpis, jako po příchodu. Podruhé
    // prvek, ze kterého ji hráč otevřel. Samo okno (modal) si pamatuje první otevření, když ho hráč vrátí dřív, než zmizí.
    const from = returned && resultFrom instanceof HTMLElement && resultFrom.isConnected && resultFrom !== document.body ? resultFrom : titleEl;
    from?.focus({ preventScroll: true });
    if (returned) return;
    returned = true;
    echo.say([READY_LINE]);
    announce(tr('Zpátky v otevřené komnatě. Prvky si můžeš dál zkoušet, výsledek a pečetě ukáže tlačítko Pokračovat.'));
  }

  /** Znovu: komnata se vytvoří od začátku (a u procvičování vylosuje nové úlohy). */
  function restart() {
    clearTimeout(partTimer);
    go({ name: 'level', id: room.id, run: Date.now() });
  }

  /** Zvuk z lišty komnaty; zapnutí je gesto hráče, takže smí rovnou odemknout zvuk prohlížeče. */
  function toggleSound() {
    settings.sound = !settings.sound;
    saveSettings();
    if (settings.sound) sound.unlock();
  }

  /** Nadpis komnaty: po příchodu (dveřmi, z mapy, ze schodů, Znovu) na něj skočí fokus. */
  let titleEl: HTMLElement | undefined = $state();
  // Zaměřené tlačítko staré obrazovky zmizelo s ní a fokus spadl na <body>: čtečka by o nové komnatě
  // nic neřekla a Tab by začal od začátku stránky. Hádanka, která si fokus vzala sama, ho nechá.
  onMount(() => catchFocus(titleEl));
  /** Přehled částí smíšené komnaty. */
  let trialsEl: HTMLElement | undefined = $state();
  /** Jméno nové části dostane fokus, když ho přechod mezi částmi vzal. */
  function focusPart() {
    tick().then(() => catchFocus(trialsEl?.querySelector<HTMLElement>('.now')));
  }
  /**
   * Volná hra: fokus zůstane na tlačítku, kterým hráč listuje (used = jeho popisek), i když ho nová část vymění.
   * Na kraji šipka zhasne a fokus převezme kosočtverec úlohy. Spadlý na stránku by další Enter otevřel výsledek.
   */
  function keepBrowsing(used: string | null | undefined) {
    tick().then(() => {
      const buttons = [...(stageEl?.querySelectorAll<HTMLButtonElement>('.browse button:not(:disabled)') ?? [])];
      const current = buttons.find((b) => b.hasAttribute('aria-current'));
      if (used) (buttons.find((b) => b.getAttribute('aria-label') === used) ?? current)?.focus({ preventScroll: true });
      else catchFocus(current);
    });
  }

  /**
   * Klávesy komnaty: nejdřív klávesy hádanky (./level/keys.ts), pak společné Enter (k výsledku),
   * Ctrl+Z (Zpět) a H (Nápověda). Nad Kodexem, Nastavením a vítěznou deskou mlčí.
   */
  function onKey(ev: KeyboardEvent) {
    if (ui.kodexOpen || ui.settingsOpen || showComplete) return;
    // Podržený Enter by potvrzoval pořád dokola (a z vítězné desky by přeskočil do nové komnaty).
    // Ani tlačítko pod fokusem: nápověda by dala všechny tři stupně a odpověď v kvízu by přeskočila vysvětlení.
    if (ev.repeat && ev.key === 'Enter') return ev.preventDefault();
    if (puzzleKey(game, ev)) {
      ev.preventDefault();
      folds += 1;
      return;
    }
    const plain = !ev.ctrlKey && !ev.metaKey && !ev.altKey;
    // V otevřené komnatě Enter pokračuje k výsledku, i dřív, než se deska ukáže sama
    // (tlačítka na desce si Enter nechávají).
    if (ready && plain && ev.key === 'Enter' && !(ev.target instanceof HTMLButtonElement)) {
      ev.preventDefault();
      openResult();
      return;
    }
    const common = commonKey(ev);
    if (common === 'undo') {
      ev.preventDefault();
      game.undo();
    } else if (common === 'hint') game.useHint();
  }
</script>

<svelte:window onkeydown={onKey} />

<div class="level" class:mixed={parts.length > 1}>
  <header class="topbar">
    <button type="button" class="icon-btn" onclick={() => go({ name: 'map' })} aria-label={tr('Zpět na mapu')}>
      <Icon name="back" />
    </button>
    <div class="where">
      <span class="act carved hide-narrow">{act.title}</span>
      <h1 class="inlaid" tabindex="-1" bind:this={titleEl}><span class="code">{room.id}</span> {room.title}</h1>
    </div>
    <div class="tools">
      <button
        type="button"
        class="icon-btn hide-xs"
        onclick={toggleSound}
        aria-label={settings.sound ? tr('Vypnout zvuk') : tr('Zapnout zvuk')}
        title={settings.sound ? tr('Vypnout zvuk') : tr('Zapnout zvuk')}
      >
        <Icon name={settings.sound ? 'sound-on' : 'sound-off'} />
      </button>
      <button type="button" class="icon-btn" onclick={() => (ui.settingsOpen = true)} aria-label={tr('Nastavení')} title={tr('Nastavení')}>
        <Icon name="settings" />
      </button>
      <button type="button" class="btn btn-ghost kodex-btn" onclick={() => openKodex()}>
        <Icon name="book" />
        <span class="hide-narrow">{tr('Kodex')}</span>
        {#if unseenKodex().length > 0}<span class="new-dot" aria-label={tr('nové záznamy')}></span>{/if}
      </button>
    </div>
  </header>

  {#if parts.length > 1}
    <!-- Smíšená brána: kolik zkoušek je za hráčem a kolik před ním -->
    <ol class="trials" aria-label={tr('Zkoušky brány')} bind:this={trialsEl}>
      {#each parts as p, k (k)}
        <li class:done={ready || k < partIndex || (k === partIndex && game.phase === 'solved')} class:now={k === partIndex} tabindex="-1">
          <span class="dot" aria-hidden="true"></span>
          <span>{k + 1}. {p.title}</span>
        </li>
      {/each}
    </ol>
  {/if}

  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="stage" bind:this={stageEl} onpointerdowncapture={() => (folds += 1)}>
    <!-- Každá část smíšené brány dostane novou desku, i když je stejného druhu jako předchozí. -->
    {#key partIndex}
      {#if game.kind === 'altar'}
        <Altar {game} {pulse} />
      {:else if game.kind === 'inscription'}
        <Inscription {game} {pulse} onNudge={nudge} />
      {:else if game.kind === 'cascade'}
        <Cascade {game} {pulse} {wobble} />
      {:else if game.kind === 'tide'}
        <Tide {game} {pulse} />
      {:else if game.kind === 'gate'}
        <Gate {game} {pulse} />
      {:else if game.kind === 'table'}
        <Desk {game} {pulse} />
      {:else if game.kind === 'machine'}
        <Workshop {game} {pulse} />
      {:else if game.kind === 'mosaic'}
        <Mosaic {game} {pulse} />
      {:else if game.kind === 'healer'}
        <Healer {game} {pulse} />
      {:else if game.kind === 'song'}
        <Song {game} {pulse} />
      {:else}
        <Mask {game} {pulse} />
      {/if}
    {/key}
  </div>

  {#if rotateTip}
    <button type="button" class="rotate-tip" onclick={() => (rotateTip = false)} transition:fade={{ duration: settings.reducedMotion ? 0 : 200 }}>
      <span class="turn"><Icon name="rotate" size={20} /></span> {tr('Tahle hádanka se celá vejde na výšku. Otoč telefon.')}
    </button>
  {/if}

  {#snippet voice()}
    <EchoBubble {echo} {folds} place={echoPlace} quiet={game.phase !== 'play'} covers={coversControls} />
  {/snippet}
  {#if echoPlace !== 'beam'}
    <div class="echo-row" class:strip={echoPlace === 'strip'} data-dock>{@render voice()}</div>
  {/if}

  <footer class="actionbar wood" class:crowded={canKnow && !!shortcut} data-dock>
    <button type="button" class="btn btn-ghost" onclick={() => game.undo()} disabled={!game.canUndo} title={tr('Zpět (Ctrl+Z)')}>
      <Icon name="undo" /> <span class="label-xs">{tr('Zpět')}</span>
    </button>
    <button type="button" class="btn btn-ghost" onclick={restart} title={tr('Začít komnatu znovu')}>
      <Icon name="restart" /> <span class="label-xs">{tr('Začít znovu')}</span>
    </button>
    {#if echoPlace === 'beam'}
      <div class="echo-beam">{@render voice()}</div>
    {:else}
      <span class="spacer"></span>
    {/if}
    {#if canKnow && shortcut}
      <!-- Kdo zákon runy zná (třeba z matematiky), přeskočí zkoumání a desku vyplní zpaměti; kdo zná glyfy, jde na oktávu. -->
      <button type="button" class="btn btn-ghost" onclick={knowBoard} title={shortcut.title}>
        {shortcut.label}
      </button>
    {/if}
    {#if ready && returned}
      <!-- Hráč se z desky vrátil do vyřešené komnaty: k výsledku a pečetím pokračuje, až dozkoumá, co chce. -->
      <button type="button" class="btn btn-primary continue" onclick={openResult} title={tr('Výsledek, pečetě a cesta dál (Enter)')}>
        {tr('Pokračovat')} <Icon name="check" />
      </button>
    {:else}
      <!-- Na 3/3 jen aria-disabled (useHint stupeň 3 sám ignoruje): fokus zůstane na tlačítku, i když
           se po kroku podle ukázky stupeň vrátí na 2 a další krok chce další stisk (R2). Stejně během pauzy,
           písně a přitékání, kdy nápověda nemá co ukázat. -->
      <button
        type="button"
        class="btn btn-ghost hint-btn"
        class:nudge={nudgeHint && game.hintLevel === 0 && game.phase === 'play'}
        onclick={() => game.useHint()}
        disabled={game.phase !== 'play'}
        aria-disabled={game.phase === 'play' && (game.holding || game.hintLevel >= 3) ? 'true' : undefined}
        title={tr('Nápověda (H)')}
      >
        <Icon name="hint" /> {tr('Nápověda')} <span class="count">{game.hintLevel}/3</span>
      </button>
    {/if}
  </footer>

  <div class="visually-hidden" aria-live="polite">{announcement}</div>
  <FxLayer bind:this={fx} />
</div>

<!-- Epilog zůstává pod showComplete: dokud je otevřený, komnata se chová jako pod deskou. -->
{#if showComplete && ending}
  <Epilogue song={ownSong} onMap={() => go({ name: 'map' })} onBack={backToRoom} />
{:else if showComplete && result}
  <LevelComplete
    level={room}
    {result}
    lines={solvedLines}
    {kodex}
    hasNext={next !== null}
    floorDone={isGate && next ? { numeral: act.numeral, next: actOf(next).title } : null}
    deepDone={deepDone ? { numeral: act.numeral, next: next ? { numeral: actOf(next).numeral, title: actOf(next).title } : null } : null}
    nextFloor={next !== null && isLaterFloor(room.id, next)}
    onDeep={deepId ? () => enterThroughDoors({ name: 'level', id: deepId! }) : undefined}
    {deepId}
    onNext={() => next && enterThroughDoors(entersByStairs(next) ? { name: 'stairs', act: ACTS.indexOf(actOf(next)) } : { name: 'level', id: next })}
    onMap={() => go({ name: 'map' })}
    onReplay={restart}
    onBack={backToRoom}
  />
{/if}

<style>
  .level {
    --bar-h: 72px;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto 1fr auto auto;
    min-height: 100dvh;
    max-width: 1180px;
    margin: 0 auto;
    padding: 0 16px;
  }
  .level.mixed {
    grid-template-rows: auto auto 1fr auto auto;
  }
  .where {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .act {
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--text-muted);
  }
  h1 {
    margin: 0;
    font-size: clamp(var(--fs-base), 4.2vw, var(--fs-2xl));
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }
  /* Fokus na nadpisu a na jménu části je jen pro čtečku a klávesnici, rámeček nepotřebuje. */
  h1:focus,
  .trials li:focus {
    outline: none;
  }
  .code {
    margin-right: 0.4em;
    font-family: var(--font-mono);
    font-size: max(0.64em, 12px);
    font-weight: 700;
    color: var(--stone-200);
    vertical-align: 0.1em;
  }
  .kodex-btn {
    position: relative;
    padding: 0 14px;
  }
  .kodex-btn .new-dot {
    position: absolute;
    top: 7px;
    right: 7px;
  }
  .stage {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: clamp(14px, 3.5vh, 36px) 0;
  }
  /* Čtyři zkoušky velké brány Předsíně se na telefon do řádku nevejdou: přehled se zalomí. */
  .trials {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 4px 18px;
    margin: 6px 0 0;
    padding: 0;
    list-style: none;
    font-family: var(--font-display);
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--ls-label);
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .trials li {
    display: flex;
    align-items: center;
    gap: 7px;
  }
  .trials .dot {
    width: 9px;
    height: 9px;
    transform: rotate(45deg);
    border: 1.5px solid var(--stone-200);
  }
  .trials .now {
    color: var(--text);
  }
  .trials .done .dot {
    background: var(--lumen);
    border-color: var(--lumen);
    box-shadow: 0 0 6px rgba(255, 217, 138, 0.7);
  }
  .echo-row {
    display: flex;
    justify-content: center;
    min-height: 76px;
    padding-bottom: 12px;
  }
  /* Echo zůstává vždy vidět nad trámem, i když se scéna celá nevejde: volná bublina na vysoké obrazovce,
     proužek na telefonu na výšku. Kde by zakrylo ovládání, mluví z trámu (.echo-beam). */
  .echo-row {
    position: sticky;
    bottom: var(--bar-h);
    z-index: 4;
    pointer-events: none;
  }
  .echo-row > :global(*) {
    pointer-events: auto;
  }
  .echo-row.strip {
    /* Místo zůstane, i když Echo mlčí: stránka by se zkrátila a deska pod prstem uskočila. */
    min-height: calc(var(--echo-h, 48px) + 8px);
    margin: 0 -10px;
    padding: 4px 0;
  }
  @media (min-width: 561px) {
    .echo-row.strip {
      --echo-h: 52px;
      --echo-fs: var(--fs-md);
    }
  }
  /* Mezi Znovu a Nápovědou: tolik místa, kolik tlačítka nechají. */
  .echo-beam {
    flex: 1;
    min-width: 0;
    display: flex;
    justify-content: center;
    --echo-h: 44px;
    --echo-fs: var(--fs-md);
  }
  /* Nízká obrazovka (např. 1366 × 768 s lištami prohlížeče): úspornější okraje. */
  @media (max-height: 820px) {
    .level {
      --bar-h: 58px;
    }
    .stage {
      padding: 6px 0;
    }
    .echo-row {
      min-height: 0;
    }
  }
  /* Dřevěný trám s ovládáním */
  .actionbar {
    position: sticky;
    bottom: 0;
    z-index: 5;
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0 -16px;
    padding: 12px 16px 14px;
    border-radius: 6px 6px 0 0;
  }
  .actionbar::before,
  .actionbar::after {
    /* mosazné nýty */
    content: '';
    position: absolute;
    top: 50%;
    width: 9px;
    height: 9px;
    margin-top: -4.5px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #f6e2a6, #a8822f 60%, #4d3810);
    box-shadow: 0 1px 1px rgba(0, 0, 0, 0.6);
  }
  .actionbar::before {
    left: 6px;
  }
  .actionbar::after {
    right: 6px;
  }
  .spacer {
    flex: 1;
  }
  /* Po dvou chybách se nápověda nabídne mosaznou září (s omezenými animacemi zůstane záře stát). */
  .hint-btn.nudge {
    border-color: var(--brass);
    box-shadow: 0 0 0 2px rgba(201, 162, 74, 0.55), 0 0 18px rgba(242, 193, 78, 0.45);
    animation: nudge 1.8s ease-in-out infinite;
  }
  @keyframes nudge {
    50% {
      box-shadow: 0 0 0 2px rgba(201, 162, 74, 0.25), 0 0 6px rgba(242, 193, 78, 0.15);
    }
  }
  .count {
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    color: var(--text-muted);
  }
  @media (min-width: 1212px) {
    .actionbar {
      margin: 0;
    }
  }
  @media (max-height: 820px) {
    .actionbar {
      padding-top: 7px;
      padding-bottom: 7px;
    }
  }
  .rotate-tip {
    position: fixed;
    top: 8px;
    left: 50%;
    z-index: 20;
    display: flex;
    align-items: center;
    gap: 8px;
    max-width: calc(100% - 32px);
    padding: 8px 14px;
    transform: translateX(-50%);
    border: 1.5px solid var(--brass);
    border-radius: 8px;
    background: rgba(29, 24, 19, 0.95);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.6);
    font-size: var(--fs-sm);
    color: var(--text);
    cursor: pointer;
  }
  /* Ikona ukazuje otočení na šířku, zrcadlově tedy na výšku. */
  .rotate-tip .turn {
    display: inline-flex;
    transform: scaleX(-1);
    color: var(--lumen);
  }
  /* Telefon na šířku: tenká hlavička i trám, ať zbude co nejvíc výšky pro hádanku. */
  @media (max-height: 500px) and (orientation: landscape) {
    .level {
      --bar-h: 46px;
    }
    .act {
      display: none;
    }
    h1 {
      font-size: var(--fs-lg);
    }
    .trials {
      margin-top: 0;
    }
    .stage {
      padding: 4px 0;
    }
    .actionbar {
      padding-top: 3px;
      padding-bottom: 3px;
    }
    .actionbar .btn {
      position: relative;
      min-height: 38px;
    }
    /* Dotyková plocha 44 px: tlačítko má 38 px (uvnitř rámečku 36) a plocha přesáhne o 3 px do okrajů trámu
       nad ním a pod ním. Do stran neroste, sousedy tak nepřekryje. */
    .actionbar .btn::before {
      content: '';
      position: absolute;
      inset: -4px -1px;
    }
    /* Echo mluví z trámu: Zpět a Znovu mu uvolní místo, popisky zůstanou čtečce (jako .label-xs v app.css). */
    .echo-beam {
      --echo-h: 40px;
      --echo-fs: var(--fs-sm);
    }
    .actionbar .label-xs {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
    .actionbar .btn {
      padding: 0 12px;
    }
  }
  /* Úzký displej: název komnaty se zalomí místo useknutí. Mez je 919 px: ještě tam by se nejdelší anglický
     název (V-12) na jeden řádek nevešel, hlavně když prohlížeč ukazuje posuvník. */
  @media (max-width: 919px) and (min-height: 501px) {
    h1 {
      font-size: clamp(var(--fs-md), 4.6vw, var(--fs-xl));
      line-height: 1.15;
      white-space: normal;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 3;
      line-clamp: 3;
    }
  }
  /* Menší telefon na šířku: dlouhý název má dva nižší řádky, které se vejdou do stejně vysoké hlavičky
     (výšku potřebuje hádanka). Odsazení nahoře je pro háčky a čárky prvního řádku. */
  @media (max-width: 740px) and (max-height: 500px) and (orientation: landscape) {
    h1 {
      padding-top: 3px;
      font-size: var(--fs-base);
      line-height: 1.1;
      white-space: normal;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      line-clamp: 2;
    }
  }
  /* Trám se zkratkou („Desku znám“, „Glyfy znám“) má o tlačítko víc: popisky Zpět a Začít znovu zůstanou jen čtečce. */
  @media (max-width: 620px) {
    .crowded .label-xs {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
  }
  @media (max-width: 560px) {
    .actionbar {
      gap: 6px;
    }
    .actionbar .btn {
      gap: 6px;
      min-width: 44px;
      padding: 0 10px;
    }
    .actionbar::before,
    .actionbar::after {
      display: none;
    }
    .actionbar.crowded {
      gap: 4px;
      padding-inline: 4px;
    }
    .actionbar.crowded .btn {
      padding: 0 7px;
    }
    .actionbar.crowded .spacer {
      margin: 0 -4px;
    }
  }
</style>
