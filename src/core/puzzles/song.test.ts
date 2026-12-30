/** Jádro Zpěvu: rozkazy, běh písně se smyčkou, porovnání písní a tahy (docs/FINALE.md, kap. 2 a 3). */
import { describe, expect, it } from 'vitest';
import { act, alternates, beatAt, canSing, commandsFor, cycleOf, differsAt, edit, finalOf, hint, hintAction, initSong, opOf, par, repeats, run, shortSolution, songLength, strike, type SongConfig, type SongState } from './song';

const values = (lines: number[], n = 12) => Array.from({ length: n }, (_, k) => beatAt(run(lines), k)).flatMap((b) => (b?.rings ? [b.heart] : []));
const task = (t: SongConfig['tasks'][number]): SongConfig => ({ tasks: [t] });

describe('rozkazy', () => {
  it('levý glyf vybere stroj, pravý je číslo; co se nevejde do čtyř krystalů, přeteče', () => {
    expect([0x25, 0x31, 0x41, 0x5f, 0x1a].map((c) => strike(c, 5))).toEqual([10, 10, 2, 10, 10]);
    expect(strike(0x25, 13)).toBe(2);
    expect(strike(0x31, 8)).toBe(0);
    expect(strike(0x3f, 15)).toBe(0);
    expect(strike(0x41, 15)).toBe(7);
  });

  it('Ticho je jen 00, ostatní glyfy Srdce nezná', () => {
    expect(opOf(0x00)).toBe('silence');
    for (const code of [0x01, 0x0f, 0x70, 0x9a, 0xff]) expect(opOf(code), code.toString(16)).toBeNull();
  });

  it('z 5 na 10 vedou právě čtyři rozkazy, každý jiným strojem', () => {
    expect(commandsFor(5, 10)).toEqual([0x1a, 0x25, 0x31, 0x5f]);
  });
});

describe('běh písně', () => {
  it('končí na prázdné polici, i když za písní žádný řádek není', () => {
    const song = [0x11, 0x31, 0x31, 0x31];
    for (const lines of [song, [...song, 0x00], [...song, 0x69], [...song, 0x60]]) {
      expect(run(lines).end).toBe('silence');
      expect(values(lines)).toEqual([1, 2, 4, 8]);
    }
  });

  it('neznámý rozkaz ji zastaví tam, kde leží', () => {
    const r = run([0x13, 0x90, 0x31]);
    expect(r.end).toBe('unknown');
    expect(r.beats).toHaveLength(1);
  });

  it('píseň ví, na kterém řádku přestala, i po skoku (KS-12)', () => {
    expect(run([0x13, 0x90, 0x31]).stop).toBe(1);
    expect(run([0x63, 0x5f, 0x70])).toMatchObject({ end: 'unknown', stop: 2 });
    expect(run([0x11, 0x31, 0])).toMatchObject({ end: 'silence', stop: 2 });
    // Za posledním řádkem a na řádku, který píseň nemá, je prázdná police.
    expect(run([0x11]).stop).toBe(1);
    expect(run([0x11, 0x69]).stop).toBe(8);
    expect(run([0x5f, 0x61]).stop).toBeNull();
  });

  it('návrat na řádek 1 začne znovu, jinam Srdce nese osmičku a zbude nula', () => {
    const song = (last: number) => [0x11, 0x31, 0x31, 0x31, last];
    expect(values(song(0x61), 10)).toEqual([1, 2, 4, 8, 1, 2, 4, 8]);
    expect(repeats(run(song(0x61)), [1, 2, 4, 8])).toBe(true);
    for (const last of [0x62, 0x63, 0x64]) {
      expect(repeats(run(song(last)), [1, 2, 4, 8])).toBe(false);
      expect(new Set(cycleOf(run(song(last))))).toEqual(new Set([0]));
    }
    // Řádek, který se vrací sám na sebe: smyčka, ale nic nezní.
    expect(run(song(0x65)).end).toBe('loop');
    expect(cycleOf(run(song(0x65)))).toEqual([]);
    expect(repeats(run(song(0x65)), [1, 2, 4, 8])).toBe(false);
  });

  it('každá píseň do osmi řádků skončí, nebo se pozná její smyčka', () => {
    let seed = 7;
    const next = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) >> 8;
    for (let k = 0; k < 3000; k++) {
      const lines = Array.from({ length: 1 + (next() % 8) }, () => ((next() % 7) << 4) | next() % 16);
      const r = run(lines);
      expect(r.beats.length).toBeLessThanOrEqual(8 * 16);
      expect(songLength(r)).toBeLessThanOrEqual(Math.max(16, r.beats.length));
    }
  });

  it('střídat samé světlo a samý stín umí ze dvou řádků jen 5F 61, z jednoho žádný', () => {
    const two: string[] = [];
    for (let a = 0; a < 256; a++) {
      expect(alternates(run([a]))).toBe(false);
      for (let b = 0; b < 256; b++) if (alternates(run([a, b]))) two.push(`${a.toString(16)} ${b.toString(16)}`);
    }
    expect(two).toEqual(['5f 61']);
    // Delší píseň projde také, i s vlastním úvodem.
    expect(alternates(run([0x10, 0x5f, 0x62]))).toBe(true);
    expect(alternates(run([0x1f, 0x10, 0x61]))).toBe(true);
    // Přičti F jde dolů po jedné, dvě stejné hodnoty za sebou se nestřídají.
    expect(alternates(run([0x2f, 0x61]))).toBe(false);
    expect(alternates(run([0x5f, 0x50, 0x61]))).toBe(false);
  });

  it('Přičti 3 dokola projde všech šestnáct čísel', () => {
    const r = run([0x23, 0x61]);
    expect(cycleOf(r)).toEqual([3, 6, 9, 12, 15, 2, 5, 8, 11, 14, 1, 4, 7, 10, 13, 0]);
  });
});

describe('totéž jedním řádkem', () => {
  it('čtyřikrát Přičti 3 je jen Přičti C; Vlož C vyjde od nuly a dál ne', () => {
    const long = [0x23, 0x23, 0x23, 0x23];
    expect(shortSolution({ lines: long })).toBe(0x2c);
    expect(differsAt(long, 0x2c)).toBeNull();
    expect(differsAt(long, 0x1c)).toBe(1);
    expect(finalOf(run(long, 5), 5)).toBe(1);
  });
});

describe('tahy', () => {
  const play = (cfg: SongConfig, st: SongState, ...actions: Parameters<typeof act>[2][]) => actions.reduce((s, a) => act(cfg, s, a).state, st);

  it('údery: Srdce začíná tam, kde skončilo, a druhý zbytečný úder rozzáří Nápovědu', () => {
    const cfg = task({ mode: 'beat', say: '', lines: [0x23, 0x31], start: 4, goal: 14 });
    expect(play(cfg, initSong(cfg), { do: 'beat', line: 0 }, { do: 'beat', line: 1 })).toMatchObject({ heart: 14, moves: 2, complete: true });
    const one = act(cfg, initSong(cfg), { do: 'beat', line: 1 });
    expect(one.events.map((e) => e.type)).toEqual(['beat']);
    expect(act(cfg, one.state, { do: 'beat', line: 1 }).events.map((e) => e.type)).toEqual(['beat', 'slip']);
  });

  it('zápis: tři různé stroje, opakovaný se nepočítá ani za chybu', () => {
    const cfg = task({ mode: 'write', say: '', start: 5, goal: 10, need: 3 });
    const with_ = (st: SongState, code: number): SongState => ({ ...st, lines: [code] });
    const first = act(cfg, with_(initSong(cfg), 0x25), { do: 'sing' });
    expect(first.events).toEqual([{ type: 'found', code: 0x25, count: 1 }]);
    expect(first.state).toMatchObject({ heart: 5, moves: 1 });
    const again = act(cfg, first.state, { do: 'sing' });
    expect(again.events.map((e) => e.type)).toEqual(['repeat']);
    expect(again.state.moves).toBe(1);
    const second = act(cfg, with_(first.state, 0x5f), { do: 'sing' }).state;
    expect(act(cfg, with_(second, 0x1a), { do: 'sing' }).state).toMatchObject({ complete: true, moves: 3, mistakes: 0 });
  });

  it('karty: každá jednou, zpívat jde až plná píseň', () => {
    const cfg = task({ mode: 'order', say: '', cards: [0x21, 0x13, 0x31], slots: 3, goal: 7 });
    const two = play(cfg, initSong(cfg), { do: 'card', card: 1 }, { do: 'card', card: 1 }, { do: 'card', card: 2 });
    expect(two.picks).toEqual([1, 2]);
    expect(canSing(cfg.tasks[0], two)).toBe(false);
    expect(act(cfg, two, { do: 'sing' }).events).toEqual([]);
    expect(play(cfg, two, { do: 'card', card: 0 }, { do: 'sing' })).toMatchObject({ complete: true, moves: 1 });
  });

  it('oprava: poslech se nepočítá, stačí jakýkoli rozkaz, který dá předepsaný tón', () => {
    const cfg = task({ mode: 'fix', say: '', good: [0x12, 0x31, 0x23, 0x31], lines: [0x12, 0x31, 0x21, 0x31] });
    let st = play(cfg, initSong(cfg), { do: 'next' }, { do: 'next' }, { do: 'next' });
    expect(st).toMatchObject({ shown: 3, moves: 0 });
    expect(hint(cfg, st)).toEqual({ line: 2 });
    st = play(cfg, st, { do: 'line', line: 2 });
    expect(hint(cfg, st)).toEqual({ bit: 1, on: true });
    // Vlož 7 dá v písni stejný tón jako Přičti 3.
    expect(act(cfg, { ...st, lines: [0x12, 0x31, 0x17, 0x31] }, { do: 'sing' }).state.complete).toBe(true);
  });

  it('proč píseň skončila: možnosti se otevřou až po poslechu', () => {
    const cfg = task({ mode: 'why', say: '', lines: [0x11, 0], correct: 0, because: '', options: [{ label: 'a', why: '' }, { label: 'b', why: 'ne' }] });
    expect(act(cfg, initSong(cfg), { do: 'pick', option: 0 }).events).toEqual([]);
    const heard = act(cfg, initSong(cfg), { do: 'sing' });
    expect(heard.events).toEqual([{ type: 'heard' }]);
    expect(heard.state.moves).toBe(0);
    expect(act(cfg, heard.state, { do: 'pick', option: 0 }).state.complete).toBe(true);
  });

  it('návrat: změnit jde jen poslední řádek', () => {
    const back = task({ mode: 'return', say: '', lines: [0x11, 0x31, 0x31, 0x31, 0], want: [1, 2, 4, 8], answer: 0x61 });
    expect(act(back, initSong(back), { do: 'line', line: 0 }).events).toEqual([]);
  });

  describe('vlastní píseň, která jde zkrátit (HD-07)', () => {
    const own = task({ mode: 'own', say: '', best: [0x5f, 0x61] });
    const sing = (lines: number[]) => act(own, { ...initSong(own), lines }, { do: 'sing' });
    const three = sing([0x1f, 0x10, 0x61]);

    it('dva řádky jsou konec, špatná píseň stojí krok i chybu', () => {
      expect(sing([0x5f, 0x61]).state).toMatchObject({ complete: true, moves: 1 });
      expect(sing([0x5f]).state).toMatchObject({ complete: false, moves: 1, mistakes: 1, offer: null });
    });

    it('tři řádky Srdce přijme, ale čeká na rozhodnutí a nic nepočítá', () => {
      expect(three.events).toEqual([{ type: 'offer', count: 3 }]);
      expect(three.state).toMatchObject({ complete: false, moves: 0, mistakes: 0, offer: 'open', lines: [0x1f, 0x10, 0x61] });
      expect(three.state.shown).toBeGreaterThan(0);
      expect(canSing(own.tasks[0], three.state)).toBe(false);
      expect(act(own, three.state, { do: 'sing' }).events).toEqual([]);
    });

    it('Nechat takhle: píseň platí, každý řádek navíc stojí krok a pečeť přesnosti nezbude', () => {
      expect(act(own, three.state, { do: 'keep' }).state).toMatchObject({ complete: true, moves: 2, lines: [0x1f, 0x10, 0x61] });
      expect(par(own)).toBe(1);
      // Bez přijaté písně není co nechat.
      expect(act(own, initSong(own), { do: 'keep' }).events).toEqual([]);
      expect(act(own, initSong(own), { do: 'shorter' }).events).toEqual([]);
    });

    it('Zkusit kratší nic nestojí: kdo pak najde dva řádky, má ideální počet kroků', () => {
      const on = play(own, three.state, { do: 'shorter' });
      expect(on).toMatchObject({ offer: 'shorter', moves: 0, lines: [0x1f, 0x10, 0x61] });
      // Stejná píseň podruhé znovu nabídne volbu, neskončí sama.
      expect(act(own, on, { do: 'sing' }).events).toEqual([{ type: 'offer', count: 3 }]);
      expect(act(own, { ...on, lines: [0x5f, 0x61] }, { do: 'sing' }).state).toMatchObject({ complete: true, moves: 1 });
    });

    it('úprava desky je totéž co Zkusit kratší', () => {
      expect(play(own, three.state, { do: 'drop' })).toMatchObject({ offer: 'shorter', lines: [0x1f, 0x10] });
    });

    it('ukázka kroku dovede od přijaté delší písně ke dvěma řádkům', () => {
      let st = three.state;
      const seen: string[] = [];
      for (let k = 0; k < 60 && !st.complete; k++) {
        const h = hint(own, st);
        seen.push(h ? Object.keys(h)[0] : 'sing');
        st = act(own, st, h ? hintAction(h) : { do: 'sing' }).state;
      }
      expect(seen.slice(0, 2)).toEqual(['shorter', 'drop']);
      expect(st).toMatchObject({ complete: true, lines: [0x5f, 0x61], moves: 1, mistakes: 0 });
    });
  });

  it('volná hra: rozkaz pracuje s číslem, které Srdce drží, a vlastní píseň smí být delší', () => {
    const tip = { mode: 'tip' as const, say: '', code: 0x25, start: 6 };
    const st = edit(tip, { ...initSong(task(tip)), heart: 11 }, { do: 'sing' }, true)!;
    expect(st.state.heart).toBe(0);
    const own = { mode: 'own' as const, say: '', best: [0x5f, 0x61] };
    const five = { ...initSong(task(own)), lines: [1, 1, 1, 1, 1] };
    expect(edit(own, five, { do: 'add' })).toBeNull();
    expect(edit(own, five, { do: 'add' }, true)!.state.lines).toHaveLength(6);
  });
});
