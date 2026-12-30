/**
 * Tvary pro výjevy pater na schodech (FloorScene.svelte): z pár čísel spočítají cesty pro SVG, takže se
 * opakované prvky nezapisují ručně. Všechno je stálé, bez náhody: výjev vypadá pokaždé stejně.
 * Plátno výjevu má x od −EDGE do EDGE (střed 0) a y od 0 do 168. Světlo jde všude zleva shora: levá a horní
 * hrana je světlá, pravá a dolní ve stínu, stejně jako u krystalu a tlačítek hry.
 */

/** Půlka šířky plátna. Na počítači je vidět ±460, na telefonu na výšku ±273, na šířku skoro celé. */
export const EDGE = 620;

/** Souřadnice na desetiny: kratší cesty a žádný rozdíl okem. */
export const r1 = (v: number): number => Math.round(v * 10) / 10;

/** Čísla 0 až n − 1. */
export const range = (n: number): number[] => Array.from({ length: n }, (_, k) => k);

/** Stálé „náhodné“ číslo 0 až 1 podle pořadí: rozházené svitky a listy, pokaždé stejné. */
export const vary = (k: number): number => {
  const v = Math.sin(k * 12.9898 + 4.137) * 43758.5453;
  return v - Math.floor(v);
};

/** Mnohoúhelník z bodů [x, y]. */
export const poly = (points: readonly (readonly [number, number])[]): string => `M${points.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}Z`;

/** Otvor s obloukem: x středu, šířka, výška klenby (elipsa) a horní a dolní okraj. */
export const opening = (x: number, w: number, top: number, bottom: number, rise = w / 2): string =>
  `M${r1(x - w / 2)} ${bottom}V${r1(top + rise)}A${r1(w / 2)} ${r1(rise)} 0 0 1 ${r1(x + w / 2)} ${r1(top + rise)}V${bottom}Z`;

/** Ozubené kolo: střed, počet zubů a natočení (úhel prvního zubu v radiánech). */
export interface Cog {
  x: number;
  y: number;
  teeth: number;
  turn: number;
}

/** Rozteč zubů všech kol: poloměr je teeth × PITCH, takže do sebe kola s jakýmkoli počtem zubů zapadnou. */
export const PITCH = 4;

/** Kolo s teeth zuby, které zapadá do kola from ve směru angle: zub proti mezeře. */
export function meshed(from: Cog, teeth: number, angle: number): Cog {
  const reach = (from.teeth + teeth) * PITCH;
  // Kde je proti spojnici středů první kolo se svým zubem; druhé se točí opačně a posune se o půl zubu.
  const phase = ((from.turn - angle) * from.teeth) / (2 * Math.PI);
  return { x: from.x + Math.cos(angle) * reach, y: from.y + Math.sin(angle) * reach, teeth, turn: angle + Math.PI + ((0.5 - phase) * 2 * Math.PI) / teeth };
}

/** Obrys kola se zuby kolem středu 0, 0; spokes vynechá mezi rameny okna (výplň evenodd). */
export function cogPath({ teeth, turn }: Cog, spokes = 0, hub = 0.34, rim = 0.74): string {
  const R = teeth * PITCH;
  const step = (2 * Math.PI) / teeth;
  const at = (r: number, a: number): string => `${r1(r * Math.cos(a))} ${r1(r * Math.sin(a))}`;
  const edge = range(teeth).map((k) => {
    const a = turn + k * step;
    return `${at(R - 4.6, a - step * 0.3)}L${at(R + 3.8, a - step * 0.16)}L${at(R + 3.8, a + step * 0.16)}L${at(R - 4.6, a + step * 0.3)}`;
  });
  const windows = range(spokes).map((k) => {
    const a = turn + ((k + 0.5) * 2 * Math.PI) / spokes;
    const half = Math.PI / spokes;
    // Rameno má všude stejnou šířku, proto je okno u náboje užší než u věnce.
    const [outer, inner] = [half - 4 / (R * rim), half - 4 / (R * hub)];
    if (inner <= 0.05) return '';
    return `M${at(R * rim, a - outer)}A${r1(R * rim)} ${r1(R * rim)} 0 0 1 ${at(R * rim, a + outer)}L${at(R * hub, a + inner)}A${r1(R * hub)} ${r1(R * hub)} 0 0 0 ${at(R * hub, a - inner)}Z`;
  });
  return `M${edge.join('L')}Z${windows.join('')}`;
}
