/**
 * Soubor s postupem: hráč si postup uloží třeba do školního OneDrive a na jiném počítači
 * ho zase načte. Čistá logika bez prohlížeče: zápis, kontrola a porovnání.
 * Práci se souborem v prohlížeči dělá progressLink.svelte.ts, stejný formát čte i přehled třídy
 * (teacher/classOverview.ts přes ui/screens/TeacherScreen.svelte).
 */
import { LAYOUT, mergeCounts, mergeSeals, migrateKodexIds, migrateLevelIds } from './migrate';
import type { LevelRecord, ProgressData, RoomStats, StairsResult } from './progress.svelte.ts';
import { tr } from '../../i18n';

/** Výchozí název souboru, když hráč nemá vyplněné jméno. */
export const FILE_NAME = `${tr('Svetlo-a-Stin-postup')}.json`;

/** Název souboru i se jménem hráče, ať se soubory od celé třídy nepletou. */
export function fileNameFor(name: string): string {
  const clean = name.replace(/[\\/:*?"<>|]+/g, '').trim().replace(/\s+/g, '-');
  return clean ? `${tr('Svetlo-a-Stin-postup')}-${clean}.json` : FILE_NAME;
}
/**
 * Značka formátu. Od rozvržení 5 je nová: verze do 0.4 alpha čtou jen starou značku, takže soubor z novější
 * verze odmítnou, místo aby ho přečetly jako své číslování komnat a pak uložily poškozený.
 */
const FORMAT = 'svetlo-a-stin-postup-2';
/** Značka souborů do rozvržení 4. Hra je dál čte a převede. */
const LEGACY_FORMAT = 'svetlo-a-stin-postup';

/**
 * Text souboru s postupem: obal se značkou formátu a časem uložení (format, verze, ulozeno)
 * a v něm postup (postup) v aktuálním číslování komnat.
 */
export function serializeProgress(p: ProgressData, now = new Date()): string {
  // Volitelná pole se zapíšou, jen když něco nesou: soubor bez nich je stejný jako ze starší verze.
  const stairs = p.stairs && Object.keys(p.stairs).length ? { stairs: p.stairs } : {};
  const song = p.song?.length ? { song: p.song } : {};
  // Postup z novější verze (jiná karta už běží na ní) si číslo rozvržení nechá: tahle verze by ho označila špatně.
  const layout = Math.max(p.layout, LAYOUT);
  const file = {
    format: FORMAT,
    verze: 3,
    ulozeno: now.toISOString(),
    postup: { version: 1, layout, name: p.name, levels: p.levels, stats: p.stats, ...stairs, ...song, kodex: p.kodex, seen: p.seen },
  };
  return JSON.stringify(file, null, 2);
}

/** Výsledek čtení souboru: postup, nebo důvod odmítnutí jako věta pro hráče. */
export type ParseResult = { ok: true; data: ProgressData } | { ok: false; reason: string };

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Přečte soubor a ponechá jen komnaty a záznamy Kodexu, které hra zná. Starší číslování převede,
 * soubor z novější verze hry odmítne; počty ořízne na nezáporná celá čísla.
 */
export function parseProgress(text: string, levelIds: string[], kodexIds: string[]): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, reason: tr('Soubor se nedá přečíst.') };
  }
  if (!isRecord(raw) || (raw.format !== FORMAT && raw.format !== LEGACY_FORMAT) || !isRecord(raw.postup)) {
    return { ok: false, reason: tr('Tohle není soubor s postupem Světla & Stínu.') };
  }
  const src = raw.postup;
  // Číslování komnat z novější verze hry tahle verze nezná: převod by postup poškodil.
  if (typeof src.layout === 'number' && src.layout > LAYOUT) {
    return { ok: false, reason: tr('Soubor uložila novější verze hry. Otevři novější verzi a soubor načti v ní.') };
  }
  const levels: Record<string, LevelRecord> = {};
  if (isRecord(src.levels)) {
    // Soubor uložený ve starším rozvržení komnat má jejich původní čísla.
    const saved = src.layout === LAYOUT ? src.levels : migrateLevelIds(src.levels, src.layout, mergeSeals);
    for (const [id, rec] of Object.entries(saved)) {
      if (!levelIds.includes(id) || !isRecord(rec) || !isRecord(rec.seals)) continue;
      levels[id] = { seals: { solved: true, skill: rec.seals.skill === true, pure: rec.seals.pure === true } };
    }
  }
  const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
  const stats: Record<string, RoomStats> = {};
  if (isRecord(src.stats)) {
    const saved = src.layout === LAYOUT ? src.stats : migrateLevelIds(src.stats, src.layout, mergeCounts);
    for (const [id, st] of Object.entries(saved)) {
      if (!levelIds.includes(id) || !isRecord(st)) continue;
      stats[id] = {
        entered: count(st.entered),
        solved: count(st.solved),
        extra: count(st.extra),
        hints: count(st.hints),
        stepHints: count(st.stepHints),
        quizMistakes: count(st.quizMistakes),
      };
    }
  }
  // Strážce schodů (volitelné pole od 0.4.6): jen patra, která hra zná, a jen smysluplné počty.
  const stairs: Record<string, StairsResult> = {};
  if (isRecord(src.stairs)) {
    const floors = new Set(levelIds.map((id) => id.slice(0, id.indexOf('-'))));
    for (const [floor, r] of Object.entries(src.stairs)) {
      if (!floors.has(floor) || !isRecord(r)) continue;
      const total = count(r.total);
      const clean = count(r.clean);
      if (total < 1 || clean > total) continue;
      stairs[floor] = { clean, total, tries: Math.max(1, count(r.tries)) };
    }
  }
  const name = typeof src.name === 'string' ? src.name.trim().slice(0, 40) : '';
  // Píseň pro Srdce (volitelné pole od 0.6): nejvýš osm oktáv.
  const song = Array.isArray(src.song) && src.song.length > 0 && src.song.length <= 8 && src.song.every((c) => Number.isInteger(c) && c >= 0 && c <= 255) ? (src.song as number[]) : null;
  // Záznamy Kodexu sloučených komnat přejdou na nový záznam, neznámé se zahodí.
  const known = (list: unknown, ids: string[]) =>
    Array.isArray(list) ? migrateKodexIds(list.filter((k): k is string => typeof k === 'string')).filter((k) => ids.includes(k)) : [];
  return {
    ok: true,
    data: {
      version: 1,
      layout: LAYOUT,
      levels,
      stats,
      ...(Object.keys(stairs).length ? { stairs } : {}),
      name,
      ...(song ? { song } : {}),
      kodex: known(src.kodex, kodexIds),
      seen: known(src.seen, kodexIds),
    },
  };
}

/** Kdy hra soubor uložila (ISO čas z obalu), nebo prázdný text, když tam platný čas není. */
export function savedAt(text: string): string {
  try {
    const time = (JSON.parse(text) as { ulozeno?: unknown }).ulozeno;
    return typeof time === 'string' && !Number.isNaN(Date.parse(time)) ? time : '';
  } catch {
    return '';
  }
}

/** Obsahuje postup `a` všechno, co je v `b` (každou komnatu a pečeť)? */
export function covers(a: ProgressData, b: ProgressData): boolean {
  return Object.entries(b.levels).every(([id, rec]) => {
    const mine = a.levels[id];
    return !!mine && (mine.seals.skill || !rec.seals.skill) && (mine.seals.pure || !rec.seals.pure);
  });
}

/** Počet hotových komnat v postupu (pro porovnání postupu v prohlížeči a v souboru). */
export const roomCount = (p: ProgressData): number => Object.keys(p.levels).length;
