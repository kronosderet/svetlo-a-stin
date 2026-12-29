/**
 * Obsah patra III (docs/PLAN-OPRAV.md, C1, C6, C7, C8): kvízy (why u každého distraktoru, otázky
 * se symbolickým zápisem na základní cestě), Kodex k tisku (věcná správnost, vzorce ověřené
 * vyhodnocením) a slovníček.
 * Losované otázky se zkoušejí přes mnoho semínek.
 * Původně v045patroIII.test.ts (verze 0.4.5, balík C v docs/PLAN-OPRAV.md).
 */
import { describe, expect, it } from 'vitest';
import { runeTable, type Rune } from '../core/logic';
import { lampTable } from '../core/puzzles/gate';
import { ACT_III } from '../content/act3';
import { chain, majority } from '../content/generators3';
import { KODEX } from '../content/kodex';
import { basicRooms, partsOf } from '../content/levels';
import { qTableLit, qTableRows } from '../content/quizzes';
import { seeded } from '../core/random';
import { RUNE_KODEX, RUNE_NAME } from '../content/runes';
import type { KodexEntry, QuizQuestion } from '../content/types';

/** Počet semínek, přes která se zkouší losované otázky. */
const SEEDS = 300;
const forSeeds = (fn: (seed: number) => void) => {
  for (let seed = 1; seed <= SEEDS; seed++) fn(seed);
};

const room = (id: string) => ACT_III.levels.find((l) => l.id === id)!;
/** Pevné otázky komnaty (všech částí) s místem, odkud jsou. */
const fixedOf = (id: string): { where: string; q: QuizQuestion }[] =>
  partsOf(room(id)).flatMap((p) =>
    (p.quiz ?? []).flatMap((item) => (typeof item === 'function' ? [] : [{ where: `${p.id} ${p.title}`, q: item }])),
  );
const allFixed = ACT_III.levels.flatMap((l) => fixedOf(l.id));
const question = (id: string, part: string) => {
  const found = fixedOf(id).find((f) => f.q.question.includes(part));
  if (!found) throw new Error(`${id}: ${part}`);
  return found.q;
};
const correctOf = (q: QuizQuestion) => q.options[q.correct];

/** Záznamy Kodexu patra III (od Obraceče po Hlubší zákony Zahrady). */
const FLOOR: KodexEntry[] = KODEX.slice(
  KODEX.findIndex((e) => e.id === 'obracec'),
  KODEX.findIndex((e) => e.id === 'zahrada-hloub') + 1,
);
const entry = (id: string) => FLOOR.find((e) => e.id === id)!;
const textOf = (e: KodexEntry) => [e.ancientName, e.modernName, e.ancient, e.modern, e.formula, e.today].join(' ');

/**
 * Malý vyhodnocovač výrokových vzorců: ¬ ∧ ∨ ⊻ ⇒ ⇔, závorky, NAND(x, y), 0, 1 a proměnné z jednoho
 * velkého písmene. Vzorce ve hře mají závorky všude, kde by na přednosti záleželo.
 */
type Env = Record<string, number>;
function parse(src: string): { fn: (env: Env) => number; vars: Set<string> } {
  const tokens = src.match(/NAND|[A-Z01]|[¬∧∨⊻⇒⇔(),]/gu) ?? [];
  if (tokens.join('') !== src.replace(/\s+/g, '')) throw new Error(`neznámý znak: ${src}`);
  const vars = new Set<string>();
  let k = 0;
  const peek = () => tokens[k];
  const eat = (t?: string) => {
    if (t && tokens[k] !== t) throw new Error(`čekám ${t} v ${src}`);
    return tokens[k++];
  };
  const atom = (): ((env: Env) => number) => {
    const t = eat();
    if (t === '(') {
      const e = expr();
      eat(')');
      return e;
    }
    if (t === 'NAND') {
      eat('(');
      const a = expr();
      eat(',');
      const b = expr();
      eat(')');
      return (env) => 1 - (a(env) & b(env));
    }
    if (t === '0' || t === '1') return () => Number(t);
    if (t && /^[A-Z]$/.test(t)) {
      vars.add(t);
      return (env) => env[t];
    }
    throw new Error(`nečekaný ${t} v ${src}`);
  };
  const unary = (): ((env: Env) => number) => {
    if (peek() === '¬') {
      eat();
      const a = unary();
      return (env) => 1 - a(env);
    }
    return atom();
  };
  const and = () => {
    let a = unary();
    while (peek() === '∧') {
      eat();
      const l = a;
      const r = unary();
      a = (env) => l(env) & r(env);
    }
    return a;
  };
  const or = () => {
    let a = and();
    while (peek() === '∨' || peek() === '⊻') {
      const op = eat();
      const l = a;
      const r = and();
      a = op === '∨' ? (env) => l(env) | r(env) : (env) => l(env) ^ r(env);
    }
    return a;
  };
  function expr(): (env: Env) => number {
    let a = or();
    while (peek() === '⇒' || peek() === '⇔') {
      const op = eat();
      const l = a;
      const r = or();
      a = op === '⇒' ? (env) => (1 - l(env)) | r(env) : (env) => 1 - (l(env) ^ r(env));
    }
    return a;
  }
  const fn = expr();
  if (k !== tokens.length) throw new Error(`zbytek v ${src}`);
  return { fn, vars };
}

/** Deska vzorce pro dané proměnné (první je nejvyšší bit, jako na desce zákona). */
function tableOf(src: string, names = ['A', 'B']): number[] {
  const { fn } = parse(src);
  return Array.from({ length: 2 ** names.length }, (_, r) =>
    fn(Object.fromEntries(names.map((n, i) => [n, (r >> (names.length - 1 - i)) & 1]))),
  );
}

describe('C7: každý distraktor pevné otázky patra III má vlastní why', () => {
  it('why u každé špatné možnosti, prázdné u správné, žádné dvě stejné', () => {
    expect(allFixed.length).toBeGreaterThanOrEqual(20);
    for (const { where, q } of allFixed) {
      const label = `${where}: ${q.question}`;
      expect(q.why, label).toBeDefined();
      expect(q.why, label).toHaveLength(q.options.length);
      q.why!.forEach((w, k) => {
        if (k === q.correct) expect(w, label).toBe('');
        else {
          expect(w.length, `${label} / ${q.options[k]}`).toBeGreaterThan(20);
          expect(w, label).not.toBe(q.hint);
        }
      });
      const reasons = q.why!.filter(Boolean);
      expect(new Set(reasons).size, label).toBe(reasons.length);
    }
  });

  it('výplně z recenze zmizely (D-III-14, H-III-19)', () => {
    const options = allFixed.flatMap(({ q }) => q.options);
    for (const filler of ['svítí jasněji', 'jednou svítí, jednou mlčí', 'svítí jen napůl', 'nedá se to poznat', 'svítí vždycky', 'má tři vstupy', 'nedá se obrátit', 'dvakrát silnější šifru', 'mají delší desku', 'jinak nefungují', 'čtyři']) {
      expect(options).not.toContain(filler);
    }
  });

  it('správná odpověď už nebývá nejdelší', () => {
    const longest = allFixed.filter(({ q }) => q.options.every((o, k) => k === q.correct || o.length < correctOf(q).length));
    expect(longest.length).toBeLessThanOrEqual(Math.floor(allFixed.length / 4));
  });

  it('základní cesta: why, nápověda ani vysvětlení nemluví o runách z pozdějších komnat', () => {
    // Pořadí, v jakém základní cesta runy zavádí (Rovnost a obrácené runy přinesou Řetězy v III-6).
    const later: Record<string, Rune[]> = {
      'III-1': ['and', 'or', 'xor', 'nand', 'nor', 'xnor'],
      'III-2': ['or', 'xor', 'nand', 'nor', 'xnor'],
      'III-3': ['xor', 'nand', 'nor', 'xnor'],
      'III-4': ['nand', 'nor', 'xnor'],
      'III-5': ['nand', 'nor', 'xnor'],
    };
    for (const [id, runes] of Object.entries(later)) {
      for (const { q } of fixedOf(id)) {
        const text = [q.question, ...q.options, ...(q.why ?? []), q.hint, q.explain].join(' ');
        for (const r of runes) expect(text, `${id}: ${RUNE_NAME[r]}`).not.toContain(RUNE_NAME[r].slice(0, 5));
      }
    }
  });
});

describe('C7: III-11 má jedinou správnou odpověď (kontrola 0.4.5)', () => {
  it('distraktor o jednom Zlomeném poutu se nedá číst jako univerzalita', () => {
    const q = question('III-11', 'Proč je Zlomené pouto (NAND) zvláštní?');
    expect(correctOf(q)).toBe('dá se z něj postavit každá jiná runa');
    // „Z jediné runy postaví všechny ostatní“ (úvod, závěr, Kodex) znamená jeden druh runy: distraktor
    // proto mluví o jednom kusu a „jediné“ nepoužívá.
    const k = q.options.indexOf('jedno Zlomené pouto nahradí kteroukoli runu');
    expect(k).toBeGreaterThan(0);
    expect(q.why![k]).toMatch(/^Jedno Zlomené pouto dá jen Obraceč\./);
    for (const o of q.options) if (/nahradí/.test(o)) expect(o).not.toMatch(/jedin/);
  });
});

describe('C7: III-14 se ptá na to, co komnata cvičí', () => {
  it('pravidlo: stejná deska zákona', () => {
    const q = question('III-14', 'Kdy smíš');
    expect(correctOf(q)).toContain('desku zákona');
    expect(fixedOf('III-14').map(({ q }) => q.question).join(' ')).not.toMatch(/rychlejší|levnější/);
  });

  it('náhrada starého obvodu: správná runa má stejnou desku, ostatní ne', () => {
    const q = question('III-14', 'Starý obvod');
    const formula = q.question.match(/je (.+)\. Kterou/)![1];
    const table = tableOf(formula);
    const runeOf: Record<string, Rune> = { Výlukou: 'xor', Rozcestím: 'or', 'Zlomeným poutem': 'nand', Rovností: 'xnor' };
    q.options.forEach((o, k) => {
      const rune = runeOf[o.replace(/ \(.*\)$/, '')];
      expect(rune, o).toBeDefined();
      expect(runeTable(rune).every((v, r) => v === table[r]), o).toBe(k === q.correct);
    });
    // Je to tentýž obvod, jaký Kodex zapisuje v záznamu Méně je víc.
    expect(entry('zjednoduseni').formula).toBe(`${formula} = A ⊻ B`);
  });
});

describe('C8: otázky se symbolickým zápisem na základní cestě (K-III-09)', () => {
  const basicQuiz = basicRooms(ACT_III).flatMap((l) => partsOf(l).flatMap((p) => p.quiz ?? []));

  it('III-6: Rozcestí a za ním Obraceč, jediný zápis sedí s deskou řetězu', () => {
    const q = question('III-6', 'Rozcestí a za ním Obraceč. Který zápis to je?');
    const lamp = lampTable(chain('or', 'not'));
    expect(correctOf(q)).toBe('¬(A ∨ B)');
    q.options.forEach((o, k) => expect(tableOf(o).every((v, r) => v === lamp[r]), o).toBe(k === q.correct));
    expect(basicQuiz).toContain(q);
  });

  it('III-4: přečíst A ⊻ B, jediná věta sedí s deskou Výluky', () => {
    const q = question('III-4', 'A ⊻ B');
    // Každá věta jako deska nad (prší, fouká).
    const sentence: Record<string, number[]> = {
      'buď prší, nebo fouká, ne obojí': runeTable('xor'),
      'prší, nebo fouká, klidně obojí': runeTable('or'),
      'prší a zároveň fouká': runeTable('and'),
      'ani neprší, ani nefouká': runeTable('nor'),
    };
    expect(Object.keys(sentence).sort()).toEqual([...q.options].sort());
    q.options.forEach((o, k) => expect(sentence[o].join() === runeTable('xor').join(), o).toBe(k === q.correct));
    expect(tableOf('A ⊻ B')).toEqual(runeTable('xor'));
    expect(basicQuiz).toContain(q);
  });

  it('III-4 a III-6 mají v otázkách jen známé značky', () => {
    expect(question('III-4', 'A ⊻ B').question).toContain('znak ⊻');
    for (const { q } of [...fixedOf('III-4'), ...fixedOf('III-6')]) expect(q.question).not.toMatch(/[⇒⇔⊕]/);
  });
});

describe('C6: Rovnost = XNOR už na základní cestě (K-III-12)', () => {
  it('runu Rovnost přeloží záznam Řetězů z III-6', () => {
    expect(RUNE_KODEX.xnor).toBe('retezy');
    expect(basicRooms(ACT_III).find((l) => l.kodex === 'retezy')?.id).toBe('III-6');
    const e = entry('retezy');
    expect(e.modernName).toContain('XNOR');
    expect(e.modern).toContain('A ⇔ B');
    expect(e.formula).toContain('XNOR = ¬(A ⊻ B)');
    expect(room('III-6').echo.solved.join(' ')).toContain('XNOR');
  });

  it('kvíz III-6: Výluka a za ní Obraceč je Rovnost', () => {
    const q = question('III-6', 'za Výluku');
    expect(correctOf(q)).toBe('Rovnost (XNOR)');
    expect(lampTable(chain('xor', 'not'))).toEqual(runeTable('xnor'));
  });
});

describe('C6: Kodex patra III k tisku', () => {
  it('šifra: neprolomitelná jen s klíčem stejně dlouhým jako zpráva, a to v tištěné části (K-III-08)', () => {
    const e = entry('sifra');
    expect(e.modern).toContain('aspoň tak dlouhý jako zpráva');
    expect(e.today).not.toMatch(/prolomit/);
    // Dokázaně neprolomitelná je jen Vernamova šifra, moderní šifry jsou bezpečné prakticky
    // (kontrola 0.4.5): tištěné Shrnutí neříká, že šifru spojení s bankou „prolomit jde“.
    expect(e.modern).toContain('Dokázaně neprolomitelná, i pro libovolně výkonný počítač, je jen šifra');
    expect(e.modern).toContain('Moderní šifry s krátkým klíčem jsou bezpečné prakticky');
    expect(e.modern).not.toMatch(/Prolomit nejde jen/);
  });

  it('univerzalitu NAND neprozradí Řetězy a čipy nejsou „hlavně z NAND“ (D-III-15, K-III-17)', () => {
    expect(textOf(entry('retezy'))).not.toMatch(/univerzál|všechno|celý procesor/);
    for (const id of ['retezy', 'prapecet']) expect(textOf(entry(id))).not.toContain('hlavně z');
    expect(entry('prapecet').modern).toContain('univerzální');
  });

  it('většina se zapisuje se ∧ a ∨ (K-III-14, D-III-23)', () => {
    const e = entry('vetsina');
    expect(e.formula).not.toMatch(/AB|AC|BC/);
    const rhs = (e.formula ?? '').split('=')[1];
    const lamp = lampTable(majority()).map((v) => v ?? 0);
    expect(tableOf(rhs, ['A', 'B', 'C'])).toEqual(lamp);
  });

  it('nižší řád místo spodní číslice (K-III-15)', () => {
    expect(entry('vyluka').modern).toContain('nižšího řádu');
    expect(textOf(entry('vyluka'))).not.toContain('spodní');
    const q = question('III-4', 'Kterou číslici součtu');
    expect(correctOf(q)).toBe('číslici nižšího řádu');
    expect([q.question, ...q.options, q.hint, q.explain, ...(q.why ?? [])].join(' ')).not.toContain('spodní');
  });

  it('vysvětlení III-12 neodkazuje na nepovinnou II-13 (D-III-23)', () => {
    const text = fixedOf('III-12')
      .map(({ q }) => [q.hint, q.explain, ...(q.why ?? [])].join(' '))
      .join(' ');
    expect(text).not.toMatch(/převrať|doplň/);
  });

  it('Jinde uvidíš i …: školní značky a názvy v tištěné části (K-III-13)', () => {
    const want: Record<string, string[]> = {
      obracec: ['Ā', 'A′'],
      pouto: ['logický součin'],
      rozcesti: ['logický součet'],
      vyluka: ['⊕'],
    };
    for (const [id, marks] of Object.entries(want)) {
      const e = entry(id);
      expect(e.modern, id).toContain('Jinde uvidíš i');
      marks.forEach((m) => expect(e.modern, id).toContain(m));
    }
    expect(entry('spojky').modern).toContain('předpoklad');
  });

  it('pole today jen říká, kde se to používá dnes', () => {
    for (const e of FLOOR) {
      expect(e.today, e.id).not.toMatch(/Jinde uvidíš|V matematice je|[¬∧∨⊻⇒⇔]/);
    }
  });
});

describe('C1: slovníček v Kodexu a kvízech patra III', () => {
  it('vzorce se oddělují středníkem, ne tečkou', () => {
    for (const e of FLOOR) expect(e.formula, e.id).not.toContain('·');
  });

  it('každá rovnost ve vzorcích Kodexu III platí', () => {
    let checked = 0;
    for (const e of FLOOR) {
      for (const part of (e.formula ?? '').split(';')) {
        if (part.includes(':') || part.includes('→')) continue;
        const sides = part.split('=').map((s) => s.trim());
        if (sides.length !== 2) continue;
        let left: ReturnType<typeof parse>;
        let right: ReturnType<typeof parse>;
        try {
          left = parse(sides[0]);
          right = parse(sides[1]);
        } catch {
          continue;
        }
        const names = [...new Set([...left.vars, ...right.vars])].sort();
        const t = (src: string) => tableOf(src, names.length ? names : ['A']);
        expect(t(sides[0]), `${e.id}: ${part}`).toEqual(t(sides[1]));
        checked++;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(12);
  });

  it('dvojková čísla v kvízu III-4 a v Kodexu nesou index ₂', () => {
    const q = question('III-4', 'Kterou číslici součtu');
    expect(q.question).toContain('1 + 1 = 10₂');
    expect(entry('vyluka').modern).toContain('10₂');
    expect(entry('sifra').modern).toContain('0100 0101₂');
  });

  it('bez slov, která slovníček vyhrazuje jinam, a bez rodu hráče', () => {
    const texts = [JSON.stringify(ACT_III.levels), ...FLOOR.map(textOf)].join(' ');
    expect(texts).not.toMatch(/[Pp]arit|přetečení|odliv|prošel|zvládl/);
  });
});

describe('losované otázky patra III přes mnoho semínek', () => {
  it('qTableRows: správně 2ⁿ, distraktory různé a každý s vlastním why', () => {
    forSeeds((s) => {
      const q = qTableRows(seeded(s));
      const n = Number(q.question.match(/(\d) vstupy/)![1]);
      expect(Number(correctOf(q))).toBe(2 ** n);
      expect(new Set(q.options).size).toBe(4);
      q.options.forEach((o, k) => {
        if (k === q.correct) return;
        expect(Number(o)).not.toBe(2 ** n);
        expect(q.why![k].length, `${n}: ${o}`).toBeGreaterThan(10);
      });
      // Typická chyba „řádek na každý vstup“ dostane vysvětlení o kombinacích.
      const one = q.options.indexOf(String(n));
      if (one >= 0) expect(q.why![one]).toContain('kombinace');
      // Lineární růst „po dvou“ je nejčastější omyl, nabízí se vždy.
      const twice = q.options.indexOf(String(2 * n));
      expect(twice).toBeGreaterThan(0);
      expect(q.why![twice]).toContain('po dvou');
    });
  });

  it('qTableLit: správná odpověď sedí s deskou, distraktory s why', () => {
    forSeeds((s) => {
      const q = qTableLit(seeded(s));
      const n = Number(q.question.match(/(\d) vstupy/)![1]);
      const want = q.question.startsWith('Pouto') ? 1 : 2 ** n - 1;
      expect(Number(correctOf(q))).toBe(want);
      q.options.forEach((o, k) => {
        if (k !== q.correct) {
          expect(Number(o)).not.toBe(want);
          expect(q.why![k].length).toBeGreaterThan(10);
        }
      });
    });
  });
});
