/**
 * Vzhled pater: každé má svůj kámen, světlo po stranách a vytesaný pilíř (Background.svelte). Mění se jen zeď za
 * hádankou, zlato, krystaly, desky a pergamen zůstávají všude stejné. Jas zdí je skoro stejný jako u Předsíně,
 * takže se kontrast textu ani krystalů nemění; nová barva zdi ho musí dodržet (floorLook.test.ts).
 */

export interface FloorLook {
  /** Barva zdi pod texturou. */
  wall: string;
  /** Boční světlo: u stěny a na okraji záře (barva s průhledností). */
  side: [string, string];
  /** Odlesk zdola (voda, žár, světlo Srdce); chybí tam, kde odspodu nic nesvítí. */
  rise?: string;
  /** Pilíř: dlaždice 120 × 260 px jako obrázek do CSS. */
  pillar: string;
}

/** Obrys ozubeného kola: střed, počet zubů, vnitřní a vnější poloměr. */
function gear(cx: number, cy: number, teeth: number, inner: number, outer: number): string {
  const step = Math.PI / teeth;
  const points = Array.from({ length: teeth * 2 }, (_, k) =>
    [-0.3, 0.3].map((d) => {
      const r = k % 2 ? inner : outer;
      const a = (k + d) * step;
      return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    }),
  );
  return `M${points.flat().join('L')}Z`;
}
const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
/** List u stonku v bodě (60, y); side 1 = vlevo, −1 = vpravo. */
const leaf = (y: number, side: 1 | -1) =>
  `M60 ${y}C${60 - 14 * side} ${y - 2} ${60 - 26 * side} ${y - 12} ${60 - 28 * side} ${y - 28}C${60 - 12 * side} ${y - 26} 60 ${y - 16} 60 ${y}Z`;

/** Hrany pilíře, stejné ve všech patrech. */
const EDGE = 'M10 0V260M18 0V260M110 0V260M102 0V260';

/** Motiv vytesaný do pilíře. Dlaždice se opakuje pod sebou, čáry přes kraj na sebe navazují. */
const MOTIF: Record<string, string> = {
  // Předsíň: velký krystal mezi římsami
  I: 'M18 26H102M18 34H102M18 226H102M18 234H102M60 66L88 94V166L60 194L32 166V94ZM60 84L74 98V162L60 176L46 162V98ZM60 66V84M60 194V176',
  // Síň Počtářů: mísy, ze kterých přetéká proud
  II: 'M30 44H74A22 20 0 0 1 30 44ZM46 130H90A22 20 0 0 1 46 130ZM30 216H74A22 20 0 0 1 30 216ZM68 58V126M74 50V126M52 144V212M46 136V212M68 230V260M74 222V260M68 0V40M74 0V40',
  // Zahrada Bran: brána a nad ní větvička
  III: `M26 258V132A34 34 0 0 1 94 132V258M38 258V134A22 22 0 0 1 82 134V258M60 90V6${[86, 56, 26].map((y) => leaf(y, 1) + leaf(y, -1)).join('')}`,
  // Hlubina Strojů: soukolí s vodičem
  IV: `${gear(50, 78, 12, 24, 30)}${circle(50, 78, 9)}${gear(78, 126, 8, 14, 20)}${circle(78, 126, 6)}${gear(50, 176, 12, 24, 30)}${circle(50, 176, 9)}M84 0V40Q84 54 70 56M84 260V214Q84 204 76 198`,
  // Archiv Hlasů: police se svitky a knihami
  V: `M18 58H102M18 66H102M18 144H102M18 152H102M18 230H102M18 238H102${circle(36, 44, 13)}${circle(63, 44, 13)}${circle(50, 22, 12)}M80 58V20H94V58M28 144V96H40V144M40 144V104H52V144M56 144L66 98L78 101L69 144${circle(90, 132, 11)}${circle(90, 132, 4)}${circle(36, 216, 13)}${circle(36, 216, 5)}M54 230V186H68V230M68 230V178H80V230M80 230V190H94V230`,
  // Finále: Srdce s paprsky
  F: `${circle(60, 130, 40)}${circle(60, 130, 32)}M60 152L40 131A11 11 0 0 1 60 118A11 11 0 0 1 80 131ZM60 80V20M60 180V240M82 88L98 60M38 88L22 60M82 172L98 200M38 172L22 200`,
};

/** Každá čára dvakrát, stín a o kousek posunuté světlo: vytesaný reliéf jako kolo na zdi. */
function pillar(motif: string): string {
  const d = EDGE + motif;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='260'><rect x='10' width='100' height='260' opacity='.16'/><g fill='none' stroke-linejoin='round' stroke-linecap='round'><path d='${d}' stroke='#000' stroke-opacity='.5' stroke-width='3'/><path d='${d}' stroke='#ffe2b4' stroke-opacity='.13' stroke-width='2' transform='translate(2 2.5)'/></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const look = (numeral: string, wall: string, side: [string, string], rise?: string): FloorLook => ({ wall, side, rise, pillar: pillar(MOTIF[numeral]) });

/** Vzhled podle čísla patra (F = Finále). */
export const FLOOR_LOOK: Record<string, FloorLook> = {
  // pochodně
  I: look('I', '#3e3227', ['rgba(255, 150, 60, 0.26)', 'rgba(255, 120, 40, 0.1)']),
  // voda na vlhkém kameni
  II: look('II', '#2b3634', ['rgba(96, 200, 190, 0.2)', 'rgba(60, 150, 150, 0.08)'], 'rgba(70, 170, 170, 0.14)'),
  // mech a listí
  III: look('III', '#363828', ['rgba(206, 196, 104, 0.2)', 'rgba(140, 140, 60, 0.08)']),
  // měď a žár
  IV: look('IV', '#3a2c26', ['rgba(255, 104, 48, 0.24)', 'rgba(200, 60, 30, 0.1)'], 'rgba(255, 90, 40, 0.13)'),
  // šero a prach
  V: look('V', '#302c36', ['rgba(172, 150, 230, 0.2)', 'rgba(110, 96, 180, 0.08)']),
  // zlatavý kámen
  F: look('F', '#43351f', ['rgba(255, 208, 110, 0.3)', 'rgba(255, 180, 70, 0.12)'], 'rgba(255, 200, 100, 0.1)'),
};
