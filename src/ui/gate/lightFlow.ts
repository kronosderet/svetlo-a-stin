/**
 * Jak světlo postupuje deskou (Board.svelte, machine/MachineBoard.svelte): vodič se rozsvěcuje od zdroje a kámen
 * nebo lampa až ve chvíli, kdy k nim světlo dojde. Stav hry se mění hned, čeká jen kresba. Tady se počítá pořadí:
 * vrstva zdroje a tempo na jednu vrstvu. Čistá logika bez prohlížeče, testy jsou v lightFlow.test.ts.
 */
import { sourcesOf, type Circuit } from '../../core/puzzles/gate';
import { socketKey, sourceOf, type Machine } from '../../core/puzzles/machine';

/** Uzel desky a odkud bere světlo; stored = drží světlo sám (ozvěna s tepem), na vstupy nečeká. */
export interface FlowNode {
  id: string;
  sources: (string | null)[];
  stored?: boolean;
}

/** Nejdelší čas na jednu vrstvu a na celou cestu od krystalu k lampě (ms). */
const LAYER_MS = 120;
const TOTAL_MS = 520;

/** Kámen, ze kterého světlo vychází: výstup součástky „s1.P“ patří kameni s1. */
const owner = (src: string) => src.split('.')[0];

/**
 * Vrstva každého zdroje: krystal 0, kámen o jednu dál než jeho nejpozdnější vstup. Zpětná vazba (ozvěna ze dvou
 * run) se počítá jen jednou, ať cesta neroste donekonečna.
 */
export function flowLayers(nodes: FlowNode[]): (src: string) => number {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const known = new Map<string, number>();
  const visit = (id: string, path: Set<string>): number => {
    const done = known.get(id);
    if (done !== undefined) return done;
    const node = byId.get(id);
    if (!node || node.stored || path.has(id)) return 0;
    path.add(id);
    const layer = 1 + Math.max(0, ...node.sources.filter((s) => s !== null).map((s) => visit(owner(s), path)));
    path.delete(id);
    // Výsledek počítaný uvnitř smyčky závisí na tom, odkud se do ní vešlo: pamatuje se jen celý.
    if (path.size === 0) known.set(id, layer);
    return layer;
  };
  return (src) => visit(owner(src), new Set());
}

/** Kolik ms trvá jedna vrstva, když poslední vodič začíná ve vrstvě last. */
export const flowPace = (last: number): number => Math.min(LAYER_MS, Math.round(TOTAL_MS / (last + 1)));

/** Postup světla na desce: vrstva každého zdroje a tempo jedné vrstvy (ms). */
export interface Flow {
  layer: (src: string) => number;
  pace: number;
}

function flowOf(nodes: FlowNode[]): Flow {
  const layer = flowLayers(nodes);
  return { layer, pace: flowPace(Math.max(0, ...nodes.map((n) => layer(n.id)))) };
}

/** Postup světla obvodem Brány při daném natočení točitých kamenů. */
export const circuitFlow = (c: Circuit, wires: Record<string, string>): Flow =>
  flowOf(c.nodes.map((g) => ({ id: g.id, sources: sourcesOf(g, wires) })));

/** Postup světla strojem Dílny při daném natočení točitých kamenů. */
export const machineFlow = (m: Machine, wires: Record<string, string>): Flow =>
  flowOf(m.nodes.map((g) => ({ id: g.id, sources: g.in.map((pin, k) => sourceOf(pin, socketKey(g.id, k), wires)), stored: g.part === 'flip' })));
