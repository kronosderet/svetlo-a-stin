/**
 * Zpěv slovy (Finále): jména rozkazů, výpočet úderu, ukázka kroku s důvodem a proč píseň nesedí. Čisté
 * funkce nad úlohou a stavem. Používají je archetypes/songGame.svelte.ts, ui/screens/level/songEvents.ts,
 * desky v ui/song/ a losované úlohy v content/generators6.ts.
 */
import {
  HEART_MAX,
  alternates,
  beatAt,
  cycleOf,
  differsAt,
  distance,
  falseLine,
  finalOf,
  heard,
  numberOf,
  opOf,
  orderSolution,
  run,
  shortSolution,
  songLength,
  songOn,
  strike,
  targetCode,
  wanted,
  type FixTask,
  type Op,
  type OwnTask,
  type ReturnTask,
  type Run,
  type ShortTask,
  type SongHint,
  type SongState,
  type SongTask,
  type TipTask,
} from '../../core/puzzles/song';
import { patternWords, toBinaryString, toHex } from '../../core/bits';
import { plural } from './text';
import { TIMES, tr } from '../../i18n';

/** Kniha rozkazů: jméno stroje, co udělá s pravým glyfem n a totéž zkráceně (na telefonu). */
export const BOOK: Record<Op, { name: string; what: string; short: string }> = {
  set: { name: tr('Vlož'), what: tr('Srdce drží n'), short: tr('Vlož n') },
  add: { name: tr('Přičti'), what: tr('přidá n'), short: tr('Přičti n') },
  double: { name: tr('Zdvoj'), what: tr('zdvojí, a to n-krát'), short: tr('Zdvoj n-krát') },
  halve: { name: tr('Rozpul'), what: tr('rozpůlí, a to n-krát'), short: tr('Rozpul n-krát') },
  flip: { name: tr('Výluka'), what: tr('převrátí krystaly, které v n svítí'), short: tr('Výluka n') },
  again: { name: tr('Znovu'), what: tr('píseň pokračuje řádkem n'), short: tr('Znovu od řádku n') },
  silence: { name: tr('Ticho'), what: tr('píseň končí'), short: tr('Ticho') },
};

const times = (n: number): string => (n === 1 ? '' : ` ${tr`${n}krát`}`);
/**
 * Rozkaz jménem: „Přičti 5“, „Zdvoj“, „Znovu od řádku 1“. Číslo je pravý glyf, u opakování obyčejné číslo.
 * known: rozkazy, které hráč už má v knize. Ostatní se nejmenují, ať Ticho neprozradí nic dřív než F-3.
 */
export function commandName(code: number, known?: readonly Op[]): string {
  const n = numberOf(code);
  const op = opOf(code);
  if (known && op && !known.includes(op)) return op === 'silence' ? tr('samý stín') : tr('v knize není');
  switch (opOf(code)) {
    case 'set':
      return tr`Vlož ${toHex(n)}`;
    case 'add':
      return tr`Přičti ${toHex(n)}`;
    case 'double':
      return `${tr('Zdvoj')}${times(n)}`;
    case 'halve':
      return `${tr('Rozpul')}${times(n)}`;
    case 'flip':
      return tr`Výluka ${toHex(n)}`;
    case 'again':
      return tr`Znovu od řádku ${n}`;
    case 'silence':
      return tr('Ticho');
    default:
      return tr('neznámý rozkaz');
  }
}

/** Co úder udělá, výpočtem: „6 + 5 = 11“, „13 + 5 = 18, vejde se jen 2“, „1101 ⊻ 1010 = 0111, tedy 7“. */
export function sum(code: number, from: number): string {
  const n = numberOf(code);
  const to = strike(code, from);
  switch (opOf(code)) {
    case 'set':
      return tr`Srdce bude držet ${n}, ať drží cokoli`;
    case 'add':
      return from + n > HEART_MAX ? tr`${from} + ${n} = ${from + n}, do čtyř krystalů se z toho vejde jen ${to}` : `${from} + ${n} = ${to}`;
    case 'double': {
      const whole = from * 2 ** n;
      return whole > HEART_MAX ? tr`${from} · ${2 ** n} = ${whole}, do čtyř krystalů se z toho vejde jen ${to}` : `${from} ${TIMES} ${2 ** n} = ${to}`;
    }
    case 'halve':
      return from % 2 ** n ? tr`${from} : ${2 ** n} = ${to}, zbytek vypadne` : tr`${from} : ${2 ** n} = ${to}`;
    case 'flip':
      return tr`${toBinaryString(from, 4)} ⊻ ${toBinaryString(n, 4)} = ${toBinaryString(to, 4)}, tedy ${to}`;
    default:
      return tr`Srdce drží dál ${to}`;
  }
}

/** Pravý glyf jako číslo: „5“, „F, tedy 15“. */
const glyphNumber = (code: number): string => (numberOf(code) > 9 ? tr`${toHex(numberOf(code))}, tedy ${numberOf(code)}` : String(numberOf(code)));

/** Srdce pro čtečku: „Srdce drží 7: stín, světlo, světlo, světlo.“ */
export const heartWords = (heart: number): string => tr`Srdce drží ${heart}: ${patternWords(heart, 4)}.`;
/** Oktáva pro čtečku a hlášky: „23, tedy 0010 0011“. */
export const octaveWords = (code: number): string => tr`${toHex(code, 2)}, tedy ${toBinaryString(code >> 4, 4)} ${toBinaryString(code & 15, 4)}`;

/** Co píseň zahraje, slovy: „3, 12, 15, 7“; u smyčky s dovětkem, že se opakuje. */
export function tuneWords(r: Run): string {
  const values = heard(Array.from({ length: songLength(r) }, (_, k) => beatAt(r, k)!));
  if (values.length === 0) return tr('nic');
  return r.back === null ? values.join(', ') : tr`${values.slice(0, 8).join(', ')} a tak dál`;
}

/** Krystal oktávy: ve které čtveřici je, co má čtveřice být a co s ním. */
function bitStep(code: number, h: { bit: number; on: boolean }): string {
  const left = h.bit > 3;
  const quad = toBinaryString(left ? code >> 4 : code & 15, 4);
  return tr`${left ? tr('Levá') : tr('Pravá')} čtveřice má být ${quad}. Zvýrazněný krystal ${h.on ? tr('rozsviť') : tr('zhasni')}.`;
}

/** Proč právě tahle oktáva (u úloh, kde ji hráč rozsvěcuje). */
function codeReason(task: SongTask, st: SongState, code: number): string {
  const name = commandName(code);
  const hex = toHex(code, 2);
  switch (task.mode) {
    case 'write':
      return tr`Srdce drží ${task.start} a má držet ${task.goal}. Vede tam třeba ${name}: ${sum(code, task.start)}. V knize je to ${hex}.`;
    case 'short':
      return tr`Všechny řádky dohromady udělají totéž co ${name}. V knize je to ${hex}.`;
    case 'fix':
      return tr`Řádek ${falseLine(task, st.lines) + 1} má být ${name}, v knize ${hex}.`;
    case 'return':
      return tr`Aby píseň začala od začátku, má poslední řádek být ${name}, v knize ${hex}.`;
    case 'own':
      return st.at === 0 ? tr`Ze samého stínu udělá samé světlo ${name}, v knize ${hex}, a příště zase naopak.` : tr`Píseň se má vrátit na začátek: ${name}, v knize ${hex}.`;
    default:
      return '';
  }
}

/** Co Srdce drží po písni z karet, které už leží. */
const soFar = (task: SongTask, st: SongState): number => finalOf(run(songOn(task, st) ?? []));

/** Ukázka kroku s důvodem: co se zvýrazněným prvkem a proč. */
export function songStep(task: SongTask, st: SongState, h: SongHint): string | null {
  if ('bit' in h) {
    const code = targetCode(task, st);
    return code === null ? null : `${codeReason(task, st, code)} ${bitStep(code, h)}`;
  }
  if ('beat' in h && task.mode === 'beat') {
    const code = task.lines[h.beat];
    const to = strike(code, st.heart);
    const left = distance(task.lines, to, task.goal);
    const then = left === 0 ? tr`To je číslo, které má Srdce držet.` : tr`Odtud je to na ${task.goal} už jen ${left} ${plural(left, 'úder', 'údery', 'úderů')}.`;
    return tr`Srdce drží ${st.heart}. ${sum(code, st.heart)}. ${then} Udeř zvýrazněný řádek ${commandName(code)}.`;
  }
  if ('tip' in h && task.mode === 'tip') {
    const op = opOf(task.code)!;
    return tr`Levý glyf ${toHex(task.code >> 4)} je v knize ${BOOK[op].name}, pravý je ${glyphNumber(task.code)}. ${sum(task.code, task.start)}. Nastav kotouč na ${h.tip}.`;
  }
  if ('line' in h) {
    if (task.mode !== 'fix') return tr`Řádek ${h.line + 1} ještě nesedí. Dotkni se zvýrazněného řádku a přepiš jeho oktávu.`;
    const got = run(st.lines).beats[h.line];
    const want = wanted(task)[h.line];
    return tr`${h.line ? tr`Do řádku ${h.line} zní všechno podle předpisu.` : tr('Falešný je hned první řádek.')} Řádek ${h.line + 1} má znít ${want}, zní ${got?.rings ? got.heart : tr('nic')}. Dotkni se zvýrazněného řádku.`;
  }
  if ('card' in h && task.mode === 'order') {
    const code = task.cards[h.card];
    const from = soFar(task, st);
    const to = strike(code, from);
    const why = st.picks.length + 1 === task.slots ? tr('Na tom má píseň skončit.') : tr`Přes ${to} vede cesta k ${task.goal}.`;
    return tr`Srdce teď drží ${from}. ${sum(code, from)}. ${why} Dotkni se zvýrazněné karty ${commandName(code)}.`;
  }
  if ('slot' in h && task.mode === 'order') {
    return tr`Na řádku ${h.slot + 1} má být ${commandName(task.cards[orderSolution(task)[h.slot]])}, jinak se k ${task.goal} nedojde. Dotkni se zvýrazněného řádku a karta se vrátí.`;
  }
  if ('add' in h) return tr('Jeden řádek nestačí: první krystaly převrátí, druhý píseň vrátí na začátek. Přidej řádek.');
  if ('drop' in h) return tr('Stačí dva řádky: první krystaly převrátí, druhý píseň vrátí na začátek. Uber řádek.');
  if ('shorter' in h) return tr('Píseň sedí, jde to ale i na dva řádky. Dotkni se Zkusit kratší.');
  if ('play' in h) return tr('Nejdřív píseň poslouchej až do konce. Dotkni se Zpívej.');
  if ('option' in h && task.mode === 'why') return tr`${task.because} Dotkni se zvýrazněné možnosti.`;
  return null;
}

/** Popisek tlačítka, které desku vyhodnotí. */
export function singLabel(task: SongTask): string {
  if (task.mode === 'tip' || task.mode === 'write') return tr('Udeř');
  return task.mode === 'short' ? tr('Porovnej') : tr('Zpívej');
}

/** Deska sedí a zbývá ji vyhodnotit. */
export function songSettled(task: SongTask): string {
  if (task.mode === 'tip') return tr('Kotouč ukazuje správné číslo. Stačí udeřit.');
  if (task.mode === 'write') return tr('Rozkaz sedí. Stačí udeřit.');
  if (task.mode === 'short') return tr('Rozkaz sedí. Stačí porovnat.');
  return tr('Píseň sedí. Stačí zazpívat.');
}

/** Rozkaz, který Srdce v téhle chvíli neudělá: neznámý glyf, Ticho, nebo návrat tam, kde ještě nejsou řádky. */
function deadCommand(code: number): string | null {
  const op = opOf(code);
  if (op === 'silence') return tr('Oktáva je samý stín a Srdce s ní nic neudělá. Rozsviť rozkaz podle knihy.');
  if (op === null || op === 'again') return tr`Levý glyf ${toHex(code >> 4)} v knize rozkazů nestojí. Vyber některý, který v ní je.`;
  return null;
}

/**
 * Špatně přečtený rozkaz. Typický omyl dostane vlastní větu: „Zdvoj 2krát“ čtené jako krát 2 a Výluka
 * počítaná jako sčítání; u přetečení věta řekne, kde se hodnota ztratila. Ostatním se zopakuje, co stojí v knize.
 */
function tipWrong(task: TipTask, tip: number): string {
  const { code, start } = task;
  const n = numberOf(code);
  const op = opOf(code)!;
  if ((op === 'double' || op === 'halve') && n === 2) {
    const steps = [0, 1, 2].map((k) => (op === 'double' ? start * 2 ** k : start >> k));
    const spill = steps[2] > HEART_MAX ? ` ${tr('Co se nevejde, přeteče.')}` : '';
    return tr`${commandName(code)} znamená dvakrát po sobě: ${steps[0]}, ${steps[1]}, ${steps[2]}.` + spill;
  }
  if (op === 'flip' && (tip === start + n || tip === ((start + n) & HEART_MAX))) {
    return tr`Výluka nesčítá, převrací krystaly: ${toBinaryString(start, 4)} podle ${toBinaryString(n, 4)}. Se světlem se krystal převrátí, se stínem zůstane.`;
  }
  const whole = op === 'add' ? start + n : op === 'double' ? start * 2 ** n : 0;
  if (whole > HEART_MAX) return tr`${commandName(code)}: vyjde ${whole}, a to se do čtyř krystalů nevejde. Co přeteče, je pryč.`;
  return tr`Levý glyf ${toHex(code >> 4)} je ${BOOK[op].name}, pravý ${glyphNumber(code)}. Srdce drží ${start} a ${tip} z toho nevyjde.`;
}

/** Zápis rozkazu: co by udělal ten rozsvícený. */
function writeWrong(start: number, goal: number, code: number): string {
  return deadCommand(code) ?? tr`${commandName(code)}: ${sum(code, start)}. Srdce má ale držet ${goal}.`;
}

/** Jeden řádek místo více: první začátek, od kterého vyjde něco jiného. */
export function shortWrong(task: ShortTask, code: number): string {
  const dead = deadCommand(code);
  if (dead) return dead;
  const s = differsAt(task.lines, code) ?? 0;
  return tr`Když Srdce začne na ${s}, dlouhá píseň skončí na ${finalOf(run(task.lines, s), s)}, tvůj řádek na ${strike(code, s)}. Musí to vyjít stejně od každého čísla.`;
}

/**
 * Rozkaz, který Srdce v písni nezná: řádek, na kterém opravdu přestalo (i po skoku). Kdo už má v knize Ticho
 * (F-3), najde tam levý glyf 0, proto má 01 až 0F vlastní větu.
 */
function unknownLine(lines: readonly number[], r: Run, knowsSilence = false): string {
  const at = r.stop ?? 0;
  const code = lines[at] ?? 0;
  if (knowsSilence && code >> 4 === 0) return tr`Na řádku ${at + 1} je ${toHex(code, 2)}. Ticho je jen 00, tenhle rozkaz Srdce nezná a přestane tam.`;
  return tr`Na řádku ${at + 1} je ${toHex(code, 2)} a levý glyf ${toHex(code >> 4)} v knize nestojí. Srdce tam přestane.`;
}

/** Píseň skočila na řádek, který nemá: číslo řádku, jinak null. */
function pastEnd(lines: readonly number[], r: Run): number | null {
  const last = r.beats[r.beats.length - 1];
  return r.end === 'silence' && last && !last.rings && lines[r.stop ?? 0] === undefined ? numberOf(last.code) : null;
}

function fixWrong(task: FixTask, st: SongState): string {
  const k = falseLine(task, st.lines);
  const r = run(st.lines);
  if (r.end === 'unknown' && !r.beats[k]) return unknownLine(st.lines, r);
  const got = r.beats[k];
  return tr`Píseň se s předpisem rozchází na řádku ${k + 1}: má znít ${wanted(task)[k]}, zní ${got?.rings ? got.heart : tr('nic')}.`;
}

/** Návrat: píseň zase skončila, nebo se vrací na špatné místo. */
function returnWrong(task: ReturnTask, st: SongState): string {
  const r = run(st.lines);
  const last = st.lines[st.lines.length - 1];
  if (r.end === 'unknown') return unknownLine(st.lines, r, true);
  if (last === 0) return tr('Na posledním řádku je pořád Ticho. Místo něj má stát rozkaz, který píseň vrátí.');
  if (opOf(last) !== 'again') return tr`Za posledním řádkem je prázdná police a na ní Ticho. Píseň musí na posledním řádku skočit zpátky, tedy Znovu.`;
  const to = numberOf(last);
  if (r.end === 'silence') return tr`Řádek ${to} píseň nemá. Je tam prázdná police, a tedy Ticho.`;
  if (to === st.lines.length) return tr`Řádek ${to} se vrací na řádek ${to}, tedy na totéž místo. Srdce drží ${finalOf(r)} a nic nového nezazní.`;
  return tr`Od řádku ${to} Srdce nezačíná znovu, pokračuje od ${task.want[task.want.length - 1]}. Zdvojení přeteče a dál zní jen 0.`;
}

function ownWrong(_task: OwnTask, st: SongState): string {
  const r = run(st.lines);
  if (r.end === 'unknown') return unknownLine(st.lines, r, true);
  const tune = tuneWords(r);
  if (r.beats.length === 0) return tr('Hned první řádek je Ticho, takže nic nezazní.');
  const gone = pastEnd(st.lines, r);
  if (gone !== null) return tr`Řádek ${gone} píseň nemá. Je tam prázdná police, a tedy Ticho.`;
  if (r.end === 'silence') return tr`Zní ${tune} a pak je Ticho. Aby píseň neskončila, některý řádek ji musí vrátit.`;
  if (cycleOf(r).length === 0) return tr('Píseň se točí na místě a nic nezní. Mezi návraty musí být rozkaz, který něco změní.');
  return tr`Zní ${tune}. Střídat se má samé světlo a samý stín, tedy ${HEART_MAX} a 0.`;
}

/** Proč Srdce desku nepřijalo. */
export function songWrong(task: SongTask, st: SongState): string {
  switch (task.mode) {
    case 'tip':
      return tipWrong(task, st.tip);
    case 'write':
      return writeWrong(task.start, task.goal, st.lines[0]);
    case 'short':
      return shortWrong(task, st.lines[0]);
    case 'order':
      return tr`Zní ${tuneWords(run(songOn(task, st)!))}. Píseň má skončit na ${task.goal}.`;
    case 'fix':
      return fixWrong(task, st);
    case 'return':
      return returnWrong(task, st);
    case 'own':
      return ownWrong(task, st);
    default:
      return '';
  }
}

/** Vlastní píseň sedí, ale jde kratší: Echo pochválí a naznačí, že se dá hledat dál. */
export function songOffer(count: number): string {
  const length = count === 3 ? tr('Tři řádky.') : count === 4 ? tr('Čtyři řádky.') : tr('Pět řádků.');
  return tr`Srdce zpívá. ${length} Lumenité by hledali dál.`;
}

/** Čím splněná úloha skončila, pro čtečku; lines = píseň, která zazněla. */
export function songResult(task: SongTask, lines: readonly number[] | null): string {
  switch (task.mode) {
    case 'tip':
      return `${commandName(task.code)}: ${sum(task.code, task.start)}.`;
    case 'write':
      return tr`Všechny rozkazy vedou k ${task.goal}.`;
    // Co Srdce drží, už řekla událost úderu: čtečka by to slyšela dvakrát.
    case 'beat':
    case 'why':
      return '';
    case 'short':
      return tr`Místo celé písně stačí ${commandName(shortSolution(task))}.`;
    default:
      return tr`Zní ${tuneWords(run(lines ?? []))}.`;
  }
}

/** Vlastní píseň ve volné hře: kolik má oktáv a jestli skončí. */
export function songSize(lines: readonly number[]): string {
  const r = run(lines);
  const octaves = `${lines.length} ${plural(lines.length, 'oktáva', 'oktávy', 'oktáv')}`;
  if (r.end === 'loop') return alternates(r) ? tr`${octaves}, nikdy neskončí a střídá světlo a stín` : tr`${octaves}, nikdy neskončí`;
  const n = heard(r.beats).length;
  return tr`${octaves}, utichne po ${n} ${plural(n, 'úderu', 'úderech', 'úderech')}`;
}
