/**
 * Ukázka kroku s důvodem: vedle zvýrazněného krystalu, páky nebo řádku jedna věta, proč právě
 * tenhle krok. Ze slepého klikání se tak stane ukázkový příklad („Žádáno 13. Váha 8 se vejde…“).
 * Čisté funkce nad stavem hádanky; texty bez zájmen bez předmětu („rozsviť ho“).
 * Ukázky volají herní třídy v archetypes/ (stepHint). Je tu i pár hlášení pro čtečku a Echo
 * u Brány, Desky zákona a Přílivu (rowWords, deskRowWords, inputWords, gateWrongWords…), která
 * používají desky v ui/ a překladače událostí ui/screens/level/*Events.ts.
 */
import { charName } from '../../core/ascii';
import { isBitSet, maxValue } from '../../core/bits';
import { ARITY, inputBit, runeTable, type Rune } from '../../core/logic';
import { evaluate, sourcesOf, type Circuit } from '../../core/puzzles/gate';
import { applyOp, type TideConfig, type TideOp, type TideState, bestOp, bestTip, currentTarget, divisorOf, halvings, pathFits, taskLimit, taskStart } from '../../core/puzzles/tide';
import type { MaskTask } from '../../core/puzzles/mask';
import { RUNE_NAME, RUNE_RULE } from '../../content/runes';
import { inNum, plural, upFirst, withNum } from './text';
import { tr } from '../../i18n';

/** Zápis čísla krystaly (Oltář, zápis Nápisu): kolik zbývá po těžších krystalech a vejde se váha? */
export function valueStep(target: number, bit: number, needed: boolean): string {
  const w = 2 ** bit;
  const above = Math.floor(target / (2 * w)) * (2 * w);
  const rest = target - above;
  const head = above ? tr`Žádáno ${target}. Těžší krystaly dají ${above}, zbývá ${rest}.` : tr`Žádáno ${target}.`;
  return needed ? tr`${head} Váha ${w} se do toho vejde: zvýrazněný krystal rozsviť.` : tr`${head} Váha ${w} je víc: zvýrazněný krystal zhasni.`;
}

/** Čtení nápisu na desítkových kotoučích: váhy svítících krystalů. Součet nechá na hráči (glyfy čte glyphStep). */
export function readStep(value: number, bits: number): string {
  const out: number[] = [];
  for (let i = bits - 1; i >= 0; i--) if (isBitSet(value, i)) out.push(2 ** i);
  return tr`Sečti váhy svítících krystalů: ${out.length ? out.join(' + ') : '0'}.`;
}

/**
 * Plynoucí nápis (čtení zleva, Hornerovo schéma), jeden krok na krystal: prev = váha, která
 * zapadla naposledy (před prvním krystalem 0), on = nový krystal svítí. Nový krystal přibude
 * vpravo, starší se posunou o místo doleva, a tak se jejich váha zdvojí.
 */
export function streamStep(prev: number, on: boolean): string {
  const next = 2 * prev + (on ? 1 : 0);
  if (prev === 0) {
    return on ? tr('Zatím přišel jediný krystal. Je nejpravější a svítí, váží tedy 1: nastav 1.') : tr('Zatím přišel jediný krystal a je to stín, neváží nic: nastav 0.');
  }
  return on
    ? tr`Zdvoj ${prev} na ${2 * prev} a přičti nový krystal: nastav ${next}.`
    : tr`Zdvoj ${prev} na ${2 * prev}. Nový krystal je stín a nic nepřidá: nastav ${next}.`;
}

/** Strany glyfu podle krystalu ve čtveřici: horní 8, pravá 4, dolní 2, levá 1. */
const GLYPH_SIDE = [tr('levá'), tr('dolní'), tr('pravá'), tr('horní')];

/** Výčet „8, 4 a 1“. */
const listWords = (items: (string | number)[]): string =>
  items.length < 2 ? items.join('') : tr`${items.slice(0, -1).join(', ')} a ${items[items.length - 1]}`;

/** Čtveřice jako glyf: svítící strany a jejich váhy, od horní strany. */
function glyphParts(n: number): { sides: string; weights: number[] } {
  const on = [3, 2, 1, 0].filter((i) => isBitSet(n, i));
  const names = on.map((i) => GLYPH_SIDE[i]);
  const sides =
    names.length === 0 ? tr('žádná strana')
    : names.length === 4 ? tr('všechny čtyři strany')
    : names.length === 1 ? tr`${names[0]} strana`
    : tr`${names.slice(0, -1).join(', ')} a ${names[names.length - 1]} strana`;
  return { sides, weights: on.map((i) => 2 ** i) };
}

/** Glyf šestnáctkově (0–9, A–F), u dvojznaku dva znaky. */
const hexOf = (v: number, digits = 1): string => v.toString(16).toUpperCase().padStart(digits, '0');

/**
 * Glyfy (Řeč glyfů, Dvojznak): ukázka kroku po čtveřicích, s vahami 8, 4, 2, 1 uvnitř glyfu.
 * Čtení: které strany glyfu svítí, glyf na kotouči najde hráč. Zápis (write = zvýrazněný krystal):
 * „Žádáno A5. Levý glyf A je 10 = 8 + 2. Váha 8 do glyfu patří…“, bez desítkové hodnoty dvojznaku.
 */
export function glyphStep(value: number, bits: number, write?: { bit: number; needed: boolean; head?: string }): string {
  const pair = bits === 8;
  if (!write) {
    if (pair) {
      const half = (n: number, at: string) => {
        const g = glyphParts(n);
        return g.weights.length ? tr`${at} svítí ${g.sides} (${listWords(g.weights)})` : tr`${at} nesvítí nic`;
      };
      return tr`Každá čtveřice je jeden glyf. ${half(value >>> 4, tr('Vlevo'))}, ${half(value & 15, tr('vpravo'))}. Takové glyfy nastav na kotoučích.`;
    }
    const g = glyphParts(value);
    const n = g.weights.length;
    const lit =
      n === 0 ? tr('Nesvítí žádný krystal')
      : n === 1 ? tr`Svítí krystal s váhou ${g.weights[0]}`
      : n === 4 ? tr('Svítí všechny čtyři krystaly')
      : tr`Svítí krystaly s vahami ${listWords(g.weights)}`;
    return tr`${lit}, na glyfu tedy ${g.sides}. Takový glyf nastav na kotouči.`;
  }
  const glyph = pair && write.bit < 4 ? value & 15 : pair ? value >>> 4 : value;
  const hex = hexOf(glyph);
  const weights = glyphParts(glyph).weights;
  const parts = weights.length === 0 ? tr('prázdný') : weights.length === 1 ? tr`jen váha ${glyph}` : `${glyph >= 10 && pair ? `${glyph} = ` : ''}${weights.join(' + ')}`;
  const head = pair
    ? tr`${write.head ?? tr`Žádáno ${hexOf(value, 2)}.`} ${write.bit < 4 ? tr('Pravý') : tr('Levý')} glyf ${hex} je ${parts}.`
    : tr`Žádáno ${hex}${glyph >= 10 ? ` (${glyph})` : ''}. Glyf ${hex} je ${parts}.`;
  const w = 2 ** (write.bit % 4);
  return write.needed ? tr`${head} Váha ${w} do glyfu patří: zvýrazněný krystal rozsviť.` : tr`${head} Váha ${w} do glyfu nepatří: zvýrazněný krystal zhasni.`;
}

/**
 * Kniha znaků (V-2), zápis znaku: kde v knize stojí a který krystal chybí. Změna písmene (task.from)
 * řekne, co se v oktávě liší: velké a malé písmeno jen levým glyfem. head = kde znak stojí, když je
 * knih víc (bookHead v inscriptionWords.ts).
 */
export function bookStep(task: { value: number; from?: number }, bit: number, needed: boolean, head?: string): string {
  const [row, column] = [hexOf(task.value >>> 4), hexOf(task.value & 15)];
  if (task.from !== undefined && bit >= 4 && ((task.from ^ task.value) & 15) === 0) {
    const old = task.from >>> 4;
    const head = tr`Levý glyf se změní ${withNum(old) === 'se' ? 'ze' : 'z'} ${hexOf(old)} na ${row}, pravý ${column} zůstane.`;
    const w = 2 ** (bit % 4);
    return needed ? tr`${head} Váha ${w} do glyfu patří: zvýrazněný krystal rozsviť.` : tr`${head} Váha ${w} do glyfu nepatří: zvýrazněný krystal zhasni.`;
  }
  return glyphStep(task.value, 8, { bit, needed, head: head ?? tr`V knize stojí ${charName(task.value)} v řádku ${row} a sloupci ${column}.` });
}

/**
 * Počítadlo (přičtení jedničky zprava, II-1): proč zvýrazněný krystal. Svítící krystaly vpravo
 * od nejnižšího světla počtu předávají světlo doleva, zhasnutý krystal na jeho místě světlo přijme.
 * Předání se řekne, jen když krystaly od zvýrazněného po nejnižší světlo počtu ukazují předchozí
 * počet (svítí, nejnižší světlo ještě ne). Krystal, který k počtu nepatří (hráč odbočil), se řekne
 * bez předání: soused vlevo může už svítit, nebo má zůstat zhasnutý.
 */
export function counterStep(target: number, bit: number, mask: number): string {
  const lowest = target & -target;
  const w = 2 ** bit;
  const on = (mask & w) !== 0;
  // Krystaly od w po nejnižší světlo počtu; v předchozím počtu svítí všechny kromě nejnižšího světla.
  const chain = lowest * 2 - w;
  if (on && w < lowest && (mask & chain) === lowest - w) {
    return tr('Zvýrazněný krystal už svítí a další světlo se do něj nevejde. Zvýrazněný krystal zhasni, světlo jde k sousedovi vlevo.');
  }
  if (!on && w === lowest) {
    return w === 1
      ? tr('Zvýrazněný krystal je zhasnutý, nové světlo se do něj vejde: zvýrazněný krystal rozsviť.')
      : tr('Krystaly vpravo světlo předaly dál. Zvýrazněný krystal je zhasnutý a světlo přijme: zvýrazněný krystal rozsviť.');
  }
  return on ? tr`Počet ${target} tenhle krystal nepotřebuje: zvýrazněný krystal zhasni.` : tr`Počet ${target} potřebuje i tenhle krystal: zvýrazněný krystal rozsviť.`;
}

/** Kombinace vstupů slovy: „A světlo, B stín“. */
export function rowWords(names: string[], row: number): string {
  return names.map((name, i) => `${name} ${inputBit(row, i, names.length) ? tr('světlo') : tr('stín')}`).join(', ');
}

const light = (v: number | null) => (v === 1 ? tr('světlo') : tr('stín'));

/** Deska zákona: proč lampa v řádku svítí, nebo mlčí, runa po runě. */
export function tableStep(circuit: Circuit, row: number): string {
  const values = evaluate(circuit, {}, row);
  const lamp = values[circuit.output] === 1;
  const head = tr`Řádek ${rowWords(circuit.inputs, row)}:`;
  const real = circuit.nodes.filter((g) => g.rune && g.rune !== 'id');
  if (real.length === 1) {
    const r = real[0].rune as Rune;
    return tr`${head} ${RUNE_NAME[r]} ${RUNE_RULE[r]}, takže lampa ${lamp ? tr('svítí') : tr('mlčí')}.`;
  }
  // Runa s jedním vstupem přímo u krystalu řekne, ke kterému patří: dva Obraceče se jinak nerozliší.
  const steps = real.map((g) => {
    const at = ARITY[g.rune as Rune] === 1 && circuit.inputs.includes(g.from[0]) ? tr` u ${g.from[0]}` : '';
    return tr`${RUNE_NAME[g.rune as Rune]}${at} dá ${light(values[g.id])}`;
  });
  return tr`${head} ${steps.join(', ')}. Lampa ${lamp ? tr('svítí') : tr('mlčí')}.`;
}

/**
 * Deska zákona: hlášení výběru řádku pro čtečku (H-III-26). Kterou kombinaci obvod ukazuje a co
 * dělá jeho lampa; lamp null = lampa pod závojem (vyplňuje se bez ní, nic se neprozradí).
 */
export function deskRowWords(names: string[], row: number, lamp: number | null): string {
  return tr`Obvod ukazuje ${rowWords(names, row)}. Lampa obvodu ${lamp === null ? tr('je pod závojem') : lamp ? tr('svítí') : tr('mlčí')}.`;
}

/** Runa pod závojem: jméno a zákon. */
export function identifyStep(rune: Rune): string {
  return tr`Pod závojem je ${RUNE_NAME[rune]}: ${RUNE_RULE[rune]}.`;
}

/** Odkud bere světlo točitý kámen: „ze vstupu A“, nebo „z runy 1“ (runy čísluje deska Prapečeti). */
export function sourceWords(circuit: Circuit, source: string): string {
  return circuit.inputs.includes(source) ? tr`ze vstupu ${source}` : tr`z runy ${circuit.nodes.findIndex((g) => g.id === source) + 1}`;
}

/**
 * Prapečeť (všechny runy jsou Zlomená pouta): kam zvýrazněný točitý kámen natočit a proč, podle role
 * runy v řešení, ke kterému míří ukázka kroku (wires = natočení celého řešení). Runa se stejným
 * světlem na obou vstupech je Obraceč, za Zlomeným poutem dá Pouto, dva Obraceče slévá Rozcestí.
 */
export function wireStep(circuit: Circuit, wires: Record<string, string>, socket: string): string {
  const head = tr`Zvýrazněný točitý kámen natoč tak, aby světlo teklo ${sourceWords(circuit, wires[socket])}.`;
  const no = (id: string) => circuit.nodes.findIndex((g) => g.id === id) + 1;
  const from = (id: string): (string | null)[] => {
    const g = circuit.nodes.find((x) => x.id === id);
    return g ? sourcesOf(g, wires) : [];
  };
  /** Co runa obrací, když má na obou vstupech totéž světlo; jinak null (vstup, nebo dvě různá světla). */
  const flips = (id: string | null | undefined): string | null => {
    if (!id) return null;
    const [a, b] = from(id);
    return a && a === b ? a : null;
  };
  const what = (src: string) => (circuit.inputs.includes(src) ? src : tr`světlo z runy ${no(src)}`);
  const id = socket.slice(0, socket.lastIndexOf(':'));
  const [a, b] = from(id);
  const flipped = flips(id);
  if (flipped) {
    const feeds = circuit.nodes.some((g) => {
      const [x, y] = from(g.id);
      return x !== y && (x === id || y === id) && !!flips(x) && !!flips(y);
    });
    if (feeds) return tr`${head} Runa ${no(id)} se stejným světlem na obou vstupech obrátí ${what(flipped)}. Rozcestí je Zlomené pouto obrácených vstupů.`;
    if (circuit.inputs.includes(flipped)) return tr`${head} Zlomené pouto se stejným světlem na obou vstupech je Obraceč.`;
    if (flips(flipped)) return tr`${head} Runa ${no(id)} obrátí ${what(flipped)} a dva Obraceče za sebou se zruší.`;
    return tr`${head} Zlomené pouto se stejným světlem na obou vstupech je Obraceč. Obraceč za Zlomeným poutem dá Pouto.`;
  }
  const fa = flips(a);
  const fb = flips(b);
  if (a && b && fa && fb) {
    return tr`${head} Runa ${no(a)} obrací ${what(fa)} a runa ${no(b)} obrací ${what(fb)}. Zlomené pouto obrácených vstupů je Rozcestí.`;
  }
  return tr`${head} Zlomené pouto ${RUNE_RULE.nand}.`;
}

/** Hlášení po přepnutí vstupu: lampa i se světlem z točitých kamenů (Prapečeť). */
export function inputWords(circuit: Circuit, runes: Record<string, Rune>, wires: Record<string, string>, inputs: number, index: number): string {
  const on = inputBit(inputs, index, circuit.inputs.length) === 1;
  const lamp = evaluate(circuit, runes, inputs, wires)[circuit.output];
  return tr`Vstup ${circuit.inputs[index]}: ${on ? tr('světlo') : tr('stín')}. Lampa ${lamp === 1 ? tr('svítí') : tr('mlčí')}.`;
}

/**
 * Brána po neúspěšné Zkoušce: prázdný kámen, nenatočený točitý kámen, nebo kolik řádků nesedí.
 * rows: nesedící řádky slovy (rowWords). Hláška jmenuje nejvýš dva, ať čtečka ví, podle čeho
 * vstupy přepnout (barva řádků v panelu Brána žádá je jen pro oko, H-III-21).
 */
export function gateWrongWords(failed: number, empty: boolean, unwired: boolean, rows: string[] = []): string {
  if (empty) return tr('Některý kámen je prázdný. Bez runy jím světlo neprojde.');
  if (unwired) return tr('Některý točitý kámen ještě není natočený. Dokud neukazuje vstup nebo runu, světlo jím neprojde.');
  if (failed === 1) {
    const which = rows.length ? `: ${rows[0]}` : '';
    return tr`Lampa nesvítí správně v jednom řádku desky${which}. Přepni vstupy na ten řádek a sleduj, kudy světlo teče.`;
  }
  // Řádky se oddělují středníkem: uvnitř řádku jsou vstupy oddělené čárkou („A stín, B světlo“).
  const which = rows.length < 2 ? '' : failed === 2 ? `: ${rows[0]}; ${rows[1]}` : tr`. První dva: ${rows[0]}; ${rows[1]}`;
  return tr`Lampa nesvítí správně ${inNum(failed)} ${failed} řádcích desky${which}. Přepínej vstupy na ty řádky jeden po druhém a sleduj, kudy světlo teče.`;
}

/**
 * Špatně poznaná runa pod závojem: první řádek, ve kterém by lampa se zvolenou runou svítila jinak.
 * Podmětem je lampa, protože jména run mají různý rod (Pouto, Důsledek, Výluka).
 */
export function wrongRuneWords(rune: Rune, names: string[], want: number[]): string {
  const n = names.length;
  if (ARITY[rune] !== n) {
    return tr`${RUNE_NAME[rune]} bere ${ARITY[rune] === 1 ? tr('jediné světlo') : tr('dvě světla')}, deska má ale ${n === 1 ? tr('jeden vstup') : `${n} ${plural(n, 'vstup', 'vstupy', 'vstupů')}`}.`;
  }
  const own = runeTable(rune);
  const r = own.findIndex((v, k) => v !== want[k]);
  return tr`S runou ${RUNE_NAME[rune]} by lampa v řádku ${rowWords(names, r)} ${own[r] ? tr('svítila') : tr('mlčela')}. Na desce je to jinak.`;
}

const LEVER: Record<TideOp, string> = {
  shl: tr('posun vlevo'),
  shr: tr('posun vpravo'),
  inc: tr('přidej jednu'),
  dec: tr('uber jednu'),
  not: tr('převrať'),
};

/** Cesta vahami: dlouhá (víc než osm tahů) jen se začátkem a koncem, „3 → 4 → 5 → … → 14 → 15 → 0“. */
const pathWords = (path: number[]): string => (path.length > 9 ? [...path.slice(0, 3), '…', ...path.slice(-3)] : path).join(' → ');

/**
 * Příliv: nejkratší cesta k cíli a její první páka. Ve Vahách Osudu, když se cesta do zbylých tahů
 * nevejde, řekne, že se misky vrátí, a ukáže cestu od začátku zkoušky (páka se pak nezvýrazní).
 * Když k cíli žádná cesta nevede (světlo spadlo přes okraj), pošle ke Zpět.
 * Kolo s vlastním nápisem mluví jako kolo (K-II-17, D-II-28): u doplňku „k −3 (1101₂ = 13)“,
 * u dělení „Kolo žádá 45 : 4, to je dvakrát rozpůlit.“ S Potvrdit (II-11, F2) na cíli řekne, že
 * stačí potvrdit (hra zvýrazní Potvrdit), a po přestřelení, kolikrát je světlo rozpůlené.
 */
export function tideStep(cfg: TideConfig, st: TideState): string | null {
  const target = currentTarget(cfg, st);
  if (target === null) return null;
  if (cfg.tip) return tipStep(cfg, st);
  const show = cfg.tasks[st.step]?.show;
  const divisor = divisorOf(cfg.tasks[st.step]);
  const start = taskStart(cfg, st.step);
  const goal = show?.startsWith('−') ? `${show} (${target.toString(2).padStart(cfg.bits, '0')}₂ = ${target})` : String(target);
  // Kolikrát rozpůlit: dělení 2, 4, 8, 16, přestřelení až šestkrát.
  // Po nule jde páka tahat dál (s Potvrdit), proto i víc než šestkrát; značka × patří jen pákám (R7).
  const times = (n: number): string => ['', tr('jednou'), tr('dvakrát'), tr('třikrát'), tr('čtyřikrát'), tr('pětkrát'), tr('šestkrát')][n] ?? tr`${n}krát`;
  if (cfg.confirm && st.value === target) {
    return divisor ? tr`Podíl ${start} : ${divisor} už je na krystalech. Stačí potvrdit.` : tr`Světlo už váží ${goal}. Stačí potvrdit.`;
  }
  const first = bestOp(cfg, st);
  // Jen tam, kde jsou samé posuny: ztracené světlo už žádná páka nevrátí. Váhy Osudu mají ±1, tam to nenastane.
  if (!first) {
    if (cfg.strict) return null;
    // Dělení s Potvrdit: přestřelený podíl. Posunů vpravo bylo víc, než dělitel chce.
    const done = halvings(st.trail);
    if (divisor && done > Math.log2(divisor)) {
      return tr`Kolo žádá ${start} : ${divisor}, to je ${times(Math.log2(divisor))} rozpůlit. Světlo je rozpůlené už ${times(done)}. Vrať tah tlačítkem Zpět.`;
    }
    const where = divisor ? tr`k podílu ${start} : ${divisor}` : tr`k ${goal}`;
    return tr`Odsud ${where} cesta nevede: část světla spadla přes okraj. Vrať tah tlačítkem Zpět.`;
  }
  const route = (from: number): number[] => {
    const path = [from];
    let cur = { ...st, value: from };
    for (let k = 0; k < 2 ** cfg.bits && cur.value !== target; k++) {
      const op = bestOp(cfg, cur);
      if (!op) break;
      cur = { ...cur, value: applyOp(op, cur.value, cfg.bits).value };
      path.push(cur.value);
    }
    return path;
  };
  const path = route(st.value);
  if (!pathFits(cfg, st)) {
    const need = path.length - 1;
    const left = (taskLimit(cfg, st) ?? 0) - st.taskMoves;
    return tr`Nejkratší cesta odsud má ${need} ${plural(need, 'tah', 'tahy', 'tahů')}, Osud dovolí už jen ${left}. Až tahy dojdou, misky se vrátí na ${start}. Odtud vede cesta ${pathWords(route(start))}.`;
  }
  const long = path.length > 9 ? tr` má ${path.length - 1} ${plural(path.length - 1, 'tah', 'tahy', 'tahů')}` : '';
  if (divisor) {
    return tr`Kolo žádá ${start} : ${divisor}, to je ${times(Math.log2(divisor))} rozpůlit. Nejkratší cesta odsud${long}: ${pathWords(path)}. První krok je páka ${LEVER[first]}.`;
  }
  return tr`Nejkratší cesta k ${goal}${long}: ${pathWords(path)}. První krok je páka ${LEVER[first]}.`;
}

/** Počet jedniček slovy: „1 jednička“, „3 jedničky“, „12 jedniček“. */
export const onesWords = (n: number): string => `${n} ${plural(n, 'jednička', 'jedničky', 'jedniček')}`;

/**
 * Tip na kotouči (II-13, Prázdná nádoba): kolik jedniček nastavit a proč. Do plné nádoby chybí
 * max − start jedniček, další ji přeleje na 0 a od nuly se počítá dál k cíli: „12 + 1 = 13“.
 */
function tipStep(cfg: TideConfig, st: TideState): string | null {
  const target = currentTarget(cfg, st);
  const n = bestTip(cfg, st);
  if (target === null || n === null) return null;
  const from = st.value;
  const z = `${withNum(from) === 'se' ? tr('ze') : tr('z')} ${from}`;
  const set = tr`Nastav na kotouči ${n} a dotkni se tlačítka Přidej.`;
  if (target > from) return tr`${upFirst(z)} do ${target} ${plural(n, 'je', 'jsou', 'je')} to ${onesWords(n)}. ${set}`;
  const max = maxValue(cfg.bits);
  const fill = max - from;
  const head = fill
    ? tr`Nádoba unese nejvýš ${max}. ${upFirst(z)} do ${max} ${plural(fill, 'je', 'jsou', 'je')} to ${onesWords(fill)}, další jednička nádobu přeleje a v nádobě zůstane 0.`
    : tr`Nádoba unese nejvýš ${max} a je plná. Další jednička nádobu přeleje a v nádobě zůstane 0.`;
  const rest = target ? tr` Do ${target} pak chybí ${onesWords(target)}.` : '';
  const terms = [fill, 1, target].filter((k) => k > 0);
  const sum = terms.length > 1 ? `${terms.join(' + ')} = ${n}` : String(n);
  return tr`${head}${rest} Na kotouč tedy patří ${sum}. ${set}`;
}

/**
 * Maska: co má runa na zvýrazněném krystalu udělat a jak k tomu musí svítit maska.
 * cipher: Tajná řeč, kde řady na desce nesou popisky Šifra a Zpráva místo Nápis a Výsledek.
 */
export function maskStep(task: MaskTask, bit: number, goalOn: boolean, cipher = false): string {
  const act = goalOn ? tr('Zvýrazněný krystal masky rozsviť.') : tr('Zvýrazněný krystal masky zhasni.');
  if (task.key !== undefined) return tr`Maska má být přesně klíč a klíč tu ${goalOn ? tr('svítí') : tr('mlčí')}. ${act}`;
  const v = isBitSet(task.value, bit);
  const t = isBitSet(task.target ?? 0, bit);
  let why: string;
  // Kde na masce nezáleží, vede ukázka k masce ze zadání; ta tu může svítit i mlčet (maska z minulé úlohy).
  if (task.op === 'and') {
    if (!v) why = goalOn ? tr('Nápis tu mlčí, maska ze zadání tu ale svítí.') : tr('Nápis tu mlčí a maska ze zadání tu mlčí také.');
    else why = t ? tr('Tady má výsledek svítit. Pouto pustí světlo nápisu jen tam, kde svítí maska.') : tr('Tady má výsledek zhasnout. Pouto zhasne, kde maska mlčí.');
  } else if (task.op === 'or') {
    if (v) why = goalOn ? tr('Nápis tu svítí i bez masky, maska ze zadání tu ale svítí také.') : tr('Nápis tu svítí i bez masky a maska ze zadání tu mlčí.');
    else why = t ? tr('Tady má výsledek svítit a nápis mlčí. Rozcestí rozsvítí, kde svítí maska.') : tr('Tady má výsledek mlčet, a tak musí mlčet i maska.');
  } else if (cipher) {
    why = v !== t ? tr('Tady se zpráva liší od šifry. Výluka krystal přepne, kde svítí maska.') : tr('Tady má zpráva zůstat jako šifra, a tak maska musí mlčet.');
  } else {
    why = v !== t ? tr('Tady se výsledek liší od nápisu. Výluka krystal přepne, kde svítí maska.') : tr('Tady má výsledek zůstat jako nápis, a tak maska musí mlčet.');
  }
  return `${why} ${act}`;
}
