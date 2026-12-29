/**
 * Archetyp „Nápis“: chrám rozsvítí kombinaci a hráč na kamenných kotoučích nastaví její
 * hodnotu (čtení: dvojková → desítková).
 * Pro závěrečnou zkoušku aktu umí i opačný směr (zápis): kotouč ukáže číslo a hráč ho
 * rozsvítí krystaly. Každá úloha začíná ve tmě a s kotouči na nule.
 * Plynoucí nápis (stream, Velký nápis) se čte zleva: krystaly přicházejí po jednom, starší
 * zhasnou a hráč na kotoučích drží váhu všeho, co už prošlo (zdvoj a přičti, Hornerovo schéma).
 * Čistě funkční: každá operace vrací nový stav a seznam událostí pro UI.
 * Stav drží game/archetypes/inscriptionGame.svelte.ts, kreslí ui/inscription/Inscription.svelte,
 * hlášky o chybách skládá game/words/inscriptionWords.ts; úlohy píše content/act1.ts a generators1.ts.
 */
import { flipBit, isBitSet, maxValue, popcount } from '../bits';
import { spell } from '../utf8';

/** Jedna úloha: přečíst hodnotu (read), rozsvítit číslo (write), nebo číst plynoucí nápis (stream). */
export type InscriptionTask =
  | { dir: 'read'; value: number }
  /** from: co svítí na začátku (Kniha znaků: velké písmeno, ze kterého má být malé); jinak tma. */
  | { dir: 'write'; value: number; from?: number }
  | { dir: 'stream'; value: number };

/** Zadání Nápisu: šířka nápisu, úlohy po sobě a soustava kotoučů. */
export interface InscriptionConfig {
  /** Počet krystalů nápisu. */
  bits: number;
  tasks: InscriptionTask[];
  /** Soustava kotoučů: 10 = desítková čísla, 16 = glyfy (každý kotouč je jedna čtveřice krystalů). */
  radix?: 10 | 16;
  /**
   * Kniha znaků (V-2): oktáva je znak podle ASCII. words = slova, která úlohy po znacích skládají
   * (dohromady tolik znaků, kolik je úloh). Kotouče mezi znaky zůstanou, jak je hráč nastavil.
   * utf8 (Háčky a čárky, V-11): písmeno s háčkem mají dvě úlohy, odkaz na knihu a místo v ní (core/utf8.ts).
   * given (Poslední zpráva, V-7): kolik prvních znaků už svítí hotových a úlohu nemá.
   */
  book?: { words: string[]; utf8?: true; given?: number };
}

/** Rozehraný Nápis (neměnný; každý tah vrací nový). */
export interface InscriptionState {
  /** Index aktuální úlohy. */
  step: number;
  /** Krystaly, které hráč rozsvěcí při zápisu. */
  mask: number;
  /** Číslo na kotoučích při čtení. */
  dial: number;
  moves: number;
  mistakes: number;
  /** Zbytečné doteky v aktuální úloze zápisu: ty, které světlo od zadání vzdálily. */
  strays: number;
  /** Poslední chybný odhad při čtení (UI ho porovná s nápisem). */
  lastGuess: number | null;
  /** Plynoucí nápis: kolik krystalů už zhaslo (nejnovější krystal je passed-tý zleva, od nuly). */
  passed: number;
  complete: boolean;
}

/** Co se při tahu stalo; UI podle toho hraje zvuky, Echo mluví a čtečka hlásí. */
export type InscriptionEvent =
  | { type: 'toggle'; bit: number; on: boolean }
  /** U plynoucího nápisu je target váha všeho, co zatím prošlo, a kotouče se vrátí na tu předchozí. */
  | { type: 'wrong'; guess: number; target: number }
  /** Plynoucí nápis: kotouče zapadly, starší krystaly zhasly a zleva přišel další (index od nuly). */
  | { type: 'arrive'; index: number; on: boolean }
  /**
   * Zápis nemá Potvrdit, chybu hlásí sám: slip = typická chyba, na které hráč chvíli zůstal
   * (hra ji pojmenuje), null = další zbytečný dotek. Obojí rozzáří Nápovědu jako chybné čtení.
   */
  | { type: 'slip'; mask: number; target: number; slip: ReadSlip | null }
  | { type: 'step'; index: number; task: InscriptionTask }
  | { type: 'complete' };

type Result = { state: InscriptionState; events: InscriptionEvent[] };

/** Počet kotoučů: kolik číslic má největší hodnota (desítkově 15 → 2, 255 → 3; glyfů na čtveřici jeden). */
export const dialWheels = (bits: number, radix: 10 | 16 = 10): number =>
  radix === 16 ? Math.ceil(bits / 4) : String(maxValue(bits)).length;

/** Co svítí na začátku úlohy: zápis s výchozím světlem, jinak tma. */
const startMask = (task: InscriptionTask | undefined): number => (task?.dir === 'write' ? (task.from ?? 0) : 0);

/** Výchozí stav: první úloha, krystaly ve tmě (nebo ve výchozím světle úlohy), kotouče na nule. */
export function initInscription(cfg?: InscriptionConfig): InscriptionState {
  return { step: 0, mask: startMask(cfg?.tasks[0]), dial: 0, moves: 0, mistakes: 0, strays: 0, lastGuess: null, passed: 0, complete: false };
}

/** Úloha, která se právě řeší (po dokončení null). */
export function currentTask(cfg: InscriptionConfig, st: InscriptionState): InscriptionTask | null {
  return st.complete ? null : (cfg.tasks[st.step] ?? null);
}

/**
 * Kniha znaků: písmeno, které skládá úloha step (po poslední úloze poslední), kolikátý znak to je a co
 * v něm oktáva dělá. page = kniha, ve které se hledá (null = první kniha, tabulka ASCII), lead = oktáva
 * je teprve odkaz na knihu.
 */
export function bookSpot(cfg: InscriptionConfig, step: number): { char: string; index: number; page: number | null; lead: boolean } | null {
  if (!cfg.book) return null;
  const all = spell(cfg.book.words);
  let from = -all.slice(0, cfg.book.given ?? 0).reduce((n, { bytes }) => n + bytes.length, 0);
  for (const [index, { char, bytes }] of all.entries()) {
    const at = step - from;
    if (at < bytes.length || index === all.length - 1) {
      const second = bytes.length > 1 && at > 0;
      return { char, index, page: second ? bytes[0] : null, lead: bytes.length > 1 && !second };
    }
    from += bytes.length;
  }
  return null;
}

/** Plynoucí nápis: kolik krystalů přijde. Vede jednička, takže je to délka zápisu hodnoty. */
export const streamLength = (value: number): number => (value > 0 ? 32 - Math.clz32(value) : 1);

/** Plynoucí nápis: váha všeho, co zatím prošlo (passed zhaslých krystalů a nejnovější). */
export const streamValue = (value: number, passed: number): number => value >>> Math.max(0, streamLength(value) - passed - 1);

/** Plynoucí nápis: svítí nejnovější krystal? */
export const streamOn = (value: number, passed: number): boolean => (streamValue(value, passed) & 1) === 1;

/**
 * Číslo, které musí ukázat kotouče, aby zapadly: hodnota nápisu při čtení, u plynoucího nápisu
 * váha všeho, co zatím prošlo. Zápis kotouče nemá (null).
 */
export function dialTarget(cfg: InscriptionConfig, st: InscriptionState): number | null {
  const task = currentTask(cfg, st);
  if (!task || task.dir === 'write') return null;
  return task.dir === 'stream' ? streamValue(task.value, st.passed) : task.value;
}

/**
 * Kombinace, kterou krystaly právě ukazují: nápis při čtení, hráčovo světlo při zápisu. Plynoucí
 * nápis ukazuje jen nejnovější krystal (starší zhasly), celý až po dokončení.
 */
export function shownMask(cfg: InscriptionConfig, st: InscriptionState): number {
  const task = st.complete ? cfg.tasks[cfg.tasks.length - 1] : cfg.tasks[st.step];
  if (!task) return 0;
  if (task.dir === 'stream' && !st.complete) return streamOn(task.value, st.passed) ? 1 : 0;
  return task.dir === 'write' && !st.complete ? st.mask : task.value;
}

/** Úloha splněná: další od tmy (nebo svého výchozího světla) a s kotouči na nule; po poslední zůstane vidět poslední zápis. */
function advance(cfg: InscriptionConfig, st: InscriptionState, moves: number, events: InscriptionEvent[]): Result {
  const task = cfg.tasks[st.step];
  events.push({ type: 'step', index: st.step, task });
  const step = st.step + 1;
  const complete = step >= cfg.tasks.length;
  if (complete) events.push({ type: 'complete' });
  return {
    state: { ...st, step, mask: complete ? st.mask : startMask(cfg.tasks[step]), dial: cfg.book ? st.dial : 0, moves, strays: 0, lastGuess: null, passed: 0, complete },
    events,
  };
}

/**
 * Zápis: přepne krystal. Jakmile světlo váží požadovanou hodnotu, úloha je splněná.
 * Dotek, po kterém krystal nesedí se zadáním, je zbytečný. První bývá překlep, každý další
 * se hlásí (slip bez jména), ať se slepému naklikávání rozzáří Nápověda.
 */
export function toggle(cfg: InscriptionConfig, st: InscriptionState, bit: number): Result {
  const task = currentTask(cfg, st);
  if (!task || task.dir !== 'write' || bit < 0 || bit >= cfg.bits) return { state: st, events: [] };
  const mask = flipBit(st.mask, bit);
  const events: InscriptionEvent[] = [{ type: 'toggle', bit, on: isBitSet(mask, bit) }];
  const away = isBitSet(mask ^ task.value, bit);
  const strays = st.strays + (away ? 1 : 0);
  if (away && strays > 1) events.push({ type: 'slip', mask, target: task.value, slip: null });
  const next = { ...st, mask, strays };
  if (mask === task.value) return advance(cfg, next, st.moves + 1, events);
  return { state: { ...next, moves: st.moves + 1 }, events };
}

/** Čtení (i plynoucího nápisu): nastaví kotouče (není to tah). */
export function setDial(cfg: InscriptionConfig, st: InscriptionState, value: number): InscriptionState {
  const task = currentTask(cfg, st);
  if (!task || task.dir === 'write') return st;
  const radix = cfg.radix ?? 10;
  const limit = radix ** dialWheels(cfg.bits, radix) - 1;
  return { ...st, dial: Math.max(0, Math.min(limit, Math.trunc(value))) };
}

/** Čtení: potvrdí číslo na kotoučích. Každé potvrzení je jeden tah. */
export function confirm(cfg: InscriptionConfig, st: InscriptionState): Result {
  const task = currentTask(cfg, st);
  if (!task || task.dir === 'write') return { state: st, events: [] };
  if (task.dir === 'stream') return confirmStream(cfg, st, task.value);
  if (st.dial === task.value) return advance(cfg, st, st.moves + 1, []);
  return {
    state: { ...st, moves: st.moves + 1, mistakes: st.mistakes + 1, lastGuess: st.dial },
    events: [{ type: 'wrong', guess: st.dial, target: task.value }],
  };
}

/**
 * Plynoucí nápis: správná váha pustí další krystal, po posledním je úloha splněná. Chybná váha
 * nezapadne a kotouče se vrátí na váhu, která zapadla naposledy (před prvním krystalem na nulu):
 * starší krystaly zhasly, takže jinak by ji hráč neměl odkud vzít.
 */
function confirmStream(cfg: InscriptionConfig, st: InscriptionState, value: number): Result {
  const want = streamValue(value, st.passed);
  const moves = st.moves + 1;
  if (st.dial !== want) {
    return {
      state: { ...st, dial: want >>> 1, moves, mistakes: st.mistakes + 1, lastGuess: st.dial },
      events: [{ type: 'wrong', guess: st.dial, target: want }],
    };
  }
  if (st.passed + 1 >= streamLength(value)) return advance(cfg, st, moves, []);
  const passed = st.passed + 1;
  return { state: { ...st, passed, moves, lastGuess: null }, events: [{ type: 'arrive', index: passed, on: streamOn(value, passed) }] };
}

/** Pootočí jedním kotoučem (wheel 0 = nejlevější) o delta s přetočením 9 → 0 (u glyfů F → 0). */
export function nudgeDial(value: number, wheel: number, delta: number, wheels: number, radix = 10): number {
  const place = radix ** (wheels - 1 - wheel);
  const digit = Math.floor(value / place) % radix;
  const next = (((digit + delta) % radix) + radix) % radix;
  return value + (next - digit) * place;
}

/** Napsaná číslice se přidá zprava, nejlevější kotouč se uvolní (jako na kalkulačce). */
export function pushDigit(value: number, digit: number, wheels: number, radix = 10): number {
  return (value * radix + digit) % radix ** wheels;
}

/**
 * Nejmenší možný počet tahů: jedno potvrzení na nápis, jeden dotek na každý krystal zápisu,
 * který se liší od výchozího světla,
 * a u plynoucího nápisu jedno potvrzení na každý krystal.
 */
export function par(cfg: InscriptionConfig): number {
  const cost = (t: InscriptionTask): number => (t.dir === 'read' ? 1 : t.dir === 'stream' ? streamLength(t.value) : popcount(t.value ^ (t.from ?? 0)));
  return cfg.tasks.reduce((sum, t) => sum + cost(t), 0);
}

/**
 * Typická chyba čtení nebo zápisu, kterou jde poznat z čísla na kotoučích (z krystalů):
 *  - swap:    dvojznak s prohozenými glyfy (levá čtveřice na pravém kotouči),
 *  - nibbles: dvojznak, v němž je zrcadlově každá čtveřice zvlášť (glyfy na svém místě),
 *  - mirror:  nápis čtený zrcadlově (nejlehčí krystal vlevo),
 *  - count:   hráč spočítal svítící krystaly místo jejich vah (jen čtení),
 *  - decimal: na glyfových kotoučích je desítkový zápis hodnoty (3C = 60 → kotouče 6 a 0, jen čtení),
 *  - one:     liší se jediný krystal (weight = jeho váha).
 */
export type ReadSlip = { kind: 'swap' | 'nibbles' | 'mirror' | 'count' | 'decimal' } | { kind: 'one'; weight: number };

/** Zrcadlový obraz nápisu: krystal i se přesune na místo bits − 1 − i. */
export function mirrored(value: number, bits: number): number {
  let out = 0;
  for (let i = 0; i < bits; i++) if (isBitSet(value, i)) out |= 1 << (bits - 1 - i);
  return out >>> 0;
}

/** Dvojznak s prohozenými glyfy: B6 → 6B. */
export const swappedGlyphs = (value: number): number => ((value & 0x0f) << 4) | ((value >>> 4) & 0x0f);

/** Dvojznak se zrcadlem v každé čtveřici zvlášť: B6 (1011 0110) → D6 (1101 0110). */
export const mirroredNibbles = (value: number): number => (mirrored(value >>> 4, 4) << 4) | mirrored(value & 0x0f, 4);

/** Chyby ve směru: prohozené glyfy, zrcadlo po čtveřicích (jen dvojznak), zrcadlo celého nápisu. */
function directionSlip(cfg: InscriptionConfig, guess: number, value: number): ReadSlip | null {
  const pair = cfg.radix === 16 && cfg.bits === 8;
  if (pair && guess === swappedGlyphs(value)) return { kind: 'swap' };
  if (pair && guess === mirroredNibbles(value)) return { kind: 'nibbles' };
  if (guess === mirrored(value, cfg.bits)) return { kind: 'mirror' };
  return null;
}

/**
 * Glyfové kotouče ukazují desítkový zápis hodnoty: 3C = 60 → kotouče 6 a 0. Co se na kotouče
 * nevejde (A5 = 165, u jednoho glyfu B = 11), z toho zbudou poslední číslice, jak je nechá
 * psaní na klávesnici (65, 1). Kotouče na nule jsou jako nenastavené, ty se za zápis nepočítají.
 * U C a D (12 → 2, 13 → 3) se poslední číslice rovná i počtu světel: readSlip pak vrátí count
 * a věta (readSlipLine) pokryje obojí.
 */
export function decimalOnDials(cfg: InscriptionConfig, guess: number, value: number): boolean {
  if (cfg.radix !== 16 || value < 10 || guess === 0) return false;
  const wheels = dialWheels(cfg.bits, 16);
  const shown = guess.toString(16).padStart(wheels, '0');
  return /^\d+$/.test(shown) && shown === String(value).padStart(wheels, '0').slice(-wheels);
}

/** Pozná typickou chybu čtení, nebo vrátí null (chyba bez jména, nebo žádná). */
export function readSlip(cfg: InscriptionConfig, guess: number, value: number): ReadSlip | null {
  if (guess === value || guess < 0 || guess > maxValue(cfg.bits)) return null;
  const dir = directionSlip(cfg, guess, value);
  if (dir) return dir;
  if (guess === popcount(value)) return { kind: 'count' };
  if (decimalOnDials(cfg, guess, value)) return { kind: 'decimal' };
  const diff = guess ^ value;
  if (popcount(diff) === 1) return { kind: 'one', weight: diff };
  return null;
}

/**
 * Pozná typickou chybu zápisu z rozsvícených krystalů (stejně jako readSlip u čtení, jen bez
 * počtu světel, který při zápisu nic neznamená). Tma není pokus, proto nic nehlásí.
 */
export function writeSlip(cfg: InscriptionConfig, mask: number, value: number): ReadSlip | null {
  if (mask === value || mask <= 0 || mask > maxValue(cfg.bits)) return null;
  const dir = directionSlip(cfg, mask, value);
  if (dir) return dir;
  const diff = mask ^ value;
  return popcount(diff) === 1 ? { kind: 'one', weight: diff } : null;
}

/**
 * Typická chyba plynoucího nápisu (guess = číslo na kotoučích, passed jako ve stavu):
 *  - double: nový krystal jen přičtený, bez zdvojení starších (u stínu kotouče beze změny),
 *  - add:    zdvojeno, ale svítící nový krystal chybí,
 *  - mirror: čteno zrcadlově, první krystal s váhou 1,
 *  - ahead:  váhy, jako by bylo známo, kolik krystalů ještě přijde (první krystal 128, 64…).
 */
export type StreamSlip = 'double' | 'add' | 'mirror' | 'ahead';

/** Pozná typickou chybu plynoucího nápisu, nebo vrátí null (chyba bez jména, nebo žádná). */
export function streamSlip(value: number, passed: number, guess: number): StreamSlip | null {
  const want = streamValue(value, passed);
  if (guess === want || guess < 0) return null;
  const prev = want >>> 1;
  const on = want & 1;
  if (prev > 0 && guess === prev + on) return 'double';
  if (prev > 0 && on && guess === 2 * prev) return 'add';
  if (passed > 0 && guess === mirrored(want, passed + 1)) return 'mirror';
  const ratio = guess / want;
  if (guess > want && Number.isInteger(ratio) && (ratio & (ratio - 1)) === 0) return 'ahead';
  return null;
}

/** Krystal, který nápověda 3. stupně doporučí přepnout (jen při zápisu). */
export function hintBit(cfg: InscriptionConfig, st: InscriptionState): number | null {
  const task = currentTask(cfg, st);
  if (!task || task.dir !== 'write') return null;
  const diff = st.mask ^ task.value;
  for (let i = cfg.bits - 1; i >= 0; i--) if (isBitSet(diff, i)) return i;
  return null;
}
