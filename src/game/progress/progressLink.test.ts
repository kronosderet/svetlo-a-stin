/**
 * Spojení se souborem s postupem (progressLink.svelte.ts), když je hra otevřená ve více kartách: soubor se
 * doplní i o to, co hráč dohrál v jiné kartě, a postup dalšího hráče se do souboru předchozího nedostane.
 * Okno pro výběr souboru a soubor sám jsou tu náhrady s vlastní pamětí.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { ProgressData } from './progress.svelte.ts';

const KEY = 'svetlo-stin.progress.v1';
const EPOCH = 'svetlo-stin.progress.epoch';
const seals = { solved: true, skill: true, pure: true };
const other = (p: Partial<ProgressData>) => JSON.stringify({ version: 1, layout: 7, levels: {}, stats: {}, stairs: {}, name: '', kodex: [], seen: [], ...p });

let store: Map<string, string>;
/** Obsah souboru po každém zápisu. */
let writes: string[];
/** Disk: dokud je zavřený, zápis do souboru čeká. */
let disk: Promise<void>;
let onStorage: ((e: { key: string }) => void)[];
let progress: typeof import('./progress.svelte.ts');
let link: typeof import('./progressLink.svelte.ts');
/** Okno prohlížeče, na které hra čeká (výběr souboru, povolení zápisu). */
let dialog: Promise<void>;

const flush = async () => {
  for (let k = 0; k < 10; k++) await Promise.resolve();
};
const inFile = (): ProgressData => JSON.parse(writes.at(-1)!).postup;
/** Jiná karta zapsala do úložiště a téhle o tom přišla zpráva. */
const foreign = (key: string, text: string) => {
  store.set(key, text);
  onStorage.forEach((fn) => fn({ key }));
};

beforeEach(async () => {
  store = new Map();
  writes = [];
  onStorage = [];
  disk = Promise.resolve();
  dialog = Promise.resolve();
  const file = {
    name: 'Jana.json',
    getFile: async () => ({ text: async () => writes.at(-1)! }),
    requestPermission: async () => (await dialog, 'granted'),
    createWritable: async () => {
      await disk;
      let text = '';
      return { write: async (t: string) => void (text = t), close: async () => void writes.push(text) };
    },
  };
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) });
  vi.stubGlobal('window', {
    addEventListener: (type: string, fn: (e: { key: string }) => void) => type === 'storage' && onStorage.push(fn),
    showSaveFilePicker: async () => (await dialog, file),
    showOpenFilePicker: async () => [file],
  });
  vi.resetModules();
  progress = await import('./progress.svelte.ts');
  link = await import('./progressLink.svelte.ts');
  progress.recordResult('I-0', { seals });
  await link.saveToFile();
  expect(link.fileLink.name).toBe('Jana.json');
});
afterEach(() => vi.unstubAllGlobals());

it('komnata dohraná v jiné kartě se do spojeného souboru doplní', async () => {
  foreign(KEY, other({ levels: { 'I-0': { seals }, 'I-1': { seals } } }));
  await flush();
  expect(Object.keys(inFile().levels)).toEqual(['I-0', 'I-1']);
  expect(link.fileLink.name).toBe('Jana.json');
});

it('po smazání postupu v jiné kartě se soubor odpojí a další hráč do něj nezapíše', async () => {
  const before = writes.length;
  foreign(EPOCH, 'nove');
  foreign(KEY, other({}));
  progress.recordResult('I-1', { seals });
  await flush();
  expect(writes).toHaveLength(before);
  expect(Object.keys(inFile().levels)).toEqual(['I-0']);
  expect(link.fileLink).toMatchObject({ name: null, offer: null, error: true });
  expect(link.fileLink.message).toContain('Jana.json');
});

it('zápis na pomalý disk nese postup z chvíle, kdy vznikl, ne postup dalšího hráče', async () => {
  let open = () => {};
  disk = new Promise((done) => (open = done));
  progress.recordResult('I-1', { seals });
  link.unlinkFile();
  progress.resetProgress();
  open();
  await flush();
  await new Promise((done) => setTimeout(done, 0));
  expect(Object.keys(inFile().levels)).toEqual(['I-0', 'I-1']);
});

/** Jiná karta smaže postup a začne v ní hrát někdo další. */
const nextPlayer = () => {
  foreign(EPOCH, 'nove');
  foreign(KEY, other({ name: 'Petr' }));
};
const gate = () => {
  let open = () => {};
  const wait = new Promise<void>((done) => (open = done));
  return { wait, open };
};

it.each(['okno pro výběr souboru', 'pomalý disk'])('uložení, které čeká na %s, se k postupu dalšího hráče nepřipojí', async (what) => {
  link.unlinkFile();
  const { wait, open } = gate();
  if (what === 'pomalý disk') disk = wait;
  else dialog = wait;
  const saving = link.saveToFile();
  await flush();
  nextPlayer();
  open();
  await saving;
  progress.recordResult('I-1', { seals });
  await flush();
  expect(inFile().name).toBe('');
  expect(Object.keys(inFile().levels)).toEqual(['I-0']);
  expect(link.fileLink).toMatchObject({ name: null, offer: null, error: true });
});

it('načtený soubor, u kterého hráč teprve povoluje zápis, se postupem dalšího hráče nepřepíše', async () => {
  await link.pickAndLoad();
  expect(link.fileLink.offer).toBe('Jana.json');
  const { wait, open } = gate();
  dialog = wait;
  const before = writes.length;
  const linking = link.keepSavingToLoaded();
  await flush();
  nextPlayer();
  open();
  await linking;
  expect(writes).toHaveLength(before);
  expect(link.fileLink.name).toBeNull();
});

it('vadný zápis do starého souboru nepřeruší ukládání do nového', async () => {
  disk = Promise.reject(new Error('disk'));
  progress.recordResult('I-1', { seals });
  await flush();
  disk = Promise.resolve();
  expect(link.fileLink.name).toBeNull();
  await link.saveToFile();
  expect(link.fileLink).toMatchObject({ name: 'Jana.json', error: false });
});
