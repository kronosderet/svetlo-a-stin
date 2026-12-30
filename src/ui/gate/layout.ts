/**
 * Rozměry a polohy prvků na desce Brány (v pixelech při měřítku 1). Používá je deska (Board.svelte)
 * i test ploch točitých kamenů (hitAreas.test.ts). Totéž pro desku Dílny je v ../machine/layout.ts.
 */
import { ARITY } from '../../core/logic';
import { socketKey, slotNodes, type Circuit, type GateNode } from '../../core/puzzles/gate';
import type { Area, Spot } from './hitAreas';

/** Mřížka desky: šířka sloupce, výška řádku a okraje kolem obvodu. */
export const CW = 150;
export const RH = 104;
export const PX = 56;
export const PY = 56;
/** Deska se nezmenší pod tenhle zlomek: popisky by byly nečitelné. Užší místo ji posouvá do strany. */
export const K_MIN = 0.72;

/** Sloupec lampy: za poslední runou. Bez run (Cesta světla) vede světlovod ze vstupu rovnou do lampy o dva sloupce dál. */
export const lampColumn = (c: Circuit): number => (c.nodes.length ? Math.max(...c.nodes.map((g) => g.col)) + 1 : 2);
/** Přirozená šířka desky v px. */
export const boardWidth = (c: Circuit): number => PX * 2 + lampColumn(c) * CW;

export const inputPos = (i: number) => ({ x: PX, y: PY + i * RH });
export const nodePos = (g: GateNode) => ({ x: PX + g.col * CW, y: PY + g.row * RH });

/** Počet vstupů kamene. Prázdný kámen ho bere z první nabízené runy (všechny nabídky ho mají stejný). */
export const arity = (g: GateNode): number => ARITY[g.rune ?? g.choices?.[0] ?? 'id'];

/**
 * Výška j-tého vstupu runy proti jejímu středu. U točitých kamenů je rozestup o kousek větší, ať má každý
 * i na nejmenší desce vlastní plochu aspoň 24 px pro myš (KS-10).
 */
export const pinY = (g: GateNode, j: number): number => (arity(g) === 2 ? (j === 0 ? -1 : 1) * (g.free ? 18 : 16) : 0);

/** Kde stojí točitý kámen j-tého vstupu runy. */
export const seatPos = (g: GateNode, j: number) => ({ x: nodePos(g).x - 50, y: nodePos(g).y + pinY(g, j) });

/** Středy točitých kamenů obvodu. */
export const seatSpots = (c: Circuit): Spot[] =>
  c.nodes.flatMap((g) => (g.free ? Array.from({ length: arity(g) }, (_, j) => ({ key: socketKey(g.id, j), ...seatPos(g, j) })) : []));

/** Prvky, které hráč ovládá: krystaly vstupů a prázdné kameny (plocha točitého kamene je nesmí zakrýt). */
export const touchAreas = (c: Circuit): Area[] => {
  const box = ({ x, y }: { x: number; y: number }, w: number, h: number): Area => ({ x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2 });
  return [...c.inputs.map((_, i) => box(inputPos(i), 50, 58)), ...slotNodes(c).map((g) => box(nodePos(g), 68, 68))];
};
