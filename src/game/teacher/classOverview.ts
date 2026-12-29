/**
 * Přehled třídy: učitel přetáhne soubory s postupem od studentů a uvidí, kdo je kde
 * a ve kterých komnatách se třída nejvíc trápí. Všechno se počítá jen v paměti stránky,
 * nic se neukládá ani neodesílá.
 * Čisté výpočty nad postupy (ProgressData, RoomStats); soubory čte progress/progressFile.ts
 * a tabulky kreslí ui/screens/TeacherScreen.svelte.
 */
import type { ActDef, LevelDef } from '../../content/types';
import type { ProgressData } from '../progress/progress.svelte.ts';
import { emptyStats, type RoomStats, type StairsResult } from '../progress/roomStats';
import { tr } from '../../i18n';

/** Jeden přetažený soubor s postupem. Jestli dva soubory patří témuž studentovi, rozhodne classFiles.ts. */
export interface Student {
  /** Jméno z postupu, nebo z názvu souboru. Prázdné, když není ani tam (přehled pak napíše „Beze jména“). */
  name: string;
  /** Název souboru. Není jedinečný: všichni beze jména mají soubor stejně pojmenovaný. */
  file: string;
  /** Kde soubor ležel v přetažené složce, včetně názvu. */
  path?: string;
  /** Kdy hra soubor uložila (ISO čas z obalu souboru). */
  saved?: string;
  data: ProgressData;
}

/** Hotové komnaty studenta v jednom patře: základní cesta a Hlubší síně zvlášť. */
export interface FloorProgress {
  basic: number;
  basicTotal: number;
  deep: number;
  deepTotal: number;
}

/** Hlubší síně mají čísla 8–15 (viz progress/migrate.ts), Finále je nemá. */
const isDeep = (id: string): boolean => Number(id.slice(id.indexOf('-') + 1)) > 7;

/** Kolik komnat základu a Hlubších síní má student v patře hotových. */
export function floorProgress(student: Student, act: ActDef): FloorProgress {
  const basic = act.levels.filter((l) => !isDeep(l.id));
  const deep = act.levels.filter((l) => isDeep(l.id));
  const done = (ls: LevelDef[]) => ls.filter((l) => student.data.levels[l.id]).length;
  return { basic: done(basic), basicTotal: basic.length, deep: done(deep), deepTotal: deep.length };
}

/** Všechny pečetě studenta (až tři za komnatu). */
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

/** Strážce schodů do jednoho patra, sečtený přes třídu. */
export interface StairsSummary {
  /** Kolik studentů Strážci odpovídalo. */
  students: number;
  /** Otázky trefené napoprvé a všechny otázky, součet přes třídu (první průchod). */
  clean: number;
  /** Všechny otázky, které Strážce třídě dal. */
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

/**
 * Kolik pokusů bez dokončení už je bloudění. Jeden nedokončený pokus je konec hodiny (K-I-07),
 * dva bývají jeden nový začátek nebo odskok na mapu. Kdo začíná potřetí a pořád nedošel
 * do konce, komnatě nerozumí.
 */
export const RETRIES = 3;

/** Jedna komnata v přehledu třídy: kolik studentů se kam dostalo a jak se jim dařilo. */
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
  /** Měli aspoň RETRIES pokusů bez dokončení (vstupy do komnaty i Znovu, mínus dokončení). */
  retried: number;
  /** Ukázky kroku: průměr na studenta, který do komnaty vstoupil (i když ji nedokončil). */
  stepHints: number;
  /** Kolik studentů chtělo aspoň jednu ukázku kroku. */
  hinted: number;
  /** Tahy navíc (kroky nad ideál): průměr na jedno dokončení. */
  extra: number;
  /** Kolik studentů má zapsané aspoň jedno dokončení. */
  finishers: number;
  /** Z finishers ti, kdo udělali aspoň jeden krok nad ideál. */
  overPar: number;
  /** Chyby v kvízu: průměr na jedno dokončení. */
  quizMistakes: number;
}

/** Souhrn komnat přes celou třídu. */
export function roomSummaries(students: Student[], levels: LevelDef[]): RoomSummary[] {
  return levels.map((level) => {
    let reached = 0;
    let solved = 0;
    let stuck = 0;
    let retried = 0;
    let hinted = 0;
    let finishers = 0;
    let overPar = 0;
    const total: RoomStats = emptyStats();
    for (const s of students) {
      const st = s.data.stats[level.id];
      const done = !!s.data.levels[level.id];
      const entered = done || (!!st && st.entered > 0);
      if (entered) reached++;
      if (done) solved++;
      // Počty bez vstupu (poškozený nebo ručně upravený soubor) by daly podíl jako „2 z 1“.
      if (!st || !entered) continue;
      if (!done && st.entered >= 2) stuck++;
      // Dokončená opakování (Hrát znovu kvůli pečeti) se odečtou, bloudění ne.
      if (st.entered - st.solved >= RETRIES) retried++;
      if (st.stepHints > 0) hinted++;
      if (st.solved > 0) finishers++;
      if (st.solved > 0 && st.extra > 0) overPar++;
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
      retried,
      stepHints: reached ? total.stepHints / reached : 0,
      hinted,
      extra: per(total.extra),
      finishers,
      overPar,
      quizMistakes: per(total.quizMistakes),
    };
  });
}

/** Jeden student komnatu nezvýrazní nikdy (playtest 24. 11. 2026: I-8 jen kvůli 16 ukázkám jednoho žáka). */
const MIN_STUDENTS = 2;

/** Proč komnata dělá třídě potíže. */
export type Trouble = 'hints' | 'stuck' | 'retries';

/**
 * Pravidla zvýraznění. Počítá se podíl studentů, kteří do komnaty vstoupili, ne průměr, který
 * zkreslí jeden student, a vždy aspoň dva studenti:
 * - ukázku kroku chtěl aspoň každý třetí;
 * - aspoň každý třetí se zasekl (otevřel ji aspoň dvakrát a nedokončil);
 * - aspoň každý pátý v ní bloudí (RETRIES pokusů bez dokončení). Je to silnější znamení než jedna
 *   ukázka kroku, proto stačí menší podíl: v II-3 z playtestu vstoupili 2 z 9 žáků 7× a 10×.
 * Komnata, kterou třída jen rozehrála, když skončila hodina, se nezvýrazní (K-I-07).
 */
export function troubles(r: RoomSummary): Trouble[] {
  const share = (n: number, oneIn: number) => n >= MIN_STUDENTS && n * oneIn >= r.reached;
  const out: Trouble[] = [];
  if (share(r.hinted, 3)) out.push('hints');
  if (share(r.stuck, 3)) out.push('stuck');
  if (share(r.retried, 5)) out.push('retries');
  return out;
}

/** Krátké zdůvodnění zvýraznění pro tabulku komnat v přehledu třídy. */
export function troubleNotes(r: RoomSummary): string[] {
  const of = (n: number) => tr`${n} z ${r.reached}`;
  return troubles(r).map((t) =>
    t === 'hints' ? tr`ukázka kroku: ${of(r.hinted)}` : t === 'stuck' ? tr`zaseklo se: ${of(r.stuck)}` : tr`${RETRIES} a více pokusů: ${of(r.retried)}`,
  );
}

/** Komnata, která třídě dělá potíže (pravidla v troubles). */
export function isTroublesome(r: RoomSummary): boolean {
  return troubles(r).length > 0;
}
