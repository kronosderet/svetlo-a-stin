/**
 * Obrazy a hlasy Archivu (patro V) jako čísla. Předloha je spojitá funkce (scéna, vlna), záznam ji změří
 * v mřížce bodů nebo v pravidelných chvílích a každou hodnotu zapíše několika krystaly. Odsud bere
 * Mozaika (core/puzzles/mosaic.ts) náhledy, velikosti i to, který záznam je předloze nejvěrnější,
 * deska (ui/mosaic/) kreslí a audio/sound.ts přehrává. Čisté funkce, hodnoty 0 (stín) až 1 (světlo).
 */
import { tr } from '../i18n';

/** Úsečka v mřížce n × n: od buňky k buňce. */
type Segment = readonly [number, number, number, number];

/** Kresba s ostrými hranami: rozsvícené buňky mřížky n × n, kterými vedou úsečky. */
function drawing(n: number, segments: readonly Segment[]): (x: number, y: number) => number {
  const lit = new Set<number>();
  for (const [x0, y0, x1, y1] of segments) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= steps; k++) lit.add(Math.round(y0 + ((y1 - y0) * k) / steps) * n + Math.round(x0 + ((x1 - x0) * k) / steps));
  }
  return (x, y) => (lit.has(Math.min(n - 1, Math.floor(y * n)) * n + Math.min(n - 1, Math.floor(x * n))) ? 1 : 0);
}

const clamp = (v: number): number => Math.max(0, Math.min(1, v));
/** Záře kolem bodu: uprostřed 1, ve vzdálenosti r zhasne. */
const glow = (x: number, y: number, cx: number, cy: number, r: number): number => clamp(1 - Math.hypot(x - cx, y - cy) / r);

/**
 * Předlohy obrazů. Kresby (kind sharp) mají tenké čáry: v mřížce fine × fine jsou přesné, v hrubší se
 * rozmažou. Měkké obrazy (soft) jsou samé přechody a potřebují odstíny.
 */
export const SCENES = {
  runa: { kind: 'sharp', fine: 16, name: tr('kresba runy'), at: drawing(16, [[2, 13, 8, 3], [8, 3, 13, 13], [2, 1, 13, 1], [5, 9, 10, 9]]) },
  klic: { kind: 'sharp', fine: 16, name: tr('kresba klíče'), at: drawing(16, [[2, 5, 5, 2], [5, 2, 8, 5], [8, 5, 5, 8], [5, 8, 2, 5], [7, 7, 13, 13], [11, 11, 13, 9], [9, 9, 11, 7]]) },
  hvezda: { kind: 'sharp', fine: 16, name: tr('kresba hvězdy'), at: drawing(16, [[8, 1, 8, 15], [1, 8, 15, 8], [3, 3, 13, 13], [13, 3, 3, 13]]) },
  brana: { kind: 'sharp', fine: 32, name: tr('kresba brány'), at: drawing(32, [[4, 30, 4, 10], [27, 30, 27, 10], [4, 10, 15, 2], [15, 2, 27, 10], [9, 30, 9, 14], [22, 30, 22, 14], [9, 14, 22, 14], [15, 30, 15, 17], [2, 30, 29, 30], [12, 8, 18, 8]]) },
  mapa: { kind: 'sharp', fine: 32, name: tr('kresba mapy'), at: drawing(32, [[1, 1, 30, 1], [30, 1, 30, 30], [30, 30, 1, 30], [1, 30, 1, 1], [5, 26, 12, 17], [12, 17, 9, 9], [9, 9, 20, 5], [20, 5, 26, 13], [26, 13, 19, 21], [19, 21, 25, 27], [14, 24, 17, 27]]) },
  spirala: { kind: 'sharp', fine: 32, name: tr('kresba bludiště'), at: drawing(32, [[2, 2, 29, 2], [29, 2, 29, 29], [29, 29, 2, 29], [2, 29, 2, 7], [2, 7, 24, 7], [24, 7, 24, 24], [24, 24, 7, 24], [7, 24, 7, 12], [7, 12, 19, 12], [19, 12, 19, 19], [19, 19, 12, 19]]) },
  mesic: { kind: 'soft', fine: 64, name: tr('měsíc v mlze'), at: (x: number, y: number) => clamp(1.15 * glow(x, y, 0.62, 0.36, 0.75)) },
  usvit: { kind: 'soft', fine: 64, name: tr('úsvit'), at: (x: number, y: number) => clamp(0.1 + 0.85 * y * (0.75 + 0.25 * Math.cos(3 * (x - 0.4)))) },
  hladina: { kind: 'soft', fine: 64, name: tr('světlo na hladině'), at: (x: number, y: number) => clamp(0.15 + 0.7 * glow(x, y, 0.3, 0.3, 0.6) + 0.6 * glow(x, y, 0.75, 0.75, 0.55)) },
} as const satisfies Record<string, { kind: 'sharp' | 'soft'; fine: number; name: string; at: (x: number, y: number) => number }>;

export type SceneId = keyof typeof SCENES;

/** Jemnost, ve které se záznam porovnává s předlohou. */
const FINE = 64;
const FINE_SCENES = new Map<SceneId, number[]>();
/** Předloha v jemné mřížce (spočítá se jednou). */
function fineScene(id: SceneId): number[] {
  let fine = FINE_SCENES.get(id);
  if (!fine) {
    const at = SCENES[id].at;
    fine = Array.from({ length: FINE * FINE }, (_, k) => at(((k % FINE) + 0.5) / FINE, (Math.floor(k / FINE) + 0.5) / FINE));
    FINE_SCENES.set(id, fine);
  }
  return fine;
}

/** Zaokrouhlí na nejbližší z 2^bits odstínů. */
const quantize = (v: number, bits: number): number => Math.round(v * (2 ** bits - 1)) / (2 ** bits - 1);

/** Obraz v mřížce size × size: každý bod je průměr předlohy ve svém čtverečku, zapsaný bits krystaly. */
export function picture(id: SceneId, size: number, bits: number): number[] {
  const fine = fineScene(id);
  const step = FINE / size;
  return Array.from({ length: size * size }, (_, k) => {
    let sum = 0;
    for (let y = 0; y < step; y++) for (let x = 0; x < step; x++) sum += fine[(Math.floor(k / size) * step + y) * FINE + (k % size) * step + x];
    return quantize(sum / (step * step), bits);
  });
}

/** Průměrná odchylka obrazu od předlohy (0 = přesně). */
export function pictureError(id: SceneId, size: number, bits: number): number {
  const fine = fineScene(id);
  const cells = picture(id, size, bits);
  const step = FINE / size;
  return fine.reduce((sum, v, k) => sum + Math.abs(v - cells[Math.floor(Math.floor(k / FINE) / step) * size + Math.floor((k % FINE) / step)]), 0) / fine.length;
}

// --- Zvuk ---

/** Vlna: kolik kmitů se vejde do okna měření, jak je silná a kde začíná (podíl kmitu). */
export interface Wave {
  cycles: number;
  amp: number;
  phase?: number;
}

/** Výška vlny v čase t (0 až 1). */
export const waveAt = (w: Wave, t: number): number => 0.5 + 0.5 * w.amp * Math.sin(2 * Math.PI * (w.cycles * t + (w.phase ?? 0)));

/** Měření vlny: count pravidelných chvil, výška jako číslo 0 až levels − 1. */
export const measure = (w: Wave, count: number, levels: number): number[] =>
  Array.from({ length: count }, (_, k) => Math.round(waveAt(w, k / count) * (levels - 1)));

/** Průměrná odchylka záznamu od vlny; mezi měřeními se zvuk spojí rovně. */
export function waveError(w: Wave, count: number, bits: number): number {
  const heights = measure(w, count, 2 ** bits).map((h) => h / (2 ** bits - 1));
  const N = 480;
  let sum = 0;
  for (let k = 0; k < N; k++) {
    const at = (k / N) * count;
    const i = Math.floor(at);
    const f = at - i;
    sum += Math.abs(waveAt(w, k / N) - (heights[i] * (1 - f) + heights[(i + 1) % count] * f));
  }
  return sum / N;
}

/** Kolik kmitů uslyší posluchač, když se vlna měří count krát: nad polovinou měření tón spadne níž. */
export function heardCycles(cycles: number, count: number): number {
  const c = cycles % count;
  return Math.min(c, count - c);
}

// --- Barvy ---

/** Kanály barvy v čísle RRGGBB: červená, zelená, modrá. */
export const CHANNELS = [
  { id: 'r', name: tr('červená'), genitive: tr('červené'), shift: 16 },
  { id: 'g', name: tr('zelená'), genitive: tr('zelené'), shift: 8 },
  { id: 'b', name: tr('modrá'), genitive: tr('modré'), shift: 0 },
] as const;

/** Síla jednoho kanálu barvy, 0 až 255. */
export const channelOf = (color: number, k: number): number => (color >>> CHANNELS[k].shift) & 0xff;
/** Barva s jiným kanálem k. */
export const withChannel = (color: number, k: number, value: number): number => ((color & ~(0xff << CHANNELS[k].shift)) | (value << CHANNELS[k].shift)) >>> 0;
export const rgb = (r: number, g: number, b: number): number => ((r << 16) | (g << 8) | b) >>> 0;
/**
 * Síly světla, ze kterých jsou barvy v úlohách: nic, trochu, půl, hodně, naplno. Jsou od sebe tak daleko,
 * že je rozezná oko a dají se říct slovem (jména v game/words/mosaicWords.ts).
 */
export const LIGHT_LEVELS = [0x00, 0x44, 0x88, 0xcc, 0xff] as const;
/** Síla, které je nastavená hodnota nejblíž: míchá se okem, a to 80 od 88 nepozná (HD-17). */
export const nearestLevel = (v: number): number => LIGHT_LEVELS.reduce<number>((best, l) => (Math.abs(l - v) < Math.abs(best - v) ? l : best), LIGHT_LEVELS[0]);
/** Čtyři barvy obrazu se dvěma krystaly na bod (Poslední zpráva): číslo barvy je pořadí v paletě. */
export const PALETTE = [
  { name: tr('stín'), adj: tr('zhasnutý'), css: '#191320' },
  { name: tr('modrá'), adj: tr('modrý'), css: '#4c86d8' },
  { name: tr('oranžová'), adj: tr('oranžový'), css: '#e08a34' },
  { name: tr('světlo'), adj: tr('rozsvícený'), css: '#ffe6ad' },
] as const;

/** Zápis #RRGGBB. */
export const hexColor = (color: number): string => `#${color.toString(16).toUpperCase().padStart(6, '0')}`;

/** Bodů na stranu barevné předlohy. */
export const PHOTO_SIZE = 16;
/** Barva mezi a a b, t = 0 až 1. */
const blend = (a: number, b: number, t: number): number => {
  const part = (k: number) => Math.round(channelOf(a, k) + (channelOf(b, k) - channelOf(a, k)) * t);
  return rgb(part(0), part(1), part(2));
};
/** Večerní nebe: nahoře modré, kolem slunce růžové, u obzoru meruňkové (y = 0 nahoře, 1 dole). */
const duskSky = (y: number): number => (y < 0.2 ? blend(0x687ac4, 0xd0a8a4, y / 0.2) : blend(0xd0a8a4, 0xe0b296, Math.min(1, (y - 0.2) / 0.5)));
/**
 * Barevná předloha ztrátového zápisu (V-6), krajina s věží při západu slunce: barvy RRGGBB po řádcích. Přes hrany
 * se mění hlavně jas, barva je po obou stranách blízká (slunce i nebe za ním jsou teplé). Společná barva bloku 2 × 2
 * se tak skoro nepozná, i když jsou body velké, společný jas ano: na tom stojí závěr části.
 */
export const PHOTO: readonly number[] = Array.from({ length: PHOTO_SIZE * PHOTO_SIZE }, (_, k) => {
  const x = ((k % PHOTO_SIZE) + 0.5) / PHOTO_SIZE;
  const y = (Math.floor(k / PHOTO_SIZE) + 0.5) / PHOTO_SIZE;
  const sun = Math.hypot(x - 0.68, y - 0.34) < 0.15;
  const hill = y > 0.62 + 0.12 * Math.sin(x * 7);
  const tower = x > 0.18 && x < 0.32 && y > 0.3 && y < 0.8;
  const window = tower && Math.abs(x - 0.25) < 0.035 && (Math.abs(y - 0.42) < 0.035 || Math.abs(y - 0.56) < 0.035);
  if (window) return rgb(250, 218, 184);
  if (tower) return rgb(92, 68, 66);
  if (hill) return rgb(68 + Math.round(30 * x), 108 - Math.round(36 * y), 58);
  if (sun) return rgb(255, 234, 214);
  return duskSky(y);
});

/** Jas barvy, jak ho vnímá oko (zelená váží nejvíc). */
export const luma = (c: number): number => 0.299 * channelOf(c, 0) + 0.587 * channelOf(c, 1) + 0.114 * channelOf(c, 2);

/** Průměr barev po kanálech. */
const mean = (colors: number[]): number => {
  const avg = (k: number) => Math.round(colors.reduce((s, c) => s + channelOf(c, k), 0) / colors.length);
  return rgb(avg(0), avg(1), avg(2));
};
const clampByte = (v: number): number => Math.max(0, Math.min(255, Math.round(v)));
/** Barvy předlohy v bloku n × n bodů, do kterého bod k patří. */
const photoBlock = (k: number, n: number): number[] => {
  const x = k % PHOTO_SIZE;
  const corner = k - (Math.floor(k / PHOTO_SIZE) % n) * PHOTO_SIZE - (x % n);
  return Array.from({ length: n * n }, (_, i) => PHOTO[corner + Math.floor(i / n) * PHOTO_SIZE + (i % n)]);
};

/**
 * Předloha PHOTO zapsaná jako jas a barva zvlášť, jak to dělá JPEG: jas má společný blok light × light bodů,
 * barvu blok color × color. (1, 1) je předloha sama, (2, 2) poloviční rozlišení.
 */
export const photoRecord = (light: number, color: number): number[] =>
  PHOTO.map((_, k) => {
    const hue = mean(photoBlock(k, color));
    const shift = photoBlock(k, light).reduce((s, c) => s + luma(c), 0) / light ** 2 - luma(hue);
    const part = (i: number) => clampByte(channelOf(hue, i) + shift);
    return rgb(part(0), part(1), part(2));
  });
/** Kolikrát víc váží v porovnání jas než každé ze dvou čísel barvy: 6 : 1 : 1, jak se porovnávají i kodeky videa. */
const LIGHT_WEIGHT = 6;
/** Průměrná odchylka záznamu photoRecord od předlohy (0 = přesně), jas váží víc než barva, protože ho víc vidí oko. */
export function photoError(light: number, color: number, weight = LIGHT_WEIGHT): number {
  const cells = photoRecord(light, color);
  const off = (part: (c: number) => number): number => cells.reduce((s, c, k) => s + Math.abs(part(c) - part(PHOTO[k])), 0) / cells.length / 255;
  // Dvě čísla barvy (Cb, Cr): o kolik je modrá a červená silnější než jas.
  return (weight * off(luma) + off((c) => 0.564 * (channelOf(c, 2) - luma(c))) + off((c) => 0.713 * (channelOf(c, 0) - luma(c)))) / (weight + 2);
}

// --- Krátký zápis ---

/** Úsek stejných bodů za sebou. */
export interface Run {
  color: number;
  length: number;
}

/** Řada bodů jako úseky: stín, stín, stín, světlo → 3 stíny, 1 světlo. */
export function runsOf(cells: readonly number[]): Run[] {
  const out: Run[] = [];
  for (const color of cells) {
    const last = out.at(-1);
    if (last && last.color === color) last.length++;
    else out.push({ color, length: 1 });
  }
  return out;
}
