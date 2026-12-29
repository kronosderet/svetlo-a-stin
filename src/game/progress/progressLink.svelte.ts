/**
 * Spojení se souborem s postupem. V Edge a Chrome si hráč soubor vybere sám (třeba ve školním
 * OneDrive) a hra do něj po každé komnatě postup doplní. Jinde se soubor stáhne a načte ručně.
 * Spojení platí jen do zavření stránky: na sdíleném počítači se další hráč nezapíše do cizího souboru.
 * Ze stejného důvodu se soubor odpojí, když postup v jiné kartě někdo smaže nebo nahradí.
 * Formát a kontrolu souboru řeší progressFile.ts; ovládání je v ui/ProgressFile.svelte, stav
 * spojení čtou i mapa, vítězná deska a Nastavení.
 */
import { KODEX } from '../../content/kodex';
import { LEVELS } from '../../content/levels';
import { covers, fileNameFor, parseProgress, roomCount, serializeProgress } from './progressFile';
import { onProgressReplaced, onProgressSaved, progress, progressSnapshot, replaceProgress, type ProgressData } from './progress.svelte.ts';
import { plural } from '../words/text';
import { tr } from '../../i18n';

/** Výřez File System Access API, který hra potřebuje (standardní typy DOM ho zatím nemají celé). */
interface Writable {
  write(data: string): Promise<void>;
  close(): Promise<void>;
}

/** Odkaz na soubor vybraný hráčem; přes něj jde soubor číst i přepisovat bez dalšího výběru. */
interface FileHandle {
  name: string;
  getFile(): Promise<File>;
  createWritable(): Promise<Writable>;
  requestPermission?(options: { mode: 'readwrite' }): Promise<PermissionState>;
}

type PickerWindow = Window & {
  showSaveFilePicker?: (options: object) => Promise<FileHandle>;
  showOpenFilePicker?: (options: object) => Promise<FileHandle[]>;
};

const TYPES = [{ description: tr('Postup Světla & Stínu'), accept: { 'application/json': ['.json'] } }];

/** Reaktivní stav spojení se souborem pro UI. */
export const fileLink = $state({
  /** Soubor, do kterého se postup průběžně ukládá. */
  name: null as string | null,
  /** Načtený soubor, do kterého zatím nejde zapisovat: stačí jeden klik na povolení. */
  offer: null as string | null,
  /** Poslední zpráva pro hráče (prázdná = nic neukazovat). */
  message: '',
  /** Zpráva hlásí chybu. */
  error: false,
});

/** Spojený soubor, do kterého se po každém uložení postup zapíše. */
let handle: FileHandle | null = null;
/** Načtený soubor, který čeká na povolení zápisu (keepSavingToLoaded). */
let pending: FileHandle | null = null;
/** Zápisy jdou po sobě, ať se dva rychlé zápisy do souboru nepřekryjí. */
let queue: Promise<void> = Promise.resolve();
/**
 * Přibude, kdykoli postup začne patřit někomu jinému (smazání, načtení souboru, i v jiné kartě). Uložení, které
 * čeká na okno prohlížeče nebo na pomalý disk, podle toho pozná, že soubor už k postupu nepatří.
 */
let owner = 0;

/** Okno s výběrem souborů (showSaveFilePicker a showOpenFilePicker mají jen Edge a Chrome). */
const pickers = (): PickerWindow => window as PickerWindow;

/** Zpráva pro hráče u ovládání souboru s postupem. */
function say(message: string, error = false): void {
  fileLink.message = message;
  fileLink.error = error;
}

const rooms = (p: ProgressData): string => {
  const n = roomCount(p);
  return `${n} ${plural(n, 'komnata', 'komnaty', 'komnat')}`;
};

/** Zapíše do souboru text postupu z téhle chvíle: než se pomalý disk otevře, může postup patřit někomu jinému. */
async function writeTo(h: FileHandle, text = serializeProgress(progressSnapshot())): Promise<void> {
  const w = await h.createWritable();
  await w.write(text);
  await w.close();
}

/** Od teď se postup po každém uložení zapíše do souboru h. */
function link(h: FileHandle): void {
  handle = h;
  pending = null;
  fileLink.name = h.name;
  fileLink.offer = null;
}

// Po každém uložení postupu v prohlížeči se doplní i spojený soubor.
onProgressSaved(() => {
  const h = handle;
  if (!h) return;
  const text = serializeProgress(progressSnapshot());
  queue = queue
    .then(() => writeTo(h, text))
    .catch(() => {
      if (handle === h) detach();
      say(tr('Do souboru se už nedaří ukládat. Ulož postup znovu.'), true);
    });
});

// Postup teď patří jinému hráči: do souboru toho předchozího se nesmí dostat.
onProgressReplaced(() => {
  owner++;
  const name = handle?.name;
  if (!name && !pending) return;
  detach();
  if (name) say(tr`Postup v jiné kartě někdo smazal nebo načetl ze souboru. Do souboru ${name} se už neukládá.`, true);
});

/** Uloží postup: v Edge a Chrome do zvoleného souboru (a dál průběžně), jinde stažením. */
export async function saveToFile(): Promise<void> {
  const showSave = pickers().showSaveFilePicker;
  if (typeof showSave === 'function') {
    const before = owner;
    try {
      const h = await showSave.call(window, { suggestedName: fileNameFor(progress.name), types: TYPES });
      if (owner !== before) return notYours(h);
      await writeTo(h);
      if (owner !== before) return notYours(h);
      link(h);
      say(tr`Uloženo do souboru ${h.name}. Po každé komnatě se postup do souboru doplní sám.`);
    } catch (e) {
      if ((e as Error).name !== 'AbortError') say(tr('Soubor se nepodařilo uložit.'), true);
    }
    return;
  }
  const url = URL.createObjectURL(new Blob([serializeProgress(progressSnapshot())], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileNameFor(progress.name);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  say(tr`Soubor ${fileNameFor(progress.name)} se stáhl. Ulož si ho do svého OneDrive nebo na Disk Google.`);
}

/** Otevře okno pro výběr souboru. Vrací false, když to prohlížeč neumí (pak poslouží <input type="file">). */
export async function pickAndLoad(): Promise<boolean> {
  const showOpen = pickers().showOpenFilePicker;
  if (typeof showOpen !== 'function') return false;
  try {
    const [h] = await showOpen.call(window, { types: TYPES, multiple: false });
    if (await loadText(await (await h.getFile()).text())) {
      pending = h;
      fileLink.offer = h.name;
    }
  } catch (e) {
    if ((e as Error).name !== 'AbortError') say(tr('Soubor se nepodařilo otevřít.'), true);
  }
  return true;
}

/** Načte postup ze souboru vybraného přes <input type="file"> (prohlížeče bez výběru souborů). */
export async function loadFile(file: File): Promise<void> {
  await loadText(await file.text());
}

/**
 * Zkontroluje text souboru a nahradí jím postup v prohlížeči. Když by se tím ztratilo něco,
 * co v souboru není, zeptá se hráče. Vrací true, když se postup načetl.
 */
async function loadText(text: string): Promise<boolean> {
  const r = parseProgress(
    text,
    LEVELS.map((l) => l.id),
    KODEX.map((k) => k.id),
  );
  if (!r.ok) {
    say(r.reason, true);
    return false;
  }
  const local = progressSnapshot();
  if (roomCount(local) > 0 && !covers(r.data, local)) {
    const ok = window.confirm(
      tr`V tomto prohlížeči je uložený jiný postup (${rooms(local)}). Nahradit ho postupem ze souboru (${rooms(r.data)})?`,
    );
    if (!ok) {
      say(tr('Načtení zrušeno, postup v prohlížeči zůstal beze změny.'));
      return false;
    }
  }
  unlinkFile();
  replaceProgress(r.data);
  say(tr`Postup načten: ${rooms(r.data)}.`);
  return true;
}

/** Po načtení: povolí zápis do stejného souboru, aby se do něj postup dál ukládal. */
export async function keepSavingToLoaded(): Promise<void> {
  const h = pending;
  if (!h) return;
  const before = owner;
  try {
    const state = await h.requestPermission?.({ mode: 'readwrite' });
    if (owner !== before) return notYours(h);
    if (state && state !== 'granted') {
      say(tr('Bez povolení zápisu do souboru ukládat nejde.'), true);
      return;
    }
    await writeTo(h);
    if (owner !== before) return notYours(h);
    link(h);
    say(tr`Postup se teď průběžně ukládá do souboru ${h.name}.`);
  } catch {
    say(tr('Do souboru se nepodařilo zapisovat.'), true);
  }
}

/** Postup dostal nového majitele, než se uložení stihlo dokončit: soubor zůstane tomu předchozímu. */
function notYours(h: FileHandle): void {
  say(tr`Postup mezitím patří někomu jinému. Do souboru ${h.name} se neukládá.`, true);
}

/** Odpojí soubor (třeba při smazání postupu, aby se další hráč nezapsal do cizího souboru). */
export function unlinkFile(): void {
  owner++;
  detach();
}

/** Zapomene spojený i čekající soubor. Postup dál patří témuž hráči. */
function detach(): void {
  handle = null;
  pending = null;
  fileLink.name = null;
  fileLink.offer = null;
  say('');
}
