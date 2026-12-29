/**
 * Léčitel slovy (Hlubší síně Archivu): jména krystalů a skupin, kdo se ozývá, ukázka kroku a proč deska
 * neprošla. Čisté funkce nad úlohou a stavem. Používají je archetypes/healerGame.svelte.ts,
 * ui/screens/level/healerEvents.ts a deska v ui/healer/.
 */
import { GROUPS, MESSAGE, damaged, lightsIn, ringing, type HealerHint, type HealerLayout, type HealerState, type HealerTask } from '../../core/puzzles/healer';
import { toHex } from '../../core/bits';
import { inNum, plural, upFirst } from './text';

const krystaly = (n: number): string => `${n} ${plural(n, 'krystal', 'krystaly', 'krystalů')}`;
const svitiN = (n: number): string => `svítí ${krystaly(n)}`;
const parityWords = (n: number): string => (n % 2 ? 'lichý počet' : 'sudý počet');

/** Krystal desky: „hlídač“, „krystal ve 2. řádku a 3. sloupci“, „hlídač 2. řádku“, „krystal na místě 5“. */
export function cellWords(layout: HealerLayout, cell: number): string {
  if (layout === 'row') return cell === 0 ? 'hlídač' : `${cell + 1}. krystal zleva`;
  if (layout === 'circles') return `${GROUPS.circles.some((g) => g.guard === cell) ? 'hlídač' : 'krystal'} na místě ${cell + 1}`;
  if (cell < 16) return `krystal ${inNum(Math.floor(cell / 4) + 1)} ${Math.floor(cell / 4) + 1}. řádku a ${(cell % 4) + 1}. sloupci`;
  return cell < 20 ? `hlídač ${cell - 15}. řádku` : `hlídač ${cell - 19}. sloupce`;
}

/** Skupina v prvním pádě: „oktáva“, „2. řádek“, „3. sloupec“, „kruh 4“. */
export function groupWords(layout: HealerLayout, group: number): string {
  if (layout === 'row') return 'oktáva';
  if (layout === 'circles') return `kruh ${2 ** group}`;
  return group < 4 ? `${group + 1}. řádek` : `${group - 3}. sloupec`;
}
/** Kde to je: „v oktávě“, „ve 2. řádku“, „v kruhu 4“. */
export function inGroup(layout: HealerLayout, group: number): string {
  if (layout === 'row') return 'v oktávě';
  if (layout === 'circles') return `v kruhu ${2 ** group}`;
  const n = group < 4 ? group + 1 : group - 3;
  return `${inNum(n)} ${n}. ${group < 4 ? 'řádku' : 'sloupci'}`;
}

/** Kdo se ozývá: řádek pod deskou, který slyší i čtečka. */
export const ringWords = (layout: HealerLayout, groups: readonly number[]): string =>
  groups.length ? `Ozývá se: ${groups.map((g) => groupWords(layout, g)).join(', ')}.` : 'Nikdo se neozývá, všude svítí sudý počet krystalů.';

/** Zpráva v kruzích: čtyři krystaly bez hlídačů jako glyf. */
export const messageGlyph = (cells: readonly number[]): number => MESSAGE.reduce((v, k) => v * 2 + cells[k], 0);
export const messageWords = (cells: readonly number[]): string => `Zpráva na místech 7, 6, 5 a 3 je glyf ${toHex(messageGlyph(cells))}.`;

/** Deska sedí a zbývá potvrdit. */
export const healerSettled = (task: HealerTask): string =>
  task.mode === 'sort' ? 'Poškozené oktávy jsou označené. Stačí potvrdit.' : 'Všude svítí sudý počet. Stačí potvrdit.';

/** Ukázka kroku s důvodem. */
export function healerStep(task: HealerTask, st: HealerState, h: HealerHint): string | null {
  if (task.mode === 'sort') {
    if (!('board' in h)) return null;
    const n = task.boards[h.board].reduce((s, c) => s + c, 0);
    const head = `${upFirst(inNum(h.board + 1))} ${h.board + 1}. oktávě shora ${svitiN(n)}, to je ${parityWords(n)}.`;
    return damaged(task.boards[h.board]) ? `${head} Je poškozená: dotkni se zvýrazněné oktávy.` : `${head} Poškozená není: dotkem zvýrazněné oktávy značku zruš.`;
  }
  if (!('cell' in h)) return null;
  if (task.mode === 'guard') {
    const g = GROUPS[task.layout].findIndex((x) => x.guard === h.cell);
    const n = lightsIn(st.cells, GROUPS[task.layout][g]) - st.cells[h.cell];
    return `${upFirst(inGroup(task.layout, g))} ${svitiN(n)} bez hlídače, to je ${parityWords(n)}. Zvýrazněný krystal ${n % 2 ? 'rozsviť' : 'zhasni'}.`;
  }
  const bad = ringing(task.layout, st.cells);
  const touch = 'Dotkni se zvýrazněného krystalu.';
  const list = `Lichý počet je ${bad.map((g) => inGroup(task.layout, g)).join(' a ')}.`;
  if (task.layout === 'circles') {
    const places = bad.map((g) => 2 ** g);
    if (places.length === 1) return `${list} Ostatní kruhy sedí, takže se převrátil jen jeho hlídač na místě ${places[0]}. ${touch}`;
    return `${list} Čísla kruhů dají v součtu místo: ${places.join(' + ')} = ${places.reduce((s, p) => s + p, 0)}. ${touch}`;
  }
  if (bad.length === 1) return `${list} Všechno ostatní sedí, takže se převrátil jeho hlídač. ${touch}`;
  return `${list} Kde se kříží, tam je převrácený krystal. ${touch}`;
}

/** Proč zkoušený krystal poškozený není. */
export function pickWrong(task: HealerTask, st: HealerState, cell: number): string {
  if (task.mode !== 'find') return '';
  const bad = ringing(task.layout, st.cells);
  const own = GROUPS[task.layout].flatMap((g, k) => (g.cells.includes(cell) ? [k] : []));
  const calm = own.find((k) => !bad.includes(k));
  const name = upFirst(cellWords(task.layout, cell));
  if (calm !== undefined) return `${name} to není. Leží ${inGroup(task.layout, calm)} a tam je počet sudý.`;
  const missed = bad.find((k) => !own.includes(k))!;
  return `${name} to není. Lichý počet je i ${inGroup(task.layout, missed)}, a tam neleží.`;
}

/** Proč deska po potvrzení neprošla. */
export function healerWrong(task: HealerTask, st: HealerState): string {
  if (task.mode === 'guard') {
    const bad = ringing(task.layout, st.cells);
    return `Lichý počet zůstal ${bad.map((g) => inGroup(task.layout, g)).join(' a ')}.`;
  }
  if (task.mode !== 'sort') return '';
  const missed = task.boards.findIndex((b, k) => damaged(b) && !st.marks[k]);
  if (missed >= 0) return 'Některá poškozená oktáva zůstala bez značky. Spočítej světla i s hlídačem.';
  return 'Označená je i oktáva se sudým počtem světel. Té hlídač nic nevytýká.';
}
