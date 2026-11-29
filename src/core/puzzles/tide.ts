/**
 * Archetyp „Příliv“: páky posouvají všechna světla v řadě najednou (vlevo = ×2, vpravo = ÷2)
 * nebo přidají či uberou jedničku. Cílem je dostat se k požadované váze co nejméně tahy.
 * Ve „Vahách Osudu“ (strict) dovolí každá zkouška jen ideální počet tahů, pak se vrátí na začátek.
 * V „Dělení posunem“ (confirm) zkoušku uzavře až Potvrdit, ne samotná shoda váhy.
 * V „Prázdné nádobě“ (tip) nejsou páky: hráč tipne počet jedniček na kotouči a Přidej je přidá všechny.
 * Čistě funkční: každá operace vrací nový stav a seznam událostí pro UI.
 * Stav drží game/archetypes/tideGame.svelte.ts, kreslí ui/tide/Tide.svelte, události ozvučuje
 * ui/screens/level/tideEvents.ts; zkoušky píše content/act2.ts a generators2.ts.
 */
import { isBitSet, maxValue } from '../bits';

/** Páka: posun vlevo (×2), vpravo (÷2), +1, −1, nebo převrácení všech světel (not). */
export type TideOp = 'shl' | 'shr' | 'inc' | 'dec' | 'not';

/** Jedna zkouška: odkud a k jaké váze se má světlo dostat. */
export interface TideTask {
  /** Výchozí váha; bez ní zkouška navazuje na cíl té předchozí. */
  start?: number;
  target: number;
  /** Co ukáže kolo místo cílové váhy (třeba „÷ 8“ při dělení nebo „−3“ u doplňku). */
  show?: string;
}

/** Zadání Přílivu: šířka řady, páky na desce a zkoušky po sobě. */
export interface TideConfig {
  bits: number;
  /** Páky, které deska nabízí (i pořadí, ve kterém je zkouší nápověda). */
  ops: TideOp[];
  tasks: TideTask[];
  /** Každá zkouška dovolí jen ideální počet tahů. Kdo ho přečerpá, začíná zkoušku znovu. */
  strict?: boolean;
  /**
   * Zkoušku uzavře až Potvrdit (II-11, F2): shoda váhy sama nestačí, kdy přestat, rozhodne hráč.
   * Přestřelení jde vrátit Zpět. Každé potvrzení je jeden tah, chybné vrátí událost wrong.
   */
  confirm?: boolean;
  /**
   * Tip na kotouči (II-13, D-II-29): místo pák kotouč „Kolik jedniček?“ s rozsahem min–max a Přidej.
   * Hráč počet nejdřív odhadne, jedničky pak přitečou všechny jedním tahem. Netrefa vrátí nádobu
   * na start zkoušky. Ideál je jeden tah na zkoušku; ops zůstávají jen pro výpočet cest.
   */
  tip?: { min: number; max: number };
}

/** Rozehraný Příliv (neměnný; každý tah vrací nový). */
export interface TideState {
  /** Index aktuální zkoušky. */
  step: number;
  /** Váha, kterou světlo v řadě právě má. */
  value: number;
  /** Tahy v aktuální zkoušce. */
  taskMoves: number;
  /** Tahy celé komnaty (pro pečeť přesnosti). */
  moves: number;
  /** Kolikrát se váhy vrátily na začátek (strict, netrefa tipu). */
  resets: number;
  /** Páky použité v aktuální zkoušce (zápisník). */
  trail: TideOp[];
  complete: boolean;
}

/** Kam světlo uteklo: přes levý okraj, přes pravý okraj, nebo přetočením (+1 na samých světlech). */
export type Spill = 'left' | 'right' | 'wrap' | null;

/** Co se při tahu stalo; UI podle toho hraje zvuky, Echo mluví a čtečka hlásí. */
export type TideEvent =
  | { type: 'pull'; op: TideOp; from: number; to: number; spill: Spill }
  /** Váhy se vrátily na start zkoušky (přečerpané tahy ve strict, netrefa tipu). */
  | { type: 'reset'; to: number }
  /** Potvrdit ve chvíli, kdy světlo váží jinak, než zkouška žádá. */
  | { type: 'wrong'; index: number; value: number }
  /** Přidej (tip): count jedniček z from do to, nádoba přitom wraps krát přetekla. */
  | { type: 'pour'; count: number; from: number; to: number; wraps: number }
  /** Jedna přiteklá jednička během Přidej (posílá jen TideGame kvůli animaci a zvuku, jádro ne). */
  | { type: 'drip'; value: number; spill: boolean }
  /** Tip netrefil: po count jedničkách svítí value, ne cíl. Hned po ní přijde reset. */
  | { type: 'miss'; index: number; count: number; value: number; wraps: number }
  | { type: 'step'; index: number; target: number; trail: TideOp[] }
  | { type: 'complete' };

type Result = { state: TideState; events: TideEvent[] };

/** Jedna páka. Co přeteče přes okraj řady, je ztracené. */
export function applyOp(op: TideOp, value: number, bits: number): { value: number; spill: Spill } {
  const max = maxValue(bits);
  switch (op) {
    case 'shl':
      return { value: (value << 1) & max, spill: isBitSet(value, bits - 1) ? 'left' : null };
    case 'shr':
      return { value: value >>> 1, spill: isBitSet(value, 0) ? 'right' : null };
    case 'inc':
      return value === max ? { value: 0, spill: 'wrap' } : { value: value + 1, spill: null };
    case 'dec':
      return value === 0 ? { value: max, spill: 'wrap' } : { value: value - 1, spill: null };
    case 'not':
      return { value: value ^ max, spill: null };
  }
}

/**
 * Cíl zkoušky, jak ho píše zápisník a hlášení: u doplňku záporně jako na kole (3 → −3, K-II-17),
 * jinak váha, kterou světlo dosáhne (u dělení podíl).
 */
export function targetLabel(task: TideTask): string {
  return task.show?.startsWith('−') ? task.show : String(task.target);
}

/** Dělitel z nápisu na kole (÷ 4 → 4), u jiných zkoušek null. */
export function divisorOf(task: TideTask | undefined): number | null {
  return task?.show?.startsWith('÷') ? Number(task.show.slice(1).trim()) : null;
}

/** Kolikrát zápisník zkoušky posunul vpravo (při dělení tolik krystalů leží v misce zbytku). */
export const halvings = (trail: readonly TideOp[]): number => trail.filter((o) => o === 'shr').length;

/** Výchozí váha zkoušky: zadaná, nebo cíl předchozí zkoušky. */
export function taskStart(cfg: TideConfig, index: number): number {
  const t = cfg.tasks[index];
  if (t?.start !== undefined) return t.start;
  return index > 0 ? cfg.tasks[index - 1].target : 0;
}

/** Výchozí stav: první zkouška na své výchozí váze. */
export function initTide(cfg: TideConfig): TideState {
  return { step: 0, value: taskStart(cfg, 0), taskMoves: 0, moves: 0, resets: 0, trail: [], complete: false };
}

/** Váha, kterou žádá aktuální zkouška (po dokončení null). */
export function currentTarget(cfg: TideConfig, st: TideState): number | null {
  return st.complete ? null : (cfg.tasks[st.step]?.target ?? null);
}

/** Vzdálenosti ze všech vah k cíli (prohledávání do šířky po obrácených tazích). */
function distancesTo(cfg: TideConfig, target: number): number[] {
  const size = maxValue(cfg.bits) + 1;
  // Předchůdci: z kterých vah se jedním tahem dostanu do v.
  const preds: number[][] = Array.from({ length: size }, () => []);
  for (let v = 0; v < size; v++) for (const op of cfg.ops) preds[applyOp(op, v, cfg.bits).value].push(v);
  const dist = new Array<number>(size).fill(Infinity);
  dist[target] = 0;
  const queue = [target];
  for (let q = 0; q < queue.length; q++) {
    const v = queue[q];
    for (const p of preds[v]) {
      if (dist[p] === Infinity) {
        dist[p] = dist[v] + 1;
        queue.push(p);
      }
    }
  }
  return dist;
}

/** Nejmenší počet tahů z from do to (Infinity, pokud to nejde). */
export function distance(cfg: TideConfig, from: number, to: number): number {
  return distancesTo(cfg, to)[from];
}

/**
 * Ideál: součet nejkratších cest všech zkoušek, s Potvrdit navíc jedno potvrzení na zkoušku.
 * S tipem jedno Přidej na zkoušku.
 */
export function par(cfg: TideConfig): number {
  if (cfg.tip) return cfg.tasks.length;
  const pulls = cfg.tasks.reduce((sum, t, k) => sum + distance(cfg, taskStart(cfg, k), t.target), 0);
  return cfg.confirm ? pulls + cfg.tasks.length : pulls;
}

/** S Potvrdit: světlo váží, kolik zkouška žádá, a chybí jen potvrzení. */
export function awaitsConfirm(cfg: TideConfig, st: TideState): boolean {
  return !!cfg.confirm && currentTarget(cfg, st) === st.value;
}

/** Kolik tahů dovolí aktuální zkouška (jen strict). */
export function taskLimit(cfg: TideConfig, st: TideState): number | null {
  if (!cfg.strict || st.complete) return null;
  return distance(cfg, taskStart(cfg, st.step), cfg.tasks[st.step].target);
}

/** Vejde se nejkratší cesta k cíli do tahů, které Osud ještě dovolí? Mimo Váhy Osudu vždy. */
export function pathFits(cfg: TideConfig, st: TideState): boolean {
  const limit = taskLimit(cfg, st);
  const target = currentTarget(cfg, st);
  if (limit === null || target === null) return true;
  return distance(cfg, st.value, target) <= limit - st.taskMoves;
}

/** Páka, kterou doporučí nápověda 3. stupně: první, která vede nejkratší cestou. S tipem žádná (radí bestTip). */
export function bestOp(cfg: TideConfig, st: TideState): TideOp | null {
  const target = currentTarget(cfg, st);
  if (target === null || cfg.tip) return null;
  const dist = distancesTo(cfg, target);
  const here = dist[st.value];
  if (here === Infinity) return null;
  for (const op of cfg.ops) if (dist[applyOp(op, st.value, cfg.bits).value] === here - 1) return op;
  return null;
}

/** Hráč zatáhl za páku: shoda s cílem zkoušku splní (bez confirm), přečerpání ve strict ji vrátí na start. */
export function pull(cfg: TideConfig, st: TideState, op: TideOp): Result {
  const target = currentTarget(cfg, st);
  // S tipem páky na desce nejsou, jedničky přidá jen Přidej.
  if (target === null || cfg.tip || !cfg.ops.includes(op)) return { state: st, events: [] };
  const { value, spill } = applyOp(op, st.value, cfg.bits);
  const events: TideEvent[] = [{ type: 'pull', op, from: st.value, to: value, spill }];
  const next: TideState = {
    ...st,
    value,
    taskMoves: st.taskMoves + 1,
    moves: st.moves + 1,
    trail: [...st.trail, op],
  };

  // S Potvrdit zkouška na shodě čeká: hráč rozhodne, kdy přestat (a může přestřelit).
  if (value === target && !cfg.confirm) return advance(cfg, next, events);

  const limit = taskLimit(cfg, st);
  if (limit !== null && next.taskMoves >= limit) {
    const to = taskStart(cfg, st.step);
    events.push({ type: 'reset', to });
    return { state: { ...next, value: to, taskMoves: 0, trail: [], resets: st.resets + 1 }, events };
  }
  return { state: next, events };
}

/** Potvrdit (jen s confirm): při shodě uzavře zkoušku, jinak událost wrong. Každé potvrzení je jeden tah. */
export function confirm(cfg: TideConfig, st: TideState): Result {
  const target = currentTarget(cfg, st);
  if (!cfg.confirm || target === null) return { state: st, events: [] };
  const next: TideState = { ...st, moves: st.moves + 1 };
  if (st.value === target) return advance(cfg, next, []);
  return { state: next, events: [{ type: 'wrong', index: st.step, value: st.value }] };
}

/** Kam se nádoba dostane po count jedničkách a kolikrát přitom přeteče (přes samá světla na 0). */
export function pourValue(cfg: TideConfig, from: number, count: number): { value: number; wraps: number } {
  const size = maxValue(cfg.bits) + 1;
  return { value: (from + count) % size, wraps: Math.floor((from + count) / size) };
}

/** Počet, který nápověda 3. stupně nastaví na kotouč: nejmenší v rozsahu kotouče, který zkoušku splní. */
export function bestTip(cfg: TideConfig, st: TideState): number | null {
  const target = currentTarget(cfg, st);
  if (!cfg.tip || target === null) return null;
  for (let n = cfg.tip.min; n <= cfg.tip.max; n++) if (pourValue(cfg, st.value, n).value === target) return n;
  return null;
}

/**
 * Přidej (jen s tip): count jedniček přiteče jedním tahem. Shoda s cílem zkoušku splní, netrefa
 * pošle miss a vrátí nádobu na start zkoušky (reset). Počet mimo rozsah kotouče nic neudělá.
 */
export function pour(cfg: TideConfig, st: TideState, count: number): Result {
  const target = currentTarget(cfg, st);
  if (!cfg.tip || target === null || !Number.isInteger(count) || count < cfg.tip.min || count > cfg.tip.max) {
    return { state: st, events: [] };
  }
  const { value, wraps } = pourValue(cfg, st.value, count);
  const events: TideEvent[] = [{ type: 'pour', count, from: st.value, to: value, wraps }];
  // Zápisník dál vidí, co se stalo: count krát +1.
  const trail: TideOp[] = [...st.trail, ...Array<TideOp>(count).fill('inc')];
  const next: TideState = { ...st, value, taskMoves: st.taskMoves + 1, moves: st.moves + 1, trail };
  if (value === target) return advance(cfg, next, events);
  const to = taskStart(cfg, st.step);
  events.push({ type: 'miss', index: st.step, count, value, wraps }, { type: 'reset', to });
  return { state: { ...next, value: to, taskMoves: 0, trail: [], resets: st.resets + 1 }, events };
}

/** Splněná zkouška: další začne od svého startu, po poslední je konec. */
function advance(cfg: TideConfig, st: TideState, events: TideEvent[]): Result {
  events.push({ type: 'step', index: st.step, target: cfg.tasks[st.step].target, trail: st.trail });
  const step = st.step + 1;
  const complete = step >= cfg.tasks.length;
  if (complete) {
    events.push({ type: 'complete' });
    return { state: { ...st, step, complete }, events };
  }
  return { state: { ...st, step, value: taskStart(cfg, step), taskMoves: 0, trail: [] }, events };
}
