/**
 * Rozměry prvků na desce Dílny (v pixelech při měřítku 1). Používá je deska i test,
 * který hlídá, že se prvky žádného stroje nepřekrývají.
 */
import { LIGHT, PARTS, SHADOW, stoneNo, type Machine, type MachineNode } from '../../core/puzzles/machine';
import { tr } from '../../i18n';

/** Jednotka mřížky: souřadnice v obsahu jsou v násobcích G. */
export const G = 40;
/** Rozestup kolíků součástky. */
export const PIN = 26;

/**
 * Rozměry součástky. Sloupec (sčítačka jako v Kaskádě) má pevnou velikost, jinak výška roste
 * s počtem kolíků na delší straně (rozestup PIN); ozvěna s tepem je o kousek širší.
 */
export function partSize(g: MachineNode): { w: number; h: number } {
  if (g.turn === 'column') return { w: 108, h: 78 };
  const spec = PARTS[g.part!];
  return { w: g.part === 'flip' ? 124 : 112, h: Math.max(64, Math.max(spec.ins.length, spec.outs.length) * PIN + 26) };
}

/** Rozměry kamene na desce: součástka podle partSize, kámen s runou 68 × 68. */
export function nodeSize(g: MachineNode): { w: number; h: number } {
  return g.part ? partSize(g) : { w: 68, h: 68 };
}

/** Obdélník prvku nebo popisku v px při měřítku 1 (bez posunu frameOf); id ho pojmenuje v testu. */
export type Box = { id: string; x0: number; y0: number; x1: number; y1: number };

/** Okraj desky kolem stroje. */
export const PAD = 30;

/** Rozměry desky (W × H při měřítku 1) a posun stroje od jejího okraje, i s popisky kolem prvků. */
export function frameOf(m: Machine): { dx: number; dy: number; W: number; H: number } {
  const b: { x0: number; y0: number; x1: number; y1: number }[] = [];
  for (const i of m.inputs) b.push({ x0: i.x * G - 30, y0: i.y * G - 52, x1: i.x * G + 30, y1: i.y * G + 50 });
  for (const g of m.nodes) {
    const s = nodeSize(g);
    b.push({ x0: g.x * G - s.w / 2 - 34, y0: g.y * G - s.h / 2 - 30, x1: g.x * G + s.w / 2 + 34, y1: g.y * G + s.h / 2 + 30 });
  }
  for (const l of m.lamps) b.push({ x0: l.x * G - 30, y0: l.y * G - 52, x1: l.x * G + 30, y1: l.y * G + 52 });
  const x0 = Math.min(...b.map((r) => r.x0));
  const y0 = Math.min(...b.map((r) => r.y0));
  const x1 = Math.max(...b.map((r) => r.x1));
  const y1 = Math.max(...b.map((r) => r.y1));
  return { dx: PAD - x0, dy: PAD - y0, W: x1 - x0 + PAD * 2, H: y1 - y0 + PAD * 2 };
}

/** Obdélníky krystalů vstupů, kamenů, součástek a lamp (bez popisků pod nimi). */
export function boxes(m: Machine): Box[] {
  const at = (x: number, y: number, w: number, h: number, id: string): Box => ({
    id,
    x0: x * G - w / 2,
    y0: y * G - h / 2,
    x1: x * G + w / 2,
    y1: y * G + h / 2,
  });
  return [
    ...m.inputs.map((i) => at(i.x, i.y, 46, 58, `vstup ${i.id}`)),
    ...m.nodes.map((g) => {
      const s = nodeSize(g);
      return at(g.x, g.y, s.w, s.h, `${g.part ?? tr('kámen')} ${g.id}`);
    }),
    ...m.lamps.map((l) => at(l.x, l.y, 46, 46, `lampa ${l.id}`)),
  ];
}

/** Vstupy se stejným písmenem (A₂ a A₁) nesou váhu jako index u písmene, ne pod krystalem. */
export function sharedLetter(m: Machine, id: string): boolean {
  const inp = m.inputs.find((i) => i.id === id);
  const name = inp?.label ?? id;
  return m.inputs.filter((i) => (i.label ?? i.id) === name).length > 1;
}

/** Váha krystalu nebo lampy, která je součástí čísla. */
export function weightsOf(m: Machine): Record<string, number> {
  const out: Record<string, number> = {};
  for (const g of m.numbers ?? []) g.bits.forEach((id, i) => (out[id] = 2 ** (g.bits.length - 1 - i)));
  return out;
}

/** Značka zdroje na točitém kameni: krystal, nebo krátký text s indexem. */
export type SourceMark = { text: string; sub: string; gem?: 'on' | 'off' };

/**
 * Krátký název zdroje na točitém kameni. Stálé světlo a stín jsou plný a prázdný krystal, výstup
 * kamene „k1“ (u sčítačky i s výstupem, „k2P“): samotné číslice by se pletly, „1“ bylo stálé světlo
 * i kámen 1 (H-IV-06). Vstupy se stejným písmenem (A₂ a A₁, O₂ a O₁) dostanou váhu jako index,
 * jinak by kámen ukazoval u obou voleb totéž.
 */
export function sourceMark(m: Machine, src: string): SourceMark {
  if (src === SHADOW || src === LIGHT) return { text: '', sub: '', gem: src === LIGHT ? 'on' : 'off' };
  const inp = m.inputs.find((i) => i.id === src);
  if (inp) {
    const w = weightsOf(m)[inp.id];
    return { text: inp.label ?? inp.id, sub: sharedLetter(m, inp.id) && w ? String(w) : '' };
  }
  const [id, out] = src.split('.');
  return { text: `k${stoneNo(m, id)}${out ?? ''}`, sub: '' };
}

/**
 * Popisky kolem prvků (přibližně): písmeno vstupu nad krystalem, váha nebo číslice pod ním
 * a jméno lampy. Test hlídá, že nezasahují do jiných prvků ani do sebe navzájem.
 */
export function labelBoxes(m: Machine): Box[] {
  const out: Box[] = [];
  const weighted = new Set((m.numbers ?? []).flatMap((g) => g.bits));
  for (const i of m.inputs) {
    const x = i.x * G;
    const y = i.y * G;
    const shared = sharedLetter(m, i.id) && weighted.has(i.id);
    out.push({ id: `písmeno ${i.id}`, x0: x - (shared ? 14 : 9), y0: y - 51, x1: x + (shared ? 14 : 9), y1: y - 29 });
    if (!shared) out.push({ id: `pod vstupem ${i.id}`, x0: x - 8, y0: y + 31, x1: x + 8, y1: y + 49 });
  }
  for (const l of m.lamps) {
    const x = l.x * G;
    const y = l.y * G;
    const half = Math.max(8, l.label.length * 4.5);
    const below = l.from === 'top';
    out.push({ id: `popisek lampy ${l.id}`, x0: x - half, y0: below ? y + 27 : y - 45, x1: x + half, y1: below ? y + 45 : y - 27 });
  }
  return out;
}

/** Zkratky součástek pro malou desku (telefon na výšku) a jejich význam v legendě pod deskou. */
export const PART_ABBR: Record<string, string> = {
  half: tr('PS'),
  full: tr('ÚS'),
  mux: tr('VÝH'),
  dec: tr('ROZ'),
  latch: tr('OZV'),
  flip: tr('OZV'),
};
/** Význam zkratek pro legendu pod malou deskou (celá jména na desce má MachineBoard, PART_NAME). */
export const PART_FULL: Record<string, string> = {
  half: tr('poloviční sčítačka'),
  full: tr('úplná sčítačka'),
  mux: tr('výhybka'),
  dec: tr('rozdělovač'),
  latch: tr('ozvěna'),
  flip: tr('ozvěna s tepem'),
};
