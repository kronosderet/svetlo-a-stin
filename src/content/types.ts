/**
 * Datové typy obsahu: komnata (LevelDef), patro (ActDef), kvíz, Kodex a Presentation (co deska
 * ukazuje a jaké opory hráč má). Konfigurace hádanek bere z core/puzzles/; data píšou act1.ts–act5.ts
 * a kodex.ts, seznam a pořadí skládá levels.ts, hraje je game/ a kreslí ui/.
 */
import type { AltarConfig } from '../core/puzzles/altar';
import type { CascadeConfig } from '../core/puzzles/cascade';
import type { GateConfig } from '../core/puzzles/gate';
import type { TableConfig } from '../core/puzzles/table';
import type { MaskConfig } from '../core/puzzles/mask';
import type { InscriptionConfig } from '../core/puzzles/inscription';
import type { TideConfig } from '../core/puzzles/tide';
import type { MachineConfig } from '../core/puzzles/machine';
import type { HealerConfig } from '../core/puzzles/healer';
import type { MosaicConfig } from '../core/puzzles/mosaic';
import type { SongConfig } from '../core/puzzles/song';
import type { Rng } from '../core/random';

/** Otázka kvízu se čtyřmi možnostmi (pořadí možností zamíchá hra, viz shuffleOptions). */
export interface QuizQuestion {
  question: string;
  options: string[];
  /** Index správné možnosti. */
  correct: number;
  /** Nápověda po špatné odpovědi. */
  hint: string;
  /**
   * Proč je která možnost špatně (ve stejném pořadí jako options, u správné prázdný řetězec).
   * Typická chyba dostane vlastní vysvětlení místo společné nápovědy.
   */
  why?: string[];
  /** Vysvětlení po správné odpovědi. */
  explain: string;
}

/** Otázka kvízu, nebo generátor, který vylosuje čísla (src/content/quizzes.ts). */
export type QuizItem = QuizQuestion | ((rng: Rng) => QuizQuestion);

/**
 * Jak komnata vypadá a jaké opory hráč dostane: zadání, číslice, součty, zápisník, opory, které
 * postupně mizí. Většina polí platí jen pro některé archetypy (uvedeno u pole).
 */
export interface Presentation {
  /**
   * Zkratka, která přeskočí první část smíšené komnaty. „Desku znám“ u zkoumání před deskou zákona
   * (III-2 až III-4): zkoumání jde přeskočit a desku pak hráč píše zpaměti. „Glyfy znám“ u Nápisu
   * (V-1): kdo glyfy umí z Hlubších síní, jde rovnou na oktávu, a kdo umí i oktávu, rovnou na otázky.
   * S kodex se zkratka nabídne, jen když je ten záznam Kodexu přeložený.
   */
  knownBoard?: true | { kodex: string };
  /**
   * Oltář s glyfem (V-0): cíl je glyf na dveřích místo vzoru ve stěně a vedle něj svítí glyf, který
   * kreslí krystaly. Krystaly zleva rozsvěcují strany horní, pravou, dolní a levou (váhy 8, 4, 2, 1).
   */
  glyphDoor?: boolean;
  /**
   * Oltář (všechny kombinace): deska kreslí jen nalezené kombinace, bez prázdných výklenků, a čtečka
   * neřekne, kolik jich je celkem. Počet ukáže až rozdělená deska (Kolik kombinací?, D-I-07).
   */
  growBoard?: boolean;
  /** Zadání komnaty (u Nápisu zadání čtení). */
  task: string;
  /** Zadání pro zápis (jen u Nápisu, který střídá čtení a zápis). */
  writeTask?: string;
  /** Zadání plynoucího nápisu (Nápis, úloha stream: čtení zleva po jednom krystalu). */
  streamTask?: string;
  /** Nápovědy 1. a 2. stupně, dokud je na řadě plynoucí nápis (místo nápověd komnaty). */
  streamHints?: [string, string];
  /** Nápovědy 1. a 2. stupně při zápisu, když část čtení a zápis střídá a nápovědy komnaty mluví o kotoučích. */
  writeHints?: [string, string];
  /**
   * Kniha s odkazy (V-11, V-15): nápovědy podle toho, co oktáva dělá. plain = celý znak z první knihy, place = místo
   * v knize, kterou otevřel odkaz. Odkaz sám (a co tu chybí) má nápovědy komnaty.
   */
  bookHints?: { plain?: [string, string]; place?: [string, string] };
  /** Číslice 0/1 pod krystaly (po „překladu“ v Kodexu). */
  showDigits: boolean;
  /** Živý součet vah. */
  showSum: boolean;
  /** Velikost krystalu naznačuje váhu. */
  sizes: 'equal' | 'weighted';
  /** Zápisník s moderním zápisem. */
  ledger: boolean;
  /** Počítadlo: cíle se zadávají čárkami poutníků místo čísla, zápisník ukazuje přenos. */
  counter?: boolean;
  /** Váhy pod krystaly výsledku (Kaskáda), v Dílně váhy krystalů a lamp čísel (false je skryje). */
  showWeights?: boolean;
  /** Kaskáda: pod sloupci živě ukazuje, kolik světla se v nich slévá. */
  columnCounts?: boolean;
  /** Kaskáda: desítkové hodnoty řádků vedle stěny. Dílna: živé hodnoty čísel pod deskou (false je skryje). */
  showValues?: boolean;
  /**
   * Oltář (všechny kombinace): plná deska se rozdělí na dvě poloviny podle levého krystalu.
   * Je vidět, proč krystal zdvojí počet: stejné kombinace jednou se stínem, jednou se světlem.
   */
  splitBoard?: boolean;
  /** Příliv: popisky pák. shift = jen směr (posun se teprve objevuje), math = ×2, ÷2, +1, −1. */
  levers?: 'shift' | 'math';
  /** Příliv: místo kamenného kola dvě misky vah (Váhy Osudu). */
  scale?: boolean;
  /** Příliv: světla, která spadnou přes pravý okraj, se chytají do misky zbytku (dělení posunem). */
  remainder?: boolean;
  /**
   * Opory, které mizí uvnitř komnaty: číslo říká, v kolika prvních úlohách opora ještě svítí.
   * weights = váhy pod krystaly (Nápis, Kaskáda), sizes = velikost krystalů podle váhy, counts = počty pod sloupci Kaskády.
   */
  fade?: Partial<Record<FadingAid, number>>;
  /**
   * Deska zákona: lampa (i poslední runa před ní) je pod závojem, dokud hráč desku nepotvrdí.
   * Obvod ukazuje řádek, který hráč vybere, a runy svítí, výsledek ale hráč skládá sám, neopisuje ho z lampy.
   */
  veilLamp?: boolean;
}

/** Opora, která může v komnatě postupně mizet (Presentation.fade). */
export type FadingAid = 'weights' | 'sizes' | 'counts' | 'sum';

/** Svítí v úloze s pořadím step opora, která v komnatě postupně mizí? */
export function aidOn(pres: Presentation, aid: FadingAid, step: number): boolean {
  return step < (pres.fade?.[aid] ?? 0);
}

/** Společná pole všech komnat s jednou hádankou. */
interface LevelBase {
  /** Např. "I-3". */
  id: string;
  /** Jméno komnaty na mapě a v nadpisu. */
  title: string;
  presentation: Presentation;
  /**
   * Stupně nápovědy: náznak a strategie. Třetí stupeň ukáže konkrétní krok a větu k němu řekne
   * ukázka kroku (stepHint). Třetí text mají jen komnaty, kde ukázka kroku vlastní větu mít nemusí
   * (váhy, které hráč teprve objevuje, zkoumání, cíle v Dílně); hlídá to levels.test.ts.
   */
  hints: [string, string, string?];
  /** Repliky průvodce. {{slovo}} = zatím nečitelné slovo (zobrazí se glyfy). */
  echo: {
    /** Úvodní repliky při vstupu do komnaty. */
    intro: string[];
    /** Replika po splnění úlohy s daným pořadím (od nuly). */
    step?: Record<number, string>;
    /** Replika po n-té nalezené kombinaci (Oltář, zkoumání v Bráně a Dílně; v cílech Dílny po n-tém cíli; Zpěv po n-tém rozkazu). */
    found?: Record<number, string>;
    /** Oltář: kombinace, kterou deska už zná. */
    repeat?: string;
    /** První chybné čtení nápisu. */
    wrong?: string;
    /** Příliv: první světlo, které spadlo přes okraj. */
    spill?: string;
    /** Váhy Osudu: misky se vrátily na začátek. */
    reset?: string;
    /** Příliv: první tah +1 z jedničky, kde ×2 dá totéž (Zdvojení). */
    incFromOne?: string;
    /** Oltář: první odhalená váha. */
    firstReveal?: string;
    /** Oltář: odhalené jsou všechny váhy. */
    allRevealed?: string;
    /** Hádanka dokončená, než začne kvíz (jen u komnat s kvízem). */
    complete?: string;
    /** Repliky po vyřešení komnaty. */
    solved: string[];
    /** Přidá se po vyřešení v ideálním počtu tahů. */
    skill?: string;
    /** Přidá se po vyřešení delší cestou, než jaká stačila (místo skill). */
    longer?: string;
  };
  /** Závěrečný kvíz; otázky s čísly jsou generátory, které čísla při každém vstupu vylosují. */
  quiz?: QuizItem[];
  /** Záznam Kodexu, který level odemyká („přeloží“). */
  kodex?: string;
  /** Nadpis kvízu ve smíšené komnatě: jméno celé komnaty (doplní ho instantiate). */
  quizTitle?: string;
  /** Část smíšené komnaty, za kterou přijde další (doplní ho instantiate): kvíz pak neslibuje otevření komnaty. */
  more?: boolean;
}

/**
 * Komnata s Oltářem. Ostatní *Level typy mají stejný tvar: kind určuje archetyp, config výchozí
 * úlohy a generate (u komnat na procvičování a zkoušek) vylosuje nové při každém vstupu.
 */
export interface AltarLevel extends LevelBase {
  kind: 'altar';
  /** Výchozí (ukázková) podoba úloh. */
  config: AltarConfig;
  /** Komnata na procvičování: úlohy se při každém vstupu vylosují znovu. */
  generate?: (rng: Rng) => AltarConfig;
}

/** Komnata s Nápisem (čtení, zápis, plynoucí nápis). */
export interface InscriptionLevel extends LevelBase {
  kind: 'inscription';
  config: InscriptionConfig;
  generate?: (rng: Rng) => InscriptionConfig;
}

/** Komnata s Kaskádou (počítání pod sebou). */
export interface CascadeLevel extends LevelBase {
  kind: 'cascade';
  config: CascadeConfig;
  generate?: (rng: Rng) => CascadeConfig;
}

/** Komnata s Přílivem (páky posunu). */
export interface TideLevel extends LevelBase {
  kind: 'tide';
  config: TideConfig;
  generate?: (rng: Rng) => TideConfig;
}

/** Komnata s Bránou (obvod z run). */
export interface GateLevel extends LevelBase {
  kind: 'gate';
  config: GateConfig;
  generate?: (rng: Rng) => GateConfig;
}

/** Komnata s Deskou zákona (pravdivostní tabulka). */
export interface TableLevel extends LevelBase {
  kind: 'table';
  config: TableConfig;
  generate?: (rng: Rng) => TableConfig;
}

/** Komnata s Maskou (bitové operace). */
export interface MaskLevel extends LevelBase {
  kind: 'mask';
  config: MaskConfig;
  generate?: (rng: Rng) => MaskConfig;
}

/** Komnata s Dílnou (stroje Hlubiny Strojů). */
export interface MachineLevel extends LevelBase {
  kind: 'machine';
  config: MachineConfig;
  generate?: (rng: Rng) => MachineConfig;
}

/** Komnata s Mozaikou (barvy, obrazy a zvuk Archivu Hlasů). */
export interface MosaicLevel extends LevelBase {
  kind: 'mosaic';
  config: MosaicConfig;
  generate?: (rng: Rng) => MosaicConfig;
}

/** Komnata s Léčitelem (hlídači v Hlubších síních Archivu). */
export interface HealerLevel extends LevelBase {
  kind: 'healer';
  config: HealerConfig;
  generate?: (rng: Rng) => HealerConfig;
}

/** Komnata se Zpěvem (píseň jako program, Finále). */
export interface SongLevel extends LevelBase {
  kind: 'song';
  config: SongConfig;
  generate?: (rng: Rng) => SongConfig;
}

/** Komnata s jedinou hádankou. */
export type PuzzleLevel = AltarLevel | InscriptionLevel | CascadeLevel | TideLevel | GateLevel | TableLevel | MaskLevel | MachineLevel | MosaicLevel | HealerLevel | SongLevel;

/**
 * Smíšená komnata (brány): několik hádanek různých archetypů za sebou.
 * Každá část má vlastní zadání, nápovědy a repliky; pečetě se počítají za celou komnatu.
 */
export interface MixedLevel {
  kind: 'mixed';
  id: string;
  title: string;
  parts: PuzzleLevel[];
  echo: {
    /** Úvod komnaty (před úvodem první části). */
    intro: string[];
    solved: string[];
    /** Závěr zve k poslechu („Poslouchej: jeden úder“): na vítězné desce jednou udeří Srdce (IV-7). */
    beat?: true;
    skill?: string;
    longer?: string;
  };
  kodex?: string;
}

/** Jakákoli komnata: s jednou hádankou, nebo smíšená (brány). */
export type LevelDef = PuzzleLevel | MixedLevel;

/** Patro observatoře (akt): jméno, komnaty a karta na schodech. */
export interface ActDef {
  /** Římská číslice patra (I, II…), zároveň předpona id komnat. */
  numeral: string;
  title: string;
  /** Čemu se patro věnuje (vedle čísla patra na mapě, na schodech a ve Shrnutí). */
  theme: string;
  /**
   * Znak patra uprostřed glyfů komnat (bity 4 až 6, ui/Glyph.svelte): patro I má prázdný střed (0),
   * Síň Počtářů rozsvícený (16), Zahrada Bran kosočtverec (32), Hlubina Strojů čtvereček (48),
   * Archiv Hlasů tři řádky zápisu (64), Finále srdce (80).
   */
  glyphBase: number;
  /**
   * Komnaty patra. Číslo v id je zároveň glyf: 0–7 základní cesta (0 = nultá komnata, která
   * ukáže základní nápad patra jednoduchou hrou, 7 = brána patra),
   * 8–15 pokročilé Hlubší síně (15 = velká brána). Chybějící čísla jsou zatím zapečetěná.
   */
  levels: LevelDef[];
  /** Číslo brány. Patra I až V ho nepíšou (7), krátké Finále končí komnatou 3 a Hlubší síně nemá. */
  gate?: number;
  /** Karta patra na schodech: věta z příběhu a co v patře čeká. */
  lore?: string;
  preview?: string;
  /** Strážce schodů: tři rychlé otázky ze zákonů minulého patra (bez pečetí, jde přeskočit). */
  review?: QuizItem[];
}

/** Záznam Kodexu: pojem, jak mu říkali Lumenité, a jak se mu říká dnes (data v kodex.ts). */
export interface KodexEntry {
  id: string;
  /**
   * Glyf záznamu: stejný jako glyf komnaty, která záznam přeloží (glyphBase patra + číslo komnaty,
   * čtyři strany 0–15 a znak patra ve středu). Hlídá to gameFlow.test.ts.
   */
  glyph: number;
  /** Jméno v řeči Lumenitů (Krystal). */
  ancientName: string;
  /** Dnešní jméno (Bit). */
  modernName: string;
  /** Citát Lumenitů (Kodex ho píše v uvozovkách). */
  ancient: string;
  /** Výklad dnešními pojmy. */
  modern: string;
  /** Zápis vzorcem, je-li. */
  formula?: string;
  /** Kde se s tím člověk potká dnes. */
  today: string;
}
