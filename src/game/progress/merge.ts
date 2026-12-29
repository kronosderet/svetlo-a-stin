/**
 * Postup ve více kartách. Hra otevřená dvakrát (dvě karty, nebo karta a nainstalovaná hra) má jedno
 * úložiště, ale každá karta drží postup i v paměti. Kdyby ho jen zapisovala celý, smazala by, co mezitím
 * přibylo jinde (KS-01). Proto se před zápisem i po cizím zápisu slučuje.
 * Čisté funkce bez prohlížeče: čtení textu z úložiště a sloučení. Kdy se slučuje a kdy ne (smazaný postup,
 * načtený soubor), řídí progress.svelte.ts.
 */
import { LAYOUT, mergeCounts, mergeSeals, migrateKodexIds, migrateLevelIds } from './migrate';
import type { LevelRecord, ProgressData } from './progress.svelte.ts';
import { emptyStats, type RoomStats, type StairsResult } from './roomStats';

/** Prázdný postup nového hráče. */
export function emptyProgress(): ProgressData {
  return { version: 1, layout: LAYOUT, levels: {}, stats: {}, stairs: {}, name: '', kodex: [], seen: [] };
}

/** Postup přečtený z úložiště. */
export interface Stored {
  data: ProgressData;
  /** Zapsala ho starší verze hry: číslování je převedené a v úložišti ještě není. */
  older: boolean;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const obj = <T>(v: Record<string, T> | undefined): Record<string, T> => (isObj(v) ? v : {});
const list = (v: unknown): string[] => (Array.isArray(v) ? v : []);

/** Přečte text z úložiště a převede staré číslování komnat. Null: nic tam není, nebo to postup není. */
export function readStored(raw: string | null): Stored | null {
  let data: unknown;
  try {
    data = JSON.parse(raw ?? 'null');
  } catch {
    return null;
  }
  if (!isObj(data) || data.version !== 1) return null;
  const p = { ...emptyProgress(), ...data } as ProgressData;
  const loaded: ProgressData = { ...p, levels: obj(p.levels), stats: obj(p.stats), stairs: obj(p.stairs), kodex: list(p.kodex), seen: list(p.seen) };
  // Postup z novější verze hry (stejný prohlížeč, starší uložená verze): nepřevádět a nepřepsat starším číslem.
  if (typeof data.layout === 'number' && data.layout > LAYOUT) return { data: loaded, older: false };
  if (data.layout === LAYOUT) return { data: loaded, older: false };
  return {
    data: {
      ...loaded,
      levels: migrateLevelIds(loaded.levels, data.layout, mergeSeals),
      stats: migrateLevelIds(loaded.stats, data.layout, mergeCounts),
      kodex: migrateKodexIds(loaded.kodex),
      seen: migrateKodexIds(loaded.seen),
      layout: LAYOUT,
    },
    older: true,
  };
}

/** Postup, ve kterém se ještě nic nestalo (nový hráč, nebo právě smazaný postup). */
export const isBlank = (p: ProgressData): boolean => [p.levels, p.stats, p.stairs ?? {}, p.kodex].every((part) => Object.keys(part).length === 0);

/** Pečetě komnaty z obou karet: jednou získaná zůstane. Pole, která tahle verze nezná, se neztratí. */
function joinLevel(a: LevelRecord, b: LevelRecord): LevelRecord {
  const or = (key: 'solved' | 'skill' | 'pure') => !!a.seals?.[key] || !!b.seals?.[key];
  return { ...a, ...b, seals: { ...a.seals, ...b.seals, solved: or('solved'), skill: or('skill'), pure: or('pure') } };
}

/** Počet: co je v úložišti a co tahle karta přidala od posledního společného stavu. */
const joinCount = (base = 0, mine = 0, stored = 0): number => Math.max(base, stored) + Math.max(0, mine - base);

function joinStats(base: RoomStats | undefined, mine: RoomStats | undefined, stored: RoomStats | undefined): RoomStats {
  const out: RoomStats = { ...emptyStats(), ...mine, ...stored };
  for (const key of Object.keys(out) as (keyof RoomStats)[]) {
    if (typeof out[key] === 'number') out[key] = joinCount(base?.[key], mine?.[key], stored?.[key]);
  }
  return out;
}

/** Strážce schodů: platí první průchod, tedy ten, který už v úložišti je. Přičtou se jen vlastní pokusy. */
function joinStairs(base: StairsResult | undefined, mine: StairsResult | undefined, stored: StairsResult | undefined): StairsResult {
  return { ...((stored ?? mine) as StairsResult), tries: joinCount(base?.tries, mine?.tries, stored?.tries) };
}

/** Sjednotí záznamy podle klíčů: pořadí z úložiště, na konec to, co má jen tahle karta. */
function joinKeys<T>(mine: Record<string, T>, stored: Record<string, T>, join: (key: string) => T): Record<string, T> {
  const out: Record<string, T> = {};
  for (const key of [...Object.keys(stored), ...Object.keys(mine)]) out[key] ??= join(key);
  return out;
}

const sameSong = (a: number[] | undefined, b: number[] | undefined): boolean => (a ?? []).join() === (b ?? []).join();

/**
 * Sloučí postup téhož hráče ze dvou karet.
 * @param base poslední stav, který tahle karta s úložištěm sdílela
 * @param mine postup v téhle kartě (base a to, co od té doby přidala)
 * @param stored postup v úložišti, zapsaný jinou kartou
 * Komnaty, pečetě a Kodex se sjednotí, k počtům se přičte jen vlastní přírůstek a jméno i píseň zůstanou
 * z úložiště, když je mezitím nezměnila tahle karta. Postup téhož hráče nikdy neubývá: když v úložišti
 * něco z base chybí, přepsala ho karta, která o tom ještě nevěděla, a chybějící se vrátí.
 */
export function joinProgress(base: ProgressData, mine: ProgressData, stored: ProgressData): ProgressData {
  const [bs, ms, ss] = [base.stats, mine.stats, stored.stats];
  const [bg, mg, sg] = [base.stairs ?? {}, mine.stairs ?? {}, stored.stairs ?? {}];
  const song = sameSong(mine.song, base.song) ? (stored.song ?? mine.song) : mine.song;
  const out: ProgressData = {
    ...mine,
    ...stored,
    layout: Math.max(mine.layout, stored.layout),
    levels: joinKeys(mine.levels, stored.levels, (id) => (mine.levels[id] && stored.levels[id] ? joinLevel(mine.levels[id], stored.levels[id]) : (stored.levels[id] ?? mine.levels[id]))),
    stats: joinKeys(ms, ss, (id) => joinStats(bs[id], ms[id], ss[id])),
    stairs: joinKeys(mg, sg, (floor) => joinStairs(bg[floor], mg[floor], sg[floor])),
    name: mine.name === base.name ? stored.name : mine.name,
    kodex: [...new Set([...stored.kodex, ...mine.kodex])],
    seen: [...new Set([...stored.seen, ...mine.seen])],
  };
  if (song) out.song = song;
  return out;
}

/** Klíče seřazené, prázdná volitelná pole vynechaná: na pořadí, v jakém záznamy vznikly, nezáleží. */
function canonical(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(canonical);
  if (!isObj(v)) return v;
  return Object.fromEntries(
    Object.keys(v)
      .sort()
      .map((k) => [k, canonical(v[k])]),
  );
}

/** Nesou dva postupy totéž? Podle toho karta pozná, jestli má sloučený stav zapsat. */
export function sameProgress(a: ProgressData, b: ProgressData): boolean {
  const text = (p: ProgressData) => JSON.stringify(canonical({ ...p, stairs: p.stairs ?? {}, kodex: [...p.kodex].sort(), seen: [...p.seen].sort() }));
  return text(a) === text(b);
}
