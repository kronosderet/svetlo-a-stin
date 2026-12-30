/**
 * Losované úlohy patra V, Archiv Hlasů: komnaty na procvičování dostanou při každém vstupu nové
 * úlohy. Generátor drží podmínky, o kterých mluví texty komnaty (docs/ARCHITEKTURA.md, kap. 7).
 * Používá ho act5.ts, řešitelnost hlídá content/levels.test.ts a testy patra src/tests/floor5*.test.ts.
 */
import { CASE_BIT, codeOf } from '../core/ascii';
import { huffmanCost, plantBest, plantCost } from '../core/puzzles/mosaic';
import type { InscriptionConfig, InscriptionTask } from '../core/puzzles/inscription';
import { CHANNELS, LIGHT_LEVELS, channelOf, hexColor, measure, rgb, withChannel, type SceneId, type Wave } from '../core/media';
import { CELLS, isGuard, withGuards, type FindTask, type GuardTask, type HealerConfig, type HealerLayout, type HealerTask, type SortTask } from '../core/puzzles/healer';
import type { ChoiceTask, DrawTask, LevelsTask, MixTask, MosaicConfig, RunsTask, ShelfTask, AddressShelf, WalkTask, DecodeTask, EstimateTask, PlantTask } from '../core/puzzles/mosaic';
import { bytesOf } from '../core/utf8';
import { toHex } from '../core/bits';
import { int, pick, sequence, shuffled, until, type Rng } from '../core/random';
import { colorWords, runWords, strengthName } from '../game/words/mosaicWords';
import { plural } from '../game/words/text';
import { mixedInscription } from './generators1';
import { make } from './makeQuiz';
import type { QuizQuestion } from './types';
import { lang, tr } from '../i18n';

/** Má oktáva glyf s písmenem (A až F) vlevo, nebo vpravo? */
const hasLetter = (value: number): boolean => value >> 4 >= 10 || (value & 15) >= 10;

/**
 * V-1, Šestnáct znaků, druhá část: oktáva dvěma glyfy, čtení a zápis střídavě. Dvě oktávy mají
 * glyf s písmenem, ať se písmena A až F z první části zopakují, a jedna má obě čtveřice bez
 * písmen, ať je vidět, že glyfy jsou i obyčejné číslice.
 */
export function genV1Octave(rng: Rng): InscriptionConfig {
  return until(
    () => mixedInscription(rng, 8, ['read', 'write', 'read'], 17, 254, 16),
    (cfg) => cfg.tasks.filter((t) => hasLetter(t.value)).length === 2,
  );
}

/** Zadání Knihy znaků (V-2) ze slov: jedna úloha na znak. */
const bookConfig = (words: string[], task: (code: number) => InscriptionTask): InscriptionConfig => ({
  bits: 8,
  radix: 16,
  book: { words },
  tasks: words.flatMap((w) => [...w].map((c) => task(codeOf(c)))),
});

/** V-2: slova, která chrám rozsvítí a hráč je přečte. */
export const bookRead = (...words: string[]): InscriptionConfig => bookConfig(words, (value) => ({ dir: 'read', value }));
/** V-7: slovo, jehož začátek už svítí přečtený a hráč čte jen posledních count znaků (HD-04). */
export function bookTail(word: string, count: number): InscriptionConfig {
  const cfg = bookRead(word);
  const given = Math.max(0, cfg.tasks.length - count);
  return { ...cfg, tasks: cfg.tasks.slice(given), book: { words: [word], given } };
}
/** V-2: slova, která hráč zapíše krystaly od tmy. */
export const bookWrite = (...words: string[]): InscriptionConfig => bookConfig(words, (value) => ({ dir: 'write', value }));
/** V-2: slova, která vzniknou změnou velikosti písmen: svítí opačné písmeno a stačí jediný krystal. */
export const bookFlip = (...words: string[]): InscriptionConfig => bookConfig(words, (value) => ({ dir: 'write', value, from: value ^ (1 << CASE_BIT) }));

/** Slova v úlohách má každý jazyk vlastní: ve slovníku je celý seznam jako jeden text. */
const words = (list: string): string[] => list.split(' ');
/** Seznam dvojic a trojic slov: skupiny oddělené svislítkem. */
const groups = (list: string): string[][] => list.split('|').map(words);

/** Písmena na značky polic: ne A až F, ať si značku nikdo nesplete se dvěma glyfy. */
export const SIGN_LETTERS: readonly string[] = [...'GHKLMNPRSTVZ'];

/** V-2, Kniha znaků, druhá část: značka police, písmeno a číslice, ať je vidět, že i číslice je znak. */
export function genV2Write(rng: Rng): InscriptionConfig {
  return bookWrite(pick(rng, SIGN_LETTERS) + String(int(rng, 1, 9)));
}

// --- V-3 Barvy světla ---

const [NONE, , HALF, , FULL] = LIGHT_LEVELS;

/** Tip: která barva patří ke kódu. Špatné karty řeknou, u které oktávy se s kódem rozcházejí. */
export function tipTask(value: number, others: readonly [number, number], at: 0 | 1 | 2): ChoiceTask {
  const colors = [...others];
  colors.splice(at, 0, value);
  return {
    mode: 'choice',
    say: 'Kód má tři oktávy: červenou, zelenou a modrou. Která barva to bude?',
    show: { kind: 'code', text: hexColor(value) },
    options: colors.map((c, i) => {
      const k = [0, 1, 2].find((j) => channelOf(c, j) !== channelOf(value, j)) ?? 0;
      const code = channelOf(value, k).toString(16).toUpperCase().padStart(2, '0');
      return {
        label: colorWords(c),
        view: { kind: 'color', value: c },
        why: i === at ? '' : tr`${k + 1}. oktáva patří ${CHANNELS[k].genitive}: ${code} znamená ${strengthName(channelOf(value, k))}, ne ${strengthName(channelOf(c, k))}.`,
      };
    }),
    correct: at,
    because: tr`Čti kód po oktávách: ${CHANNELS.map((c, k) => tr`${c.name} ${hexColor(value).slice(1 + 2 * k, 3 + 2 * k)} je ${strengthName(channelOf(value, k))}`).join(', ')}.`,
  };
}

/** Namíchat barvu okem podle dlaždice; blind = jen podle slov a barva se ukáže až po potvrzení. */
export const mixTask = (value: number, blind = false): MixTask => ({
  mode: 'mix',
  say: blind ? tr`Teď poslepu, jen podle slov: ${colorWords(value)}. Barvu uvidíš, až ji potvrdíš.` : 'Namíchej stejnou barvu, jakou má dlaždice.',
  value,
  ...(blind ? { blind } : {}),
});

const color = (rng: Rng, levels: readonly number[]): number => rgb(pick(rng, levels), pick(rng, levels), pick(rng, levels));
const color3 = ([r, g, b]: readonly number[]): number => rgb(r, g, b);
/** Kolik různých sil barva má: jednobarevná šedá nic neučí. */
const varied = (c: number): number => new Set([0, 1, 2].map((k) => channelOf(c, k))).size;

/** V-3, první část: tip. Špatné karty mají prohozené kanály, nebo jeden kanál jiný. */
export function genV3Tip(rng: Rng): MosaicConfig {
  const levels = [NONE, HALF, FULL];
  const value = until(() => color(rng, levels), (c) => varied(c) >= 2);
  const turned = rgb(channelOf(value, 2), channelOf(value, 0), channelOf(value, 1));
  const k = int(rng, 0, 2);
  const changed = withChannel(value, k, pick(rng, levels.filter((l) => l !== channelOf(value, k))));
  const other = changed === turned ? withChannel(value, (k + 1) % 3, channelOf(value, (k + 1) % 3) === NONE ? FULL : NONE) : changed;
  return { tasks: [tipTask(value, [turned, other], int(rng, 0, 2) as 0 | 1 | 2)] };
}

/**
 * V-3, druhá část: okem žlutá (červená a zelená) a jedna losovaná barva, pak poslepu podle slov. Okem jen
 * ze sil nic, půl a naplno, každé světlo jiné: takové barvy se na dlaždici zřetelně liší. Poslepu ze všech pěti.
 */
export function genV3Mix(rng: Rng): MosaicConfig {
  const byEye = color3(shuffled(rng, [NONE, HALF, FULL]));
  const blind = until(() => color(rng, LIGHT_LEVELS), (c) => varied(c) === 3 && c !== byEye);
  return { tasks: [mixTask(rgb(FULL, FULL, NONE)), mixTask(byEye), mixTask(blind, true)] };
}

// --- V-4 Obrazy ze světla ---

/**
 * Písmena v mřížce 8 × 8: osm řádků po dvou glyfech. Jen taková, která nejsou souměrná podle vodorovné osy:
 * u O nebo E by stačilo dokreslit horní polovinu zrcadlově a glyfy nečíst (HD-31).
 */
export const LETTERS: Readonly<Record<string, readonly number[]>> = {
  A: [0x18, 0x24, 0x42, 0x42, 0x7e, 0x42, 0x42, 0x00],
  G: [0x3c, 0x42, 0x40, 0x40, 0x4e, 0x42, 0x3c, 0x00],
  L: [0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x7e, 0x00],
  N: [0x42, 0x62, 0x52, 0x4a, 0x46, 0x42, 0x42, 0x00],
  P: [0x7c, 0x42, 0x42, 0x7c, 0x40, 0x40, 0x40, 0x00],
  R: [0x7c, 0x42, 0x42, 0x7c, 0x48, 0x44, 0x42, 0x00],
  S: [0x3c, 0x42, 0x40, 0x3c, 0x02, 0x42, 0x3c, 0x00],
  U: [0x42, 0x42, 0x42, 0x42, 0x42, 0x42, 0x3c, 0x00],
  V: [0x42, 0x42, 0x42, 0x42, 0x24, 0x24, 0x18, 0x00],
  Z: [0x7e, 0x04, 0x08, 0x10, 0x20, 0x40, 0x7e, 0x00],
};

/** Řádky glyfů na body. */
const bitsOfRows = (rows: readonly number[]): number[] => rows.flatMap((r) => Array.from({ length: 8 }, (_, k) => (r >> (7 - k)) & 1));

/** Nakreslit písmeno; horní polovina už stojí, hráč dokreslí dolní. */
export const drawLetter = (letter: string): DrawTask => ({
  mode: 'draw',
  say: 'Dokresli obraz podle glyfů: každý řádek má dvě čtveřice, světlo je rozsvícený bod.',
  width: 8,
  target: bitsOfRows(LETTERS[letter]),
  colors: 2,
  from: 'glyphs',
  given: 4,
});

/** Odhad velikosti: kolik oktáv zabere mřížka. */
const sizeTip = (say: string, right: number, wrong: readonly (readonly [number, string])[], because: string, at: number, hints: readonly [string, string]): ChoiceTask => {
  const options = wrong.map(([n, why]) => ({ label: octaveCount(n), why }));
  options.splice(at, 0, { label: octaveCount(right), why: '' });
  return { mode: 'choice', say, options, correct: at, because, hints };
};
const octaveCount = (n: number): string => `${n} ${plural(n, 'oktáva', 'oktávy', 'oktáv')}`;

/** První mřížka: 64 krystalů je 8 oktáv. */
export const firstSize = (at = 1): ChoiceTask =>
  sizeTip(
    'Hotovo: 8 × 8 bodů a na každý bod jeden krystal. Kolik oktáv obraz zabere?',
    8,
    [
      [64, 'Šedesát čtyři je krystalů. Oktáva jich má osm.'],
      [16, 'Šestnáct je glyfů. Dva glyfy jsou jedna oktáva.'],
      [1, 'Jedna oktáva je jen jeden řádek. Řádků je osm.'],
    ],
    '8 · 8 = 64 krystalů a oktáva jich má osm, takže 64 : 8 = 8 oktáv.',
    at,
    ['Spočítej body celé mřížky. Na každý je jeden krystal (bit).', 'Oktáva (bajt) je osm krystalů. Kolikrát se osm vejde do počtu všech bodů?'],
  );

/** Dvakrát jemnější mřížka zabere čtyřikrát víc. */
export const finerSize = (at = 2): ChoiceTask =>
  sizeTip(
    'Mřížka 8 × 8 bodů zabrala 8 oktáv. Kolik zabere dvakrát jemnější, 16 × 16 bodů?',
    32,
    [
      [16, 'Dvakrát víc bodů je v řádku, ale dvakrát víc je i řádků.'],
      [24, 'Nic se nepřičítá. Každý čtvereček se rozdělí na čtyři menší.'],
      [64, 'To by byl každý čtvereček rozdělený na osm. Rozdělí se na dva krát dva.'],
    ],
    'Z každého bodu budou čtyři: 16 · 16 = 256 krystalů, tedy 32 oktáv, čtyřikrát víc.',
    at,
    ['Počítej krystaly (bity): kolik je bodů a kolik krystalů má jeden bod.', 'Dvakrát jemnější je mřížka na šířku i na výšku. Na kolik menších se rozdělí každý bod?'],
  );

const SHARP_16: readonly SceneId[] = ['runa', 'klic', 'hvezda'];
const SHARP_32: readonly SceneId[] = ['brana', 'mapa', 'spirala'];
const SOFT: readonly SceneId[] = ['usvit', 'hladina'];

/** Police s obrazem: 8, 16 nebo 32 bodů na stranu a 1, 2 nebo 4 krystaly na bod. */
export const pictureShelf = (scene: SceneId, capacity: number, hidden = false): ShelfTask => ({
  mode: 'shelf',
  say: hidden
    ? tr`Police unese ${capacity} oktáv (bajtů). Velikost spočítej předem, police ji ukáže až po uložení.`
    : tr`Police unese ${capacity} oktáv (bajtů). Zvol mřížku a počet krystalů na bod tak, aby byl obraz co nejvěrnější a vešel se.`,
  record: { kind: 'picture', scene },
  capacity,
  sizes: [8, 16, 32],
  depths: [1, 2, 4],
  ...(hidden ? { hidden } : {}),
});

export const genV4Draw = (rng: Rng): MosaicConfig => ({ tasks: [drawLetter(pick(rng, Object.keys(LETTERS))), firstSize(int(rng, 0, 3))] });
export const genV4Finer = (rng: Rng): MosaicConfig => ({ tasks: [finerSize(int(rng, 0, 3)), pictureShelf(pick(rng, SHARP_16), 32)] });
/**
 * Dva obrazy na stejně velké polici: měkký chce odstíny, kresba mřížku. Poslední dva s velikostí předem.
 * První je vždy měsíc v mlze, protože o mlze mluví Echo.
 */
export const genV4Shelves = (rng: Rng): MosaicConfig => ({
  tasks: [pictureShelf('mesic', 32), pictureShelf(pick(rng, SHARP_32), 128, true), pictureShelf(pick(rng, SOFT), 128, true)],
});

// --- V-5 Hlas v číslech ---

/** Změřit vlnu: osm měření po třech krystalech. */
export const waveLevels = (wave: Wave): LevelsTask => ({
  mode: 'levels',
  say: 'Změř vlnu: v každém z osmi měření nastav výšku, kterou vlna prochází středem sloupce.',
  levels: 8,
  target: measure(wave, 8, 8),
  wave,
});
/** Přečíst zápis: osm glyfů, každý je jedna výška. Srdce hlas pozná a odpoví úderem. say = V-7 má vlastní zadání. */
export const glyphLevels = (wave: Wave, say = 'Teď bez předlohy. Každý glyf je jedna výška od 0 do 15. Nastav podle nich vlnu.'): LevelsTask => ({
  mode: 'levels',
  say,
  levels: 16,
  target: measure(wave, 8, 16),
  beat: true,
  hints: ['Každý glyf patří jednomu sloupci, zleva doprava.', 'Glyf přečti jako číslo: A je 10, F je 15. Tak vysoko patří značka.'],
});
/** Málo měření: vlna, která kmitne častěji než jednou za dvě měření, zní níž. */
export const aliasTask = (cycles: 5 | 6 | 7, at = 1): ChoiceTask => {
  const options = [
    { label: 'Stejný tón, jen tišší', why: 'Síla je ve výšce měření a ta zůstala. Změnilo se, kolik kmitů měření zachytila.' },
    { label: 'Stejný tón, jen drsnější', why: 'Drsnost dělají hrubé výšky. Tady chybí celé kmity mezi měřeními.' },
    { label: 'Ticho, kmity se vyruší', why: 'Měření kmitá dál, jen pomaleji než vlna. Spoj body v obrázku.' },
  ];
  options.splice(at, 0, { label: 'Jiný, hlubší tón', why: '' });
  return {
    mode: 'choice',
    say: tr`Vlna kmitne ${cycles}krát, ale Lumenité ji změřili jen osmkrát. Co Srdce přehraje?`,
    show: { kind: 'wave', wave: { cycles, amp: 0.95, phase: 0.12 }, count: 8 },
    options,
    correct: at,
    because: tr`Měření je míň než dvě na jeden kmit. Spojené body kmitnou jen ${cycles === 7 ? tr('jednou') : tr`${8 - cycles}krát`}, a tak zní hlubší tón.`,
    hints: [
      'Spoj v duchu body měření (vzorky). Kolikrát čára kmitne?',
      'Srdce přehraje jen čáru mezi měřeními. Kmitá rychleji, nebo pomaleji než vlna? Rychlejší kmity zní výš.',
    ],
  };
};
/** Police se zvukem: 8, 16 nebo 32 měření po dvou nebo čtyřech krystalech. */
export const soundShelf = (wave: Wave, capacity = 8): ShelfTask => ({
  mode: 'shelf',
  say: tr`Police unese ${capacity} oktáv (bajtů). Zvol, kolikrát hlas změřit a jak jemně, aby zněl co nejvěrněji a vešel se.`,
  record: { kind: 'sound', wave },
  capacity,
  sizes: [8, 16, 32],
  depths: [2, 4],
});

/** Začátek vlny po osminách kmitu, ať měření padnou na různé výšky. */
const phase = (rng: Rng): number => int(rng, 0, 7) / 8;
/**
 * Začátek je o šestnáctinu kmitu posunutý a vlna plně silná: v žádném sloupci tak neprochází uprostřed mezi dvěma
 * výškami, kde by o správné výšce rozhodlo zaokrouhlení, a ne oko hráče.
 */
export const genV5Measure = (rng: Rng): MosaicConfig => ({
  tasks: [until(() => waveLevels({ cycles: pick(rng, [1, 2]), amp: 1, phase: phase(rng) + 1 / 16 }), (t) => new Set(t.target).size >= 3)],
});
/**
 * Rychlá vlna na polici: 9 nebo 10 kmitů, takže 16 měření podle pravidla komnaty (víc než dvě na kmit) nestačí
 * a jediná správná volba je 32 po 2 krystalech. S 5 nebo 6 kmity by 16 × 4 bylo ve skutečnosti věrnější (DD-01).
 */
export const FAST_CYCLES = [9, 10] as const;
export const genV5Shelf = (rng: Rng): MosaicConfig => ({
  tasks: [
    aliasTask(pick(rng, [5, 6, 7] as const), int(rng, 0, 3)),
    soundShelf({ cycles: pick(rng, FAST_CYCLES), amp: 1, phase: pick(rng, [0, 0.1]) }),
    soundShelf({ cycles: 2, amp: pick(rng, [0.8, 0.9]), phase: pick(rng, [0, 0.25]) }),
  ],
});
export const genV5Glyphs = (rng: Rng, say?: string): MosaicConfig => ({
  tasks: [until(() => glyphLevels({ cycles: pick(rng, [1, 2]), amp: pick(rng, [0.8, 0.9, 1]), phase: phase(rng) / 2 }, say), (t) => new Set(t.target).size >= 4)],
});

// --- V-6 Krátký zápis ---

/** Řada bodů z délek úseků; první úsek jsou stíny. */
const rowOf = (lengths: readonly number[]): number[] => lengths.flatMap((n, k) => Array.from({ length: n }, () => k % 2));
/** Rozdělí délku na počet úseků, každý aspoň min bodů. */
function split(rng: Rng, total: number, parts: number, min = 2): number[] {
  const out = Array.from({ length: parts }, () => min);
  for (let left = total - parts * min; left > 0; left--) out[int(rng, 0, parts - 1)]++;
  return out;
}

/** Zapsat řadu šestnácti bodů krátce. */
export const runsTask = (lengths: readonly number[]): RunsTask => ({
  mode: 'runs',
  say: 'Zapiš řadu krátce: místo bodů napiš, kolik stínů a kolik světel jde za sebou.',
  cells: rowOf(lengths),
});
/** Vrátit obraz podle krátkého zápisu, osm bodů na řádek. */
export const unpackTask = (rows: readonly (readonly number[])[]): DrawTask => ({
  mode: 'draw',
  say: 'Teď obráceně. Vrať obraz podle krátkého zápisu, tmavé číslo jsou stíny, světlé světla.',
  width: 8,
  target: rows.flatMap(rowOf),
  colors: 2,
  from: 'runs',
  hints: [
    'Čísla u řádku jsou délky úseků zleva: tmavé říká, kolik je stínů, světlé, kolik je světel.',
    'Jdi po řádcích. Kolik bodů zleva zůstane ve stínu, říká první číslo, kolik jich rozsvítit, další.',
  ],
});

/** Který řádek krátký zápis prodlouží: šachovnice má za každým bodem nový úsek. */
export function longerTask(plain: readonly (readonly number[])[], at: number): ChoiceTask {
  const chess = Array.from({ length: 16 }, () => 1);
  const all = [...plain];
  all.splice(at, 0, chess);
  return {
    mode: 'choice',
    say: 'Každý úsek zabere jeden glyf, tedy čtyři krystaly. Kterou řadu krátký zápis prodlouží?',
    options: all.map((lengths, k) => ({
      label: k === at ? 'Střídá se po jednom' : runWords(rowOf(lengths)),
      view: { kind: 'cells', width: 16, cells: rowOf(lengths) },
      why: k === at ? '' : tr`Tady ${plural(lengths.length, 'je', 'jsou', 'je')} ${lengths.length} ${plural(lengths.length, 'úsek', 'úseky', 'úseků')}, tedy ${lengths.length * 4} krystalů místo 16.`,
    })),
    correct: at,
    because: 'Když se stín a světlo střídají po jednom, je úseků šestnáct a každý chce čtyři krystaly: 64 místo 16.',
  };
}

/** Bezztrátově, nebo ztrátově: zpráva nesmí přijít o jediný znak. */
export const messageTask = (at = 0): ChoiceTask => {
  const options = [
    { label: 'Vynechat každé desáté písmeno', why: 'Chybějící písmena už nikdo nevrátí. Ve zprávě může jediný znak změnit smysl.' },
    { label: 'Ukládat písmena po čtyřech krystalech', why: 'Čtyři krystaly mají jen šestnáct kombinací. Různá písmena by splynula.' },
  ];
  options.splice(at, 0, { label: 'Zapsat ji kratšeji a nic nezahodit', why: '' });
  return {
    mode: 'choice',
    say: 'Zpráva se na polici nevejde o kousek. Co s ní?',
    options,
    correct: at,
    because: 'Text se musí vrátit přesně, znak po znaku. Zkrátit se smí jen zápis, ne obsah.',
    hints: [
      'Ptej se, co se musí vrátit přesně a co oko nebo ucho nepozná.',
      'U každé možnosti si představ, že zprávu někdo otevře. Přečte si totéž, co v ní stálo?',
    ],
  };
};

/**
 * Kolik oktáv police unese pod barevným obrazem. Od 384 do 575 je nejvěrnější záznam pokaždé tentýž, jas pro každý
 * bod a barva po blocích 2 × 2: nic jemnějšího se nevejde, ať oko váží jas jakkoli. Od 576 by se vešla i jemná
 * barva s hrubým jasem a o věrnosti by rozhodla jen váha, na které hodnocení stojí.
 */
export const COLOR_CAPACITIES = [384, 400, 448, 512] as const;
/**
 * Ztrátově: barevný obraz jako jas a barva zvlášť, dvě páčky s bloky a police, na kterou se celý nevejde (HD-18).
 * Páčky začínají u nejhrubšího záznamu.
 */
export const colorShelf = (capacity: number = 400): ShelfTask => ({
  mode: 'shelf',
  say: tr`Každý z 256 bodů obrazu má místo tří světel jednu oktávu (bajt) pro jas a dvě pro barvu. Police unese ${capacity}. Zjemňuj záznam a rozhodni, co nechat hrubší, aby to bylo poznat co nejmíň.`,
  record: { kind: 'color' },
  capacity,
  // Od nejhrubšího jako ostatní police: hráč nejdřív uvidí rozpadlé hrany a pak zjemňuje, kolik se vejde.
  sizes: [2, 1],
  depths: [4, 2, 1],
  hints: [
    'Zkoušej bloky pro jas i pro barvu a porovnávej záznam s předlohou. Čeho si oko všimne dřív, rozpadlých hran, nebo hrubší barvy?',
    'Jas drží hrany a chce jednu oktávu (bajt), barva dvě. Co z toho mohou mít sousední body společné?',
  ],
});

export function genV6Runs(rng: Rng): MosaicConfig {
  const rows = sequence(rng, 4, () => split(rng, 8, int(rng, 2, 3)));
  return { tasks: [runsTask(split(rng, 16, 3)), unpackTask(rows)] };
}
export const genV6Longer = (rng: Rng): MosaicConfig => ({
  tasks: [longerTask([split(rng, 16, 2, 3), split(rng, 16, 3, 3)], int(rng, 0, 2)), messageTask(int(rng, 0, 2)), colorShelf(pick(rng, COLOR_CAPACITIES))],
});

// --- V-7 Poslední zpráva ---

/**
 * Obrazy se čtyřmi barvami (PALETTE): řádek po řádku číslo barvy. Hráč dokreslí tři dolní řádky. V komnatě je
 * vždy srdce, most k Finále; ostatní jsou zásoba pro zkoušku navíc po ukázce kroku.
 */
export const PICTURES: Readonly<Record<string, readonly string[]>> = {
  srdce: ['01100110', '12211221', '12322221', '12322221', '12222221', '01222210', '00122100', '00011000'],
  majak: ['00033000', '00322300', '00333300', '00022000', '00033000', '00022000', '00111100', '11111111'],
  lod: ['00003000', '00003300', '00003330', '00003333', '02222222', '00222220', '11111111', '01010101'],
};

/** Obraz s paletou: dva krystaly na bod, jeden glyf jsou dva body. */
export const paintPicture = (name: string): DrawTask => ({
  mode: 'draw',
  say: 'Dokresli obraz podle glyfů. Bod má dva krystaly, takže jeden glyf jsou dva body. Každý dotek bod přebarví na další barvu.',
  width: 8,
  target: PICTURES[name].flatMap((row) => [...row].map(Number)),
  colors: 4,
  from: 'glyphs',
  given: 5,
});

/** Hlas na polici, velikost až po uložení. */
export const hiddenSound = (wave: Wave): ShelfTask => ({
  ...soundShelf(wave),
  say: 'Police unese 8 oktáv (bajtů). Zvol, kolikrát hlas změřit a jak jemně. Velikost spočítej předem, police ji ukáže až po uložení.',
  hidden: true,
  hints: [
    'Každý kmit chce víc než dvě měření. Teprve místo, které pak na polici zbude, patří jemným výškám.',
    'U police počítej: počet měření krát krystalů na měření, děleno osmi. Každý kmit chce víc než dvě měření.',
  ],
});

/** Jediný převrácený krystal: obraz a hlas to snesou, zpráva ne. */
export const flippedCrystal = (at = 0): ChoiceTask => {
  const options = [
    { label: 'V obrazu', why: 'Jeden bod bude mít jinou barvu. Co je na obrazu, poznáš dál.' },
    { label: 'V hlasu', why: 'Jedno měření z osmi ujede a hlas lupne. Poznáš ho dál.' },
  ];
  options.splice(at, 0, { label: 'Ve zprávě', why: '' });
  return {
    mode: 'choice',
    say: 'V každém záznamu se převrátil jediný krystal. Kde se tím může změnit smysl?',
    options,
    correct: at,
    because: 'Jiný krystal je v knize jiné písmeno a jiné písmeno může dát jiné slovo. Obraz a hlas drobnou chybu snesou.',
    hints: [
      'Ptej se, co se musí vrátit přesně a co oko nebo ucho nepozná.',
      'Převrať v duchu jeden krystal v písmenu, v jednom bodu a v jednom měření. Co se změní na něco jiného a co jen trochu ujede?',
    ],
  };
};

/** Velikosti zprávy, obrazu a hlasu v oktávách. Obraz s hlasem váží tolik co zpráva, ať obě cesty ušetří stejně. */
export const LAST_SIZES: readonly (readonly [number, number, number])[] = [
  [96, 64, 32],
  [80, 48, 32],
  [64, 40, 24],
  [48, 32, 16],
];

/**
 * Uložení celé zprávy: co smí být ztrátové. Polovina zprávy by se vešla také, jen by nedávala smysl. Klíčové
 * rozhodnutí brány: kdo ho zkusí napřed špatně, dostane ho ještě jednou s jinými čísly (DD-09).
 */
export function lastShelf([text, image, voice]: readonly [number, number, number], at = 1): ChoiceTask {
  const room = text + (image + voice) / 2;
  const onlyVoice = text + image + voice / 2;
  const options = [
    {
      label: 'Zprávu bez každého druhého písmene',
      note: `${text / 2} + ${image} + ${voice}`,
      why: tr`Vejde se, ale z poloviny písmen už zprávu nikdo nesloží. Text se nezahazuje.`,
    },
    {
      label: 'Hlas s polovinou krystalů',
      note: `${text} + ${image} + ${voice / 2}`,
      why: tr`Hlas hrubší zápis snese, jenže ${text} + ${image} + ${voice / 2} = ${onlyVoice} oktáv a police unese jen ${room}.`,
    },
  ];
  options.splice(at, 0, { label: 'Obraz i hlas s polovinou krystalů', note: `${text} + ${image / 2} + ${voice / 2}`, why: '' });
  return {
    mode: 'choice',
    say: tr`Zpráva má ${text} oktáv, obraz ${image} a hlas ${voice}. Police unese ${room}. Co uložit hruběji?`,
    options,
    correct: at,
    because: tr`Obraz a hlas snesou hrubší zápis, zpráva ne. ${text} + ${image / 2} + ${voice / 2} = ${room} oktáv a tolik police unese.`,
    retry: true,
  };
}

export const genV7Picture = (rng: Rng): MosaicConfig => ({ tasks: [paintPicture('srdce')], spare: shuffled(rng, ['majak', 'lod']).map(paintPicture) });
/** Zadání hlasu v bráně: žádná předloha tu nebyla, zbyly jen glyfy (HD-21). */
export const VOICE_SAY = 'Z hlasu zbylo osm glyfů. Každý je jedna výška od 0 do 15. Nastav podle nich vlnu a pusť ji Srdci.';
export const genV7Voice = (rng: Rng): MosaicConfig => ({
  tasks: [...genV5Glyphs(rng, VOICE_SAY).tasks, hiddenSound({ cycles: pick(rng, [2, ...FAST_CYCLES]), amp: pick(rng, [0.9, 1]), phase: 0 })],
});
export const genV7Shelf = (rng: Rng): MosaicConfig => ({ tasks: [flippedCrystal(int(rng, 0, 2)), lastShelf(pick(rng, LAST_SIZES), int(rng, 0, 2))] });

// --- V-8 Hlídač ---

/** Sedm krystalů znaku zleva, před nimi místo hlídače. */
const letterCells = (char: string): number[] => [0, ...Array.from({ length: 7 }, (_, k) => (codeOf(char) >> (6 - k)) & 1)];
/** Doplnit hlídače k písmenu z knihy. */
export const guardLetter = (char: string): GuardTask => ({
  mode: 'guard',
  say: 'Sedm krystalů je znak z knihy, osmý vlevo je hlídač. Nastav hlídače tak, aby v oktávě svítil sudý počet krystalů.',
  layout: 'row',
  good: withGuards('row', letterCells(char)),
});
/** Označit poškozené oktávy: na každé praskl nejvýš jeden krystal (cracks: který, nebo null). */
export const sortOctaves = (chars: string, cracks: readonly (number | null)[]): SortTask => ({
  mode: 'sort',
  say: 'Tyhle oktávy přišly odjinud, první je vždy hlídač. Označ ty, které cestou poškodila prasklina.',
  boards: [...chars].map((c, k) => withGuards('row', letterCells(c)).map((v, i) => (i === cracks[k] ? 1 - v : v))),
  hints: [
    'Celá oktáva má i s hlídačem (paritním bitem) sudý počet světel. Prasklina jedno přidá, nebo ubere.',
    'Spočítej světla v každé oktávě zvlášť, hlídače vlevo také. Kde je jich lichý počet?',
  ],
});
const ABC = 'ABCDEFGHIJKLMNOPRSTUVZ';
/** Kolik světel má znak bez hlídače. */
const lights = (char: string): number => letterCells(char).reduce((n, c) => n + c, 0);

/** V-8: hlídač svítí, mlčí a zase svítí (střídá se jen jednou), pak dvakrát čtyři přijaté oktávy. */
export function genV8(rng: Rng): HealerConfig {
  const odd = shuffled(rng, [...ABC].filter((c) => lights(c) % 2 === 1));
  const even = shuffled(rng, [...ABC].filter((c) => lights(c) % 2 === 0));
  const sort = (): SortTask => {
    const bad = pick(rng, [1, 2, 2, 3]);
    const where = shuffled(rng, [0, 1, 2, 3]).slice(0, bad);
    return sortOctaves(shuffled(rng, [...ABC]).slice(0, 4).join(''), [0, 1, 2, 3].map((k) => (where.includes(k) ? int(rng, 0, 7) : null)));
  };
  return { tasks: [guardLetter(odd[0]), guardLetter(even[0]), guardLetter(odd[1]), ...sequence(rng, 2, sort)] };
}

// --- V-9 Kříž hlídačů ---

/** Souměrné obrazy 4 × 4: převrácený bod v nich pozná i oko. */
export const SMALL_PICTURES: Readonly<Record<string, readonly number[]>> = {
  ram: [1, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 1],
  kosoctverec: [0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0],
  kriz: [1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1],
  brana: [0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 1],
};
const FIND_SAY: Readonly<Record<'cross' | 'circles', readonly [string, string]>> = {
  cross: [
    'Každý řádek i sloupec má hlídače a svítí v něm sudý počet krystalů. Jeden krystal se převrátil. Najdi ho a oprav.',
    'Tentokrát se nikdo neozve. Najdi převrácený krystal podle počtu světel v řádcích a sloupcích.',
  ],
  circles: [
    'Jeden krystal se převrátil a některé kruhy se ozvaly. Najdi ho a oprav.',
    'Tentokrát se nikdo neozve. Spočítej světla v kruzích a najdi převrácený krystal.',
  ],
};
/** Najít převrácený krystal na desce s daty data (hlídače doplní sama). */
export const findCrack = (layout: 'cross' | 'circles', data: readonly number[], flaw: number, silent = false): FindTask => ({
  mode: 'find',
  say: FIND_SAY[layout][silent ? 1 : 0],
  layout,
  good: withGuards(layout, data),
  flaw,
  ...(silent ? { silent } : {}),
});
/** Náhodná data desky; hlídači se dopočítají. Aspoň třetina krystalů svítí a třetina mlčí. */
const randomData = (rng: Rng, layout: HealerLayout): number[] =>
  until(
    () => Array.from({ length: CELLS[layout] }, (_, k) => (isGuard(layout, k) ? 0 : int(rng, 0, 1))),
    (d) => {
      const own = d.filter((_, k) => !isGuard(layout, k));
      const on = own.reduce((n, c) => n + c, 0);
      return on * 3 >= own.length && (own.length - on) * 3 >= own.length;
    },
  );
/** V-9: obraz, na kterém chybu pozná i oko, vzor, kde ne, a nakonec bez ozvání. */
export const genV9 = (rng: Rng): HealerConfig => ({
  tasks: [
    findCrack('cross', SMALL_PICTURES[pick(rng, Object.keys(SMALL_PICTURES))], int(rng, 0, 15)),
    findCrack('cross', randomData(rng, 'cross'), int(rng, 0, 15)),
    findCrack('cross', randomData(rng, 'cross'), int(rng, 0, 15), true),
  ],
});

// --- V-10 Tři kruhy ---

/** Deska se zprávou (glyf na místech 7, 6, 5 a 3). */
export const circleData = (glyph: number): number[] => {
  const out = Array.from({ length: 7 }, () => 0);
  [6, 5, 4, 2].forEach((k, i) => (out[k] = (glyph >> (3 - i)) & 1));
  return out;
};
/** Doplnit tři hlídače kruhů. */
export const guardCircles = (glyph: number): GuardTask => ({
  mode: 'guard',
  say: 'V každém kruhu je jeden hlídač, na místech 1, 2 a 4. Nastav hlídače tak, aby v každém kruhu svítil sudý počet krystalů.',
  layout: 'circles',
  good: withGuards('circles', circleData(glyph)),
  hints: [
    'Hlídač (paritní bit) leží jen ve svém kruhu, a tak ostatním dvěma nic nepokazí. Nastavuj jeden kruh po druhém.',
    'Spočítej v kruhu světla bez hlídače. Když je jich lichý počet, hlídač má svítit, jinak má mlčet.',
  ],
});
/** Kolik hlídačů desky svítí. */
const guardsOn = (glyph: number): number => [0, 1, 3].reduce((n, k) => n + withGuards('circles', circleData(glyph))[k], 0);
const GLYPHS = Array.from({ length: 14 }, (_, k) => k + 1);
/** V-10: doplnit hlídače, najít krystal zprávy, pak převráceného hlídače a nakonec bez ozvání. */
export const genV10 = (rng: Rng): HealerConfig => {
  const guards = sequence(rng, 2, () => guardCircles(pick(rng, GLYPHS.filter((g) => guardsOn(g) > 0))));
  return {
    tasks: [
      ...guards,
      findCrack('circles', circleData(pick(rng, GLYPHS)), pick(rng, [2, 4, 5])),
      findCrack('circles', circleData(pick(rng, GLYPHS)), pick(rng, [0, 1, 3])),
      findCrack('circles', circleData(pick(rng, GLYPHS)), pick(rng, [2, 4, 5, 6]), true),
    ],
  };
};

// --- V-11 Háčky a čárky ---

/** Slova podle UTF-8: každá oktáva je jedna úloha, písmeno s háčkem nebo čárkou má dvě. */
const utfConfig = (words: string[], task: (code: number) => InscriptionTask): InscriptionConfig => ({
  bits: 8,
  radix: 16,
  book: { words, utf8: true },
  tasks: words.flatMap((w) => bytesOf(w).map(task)),
});
export const utfRead = (...words: string[]): InscriptionConfig => utfConfig(words, (value) => ({ dir: 'read', value }));
export const utfWrite = (...words: string[]): InscriptionConfig => utfConfig(words, (value) => ({ dir: 'write', value }));
/** Slova na čtení: obyčejné písmeno a za ním dvě s háčkem, čárkou nebo kroužkem, vždy pět oktáv. */
export const HOOK_WORDS: readonly string[] = words(tr('kůň míč síň tůň rýč výš'));
const HOOK_LETTERS: readonly (readonly string[])[] = words(tr('áéíóúý čďě ňřšťůž')).map((list) => [...list]);
export const genV11Read = (rng: Rng): InscriptionConfig => utfRead(pick(rng, HOOK_WORDS));
/** Zápis dvou písmen, každé z jiné knihy. */
export const genV11Write = (rng: Rng): InscriptionConfig => {
  const [a, b] = shuffled(rng, HOOK_LETTERS);
  return utfWrite(pick(rng, a), pick(rng, b));
};

/**
 * Text přečtený po jedné oktávě na znak, jak ho ukáže stará kniha (Windows-1252). Bez í a č: jejich
 * druhá oktáva tam žádný viditelný znak nemá.
 */
export const GARBLED: readonly (readonly string[])[] = [tr('žlutý kůň|Å¾lutÃ½ kÅ¯Åˆ'), tr('tři růže|tÅ™i rÅ¯Å¾e'), tr('věž a zámek|vÄ›Å¾ a zÃ¡mek')].map((pair) => pair.split('|'));
/** Co se textu stalo. */
export const garbledWhy = (garbled: string, at = 0): ChoiceTask => {
  const options = [
    { label: 'Prasklina převrátila krystaly', why: 'Prasklina by poškodila náhodná místa. Tady jsou rozbitá jen písmena s háčkem a čárkou.' },
    { label: 'Někdo zprávu ztrátově zkrátil', why: 'Zkrácená zpráva by byla kratší. Tahle je delší: místo jednoho písmene jsou tu dva znaky.' },
  ];
  options.splice(at, 0, { label: 'Čteš ji špatnou knihou', why: '' });
  return {
    mode: 'choice',
    say: 'Na polici leží zpráva a vypadá takhle. Co se s ní stalo?',
    show: { kind: 'code', text: garbled },
    options,
    correct: at,
    because: 'Rozbitá jsou jen písmena s háčkem a čárkou a místo každého stojí dva znaky. Oktávy jsou v pořádku, jen je někdo čte po jedné.',
  };
};
/** Kterou knihou text číst. */
export const garbledBook = (garbled: string, right: string, at = 1): ChoiceTask => {
  const options = [
    { label: 'První kniha, ASCII', why: 'Ta má jen řádky 2 až 7. Oktávy, které začínají C nebo 8, v ní nejsou.' },
    { label: 'Stará kniha: co oktáva, to jeden znak', why: 'Tak ji čteš teď. Právě proto jsou z jednoho písmene dva znaky.' },
  ];
  options.splice(at, 0, { label: 'Knihy s odkazy, UTF-8', why: '' });
  return {
    mode: 'choice',
    say: 'Místo jednoho písmene stojí vždy dva znaky a první z nich je Ã, Ä nebo Å. Kterou knihou zprávu přečíst?',
    show: { kind: 'code', text: garbled },
    options,
    correct: at,
    because: tr`Ã, Ä a Å jsou oktávy C3, C4 a C5, tedy odkazy na další knihy. S nimi vyjde „${right}“.`,
    hints: [
      'Ã je oktáva C3, Ä je C4 a Å je C5. Kde už takové oktávy byly?',
      'Ve které knize zabere písmeno s háčkem nebo čárkou dvě oktávy, odkaz a místo?',
    ],
  };
};
export const genV11Garbled = (rng: Rng): MosaicConfig => {
  const [right, garbled] = pick(rng, GARBLED);
  return { tasks: [garbledWhy(garbled, int(rng, 0, 2)), garbledBook(garbled, right, int(rng, 0, 2))] };
};

// --- V-12 Krátké pro časté ---

/** Tvary stromu: kódy listů od kořene, od nejkratšího. Žádný není začátkem jiného. */
export const TREES = { rebrik: ['0', '10', '110', '111'], koruna: ['00', '01', '10', '110', '111'], dlouhy: ['0', '10', '110', '1110', '1111'] } as const;
/** Písmena stromu od nejkratšího kódu a slova, která z nich jdou složit. */
const trees = (list: string): [string, string[]][] => groups(list).map(([letters, ...rest]) => [letters, rest]);
export const SMALL_TREES = trees(tr('AKRT KARTA KRTKA|ALSV SLAVA SALVA|ABRV BARVA VRBA|OKLB KOLO BLOK'));
export const BIG_TREES = trees(tr('AKLSO SKALA LASKA SKLO|AOKLR KORAL LOKAL OKRA|AEKMN KAMEN KAMENE'));
/** Přečíst zprávu bez mezer podle stromu. */
export const decodeWord = (letters: string, text: string, first = false): DecodeTask => {
  const codes = letters.length === 4 ? TREES.rebrik : TREES.koruna;
  return {
    mode: 'decode',
    say: first
      ? 'Jdi od kořene: stín vede vlevo, světlo vpravo. Kde cesta skončí, tam je písmeno. Pak začni znovu od kořene.'
      : 'Větší strom, zase bez mezer. Přečti zprávu.',
    codes: [...letters].map((char, k) => ({ char, code: codes[k] })),
    text,
    hints: [
      'Písmena sedí jen na koncích cest. Jakmile k nějakému dojdeš, začni znovu od kořene.',
      'Při čtení začni u kořene, stín vede vlevo a světlo vpravo. Za každým písmenem začni znovu.',
    ],
  };
};
/** Rozmístit písmena: counts jsou počty písmen, order začátek (které písmeno sedí na kterém listu). */
export const plantTree = (letters: string, counts: readonly number[], order: readonly number[], hidden = false): PlantTask => ({
  mode: 'plant',
  say: hidden
    ? 'Rozmísti písmena tak, aby byla zpráva co nejkratší. Délku strom ukáže až po potvrzení.'
    : 'Číslo říká, kolikrát písmeno ve zprávě je. Rozmísti písmena tak, aby byla zpráva co nejkratší.',
  codes: [...(letters.length === 4 ? TREES.rebrik : TREES.dlouhy)],
  letters: [...letters].map((char, k) => ({ char, count: counts[k] })),
  order: [...order],
  ...(hidden ? { hidden } : {}),
  hints: [
    'Časté písmeno patří na krátkou cestu, vzácné na dlouhou.',
    'Každé písmeno zabere tolik krystalů, kolik má cesta k němu, a to pokaždé, když ve zprávě je. Které má mít cestu nejkratší?',
  ],
});
/** Klesající počty písmen, pro které je tvar stromu na desce nejlepší možný: kratší zprávu nedá ani Huffmanův strom. */
const drawCounts = (rng: Rng, size: 4 | 5): number[] =>
  until(
    () => {
      const counts: number[] = [];
      for (let n = int(rng, 1, 2); counts.length < size; n += int(rng, 1, 3)) counts.unshift(n);
      return counts;
    },
    (counts) => counts.reduce((n, c, k) => n + c * (size === 4 ? TREES.rebrik : TREES.dlouhy)[k].length, 0) === huffmanCost(counts),
  );
/** Častá česká písmena první, vzácná poslední; začátek je zamíchaný a zbytečně dlouhý. */
const drawPlant = (rng: Rng, size: 4 | 5, hidden: boolean): PlantTask => {
  const letters = [pick(rng, [...'EO']), pick(rng, [...'AN']), pick(rng, [...'KTS']), ...(size === 5 ? [pick(rng, [...'MDP'])] : []), pick(rng, [...'FGX'])];
  const counts = drawCounts(rng, size);
  return until(
    () => plantTree(letters.join(''), counts, shuffled(rng, letters.map((_, k) => k)), hidden),
    (t) => plantCost(t, t.order) >= plantBest(t) + 4,
  );
};
export function genV12(rng: Rng): MosaicConfig {
  const [small, words] = pick(rng, SMALL_TREES);
  const [big, more] = pick(rng, BIG_TREES);
  return { tasks: [decodeWord(small, pick(rng, words), true), decodeWord(big, pick(rng, more)), drawPlant(rng, 4, false), drawPlant(rng, 5, true)] };
}

// --- V-13 Kolik se vejde? ---

/** Číslo s mezerami po tisících, anglicky s čárkami. */
const thousands = (n: number): string => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : ' ');
/** Zaokrouhlí na dvě platné číslice: odhad přesnější být nemá. */
const rough = (n: number): number => {
  const p = 10 ** Math.max(0, String(Math.round(n)).length - 2);
  return Math.round(n / p) * p;
};
interface EstimateItem {
  ask: (disk: string) => string;
  /** Správný základ a dva špatné s důvodem. */
  base: string;
  wrong: readonly (readonly [string, string])[];
  disks: readonly number[];
  count: (gb: number) => number;
  /** Výpočet: rovnítko jen před přesným číslem, u zaokrouhleného „asi“ (DD-08). */
  sum: (gb: number, exact: number, about: string) => string;
}
/** Výsledek dělení, které vyjde přesně: „128 000, tedy asi 130 000“, nebo jen číslo, když se zaokrouhlením nezmění. */
const exactly = (exact: number, about: string): string => (thousands(exact) === about ? about : tr`${thousands(exact)}, tedy asi ${about}`);
/** Co se na disk ukládá. Základy jsou zaokrouhlené, jde o řád. */
export const ESTIMATES: Readonly<Record<string, EstimateItem>> = {
  fotky: {
    ask: (disk) => tr`Kolik fotek z telefonu se vejde na ${disk}?`,
    base: 'Fotka má asi 4 MB',
    wrong: [
      ['Fotka má asi 4 kB', 'Do 4 kB se vejdou dvě strany textu. Fotka má miliony bodů.'],
      ['Fotka má asi 4 GB', 'Čtyři gigabajty má dlouhý film, ne jeden obrázek.'],
    ],
    disks: [64, 128, 256, 512],
    count: (gb) => (gb * 1000) / 4,
    sum: (gb, n, r) => tr`${gb} GB je ${thousands(gb * 1000)} MB a ${thousands(gb * 1000)} : 4 = ${exactly(n, r)}.`,
  },
  hudba: {
    ask: (disk) => tr`Kolik hodin hudby se vejde na ${disk}?`,
    base: 'Minuta hudby má asi 1 MB',
    wrong: [
      ['Minuta hudby má asi 1 kB', 'Do 1 kB se vejde půl strany textu. Zvuk se měří desetitisíckrát za sekundu.'],
      ['Minuta hudby má asi 1 GB', 'Tolik má asi dvacet minut filmu, a ten nese i obraz.'],
    ],
    disks: [16, 32, 64, 128],
    count: (gb) => (gb * 1000) / 60,
    sum: (gb, _, r) => tr`${gb} GB je ${thousands(gb * 1000)} MB, tedy ${thousands(gb * 1000)} minut, a ${thousands(gb * 1000)} : 60 je asi ${r}.`,
  },
  text: {
    ask: (disk) => tr`Kolik stran textu se vejde na ${disk}?`,
    base: 'Strana textu má asi 2 kB',
    wrong: [
      ['Strana textu má asi 2 oktávy', 'Do dvou oktáv se vejdou dvě písmena.'],
      ['Strana textu má asi 2 MB', 'Tolik mají dvě minuty hudby. Strana má jen asi dva tisíce znaků.'],
    ],
    disks: [1, 2, 4, 8],
    count: (gb) => (gb * 1_000_000) / 2,
    sum: (gb, n, r) => tr`${gb} GB je ${thousands(gb * 1_000_000)} kB a ${thousands(gb * 1_000_000)} : 2 = ${exactly(n, r)}.`,
  },
  film: {
    ask: (disk) => tr`Kolik hodin filmu se vejde na ${disk}?`,
    base: 'Hodina filmu má asi 3 GB',
    wrong: [
      ['Hodina filmu má asi 3 MB', 'Tolik mají tři minuty hudby bez obrazu.'],
      ['Hodina filmu má asi 3 kB', 'Tolik má strana a půl textu.'],
    ],
    disks: [128, 256, 512],
    count: (gb) => gb / 3,
    sum: (gb, _, r) => tr`${gb} GB : 3 GB je asi ${r}.`,
  },
};
/** Odhad: z čeho vyjít (at = místo správného základu) a řád výsledku (below = kolik menších voleb). */
export function estimateTask(id: string, gb: number, at: 0 | 1 | 2 | number, below: number): EstimateTask {
  const item = ESTIMATES[id];
  const result = rough(item.count(gb));
  const bases = item.wrong.map(([label, why]) => ({ label, why }));
  bases.splice(at, 0, { label: item.base, why: '' });
  return {
    mode: 'estimate',
    say: tr`${item.ask(tr`disk ${gb} GB`)} Nejdřív vyber, z čeho vycházíš, pak výsledek.`,
    bases,
    base: at,
    values: [0, 1, 2, 3].map((k) => thousands(Math.round(result * 10 ** (k - below)))),
    value: below,
    sum: item.sum(gb, item.count(gb), thousands(result)),
  };
}
export const genV13 = (rng: Rng): MosaicConfig => ({
  tasks: shuffled(rng, Object.keys(ESTIMATES))
    .slice(0, 3)
    .map((id) => estimateTask(id, pick(rng, ESTIMATES[id].disks), int(rng, 0, 2), int(rng, id === 'film' ? 0 : 1, id === 'film' ? 1 : 2))),
});

// --- V-14 Police Archivu ---

/** Slova na cestu po policích. */
export const WALK_WORDS: readonly string[] = words(tr('RUNA SVIT ZVON KLID HVOZD BROD STROM PLAMEN'));
/** Slova, ze kterých vložené písmeno udělá jiné (druhé místo). */
export const INSERTS: readonly (readonly string[])[] = groups(tr('KOS KLOS|BOK BLOK|HAD HRAD|SUD SOUD|PAK PRAK'));
/**
 * Šestnáct polic podle adres: cesta slova, mezi ní signs polic jen s odkazem a zbytek falešné police.
 * Falešné police posílají na náhodné adresy, takže kdo hádá podle písmen, z cesty sejde.
 * start = adresa první police (V-15 ji dá opravená zpráva), jinak náhodná.
 */
export function walkShelves(rng: Rng, word: string, signs = 0, start?: number): WalkTask {
  const path: (string | undefined)[] = [...word];
  const spots = shuffled(rng, Array.from({ length: word.length - 1 }, (_, k) => k + 1)).slice(0, signs).sort((a, b) => b - a);
  for (const at of spots) path.splice(at, 0, undefined);
  const free = shuffled(rng, Array.from({ length: 0xf0 }, (_, k) => k + 0x10));
  const at = (start === undefined ? free : [start, ...free.filter((n) => n !== start)]).slice(0, 16);
  const shelves: AddressShelf[] = path.map((char, k) => ({ at: at[k], ...(char ? { char } : {}), ...(k < path.length - 1 ? { next: at[k + 1] } : {}) }));
  for (let k = path.length; k < 16; k++) {
    const sign = signs > 0 && k % 4 === 0;
    // Každá čtvrtá falešná police má také konec, ať nejde slovo číst pozpátku od jediného konce.
    const end = !sign && k % 4 === 1;
    shelves.push({ at: at[k], ...(sign ? {} : { char: pick(rng, [...'ABDEIKLMNOPRSTUVZ']) }), ...(end ? {} : { next: pick(rng, at.filter((a) => a !== at[k])) }) });
  }
  return {
    mode: 'walk',
    say: signs
      ? tr`Začni na polici ${toHex(at[0], 2)}. Někde písmeno není, jen odkaz dál. Přečti slovo.`
      : tr`Začni na polici ${toHex(at[0], 2)}. Vedle písmene leží číslo další police. Jdi po nich a přečti slovo.`,
    shelves: shelves.sort((a, b) => a.at - b.at),
    start: at[0],
  };
}
/** Vložit písmeno do slova: stačí přepsat jediný odkaz. */
export function insertTask(rng: Rng, [from, to]: readonly string[], at: number): ChoiceTask {
  const [a, b, c, fresh] = shuffled(rng, Array.from({ length: 0xf0 }, (_, k) => k + 0x10)).slice(0, 4);
  const name = (n: number): string => toHex(n, 2);
  const options = [
    { label: tr`Odkaz na polici ${name(b)}`, why: tr`Police ${name(b)} posílá na ${name(c)} správně. Nové písmeno patří před ni.` },
    { label: 'Všechna písmena posunout o polici dál', why: 'Písmena mohou zůstat, kde jsou. Pořadí určují odkazy, ne místo na polici.' },
    { label: tr`Odkaz na nové polici ${name(fresh)}`, why: tr`Ten už míří správně na ${name(b)}. Jen na polici ${name(fresh)} zatím nikdo neposílá.` },
  ];
  options.splice(at, 0, { label: tr`Odkaz na polici ${name(a)}`, why: '' });
  return {
    mode: 'choice',
    say: tr`Z ${from} má být ${to}. Písmeno ${to[1]} už leží na nové polici ${name(fresh)}. Co stačí přepsat?`,
    show: { kind: 'shelves', shelves: [{ at: a, char: from[0], next: b }, { at: b, char: from[1], next: c }, { at: c, char: from[2] }, { at: fresh, char: to[1], next: b }] },
    options,
    correct: at,
    because: tr`Po písmenu ${from[0]} má přijít ${to[1]}. Police ${name(a)} tedy musí poslat na ${name(fresh)} a ta už posílá na ${name(b)}.`,
    hints: [
      'Pořadí písmen drží odkazy (ukazatele), ne místo na polici. Po kterém písmenu má přijít to nové?',
      'Čti nové slovo po odkazech od prvního písmene. Která police zatím posílá jinam, než má?',
    ],
  };
}
export const genV14 = (rng: Rng): MosaicConfig => {
  const [a, b] = shuffled(rng, WALK_WORDS);
  return { tasks: [walkShelves(rng, a), walkShelves(rng, b, 2), insertTask(rng, pick(rng, INSERTS), int(rng, 0, 3))] };
};

// --- V-15 Velká brána Archivu ---

/** Adresa, kterou dá opravená zpráva: levý glyf z prvních kruhů, pravý z druhých. */
export const GATE_ADDRESS = 0x5c;
/** Glyfy, které v adrese nejsou: pro kruhy ze zásoby. */
const OTHER_GLYPHS = GLYPHS.filter((g) => g !== GATE_ADDRESS >> 4 && g !== (GATE_ADDRESS & 15));
/** Dvoje kruhy bez ozvání; opravené dají adresu GATE_ADDRESS. Zkouška navíc (spare) adresu neopakuje. */
export const gateCircles = (flaws: readonly [number, number], spare: HealerTask[] = []): HealerConfig => ({
  tasks: [
    { ...findCrack('circles', circleData(GATE_ADDRESS >> 4), flaws[0], true), say: 'Adresa záznamu je poškozená a hlídači mlčí. Spočítej světla v kruzích a oprav její levý glyf.', retry: true },
    { ...findCrack('circles', circleData(GATE_ADDRESS & 15), flaws[1], true), say: 'Teď pravý glyf adresy.', retry: true },
  ],
  spare,
});
export const genV15Circles = (rng: Rng): HealerConfig =>
  gateCircles([int(rng, 0, 6), int(rng, 0, 6)], [findCrack('circles', circleData(pick(rng, OTHER_GLYPHS)), int(rng, 0, 6), true)]);
/** Cesta od opravené adresy: leží na ní slovo HLAS a tři odkazy. */
export const gateWalk = (rng: Rng): MosaicConfig => ({ tasks: [walkShelves(rng, tr('HLAS'), 3, GATE_ADDRESS)] });
/** Poslední slovo: strom ze čtyř písmen, na kterém pokaždé sedí jinak. */
export const gateTree = (letters: string, plant: PlantTask): MosaicConfig => ({
  tasks: [plant, { ...decodeWord(letters, tr('JSEM')), say: 'Poslední slovo záznamu je zapsané stromem, bez mezer. Přečti ho.' }],
});
export const genV15Tree = (rng: Rng): MosaicConfig => gateTree(shuffled(rng, [...tr('JSEM')]).join(''), drawPlant(rng, 5, true));

// --- Kvízy patra V ---

/** Velikost obrazu v oktávách. V-4 totéž učí úlohami, a tak ji kvíz nemá (HD-18); je tu pro pracovní list (DD-11). */
export function qPictureSize(rng: Rng): QuizQuestion {
  const size = pick(rng, [8, 16]);
  const depth = pick(rng, [2, 4]);
  const bits = size * size * depth;
  return make(
    tr`Obraz má ${size} × ${size} bodů a každý bod ${2 ** depth} ${plural(2 ** depth, 'odstín', 'odstíny', 'odstínů')}. Kolik oktáv zabere?`,
    bits / 8,
    [
      [bits, tr`${bits} je krystalů. Oktáva jich má osm.`],
      [(size * size) / 8, tr`Tolik by zabral obraz, kde má bod jediný krystal. ${2 ** depth} ${plural(2 ** depth, 'odstín chce', 'odstíny chtějí', 'odstínů chce')} ${depth} krystaly na bod.`],
      [(size * size * 2 ** depth) / 8, tr`Počet odstínů není počet krystalů. ${2 ** depth} odstínů rozliší už ${depth} krystaly.`],
      [(size * depth) / 8, tr`Bodů není ${size}, ale ${size} · ${size}. Řádků je stejně jako sloupců.`],
    ],
    tr`Kolik krystalů chce ${2 ** depth} ${plural(2 ** depth, 'odstín', 'odstíny', 'odstínů')}? A kolik je bodů?`,
    tr`${size} · ${size} = ${size * size} bodů po ${depth} krystalech je ${bits} krystalů, tedy ${bits} : 8 = ${bits / 8} oktáv.`,
  );
}

/** Krátký zápis řady písmen. V-6 totéž učí úlohami, a tak ho kvíz nemá (HD-18); je tu pro pracovní list (DD-11). */
export function qRunLength(rng: Rng): QuizQuestion {
  const [a, b, c] = until(() => [int(rng, 2, 9), int(rng, 2, 9), int(rng, 2, 9)], (n) => new Set(n).size === 3);
  const text = 'A'.repeat(a) + 'B'.repeat(b) + 'C'.repeat(c);
  return make(
    tr`Jak krátce zapíšeš ${text}? Vzor: AAAB je 3A1B.`,
    `${a}A${b}B${c}C`,
    [
      ['ABC', 'Počty se ztratily. Z ABC už původní řadu nikdo nevrátí.'],
      [`${b}A${a}B${c}C`, tr`A je za sebou ${a}, B ${b}. Počty jsou prohozené.`],
      [`${a + b + c}ABC`, 'Jen celková délka nestačí. Není z ní poznat, kde který úsek končí.'],
      [`${c}A${b}B${a}C`, 'Počty jdou v opačném pořadí. Zapisuj zleva.'],
    ],
    'Projdi řadu zleva a u každého úseku spočítej, kolik stejných písmen jde za sebou.',
    tr`${a}krát A, ${b}krát B a ${c}krát C. Zápis je kratší a řada se z něj dá vrátit přesně, komprese je bezztrátová.`,
  );
}

/** V-8: která přijatá oktáva je určitě poškozená (hlídač vlevo, lichý počet světel). */
export function qOddOctave(rng: Rng): QuizQuestion {
  const text = (cells: readonly number[]): string => `${cells.slice(0, 4).join('')} ${cells.slice(4).join('')}`;
  const count = (cells: readonly number[]): number => cells.reduce((n, c) => n + c, 0);
  const good = shuffled(rng, [...ABC]).slice(0, 4).map((c) => withGuards('row', letterCells(c)));
  const at = int(rng, 0, 7);
  const bad = good[0].map((c, k) => (k === at ? 1 - c : c));
  return make(
    'Přišly čtyři oktávy a v každé má svítit sudý počet krystalů. Která je určitě poškozená?',
    text(bad),
    good.slice(1).map((g) => [text(g), tr`Svítí v ní ${count(g)} ${plural(count(g), 'krystal', 'krystaly', 'krystalů')}, to je sudý počet. Hlídač mlčí.`] as const),
    'Spočítej v každé oktávě světla i s hlídačem.',
    tr`V oktávě ${text(bad)} svítí ${count(bad)} ${plural(count(bad), 'krystal', 'krystaly', 'krystalů')}, lichý počet. Něco se cestou převrátilo, nejspíš jediný krystal. Který, hlídač neřekne.`,
  );
}

/** V-9: kolik hlídačů chce kříž nad čtvercovou deskou. */
export function qCrossGuards(rng: Rng): QuizQuestion {
  const n = pick(rng, [5, 6, 8, 10]);
  return make(
    tr`Kolik hlídačů potřebuje kříž nad deskou, která má ${n} × ${n} bodů?`,
    2 * n,
    [
      [n, 'To jsou jen hlídači řádků. Sloupce potřebují vlastní.'],
      [n * n, 'Tolik je krystalů na desce. Hlídač stačí jeden na řádek a jeden na sloupec.'],
      [n + 1, 'Jeden hlídač na všechny sloupce by neřekl, ve kterém sloupci chyba je.'],
    ],
    'Kolik má deska řádků a kolik sloupců?',
    tr`${n} řádků a ${n} sloupců, tedy ${n} + ${n} = ${2 * n} hlídačů na ${n * n} krystalů.`,
  );
}

/** V-10: které místo se převrátilo, když se ozvou dané kruhy. */
export function qSyndrome(rng: Rng): QuizQuestion {
  const place = pick(rng, [3, 5, 6, 7]);
  const circles = [1, 2, 4].filter((w) => place & w);
  const list = circles.length === 3 ? tr('všechny tři kruhy, 1, 2 i 4') : tr`kruhy ${circles.join(tr(' a '))}`;
  const others = [3, 5, 6, 7].filter((p) => p !== place);
  const why = (p: number): string => {
    const missing = circles.find((w) => !(p & w));
    if (missing) return tr`Místo ${p} v kruhu ${missing} neleží, a ten se ozval.`;
    return tr`Místo ${p} leží i v kruhu ${[1, 2, 4].find((w) => p & w && !(place & w))}, a ten mlčí.`;
  };
  return make(
    tr`Ozvou se ${list}. Na kterém místě se krystal převrátil?`,
    place,
    others.map((p) => [p, why(p)] as const),
    'Sečti čísla kruhů, které se ozvaly.',
    tr`${circles.join(' + ')} = ${place}. Místo ${place} leží právě v kruzích, které se ozvaly.`,
  );
}

/** V-11: kolik oktáv zabere slovo podle UTF-8. */
export function qUtfSize(rng: Rng): QuizQuestion {
  const word = pick(rng, words(tr('řeka tráva měsíc hvězda kámen stříbro zvíře')));
  const letters = [...word].length;
  const size = bytesOf(word).length;
  const hooked = size - letters;
  return make(
    tr`Kolik oktáv zabere slovo ${word} podle UTF-8?`,
    size,
    [
      [letters, tr`Tolik má slovo písmen. Písmeno s háčkem nebo čárkou má ale oktávy dvě.`],
      [2 * letters, 'Dvě oktávy mají jen písmena s háčkem nebo čárkou. Ostatní zůstala u jedné.'],
      [size + 1, 'Odkaz a místo v knize jsou dohromady dvě oktávy, nic dalšího se nepřidává.'],
      [hooked, tr`Tolik je jen písmen s háčkem nebo čárkou. Ostatní také zabírají místo.`],
    ],
    'Kolik písmen má háček, čárku nebo kroužek? Ta mají dvě oktávy.',
    tr`${letters} ${plural(letters, 'písmeno', 'písmena', 'písmen')}, z toho ${hooked} se dvěma oktávami: ${letters} + ${hooked} = ${size}.`,
  );
}

/** V-14: adresa, nebo to, co na polici leží. */
export function qAddress(rng: Rng): QuizQuestion {
  const [a, b, c] = shuffled(rng, Array.from({ length: 0xf0 }, (_, k) => k + 0x10)).slice(0, 3).map((n) => toHex(n, 2));
  const [x, y] = shuffled(rng, [...'KLMRSTZ']);
  return make(
    tr`Na polici ${a} leží číslo ${b}. Na polici ${b} leží písmeno ${x} a na polici ${c} písmeno ${y}. Co najdeš, když z police ${a} půjdeš podle odkazu?`,
    tr`písmeno ${x}`,
    [
      [tr`číslo ${b}`, tr`Číslo ${b} leží na polici ${a}. Je to adresa: teprve na polici ${b} je, co hledáš.`],
      [tr`písmeno ${y}`, tr`Písmeno ${y} leží na polici ${c} a tam žádný odkaz nevede.`],
      [tr`číslo ${a}`, tr`${a} je adresa police, na které začínáš.`],
    ],
    tr`Kam posílá číslo na polici ${a}?`,
    tr`Číslo ${b} je tady adresa. Na polici ${b} leží písmeno ${x}.`,
  );
}

/** V-12: kolik krystalů zabere slovo zapsané kódy stromu. */
export function qCodeLength(rng: Rng): QuizQuestion {
  const [letters, words] = pick(rng, SMALL_TREES);
  const word = pick(rng, words);
  const len = (c: string): number => TREES.rebrik[letters.indexOf(c)].length;
  const total = [...word].reduce((n, c) => n + len(c), 0);
  return make(
    tr`Kódy jsou ${[...letters].map((c, k) => `${c} = ${TREES.rebrik[k]}`).join(', ')}. Kolik krystalů zabere slovo ${word}?`,
    total,
    [
      [word.length, tr`Tolik má slovo písmen. Jediný krystal má ale jen ${letters[0]}.`],
      [word.length * 2, 'Tolik by zabralo, kdyby mělo každé písmeno dva krystaly. Tady jsou kódy různě dlouhé.'],
      [word.length * 8, 'Tolik by zabralo v knize znaků, po celé oktávě na písmeno.'],
      [word.length * 3, 'Tři krystaly mají jen dvě nejdelší písmena.'],
    ],
    'Sečti délky kódů písmeno po písmenu.',
    tr`${[...word].map((c) => `${len(c)}`).join(' + ')} = ${total} krystalů. V knize znaků by jich bylo ${word.length} · 8 = ${word.length * 8}.`,
  );
}

/** V-13: hudba z CD, desetkrát větší než v telefonu. */
export function qCdMinutes(rng: Rng): QuizQuestion {
  const gb = pick(rng, [64, 128, 256, 512]);
  const total = gb * 100;
  return make(
    tr`Minuta hudby na CD má asi 10 MB. Kolik minut se vejde na disk ${gb} GB?`,
    tr`asi ${thousands(total)}`,
    [
      [tr`asi ${thousands(gb * 10_000)}`, tr`Tady se násobilo. Kolik desítek megabajtů se vejde do ${thousands(gb * 1000)} MB, je dělení.`],
      [tr`asi ${thousands(gb * 1000)}`, 'To platí pro zkrácenou hudbu, kde má minuta 1 MB. Hudba z CD je desetkrát větší.'],
      [tr`asi ${gb * 10}`, 'Gigabajt má tisíc megabajtů, ne sto.'],
    ],
    tr`Kolik megabajtů má disk ${gb} GB?`,
    tr`${gb} GB je ${thousands(gb * 1000)} MB a ${thousands(gb * 1000)} : 10 = ${thousands(total)}.`,
  );
}
