/**
 * Čtečka obrazovky a dotyk v patrech III a IV (docs/PLAN-OPRAV.md E3 až E6) a Srdce na základní
 * cestě patra IV (D2). Komponenty se vykreslí na serveru (svelte/server), ať jde ověřit, co
 * opravdu slyší čtečka: aria-label, pořadí tabulátoru a živé oblasti.
 * Původně v046ctecka34.test.ts (verze 0.4.6, E3 až E6 a D2 v docs/PLAN-OPRAV.md).
 */
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { runeTable } from '../core/logic';
import { initGate, nextRune, prevRune, type GateConfig } from '../core/puzzles/gate';
import { sockets as machineSockets, slotNodes as machineSlots, stoneNo } from '../core/puzzles/machine';
import type { GameEvent } from '../game/archetypes/baseGame.svelte.ts';
import { Echo } from '../game/echo.svelte.ts';
import { GateGame } from '../game/archetypes/gateGame.svelte.ts';
import { MachineGame } from '../game/archetypes/machineGame.svelte.ts';
import { lampsWords, seatWords } from '../game/words/machineWords';
import { MaskGame } from '../game/archetypes/maskGame.svelte.ts';
import { deskRowWords, gateWrongWords, rowWords } from '../game/words/stepWords';
import { TableGame } from '../game/archetypes/tableGame.svelte.ts';
import Desk from '../ui/gate/Desk.svelte';
import Gate from '../ui/gate/Gate.svelte';
import Mask from '../ui/gate/Mask.svelte';
import MachineBoard from '../ui/machine/MachineBoard.svelte';
import Workshop from '../ui/machine/Workshop.svelte';
import { freshFlags, type LevelCtx } from '../ui/screens/level/context';
import { onGate } from '../ui/screens/level/gateEvents';
import { maskRows, onMask } from '../ui/screens/level/maskEvents';
import { popcount } from '../core/bits';
import { ACT_III } from '../content/act3';
import { ACT_IV } from '../content/act4';
import { instantiate, partsOf } from '../content/levels';
import { mux } from '../content/machines';
import { seeded } from '../core/random';
import { RUNE_NAME } from '../content/runes';
import { FORBIDDEN } from '../content/textRules';
import type { GateLevel, LevelDef, MachineLevel, MaskLevel, PuzzleLevel, TableLevel } from '../content/types';

const SEEDS = Array.from({ length: 20 }, (_, k) => k + 1);
const room = (id: string): LevelDef => [...ACT_III.levels, ...ACT_IV.levels].find((l) => l.id === id)!;
/** Část komnaty podle jména (u obyčejné komnaty komnata sama). */
const part = (id: string, title?: string): PuzzleLevel => partsOf(room(id)).find((p) => !title || p.title === title)!;
const gate = (id: string, title?: string) => part(id, title) as GateLevel;
const machine = (id: string, title?: string) => part(id, title) as MachineLevel;

/** Hra na stupni 3 (ukázka kroku). */
function stepped<G extends { useHint(): void }>(g: G): G {
  for (let k = 0; k < 3; k++) g.useHint();
  return g;
}

/** Obrazovka komnaty jen s hlášeními pro čtečku (efekty nic nedělají). */
function ctxFor(level: PuzzleLevel, out: string[]): LevelCtx {
  return {
    level: () => level,
    bits: () => 2,
    echo: new Echo(),
    readOn: () => {},
    announce: (text) => out.push(text),
    words: (mask) => String(mask),
    failFx: () => {},
    stepFx: () => {},
    puff: () => {},
    centerOf: () => ({ x: 0, y: 0 }),
    stage: () => undefined,
    pulse: () => {},
    wobble: () => {},
    said: freshFlags(),
  };
}

const count = (html: string, s: string) => html.split(s).length - 1;

describe('E3: čtečka v Zahradě', () => {
  it('hláška po Zkoušce jmenuje nejvýš dva nesedící řádky', () => {
    const names = ['A', 'B'];
    const rows = (rs: number[]) => rs.map((r) => rowWords(names, r));
    expect(gateWrongWords(1, false, false, rows([2]))).toBe(
      'Lampa nesvítí správně v jednom řádku desky: A světlo, B stín. Přepni vstupy na ten řádek a sleduj, kudy světlo teče.',
    );
    expect(gateWrongWords(2, false, false, rows([0, 3]))).toBe(
      'Lampa nesvítí správně ve 2 řádcích desky: A stín, B stín; A světlo, B světlo. Přepínej vstupy na ty řádky jeden po druhém a sleduj, kudy světlo teče.',
    );
    const four = gateWrongWords(4, false, false, rows([0, 1, 2, 3]));
    expect(four).toContain('ve 4 řádcích desky. První dva: A stín, B stín; A stín, B světlo.');
    expect(four).not.toContain('A světlo, B stín');
    for (const text of [four, gateWrongWords(1, false, false, rows([0]))]) expect(text).not.toMatch(FORBIDDEN);
    // Prázdný a nenatočený kámen řádky nejmenují: chyba je jinde.
    expect(gateWrongWords(3, true, false, rows([0, 1, 2]))).not.toContain('A stín');
  });

  // Rozcestí místo Pouta: lampa nesedí v řádcích A stín, B světlo a A světlo, B stín.
  const orGate: GateLevel = {
    ...gate('III-1'),
    config: {
      tasks: [
        {
          mode: 'slots',
          circuit: { inputs: ['A', 'B'], nodes: [{ id: 'r', choices: ['and', 'or', 'xor'], from: ['A', 'B'], col: 1, row: 0.5 }], output: 'r' },
          target: runeTable('or'),
        },
      ],
    } satisfies GateConfig,
  };

  it('hlášení po neúspěšné Zkoušce vyjmenuje řádky a panel Brána žádá jim dá popisek „nesedí“', () => {
    const events: GameEvent[] = [];
    const g = new GateGame(orGate, (e) => events.push(e));
    g.cycleRune('r');
    g.test();
    expect(g.state.failed).toEqual([1, 2]);
    const said: string[] = [];
    const ctx = ctxFor(orGate, said);
    for (const e of events) if (e.kind === 'gate') onGate(ctx, e.event, e.state);
    expect(said.join(' ')).toContain('ve 2 řádcích desky: A stín, B světlo; A světlo, B stín.');
    const html = render(Gate, { props: { game: g, pulse: 0 } }).body;
    expect(count(html, ', nesedí"')).toBe(2);
    expect(html).toContain('aria-label="svítí, nesedí"');
    expect(html).toContain('aria-label="Brána žádá: kdy má lampa svítit"');
  });

  it('Deska ohlásí výběr řádku i lampu obvodu, pod závojem lampu neprozradí', () => {
    expect(deskRowWords(['A', 'B'], 1, 1)).toBe('Obvod ukazuje A stín, B světlo. Lampa obvodu svítí.');
    expect(deskRowWords(['A', 'B'], 3, 0)).toBe('Obvod ukazuje A světlo, B světlo. Lampa obvodu mlčí.');
    expect(deskRowWords(['A', 'B', 'C'], 5, null)).toBe('Obvod ukazuje A světlo, B stín, C světlo. Lampa obvodu je pod závojem.');
    // Komponenta má pro hlášení živou oblast.
    const html = render(Desk, { props: { game: new TableGame(part('III-5') as TableLevel, () => {}), pulse: 0 } }).body;
    expect(html).toContain('aria-live="polite"');
  });

  it('řádky Desky jsou při poznávání runy v pořadí tabulátoru, při vyplňování jde tabulátor na buňky', () => {
    const identify = render(Desk, { props: { game: new TableGame(part('III-5') as TableLevel, () => {}), pulse: 0 } }).body;
    expect(count(identify, 'role="row" tabindex="0"')).toBe(4);
    const fillPart = partsOf(room('III-2')).find((p) => p.kind === 'table') as TableLevel;
    const fill = render(Desk, { props: { game: new TableGame(fillPart, () => {}), pulse: 0 } }).body;
    expect(count(fill, 'role="row" tabindex="0"')).toBe(0);
    expect(count(fill, 'role="row" tabindex="-1"')).toBe(4);
  });

  it('Tajná řeč: řady pro čtečku nesou popisky Šifra a Zpráva, Masky Nápis a Výsledek', () => {
    const cipher = render(Mask, { props: { game: new MaskGame(part('III-13') as MaskLevel, () => {}), pulse: 0 } }).body;
    expect(cipher).toMatch(/aria-label="Šifra [01 ]+"/);
    expect(cipher).toMatch(/aria-label="Zpráva [01 ]+"/);
    expect(cipher).not.toMatch(/aria-label="(Nápis|Výsledek) /);
    const masks = render(Mask, { props: { game: new MaskGame(part('III-12') as MaskLevel, () => {}), pulse: 0 } }).body;
    expect(masks).toMatch(/aria-label="Nápis [01 ]+"/);
    expect(masks).toMatch(/aria-label="Výsledek [01 ]+"/);
  });

  it('Tajná řeč: hlášení po doteku jmenuje řadu pod maskou jako deska, i když dotek úlohu vyřeší', () => {
    const level = part('III-13') as MaskLevel;
    const cfg = level.config;
    // Nejdřív se šifruje (pod maskou Šifra), pak rozšifrovává (Zpráva), i úloha bez klíče a zbytek
    // druhé zprávy (0.4.7, F4: devět úloh).
    expect(cfg.tasks.map((t) => maskRows(cfg, t).bottom)).toEqual(['Šifra', ...Array(8).fill('Zpráva')]);
    const masks = (part('III-12') as MaskLevel).config;
    expect(maskRows(masks, masks.tasks[0])).toEqual({ top: 'Nápis', bottom: 'Výsledek' });

    const events: GameEvent[] = [];
    const g = new MaskGame(level, (e) => events.push(e));
    const key = cfg.tasks[0].key!;
    for (let b = 0; b < cfg.bits; b++) if ((key >> b) & 1) g.toggle(b);
    // Poslední dotek první úlohu vyřešil: stav už ukazuje další úlohu, hlášení ale patří té vyřešené.
    expect(events.some((e) => e.kind === 'mask' && e.event.type === 'step' && e.event.index === 0)).toBe(true);
    const said: string[] = [];
    const ctx = ctxFor(level, said);
    for (const e of events) if (e.kind === 'mask') onMask(ctx, e.event, e.state);
    const toggles = said.filter((s) => s.startsWith('Maska,'));
    expect(toggles).toHaveLength(popcount(key));
    for (const t of toggles) expect(t).toMatch(/: světlo\. Šifra [01 ]+\.$/u);
    expect(said.join(' ')).not.toContain('Výsledek');

    // Masky (bez šifry) dál hlásí Výsledek.
    const plain = part('III-12') as MaskLevel;
    const out: string[] = [];
    const g2 = new MaskGame(plain, (e) => e.kind === 'mask' && onMask(ctxFor(plain, out), e.event, e.state));
    g2.toggle(0);
    expect(out[0]).toMatch(/^Maska, první krystal zprava: (světlo|stín)\. Výsledek [01 ]+\./u);
  });
});

describe('E4: čtečka v Dílně a „Dotykem“', () => {
  it('lampa výhybky se jmenuje Q: čtečka nehlásí „lampa lampa“', () => {
    expect(mux().lamps.map((l) => l.label)).toEqual(['Q']);
    expect(lampsWords(mux(), { q: 1 })).toBe('lampa Q svítí');
    // Žádný stroj patra IV (ani losovaný) nemá lampu jménem „lampa“.
    for (const l of ACT_IV.levels)
      for (const p of [...partsOf(l), ...SEEDS.flatMap((s) => partsOf(instantiate(l, seeded(s))))])
        if (p.kind === 'machine')
          for (const t of p.config.tasks) {
            expect(t.machine.lamps.map((x) => x.label), p.id).not.toContain('lampa');
            expect(lampsWords(t.machine, {}), p.id).not.toMatch(/lampa lampa/i);
          }
  });

  it('ukázka kroku při stavbě jmenuje kámen a místo točitého kamene', () => {
    const half = stepped(new MachineGame(machine('IV-1'), () => {}));
    const h = half.hintTarget!;
    if (!('node' in h)) throw new Error('IV-1');
    expect(half.stepHint).toMatch(new RegExp(`^Do zvýrazněného kamene ${stoneNo(half.view.task.machine, h.node)} patří ${RUNE_NAME[h.rune]}: `));
    const dec = stepped(new MachineGame(machine('IV-6'), () => {}));
    const s = dec.hintTarget!;
    if (!('socket' in s)) throw new Error('IV-6');
    expect(dec.stepHint).toContain(`Zvýrazněný točitý kámen ${seatWords(dec.view.task.machine, s.socket)}, natoč tak`);
  });

  it('ukázka kroku při zkoumání a v cílech jmenuje krystal nebo tep (místo obecné třetí nápovědy)', () => {
    const explore = stepped(new MachineGame(machine('IV-0'), () => {}));
    expect(explore.stepHint).toBe('Přepni krystal A. Tak vznikne nová kombinace.');
    // Žádný soused nové kombinace není: krok k nevyzkoušené kombinaci.
    const full = partsOf(room('IV-2')).find((p) => p.kind === 'machine' && p.config.tasks[0].mode === 'explore') as MachineLevel;
    const g = new MachineGame(full, () => {});
    g.state = { ...g.state, inputs: 0, tried: [0, 4, 2, 1] };
    stepped(g);
    expect(g.stepHint).toMatch(/^Přepni krystal \S+\. Je to krok k nevyzkoušené kombinaci\.$/);
    const goals = stepped(new MachineGame(machine('IV-5', 'Volič'), () => {}));
    expect(goals.stepHint).toBe('Další krok k cíli: přepni krystal A.');
    const stars = stepped(new MachineGame(machine('IV-11', 'Počítání'), () => {}));
    expect(stars.stepHint).toBe('Další krok k cíli: udeř tepem (tlačítko Tep).');
    for (const text of [explore.stepHint, g.stepHint, goals.stepHint, stars.stepHint]) expect(text).not.toMatch(FORBIDDEN);
  });

  it('zvýrazněný prvek má v aria-label „, ukázka kroku“ a popisky říkají „Dotykem“', () => {
    const props = { inputs: 0, runes: {}, wires: {}, memory: {}, canToggle: true, canPlace: true, modern: true, weights: true };
    const m1 = machine('IV-1').config.tasks[0].machine;
    const slot = machineSlots(m1)[0];
    const stone = render(MachineBoard, { props: { ...props, machine: m1, highlight: { node: slot.id } } }).body;
    expect(stone).toContain(`Prázdný kámen ${stoneNo(m1, slot.id)}, ukázka kroku. Dotykem vlož runu.`);
    expect(stone).not.toMatch(/[Kk]lik/);
    const m6 = machine('IV-6').config.tasks[0].machine;
    const key = machineSockets(m6)[0].key;
    const seat = render(MachineBoard, { props: { ...props, machine: m6, highlight: { socket: key } } }).body;
    expect(seat).toContain(`Točitý kámen ${seatWords(m6, key)}: nenastavený, ukázka kroku. Dotykem pootočíš.`);
    expect(count(seat, 'ukázka kroku')).toBe(1);
    const input = render(MachineBoard, { props: { ...props, machine: m1, highlight: { input: 1 } } }).body;
    expect(input).toContain('Vstup B: stín, ukázka kroku');
    // Tep v cílech Počítadla hvězd a Zkouška po hotové stavbě.
    const stars = stepped(new MachineGame(machine('IV-11', 'Počítání'), () => {}));
    expect(render(Workshop, { props: { game: stars, pulse: 0 } }).body).toContain('aria-label="Tep Srdce (klávesa T), ukázka kroku"');
    // Zahrada: zvýrazněný kámen v Bráně.
    const g = stepped(new GateGame(gate('III-1'), () => {}));
    expect(render(Gate, { props: { game: g, pulse: 0 } }).body).toContain('Prázdný kámen, ukázka kroku. Dotykem vlož runu.');
  });
});

describe('E5: kámen s runami jde i zpět', () => {
  const less = gate('III-14');
  const cfg = less.config;
  const choices = cfg.tasks[0].circuit.nodes[0].choices!;

  it('prevRune vedle nextRune: z prázdného kamene poslední runa, zpět a dál se ruší', () => {
    expect(choices).toHaveLength(6);
    const st = initGate();
    expect(prevRune(cfg, st, 'r')).toBe(choices[choices.length - 1]);
    for (const rune of choices) {
      const at = { ...st, runes: { r: rune } };
      expect(nextRune(cfg, { ...st, runes: { r: prevRune(cfg, at, 'r')! } }, 'r')).toBe(rune);
    }
  });

  it('hra: šipka vlevo vrátí runu, nabídka vloží runu rovnou', () => {
    const g = new GateGame(less, () => {});
    g.cycleRune('r');
    g.cycleRune('r');
    expect(g.state.runes.r).toBe(choices[1]);
    g.cycleRune('r', true);
    expect(g.state.runes.r).toBe(choices[0]);
    g.placeRune('r', choices[4]);
    expect(g.state.runes.r).toBe(choices[4]);
    // Runa, kterou kámen nenabízí, se nevloží.
    g.placeRune('r', 'not');
    expect(g.state.runes.r).toBe(choices[4]);
    // Dílna: kámen se čtyřmi runami (Volič operace, druhá úloha) jde také zpět.
    const alu = machine('IV-13');
    const mg = new MachineGame({ ...alu, config: { tasks: [alu.config.tasks[1]] } }, () => {});
    const node = machineSlots(mg.view.task.machine)[0];
    mg.cycleRune(node.id, true);
    expect(mg.state.runes[node.id]).toBe(node.choices![node.choices!.length - 1]);
  });

  it('nabídka run pod deskou jen u kamene s mnoha runami, s ukázkou kroku u správné runy', () => {
    const g = stepped(new GateGame(less, () => {}));
    const h = g.hintTarget!;
    if (!('node' in h)) throw new Error('III-14');
    const html = render(Gate, { props: { game: g, pulse: 0 } }).body;
    expect(html).toContain('Runa do kamene');
    expect(html.match(/class="choice[\s"]/g)).toHaveLength(6);
    expect(html).toContain(`aria-label="${RUNE_NAME[h.rune]}, ukázka kroku"`);
    expect(render(Gate, { props: { game: new GateGame(gate('III-1'), () => {}), pulse: 0 } }).body).not.toContain('Runa do kamene');
    // Popisek kamene napoví klávesnici.
    g.placeRune('r', choices[0]);
    expect(render(Gate, { props: { game: g, pulse: 0 } }).body).toContain('Dotykem vyber jinou, šipka vlevo vrátí předchozí.');
  });
});

/** Texty komnaty pro hráče (bez kvízů, ty mluví i o posunu vlevo a vpravo). */
function roomStrings(o: unknown): string[] {
  if (typeof o === 'string') return [o];
  if (Array.isArray(o)) return o.flatMap(roomStrings);
  if (o && typeof o === 'object') return Object.entries(o).flatMap(([k, v]) => (k === 'quiz' || k === 'generate' ? [] : roomStrings(v)));
  return [];
}

const SIDES = /(?<!\p{L})(vpravo|vlevo)(?!\p{L})/u;

describe('E6: zadání v Zahradě bez „vpravo“ a „vlevo“', () => {
  it('texty komnat patra III (i losované) jmenují panel, ne směr', () => {
    for (const l of ACT_III.levels) {
      const texts = [l, ...SEEDS.map((s) => instantiate(l, seeded(s)))].flatMap(roomStrings);
      for (const t of texts) expect(t, l.id).not.toMatch(SIDES);
    }
    expect((part('III-1').presentation.task)).toContain('podle panelu Brána žádá');
    expect(part('III-13').hints[0]).toMatch(/^Klíč je v panelu Klíč\./);
    expect(part('III-14').hints.join(' ')).toContain('Panel Brána žádá');
  });

  it('obrazovky Brány, Desky a Masky směr neukazují', () => {
    for (const l of ACT_III.levels)
      for (const p of partsOf(l)) {
        const html =
          p.kind === 'gate'
            ? render(Gate, { props: { game: new GateGame(p, () => {}), pulse: 0 } }).body
            : p.kind === 'table'
              ? render(Desk, { props: { game: new TableGame(p, () => {}), pulse: 0 } }).body
              : p.kind === 'mask'
                ? render(Mask, { props: { game: new MaskGame(p, () => {}), pulse: 0 } }).body
                : '';
        expect(html.replace(/<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, ''), `${p.id} ${p.title}`).not.toMatch(SIDES);
      }
  });
});

describe('D2: Srdce Observatoře na základní cestě patra IV', () => {
  const heart = /Srdce Observatoře/;
  it('karta patra, úvod IV-0 a závěr brány IV-7', () => {
    expect(ACT_IV.lore).toMatch(heart);
    expect(room('IV-0').echo.intro.join(' ')).toMatch(heart);
    expect(room('IV-7').echo.solved.join(' ')).toMatch(heart);
  });

  it('bez prozrazení patra V a v krátkých replikách', () => {
    const lines = [ACT_IV.lore ?? '', ...room('IV-0').echo.intro, ...room('IV-7').echo.solved];
    for (const t of lines) {
      expect(t).not.toMatch(/Archiv|Hlas|patr[oa] V/);
      expect(t).not.toMatch(FORBIDDEN);
    }
    for (const t of [...room('IV-0').echo.intro, ...room('IV-7').echo.solved]) expect(t.length, t).toBeLessThanOrEqual(120);
  });
});
