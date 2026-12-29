/**
 * Léčitel slovy (Hlubší síně Archivu): jména krystalů a skupin, kdo se ozývá, ukázka kroku a proč deska
 * neprošla. Čisté funkce nad úlohou a stavem. Používají je archetypes/healerGame.svelte.ts,
 * ui/screens/level/healerEvents.ts a deska v ui/healer/.
 */
import { GROUPS, MESSAGE, damaged, lightsIn, ringing, type HealerHint, type HealerLayout, type HealerState, type HealerTask } from '../../core/puzzles/healer';
import { toHex } from '../../core/bits';
import { inNum, plural, upFirst } from './text';
import { tr } from '../../i18n';

const krystaly = (n: number): string => `${n} ${plural(n, 'krystal', 'krystaly', 'krystalů')}`;
const svitiN = (n: number): string => tr`svítí ${krystaly(n)}`;
const parityWords = (n: number): string => (n % 2 ? tr('lichý počet') : tr('sudý počet'));

/** Krystal desky: „hlídač“, „krystal ve 2. řádku a 3. sloupci“, „hlídač 2. řádku“, „krystal na místě 5“. */
export function cellWords(layout: HealerLayout, cell: number): string {
  if (layout === 'row') return cell === 0 ? tr('hlídač') : tr`${cell + 1}. krystal zleva`;
  if (layout === 'circles') return tr`${GROUPS.circles.some((g) => g.guard === cell) ? tr('hlídač') : tr('krystal')} na místě ${cell + 1}`;
  if (cell < 16) return tr`krystal ${inNum(Math.floor(cell / 4) + 1)} ${Math.floor(cell / 4) + 1}. řádku a ${(cell % 4) + 1}. sloupci`;
  return cell < 20 ? tr`hlídač ${cell - 15}. řádku` : tr`hlídač ${cell - 19}. sloupce`;
}

/** Skupina v prvním pádě: „oktáva“, „2. řádek“, „3. sloupec“, „kruh 4“. */
export function groupWords(layout: HealerLayout, group: number): string {
  if (layout === 'row') return tr('oktáva');
  if (layout === 'circles') return tr`kruh ${2 ** group}`;
  return group < 4 ? tr`${group + 1}. řádek` : tr`${group - 3}. sloupec`;
}
/** Kde to je: „v oktávě“, „ve 2. řádku“, „v kruhu 4“. */
export function inGroup(layout: HealerLayout, group: number): string {
  if (layout === 'row') return tr('v oktávě');
  if (layout === 'circles') return tr`v kruhu ${2 ** group}`;
  const n = group < 4 ? group + 1 : group - 3;
  return group < 4 ? tr`${inNum(n)} ${n}. řádku` : tr`${inNum(n)} ${n}. sloupci`;
}

/** Kdo se ozývá: řádek pod deskou, který slyší i čtečka. */
export const ringWords = (layout: HealerLayout, groups: readonly number[]): string =>
  groups.length ? tr`Ozývá se: ${groups.map((g) => groupWords(layout, g)).join(', ')}.` : tr('Nikdo se neozývá, všude svítí sudý počet krystalů.');

/** Zpráva v kruzích: čtyři krystaly bez hlídačů jako glyf. */
export const messageGlyph = (cells: readonly number[]): number => MESSAGE.reduce((v, k) => v * 2 + cells[k], 0);
export const messageWords = (cells: readonly number[]): string => tr`Zpráva na místech 7, 6, 5 a 3 je glyf ${toHex(messageGlyph(cells))}.`;

/** Deska sedí a zbývá potvrdit. */
export const healerSettled = (task: HealerTask): string =>
  task.mode === 'sort' ? tr('Poškozené oktávy jsou označené. Stačí potvrdit.') : tr('Všude svítí sudý počet. Stačí potvrdit.');

/** Ukázka kroku s důvodem. */
export function healerStep(task: HealerTask, st: HealerState, h: HealerHint): string | null {
  if (task.mode === 'sort') {
    if (!('board' in h)) return null;
    const n = task.boards[h.board].reduce((s, c) => s + c, 0);
    const head = tr`${upFirst(inNum(h.board + 1))} ${h.board + 1}. oktávě shora ${svitiN(n)}, to je ${parityWords(n)}.`;
    return damaged(task.boards[h.board]) ? tr`${head} Je poškozená: dotkni se zvýrazněné oktávy.` : tr`${head} Poškozená není: dotkem zvýrazněné oktávy značku zruš.`;
  }
  if (!('cell' in h)) return null;
  if (task.mode === 'guard') {
    const g = GROUPS[task.layout].findIndex((x) => x.guard === h.cell);
    const n = lightsIn(st.cells, GROUPS[task.layout][g]) - st.cells[h.cell];
    return tr`${upFirst(inGroup(task.layout, g))} ${svitiN(n)} bez hlídače, to je ${parityWords(n)}. Zvýrazněný krystal ${n % 2 ? tr('rozsviť') : tr('zhasni')}.`;
  }
  const bad = ringing(task.layout, st.cells);
  const touch = tr('Dotkni se zvýrazněného krystalu.');
  const list = tr`Lichý počet je ${bad.map((g) => inGroup(task.layout, g)).join(tr(' a '))}.`;
  if (task.layout === 'circles') {
    const places = bad.map((g) => 2 ** g);
    if (places.length === 1) return tr`${list} Ostatní kruhy sedí, takže se převrátil jen jeho hlídač na místě ${places[0]}. ${touch}`;
    return tr`${list} Čísla kruhů dají v součtu místo: ${places.join(' + ')} = ${places.reduce((s, p) => s + p, 0)}. ${touch}`;
  }
  if (bad.length === 1) return tr`${list} Všechno ostatní sedí, takže se převrátil jeho hlídač. ${touch}`;
  return tr`${list} Kde se kříží, tam je převrácený krystal. ${touch}`;
}

/** Proč zkoušený krystal poškozený není. */
export function pickWrong(task: HealerTask, st: HealerState, cell: number): string {
  if (task.mode !== 'find') return '';
  const bad = ringing(task.layout, st.cells);
  const own = GROUPS[task.layout].flatMap((g, k) => (g.cells.includes(cell) ? [k] : []));
  const calm = own.find((k) => !bad.includes(k));
  const name = upFirst(cellWords(task.layout, cell));
  if (calm !== undefined) return tr`${name} to není. Leží ${inGroup(task.layout, calm)} a tam je počet sudý.`;
  const missed = bad.find((k) => !own.includes(k))!;
  return tr`${name} to není. Lichý počet je i ${inGroup(task.layout, missed)}, a tam neleží.`;
}

/** Proč deska po potvrzení neprošla. */
export function healerWrong(task: HealerTask, st: HealerState): string {
  if (task.mode === 'guard') {
    const bad = ringing(task.layout, st.cells);
    return tr`Lichý počet zůstal ${bad.map((g) => inGroup(task.layout, g)).join(tr(' a '))}.`;
  }
  if (task.mode !== 'sort') return '';
  const missed = task.boards.findIndex((b, k) => damaged(b) && !st.marks[k]);
  if (missed >= 0) return tr('Některá poškozená oktáva zůstala bez značky. Spočítej světla i s hlídačem.');
  return tr('Označená je i oktáva se sudým počtem světel. Té hlídač nic nevytýká.');
}
