/**
 * Perokresby Kodexu: vlevo jak pojem vypadal u Lumenitů (krystaly, runy, nádoba), šipka a vpravo dnešní
 * zápis červeným inkoustem. Tady jsou jen data, kreslí je KodexSketch.svelte.
 *
 * Kresba nesmí říkat nic, co neříká text hesla, a používá jen to, co hráč v té komnatě už zná. Proto jsou
 * v ní jen číslice, znaménka a logické znaky (není co překládat) a výstupy run počítá core/logic.ts, ne ruka.
 *
 * Nová kresba: přidat do SKETCHES klíč (id hesla z content/kodex.ts) a seznam dílů. Plocha je pro všechny
 * stejná (WIDTH × HEIGHT) a na telefonu 360 px se zobrazí 1 : 1, takže platí i nejmenší velikosti písma níž.
 * Id, plochu a dovolené znaky hlídá src/tests/kodexSketches.test.ts.
 */
import { applyRune, type Rune } from '../../core/logic';

export const WIDTH = 300;
export const HEIGHT = 76;

/**
 * Velikosti znaků ze škály v app.css (--fs-2xl, --fs-lg, --fs-md, --fs-sm), ale v jednotkách kresby: v rem
 * by při větším písmu prohlížeče čísla vyrostla a čáry kolem nich ne.
 */
export const SIZE = { sign: 28, big: 20, row: 16, small: 14 } as const;
/** Index (0101₂, 2³): menší než řádek, ale nikdy tak, aby na telefonu klesl pod 13 px. */
export const indexSize = (size: number): number => Math.max(13.5, size * 0.7);

/** Šířka jednoho znaku písma --font-mono v násobku velikosti (podle ní se kreslí rámeček řádku). */
export const CHAR = 0.64;

/** Krystal jako v Gem.svelte (viewBox 20 × 32), jen se středem v nule. */
export const GEM = {
  body: 'M0 -14.5L8.5 -7V7L0 14.5L-8.5 7V-7Z',
  facets: 'M0 -14.5V-8M8.5 -7L4 -5M8.5 7L4 5M0 14.5V8M-8.5 7L-4 5M-8.5 -7L-4 -5',
  /** Paprsky svítícího krystalu do čtyř rohů; další dva jdou tam, kam z krystalu nevede čára. */
  rays: 'M10 -12L13 -15.5M10 12L13 15.5M-10 12L-13 15.5M-10 -12L-13 -15.5',
  upright: 'M0 -18.5V-23M0 18.5V23',
  sideways: 'M12.5 0H17M-12.5 0H-17',
} as const;

/** Polovina strany kamene s runou. */
export const STONE = 13;

export type Part =
  /** Krystal: size je násobek krystalu z Gem.svelte, rays směr zbylých dvou paprsků. */
  | { kind: 'gem'; x: number; y: number; on: boolean; size: number; rays: 'upright' | 'sideways' }
  /** Kámen s runou. */
  | { kind: 'rune'; x: number; y: number; rune: Rune }
  /** Čára inkoustem: vodič, hrana nádoby, štítek váhy. Čárkovaná jen spojuje, co k sobě patří. */
  | { kind: 'line'; d: string; dashed?: boolean }
  /** Totéž červeně (dnešní značka). */
  | { kind: 'red'; d: string }
  /** Spojka: tady se vodič dělí. */
  | { kind: 'dot'; x: number; y: number; red?: boolean }
  /** Číslice Lumenitů inkoustem (váhy krystalů, přidané světlo). */
  | { kind: 'note'; x: number; y: number; text: string }
  /** Dnešní zápis červeně, začíná na x; framed = řádek, který kreslí obrázek vlevo. */
  | { kind: 'modern'; x: number; y: number; text: string; size: number; framed?: boolean };

const bit = (value: number, i: number): boolean => ((value >> i) & 1) === 1;
/** Číslo dvojkově s indexem (5 → 0101₂). */
const bin = (value: number, width = 4): string => `${value.toString(2).padStart(width, '0')}₂`;

const gem = (x: number, y: number, on: boolean | number, size = 0.8, rays: 'upright' | 'sideways' = 'upright'): Part => ({ kind: 'gem', x, y, on: !!on, size, rays });
const rune = (x: number, y: number, r: Rune): Part => ({ kind: 'rune', x, y, rune: r });
const line = (d: string, dashed = false): Part => ({ kind: 'line', d, dashed });
/** Hrot šipky doprava v bodě x, y. */
const head = (x: number, y: number): string => `M${x - 6} ${y - 5}L${x} ${y}L${x - 6} ${y + 5}`;
/** Šipka „dnes se to píše“ mezi oběma polovinami. */
const becomes = (x: number, y = HEIGHT / 2, length = 22): Part => line(`M${x} ${y}H${x + length}${head(x + length, y)}`);
/** Předěl mezi dvěma kresbami v jednom pásu. */
const divider: Part = line(`M${WIDTH / 2} 10V${HEIGHT - 10}`, true);

/** Řada krystalů čísla value, nejvyšší bit vlevo. */
const row = (value: number, xs: number[], y: number, size: number, rays: 'upright' | 'sideways' = 'upright'): Part[] =>
  xs.map((x, k) => gem(x, y, bit(value, xs.length - 1 - k), size, rays));

/** Jeden řádek dnešního zápisu, svisle na střed y. */
const write = (x: number, y: number, text: string, size: number = SIZE.row, framed = false): Part => ({ kind: 'modern', x, y, text, size, framed });
/** Řádky dnešního zápisu pod sebou, svisle na střed pásu; framed je pořadí orámovaného. */
const modern = (x: number, lines: string[], { size = SIZE.row as number, pitch = 24, framed = -1 } = {}): Part[] =>
  lines.map((text, k) => write(x, HEIGHT / 2 + (k - (lines.length - 1) / 2) * pitch, text, size, k === framed));

/**
 * Runa se dvěma vstupy: deska s jednou kombinací světel a vedle celý zákon. Orámovaný je řádek, který
 * deska právě ukazuje, u každé runy ten z jejího citátu (Pouto a Výluka obě světla, Rozcestí jedno).
 */
function gate(r: Rune, sign: string, a: number, b: number): Part[] {
  const law = [0, 1, 2, 3].map((k) => [k >> 1, k & 1]);
  return [
    line('M31 17C46 17 48 32 63 32M31 59C46 59 48 44 63 44M89 38H107'),
    gem(20, 17, a, 0.72),
    gem(20, 59, b, 0.72),
    rune(76, 38, r),
    gem(120, 38, applyRune(r, a, b), 1),
    becomes(148),
    ...modern(192, law.map(([p, q]) => `${p} ${sign} ${q} = ${applyRune(r, p, q)}`), { pitch: 18, framed: a * 2 + b }),
  ];
}

/** Zákon zdvojení: strom, ve kterém každý další krystal přidá ke každé kombinaci stín a světlo. */
function doubling(): Part[] {
  const ys = [13, 38, 63];
  const at = (level: number, k: number): number => 4 + (192 / 2 ** (level + 1)) * (k + 0.5);
  const out: Part[] = [];
  for (const [level, y] of ys.entries()) {
    const count = 2 ** (level + 1);
    for (let k = 0; k < count; k++) {
      if (level) out.push(line(`M${at(level - 1, k >> 1)} ${ys[level - 1] + 8}L${at(level, k)} ${y - 8}`));
      out.push(gem(at(level, k), y, k & 1, 0.55, 'sideways'));
    }
    out.push(becomes(204, y, 20), write(236, y, `2${'¹²³'[level]} = ${count}`));
  }
  return out;
}

/**
 * Výhybka: vlevo vstupy a (nahoře) a b, dole volič v. Obě cesty vedou k lampě, ale jen ta, kterou volič
 * otevřel, k ní dojde; zavřená končí před ní. Čárkovaná čára: volič výhybkou hýbe, světlo z něj neteče.
 */
function points(x: number, a: number, b: number, v: number): Part[] {
  const [open, shut] = v ? [45, 13] : [13, 45];
  const near = v ? 19 : 39;
  return [
    line(`M${x + 8} ${open}H${x + 15}L${x + 33} 29H${x + 41}`),
    line(`M${x + 8} ${shut}H${x + 15}L${x + 22} ${near}`),
    gem(x, 13, a, 0.55),
    gem(x, 45, b, 0.55),
    gem(x + 48, 29, v ? b : a, 0.55),
    gem(x + 33, 64, v, 0.55, 'sideways'),
    line(`M${x + 33} 53V34`, true),
    { kind: 'dot', x: x + 33, y: 29 },
  ];
}
/** Výstup výhybky vzorcem z Kodexu, s dosazenými bity. */
const muxLine = (a: number, b: number, v: number): string =>
  `(${a}∧¬${v})∨(${b}∧${v})=${applyRune('or', applyRune('and', a, applyRune('not', v)), applyRune('and', b, v))}`;

/** Kresby podle id hesla Kodexu. */
export const SKETCHES: Record<string, Part[]> = {
  // Bit: svítí, nebo mlčí = vypínač proud pustí, nebo ne. Číslice 1 a 0 přeloží až další heslo.
  jiskra: [
    gem(30, 38, 1, 1.15),
    becomes(60),
    { kind: 'red', d: 'M94 38H138' },
    { kind: 'dot', x: 104, y: 38, red: true },
    { kind: 'dot', x: 128, y: 38, red: true },
    divider,
    gem(180, 38, 0, 1.15),
    becomes(210),
    { kind: 'red', d: 'M244 38H254M254 38L275 25M278 38H288' },
    { kind: 'dot', x: 254, y: 38, red: true },
    { kind: 'dot', x: 278, y: 38, red: true },
  ],
  'svit-stin': [
    gem(36, 38, 1, 1.15),
    becomes(68),
    write(108, 38, '1', SIZE.sign),
    divider,
    gem(186, 38, 0, 1.15),
    becomes(218),
    write(258, 38, '0', SIZE.sign),
  ],
  podoby: doubling(),
  // Těžší krystal je větší jako v komnatě; 5 = 4 + 1 je tentýž příklad jako vzorec hesla.
  vaha: [
    ...[8, 4, 2, 1].flatMap((weight, k): Part[] => {
      const x = [18, 52, 84, 113][k];
      const size = [1.15, 1, 0.87, 0.76][k];
      return [
        gem(x, 47 - 14.5 * size, 5 & weight, size, 'sideways'),
        line(`M${x - 10} 54H${x + 10}V73H${x - 10}Z`),
        { kind: 'note', x, y: 63.5, text: String(weight) },
      ];
    }),
    becomes(138),
    write(178, 25, bin(5), SIZE.big),
    write(178, 52, '= 4 + 1 = 5'),
  ],
  // Nahoře před přičtením, dole po něm. Každé předání jde o krystal vlevo a zastaví se u zhasnutého.
  preliti: [
    ...row(7, [18, 48, 78, 108], 25, 0.66, 'sideways'),
    { kind: 'note', x: 143, y: 25, text: '+1' },
    ...[108, 78, 48].map((x) => line(`M${x - 3} 12C${x - 8} 3 ${x - 22} 3 ${x - 27} 11M${x - 28} 5L${x - 27} 11L${x - 21} 9`)),
    line('M132 25H123M128 20.5L123 25L128 29.5'),
    ...[18, 48, 78, 108].map((x) => line(`M${x} 38V47`, true)),
    ...row(8, [18, 48, 78, 108], 60, 0.66, 'sideways'),
    becomes(158),
    ...modern(192, [`${bin(7)} + 1`, `= ${bin(8)}`, '7 + 1 = 8']),
  ],
  // 1100₂ + 0110₂: do čtyř krystalů se vejde zbytek 2, světlo s váhou 16 vyteče vlevo přes okraj.
  nadoba: [
    line('M38 24H43V60Q43 70 53 70H132Q142 70 142 60V24H147'),
    ...row(18 & 15, [58, 81, 104, 127], 47, 0.74, 'sideways'),
    line('M58 27C54 6 20 6 16 33M10.5 28L16 34L21 27.5'),
    gem(16, 54, 1, 0.74, 'sideways'),
    becomes(152),
    ...modern(184, ['12 + 6 = 18', '= (1)0010₂', '18 − 16 = 2']),
  ],
  // Posun vlevo: každý bit o místo doleva, krystal bez šipky (vpravo dole) je připsaná nula.
  priliv: [
    ...row(5, [18, 48, 78, 108], 18, 0.76),
    ...row(10, [18, 48, 78, 108], 58, 0.76),
    ...[108, 78, 48].map((x) => line(`M${x - 6} 32L${x - 23} 43M${x - 16} 43.5L${x - 23} 43L${x - 20} 36.5`)),
    becomes(146),
    ...modern(186, [`${bin(5)} << 1`, `= ${bin(10)}`, '5 · 2 = 10']),
  ],
  obracec: [1, 0].flatMap((a, k): Part[] => {
    const y = [19, 57][k];
    return [
      line(`M35 ${y}H57M83 ${y}H105`),
      gem(24, y, a),
      rune(70, y, 'not'),
      gem(116, y, applyRune('not', a)),
      becomes(146, y),
      write(196, y, `¬${a} = ${applyRune('not', a)}`, SIZE.big),
    ];
  }),
  pouto: gate('and', '∧', 1, 1),
  rozcesti: gate('or', '∨', 1, 0),
  vyluka: gate('xor', '⊻', 1, 1),
  // Deska z komnaty: nahoře Pouto (přenos, lampa 2), dole Výluka (nižší řád, lampa 1).
  polovicni: [
    line('M30 17C41 17 47 11 61 11M30 17C47 17 44 53 61 53M30 59C47 59 44 23 61 23M30 59C41 59 47 65 61 65M87 17H101M87 59H101'),
    gem(20, 17, 1, 0.72),
    gem(20, 59, 1, 0.72),
    rune(74, 17, 'and'),
    rune(74, 59, 'xor'),
    gem(111, 17, applyRune('and', 1, 1), 0.72),
    gem(111, 59, applyRune('xor', 1, 1), 0.72),
    { kind: 'note', x: 132, y: 17, text: '2' },
    { kind: 'note', x: 132, y: 59, text: '1' },
    becomes(145),
    ...modern(178, [[0, 0], [0, 1], [1, 1]].map(([a, b]) => `${a} + ${b} = ${applyRune('and', a, b)}${applyRune('xor', a, b)}₂`), { framed: 2 }),
  ],
  // Stejné vstupy, jiný volič: ve stínu jde k lampě horní krystal, ve světle dolní.
  vyhybka: [...points(9, 1, 0, 0), line('M71 10V66', true), ...points(82, 1, 0, 1), becomes(144, 38, 14), ...modern(165, [muxLine(1, 0, 0), muxLine(1, 0, 1)], { size: SIZE.small })],
};
