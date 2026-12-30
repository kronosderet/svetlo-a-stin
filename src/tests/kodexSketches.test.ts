/**
 * Perokresby v Kodexu (docs/GRAFIKA.md, G-20): každá kresba patří heslu, které v Kodexu je, vejde se do
 * pásu, píše jen číslicemi, znaménky a logickými znaky (nic k překladu), její dnešní zápis platí a znaky
 * run v ní hráč v té komnatě už zná. Kresba je jen pro oči a zamčené heslo ji neukáže.
 */
import { render } from 'svelte/server';
import { afterEach, describe, expect, it } from 'vitest';
import { KODEX, kodexById } from '../content/kodex';
import { LEVELS } from '../content/levels';
import { RUNE_KODEX } from '../content/runes';
import { applyRune, type Rune } from '../core/logic';
import { ui } from '../game/nav.svelte.ts';
import { progress } from '../game/progress/progress.svelte.ts';
import KodexPanel from '../ui/KodexPanel.svelte';
import KodexSketch from '../ui/kodex/KodexSketch.svelte';
import { CHAR, HEIGHT, SIZE, SKETCHES, WIDTH, indexSize, type Part } from '../ui/kodex/sketches';

const ENTRIES = Object.entries(SKETCHES);
const textsOf = (parts: Part[]) => parts.flatMap((p) => (p.kind === 'modern' || p.kind === 'note' ? [p.text] : []));
const modernOf = (id: string) => SKETCHES[id].flatMap((p) => (p.kind === 'modern' ? [p.text] : []));
/** Krystaly kresby v řádku y zleva doprava jako číslo. */
const crystals = (id: string, y: number) =>
  parseInt(
    SKETCHES[id]
      .flatMap((p) => (p.kind === 'gem' && p.y === y ? [p] : []))
      .sort((a, b) => a.x - b.x)
      .map((p) => (p.on ? '1' : '0'))
      .join(''),
    2,
  );

afterEach(() => {
  ui.kodexOpen = false;
  progress.kodex = [];
});

describe('perokresby Kodexu', () => {
  it('každá kresba má v Kodexu své heslo', () => {
    expect(ENTRIES.length).toBeGreaterThanOrEqual(12);
    const known = new Set(KODEX.map((e) => e.id));
    expect(ENTRIES.map(([id]) => id).filter((id) => !known.has(id))).toEqual([]);
  });

  it('píše jen číslicemi, znaménky a logickými znaky, nikdy pod 13 px', () => {
    const words = ENTRIES.flatMap(([id, parts]) => textsOf(parts).filter((t) => !/^[\d₂¹²³ ()+−·=<∧∨⊻¬]+$/u.test(t)).map((t) => `${id}: ${t}`));
    expect(words).toEqual([]);
    for (const size of Object.values(SIZE)) expect(Math.min(size, indexSize(size))).toBeGreaterThanOrEqual(13);
  });

  it('krystaly, runy i zápis se vejdou do pásu', () => {
    const out = ENTRIES.flatMap(([id, parts]) =>
      parts.flatMap((p) => {
        if (p.kind === 'line' || p.kind === 'red') return [];
        const [left, right, up] = p.kind === 'gem' ? [8.5 * p.size, 8.5 * p.size, 14.5 * p.size] : p.kind === 'modern' ? [0, p.text.length * p.size * CHAR, p.size / 2] : [13, 13, 7];
        return p.x - left < 0 || p.x + right > WIDTH || p.y - up < 0 || p.y + up > HEIGHT ? [`${id}: ${JSON.stringify(p)}`] : [];
      }),
    );
    expect(out).toEqual([]);
  });

  it('runy v kresbě hráč zná nejpozději z téhož hesla', () => {
    const at = (kodex: string) => LEVELS.findIndex((l) => l.kodex === kodex);
    const early = ENTRIES.flatMap(([id, parts]) => parts.flatMap((p) => (p.kind === 'rune' && at(RUNE_KODEX[p.rune]!) > at(id) ? [`${id}: ${p.rune}`] : [])));
    expect(early).toEqual([]);
  });
});

describe('dnešní zápis v kresbách platí', () => {
  /** Hodnota výrazu z kresby: dvojková čísla mají index ₂, (1)0010₂ je součet i s vyteklým světlem. */
  const value = (text: string): number => {
    const tokens = text.replace(/\((\d)\)(\d+₂)/g, '$1$2').match(/\d+₂|\d+|<<|[()+−·∧∨⊻¬]/gu)!;
    let k = 0;
    const atom = (): number => {
      const t = tokens[k++];
      if (t === '¬') return applyRune('not', atom());
      if (t === '(') {
        const inside = expr();
        k++;
        return inside;
      }
      return t.endsWith('₂') ? parseInt(t, 2) : Number(t);
    };
    const expr = (): number => {
      let left = atom();
      while (k < tokens.length && tokens[k] !== ')') {
        const op = tokens[k++];
        const right = atom();
        const rune = ({ '∧': 'and', '∨': 'or', '⊻': 'xor' } as Record<string, Rune>)[op];
        left = rune ? applyRune(rune, left, right) : op === '+' ? left + right : op === '−' ? left - right : op === '·' ? left * right : left << right;
      }
      return left;
    };
    return expr();
  };
  /** Obě strany rovnosti; řádky, které začínají „=“, navazují na předchozí. */
  const equations = (id: string): string[] => modernOf(id).join('\n').replace(/\n=/g, ' =').split('\n').filter((t) => t.includes('='));

  it('každá rovnost má obě strany stejné', () => {
    const wrong = ENTRIES.flatMap(([id]) => equations(id).filter((t) => !/[¹²³]/.test(t) && new Set(t.split('=').map(value)).size !== 1).map((t) => `${id}: ${t}`));
    expect(wrong).toEqual([]);
    expect(ENTRIES.flatMap(([id]) => equations(id)).length).toBeGreaterThan(20);
    expect(modernOf('podoby')).toEqual(['2¹ = 2', '2² = 4', '2³ = 8']);
  });

  it('krystaly vlevo ukazují totéž co zápis vpravo', () => {
    // Přenos 7 + 1 = 8 a posun 5 << 1 = 10: řada před krokem a řada po něm.
    expect([crystals('preliti', 25), crystals('preliti', 60)]).toEqual([7, 8]);
    expect([crystals('priliv', 18), crystals('priliv', 58)]).toEqual([5, 10]);
    // Přetečení: v nádobě zbyly 2 a vlevo od ní svítí jediný vyteklý krystal (16), dohromady 12 + 6.
    expect([crystals('nadoba', 54), crystals('nadoba', 47)]).toEqual([1, 2]);
    // Zákon zdvojení: 2, 4 a 8 krystalů, v každé dvojici stín a světlo.
    const tree = SKETCHES.podoby.flatMap((p) => (p.kind === 'gem' ? [p] : []));
    expect([13, 38, 63].map((y) => tree.filter((g) => g.y === y).map((g) => Number(g.on)).join(''))).toEqual(['01', '0101', '01010101']);
  });

  it('u run a sčítačky je orámovaný řádek ten, který ukazuje deska', () => {
    const framed = (id: string) => SKETCHES[id].flatMap((p) => (p.kind === 'modern' && p.framed ? [p.text] : []));
    expect(['pouto', 'rozcesti', 'vyluka', 'polovicni'].map(framed)).toEqual([['1 ∧ 1 = 1'], ['1 ∨ 0 = 1'], ['1 ⊻ 1 = 0'], ['1 + 1 = 10₂']]);
    for (const [id, out] of [['pouto', [1, 1, 1]], ['rozcesti', [1, 0, 1]], ['vyluka', [1, 1, 0]], ['polovicni', [1, 1, 1, 0]]] as const) {
      expect(SKETCHES[id].flatMap((p) => (p.kind === 'gem' ? [Number(p.on)] : [])), id).toEqual(out);
    }
  });
});

describe('kresba v panelu', () => {
  it('je pro čtečku skrytá, nemá id a heslo bez kresby nic nepřidá', () => {
    for (const [id] of ENTRIES) {
      const { body } = render(KodexSketch, { props: { id } });
      expect(body, id).toMatch(/<svg[^>]*aria-hidden="true"/);
      expect(body, id).not.toMatch(/\sid="/);
    }
    for (const id of ['hlidac', 'constructor']) expect(render(KodexSketch, { props: { id } }).body).not.toContain('<svg');
  });

  it('je jen u přeloženého hesla, hned za citátem', () => {
    ui.kodexOpen = true;
    progress.kodex = ['jiskra'];
    const { body } = render(KodexPanel, { props: {} });
    expect(body.match(/class="sketch/g)).toHaveLength(1);
    const quote = body.indexOf(kodexById('jiskra')!.ancient);
    const modern = body.indexOf('binary digit');
    const sketch = body.indexOf('class="sketch');
    expect(quote).toBeGreaterThan(0);
    expect(sketch).toBeGreaterThan(quote);
    expect(modern).toBeGreaterThan(sketch);
  });
});
