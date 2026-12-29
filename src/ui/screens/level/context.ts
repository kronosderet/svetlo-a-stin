/**
 * Smlouva mezi obrazovkou komnaty (Level.svelte) a obsluhami událostí archetypů (*Events.ts vedle).
 * Obsluhy nesahají na Svelte ani DOM přímo, všechno dostanou přes LevelCtx, takže je testy pustí
 * s náhradní komnatou, která jen zapisuje, co Echo řeklo a co slyší čtečka (texts.test.ts aj.).
 */
import type { Point } from '../../FxLayer.svelte';
import type { PuzzleLevel } from '../../../content/types';
import type { Echo } from '../../../game/echo.svelte.ts';

/**
 * Co obsluha událostí jednotlivých archetypů potřebuje od obrazovky komnaty:
 * aktuální hádanku (u smíšené brány se mění), Echo, hlášení pro čtečku a efekty.
 */
export interface LevelCtx {
  /** Aktuální hádanka (část smíšené brány, nebo celá komnata). */
  level(): PuzzleLevel;
  /** Počet krystalů aktuální hádanky (u Kaskády sloupců). */
  bits(): number;
  /** Echo komnaty (bublina s replikami); co řekne, slyší i čtečka. */
  echo: Echo;
  /** Echo samo přejde na repliky, které na něj čekají, až jde ta současná přečíst. */
  readOn(): void;
  /** Hlášení pro čtečku; hlášení z jedné chvíle se spojí (mergeSpeech). */
  announce(text: string): void;
  /** Kombinace slovy nebo číslicemi podle toho, jestli je už „přeložená“. */
  words(mask: number): string;
  /** Chyba: zvuk, otřes, prach z místa prvního nalezeného prvku. */
  failFx(...selectors: string[]): void;
  /** Splněný krok: vlna světla z místa prvního nalezeného prvku. */
  stepFx(...selectors: string[]): void;
  /** Obláček prachu v bodě at (drobné neúspěchy bez otřesu); amount = počet zrnek. */
  puff(at: Point, amount: number): void;
  /** Střed prvního nalezeného prvku scény podle selektorů (jinak střed scény). */
  centerOf(...selectors: string[]): Point;
  /** Prvek scény s deskou (mimo prohlížeč undefined). */
  stage(): HTMLElement | undefined;
  /** Puls scény po splněném kroku. */
  pulse(): void;
  /** Otřes sloupcem Kaskády po chybném potvrzení. */
  wobble(): void;
  /** Co už Echo v této části řeklo (aby se neopakovalo). */
  said: SaidFlags;
}

/** Jednorázové repliky Echa, které už v této části zazněly; nová část dostane čisté (freshFlags). */
export interface SaidFlags {
  /** Oltář: replika k první odhalené váze krystalu. */
  firstReveal: boolean;
  /** Oltář: replika k opakované kombinaci. */
  repeat: boolean;
  /** Příliv: replika ke světlu, které spadlo přes okraj řady. */
  spill: boolean;
  /** Chybná potvrzení v této části: první dostane repliku komnaty (echo.wrong), další konkrétní důvod. */
  wrongCount: number;
}

/** Čisté příznaky SaidFlags pro novou část komnaty. */
export const freshFlags = (): SaidFlags => ({ firstReveal: false, repeat: false, spill: false, wrongCount: 0 });

/**
 * Po splnění hádanky s kvízem ohlásí Echo závěrečnou repliku (bez kvízu ji řekne výsledek komnaty).
 * Replika posledního kroku přichází v téže chvíli a často nese vysvětlení: nezmizí, závěr se za ni
 * přidá a Echo na něj přejde samo. Bez ní závěr nahradí, co Echo říkalo předtím. Kde závěrečná replika
 * není, Echo zmlkne: vytýkat chybu nebo radit další krok nad hotovou úlohou by byla lež.
 */
export function sayComplete(ctx: LevelCtx): void {
  const level = ctx.level();
  if (!level.quiz?.length || !level.echo.complete) {
    ctx.echo.hush();
    return;
  }
  const kept = ctx.echo.fresh;
  ctx.echo.follow([level.echo.complete]);
  if (kept) ctx.readOn();
}

/** Události, na které Echo odpovídá výtkou nebo důvodem, proč to nejde (u pick, leaf a go jen po špatné volbě). */
const FAULTS: readonly string[] = ['wrong', 'slip', 'refuse', 'repeat', 'miss', 'reset', 'pick', 'leaf', 'go'];

/**
 * Po každém tahu: výtku si Echo zapamatuje jako repliku jen k téhle úloze a po splněné úloze ji i s nápovědou
 * uklidí. Třetina úloh nemá po splnění vlastní repliku a stará chyba by svítila nad úlohou, které se netýká.
 */
export function tidyEcho(echo: Echo, type: string): void {
  if (type === 'step') echo.taskDone();
  else if (FAULTS.includes(type)) echo.faulted();
}

/**
 * Hlášení čtečce z jedné chvíle (tah, replika Echa, nápověda) v jednom textu. Co zazní celé
 * v jiném hlášení („Výsledek nepřijat. …“ a táž replika Echa), se neopakuje.
 */
export function mergeSpeech(parts: string[]): string {
  const uniq = [...new Set(parts.map((t) => t.trim()).filter(Boolean))];
  return uniq.filter((t) => !uniq.some((o) => o !== t && o.includes(t))).join(' ');
}
