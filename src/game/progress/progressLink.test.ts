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
  const file = {
    name: 'Jana.json',
    createWritable: async () => {
      await disk;
      let text = '';
      return { write: async (t: string) => void (text = t), close: async () => void writes.push(text) };
    },
  };
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) });
  vi.stubGlobal('window', {
    addEventListener: (type: string, fn: (e: { key: string }) => void) => type === 'storage' && onStorage.push(fn),
    showSaveFilePicker: async () => file,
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
