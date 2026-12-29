/**
 * Pravidla herních textů podle slovníčku pojmů a značek (docs/PLAN.md, kap. 2.3; docs/PLAN-OPRAV.md, C1).
 * Hlídá je společný test textů (src/tests/texts.test.ts) v obsahu, v hláškách i v textech
 * komponent .svelte (aria-label, title, šablony; od 0.4.6, E4). Testy jednotlivých pater a ukázky
 * kroku berou zakázané obraty odsud, ať se pravidla nedublují. Platí i pro texty patra V.
 */

/** Zakázaný obrat a proč. */
export interface TextRule {
  re: RegExp;
  why: string;
}

/**
 * Zakázané obraty ve všech textech hry: rod k hráči, „klik“, hovorové „taky“, „akt“ místo patra,
 * dvojsmysly a zájmeno bez předmětu v pokynu. Hranice slov jsou podle písmen (\p{L}), ne podle \b, které
 * české znaky s diakritikou nezná.
 */
export const FORBIDDEN_RULES: readonly TextRule[] = [
  {
    // Ženské tvary hra potřebuje pro věci („Výpůjčka prošla několika sloupci“, „Co udělala runa?“).
    re: /(?<!\p{L})([Pp]rošel|[Zz]vládl|[Uu]dělal|[Ss]ám)(?!\p{L})/u,
    why: 'k hráči rodově neutrálně (ne „sám“, „prošel“, „zvládl“, „udělal“)',
  },
  {
    // „Zvládl jsi“, „jsi prošla“: minulý čas v rodě. „Jsi dál“ je příslovce, ne příčestí.
    re: /(?<!\p{L})\p{L}+(l|la|li) jsi(?!\p{L})|(?<!\p{L})[Jj]si (?!dál(?!\p{L}))\p{L}+(l|la|li)(?!\p{L})/u,
    why: 'minulý čas k hráči v rodě („zvládl jsi“)',
  },
  {
    // Podmiňovací způsob ve 2. osobě a zvratné „sis“, „ses“ stojí vždy s příčestím v rodě
    // („abys dělil“, „kdybys rozsvítila“, „všiml sis“, „spletl ses“).
    re: /(?<!\p{L})([Aa]bys|[Bb]ys|[Kk]dybys|sis|ses)(?!\p{L})/u,
    why: 'podmiňovací a zvratný tvar k hráči v rodě („abys dělil“, „všiml sis“)',
  },
  { re: /(?<!\p{L})[Kk]lik/u, why: '„dotkni se“ místo „klikni“ (dotykový displej)' },
  { re: /(?<!\p{L})[Tt]aky(?!\p{L})/u, why: 'spisovně „také“, ne hovorové „taky“' },
  { re: /(?<!\p{L})[Aa]kt(u|em|y|ů|ech|ům)?(?!\p{L})/u, why: 'patro, ne „akt“' },
  {
    re: /(?<!\p{L})([Pp]ostav(íš)?|[Rr]ozsviť|[Zz]hasni) ho(?!\p{L})|(?<!\p{L})[Pp]ohraj si|(?<!\p{L})chod(í|ili|ily) spolu(?!\p{L})|(?<!\p{L})postav sám/u,
    why: 'dvojsmysl nebo zájmeno bez předmětu („postav ho“, „rozsviť ho“, „pohraj si s ní“)',
  },
];

/** Všechny zakázané obraty jako jeden vzor (pro expect(...).not.toMatch v testech pater). */
export const FORBIDDEN = new RegExp(FORBIDDEN_RULES.map((r) => `(?:${r.re.source})`).join('|'), 'u');

/** Které zakázané obraty text porušuje (prázdné pole = žádný). */
export function forbiddenIn(text: string): string[] {
  return FORBIDDEN_RULES.filter((r) => r.re.test(text)).map((r) => r.why);
}

/** Komu text patří: komnata (id), záznam Kodexu (id záznamu), nebo jiné místo (karta patra, schody). */
export interface TextOwner {
  kind: 'room' | 'quiz' | 'kodex' | 'review' | 'act' | 'step';
  /** Id komnaty, záznamu Kodexu, nebo patra. */
  id: string;
}

/** Záměna ze slovníčku: vzor slova a kde smí stát. */
export interface Confusion {
  name: string;
  re: RegExp;
  /** Smí slovo v tomhle textu stát? Dostane text a vlastníka. */
  allowed: (text: string, owner: TextOwner) => boolean;
}

/** Záznamy Kodexu, které překládají hlídače jako paritní bity (V-8 až V-10 a shrnutí síní). */
export const GUARD_LAWS: readonly string[] = ['hlidac', 'kriz', 'kruhy', 'archiv-hloub'];
/** Komnaty s hlídači: vedle lumenitského jména smí stát moderní, „hlídač (paritní bit)“ (kap. 2.3, od patra IV oba názvy). */
export const GUARD_ROOMS: readonly string[] = ['V-8', 'V-9', 'V-10', 'V-15'];

/** Celé věty textu (pro pravidla „jen v jedné větě“). */
export const sentences = (text: string): string[] => text.split(/(?<=[.!?])\s+/u);

/**
 * Záměny ze slovníčku (docs/PLAN.md, kap. 2.3):
 * - „přetečení“ (podstatné jméno) jen u nádoby (II-5, II-7, Kodex nádoby) a u doplňku (II-13,
 *   Kodex doplňku), jinde jen jako „přetečení nádoby“ nebo „přetečení se znaménkem“; sloveso
 *   „přeteče“ je volné (dvojice přeteče jako jedno světlo);
 * - „parita“ jen v jediné vysvětlující větě záznamu 'parita' (sudost a lichost, C4) a v záznamech
 *   hlídačů z patra V, které paritní bit překládají. V komnatách s hlídači jen jako „paritní bit“
 *   vedle slova hlídač;
 * - „odliv“ jen u posunu vpravo (II-6, Kodex Přílivu a odlivu), odčítání je Výpůjčka;
 * - „spodní číslice“ se píše „nižší řád“ (C6).
 * Značky × a ÷ hlídá zvlášť signsIn: v Kodexu a kvízech jen u pák a kola (R7).
 */
export const CONFUSIONS: readonly Confusion[] = [
  {
    name: 'přetečení mimo nádobu a doplněk',
    re: /(?<!\p{L})[Pp]řetečení(?!\p{L})|(?<!\p{L})[Pp]řetečením(?!\p{L})/u,
    allowed: (text, owner) =>
      ['II-5', 'II-7', 'II-13', 'nadoba', 'doplnek'].includes(owner.id) ||
      [...text.matchAll(/[Pp]řetečení(m)?(?! se znaménkem| nádoby)/gu)].length === 0,
  },
  {
    name: 'parita mimo vysvětlující větu záznamu parita, záznamy a komnaty hlídačů',
    re: /(?<!\p{L})[Pp]arit/u,
    allowed: (text, owner) =>
      (owner.kind !== 'kodex' && GUARD_ROOMS.includes(owner.id) && /[Hh]lídač/u.test(text) && !/(?<!\p{L})[Pp]arit(?!ní(m)? bit)/u.test(text)) ||
      (owner.kind === 'kodex' && GUARD_LAWS.includes(owner.id)) ||
      (owner.kind === 'kodex' && owner.id === 'parita' && sentences(text).filter((s) => /[Pp]arit/u.test(s)).length === 1),
  },
  {
    name: 'odliv jinde než u posunu',
    re: /(?<!\p{L})[Oo]dliv/u,
    allowed: (text, owner) =>
      ['II-6', 'priliv'].includes(owner.id) || [...text.matchAll(/(?<!\p{L})[Oo]dliv/gu)].every((m) => /Přílivu? a $/u.test(text.slice(0, m.index))),
  },
  {
    name: 'spodní číslice místo nižšího řádu',
    re: /(?<!\p{L})[Ss]podní(ch|m|mu)? číslic/u,
    allowed: () => false,
  },
];

/**
 * Značky × a ÷ v Kodexu a kvízech (R7): školně · a :, lumenitské ×2 a ÷2 zůstávají jen na pákách
 * a na kole, takže smí stát jen hned za slovem páka nebo kolo („páka ×2“, „kolo žádá ÷ 8“).
 * Rozměr mřížky („16 × 16 bodů“, „bloky 2 × 2“) není násobení a píše se křížkem i ve škole.
 */
export function signsIn(text: string): string[] {
  return [...text.matchAll(/[×÷]/gu)]
    .filter((m) => !(/\d $/u.test(text.slice(0, m.index)) && /^× \d+( bod|(?=[ ,.?)]|$))/u.test(text.slice(m.index)) && /(\d+) × \1(?!\d)/u.test(text.slice(Math.max(0, m.index - 4), m.index + 6))))
    .filter((m) => !/(?<!\p{L})([Pp]ák\p{L}*|[Kk]ol(o|a|e|u|em))( žádá)? $/u.test(text.slice(0, m.index)))
    .map((m) => text.slice(Math.max(0, m.index - 20), m.index + 5));
}
