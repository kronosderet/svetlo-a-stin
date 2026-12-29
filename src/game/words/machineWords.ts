/**
 * Dílna slovy: odkud světlo teče, kde sedí točitý kámen, co ukazují lampy a co Zkouška našla.
 * Používá je čtečka obrazovky, hlášení po pootočení, hláška po chybě i ukázka kroku
 * (archetypes/machineGame.svelte.ts, ui/screens/level/machineEvents.ts, ui/machine/*.svelte).
 */
import { ARITY, rowCount, type Rune } from '../../core/logic';
import {
  LIGHT,
  PARTS,
  SHADOW,
  inputOn,
  numberValue,
  socketKey,
  sourceOf,
  stoneNo,
  type Failure,
  type Machine,
  type MachineHint,
  type MachineTask,
  type PartKind,
} from '../../core/puzzles/machine';
import { RUNE_NAME, RUNE_RULE } from '../../content/runes';
import { inNum, plural } from './text';
import { tr } from '../../i18n';

/** Jméno vstupu, jak ho hráč vidí na desce (popisek, jinak id). */
export const inputName = (m: Machine, id: string): string => m.inputs.find((i) => i.id === id)?.label ?? id;
/** Jméno lampy, jak ho hráč vidí na desce (popisek, jinak id). */
export const lampName = (m: Machine, id: string): string => m.lamps.find((l) => l.id === id)?.label ?? id;

/** Součástky ve 2. pádě: „z výstupu P úplné sčítačky 4“. */
const PART_OF: Record<PartKind, string> = {
  half: tr('poloviční sčítačky'),
  full: tr('úplné sčítačky'),
  mux: tr('výhybky'),
  dec: tr('rozdělovače'),
  latch: tr('ozvěny'),
  flip: tr('ozvěny s tepem'),
};

/** Váha krystalu nebo lampy, která patří k číslu (jinak null). */
export function weightIn(m: Machine, id: string): number | null {
  for (const g of m.numbers ?? []) {
    const i = g.bits.indexOf(id);
    if (i >= 0 && g.bits.length > 1) return 2 ** (g.bits.length - 1 - i);
  }
  return null;
}

/** Odkud světlo teče, i s předložkou: „ze vstupu A s váhou 2“, „z výstupu P úplné sčítačky 4“. */
export function fromWords(m: Machine, src: string): string {
  if (src === SHADOW) return tr('ze stálého stínu');
  if (src === LIGHT) return tr('ze stálého světla');
  if (m.inputs.some((i) => i.id === src)) {
    const w = weightIn(m, src);
    return tr`ze vstupu ${inputName(m, src)}${w ? tr` s váhou ${w}` : ''}`;
  }
  const [id, out] = src.split('.');
  const g = m.nodes.find((x) => x.id === id);
  const k = stoneNo(m, id);
  if (g?.part) return out ? tr`z výstupu ${out} ${PART_OF[g.part]} ${k}` : tr`z ${PART_OF[g.part]} ${k}`;
  return tr`z kamene ${k}`;
}

/** Kolíky výhybky slovy (deska je značí ○ a ●): „u vstupu pro stín voliče výhybky 5“. */
const PIN_WORDS: Record<string, string> = { '○': tr('pro stín voliče'), '●': tr('pro světlo voliče') };

/**
 * Odkud světlo teče, u kamene s runou i s důvodem: co runa v tom kameni počítá.
 * „z kamene 1, kde Obraceč obrací světlo ze vstupu A s váhou 2“, „z kamene 3, kde Pouto počítá A₁ × B₂“.
 */
export function fromWhyWords(m: Machine, src: string, runes: Record<string, Rune>, wires: Record<string, string>): string {
  const from = fromWords(m, src);
  const g = m.nodes.find((n) => n.id === src);
  const rune = g && !g.part ? (g.rune ?? runes[g.id]) : undefined;
  if (!g || !rune) return from;
  if (g.note) return tr`${from}, kde ${RUNE_NAME[rune]} počítá ${g.note}`;
  const ins = g.in.slice(0, ARITY[rune]).map((p, k) => {
    const s = sourceOf(p, socketKey(g.id, k), wires);
    return s === null ? tr('z točitého kamene') : fromWords(m, s);
  });
  return rune === 'not' ? tr`${from}, kde Obraceč obrací světlo ${ins[0]}` : tr`${from}, kde ${RUNE_NAME[rune]} bere světlo ${ins.join(tr(' a '))}`;
}

/**
 * Ukázka kroku při stavbě slovy: jaká runa patří do zvýrazněného kamene a proč, kam natočit
 * točitý kámen a co z toho místa teče, nebo že je stroj hotový a zbývá Zkouška. Místo se jmenuje
 * (číslo kamene, seatWords), ať ho najde i čtečka: zvýraznění je jen pro oko (H-IV-14).
 */
export function buildStepWords(m: Machine, h: MachineHint | null, runes: Record<string, Rune>, wires: Record<string, string>): string | null {
  if (!h) return tr('Stroj je hotový. Spusť Zkoušku.');
  if ('node' in h) return tr`Do zvýrazněného kamene ${stoneNo(m, h.node)} patří ${RUNE_NAME[h.rune]}: ${RUNE_RULE[h.rune]}.`;
  if ('socket' in h) {
    // „u kamene 3, horní vstup“ má čárku uvnitř: vsuvka se uzavře druhou čárkou.
    const seat = seatWords(m, h.socket);
    return tr`Zvýrazněný točitý kámen ${seat}${seat.includes(',') ? ',' : ''} natoč tak, aby světlo teklo ${fromWhyWords(m, h.source, runes, wires)}.`;
  }
  return null;
}

/** Krystal vstupu slovy: „krystal A“, u krystalu, který patří k číslu, i s váhou („krystal D s váhou 4“). */
export function crystalWords(m: Machine, index: number): string {
  const inp = m.inputs[index];
  const w = weightIn(m, inp.id);
  return tr`krystal ${inputName(m, inp.id)}${w ? tr` s váhou ${w}` : ''}`;
}

/**
 * Ukázka kroku při zkoumání a v cílech slovy (místo obecné třetí nápovědy): který krystal
 * přepnout, nebo udeřit tepem, a proč. why: 'new' přepnutí dá novou kombinaci, 'toward' je
 * krok k nevyzkoušené kombinaci (žádný soused nový není), 'goal' krok k cíli.
 */
export function moveStepWords(m: Machine, h: MachineHint | null, why: 'new' | 'toward' | 'goal'): string | null {
  if (!h) return null;
  if ('pulse' in h) return tr('Další krok k cíli: udeř tepem (tlačítko Tep).');
  if (!('input' in h)) return null;
  const crystal = crystalWords(m, h.input);
  if (why === 'goal') return tr`Další krok k cíli: přepni ${crystal}.`;
  return why === 'new' ? tr`Přepni ${crystal}. Tak vznikne nová kombinace.` : tr`Přepni ${crystal}. Je to krok k nevyzkoušené kombinaci.`;
}

/** Kde točitý kámen sedí: „u vstupu P úplné sčítačky 2“, „u kamene 3, horní vstup“, „u lampy Q“. */
export function seatWords(m: Machine, key: string): string {
  if (key.startsWith('lamp:')) return tr`u lampy ${lampName(m, key.slice(5))}`;
  const [id, at] = key.split(':');
  const k = Number(at);
  const g = m.nodes.find((x) => x.id === id);
  if (!g) return '';
  const n = stoneNo(m, id);
  if (g.part) {
    const pin = PARTS[g.part].ins[k];
    return tr`u vstupu ${PIN_WORDS[pin] ?? pin} ${PART_OF[g.part]} ${n}`;
  }
  if (g.in.filter((p) => Array.isArray(p)).length < 2) return tr`u kamene ${n}`;
  const side = g.turn === 'down' ? (k === 0 ? tr('levý') : tr('pravý')) : k === 0 ? tr('horní') : tr('dolní');
  return tr`u kamene ${n}, ${side} vstup`;
}

/** Co ukazují lampy: u čísel jejich hodnota, jinak lampa po lampě. */
export function lampsWords(m: Machine, lamps: Record<string, number | null>): string {
  const groups = (m.numbers ?? []).filter((g) => g.bits.every((b) => b in lamps));
  const inGroups = new Set(groups.flatMap((g) => g.bits));
  const parts = groups.map((g) => `${g.label} ${numberValue(g, (id) => lamps[id])}`);
  for (const l of m.lamps) if (!inGroups.has(l.id)) parts.push(tr`lampa ${l.label} ${lamps[l.id] ? tr('svítí') : tr('mlčí')}`);
  return parts.join(', ');
}

/**
 * Co lampy v kroku zkoušky opravdu ukázaly proti tomu, co zkouška čeká (jen to, co nesedí):
 * „lampa Q mlčí, má svítit“, u čísla „lampy ukazují 3, mají ukázat 4“.
 */
export function shownWords(m: Machine, expect: Record<string, number>, shown: Record<string, number | null>): string {
  const on = (id: string) => (shown[id] ? 1 : 0);
  const groups = (m.numbers ?? []).filter((g) => g.bits.length > 1 && g.bits.every((b) => b in expect));
  const inGroups = new Set(groups.flatMap((g) => g.bits));
  const parts = groups
    .filter((g) => g.bits.some((b) => on(b) !== expect[b]))
    .map((g) => {
      const what = tr`lampy ukazují ${numberValue(g, on)}, mají ukázat ${numberValue(g, (id) => expect[id])}`;
      return groups.length > 1 ? `${g.label}: ${what}` : what;
    });
  for (const id of Object.keys(expect))
    if (!inGroups.has(id) && on(id) !== expect[id]) parts.push(tr`lampa ${lampName(m, id)} ${on(id) ? tr('svítí') : tr('mlčí')}, má ${expect[id] ? tr('svítit') : tr('mlčet')}`);
  return parts.join('; ');
}

/** Řádek vstupů slovy: čísla hodnotou, ostatní vstupy světlo nebo stín. */
export function rowWords(m: Machine, row: number): string {
  const groups = (m.numbers ?? []).filter((g) => g.bits.every((b) => m.inputs.some((i) => i.id === b)));
  const inGroups = new Set(groups.flatMap((g) => g.bits));
  const parts = groups.map((g) => `${g.label} = ${numberValue(g, (id) => inputOn(m, row, id))}`);
  for (const inp of m.inputs)
    if (!inGroups.has(inp.id)) parts.push(`${inputName(m, inp.id)} ${inputOn(m, row, inp.id) ? tr('světlo') : tr('stín')}`);
  return parts.join(', ');
}

/** Nová kombinace při zkoumání: vstupy i lampy (čtečka jinak výsledek neuslyší), a kolik je vyzkoušeno. */
export function triedWords(m: Machine, row: number, lamps: Record<string, number | null>, count: number): string {
  return tr`Nová kombinace: ${rowWords(m, row)}, ${lampsWords(m, lamps)}. Vyzkoušeno ${count} z ${rowCount(m.inputs.length)}.`;
}

/** Hláška po Zkoušce, která neprošla: kde se stroj spletl a jak to místo najít. */
export function failureWords(task: MachineTask, f: Failure): string {
  const m = task.machine;
  const n = m.inputs.length;
  if (f.empty) return tr('Některý kámen je prázdný nebo točitý kámen nenastavený. Tudy světlo neproteče.');
  if (task.script) {
    // Výsledek kroku k závisí na všech krocích před ním: projít se musí od zhasnuté paměti.
    const k = f.at + 1;
    const steps = k === 1 ? tr('1. krok') : tr`kroky 1 až ${k}`;
    // Počítadlo hvězd nemá žádný vstup: kroky se dají projít jen tepem.
    const by = !m.nodes.some((g) => g.part === 'flip') ? tr('vstupy') : n ? tr('vstupy i tepem') : tr('tepem');
    const shown = shownWords(m, task.script[f.at].expect, f.shown) || tr('lampy nesvítí správně');
    return tr`Zkouška se zastavila ${inNum(k)} ${k}. kroku: ${shown}. Od zhasnuté paměti projdi ${steps} ${by} a sleduj, kudy světlo teče. Paměť zhasne tlačítko Od tmy.`;
  }
  if (rowCount(n) > 8) return tr`Stroj se splete u ${rowWords(m, f.at)}. Nastav ty vstupy a sleduj, kudy světlo teče.`;
  // Deska označí jen první chybný řádek. Hláška ho jmenuje, ať je jasné, podle čeho vstupy nastavit.
  const k = f.count;
  const rows = tr`${inNum(k)} ${k} ${plural(k, 'řádku', 'řádcích', 'řádcích')} desky`;
  const where = k === 1 ? `${rows}: ${rowWords(m, f.at)}` : tr`${rows}. První je označený: ${rowWords(m, f.at)}`;
  return tr`${m.lamps.length > 1 ? tr('Lampy nesvítí') : tr('Lampa nesvítí')} správně ${where}. Nastav ty vstupy a sleduj, kudy světlo teče.`;
}
