/**
 * Kaskáda slovy: proč buňka nesedí (po chybném potvrzení) a proč má vypadat právě tak
 * (ukázka kroku s důvodem), proč se krystal nerozsvítil (zachování světla) a řádky zápisníku.
 * Používají je archetypes/cascadeGame.svelte.ts, ui/screens/level/cascadeEvents.ts
 * a ui/cascade/CascadeLedger.svelte.
 */
import {
  answer,
  carryColumns,
  farColumns,
  firstWrong,
  liveInflow,
  rows,
  wallRows,
  type CascadeCell,
  type CascadeConfig,
  type CascadeEvent,
  type CascadeState,
  type CascadeTask,
  type FlowMarks,
} from '../../core/puzzles/cascade';
import { isBitSet, toBinaryString } from '../../core/bits';
import { plural } from './text';
import { TIMES, tr } from '../../i18n';

/** Sloupce Kaskády: v … sloupci, nad … sloupcem, do … sloupce. */
/** „v prvním“, „ve druhém“… (sloupce zprava). */
const LOC = [tr('v prvním'), tr('ve druhém'), tr('ve třetím'), tr('ve čtvrtém'), tr('v pátém'), tr('v šestém'), tr('v sedmém'), tr('v osmém')];
const LOC_UP = LOC.map((w) => w[0].toUpperCase() + w.slice(1));
const INS = [tr('prvním'), tr('druhým'), tr('třetím'), tr('čtvrtým'), tr('pátým'), tr('šestým'), tr('sedmým'), tr('osmým')];
const GEN = [tr('prvního'), tr('druhého'), tr('třetího'), tr('čtvrtého'), tr('pátého'), tr('šestého'), tr('sedmého'), tr('osmého')];
const FLOW = [tr('žádné světlo'), tr('jedno světlo'), tr('dvě světla'), tr('tři světla'), tr('čtyři světla'), tr('pět světel')];
/** Sloveso se shoduje s počtem: „se slila dvě světla“, ale „se slilo pět světel“. */
const poured = (n: number) => `${plural(n, 'slilo', 'slila', 'slilo')} ${FLOW[n]}`;
const pouring = (n: number) => `${plural(n, 'slévá', 'slévají', 'slévá')} ${FLOW[n]}`;
const places = (n: number) => plural(n, 'místo', 'místa', 'míst');
/** Kopie při násobení: „Neposunutá kopie (·1)“, „Kopie posunutá o 2 místa (·4)“. Násobení školně (R7). */
const copyName = (c: number) => (c === 0 ? tr('Neposunutá kopie (·1)') : tr`Kopie posunutá o ${c} ${places(c)} (·${2 ** c})`);

type Wrong = Extract<CascadeEvent, { type: 'wrong' }>;

/**
 * Proč Kaskáda výsledek nepřijala: vysvětlí první buňku zprava, která nesedí.
 * explicit: ukázka kroku řekne i výsledek sloupce, ne jen otázku („co zůstane dole?“).
 * Chybějící přenos, výpůjčku nebo krystal bez přenosů jmenuje až druhé chybné potvrzení téže
 * buňky (ev.again) a ukázka kroku. Poprvé hláška jen ptá, ať potvrzování naslepo nenahradí ukázku.
 */
export function cascadeWhy(cfg: CascadeConfig, state: CascadeState, ev: Wrong, explicit = false): string {
  const task = cfg.tasks[Math.min(state.step, cfg.tasks.length - 1)];
  const sub = task.op === 'sub';
  const c = ev.cell.column;
  const concrete = explicit || !!ev.again;
  if (ev.cell.row === 'copy') {
    return ev.expected
      ? tr`Druhý činitel má na místě s váhou ${2 ** c} jedničku. ${copyName(c)} do součtu patří.`
      : tr`Druhý činitel má na místě s váhou ${2 ** c} nulu. ${copyName(c)} se nesčítá.`;
  }
  if (ev.cell.row === 'far') {
    if (ev.expected && !concrete) return tr`O dvě místa vpravo se ${poured(ev.inflow)}, to je ${ev.inflow.toString(2)}. Do jednoho krystalu se nevejdou: kam putuje čtveřice?`;
    return ev.expected
      ? tr`O dvě místa vpravo se ${poured(ev.inflow)}, to je ${ev.inflow.toString(2)}. Jedno světlo putuje o dvě místa: rozsviť horní krystal nad ${INS[c]} sloupcem zprava.`
      : tr`Do ${GEN[c]} sloupce zprava nic o dvě místa nepřiteklo. Sloupec o dvě místa vpravo neměl čtyři světla.`;
  }
  if (ev.cell.row === 'carry' && !ev.expected && ev.inflow >= 4) {
    return tr`Ve sloupci vpravo se ${poured(ev.inflow)}, to je ${ev.inflow.toString(2)}. Do sousedního sloupce nepřetéká nic, světlo jde o dvě místa dál.`;
  }
  if (ev.cell.row === 'carry') {
    if (c === cfg.width) {
      return ev.expected ? tr('Nejlevější sloupec přetekl. To světlo patří do přepadu.') : tr('Nic nepřeteklo. Přepad má zůstat suchý.');
    }
    if (sub) {
      if (ev.expected && !concrete) return tr('Sloupec vpravo neměl z čeho brát. Od koho si může půjčit?');
      return ev.expected
        ? tr`Ve sloupci vpravo nebylo z čeho brát. Výpůjčku zapiš krystalem pod spodní řadu ${LOC[c]} sloupci zprava.`
        : tr`Sloupec vpravo si nepůjčoval. ${LOC_UP[c]} sloupci zprava výpůjčka být nemá.`;
    }
    if (ev.expected && !concrete) return tr`Ve sloupci vpravo se ${poured(ev.inflow)}. Do jednoho krystalu se nevejdou: kam přeteče dvojice?`;
    return ev.expected
      ? tr`Ve sloupci vpravo se ${poured(ev.inflow)} a dvojice přetekla jako jedno světlo. Nad ${INS[c]} sloupcem zprava chybí krystal přenosu.`
      : tr`Nad ${INS[c]} sloupcem zprava svítí krystal přenosu, ale sloupec vpravo nepřetekl.`;
  }
  if (sub) {
    if (ev.inflow < 0) {
      return tr`${LOC_UP[c]} sloupci zprava nemáš z čeho brát. Půjčené světlo tu váží dvě: ${ev.inflow === -1 ? '10 − 1 = 1' : '10 − 1 − 1 = 0'}.`;
    }
    return tr`${LOC_UP[c]} sloupci zprava ${ev.inflow === 1 ? tr('zbude jedno světlo') : tr('nezbude nic')}.`;
  }
  // Bez krystalů přenosu: světlo, které do sloupce přiteklo zprava, ve stěně nesvítí (own = vlastní světla sloupce).
  const own = rows(task).filter((r) => isBitSet(r, c)).length;
  if (cfg.carries === 'none' && ev.expected && ev.inflow > own) {
    if (!concrete) return tr('Ve sloupci vpravo se slila dvě světla. Kolik dohromady váží a který krystal váží stejně?');
    return tr`Ve sloupci vpravo se slila dvě světla. Dohromady váží ${2 ** c}, tolik jako krystal ${LOC[c]} sloupci zprava. Rozsviť tento krystal.`;
  }
  if (ev.inflow >= 2) {
    const below = ev.inflow & 1 ? tr('světlo') : tr('stín');
    // Čtyři a pět světel (100, 101) nepošlou do sousedního sloupce nic, jedno světlo jde o dvě místa.
    // Dvojice přeteče jako jedno světlo (K-II-19): „jedno přeteče“ by svádělo k 1 + 1 = dole 1, přenos 1.
    const onward = ev.inflow >= 4 ? tr(', do sousedního sloupce nic a jedno světlo putuje o dvě místa') : tr(' a dvojice přeteče do sloupce vlevo jako jedno světlo');
    if (explicit) return tr`${LOC_UP[c]} sloupci zprava se ${pouring(ev.inflow)}, to je ${ev.inflow.toString(2)}. Dole zůstane ${below}${onward}.`;
    return tr`${LOC_UP[c]} sloupci zprava se ${pouring(ev.inflow)}. Do jednoho krystalu se nevejdou: co zůstane dole a co přeteče?`;
  }
  return ev.inflow === 1
    ? tr`${LOC_UP[c]} sloupci zprava je jedno světlo. Nikam nepřetéká, zůstane dole.`
    : tr`${LOC_UP[c]} sloupci zprava není žádné světlo. Krystal dole má zůstat zhasnutý.`;
}


/** „žádné světlo není“, „je jen jedno světlo“, „jsou jen tři světla“ (kolik světel ve sloupci je). */
const HOW_MANY = [tr('žádné světlo není'), tr('je jen jedno světlo'), tr('jsou jen dvě světla'), tr('jsou jen tři světla')];

/**
 * Zachování světla: proč se krystal nerozsvítil (marks = co na desce svítí teď, před dotekem).
 * Do výsledku sjede jedno světlo z jeho sloupce, do přenosu přeteče dvojice ze sloupce vpravo
 * (o dvě místa čtveřice) a u odčítání půjčí sloupec sousedovi vpravo jedno světlo, které tam jsou dvě.
 */
export function cascadeRefusal(cfg: CascadeConfig, task: CascadeTask, marks: FlowMarks, cell: CascadeCell): string {
  const c = cell.column;
  const where = (i: number) => tr`${LOC_UP[i]} sloupci zprava`;
  const lit = (mask: number, i: number) => isBitSet(mask, i);
  const empty = tr`${where(c)} žádné světlo není. Krystal výsledku nemá z čeho svítit.`;

  if (task.op === 'sub') {
    const [a, b] = wallRows(cfg, task);
    const loan = carryColumns(cfg).includes(c + 1) && lit(marks.carries, c + 1);
    const pool = (lit(a, c) ? 1 : 0) + (loan ? 2 : 0);
    // Menšitel vyruší jedno světlo sloupce, pokud tam nějaké je.
    const left = pool - (lit(b, c) && pool > 0 ? 1 : 0);
    if (cell.row === 'result') {
      if (pool === 0) return lit(b, c) ? tr`${where(c)} není od čeho odečítat. Bez výpůjčky ze sloupce vlevo tu žádné světlo nebude.` : empty;
      if (left === 0) return tr`${where(c)} spodní řada odečte jediné světlo. Na výsledek nezbylo nic.`;
      return tr`Jediné volné světlo ${GEN[c]} sloupce zprava už je půjčené sousedovi vpravo.`;
    }
    // Řetěz výpůjček: sloupec, který sám nemá co půjčit, si podle výsledku nejdřív půjčí od souseda vlevo.
    const chain = isBitSet(answer(cfg, task).carries, c + 1) ? tr(' Sloupec si nejdřív musí půjčit od souseda vlevo.') : '';
    if (pool === 0) return tr`${where(c)} není co půjčit.${chain}`;
    if (left === 0) return tr`${where(c)} spodní řada odečte jediné světlo. Půjčit už není co.${chain}`;
    return tr`Jediné volné světlo ${GEN[c]} sloupce zprava už sjelo do krystalu výsledku. Půjčit už není co.`;
  }

  // Sčítání a násobení: kolik světel ve sloupci je (řádky ve stěně i přenosy, které do něj přitekly).
  const pool = (i: number) => (i < 0 ? 0 : liveInflow(task, marks.carries, i, { cfg, far: marks.far, copies: marks.copies }));
  if (cell.row === 'carry') {
    const s = c - 1;
    const n = pool(s);
    const head = c === cfg.width ? tr('Do přepadu přetéká jen dvojice světel z nejlevějšího sloupce.') : tr('Do krystalu přenosu přetéká dvojice světel ze sloupce vpravo.');
    if (n < 2) return `${head} ${where(s)} ${HOW_MANY[n]}.`;
    // Přenos o dvě místa si ze sloupce bere čtyři světla dřív než přenos a výsledek (lightFlow).
    const toFar = farColumns(cfg).includes(s + 2) && lit(marks.far, s + 2) ? 4 : 0;
    if (n - toFar < 2) return tr`${head} ${where(s)} už ale čtyři světla odtekla o dvě místa dál a na dvojici nezbývá.`;
    if (lit(marks.result, s)) return tr`${head} ${where(s)} už ale jedno světlo sjelo dolů do krystalu výsledku a na dvojici nezbývá.`;
    return tr`${head} ${where(s)} už dvě volná světla nezbyla.`;
  }
  if (cell.row === 'far') {
    const s = c - 2;
    const n = pool(s);
    const head = tr('Přenos o dvě místa dostane čtyři světla ze sloupce o dvě místa vpravo.');
    return n < 4 ? `${head} ${where(s)} ${HOW_MANY[n]}.` : tr`${head} ${where(s)} už čtyři volná světla nezbyla.`;
  }
  if (cfg.carries !== 'none') {
    if (pool(c) > 0) return tr`${where(c)} už všechna světla odtekla nahoru do přenosu. Dolů nezbylo nic.`;
    // Sloupec bez vlastních světel, do kterého podle výsledku patří přenos: výsledek je napřed, chybí přenos.
    // (Při násobení jen tehdy, když světlo nemá přinést ani nerozsvícená kopie.)
    if (rows(task).some((r) => isBitSet(r, c))) return empty;
    const ans = answer(cfg, task);
    const head = tr`Do ${GEN[c]} sloupce zprava zatím nic nepřiteklo.`;
    if (isBitSet(ans.carries, c)) return tr`${head} Světlo sem přinese přenos ze sloupce vpravo: nejdřív rozsviť krystal přenosu nad tímto sloupcem.`;
    if (isBitSet(ans.far, c)) return tr`${head} Světlo sem přinese přenos o dvě místa: nejdřív rozsviť horní krystal přenosu nad tímto sloupcem.`;
    return empty;
  }
  // Bez krystalů přenosu: do prázdného sloupce přiteče dvojice ze sloupce vpravo rovnou do výsledku.
  if (pool(c) > 0) return tr`Obě světla ${GEN[c]} sloupce zprava už přetekla do sloupce vlevo. Dolů nezbylo nic.`;
  if (c === 0) return empty;
  if (pool(c - 1) < 2) return tr`${where(c)} žádné světlo není. Přitéct sem může jen dvojice světel ze sloupce vpravo, a ta tam není.`;
  return tr`${where(c)} žádné světlo není. Přitéct sem může jen celá dvojice ze sloupce vpravo, a tam už jedno světlo sjelo dolů do krystalu výsledku.`;
}

/** Buňka a co v ní má být: stejné údaje, jaké nese chybné potvrzení (u přenosu světlo sloupce, odkud teče). */
export function cellFacts(cfg: CascadeConfig, st: CascadeState, cell: CascadeCell): Wrong | null {
  const task = cfg.tasks[st.step];
  if (!task) return null;
  const ans = answer(cfg, task);
  const mask = { result: ans.result, carry: ans.carries, far: ans.far, copy: task.operands[1] }[cell.row];
  const source = { result: 0, carry: 1, far: 2, copy: 0 }[cell.row];
  const inflow = cell.row === 'copy' ? 0 : ans.inflow[cell.column - source];
  return { type: 'wrong', cell, expected: isBitSet(mask, cell.column), inflow };
}

/** Ukázka kroku s důvodem: proč má první nesedící buňka zprava vypadat jinak. */
export function cascadeStep(cfg: CascadeConfig, st: CascadeState): string | null {
  const cell = firstWrong(cfg, st);
  const facts = cell && cellFacts(cfg, st, cell);
  return facts ? cascadeWhy(cfg, st, facts, true) : null;
}

/** Řádek zápisníku: znaménko, dvojkový zápis, desítkově; spilled = přenos, který vytekl z nádoby. */
export type LedgerLine = { sign: string; bin: string; dec: string; spilled?: string };

const LEDGER_SIGN = { add: '+', sub: '−', mul: TIMES } as const;
/** Nezlomitelná mezera uvnitř výrazu v zápisníku. */
const NBSP = String.fromCharCode(0xa0);
/** Desítkově s pravým minus: −3. */
const signedText = (n: number) => (n < 0 ? `−${-n}` : String(n));

/**
 * Zápisník Kaskády: vyřešená úloha pod sebou, dvojkově i desítkově. Násobení se píše školně (·, R7).
 * Doplněk (cfg.signed) čte nádobu se znaménkem: „1101₂ −3“ a výsledek „4 = 7 − 3“, jinak by zápisník
 * ukázal odčítání jako 7 + 13 = 20 → 4 (K-II-17, H-II-13). Zahozený přenos nese značka (1) u dvojkového
 * zápisu. Výsledek je krátký a výraz drží nezlomitelné mezery, ať se v úzkém sloupci zápisníku (270 px)
 * „7 −“ a „3“ nerozdělí na dva řádky.
 */
export function ledgerLines(cfg: CascadeConfig, task: CascadeTask): LedgerLine[] {
  const bits = cfg.bits ?? cfg.width;
  const ans = answer(cfg, task);
  const binOf = (n: number, w = bits) => toBinaryString(n, w);
  if (cfg.signed && task.op === 'add') {
    const half = 2 ** (cfg.width - 1);
    const value = (n: number) => (n >= half ? n - 2 * half : n);
    const vals = task.operands.map(value);
    const expr = vals.map((v, k) => (k === 0 ? signedText(v) : `${v < 0 ? '−' : '+'}${NBSP}${Math.abs(v)}`)).join(NBSP);
    return [
      ...task.operands.map((o, k) => ({ sign: k === 0 ? '' : '+', bin: binOf(o, cfg.width), dec: signedText(vals[k]) })),
      {
        sign: '=',
        bin: binOf(ans.result, cfg.width),
        dec: `${signedText(value(ans.result))} = ${expr}`,
        spilled: ans.spilled ? '1' : undefined,
      },
    ];
  }
  const lines: LedgerLine[] =
    task.op === 'mul'
      ? [
          { sign: '', bin: binOf(task.operands[0]), dec: String(task.operands[0]) },
          { sign: LEDGER_SIGN.mul, bin: task.operands[1].toString(2), dec: String(task.operands[1]) },
        ]
      : task.operands.map((o, k) => ({ sign: k === 0 ? '' : LEDGER_SIGN[task.op], bin: binOf(o), dec: String(o) }));
  const total = task.op === 'sub' ? ans.result : ans.result + (ans.spilled << cfg.width);
  lines.push({
    sign: '=',
    bin: binOf(ans.result, cfg.width),
    dec: ans.spilled ? `${total} → ${ans.result}` : String(ans.result),
    spilled: ans.spilled ? '1' : undefined,
  });
  return lines;
}
