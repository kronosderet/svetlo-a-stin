/**
 * Soubory s postupem od třídy: co učitel přetáhl (i celá složka) nebo vybral, přečtení každého souboru
 * zvlášť a zařazení do přehledu. Pravidlo celého modulu: žádný student se nesmí ztratit potichu.
 * Kreslí to ui/screens/TeacherScreen.svelte, výpočty nad studenty jsou v classOverview.ts.
 */
import { sameProgress } from '../progress/merge';
import { covers, parseProgress, savedAt } from '../progress/progressFile';
import type { ProgressData } from '../progress/progress.svelte.ts';
import type { Student } from './classOverview';
import { lang, tr } from '../../i18n';

/** Soubor k přečtení a kde ležel („třída/Jana.json“; mimo složku jen název). */
export interface ClassFile {
  file: File;
  path: string;
}

/** Co se našlo v tom, co učitel přetáhl. */
export interface Found {
  files: ClassFile[];
  /** Věty pro učitele: co se nedalo otevřít nebo se přeskočilo. */
  problems: string[];
}

/** Soubory, které do složek přidává systém. Přeskočí se beze slova. */
const SYSTEM = /^(\..*|desktop\.ini|thumbs\.db)$/i;
/** Kolik přeskočených souborů se vypíše jménem. */
const NAMED = 3;

/** Všechno, co ve složce leží. Prohlížeč vydává obsah po částech, prázdná část znamená konec. */
async function childrenOf(dir: FileSystemDirectoryEntry): Promise<FileSystemEntry[]> {
  const reader = dir.createReader();
  const out: FileSystemEntry[] = [];
  for (;;) {
    const part = await new Promise<FileSystemEntry[]>((done, fail) => reader.readEntries(done, fail));
    if (part.length === 0) return out;
    out.push(...part);
  }
}

/** Projde složku i s vnořenými. Co nejde otevřít, vypíše a jde dál. */
async function walk(entry: FileSystemEntry, found: Found, skipped: string[]): Promise<void> {
  const path = entry.fullPath.replace(/^\//, '');
  try {
    if (entry.isDirectory) for (const child of await childrenOf(entry as FileSystemDirectoryEntry)) await walk(child, found, skipped);
    else if (/\.json$/i.test(entry.name)) {
      const file = await new Promise<File>((done, fail) => (entry as FileSystemFileEntry).file(done, fail));
      found.files.push({ file, path });
    } else if (!SYSTEM.test(entry.name)) skipped.push(entry.name);
  } catch {
    found.problems.push(tr`${path}: Nejde otevřít.`);
  }
}

/**
 * Soubory z přetažení, složky i s vnořenými. Položky se musí vyzvednout hned v obsluze události drop:
 * po prvním čekání je prohlížeč zahodí.
 */
export function droppedFiles(data: DataTransfer): Promise<Found> {
  const items = [...(data.items ?? [])].filter((i) => i.kind === 'file').map((i) => ({ entry: i.webkitGetAsEntry?.() ?? null, file: i.getAsFile() }));
  const loose = [...(data.files ?? [])];
  return (async () => {
    if (items.length === 0) return pickedFiles(loose);
    const found: Found = { files: [], problems: [] };
    const skipped: string[] = [];
    let folders = 0;
    for (const { entry, file } of items) {
      if (entry?.isDirectory) {
        folders++;
        await walk(entry, found, skipped);
      } else if (file) found.files.push({ file, path: file.name });
    }
    if (skipped.length) {
      const more = skipped.length > NAMED ? ` ${tr`a další (${skipped.length - NAMED})`}` : '';
      found.problems.push(tr`Přeskočeno, není to soubor .json: ${skipped.slice(0, NAMED).join(', ')}${more}.`);
    }
    if (folders && found.files.length === 0) found.problems.push(tr('V přetažené složce není žádný soubor s postupem.'));
    return found;
  })();
}

/** Soubory vybrané tlačítkem. */
export const pickedFiles = (files: Iterable<File>): Found => ({ files: [...files].map((file) => ({ file, path: file.name })), problems: [] });

/** Začátek názvu, který souboru dává hra, v obou jazycích: učitel dostává i soubory z druhé jazykové verze. */
const PREFIX = /^(Svetlo-a-Stin-postup|Light-and-Shadow-progress)(-|$|(?=[ (]))/i;
/** Co k názvu přidá prohlížeč nebo Windows, když soubor stejného názvu už ve složce je. */
const COPY = /(\s*\(\d+\)|\s+[-–] (kopie|copy))+$/i;

const stem = (file: string): string => file.replace(/\.json$/i, '').replace(COPY, '').trim();

/** Jméno z názvu souboru, když ho student ve hře nevyplnil. Prázdné, když v názvu žádné není. */
export const nameFromFile = (file: string): string => stem(file).replace(PREFIX, '').trim();

/** Přečte soubory, každý zvlášť: nečitelný se vypíše a ostatní se načtou. */
export async function readStudents(files: ClassFile[], levelIds: string[], kodexIds: string[]): Promise<{ students: Student[]; problems: string[] }> {
  const read = await Promise.all(
    files.map(async ({ file, path }): Promise<Student | string> => {
      let text: string;
      try {
        text = await file.text();
      } catch {
        return tr`${path}: Nejde otevřít.`;
      }
      const r = parseProgress(text, levelIds, kodexIds);
      if (!r.ok) return `${path}: ${r.reason}`;
      return { name: r.data.name || nameFromFile(file.name), file: file.name, path, saved: savedAt(text), data: r.data };
    }),
  );
  return { students: read.filter((s) => typeof s !== 'string'), problems: read.filter((s) => typeof s === 'string') };
}

/** Je v postupu b všechno, co v a? Tentýž student časem jen přidává: komnaty, pečetě i počty. */
function grows(a: ProgressData, b: ProgressData): boolean {
  return (
    covers(b, a) &&
    Object.entries(a.stats).every(([id, st]) => {
      const later = b.stats[id];
      return !!later && (Object.keys(st) as (keyof typeof st)[]).every((k) => later[k] >= st[k]);
    })
  );
}

/** Kopie téhož uložení: stejný čas uložení na tisícinu sekundy i stejný obsah. */
const isCopy = (a: Student, b: Student): boolean => !!a.saved && a.saved === b.saved && sameProgress(a.data, b.data);

/** Stejný soubor podle jména: stejné jméno i název souboru, nebo totéž místo ve složce. */
function sameFile(old: Student, fresh: Student): boolean {
  if (old.name && old.name === fresh.name && stem(old.file).toLowerCase() === stem(fresh.file).toLowerCase()) return true;
  // Kdo si jméno vyplnil až potom, ukládá dál do téhož souboru.
  return !!old.path?.includes('/') && old.path === fresh.path && (!old.name || old.name === fresh.name);
}

/** Přehled po přidání souborů a co se při tom stalo. */
export interface Added {
  students: Student[];
  /** Studenti, u kterých novější soubor nahradil starší. */
  replaced: string[];
  /** Studenti, u kterých v přehledu zůstal novější soubor, než je ten přidaný. */
  kept: string[];
  /** Stejné jméno i název souboru, ale jiný postup: v přehledu jsou oba. */
  twins: string[];
}

/**
 * Přidá studenty do přehledu. Znovu nahraný soubor nahradí svou starší podobu, jinak zůstanou oba:
 * soubor „Svetlo-a-Stin-postup.json“ má každý, kdo si nevyplnil jméno, a v jedné třídě jsou i dvě Jany.
 * Dva soubory z jednoho přetažení jsou dva studenti, pokud to není doslovná kopie.
 */
export function addStudents(list: readonly Student[], fresh: readonly Student[]): Added {
  const students = [...list];
  const added = new Set<Student>();
  const out: Added = { students, replaced: [], kept: [], twins: [] };
  for (const s of fresh) {
    if (students.some((o) => isCopy(o, s))) continue;
    const old = students.filter((o) => !added.has(o) && sameFile(o, s));
    const match = old.find((o) => grows(o.data, s.data)) ?? old.find((o) => grows(s.data, o.data));
    if (!match) {
      if (old.length) out.twins.push(s.name || s.file);
      students.push(s);
      added.add(s);
    } else if (grows(match.data, s.data)) {
      students[students.indexOf(match)] = s;
      added.add(s);
      out.replaced.push(s.name || s.file);
    } else {
      added.add(match);
      out.kept.push(match.name || match.file);
    }
  }
  // Beze jména až na konec. Pořadí stejných jmen je pořadí nahrání, ať se jejich čísla nemění.
  students.sort((a, b) => Number(!a.name) - Number(!b.name) || a.name.localeCompare(b.name, lang));
  return out;
}

/** Jak studenta v přehledu nazvat, aby ho šlo odlišit od ostatních. */
export interface Label {
  name: string;
  /** Soubor a čas uložení: jen když jméno samo nestačí. */
  note: string;
}

/** Popisky studentů v pořadí přehledu: stejná jména dostanou číslo a pod sebe soubor s časem uložení. */
export function labelsOf(students: readonly Student[]): Label[] {
  const count = new Map<string, number>();
  for (const s of students) count.set(s.name, (count.get(s.name) ?? 0) + 1);
  const used = new Map<string, number>();
  return students.map((s) => {
    const name = s.name || tr('Beze jména');
    if (s.name && count.get(s.name) === 1) return { name, note: '' };
    const k = (used.get(s.name) ?? 0) + 1;
    used.set(s.name, k);
    const time = s.saved ? new Date(s.saved).toLocaleString(lang === 'cs' ? 'cs-CZ' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '';
    return { name: count.get(s.name) === 1 ? name : `${name} (${k})`, note: [s.path || s.file, time].filter(Boolean).join(', ') };
  });
}
