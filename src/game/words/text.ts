/**
 * Práce s texty hry: nečitelná slova v řeči Echa, české skloňování a předložky u čísel (plural,
 * inNum, withNum), názvy krystalů, sloupců a glyfů pro čtečku obrazovky a česká sazba (typoCz,
 * richParts). Čisté funkce; používají je ostatní moduly ve words/, překladače událostí
 * (ui/screens/level/*Events.ts) a komponenty EchoText.svelte a Rich.svelte.
 */
import { lang, tr } from '../../i18n';

/**
 * Nečitelné slovo v řeči Echa: {{slovo}}, nebo {{slovo|záznam}}. Slovo se záznamem Kodexu se dá
 * přečíst, až ho Kodex přeloží: Echova řeč se tak s každým zákonem trochu spraví. Víc záznamů odděluje
 * čárka ({{Echo|sifra,kniha}}), stačí kterýkoli z nich.
 */
const GARBLED = /\{\{([^|}]+)(?:\|([^}]+))?\}\}/g;

/** Délka repliky bez značek {{…}} (pro postupné vypisování). */
export function plainLength(text: string): number {
  return text.replace(GARBLED, '$1').length;
}

/** Přeložil slovo některý z jeho záznamů? */
export const isDeciphered = (key: string | undefined, known: (id: string) => boolean): boolean => !!key && key.split(',').some(known);

/** Text pro čtečku obrazovky. known: přeložené záznamy Kodexu (jejich slova se přečtou). */
export function plainText(text: string, known: (key: string) => boolean = () => false): string {
  return text.replace(GARBLED, (_, word: string, key?: string) => (isDeciphered(key, known) ? word : tr('(nečitelné)')));
}

/**
 * Část repliky: čitelný text, nebo nečitelné slovo (glyph). start: pozice v textu bez značek
 * (pro postupné vypisování), key: záznam Kodexu, který slovo přeloží (víc jich odděluje čárka).
 */
export type Segment = { kind: 'text' | 'glyph'; value: string; start: number; key?: string };

/** Rozdělí repliku na čitelné části a nečitelná slova. */
export function segments(text: string): Segment[] {
  const out: Segment[] = [];
  const re = new RegExp(GARBLED);
  let pos = 0;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) {
      const value = text.slice(last, m.index);
      out.push({ kind: 'text', value, start: pos });
      pos += value.length;
    }
    out.push({ kind: 'glyph', value: m[1], start: pos, ...(m[2] ? { key: m[2] } : {}) });
    pos += m[1].length;
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', value: text.slice(last), start: pos });
  return out;
}

/** Tvar slova podle počtu: 1 tah, 2 tahy, 5 tahů. Anglicky jen jeden a víc (překlad prvního a třetího tvaru). */
export function plural(n: number, one: string, few: string, many: string): string {
  if (lang !== 'cs') return tr(n === 1 ? one : many);
  if (n === 1) return one;
  if (n >= 2 && n <= 4) return few;
  return many;
}

/**
 * Předložka v, nebo ve před číslem (i řadovým): ve 2, ve 3. kroku, ve 14, v 5, v 1.
 * Řídí se tím, jak číslo zní: ve dvou, třech, čtyřech, dvaceti… ale v jednom, pěti, sedmi.
 * Anglický překlad šablony místo s předložkou vynechá.
 */
export function inNum(n: number): 'v' | 've' {
  if (n >= 100 && n < 200) return 've';
  const head = n >= 200 ? Math.floor(n / 100) : n;
  return [2, 3, 4, 12, 13, 14].includes(head) || (head >= 20 && head < 50) ? 've' : 'v';
}

/**
 * Předložka s, nebo se před číslem v 7. pádě: se 3 vstupy (se třemi), s 5 vstupy (s pěti),
 * se 6 (se šesti), s 8 (s osmi). Řídí se tím, jak číslo zní.
 */
export function withNum(n: number): 's' | 'se' {
  if (n >= 100 && n < 200) return 'se';
  const head = n >= 200 ? Math.floor(n / 100) : n;
  if (head >= 20) return [2, 3, 4, 6, 7].includes(Math.floor(head / 10)) ? 'se' : 's';
  return [2, 3, 4, 6, 7, 12, 13, 14, 16, 17].includes(head) ? 'se' : 's';
}

/** Řadové číslovky zprava pro čtečku (krystaly a sloupce desek). */
const ORDINAL = [tr('první'), tr('druhý'), tr('třetí'), tr('čtvrtý'), tr('pátý'), tr('šestý'), tr('sedmý'), tr('osmý'), tr('devátý'), tr('desátý'), tr('jedenáctý'), tr('dvanáctý')];

/** První písmeno velké (popis krystalu na začátku věty). */
export const upFirst = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * Krystal pro čtečku obrazovky, na všech deskách stejně (docs/PLAN.md kap. 2.3, H-II-15 v docs/PLAN-OPRAV.md): s váhou, když ji
 * hra u krystalu už ukázala („krystal s váhou 4“), jinak pořadím zprava („třetí krystal zprava“).
 * i: pořadí zprava od nuly (index bitu), weight: váha vidět pod krystalem, nebo null.
 * bits: počet krystalů v řadě; jediný krystal je jen „krystal“.
 */
export function crystalName(i: number, weight: number | null, bits = 0): string {
  if (weight !== null) return tr`krystal s váhou ${weight}`;
  if (bits === 1) return tr('krystal');
  return tr`${ORDINAL[i] ?? `${i + 1}.`} krystal zprava`;
}

/** Sloupec desky zprava pro čtečku (Kaskáda): „nad třetím sloupcem zprava“, „ve třetím sloupci zprava“. */
export function columnName(i: number, prep: 'nad' | 'v'): string {
  const ord = ORDINAL[i];
  // Česky se řadová číslovka skloňuje, jiný jazyk dosadí jen ji.
  if (lang !== 'cs') return prep === 'nad' ? tr`nad ${ord ?? i + 1} sloupcem zprava` : tr`v ${ord ?? i + 1} sloupci zprava`;
  if (!ord) return prep === 'nad' ? `nad ${i + 1}. sloupcem zprava` : `${inNum(i + 1)} ${i + 1}. sloupci zprava`;
  const soft = ord.endsWith('í');
  const stem = ord.slice(0, -1);
  return prep === 'nad' ? `nad ${stem}${soft ? 'ím' : 'ým'} sloupcem zprava` : `${inNum(i + 1)} ${stem}${soft ? 'ím' : 'ém'} sloupci zprava`;
}

/** Strany čtveřicového glyfu (Glyph.svelte): horní 8, pravá 4, dolní 2, levá 1. */
const GLYPH_SIDES: [number, string][] = [
  [8, tr('horní')],
  [4, tr('pravá')],
  [2, tr('dolní')],
  [1, tr('levá')],
];

/** Svítící strany jednoho glyfu v pořadí horní, pravá, dolní, levá: „svítí horní a dolní strana“. */
function glyphSides(glyph: number): string {
  const on = GLYPH_SIDES.filter(([w]) => (glyph & w) !== 0).map(([, side]) => side);
  if (on.length === 0) return tr('nesvítí žádná strana');
  if (on.length === 4) return tr('svítí všechny čtyři strany');
  if (on.length === 1) return tr`svítí ${on[0]} strana`;
  return tr`svítí ${on.slice(0, -1).join(', ')} a ${on[on.length - 1]} strana`;
}

/**
 * Glyfy pro čtečku (kotouč, kolo, hlášení): vidící hráč vidí strany, ne jen znak (D-I-23).
 * Jeden glyf: „svítí horní a dolní strana“; dvojznak: „vlevo svítí …, vpravo nesvítí žádná strana“.
 */
export function glyphWords(glyphs: number[]): string {
  if (glyphs.length === 1) return glyphSides(glyphs[0]);
  if (glyphs.length === 2) return tr`vlevo ${glyphSides(glyphs[0])}, vpravo ${glyphSides(glyphs[1])}`;
  return glyphs.map((g, k) => tr`${k + 1}. glyf zleva: ${glyphSides(g)}`).join(', ');
}

const NB = '\u00A0';
const ONE_LETTER = /(^|[\s(„‚[])([vszkouaiVSZKOUAI]) (?=\S)/g;
const NUMBER_WORD = /(\d\.?) (?=\p{L})/gu;
const OPERATOR = /(\S) (?=[+−×÷=<>≤≥⇒⇔∧∨⊻/→←↔] \S)/g;

/**
 * Sazba: jednopísmenná předložka nebo spojka (v, s, z, k, o, u, a, i) nezůstane na konci
 * řádku, číslo se neodtrhne od slova za ním (8 krystalů, 1. krok) a znaménko ve výrazu zůstane
 * u levého operandu (1 + 1 = 10 se smí zlomit jen za znaménkem, jako v matematické sazbě).
 * Mezery se jen vymění za nezlomitelné, délka textu zůstane stejná. Pravidlo o jednopísmenných
 * slovech je české, čísla a znaménka se hlídají v každém jazyce.
 */
export function typoCz(text: string): string {
  if (!text.includes(' ')) return text;
  let out = text.replace(NUMBER_WORD, `$1${NB}`).replace(OPERATOR, `$1${NB}`);
  if (lang !== 'cs') return out;
  // Dvakrát: dvě jednopísmenná slova za sebou („a v Kaskádě“) sdílí mezeru, kterou první náhrada spotřebuje.
  out = out.replace(ONE_LETTER, `$1$2${NB}`).replace(ONE_LETTER, `$1$2${NB}`);
  return out;
}

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const SUP: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  'ⁿ': 'n',
  'ⁱ': 'i',
  'ᵏ': 'k',
};

/** Část vysázeného textu: obyčejný text, dolní či horní index (už převedený na obyčejné znaky), nebo šipka. */
export type RichPart = { kind: 'text' | 'sub' | 'sup'; value: string } | { kind: 'arrow'; dir: 'left' | 'right' };

/**
 * Rozloží text na části pro sazbu. Fonty hry nemají indexy (₂, ⁿ, ⁸…) ani šipky, takže by je
 * prohlížeč vzal z náhradního písma. Indexy se proto sázejí jako <sub>/<sup> stejným písmem
 * a šipky jako obrázek.
 */
export function richParts(text: string): RichPart[] {
  const out: RichPart[] = [];
  let mode: 'text' | 'sub' | 'sup' = 'text';
  let buf = '';
  const flush = () => {
    if (buf) out.push({ kind: mode, value: buf });
    buf = '';
  };
  for (const ch of text) {
    if (ch === '→' || ch === '←') {
      // Šipka zůstane u levého operandu (0 → 1 se smí zlomit jen za šipkou), jako znaménka v typoCz.
      if (mode === 'text' && buf.endsWith(' ')) buf = buf.slice(0, -1) + NB;
      flush();
      out.push({ kind: 'arrow', dir: ch === '→' ? 'right' : 'left' });
      continue;
    }
    const sub = SUB.indexOf(ch);
    const kind = sub >= 0 ? 'sub' : ch in SUP ? 'sup' : 'text';
    if (kind !== mode) {
      flush();
      mode = kind;
    }
    buf += kind === 'sub' ? String(sub) : kind === 'sup' ? SUP[ch] : ch;
  }
  flush();
  return out;
}
