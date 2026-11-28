import type { AltarConfig } from '../core/puzzles/altar';
import type { CascadeConfig } from '../core/puzzles/cascade';
import type { GateConfig } from '../core/puzzles/gate';
import type { TableConfig } from '../core/puzzles/table';
import type { MaskConfig } from '../core/puzzles/mask';
import type { InscriptionConfig } from '../core/puzzles/inscription';
import type { TideConfig } from '../core/puzzles/tide';
import type { MachineConfig } from '../core/puzzles/machine';
import type { Rng } from './random';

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

export interface Presentation {
  /**
   * Zkratka „Desku znám“ u zkoumání před deskou zákona (jen III-2 až III-4): zkoumání jde přeskočit
   * a desku pak hráč píše zpaměti. S kodex se nabídne, jen když je ten záznam Kodexu přeložený
   * (připraveno pro Glyfy znám ve V-1, PLAN.md:440).
   */
  knownBoard?: true | { kodex: string };
  /**
   * Oltář (všechny kombinace): deska kreslí jen nalezené kombinace, bez prázdných výklenků, a čtečka
   * neřekne, kolik jich je celkem. Počet ukáže až rozdělená deska (Kolik kombinací?, D-I-07).
   */
  growBoard?: boolean;
  task: string;
  /** Zadání pro zápis (jen u Nápisu, který střídá čtení a zápis). */
  writeTask?: string;
  /** Zadání plynoucího nápisu (Nápis, úloha stream: čtení zleva po jednom krystalu). */
  streamTask?: string;
  /** Nápovědy 1. a 2. stupně, dokud je na řadě plynoucí nápis (místo nápověd komnaty). */
  streamHints?: [string, string];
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
  /** Váhy pod krystaly výsledku (Kaskáda). */
  showWeights?: boolean;
  /** Kaskáda: pod sloupci živě ukazuje, kolik světla se v nich slévá. */
  columnCounts?: boolean;
  /** Kaskáda: desítkové hodnoty řádků vedle stěny. */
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

export type FadingAid = 'weights' | 'sizes' | 'counts' | 'sum';

/** Svítí v úloze s pořadím step opora, která v komnatě postupně mizí? */
export function aidOn(pres: Presentation, aid: FadingAid, step: number): boolean {
  return step < (pres.fade?.[aid] ?? 0);
}

interface LevelBase {
  /** Např. "I-3". */
  id: string;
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
    intro: string[];
    step?: Record<number, string>;
    found?: Record<number, string>;
    repeat?: string;
    /** První chybné čtení nápisu. */
    wrong?: string;
    /** Příliv: první světlo, které spadlo přes okraj. */
    spill?: string;
    /** Váhy Osudu: misky se vrátily na začátek. */
    reset?: string;
    /** Příliv: první tah +1 z jedničky, kde ×2 dá totéž (Zdvojení). */
    incFromOne?: string;
    firstReveal?: string;
    allRevealed?: string;
    complete?: string;
    solved: string[];
    /** Přidá se po vyřešení v ideálním počtu tahů. */
    skill?: string;
  };
  /** Závěrečný kvíz; otázky s čísly jsou generátory, které čísla při každém vstupu vylosují. */
  quiz?: QuizItem[];
  /** Záznam Kodexu, který level odemyká („přeloží“). */
  kodex?: string;
  /** Nadpis kvízu ve smíšené komnatě: jméno celé komnaty (doplní ho instantiate). */
  quizTitle?: string;
}

export interface AltarLevel extends LevelBase {
  kind: 'altar';
  /** Výchozí (ukázková) podoba úloh. */
  config: AltarConfig;
  /** Komnata na procvičování: úlohy se při každém vstupu vylosují znovu. */
  generate?: (rng: Rng) => AltarConfig;
}

export interface InscriptionLevel extends LevelBase {
  kind: 'inscription';
  config: InscriptionConfig;
  generate?: (rng: Rng) => InscriptionConfig;
}

export interface CascadeLevel extends LevelBase {
  kind: 'cascade';
  config: CascadeConfig;
  generate?: (rng: Rng) => CascadeConfig;
}

export interface TideLevel extends LevelBase {
  kind: 'tide';
  config: TideConfig;
  generate?: (rng: Rng) => TideConfig;
}

export interface GateLevel extends LevelBase {
  kind: 'gate';
  config: GateConfig;
  generate?: (rng: Rng) => GateConfig;
}

export interface TableLevel extends LevelBase {
  kind: 'table';
  config: TableConfig;
  generate?: (rng: Rng) => TableConfig;
}

export interface MaskLevel extends LevelBase {
  kind: 'mask';
  config: MaskConfig;
  generate?: (rng: Rng) => MaskConfig;
}

export interface MachineLevel extends LevelBase {
  kind: 'machine';
  config: MachineConfig;
  generate?: (rng: Rng) => MachineConfig;
}

/** Komnata s jedinou hádankou. */
export type PuzzleLevel = AltarLevel | InscriptionLevel | CascadeLevel | TideLevel | GateLevel | TableLevel | MaskLevel | MachineLevel;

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
    skill?: string;
  };
  kodex?: string;
}

export type LevelDef = PuzzleLevel | MixedLevel;

export interface ActDef {
  numeral: string;
  title: string;
  theme: string;
  /** Glyfy komnat na mapě: patro I má prázdný střed (0), Síň Počtářů rozsvícený (16). */
  glyphBase: number;
  /**
   * Komnaty patra. Číslo v id je zároveň glyf: 0–7 základní cesta (0 = nultá komnata, která
   * ukáže základní nápad patra jednoduchou hrou, 7 = brána patra),
   * 8–15 pokročilé Hlubší síně (15 = velká brána). Chybějící čísla jsou zatím zapečetěná.
   */
  levels: LevelDef[];
  /** Další patro observatoře, které v prototypu ještě není. */
  nextAct?: { numeral: string; title: string; theme: string };
  /** Karta patra na schodech: věta z příběhu a co v patře čeká. */
  lore?: string;
  preview?: string;
  /** Strážce schodů: tři rychlé otázky ze zákonů minulého patra (bez pečetí, jde přeskočit). */
  review?: QuizItem[];
}

export interface KodexEntry {
  id: string;
  /**
   * Glyf záznamu: stejný jako glyf komnaty, která záznam přeloží (glyphBase patra + číslo komnaty,
   * čtyři strany 0–15 a znak patra ve středu). Hlídá to v046tok.test.ts.
   */
  glyph: number;
  ancientName: string;
  modernName: string;
  ancient: string;
  modern: string;
  formula?: string;
  today: string;
}
