/**
 * Obsah patra I, Předsíň Prvního Světla (bit, kombinace, váhy, čtení a zápis, glyfy): komnaty
 * s úlohami, zadáním, nápovědami, replikami Echa a kvízy. Archetypy Oltář a Nápis (core/puzzles/),
 * losování z generators1.ts, kvízy s čísly z quizzes.ts. Do seznamu komnat patro skládá levels.ts.
 * Texty hlídají src/tests/floor1*.test.ts a texts.test.ts, řešitelnost content/levels.test.ts.
 */
import { genI12, genI13, genI14, genI15Glyphs, genI15Gray, genI15Kind, genI15Octave, genI5, genI6, genI7, genI8, I15_KINDS } from './generators1';
import {
  qBitsFor,
  qByteHex,
  qCombosNext,
  qCombosOf,
  qGlyphOf,
  qGlyphSides,
  qGrayMoves,
  qGrayPair,
  qMaxValue,
  qOdd,
  qRead,
  qStreamNext,
  qStreamTrail,
  qTrailing,
  qWrite,
} from './quizzes';
import type { AltarClass } from '../core/puzzles/altar';
import type { ActDef, LevelDef } from './types';

/** Sudé a liché: skupina čtyřbitových čísel, která oltář přijme. */
const group = (say: string, test: (v: number) => boolean, hint: string): AltarClass => ({
  say,
  values: Array.from({ length: 16 }, (_, v) => v).filter(test),
  hint,
});

/** Komnaty patra podle čísla: 0–7 základní cesta, 8–15 Hlubší síně. */
const levels: LevelDef[] = [
  // Nultá komnata patra: základní nápad jedním dotekem. Glyf 0000, z kola se teprve probouzí.
  {
    id: 'I-0',
    title: 'Probuzení',
    kind: 'altar',
    config: { bits: 1, goal: { kind: 'pattern', targets: [1] }, reveal: 'never' },
    presentation: { task: 'Probuď krystal.', showDigits: false, showSum: false, sizes: 'equal', ledger: false },
    hints: [
      'Krystal před tebou čeká na dotek.',
      'Dotkni se krystalu.',
    ],
    echo: {
      // Ve tmě je Echo skoro celé nečitelné: první slova přeloží až V-7, jméno V-2 (nebo III-13). Kdo je, řekne
      // srozumitelně na vítězné desce, kterou nikdo nemine; další repliky úvodu první dotek přepíše (HD-05).
      intro: ['…{{ticho|archiv}}… {{věky|archiv}} ticha…', 'Někdo přišel. {{Echo|sifra,kniha}} tě slyší. Dotkni se krystalu.'],
      solved: ['Světlo. Po tak dlouhé době.', 'Jsem Echo, hlas, který tu zůstal.', 'Observatoř se probouzí.'],
    },
  },
  {
    id: 'I-1',
    title: 'Ticho',
    kind: 'altar',
    config: { bits: 1, goal: { kind: 'pattern', targets: [1, 0, 1] }, reveal: 'never' },
    presentation: { task: 'Napodob krystal ve stěně.', showDigits: false, showSum: false, sizes: 'equal', ledger: false },
    hints: [
      'Porovnej krystal s reliéfem ve stěně.',
      'Když krystal ve stěně svítí, rozsviť i svůj. Když mlčí, svůj zhasni.',
    ],
    echo: {
      intro: ['Krystal umí svítit. Umí ale i mlčet.', 'Stěna si pamatuje, jak kdysi zářil. Napodob ji.'],
      step: { 0: 'Svítí. Teď stěna ztichla.', 1: 'Mlčí. I ticho je zpráva.' },
      solved: [
        'Jeden krystal: svítí, nebo mlčí. Nic mezi tím.',
        'Na tomhle stála celá věda Lumenitů.',
      ],
      skill: 'Ani jeden zbytečný dotek.',
    },
    kodex: 'jiskra',
  },
  {
    id: 'I-2',
    title: 'Dvě světla',
    kind: 'altar',
    config: { bits: 2, goal: { kind: 'pattern', targets: [0b01, 0b10, 0b11, 0b00] }, reveal: 'never' },
    presentation: {
      task: 'Napodob kombinaci vyrytou ve stěně.',
      showDigits: false,
      showSum: false,
      sizes: 'equal',
      ledger: false,
    },
    hints: [
      'Porovnej krystaly s reliéfem ve stěně.',
      'Rozsviť krystaly na místech, kde ve stěně září, a zhasni ty ostatní.',
    ],
    echo: {
      intro: ['Dva krystaly. Stěna si pamatuje, jak kdysi svítily.', 'Lumenité každé takové kombinaci říkali {{podoba|podoby}}.', 'Napodob, co vidíš.'],
      step: { 0: 'Ano. Pravý svítí, levý mlčí.', 2: 'Zbývá poslední kombinace. Ta nejtišší.' },
      solved: [
        'Dva krystaly, čtyři kombinace. Víc jich není.',
        'Lumenité psali jen dvěma znaky: světlem a stínem. Kodex ti je teď přeloží.',
      ],
      skill: 'Ani jeden zbytečný dotek.',
    },
    kodex: 'svit-stin',
  },
  {
    id: 'I-3',
    title: 'Kolik kombinací?',
    kind: 'altar',
    config: { bits: 3, goal: { kind: 'all' }, reveal: 'never' },
    presentation: {
      task: 'Najdi všechny kombinace tří krystalů.',
      showDigits: true,
      showSum: false,
      sizes: 'equal',
      ledger: false,
      splitBoard: true,
      growBoard: true,
    },
    hints: [
      'Nech levý krystal ve stínu. Kolik kombinací dají dva pravé krystaly?',
      'Projdi čtyři kombinace dvou pravých krystalů. Pak rozsviť levý a projdi tytéž čtyři pozpátku.',
    ],
    echo: {
      intro: [
        'Tři krystaly. Kolik různých kombinací dokážou utvořit?',
        'Každou novou kombinaci si deska zapamatuje. I tma, ve které stojíš, je kombinace. Ta první.',
      ],
      // Bez počtu: deska roste a kolik kombinací je, má hráč zjistit (D-I-07). Osm řekne až complete.
      found: { 4: 'Deska roste. Kde asi skončí?', 7: 'Pořád roste. Kolik kombinací tři krystaly vůbec mají?' },
      repeat: 'Tuhle kombinaci už deska zná.',
      complete: 'Osm kombinací. Podívej se na desku: nahoře má levý krystal stín, dole světlo. V každé půlce jsou čtyři kombinace dvou krystalů.',
      solved: ['Každý krystal zdvojí svět. To byl první zákon Lumenitů.'],
      skill: 'Sedm doteků na osm kombinací, pokaždé jediná změna. Tenhle postup má i moderní jméno: Grayův kód.',
    },
    quiz: [
      qCombosNext,
      qCombosOf,
    ],
    kodex: 'podoby',
  },
  {
    id: 'I-4',
    title: 'Váhy kamenů',
    kind: 'altar',
    config: { bits: 3, goal: { kind: 'value', targets: [5, 3, 6, 7] }, reveal: 'solo' },
    presentation: {
      task: 'Oltář žádá světlo o přesné váze.',
      showDigits: true,
      showSum: true,
      sizes: 'weighted',
      ledger: true,
    },
    hints: [
      'Rozsviť vždy jen jeden krystal a sleduj, kolik světlo váží.',
      'Začni nejtěžším krystalem, který se ještě vejde do požadované váhy. Pak pokračuj doprava.',
      'Zvýrazněný krystal je potřeba přepnout.',
    ],
    echo: {
      intro: [
        'Tyto krystaly nejsou stejné. Každý nese jinou váhu.',
        'Oltář žádá přesnou váhu světla. Zjisti, kolik který krystal váží.',
      ],
      firstReveal: 'Jediný rozsvícený krystal prozradí svou váhu. Kámen si ji zapamatuje. A když znáš všechny váhy kromě jedné, dopočítá ji ze součtu.',
      allRevealed: 'Čtyři, dvě, jedna. Vidíš ten vzorec?',
      step: { 0: 'Oltář přijal. V zápisníku vidíš totéž moderním zápisem.' },
      solved: [
        'Každý krystal váží dvakrát víc než soused vpravo.',
        'Lumenité nezapisovali čísla znaky, ale váhou světla.',
      ],
      skill: 'Žádný zbytečný dotek. Váhy už znáš.',
    },
    kodex: 'vaha',
  },
  {
    id: 'I-5',
    title: 'Čtyři váhy',
    kind: 'altar',
    config: {
      bits: 4,
      goal: { kind: 'value', targets: [9, 12, 6, 13] },
      reveal: 'solo',
      initialRevealed: 0b0111,
    },
    generate: genI5,
    presentation: {
      task: 'Oltář žádá světlo o přesné váze.',
      showDigits: true,
      showSum: true,
      sizes: 'weighted',
      ledger: true,
    },
    hints: [
      // Váhu nového krystalu neprozradí: hráč ji má odhadnout (D-I-24).
      'Začni zleva: kolik asi váží největší krystal? Odhadni to, pak rozsviť jen ten krystal.',
      'Hladový postup: vezmi největší váhu, která se vejde, odečti ji a pokračuj se zbytkem.',
      'Zvýrazněný krystal je potřeba přepnout.',
    ],
    echo: {
      intro: [
        'Čtvrtý krystal. Větší než ostatní.',
        'Kolik asi váží? Odhadni to dřív, než se rozsvítí.',
        'Na dveřích komnat jsou vytesané {{glyfy|glyf}}, čtveřice krystalů. Možná je jednou přečteš.',
      ],
      firstReveal: 'Osm. Sedí to s tvým odhadem?',
      step: { 2: 'Osm, čtyři, dvě, jedna. Víc vah tu není.' },
      complete: 'Čtvrté číslo sedí. Víc jich oltář nechce.',
      solved: [
        'Čtyři krystaly: šestnáct kombinací, váhy od nuly do patnácti.',
        'Předsíň se probouzí.',
      ],
      skill: 'Bez jediného zbytečného doteku. Lumenité by byli spokojeni.',
    },
    // Zápis čísla krystaly: kvíz ho zkouší i bez oltáře a dává otázky pracovnímu listu patra.
    quiz: [qWrite],
    kodex: 'prevod',
  },
  {
    id: 'I-6',
    title: 'Čtení nápisů',
    kind: 'inscription',
    config: {
      bits: 4,
      tasks: [
        { dir: 'read', value: 0b0101 },
        { dir: 'read', value: 0b1100 },
        { dir: 'read', value: 0b1010 },
        { dir: 'read', value: 0b1110 },
        { dir: 'read', value: 0b1011 },
      ],
    },
    generate: genI6,
    presentation: {
      task: 'Přečti nápis a nastav jeho váhu na kotoučích.',
      showDigits: true,
      showSum: false,
      sizes: 'equal',
      ledger: true,
      // Opory mizí postupně: dva nápisy s vahami, jeden už jen s velikostmi, zbytek holý.
      fade: { weights: 2, sizes: 3 },
    },
    hints: [
      'Které krystaly svítí? A kolik který váží?',
      'Zprava váží 1, 2, 4, 8. Sečti váhy svítících krystalů, zhasnuté přeskoč.',
    ],
    echo: {
      intro: [
        'Stěny jsou plné nápisů. Lumenité jimi zapisovali čísla.',
        'Přečti nápis a nastav jeho váhu na kotoučích.',
      ],
      step: {
        0: 'Kotouče zapadly. První nápis je přečtený.',
        1: 'Teď váhy zmizí. Velikost krystalů ti ještě napoví.',
        2: 'A teď jsou krystaly stejné. Nejtěžší stojí vlevo.',
        3: 'Čteš rychleji než já.',
      },
      wrong: 'Kotouče nezapadly. Porovnej obě kombinace.',
      complete: 'Stěna je přečtená. Zbývá jedna otázka.',
      solved: ['Číst světlo je snadné: sečti váhy krystalů, které svítí.', 'Stín neváží nic.'],
      skill: 'Každý nápis napoprvé.',
    },
    quiz: [qRead],
    kodex: 'cteni',
  },
  {
    id: 'I-7',
    title: 'Brána Předsíně',
    kind: 'inscription',
    config: {
      bits: 4,
      tasks: [
        { dir: 'write', value: 11 },
        { dir: 'read', value: 0b0111 },
        { dir: 'write', value: 13 },
        { dir: 'read', value: 0b1011 },
        { dir: 'write', value: 15 },
      ],
    },
    generate: genI7,
    presentation: {
      task: 'Přečti nápis a nastav jeho váhu na kotoučích.',
      writeTask: 'Rozsviť krystaly tak, aby světlo vážilo, kolik žádá brána.',
      showDigits: true,
      showSum: false,
      sizes: 'equal',
      ledger: true,
    },
    hints: [
      'Čtyři krystaly váží zprava 1, 2, 4, 8.',
      'Číst: sečti váhy svítících krystalů. Psát: začni největší váhou, která se vejde, a se zbytkem pokračuj doprava.',
    ],
    echo: {
      intro: [
        'Tyhle dveře neotevře síla. Projde jen ten, kdo umí světlem číst i psát.',
        'Pět zkoušek, čtyři krystaly, žádné váhy ani součet.',
      ],
      step: { 0: 'Zapsáno. Teď čti.', 1: 'Správně. Brána se pohnula.', 3: 'Teď nejtěžší světlo čtyř krystalů.' },
      wrong: 'Brána se nepohnula. Porovnej obě kombinace.',
      solved: [
        'Brána Předsíně se otevírá. Za ní vedou schody do Síně Počtářů, kde se světla začnou sčítat.',
        'A na dveřích se rozsvítila čtvrtá strana glyfu: Hlubší síně Předsíně jsou otevřené.',
      ],
      skill: 'Bez jediné chyby a bez zbytečného doteku.',
    },
    kodex: 'predsin',
  },
  {
    id: 'I-8',
    title: 'Skryté váhy',
    kind: 'altar',
    config: { bits: 5, goal: { kind: 'value', targets: [11, 6, 13, 20, 27] }, reveal: 'never' },
    generate: genI8,
    presentation: {
      task: 'Váhy zmizely. Oltář přesto žádá přesnou váhu.',
      showDigits: true,
      showSum: false,
      sizes: 'equal',
      ledger: true,
      // Součet ještě ve dvou prvních cílech, pak zmizí: pátý krystal se odvodí ze zákona, ne z čísla.
      fade: { sum: 2 },
    },
    hints: [
      'Váhy zmizely, ale zákon zůstal. Kolik váží krystal úplně vpravo? A jeho soused?',
      'Zprava 1, 2, 4, 8, 16. Vezmi největší váhu, která se vejde, odečti ji a pokračuj se zbytkem.',
    ],
    echo: {
      intro: [
        'Hlubší síně. Sem chodili jen ti nejzvídavější z Lumenitů.',
        'Tady kámen váhy zapomněl. A krystaly jsou si podobné jako vejce vejci.',
        'Pátý krystal je nový. Kolik asi váží? Zákon už znáš.',
      ],
      step: {
        0: 'Přijato. Váhy nosíš v hlavě.',
        1: 'Teď i součet zmizí. Zákon zůstal.',
        3: 'Šestnáct a víc. Bez pátého krystalu by to nešlo.',
      },
      solved: [
        'Váhy nejsou vyryté v kameni, ale v zákoně.',
        'Jedna, dvě, čtyři, osm, šestnáct. Tuhle řadu si zapamatuj.',
      ],
      skill: 'Ani jeden zbytečný dotek, a to bez vah.',
    },
    kodex: 'mocniny',
  },
  {
    // Sudé a liché: oltář žádá druh čísla, ne číslo. Rozhoduje pravý krystal, pak nuly vpravo.
    // Připraví posun a dělení v Síni Počtářů.
    id: 'I-9',
    title: 'Sudé a liché',
    kind: 'altar',
    config: {
      bits: 4,
      goal: {
        kind: 'class',
        targets: [
          group('Liché číslo', (v) => v % 2 === 1, 'Liché číslo má rozsvícený pravý krystal, ten s váhou 1. Všechny ostatní váhy jsou sudé.'),
          group('Sudé číslo větší než 8', (v) => v % 2 === 0 && v > 8, 'Sudé číslo má pravý krystal ve stínu. Větší než 8 potřebuje k osmičce ještě další světlo.'),
          group('Liché číslo menší než 6', (v) => v % 2 === 1 && v < 6, 'Lichou váhu má jen pravý krystal. Zbytek musí vážit nejvýš 4.'),
          // Bez osmičky: jinak by ji oltář přijal rovnou i pro poslední skupinu a ideál by ji přeskočil.
          group(
            'Číslo dělitelné čtyřmi, ale ne osmi',
            (v) => v % 4 === 0 && v % 8 !== 0,
            'Dělitelné čtyřmi má oba pravé krystaly ve stínu, jinak by zbyla jednička, dvojka nebo trojka. Aby nebylo dělitelné osmi, musí svítit krystal s váhou 4.',
          ),
          group('Číslo dělitelné osmi (ne nula)', (v) => v % 8 === 0 && v > 0, 'Dělitelné osmi má tři pravé krystaly ve stínu. Ve čtyřech krystalech je to jen osmička.'),
        ],
      },
      reveal: 'never',
    },
    presentation: {
      task: 'Oltář nežádá číslo, ale druh čísla. Rozsviť kterékoli, které se hodí.',
      showDigits: true,
      // Bez součtu: druh čísla se pozná z krystalů, ne z desítkového čísla (číslo ukáže zápisník po přijetí).
      showSum: false,
      sizes: 'equal',
      ledger: true,
    },
    hints: [
      'Zkus pár lichých čísel za sebou: 1, 3, 5, 7. Co mají společného?',
      'Liché je číslo, které má rozsvícený pravý krystal. Dělitelné čtyřmi má vpravo dva stíny, osmi tři.',
    ],
    echo: {
      intro: ['Oltář se dělí na sudou a lichou stranu.', 'Nežádá číslo, jen jeho druh. Který krystal o tom rozhoduje?'],
      step: {
        0: 'Liché. Podívej se, který krystal svítí u každého lichého čísla.',
        1: 'Sudé: pravý krystal mlčí. Jen jednička je lichá váha.',
        3: 'Dělitelné čtyřmi: dva pravé krystaly ve stínu. Třetí zprava svítí, a tak osmi dělitelné není.',
      },
      complete: 'Osmička: tři stíny vpravo.',
      solved: [
        'O lichosti rozhoduje jediný krystal, ten pravý.',
        'Kolik stínů je vpravo, tolikrát jde číslo půlit beze zbytku. V Síni Počtářů to uvidíš na pákách.',
      ],
      skill: 'Žádný zbytečný dotek.',
    },
    quiz: [qOdd, qTrailing],
    kodex: 'parita',
  },
  {
    id: 'I-10',
    title: 'Nejvyšší světlo',
    kind: 'altar',
    // Bez součtu nemá dotek odezvu: zbytečné doteky proto rozzáří Nápovědu (slips).
    config: { bits: 8, goal: { kind: 'value', targets: [31, 32, 63, 255] }, reveal: 'never', slips: true },
    presentation: {
      task: 'Osm krystalů, celá oktáva. Oltář žádá světlo o přesné váze.',
      showDigits: true,
      showSum: false,
      sizes: 'equal',
      ledger: true,
    },
    hints: [
      'Kolik váží pět krystalů vpravo, když svítí všechny?',
      'Samá světla vpravo dají vždy o jedna méně než váha dalšího krystalu: 1 + 2 + 4 + 8 + 16 = 31 = 32 − 1.',
    ],
    echo: {
      intro: ['Osm krystalů v řadě. Lumenité jim říkali oktáva.', 'Bez vah a bez součtu. Zákony už znáš.'],
      step: {
        0: 'Pět světel vedle sebe: 31. O jedna méně než šestá váha.',
        1: 'Třicet dva. Jedna navíc zhasla pět krystalů a rozsvítila šestý.',
        2: 'Šest světel: 63. Zase o jedna méně než další váha.',
      },
      complete: 'Celá oktáva svítí. Těžší světlo z osmi krystalů neexistuje.',
      solved: ['Samá světla dají vždy o jedna méně než další váha.', 'Oktáva krystalů unese 256 kombinací, od 0 do 255.'],
      skill: 'Ani jeden zbytečný dotek, a to na osmi krystalech.',
    },
    quiz: [
      qMaxValue,
      qBitsFor,
    ],
    kodex: 'venec',
  },
  {
    id: 'I-11',
    title: 'Tichý krok',
    kind: 'altar',
    config: { bits: 4, goal: { kind: 'all' }, reveal: 'never', strict: true },
    presentation: {
      task: 'Projdi všech šestnáct kombinací tak, aby se žádná neopakovala. Tlačítko Zpět vrátí poslední krok.',
      showDigits: true,
      showSum: false,
      sizes: 'equal',
      ledger: false,
    },
    hints: [
      'Vzpomeň si na Kolik kombinací: deska se rozdělila podle levého krystalu. Projdi nejdřív polovinu se stínem vlevo.',
      'Zrcadlo: projdi osm kombinací tří pravých krystalů, pak rozsviť levý a projdi těch osm pozpátku.',
    ],
    echo: {
      intro: [
        'Tudy Lumenité chodili po špičkách: každým krokem jediná změna.',
        'Šestnáct kombinací a ani jedna dvakrát. Krystal, který vede na známou kombinaci, se nepohne.',
      ],
      // Odmítnutý tah. Když deska zná všechny sousední kombinace, pošle altarWords.refuseLine ke Zpět.
      repeat: 'Tuhle kombinaci deska už zná. Dotkni se jiného krystalu.',
      // „Teď přijde zrcadlo.“ přidá altarWords.foundLine, jen když první polovina měla stín vlevo.
      found: { 8: 'Polovina cesty.', 15: 'Poslední krok.' },
      complete: 'Šestnáct kombinací a každá právě jednou.',
      solved: ['Tichý krok má i moderní jméno: Grayův kód.', 'Polovina cesty, zrcadlo a druhá polovina pozpátku.'],
      skill: 'Celá cesta napoprvé.',
    },
    quiz: [
      qGrayMoves,
      qGrayPair,
    ],
    kodex: 'gray',
  },
  {
    id: 'I-12',
    title: 'Velký nápis',
    kind: 'inscription',
    config: {
      bits: 8,
      tasks: [
        { dir: 'write', value: 75 },
        { dir: 'read', value: 0b10110100 },
        { dir: 'write', value: 201 },
        // Plynoucí nápis (H-I-27): na kotoučích postupně 1, 2, 5, 11, 22 a 45.
        { dir: 'stream', value: 0b101101 },
      ],
    },
    generate: genI12,
    presentation: {
      task: 'Přečti nápis a nastav jeho váhu na kotoučích.',
      writeTask: 'Rozsviť krystaly tak, aby světlo vážilo, kolik žádá nápis.',
      streamTask: 'Nápis plyne zleva po jednom krystalu a starší zhasínají. Po každém krystalu nastav na kotoučích váhu všeho, co už prošlo.',
      streamHints: [
        'Každý nový krystal přibude vpravo a všechny starší se posunou o místo doleva. Co to udělá s jejich váhou?',
        'Krystal o místo vlevo váží dvakrát víc. Zdvoj váhu, která zapadla naposledy, a přičti nový krystal: světlo 1, stín 0.',
      ],
      showDigits: true,
      showSum: false,
      sizes: 'equal',
      ledger: true,
    },
    hints: [
      'Oktáva váží zprava 1, 2, 4, 8, 16, 32, 64, 128.',
      'Čtení: sečti váhy svítících krystalů. Zápis: začni u 128 a ber každou váhu, která se ještě vejde.',
    ],
    echo: {
      intro: ['Nápis přes celou stěnu: oktáva v jediném slově.', 'Tři kotouče, osm krystalů. Váhy už znáš až po sto dvacet osm.'],
      step: { 0: 'Zapsáno. Teď čti.', 2: 'Poslední nápis plyne zleva. Kolik krystalů přijde, nevíš.' },
      wrong: 'Kotouče nezapadly. Porovnej obě kombinace.',
      complete: 'Celý nápis se rozsvítil. Každý nový krystal zdvojil váhu všeho vlevo od sebe.',
      solved: [
        'Oktáva unese čísla od nuly do dvou set padesáti pěti.',
        'A každé z nich teď umíš přečíst i zapsat.',
        'Stejně čte počítač dvojkové číslo z textu: zleva, a s každou číslicí zdvojí a přičte.',
      ],
      skill: 'Celá oktáva bez chyby a bez zbytečného doteku.',
    },
    // Čtení zleva (H-I-27): jeden krok plynoucího nápisu a celá řada čísel na kotoučích.
    quiz: [
      qStreamNext,
      qStreamTrail,
    ],
  },
  {
    id: 'I-13',
    title: 'Řeč glyfů',
    kind: 'inscription',
    config: {
      bits: 4,
      radix: 16,
      tasks: [
        { dir: 'read', value: 0b1010 },
        { dir: 'read', value: 0b0111 },
        { dir: 'write', value: 0b1100 },
        { dir: 'read', value: 0b1111 },
        { dir: 'write', value: 0b1001 },
        { dir: 'read', value: 0b1110 },
      ],
    },
    generate: genI13,
    presentation: {
      task: 'Přečti čtveřici krystalů a nastav na kotouči její glyf.',
      writeTask: 'Rozsviť krystaly podle glyfu, který žádá nápis.',
      showDigits: true,
      showSum: false,
      sizes: 'equal',
      ledger: true,
    },
    hints: [
      'Podívej se na glyf na kotouči: čtyři strany, čtyři krystaly.',
      'Glyf čti po směru hodinových ručiček od horní strany: horní váží 8, pravá 4, dolní 2, levá 1. Krystaly zleva také 8, 4, 2, 1.',
    ],
    echo: {
      intro: [
        'Podívej se na dveře komnat: čtyři strany, čtyři světla.',
        'Každá čtveřice krystalů má svůj glyf. Šestnáct kombinací, šestnáct znaků.',
      ],
      step: { 0: 'Kotouč zapadl. Glyf sedí.', 1: 'Teď opačně: z glyfu rozsviť krystaly.' },
      wrong: 'Kotouč nezapadl. Porovnej obě kombinace.',
      complete: 'Glyf a čtveřice jsou jedno a totéž, jen jinak napsané.',
      solved: [
        'Glyfy Lumenitů jsou šestnáctková soustava. Moderně se píšou 0 až 9 a A až F.',
        'Číslo komnaty na dveřích teď umíš přečíst.',
      ],
      skill: 'Každý glyf napoprvé.',
    },
    // Glyf ke čtveřici a čtveřice ke glyfu po stranách, obojí jako v komnatě (D-I-21).
    quiz: [
      qGlyphOf,
      qGlyphSides,
    ],
    kodex: 'glyf',
  },
  {
    id: 'I-14',
    title: 'Dvojznak',
    kind: 'inscription',
    config: {
      bits: 8,
      radix: 16,
      tasks: [
        { dir: 'read', value: 0x3c },
        { dir: 'write', value: 0xa5 },
        { dir: 'read', value: 0xf0 },
        { dir: 'write', value: 0x7e },
        { dir: 'read', value: 0xb6 },
      ],
    },
    generate: genI14,
    presentation: {
      task: 'Přečti oktávu jako dva glyfy a nastav je na kotoučích.',
      writeTask: 'Rozsviť oktávu podle dvou glyfů, které žádá nápis.',
      showDigits: true,
      showSum: false,
      sizes: 'equal',
      ledger: true,
    },
    hints: [
      'Rozděl oktávu na dvě čtveřice. Každá je jeden glyf.',
      'Levá čtveřice patří na levý kotouč, pravá na pravý. Každou čti zvlášť: 8, 4, 2, 1.',
    ],
    echo: {
      intro: ['Kolik glyfů unese celou oktávu? Stačí jeden dvojznak.', 'Levá čtveřice, pravá čtveřice. Dva znaky místo osmi světel.'],
      step: { 0: 'Dva glyfy, jedna oktáva.', 3: 'Poslední dvojznak.' },
      wrong: 'Kotouče nezapadly. Porovnej obě kombinace.',
      // Před kvízem: druhá otázka chce dvojznak desítkově a komnata převádí jen čtveřice (D-I-20).
      complete: 'Ještě jedno. Levý glyf váží šestnáctkrát víc než pravý: dvojznak 10 neváží deset, ale šestnáct.',
      solved: ['Dva glyfy unesou celou oktávu, od 00 do FF.', 'Tak se dodnes zapisují bajty: krátce a přehledněji než osm nul a jedniček.'],
      skill: 'Každý dvojznak napoprvé.',
    },
    quiz: [
      qByteHex,
      {
        question: 'Barva #FF8800 má tři bajty: červený, zelený a modrý. Kolik váží zelený?',
        options: ['136', '88', '255', '8'],
        correct: 0,
        hint: 'Zelený je prostřední dvojznak 88. Levý glyf váží šestnáctkrát víc než pravý.',
        why: [
          '',
          '88 je zápis glyfy. Desítkově váží levá osmička šestnáctkrát víc než pravá.',
          '255 má červený bajt FF. Zelený je prostřední dvojznak 88.',
          '8 váží jen pravý glyf. Levý glyf váží šestnáctkrát víc a obě váhy se sečtou.',
        ],
        explain: '88₁₆ = 8 · 16 + 8 = 136. Červený FF₁₆ = 255, modrý 00₁₆ = 0, a proto je barva oranžová.',
      },
    ],
    kodex: 'dvojznak',
  },
  {
    id: 'I-15',
    title: 'Velká brána Předsíně',
    kind: 'mixed',
    // Vrchol Hlubších síní nemá být menší než komnaty před ním (H-I-15): tichý krok na čtyřech
    // krystalech, oktáva a glyfy po čtyřech úlohách a navíc druh čísla (Sudé a liché, Nejvyšší světlo).
    echo: {
      intro: ['Práh téhle brány je skoro neošlapaný. Prošli tudy jen ti nejzvídavější z Lumenitů.', 'Čtyři zkoušky: tichý krok, druh čísla, oktáva a glyfy.'],
      solved: [
        'Velká brána Předsíně se otevírá. Na dveřích svítí celý glyf.',
        'Umíš chodit tichým krokem z kterékoli kombinace, poznat druh čísla podle krystalů, číst oktávu a psát ji glyfy.',
      ],
      skill: 'Celá velká brána bez jediného zbytečného kroku.',
    },
    parts: [
      {
        // Čtyři krystaly jako v I-11, ale cesta začíná u vylosované kombinace, ne ve tmě.
        id: 'I-15',
        title: 'Tichý krok',
        kind: 'altar',
        config: { bits: 4, goal: { kind: 'all' }, reveal: 'never', strict: true, initial: 0b0110 },
        generate: genI15Gray,
        presentation: {
          task: 'První zkouška: projdi všech šestnáct kombinací od té, která už svítí, tak, aby se žádná neopakovala. Tlačítko Zpět vrátí poslední krok.',
          showDigits: true,
          showSum: false,
          sizes: 'equal',
          ledger: false,
        },
        hints: [
          'Vzpomeň si na Kolik kombinací: deska se rozdělila podle levého krystalu. Projdi nejdřív všech osm kombinací, ve kterých levý krystal zůstane, jak je teď.',
          'Zrcadlo: projdi osm kombinací tří pravých krystalů, pak přepni levý krystal a projdi těch osm pozpátku.',
        ],
        echo: {
          intro: ['První zkouška: tichý krok přes šestnáct kombinací. Tentokrát cesta nezačíná ve tmě, ale u kombinace, která už svítí.'],
          repeat: 'Tuhle kombinaci deska už zná. Dotkni se jiného krystalu.',
          // „Teď přijde zrcadlo.“ přidá v polovině altarWords.foundLine, když levý krystal zůstal, jak byl.
          solved: ['Tichý krok zvládnutý. Teď druh čísla.'],
        },
      },
      {
        // Sudé a liché na celé oktávě a s velikostí podle nejvyššího světla (Nejvyšší světlo). Bez součtu:
        // druh čísla se pozná z krystalů, číslo ukáže zápisník po přijetí.
        id: 'I-15',
        title: 'Druh čísla',
        kind: 'altar',
        config: I15_KINDS,
        generate: genI15Kind,
        presentation: {
          task: 'Druhá zkouška: oltář žádá druh čísla na celé oktávě. Rozsviť kterékoli číslo, které se hodí.',
          showDigits: true,
          showSum: false,
          sizes: 'equal',
          ledger: true,
        },
        hints: [
          'Rozděl žádost oltáře na dvě části. Co říká o pravých krystalech a co o levých?',
          'Lichost nese pravý krystal a každý stín vpravo je jedno dělení dvěma beze zbytku: dělitelné osmi má vpravo tři stíny. Velikost určí nejvyšší světlo: krystaly vpravo od něj dají dohromady nejvýš o jedna méně než jeho váha.',
        ],
        echo: {
          intro: ['Druhá zkouška: druh čísla. Osm krystalů a žádný součet.'],
          solved: ['Lichost, dělitelnost i velikost poznané bez součtu. Teď oktáva.'],
        },
      },
      {
        id: 'I-15',
        title: 'Oktáva',
        kind: 'inscription',
        config: {
          bits: 8,
          tasks: [
            { dir: 'write', value: 109 },
            { dir: 'read', value: 0b11010110 },
            { dir: 'write', value: 187 },
            { dir: 'read', value: 0b01111001 },
          ],
        },
        generate: genI15Octave,
        presentation: {
          task: 'Třetí zkouška: přečti nápis a nastav jeho váhu na kotoučích.',
          writeTask: 'Třetí zkouška: rozsviť oktávu tak, aby vážila, kolik žádá brána.',
          showDigits: true,
          showSum: false,
          sizes: 'equal',
          ledger: true,
        },
        hints: [
          'Oktáva váží zprava 1, 2, 4, 8, 16, 32, 64, 128.',
          'Čtení: sečti váhy svítících krystalů. Zápis: začni u 128 a ber každou váhu, která se ještě vejde.',
        ],
        echo: {
          intro: ['Třetí zkouška: oktáva, čísla až do 255.'],
          wrong: 'Kotouče nezapadly. Porovnej obě kombinace.',
          solved: ['Oktáva přečtená. Teď glyfy.'],
        },
      },
      {
        id: 'I-15',
        title: 'Glyfy',
        kind: 'inscription',
        config: {
          bits: 8,
          radix: 16,
          tasks: [
            { dir: 'read', value: 0x9d },
            { dir: 'write', value: 0x5b },
            { dir: 'read', value: 0xe7 },
            { dir: 'write', value: 0xc6 },
          ],
        },
        generate: genI15Glyphs,
        presentation: {
          task: 'Čtvrtá zkouška: přečti oktávu jako dva glyfy.',
          writeTask: 'Čtvrtá zkouška: rozsviť oktávu podle dvou glyfů.',
          showDigits: true,
          showSum: false,
          sizes: 'equal',
          ledger: true,
        },
        hints: [
          'Rozděl oktávu na dvě čtveřice. Každá je jeden glyf.',
          'Levá čtveřice patří na levý kotouč, pravá na pravý. Každou čti zvlášť: 8, 4, 2, 1.',
        ],
        echo: {
          intro: ['Čtvrtá zkouška: oktáva dvěma glyfy.'],
          wrong: 'Kotouče nezapadly. Porovnej obě kombinace.',
          solved: [],
        },
      },
    ],
    kodex: 'predsin-hloub',
  },
];

/** Patro I: Předsíň Prvního Světla. */
export const ACT_I: ActDef = {
  numeral: 'I',
  title: 'Předsíň Prvního Světla',
  theme: 'Bit a počítání',
  glyphBase: 0,
  levels,
};
