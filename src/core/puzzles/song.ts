/**
 * Archetyp „Zpěv“ (Finále, Srdce Observatoře): píseň je program, řádek jeden rozkaz a rozkaz jedna oktáva.
 * Levá čtveřice řekne, co udělat, pravá s jakým číslem. Srdce má čtyři krystaly, drží tedy 0 až 15
 * a hodnotu si mezi údery pamatuje. Druhy úloh:
 *  - beat:   údery řádků dojít k číslu (splní se sám),
 *  - tip:    přečíst rozkaz a říct, co bude Srdce po úderu držet,
 *  - write:  rozsvítit rozkazy, které vedou ze stejného čísla ke stejnému cíli,
 *  - order:  z karet složit píseň, která skončí na daném čísle,
 *  - fix:    najít a opravit řádek, který zní falešně,
 *  - short:  zapsat jedním řádkem, co jich dělá víc,
 *  - why:    poslechnout píseň a určit, proč skončila,
 *  - return: místo Ticha se vrátit na dřívější řádek,
 *  - own:    vlastní píseň, která nikdy neskončí a střídá samé světlo a samý stín.
 * Čistě funkční: act() vrací nový stav a události, edit() jen změnu desky (volná hra). Stav drží
 * game/archetypes/songGame.svelte.ts, kreslí ui/song/, texty skládá game/words/songWords.ts.
 */

/** Co rozkaz udělá. again = pokračuj řádkem n, silence = píseň končí. */
export type Op = 'silence' | 'set' | 'add' | 'double' | 'halve' | 'flip' | 'again';

/** Rozkazy podle levého glyfu; ostatní glyfy Srdce nezná. */
export const OPS: readonly Op[] = ['silence', 'set', 'add', 'double', 'halve', 'flip', 'again'];
/** Největší číslo, které se do čtyř krystalů Srdce vejde. */
export const HEART_MAX = 15;

/** Rozkaz oktávy; null = Srdce ho nezná. Ticho je jen samý stín, 00. */
export function opOf(code: number): Op | null {
  const op = OPS[code >> 4] ?? null;
  return op === 'silence' && code !== 0 ? null : op;
}
/** Číslo rozkazu (pravý glyf). */
export const numberOf = (code: number): number => code & 15;
/** Oktáva rozkazu. */
export const codeFor = (op: Op, n: number): number => (OPS.indexOf(op) << 4) | n;

/** Co Srdce drží po úderu. Co se do čtyř krystalů nevejde, přeteče. Návrat ani Ticho hodnotu nemění. */
export function strike(code: number, heart: number): number {
  const n = numberOf(code);
  switch (opOf(code)) {
    case 'set':
      return n;
    case 'add':
      return (heart + n) & HEART_MAX;
    case 'double':
      return (heart << n) & HEART_MAX;
    case 'halve':
      return heart >> n;
    case 'flip':
      return heart ^ n;
    default:
      return heart;
  }
}

/** Jeden úder písně: který řádek zazněl a co Srdce drží po něm. Návrat (rings = false) nezní, jen přeskočí. */
export interface Beat {
  line: number;
  code: number;
  heart: number;
  rings: boolean;
}

/** Celá píseň: údery do konce, nebo do chvíle, kdy se začne opakovat (back = úder, na který se vrací). */
export interface Run {
  beats: Beat[];
  /** silence = Ticho nebo prázdná police za písní, loop = nikdy neskončí, unknown = rozkaz, který Srdce nezná. */
  end: 'silence' | 'loop' | 'unknown';
  back: number | null;
  /** Řádek, na kterém Srdce přestalo (od nuly, i za koncem písně); u smyčky null. */
  stop: number | null;
}

/**
 * Zazpívá píseň od prvního řádku. Srdce má šestnáct hodnot a píseň pár řádků, takže se po čase buď zastaví,
 * nebo se vrátí do stavu, ve kterém už bylo: pak se opakuje navždy. Za posledním řádkem je prázdná police,
 * tedy 00 a Ticho; stejně tak na řádku, který píseň nemá.
 */
export function run(lines: readonly number[], start = 0): Run {
  const beats: Beat[] = [];
  const seen = new Map<number, number>();
  let line = 0;
  let heart = start;
  for (;;) {
    const code = lines[line] ?? 0;
    const op = opOf(code);
    if (op === 'silence' || op === null) return { beats, end: op ?? 'unknown', back: null, stop: line };
    const back = seen.get(line * 16 + heart);
    if (back !== undefined) return { beats, end: 'loop', back, stop: null };
    seen.set(line * 16 + heart, beats.length);
    heart = strike(code, heart);
    beats.push({ line, code, heart, rings: op !== 'again' });
    line = op === 'again' ? numberOf(code) - 1 : line + 1;
  }
}

/** Úder číslo i, i za koncem zápisu: píseň, která se vrací, pokračuje od back dokola. */
export function beatAt(r: Run, i: number): Beat | undefined {
  if (i < r.beats.length || r.back === null) return r.beats[i];
  return r.beats[r.back + ((i - r.back) % (r.beats.length - r.back))];
}
/** Hodnoty, které zazněly (bez návratů). */
export const heard = (beats: readonly Beat[]): number[] => beats.filter((b) => b.rings).map((b) => b.heart);
/** Co zní dokola; prázdné, když píseň končí nebo se jen točí na návratech. */
export const cycleOf = (r: Run): number[] => (r.back === null ? [] : heard(r.beats.slice(r.back)));
/** Kolik úderů hra zahraje: celou píseň, u té, která se vrací, ještě jedno kolo navíc, ať je návrat slyšet. */
export const songLength = (r: Run): number => (r.back === null ? r.beats.length : Math.min(16, 2 * r.beats.length - r.back));
/** Zní píseň navždy dokola právě want, hned od začátku? Smyčka, ve které nic nezní, neplatí. */
export function repeats(r: Run, want: readonly number[]): boolean {
  if (cycleOf(r).length === 0) return false;
  const beats = Array.from({ length: 2 * r.beats.length }, (_, k) => beatAt(r, k)!);
  const values = heard(beats);
  return values.length >= want.length && values.every((v, k) => v === want[k % want.length]);
}
/** Co Srdce drží, když píseň skončí. */
export const finalOf = (r: Run, start = 0): number => r.beats[r.beats.length - 1]?.heart ?? start;

/** Střídá píseň navždy samé světlo a samý stín? Počítají se všechny údery, i ty před smyčkou. */
export function alternates(r: Run): boolean {
  const loop = cycleOf(r);
  if (loop.length < 2) return false;
  const all = [...heard(r.beats), loop[0]];
  return all.every((v, k) => (v === 0 || v === HEART_MAX) && (k === 0 || v !== all[k - 1]));
}

/** Dělá rozkaz totéž co píseň, ať Srdce začne na čemkoli? Vrátí první začátek, kde se liší, jinak null. */
export function differsAt(lines: readonly number[], code: number): number | null {
  const op = opOf(code);
  for (let s = 0; s <= HEART_MAX; s++) if (op === null || finalOf(run(lines, s), s) !== strike(code, s)) return s;
  return null;
}

/** Všechny oktávy, které jediným úderem převedou start na goal. */
export function commandsFor(start: number, goal: number): number[] {
  return Array.from({ length: 256 }, (_, code) => code).filter((code) => {
    const op = opOf(code);
    return op !== null && op !== 'silence' && op !== 'again' && strike(code, start) === goal;
  });
}

/** Společné texty úlohy. */
interface TaskBase {
  /** Zadání úlohy nad deskou. */
  say: string;
  /** Náznak a strategie jen pro tuhle úlohu (jinak platí nápovědy komnaty). */
  hints?: [string, string];
  /** Rozkazy v knize u téhle úlohy, když jich hráč ještě nezná tolik jako ve zbytku komnaty. */
  book?: Op[];
  /** Co Echo řekne po splnění: u losovaných úloh patří věta k rozkazu, ne k pořadí úlohy (echo.step). */
  after?: string;
}

/** Údery řádků (F-0): dotek řádku je jeho úder. */
export interface BeatTask extends TaskBase {
  mode: 'beat';
  lines: number[];
  start: number;
  goal: number;
}
/** Čtení rozkazu: co bude Srdce držet po úderu. */
export interface TipTask extends TaskBase {
  mode: 'tip';
  code: number;
  start: number;
}
/** Zápis rozkazu: need různých oktáv, které ze start udělají goal. */
export interface WriteTask extends TaskBase {
  mode: 'write';
  start: number;
  goal: number;
  need: number;
}
/** Píseň z karet: slots řádků, každá karta nejvýš jednou, na konci má Srdce držet goal. */
export interface OrderTask extends TaskBase {
  mode: 'order';
  cards: number[];
  slots: number;
  goal: number;
}
/** Falešný tón: lines je píseň s chybou, good ta správná (předpis ukazuje jen její hodnoty). */
export interface FixTask extends TaskBase {
  mode: 'fix';
  lines: number[];
  good: number[];
}
/** Totéž jedním řádkem, pro každý začátek. */
export interface ShortTask extends TaskBase {
  mode: 'short';
  lines: number[];
}
/** Proč píseň skončila: možnosti se otevřou, až píseň zazní. */
export interface WhyTask extends TaskBase {
  mode: 'why';
  lines: number[];
  options: { label: string; why: string }[];
  correct: number;
  /** Ukázka kroku: proč právě ta možnost. */
  because: string;
}
/** Návrat: změnit jde jen poslední řádek, dokola má znít want. */
export interface ReturnTask extends TaskBase {
  mode: 'return';
  lines: number[];
  want: number[];
  /** Poslední řádek, který to splní (ukázka kroku). */
  answer: number;
}
/** Vlastní píseň: nikdy neskončí a střídá samé světlo a samý stín. */
export interface OwnTask extends TaskBase {
  mode: 'own';
  /** Nejkratší řešení (ukázka kroku a pečeť přesnosti). */
  best: number[];
}

export type SongTask = BeatTask | TipTask | WriteTask | OrderTask | FixTask | ShortTask | WhyTask | ReturnTask | OwnTask;

export interface SongConfig {
  tasks: SongTask[];
  /** Kniha rozkazů na desce: které už hráč zná (bez ní kniha chybí). */
  book?: Op[];
}

/** Rozehraný Zpěv (neměnný). Pole patří k druhu rozpracované úlohy, ostatní čekají prázdná. */
export interface SongState {
  step: number;
  /** Co Srdce drží, než zazní další úder. */
  heart: number;
  /** Oktávy, které hráč píše (write a short jednu, fix, return a own celou píseň). */
  lines: number[];
  /** Řádek, jehož oktávu hráč právě mění (−1 = žádný). */
  at: number;
  /** order: pořadí karet na řádcích. */
  picks: number[];
  /** write: rozkazy, které hráč už našel. */
  found: number[];
  /** tip: nastavené číslo. */
  tip: number;
  /** Kolik úderů písně je vidět; po každé změně desky znovu od nuly. */
  shown: number;
  /** why: možnosti, které hráč už zkusil špatně. */
  tried: number[];
  /**
   * own: píseň sedí, jde ale i kratší. open = hráč se rozhoduje, jestli ji nechá, shorter = hledá kratší.
   */
  offer: 'open' | 'shorter' | null;
  moves: number;
  mistakes: number;
  /** beat: údery, které hráče k cíli nepřiblížily. */
  strays: number;
  complete: boolean;
}

/** Co hráč na desce udělal. */
export type SongAction =
  /** Úder řádku (beat). */
  | { do: 'beat'; line: number }
  /** Další řádek písně (fix): jen poslech, tah to není. */
  | { do: 'next' }
  | { do: 'tip'; value: number }
  /** Krystal oktávy, kterou hráč píše: 7 vlevo, 0 vpravo. */
  | { do: 'toggle'; bit: number }
  | { do: 'line'; line: number }
  | { do: 'card'; card: number }
  | { do: 'back'; slot: number }
  | { do: 'add' }
  | { do: 'drop' }
  | { do: 'pick'; option: number }
  /** Delší vlastní píseň, kterou Srdce přijalo: hledat kratší, nebo ji nechat. */
  | { do: 'shorter' }
  | { do: 'keep' }
  /** Úder, porovnání nebo zpěv celé písně: vyhodnotí desku. */
  | { do: 'sing' };

export type SongEvent =
  /** part: jeden tón znějící písně (melodii čtečce řekne až výsledek). */
  | { type: 'beat'; line: number; code: number; from: number; heart: number; rings: boolean; part?: boolean }
  | { type: 'set' }
  | { type: 'toggle'; bit: number; on: boolean }
  | { type: 'line'; line: number }
  | { type: 'card'; card: number; slot: number }
  | { type: 'back'; card: number }
  | { type: 'lines'; count: number }
  /** beat: druhý a další úder, který k cíli nepřiblížil (rozzáří Nápovědu). */
  | { type: 'slip' }
  | { type: 'found'; code: number; count: number }
  | { type: 'repeat'; code: number }
  /** why: píseň zazněla celá, možnosti se otevřely. */
  | { type: 'heard' }
  | { type: 'pick'; option: number; correct: boolean }
  | { type: 'wrong' }
  /** own: píseň o count řádcích sedí, jde ale i kratší. Hráč si vybere, co dál. */
  | { type: 'offer'; count: number }
  | { type: 'shorter' }
  /** lines: píseň, která úlohu splnila (null u úloh s jediným rozkazem). */
  | { type: 'step'; index: number; lines: readonly number[] | null }
  | { type: 'complete' };

type Result = { state: SongState; events: SongEvent[] };

/** Krok, který ukázka kroku doporučí; null = všechno sedí a zbývá udeřit nebo zazpívat. */
export type SongHint =
  | { beat: number }
  | { tip: number }
  | { bit: number; on: boolean }
  | { line: number }
  | { card: number }
  | { slot: number }
  | { add: true }
  | { drop: true }
  | { play: true }
  | { shorter: true }
  | { option: number };

/** Nejvíc řádků vlastní písně: ve hře, a ve volné hře. */
export const MAX_LINES = 5;
export const FREE_LINES = 8;

/** Úloha, která se právě řeší (po dokončení null). */
export const currentTask = (cfg: SongConfig, st: SongState): SongTask | null => (st.complete ? null : (cfg.tasks[st.step] ?? null));
/** Úloha na desce: po dokončení zůstává poslední. */
export const shownTask = (cfg: SongConfig, st: SongState): SongTask => cfg.tasks[Math.min(st.step, cfg.tasks.length - 1)];

/** Píseň, která je na desce a dá se zazpívat; null u úloh s jediným rozkazem. */
export function songOn(task: SongTask, st: SongState): number[] | null {
  switch (task.mode) {
    case 'order':
      return st.picks.map((k) => task.cards[k]);
    case 'fix':
    case 'return':
    case 'own':
      return st.lines;
    case 'why':
      return task.lines;
    default:
      return null;
  }
}
/** Která oktáva se píše: řádek at, když jde změnit. */
export const editedCode = (st: SongState): number | null => st.lines[st.at] ?? null;

/** Počet úderů nejkratší cesty ze start na goal po každém prvním řádku; Infinity, když cesta nevede. */
export function distance(lines: readonly number[], start: number, goal: number): number {
  let front = [start];
  const seen = new Set(front);
  for (let n = 0; front.length; n++) {
    if (front.includes(goal)) return n;
    front = [...new Set(front.flatMap((h) => lines.map((c) => strike(c, h))))].filter((h) => !seen.has(h));
    front.forEach((h) => seen.add(h));
  }
  return Infinity;
}

const ORDERS = new WeakMap<OrderTask, number[]>();
/** Pořadí karet, které dá píseň s cílem (první nalezené; úlohy mají jediné, hlídá to levels.test.ts). */
export function orderSolution(task: OrderTask): number[] {
  let best = ORDERS.get(task);
  if (!best) {
    best = orderSolutions(task)[0] ?? [];
    ORDERS.set(task, best);
  }
  return best;
}
/** Všechna pořadí karet, která vyjdou na goal. */
export function orderSolutions(task: Pick<OrderTask, 'cards' | 'slots' | 'goal'>): number[][] {
  const out: number[][] = [];
  const grow = (picks: number[], heart: number) => {
    if (picks.length === task.slots) {
      if (heart === task.goal) out.push(picks);
      return;
    }
    task.cards.forEach((code, k) => {
      if (!picks.includes(k)) grow([...picks, k], strike(code, heart));
    });
  };
  grow([], 0);
  return out;
}

/** Předpis opravované písně: co má který řádek zaznít. */
export const wanted = (task: FixTask): number[] => heard(run(task.good).beats);
/** První řádek, od kterého se píseň rozchází s předpisem (−1 = sedí). */
export function falseLine(task: FixTask, lines: readonly number[]): number {
  const { beats } = run(lines);
  return wanted(task).findIndex((v, k) => !(beats[k]?.rings && beats[k].line === k && beats[k].heart === v));
}

/** write: hledaný rozkaz, ke kterému má rozsvícená oktáva nejblíž. */
export function nearestCommand(task: WriteTask, st: SongState): number {
  const left = commandsFor(task.start, task.goal).filter((c) => !st.found.some((f) => f >> 4 === c >> 4));
  const far = (c: number) => [...((c ^ (st.lines[0] ?? 0)) >>> 0).toString(2)].filter((d) => d === '1').length;
  return left.reduce((best, c) => (far(c) < far(best) ? c : best), left[0]);
}
/** short: jediný rozkaz, který udělá totéž (úlohy mají právě jeden). */
export const shortSolution = (task: Pick<ShortTask, 'lines'>): number =>
  Array.from({ length: 256 }, (_, code) => code).find((code) => opOf(code) !== 'again' && code !== 0 && differsAt(task.lines, code) === null) ?? 0;

type Blank = Pick<SongState, 'heart' | 'lines' | 'at' | 'picks' | 'found' | 'tip' | 'shown' | 'tried' | 'strays' | 'offer'>;
/** Prázdná deska úlohy. */
function blank(task: SongTask | undefined): Blank {
  const base: Blank = { heart: 0, lines: [], at: -1, picks: [], found: [], tip: 0, shown: 0, tried: [], strays: 0, offer: null };
  switch (task?.mode) {
    case 'beat':
    case 'tip':
      return { ...base, heart: task.start };
    case 'write':
      return { ...base, heart: task.start, lines: [0], at: 0 };
    case 'short':
    case 'own':
      return { ...base, lines: [0], at: 0 };
    case 'fix':
      return { ...base, lines: [...task.lines] };
    case 'return':
      return { ...base, lines: [...task.lines], at: task.lines.length - 1 };
    default:
      return base;
  }
}

/** Vyřešená deska úlohy. */
export function solvedBoard(task: SongTask): Partial<SongState> {
  const all = (lines: number[]) => songLength(run(lines));
  switch (task.mode) {
    case 'beat':
      return { heart: task.goal };
    case 'tip':
      return { heart: strike(task.code, task.start), tip: strike(task.code, task.start) };
    case 'write':
      return { heart: task.goal, lines: [commandsFor(task.start, task.goal)[0]], at: 0 };
    case 'order':
      return { picks: orderSolution(task), shown: task.slots };
    case 'fix':
      return { lines: [...task.good], at: -1, shown: all(task.good) };
    case 'short':
      return { lines: [shortSolution(task)], at: 0 };
    case 'why':
      return { shown: all(task.lines), tried: [] };
    case 'return': {
      const lines = [...task.lines.slice(0, -1), task.answer];
      return { lines, at: lines.length - 1, shown: all(lines) };
    }
    case 'own':
      return { lines: [...task.best], at: 0, shown: all(task.best) };
  }
}

export function initSong(cfg: SongConfig): SongState {
  return { step: 0, ...blank(cfg.tasks[0]), moves: 0, mistakes: 0, complete: false };
}

/** Sedí deska se zadáním? */
export function isRight(task: SongTask, st: SongState): boolean {
  switch (task.mode) {
    case 'beat':
      return st.heart === task.goal;
    case 'tip':
      return st.tip === strike(task.code, task.start);
    case 'write': {
      const code = st.lines[0];
      return commandsFor(task.start, task.goal).includes(code) && !st.found.some((f) => f >> 4 === code >> 4);
    }
    case 'order':
      return st.picks.length === task.slots && finalOf(run(songOn(task, st)!)) === task.goal;
    case 'fix':
      return falseLine(task, st.lines) < 0;
    case 'short':
      return opOf(st.lines[0]) !== 'again' && differsAt(task.lines, st.lines[0]) === null;
    case 'return':
      return repeats(run(st.lines), task.want);
    case 'own':
      return alternates(run(st.lines));
    case 'why':
      return false;
  }
}

/** Jde desku vyhodnotit? Skládaná píseň chce napřed všechny řádky, přijatá delší píseň rozhodnutí hráče. */
export const canSing = (task: SongTask, st: SongState): boolean => task.mode !== 'beat' && !(task.mode === 'order' && st.picks.length < task.slots) && st.offer !== 'open';
/** Jde na desce posouvat píseň po jednom úderu, aniž by to byl tah? */
export const canStep = (task: SongTask): boolean => task.mode === 'fix';
/** Smí hráč změnit řádek? Při opravě a vlastní písni kterýkoli, při návratu jen poslední. */
export const editable = (task: SongTask, st: SongState, line: number): boolean =>
  task.mode === 'fix' || task.mode === 'own' ? line >= 0 && line < st.lines.length : task.mode === 'return' && line === st.lines.length - 1;

/** Změna desky bez počítání (i ve volné hře); null = tah tady nejde nebo nic nemění. */
export function edit(task: SongTask, st: SongState, a: SongAction, free = false): { state: SongState; event: SongEvent } | null {
  switch (a.do) {
    case 'beat': {
      if (task.mode !== 'beat' || task.lines[a.line] === undefined) return null;
      const code = task.lines[a.line];
      const heart = strike(code, st.heart);
      return { state: { ...st, heart }, event: { type: 'beat', line: a.line, code, from: st.heart, heart, rings: true } };
    }
    case 'next': {
      if (!canStep(task) && !free) return null;
      const r = run(songOn(task, st) ?? []);
      // Po posledním úderu začne poslech znovu od prvního řádku.
      const at = beatAt(r, st.shown) ? st.shown : 0;
      const beat = beatAt(r, at);
      if (!beat) return null;
      return { state: { ...st, shown: at + 1 }, event: { type: 'beat', from: at ? beatAt(r, at - 1)!.heart : 0, ...beat } };
    }
    case 'tip': {
      const tip = Math.max(0, Math.min(HEART_MAX, Math.round(a.value)));
      return task.mode !== 'tip' || tip === st.tip ? null : { state: { ...st, tip }, event: { type: 'set' } };
    }
    case 'toggle': {
      const code = editedCode(st);
      if (code === null || a.bit < 0 || a.bit > 7) return null;
      const next = code ^ (1 << a.bit);
      return { state: { ...st, lines: st.lines.map((c, k) => (k === st.at ? next : c)), shown: 0 }, event: { type: 'toggle', bit: a.bit, on: ((next >> a.bit) & 1) === 1 } };
    }
    case 'line':
      return !editable(task, st, a.line) || a.line === st.at ? null : { state: { ...st, at: a.line }, event: { type: 'line', line: a.line } };
    case 'card':
      if (task.mode !== 'order' || a.card < 0 || a.card >= task.cards.length || st.picks.includes(a.card) || st.picks.length >= task.slots) return null;
      return { state: { ...st, picks: [...st.picks, a.card], shown: 0 }, event: { type: 'card', card: a.card, slot: st.picks.length } };
    case 'back':
      if (task.mode !== 'order' || st.picks[a.slot] === undefined) return null;
      return { state: { ...st, picks: st.picks.filter((_, k) => k !== a.slot), shown: 0 }, event: { type: 'back', card: st.picks[a.slot] } };
    case 'add':
      if (task.mode !== 'own' || st.lines.length >= (free ? FREE_LINES : MAX_LINES)) return null;
      return { state: { ...st, lines: [...st.lines, 0], at: st.lines.length, shown: 0 }, event: { type: 'lines', count: st.lines.length + 1 } };
    case 'drop': {
      if (task.mode !== 'own' || st.lines.length <= 1) return null;
      const lines = st.lines.slice(0, -1);
      return { state: { ...st, lines, at: Math.min(st.at, lines.length - 1), shown: 0 }, event: { type: 'lines', count: lines.length } };
    }
    case 'sing': {
      // Volná hra s jediným rozkazem: Srdce ho provede a drží výsledek dál.
      const code = task.mode === 'tip' ? task.code : task.mode === 'write' ? st.lines[0] : null;
      if (!free || code === null) return null;
      const heart = strike(code, st.heart);
      return { state: { ...st, heart, tip: task.mode === 'tip' ? heart : st.tip }, event: { type: 'beat', line: 0, code, from: st.heart, heart, rings: opOf(code) !== null } };
    }
    default:
      return null;
  }
}

/** Úloha splněná: další začíná prázdná; po poslední zůstane vidět vyřešená deska. */
function advance(cfg: SongConfig, st: SongState, events: SongEvent[]): Result {
  events.push({ type: 'step', index: st.step, lines: songOn(cfg.tasks[st.step], st) });
  const step = st.step + 1;
  if (step < cfg.tasks.length) return { state: { ...st, ...blank(cfg.tasks[step]), step }, events };
  events.push({ type: 'complete' });
  return { state: { ...st, step, complete: true }, events };
}

/**
 * Tah hráče. V beat je tah každý úder, jinde vyhodnocení (Udeř, Zpívej) nebo zkoušená možnost. Skládání písně,
 * krystaly oktávy ani poslech se nepočítají. Vlastní píseň delší než ta nejkratší Srdce přijme, ale hráč si
 * vybere, jestli ji nechá (pak stojí za každý řádek navíc krok), nebo zkusí kratší: to nestojí nic, pečeť
 * přesnosti patří dvěma řádkům, i když přišly až po třech.
 */
export function act(cfg: SongConfig, st: SongState, a: SongAction): Result {
  const task = currentTask(cfg, st);
  if (!task) return { state: st, events: [] };
  if (a.do === 'pick') {
    if (task.mode !== 'why' || !st.shown || !task.options[a.option] || st.tried.includes(a.option)) return { state: st, events: [] };
    const correct = a.option === task.correct;
    const events: SongEvent[] = [{ type: 'pick', option: a.option, correct }];
    if (correct) return advance(cfg, { ...st, moves: st.moves + 1 }, events);
    return { state: { ...st, moves: st.moves + 1, mistakes: st.mistakes + 1, tried: [...st.tried, a.option] }, events };
  }
  if (a.do === 'sing') return sing(cfg, st, task);
  if (a.do === 'shorter' || a.do === 'keep') {
    if (task.mode !== 'own' || st.offer !== 'open') return { state: st, events: [] };
    if (a.do === 'shorter') return { state: { ...st, offer: 'shorter' }, events: [{ type: 'shorter' }] };
    return advance(cfg, { ...st, offer: null, moves: st.moves + 1 + st.lines.length - task.best.length }, []);
  }
  const done = edit(task, st, a);
  if (!done) return { state: st, events: [] };
  // Kdo přijatou píseň začne měnit, hledá kratší i bez tlačítka.
  if (task.mode !== 'beat') return { state: { ...done.state, offer: st.offer && 'shorter' }, events: [done.event] };
  const before = distance(task.lines, st.heart, task.goal);
  const strays = st.strays + (distance(task.lines, done.state.heart, task.goal) < before ? 0 : 1);
  const events: SongEvent[] = [done.event];
  if (strays > 1 && strays > st.strays) events.push({ type: 'slip' });
  const next = { ...done.state, strays, moves: st.moves + 1 };
  return isRight(task, next) ? advance(cfg, next, events) : { state: next, events };
}

/** Udeř, Porovnej nebo Zpívej: vyhodnotí desku. */
function sing(cfg: SongConfig, st: SongState, task: SongTask): Result {
  if (!canSing(task, st)) return { state: st, events: [] };
  const lines = songOn(task, st);
  const shown = lines ? songLength(run(lines)) : 0;
  // Poslech písně, u které se teprve vybírá proč: tah to není.
  if (task.mode === 'why') return { state: { ...st, shown }, events: [{ type: 'heard' }] };
  const code = st.lines[0];
  if (task.mode === 'write' && st.found.some((f) => f >> 4 === code >> 4) && commandsFor(task.start, task.goal).includes(code)) {
    return { state: st, events: [{ type: 'repeat', code }] };
  }
  if (task.mode === 'own' && isRight(task, st) && st.lines.length > task.best.length) {
    return { state: { ...st, shown, offer: 'open' }, events: [{ type: 'offer', count: st.lines.length }] };
  }
  // Přijatý rozkaz Srdce provede: na desce po poslední úloze zůstane výsledek.
  const heart = isRight(task, st) && (task.mode === 'tip' || task.mode === 'write') ? strike(task.mode === 'tip' ? task.code : code, task.start) : st.heart;
  const next = { ...st, heart, shown, moves: st.moves + 1 };
  if (!isRight(task, st)) return { state: { ...next, mistakes: st.mistakes + 1 }, events: [{ type: 'wrong' }] };
  if (task.mode !== 'write') return advance(cfg, next, []);
  const found = [...st.found, code];
  const events: SongEvent[] = [{ type: 'found', code, count: found.length }];
  if (found.length >= task.need) return advance(cfg, { ...next, found }, events);
  return { state: { ...next, heart: task.start, found }, events };
}

/** Nejmenší možný počet tahů. */
export const par = (cfg: SongConfig): number =>
  cfg.tasks.reduce((sum, t) => sum + (t.mode === 'beat' ? distance(t.lines, t.start, t.goal) : t.mode === 'write' ? t.need : 1), 0);

/** První krystal oktávy, který nesedí (zleva); null = oktáva sedí. */
function wrongBit(code: number, want: number): SongHint | null {
  for (let bit = 7; bit >= 0; bit--) if (((code ^ want) >> bit) & 1) return { bit, on: ((want >> bit) & 1) === 1 };
  return null;
}

/** Oktáva, ke které ukázka kroku právě vede (u úloh, kde hráč rozsvěcuje krystaly). */
export function targetCode(task: SongTask, st: SongState): number | null {
  switch (task.mode) {
    case 'write':
      return nearestCommand(task, st);
    case 'short':
      return shortSolution(task);
    case 'fix':
      return task.good[falseLine(task, st.lines)] ?? null;
    case 'return':
      return task.answer;
    case 'own':
      return task.best[st.at] ?? null;
    default:
      return null;
  }
}

/** Další krok k řešení; null = deska sedí a zbývá udeřit nebo zazpívat. */
export function hint(cfg: SongConfig, st: SongState): SongHint | null {
  const task = currentTask(cfg, st);
  if (!task) return null;
  if (task.mode === 'why') return st.shown ? { option: task.correct } : { play: true };
  if (task.mode === 'beat') {
    const far = task.lines.map((c) => distance(task.lines, strike(c, st.heart), task.goal));
    return { beat: far.indexOf(Math.min(...far)) };
  }
  if (st.offer === 'open') return { shorter: true };
  if (isRight(task, st) && !(task.mode === 'own' && st.offer === 'shorter' && st.lines.length > task.best.length)) return null;
  switch (task.mode) {
    case 'tip':
      return { tip: strike(task.code, task.start) };
    case 'order': {
      const want = orderSolution(task);
      const slot = st.picks.findIndex((c, k) => c !== want[k]);
      return slot >= 0 ? { slot } : { card: want[st.picks.length] };
    }
    case 'fix': {
      const line = falseLine(task, st.lines);
      return line !== st.at ? { line } : wrongBit(st.lines[line], task.good[line]);
    }
    case 'own': {
      if (st.lines.length !== task.best.length) return st.lines.length < task.best.length ? { add: true } : { drop: true };
      const line = st.lines.findIndex((c, k) => c !== task.best[k]);
      return line !== st.at ? { line } : wrongBit(st.lines[line], task.best[line]);
    }
    case 'write':
    case 'short':
    case 'return':
      return wrongBit(st.lines[st.at], targetCode(task, st)!);
  }
}

/** Tah, který provede ukázaný krok. */
export function hintAction(h: SongHint): SongAction {
  if ('beat' in h) return { do: 'beat', line: h.beat };
  if ('tip' in h) return { do: 'tip', value: h.tip };
  if ('bit' in h) return { do: 'toggle', bit: h.bit };
  if ('line' in h) return { do: 'line', line: h.line };
  if ('card' in h) return { do: 'card', card: h.card };
  if ('slot' in h) return { do: 'back', slot: h.slot };
  if ('add' in h) return { do: 'add' };
  if ('drop' in h) return { do: 'drop' };
  if ('shorter' in h) return { do: 'shorter' };
  if ('option' in h) return { do: 'pick', option: h.option };
  return { do: 'sing' };
}
