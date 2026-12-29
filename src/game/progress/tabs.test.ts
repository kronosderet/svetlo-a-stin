/**
 * Postup ve více kartách (KS-01, progress.svelte.ts a merge.ts): dohraná komnata nesmí zmizet, když je hra
 * otevřená dvakrát, a smazaný ani načtený postup nesmí druhá karta vrátit zpátky. Každá karta je tu vlastní
 * kopie modulu nad společným úložištěm; události storage čekají ve frontě, takže test určuje, kdy dorazí.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LAYOUT } from './migrate';
import { joinProgress, emptyProgress, readStored, sameProgress } from './merge';
import type { ProgressData } from './progress.svelte.ts';
import { parseProgress, serializeProgress } from './progressFile';

type Store = typeof import('./progress.svelte.ts');
const KEY = 'svetlo-stin.progress.v1';
const seals = { solved: true, skill: true, pure: true };
const gate = { solved: true, skill: false, pure: false };

/** Společné úložiště a karty, které ho sdílejí. */
let store: Map<string, string>;
let tabs: Tab[];
/** Karta, jejíž kód právě běží: událost o jejím zápisu dostanou jen ty ostatní. */
let running: Tab | null = null;
/** Úložiště odmítá zápis (plné místo). */
let full = false;
/** Karta, která ještě vidí tenhle starší text postupu (prohlížeč jí cizí zápis nestihl předat). */
let stale: { tab: Tab; text: string } | null = null;

interface Tab {
  game: Store;
  /** Události, které kartě ještě nedorazily. */
  inbox: { key: string | null }[];
  listeners: Map<string, ((e: unknown) => void)[]>;
  saved: number;
  replaced: number;
}

const inTab = <T>(tab: Tab, fn: () => T): T => {
  const before = running;
  running = tab;
  try {
    return fn();
  } finally {
    running = before;
  }
};

/** Karta udělá něco s postupem. */
const act = (tab: Tab, fn: (g: Store) => void): void => inTab(tab, () => fn(tab.game));
/** Kartě dorazí čekající události (výchozí všechny). Vrací, kolik jich bylo. */
function deliver(tab: Tab, count = Infinity): number {
  let n = 0;
  while (tab.inbox.length && n < count) {
    const e = tab.inbox.shift()!;
    n++;
    inTab(tab, () => tab.listeners.get('storage')!.forEach((fn) => fn(e)));
  }
  return n;
}
/** Doručuje všem, dokud něco chodí. Karty si zápis nesmějí přehazovat donekonečna. */
function settle(): void {
  for (let round = 0; round < 20; round++) if (tabs.map((t) => deliver(t)).every((n) => n === 0)) return;
  throw new Error('karty si zápis přehazují donekonečna');
}

/** Otevře další kartu nad stejným úložištěm. */
async function openTab(): Promise<Tab> {
  const tab: Tab = { game: null as unknown as Store, inbox: [], listeners: new Map(), saved: 0, replaced: 0 };
  vi.resetModules();
  running = tab;
  tab.game = await import('./progress.svelte.ts');
  running = null;
  tab.game.onProgressSaved(() => tab.saved++);
  tab.game.onProgressReplaced(() => tab.replaced++);
  tabs.push(tab);
  return tab;
}

const stored = (): ProgressData => readStored(store.get(KEY) ?? null)!.data;
const now = (tab: Tab): ProgressData => tab.game.progressSnapshot();
const rooms = (p: ProgressData): string[] => Object.keys(p.levels).sort();
const solve = (tab: Tab, id: string, kodex?: string, s = seals) => act(tab, (g) => g.recordResult(id, { seals: s, moves: 5, par: 3, quizMistakes: 1 }, kodex));
/** Úložiště i všechny karty drží totéž. */
function agree(): void {
  for (const t of tabs) expect(sameProgress(now(t), stored())).toBe(true);
}

beforeEach(() => {
  store = new Map();
  tabs = [];
  full = false;
  stale = null;
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => (stale && stale.tab === running && key === KEY ? stale.text : (store.get(key) ?? null)),
    setItem: (key: string, value: string) => {
      if (full) throw new Error('QuotaExceededError');
      if (store.get(key) === value) return;
      store.set(key, value);
      for (const t of tabs) if (t !== running) t.inbox.push({ key });
    },
  });
  vi.stubGlobal('window', {
    addEventListener: (type: string, fn: (e: unknown) => void) => {
      const map = running!.listeners;
      map.set(type, [...(map.get(type) ?? []), fn]);
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('dvě karty: nikdo nepřijde o postup', () => {
  it('komnata dohraná v kartě A přežije vstup do komnaty v kartě B, i když B o ní ještě neví', async () => {
    const a = await openTab();
    const b = await openTab();
    solve(a, 'I-0', 'jiskra');
    // Událost o dohrané komnatě ještě nedorazila a karta B už zapisuje.
    act(b, (g) => g.recordEntry('I-1'));
    expect(rooms(stored())).toEqual(['I-0']);
    expect(stored().kodex).toEqual(['jiskra']);
    expect(Object.keys(stored().stats).sort()).toEqual(['I-0', 'I-1']);
    settle();
    agree();
  });

  it('událost storage postup převezme hned, bez vlastního zápisu', async () => {
    const a = await openTab();
    const b = await openTab();
    solve(a, 'I-0', 'jiskra');
    expect(rooms(now(b))).toEqual([]);
    settle();
    expect(rooms(now(b))).toEqual(['I-0']);
    expect(b.game.isCompleted('I-0')).toBe(true);
    expect(b.game.unseenKodex()).toEqual(['jiskra']);
    // Průběžné ukládání do souboru se o cizí změně dozví, ale za smazání ji nepovažuje.
    expect(b).toMatchObject({ saved: 1, replaced: 0 });
  });

  it('opožděná událost nevrátí kartu do staršího stavu', async () => {
    const a = await openTab();
    const b = await openTab();
    solve(a, 'I-0');
    solve(b, 'I-1');
    // Kartě B teprve teď dorazí zpráva o I-0. V úložišti už je její vlastní, novější zápis.
    settle();
    expect(rooms(now(b))).toEqual(['I-0', 'I-1']);
    expect(rooms(now(a))).toEqual(['I-0', 'I-1']);
    agree();
  });

  it('dva zápisy v tutéž chvíli: přepsaná komnata se vrátí', async () => {
    const a = await openTab();
    act(a, (g) => g.recordEntry('I-0'));
    const b = await openTab();
    const old = store.get(KEY)!;
    solve(a, 'I-0', 'jiskra');
    // Kartě B prohlížeč zápis z karty A ještě nepředal, takže ho přepíše.
    stale = { tab: b, text: old };
    act(b, (g) => g.recordEntry('I-1'));
    stale = null;
    expect(rooms(stored())).toEqual([]);
    settle();
    agree();
    expect(rooms(stored())).toEqual(['I-0']);
    expect(stored().stats).toMatchObject({ 'I-0': { entered: 1, solved: 1 }, 'I-1': { entered: 1 } });
  });

  it('pečetě se sjednotí a počty se sečtou, každý přírůstek jednou', async () => {
    const a = await openTab();
    const b = await openTab();
    act(a, (g) => g.recordEntry('I-4'));
    solve(a, 'I-4', undefined, { ...gate, skill: true });
    act(b, (g) => g.recordEntry('I-4'));
    act(b, (g) => g.recordHint('I-4', true));
    solve(b, 'I-4', undefined, { ...gate, pure: true });
    act(a, (g) => g.recordHint('I-4', false));
    settle();
    agree();
    expect(stored().levels['I-4'].seals).toEqual(seals);
    expect(stored().stats['I-4']).toEqual({ entered: 2, solved: 2, extra: 4, hints: 2, stepHints: 1, quizMistakes: 2 });
    // Další kolo nic nepřipočte podruhé.
    act(a, (g) => g.recordEntry('I-5'));
    settle();
    expect(stored().stats['I-4'].entered).toBe(2);
  });

  it('Strážce schodů: platí první průchod, pokusy z obou karet se sečtou', async () => {
    const a = await openTab();
    const b = await openTab();
    act(a, (g) => g.recordStairs('II', 1, 3));
    act(b, (g) => g.recordStairs('II', 3, 3));
    act(b, (g) => g.recordStairs('III', 2, 3));
    settle();
    agree();
    expect(stored().stairs).toEqual({ II: { clean: 1, total: 3, tries: 2 }, III: { clean: 2, total: 3, tries: 1 } });
  });

  it('jméno i píseň: vyhraje novější změna, karta beze změny ji nevrátí', async () => {
    const a = await openTab();
    const b = await openTab();
    act(a, (g) => g.setName('Jana'));
    act(b, (g) => g.recordEntry('I-0'));
    expect(stored().name).toBe('Jana');
    act(b, (g) => g.setName('Jana N.'));
    act(b, (g) => g.recordSong([0x5f, 0x61]));
    act(a, (g) => g.recordEntry('I-0'));
    settle();
    agree();
    expect(stored()).toMatchObject({ name: 'Jana N.', song: [0x5f, 0x61] });
    act(a, (g) => g.recordSong([0x13]));
    act(b, (g) => g.markKodexSeen());
    settle();
    expect(now(b).song).toEqual([0x13]);
  });

  it('viděné záznamy Kodexu z obou karet zůstanou a nezdvojí se', async () => {
    const a = await openTab();
    solve(a, 'I-0', 'jiskra');
    solve(a, 'I-1', 'svit-stin');
    const b = await openTab();
    act(a, (g) => g.markKodexSeen());
    act(b, (g) => g.markKodexSeen());
    settle();
    agree();
    expect([...stored().seen].sort()).toEqual(['jiskra', 'svit-stin']);
  });

  it('stránka vrácená z historie dožene, co zmeškala', async () => {
    const a = await openTab();
    const b = await openTab();
    solve(a, 'I-0');
    b.inbox.length = 0;
    inTab(b, () => b.listeners.get('pageshow')!.forEach((fn) => fn({ persisted: true })));
    expect(rooms(now(b))).toEqual(['I-0']);
  });
});

describe('smazání a načtení souboru: druhá karta starý postup nevrátí', () => {
  it('smazaný postup zůstane smazaný, i když druhá karta zapisuje dřív, než se o tom dozví', async () => {
    const a = await openTab();
    act(a, (g) => g.setName('Jana'));
    solve(a, 'I-0', 'jiskra');
    act(a, (g) => g.recordStairs('II', 1, 3));
    act(a, (g) => g.recordSong([0x13]));
    const b = await openTab();
    act(a, (g) => g.resetProgress());
    solve(b, 'I-1');
    expect(rooms(stored())).toEqual(['I-1']);
    expect(stored()).toMatchObject({ name: '', kodex: [], stairs: {} });
    expect(stored().song).toBeUndefined();
    expect(stored().stats['I-0']).toBeUndefined();
    settle();
    agree();
    // Karta se dozví, že postup patří někomu jinému (odpojí soubor předchozího hráče).
    expect(b.replaced).toBe(1);
    expect(a.replaced).toBe(0);
  });

  it('smazání se promítne do druhé karty samo a další Strážce schodů začíná znovu', async () => {
    const a = await openTab();
    act(a, (g) => g.recordStairs('II', 1, 3));
    const b = await openTab();
    act(a, (g) => g.resetProgress());
    settle();
    expect(now(b)).toEqual({ ...emptyProgress() });
    act(b, (g) => g.recordStairs('II', 3, 3));
    settle();
    expect(stored().stairs).toEqual({ II: { clean: 3, total: 3, tries: 1 } });
    agree();
  });

  it('značka období dorazí dřív než postup: karta na postup počká a pak ho převezme', async () => {
    const a = await openTab();
    solve(a, 'I-0');
    const b = await openTab();
    const old = store.get(KEY)!;
    act(a, (g) => g.resetProgress());
    const fresh = store.get(KEY)!;
    // Prohlížeč posílá změny po jedné: karta B zatím vidí novou značku, ale starý postup.
    store.set(KEY, old);
    deliver(b, 1);
    expect(rooms(now(b))).toEqual(['I-0']);
    store.set(KEY, fresh);
    settle();
    expect(rooms(now(b))).toEqual([]);
    expect(b.replaced).toBe(1);
    agree();
  });

  it('postup ze souboru nahradí postup v obou kartách, i když je menší', async () => {
    const a = await openTab();
    solve(a, 'I-0', 'jiskra');
    solve(a, 'I-1');
    const b = await openTab();
    const file: ProgressData = { ...emptyProgress(), name: 'Petr', levels: { 'I-0': { seals: gate } } };
    act(b, (g) => g.replaceProgress(file));
    act(a, (g) => g.recordHint('I-1', false));
    settle();
    agree();
    expect(stored()).toMatchObject({ name: 'Petr', levels: { 'I-0': { seals: gate } }, kodex: [] });
    expect(rooms(stored())).toEqual(['I-0']);
    expect(a.replaced).toBe(1);
  });

  it('po smazání se v nové době zase slučuje, i ve třetí kartě otevřené až potom', async () => {
    const a = await openTab();
    solve(a, 'I-0');
    const b = await openTab();
    act(a, (g) => g.resetProgress());
    const c = await openTab();
    solve(c, 'I-0', 'jiskra');
    solve(b, 'I-1');
    solve(a, 'I-2');
    settle();
    agree();
    expect(rooms(stored())).toEqual(['I-0', 'I-1', 'I-2']);
    expect(tabs.map((t) => t.replaced)).toEqual([0, 1, 0]);
  });
});

describe('tři karty', () => {
  it('v jakémkoli pořadí zápisů a událostí se nic neztratí a karty se shodnou', async () => {
    // Karty se otevřou jednou (načtení modulu je pomalé), každý scénář začne smazaným postupem.
    const cls = [await openTab(), await openTab(), await openTab()];
    // Jednoduchý generátor pořadí: 60 různých scénářů po 24 krocích.
    for (let seed = 1; seed <= 60; seed++) {
      act(cls[seed % 3], (g) => g.resetProgress());
      settle();
      expect(cls.map((t) => rooms(now(t)).length)).toEqual([0, 0, 0]);
      let x = seed * 7919;
      const next = (n: number) => ((x = (x * 48271) % 2147483647) % n);
      const done = new Set<string>();
      const entered: Record<string, number> = {};
      for (let k = 0; k < 24; k++) {
        const tab = cls[next(3)];
        const id = `I-${next(8)}`;
        const what = next(4);
        if (what === 0) deliver(tab, 1 + next(3));
        else if (what === 1) {
          solve(tab, id, `z${id}`);
          done.add(id);
        } else {
          act(tab, (g) => g.recordEntry(id));
          entered[id] = (entered[id] ?? 0) + 1;
        }
      }
      settle();
      agree();
      expect(rooms(stored()), `semínko ${seed}`).toEqual([...done].sort());
      expect([...stored().kodex].sort()).toEqual([...done].map((id) => `z${id}`).sort());
      for (const [id, n] of Object.entries(entered)) expect(stored().stats[id].entered, `semínko ${seed}, ${id}`).toBe(n);
    }
  });

  it('smazání mezi zápisy: zůstane jen to, co přibylo po něm', async () => {
    const [a, b, c] = [await openTab(), await openTab(), await openTab()];
    solve(a, 'I-0');
    solve(b, 'I-1');
    settle();
    solve(c, 'I-2');
    act(b, (g) => g.resetProgress());
    act(a, (g) => g.recordEntry('I-3'));
    solve(c, 'I-4');
    settle();
    agree();
    expect(rooms(stored())).toEqual(['I-4']);
    expect(Object.keys(stored().stats).sort()).toEqual(['I-3', 'I-4']);
  });
});

describe('jiná verze hry a nedostupné úložiště', () => {
  it('stará verze, která slučovat neumí, přepíše úložiště: karta s novou verzí chybějící vrátí', async () => {
    const a = await openTab();
    solve(a, 'V-7');
    solve(a, 'F-0');
    // Karta s verzí 0.5 (rozvržení 6) zapíše svůj starý postup, ve kterém F-0 není.
    store.set(KEY, JSON.stringify({ version: 1, layout: 6, levels: { 'V-7': { seals: gate }, 'I-1': { seals: gate } }, stats: {}, name: '', kodex: [], seen: [] }));
    a.inbox.push({ key: KEY });
    settle();
    expect(rooms(stored())).toEqual(['F-0', 'I-1', 'V-7']);
    expect(stored().layout).toBe(LAYOUT);
    expect(stored().levels['V-7'].seals).toEqual(seals);
    agree();
  });

  it('smazání ve staré verzi platí', async () => {
    const a = await openTab();
    solve(a, 'I-0');
    store.set(KEY, JSON.stringify({ version: 1, layout: 6, levels: {}, stats: {}, stairs: {}, name: '', kodex: [], seen: [] }));
    act(a, (g) => g.recordEntry('I-1'));
    expect(rooms(stored())).toEqual([]);
    expect(a.replaced).toBe(1);
  });

  it('postup z novějšího rozvržení karta převezme celý, nic nepřečísluje a neznámá pole nezahodí', async () => {
    const a = await openTab();
    solve(a, 'I-1');
    // Novější verze komnatu přečíslovala a přidala vlastní pole.
    const newer = { version: 1, layout: LAYOUT + 1, levels: { 'I-9': { seals: gate, time: 12 } }, stats: {}, stairs: {}, name: '', kodex: [], seen: [], map: { open: 3 } };
    store.set(KEY, JSON.stringify(newer));
    act(a, (g) => g.recordEntry('F-2'));
    const raw = JSON.parse(store.get(KEY)!);
    expect(raw).toMatchObject({ layout: LAYOUT + 1, map: { open: 3 }, levels: { 'I-9': { seals: gate, time: 12 } } });
    // I-1 už novější verze převzala pod novým číslem, podruhé se pod starým nezapíše.
    expect(Object.keys(raw.levels)).toEqual(['I-9']);
    expect(raw.stats['F-2'].entered).toBe(1);
    // Ani soubor s postupem se neoznačí starším rozvržením.
    expect(JSON.parse(serializeProgress(now(a))).postup.layout).toBe(LAYOUT + 1);
  });

  it('plné úložiště: změna zůstane v kartě a zapíše se, jakmile to jde, i s cizí mezitím', async () => {
    const a = await openTab();
    const b = await openTab();
    act(a, (g) => g.recordEntry('I-0'));
    settle();
    full = true;
    solve(a, 'I-0');
    act(a, (g) => g.recordEntry('I-0'));
    expect(rooms(stored())).toEqual([]);
    full = false;
    act(b, (g) => g.recordEntry('I-0'));
    settle();
    agree();
    expect(rooms(stored())).toEqual(['I-0']);
    expect(stored().stats['I-0']).toMatchObject({ entered: 3, solved: 1, extra: 2 });
  });

  it('přepsaný postup, který nejde hned vrátit do úložiště, se později nepřičte podruhé', async () => {
    const a = await openTab();
    act(a, (g) => g.recordEntry('I-0'));
    const old = store.get(KEY)!;
    act(a, (g) => g.recordEntry('I-0'));
    act(a, (g) => g.recordEntry('I-0'));
    const whole = store.get(KEY)!;
    // Jiná karta zapíše starší stav a místo je zrovna plné, takže ho karta A nemá jak opravit.
    full = true;
    store.set(KEY, old);
    a.inbox.push({ key: KEY });
    settle();
    expect(now(a).stats['I-0'].entered).toBe(3);
    full = false;
    store.set(KEY, whole);
    act(a, (g) => g.recordEntry('I-1'));
    expect(stored().stats['I-0'].entered).toBe(3);
  });

  it('vyčištěné nebo poškozené úložiště kartu o postup nepřipraví', async () => {
    const a = await openTab();
    solve(a, 'I-0');
    for (const text of [null, '{', '[]', '{"version":2}']) {
      if (text === null) store.clear();
      else store.set(KEY, text);
      act(a, (g) => g.recordEntry('I-1'));
      expect(rooms(stored()), String(text)).toEqual(['I-0']);
    }
    expect(a.replaced).toBe(0);
  });
});

describe('sloučení (merge.ts)', () => {
  const p = (x: Partial<ProgressData>): ProgressData => ({ ...emptyProgress(), ...x });
  const st = (entered: number) => ({ entered, solved: 0, extra: 0, hints: 0, stepHints: 0, quizMistakes: 0 });

  it('nemění vstupy a se stejným postupem dá totéž', () => {
    const base = p({ levels: { 'I-0': { seals } }, stats: { 'I-0': st(2) }, name: 'Jana', kodex: ['jiskra'] });
    const text = JSON.stringify(base);
    expect(sameProgress(joinProgress(base, base, base), base)).toBe(true);
    expect(JSON.stringify(base)).toBe(text);
  });

  it('zápis, který o mé změně nevěděl, ji nesmaže ani nezdvojí', () => {
    const base = p({ stats: { 'I-0': st(3) }, levels: { 'I-0': { seals } }, kodex: ['jiskra'] });
    const theirs = p({ stats: { 'I-0': st(2), 'I-1': st(1) } });
    const out = joinProgress(base, base, theirs);
    expect(out.stats).toEqual({ 'I-0': st(3), 'I-1': st(1) });
    expect(out.levels).toEqual({ 'I-0': { seals } });
    expect(out.kodex).toEqual(['jiskra']);
  });

  it('píseň se uloží i do souboru s postupem a zase načte', () => {
    const data = p({ name: 'Jana', song: [0x5f, 0x61] });
    const r = parseProgress(serializeProgress(data), ['I-0'], []);
    expect(r.ok && r.data.song).toEqual([0x5f, 0x61]);
  });
});
