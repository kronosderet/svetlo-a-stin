/**
 * Přehled třídy: učitel přetáhne soubory s postupem od studentů a uvidí, kdo je kde
 * a ve kterých komnatách se třída nejvíc trápí. Všechno se počítá jen v paměti stránky,
 * nic se neukládá ani neodesílá.
 */
import type { ActDef, LevelDef } from '../content/types';
import type { ProgressData } from './progress.svelte.ts';
import { emptyStats, type RoomStats, type StairsResult } from './roomStats';

export interface Student {
  /** Jméno ze souboru, nebo název souboru, když jméno chybí. */
  name: string;
  file: string;
  data: ProgressData;
}

export interface FloorProgress {
  basic: number;
  basicTotal: number;
  deep: number;
  deepTotal: number;
}

const isDeep = (id: string): boolean => Number(id.slice(id.indexOf('-') + 1)) > 7;

/** Kolik komnat základu a Hlubších síní má student v patře hotových. */
export function floorProgress(student: Student, act: ActDef): FloorProgress {
  const basic = act.levels.filter((l) => !isDeep(l.id));
  const deep = act.levels.filter((l) => isDeep(l.id));
  const done = (ls: LevelDef[]) => ls.filter((l) => student.data.levels[l.id]).length;
  return { basic: done(basic), basicTotal: basic.length, deep: done(deep), deepTotal: deep.length };
}

export function sealTotal(student: Student): number {
  return Object.values(student.data.levels).reduce(
    (sum, r) => sum + Number(r.seals.solved) + Number(r.seals.skill) + Number(r.seals.pure),
    0,
  );
}

/**
 * Další komnata na základní cestě: první nehotová (cesta se otevírá po jedné, takže právě ta je na řadě).
 * Kde student opravdu hraje, soubor neříká: kdo má základ patra hotový, může být v jeho Hlubších síních.
 * Po hotovém základu vrací null.
 */
export function nextBasicRoom(student: Student, basicPath: LevelDef[]): LevelDef | null {
  return basicPath.find((l) => !student.data.levels[l.id]) ?? null;
}

/** Výsledek Strážce schodů do patra (číslice patra), nebo null: student schody neprošel, nebo otázky přeskočil. */
export function stairsOf(student: Student, floor: string): StairsResult | null {
  return student.data.stairs?.[floor] ?? null;
}

export interface StairsSummary {
  /** Kolik studentů Strážci odpovídalo. */
  students: number;
  /** Otázky trefené napoprvé a všechny otázky, součet přes třídu (první průchod). */
  clean: number;
  total: number;
}

/** Strážce schodů do patra přes celou třídu. */
export function stairsSummary(students: Student[], floor: string): StairsSummary {
  const results = students.map((s) => stairsOf(s, floor)).filter((r): r is StairsResult => !!r);
  return {
    students: results.length,
    clean: results.reduce((n, r) => n + r.clean, 0),
    total: results.reduce((n, r) => n + r.total, 0),
  };
}

export interface RoomSummary {
  level: LevelDef;
  /** Kolik studentů komnatu otevřelo. */
  reached: number;
  /** Kolik ji dokončilo. */
  solved: number;
  /** Otevřeli, ale nedokončili (i ti, kdo ji právě hrají, když hodina skončila). */
  unfinished: number;
  /** Otevřeli ji aspoň dvakrát a pořád ji nedokončili: tady se opravdu zasekli. */
  stuck: number;
  /** Ukázky kroku: průměr na studenta, který do komnaty vstoupil (i když ji nedokončil). */
  stepHints: number;
  /** Tahy navíc a chyby v kvízu: průměr na jedno dokončení. */
  extra: number;
  quizMistakes: number;
}

/** Souhrn komnat přes celou třídu. */
export function roomSummaries(students: Student[], levels: LevelDef[]): RoomSummary[] {
  return levels.map((level) => {
    let reached = 0;
    let solved = 0;
    let stuck = 0;
    const total: RoomStats = emptyStats();
    for (const s of students) {
      const st = s.data.stats[level.id];
      const done = !!s.data.levels[level.id];
      if (done || (st && st.entered > 0)) reached++;
      if (done) solved++;
      if (!st) continue;
      if (!done && st.entered >= 2) stuck++;
      total.solved += st.solved;
      total.stepHints += st.stepHints;
      total.extra += st.extra;
      total.quizMistakes += st.quizMistakes;
    }
    const per = (n: number) => (total.solved ? n / total.solved : 0);
    return {
      level,
      reached,
      solved,
      unfinished: reached - solved,
      stuck,
      stepHints: reached ? total.stepHints / reached : 0,
      extra: per(total.extra),
      quizMistakes: per(total.quizMistakes),
    };
  });
}

/**
 * Komnata, která třídě dělá potíže: víc než třetina se v ní zasekla (otevřeli ji aspoň dvakrát
 * a nedokončili), nebo v průměru chtěla ukázku kroku. Komnata, kterou třída jen rozehrála,
 * když skončila hodina, se nezvýrazní (K-I-07).
 */
export function isTroublesome(r: RoomSummary): boolean {
  return (r.reached >= 3 && r.stuck / r.reached > 1 / 3) || r.stepHints >= 1;
}
