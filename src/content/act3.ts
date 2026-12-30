/**
 * Obsah patra III, Zahrada Bran (logika): runy, desky zákona, obvody z run, masky a šifra. Komnaty
 * s úlohami, zadáním, nápovědami, replikami Echa a kvízy. Archetypy Brána, Deska zákona a Maska
 * (core/puzzles/), obvody a losování z generators3.ts, jména run z runes.ts.
 * Texty hlídají src/tests/floor3*.test.ts a texts.test.ts, řešitelnost content/levels.test.ts.
 */
import { runeTable } from '../core/logic';
import {
  EXPLORE_HINTS,
  branch,
  branchTask,
  chain,
  exploreBranch,
  genIII12,
  genIII13,
  genIII14,
  genIII15Identify,
  genIII15Mask,
  genIII15Nand,
  genIII5,
  genIII6,
  genIII7Fill,
  genIII7Gate,
  genIII7Identify,
  lessIsMore,
  majority,
  nandOnly,
  secretSpeech,
  single,
} from './generators3';
import { qAdd, qRead, qShiftLeft, qTableLit, qTableRows } from './quizzes';
import type { ActDef, LevelDef } from './types';

/** Komnaty patra podle čísla: 0–7 základní cesta, 8–15 Hlubší síně. */
const levels: LevelDef[] = [
  // Nultá komnata patra: světlovod bez runy, lampa ukazuje, co k ní doteče.
  {
    id: 'III-0',
    title: 'Cesta světla',
    kind: 'gate',
    config: { tasks: [{ mode: 'explore', circuit: { inputs: ['A'], nodes: [], output: 'A' } }] },
    presentation: {
      task: 'Rozsviť krystal vstupu a sleduj lampu. Vyzkoušej světlo i stín.',
      showDigits: true,
      showSum: false,
      sizes: 'equal',
      ledger: false,
    },
    hints: [
      'Dotkni se krystalu vstupu A a sleduj lampu na konci světlovodu.',
      'Kombinace jsou dvě: vstup svítí, nebo mlčí. Zkus obě.',
      'Zvýrazněný vstup vede k nové kombinaci.',
    ],
    echo: {
      intro: [
        'Zahrada Bran. Lumenité tu světlu stavěli cesty.',
        'První runě Zahrady říkali {{Obraceč|obracec}}.',
        'Světlovod vede od krystalu k lampě. Co lampa udělá?',
      ],
      solved: ['Lampa ukazuje, co k ní doteče: světlo, nebo stín.', 'Do cest se tu vkládají runy. Každá se světlem něco udělá.'],
      skill: 'Jediný dotek.',
    },
  },
  {
    id: 'III-1',
    title: 'Obraceč',
    kind: 'gate',
    config: {
      tasks: [
        {
          mode: 'slots',
          circuit: { inputs: ['A'], nodes: [{ id: 's', choices: ['id', 'not'], from: ['A'], col: 1, row: 0 }], output: 's' },
          target: [1, 0],
        },
        {
          mode: 'slots',
          circuit: {
            inputs: ['A'],
            nodes: [
              { id: 's1', rune: 'not', from: ['A'], col: 1, row: 0 },
              { id: 's2', choices: ['id', 'not'], from: ['s1'], col: 2, row: 0 },
            ],
            output: 's2',
          },
          target: [0, 1],
        },
        {
          mode: 'slots',
          circuit: {
            inputs: ['A'],
            nodes: [
              { id: 's1', choices: ['id', 'not'], from: ['A'], col: 1, row: 0 },
              { id: 's2', rune: 'not', from: ['s1'], col: 2, row: 0 },
              { id: 's3', choices: ['id', 'not'], from: ['s2'], col: 3, row: 0 },
            ],
            output: 's3',
          },
          target: [1, 0],
        },
      ],
    },
    presentation: {
      task: 'Vlož runy do prázdných kamenů tak, aby lampa svítila přesně podle panelu Brána žádá. Pak spusť Zkoušku.',
      showDigits: true,
      showSum: false,
      sizes: 'equal',
      ledger: false,
    },
    hints: [
      'Dotkni se prázdného kamene: runy se v něm střídají. Pak přepni vstup a sleduj lampu.',
      'Průchod pustí světlo, jak přišlo. Obraceč ho obrátí: ze světla udělá stín a ze stínu světlo.',
    ],
    echo: {
      intro: [
        'První runa Zahrady je Obraceč. Co asi obrací?',
        'Panel Brána žádá ukazuje, kdy má lampa svítit. Zkus, co runa se světlem udělá.',
      ],
      step: { 0: 'Obraceč: kde bylo světlo, je stín. A naopak.', 1: 'Dva Obraceče za sebou se navzájem zruší.' },
      wrong: 'Brána se nepohnula. Přepni vstup a porovnej lampu s bránou.',
      complete: 'Tři obvody, jedna runa.',
      solved: ['Obraceč mění světlo ve stín a stín ve světlo.', 'Lumenité ho tesali jako háček: ¬.'],
      skill: 'Každý obvod napoprvé.',
    },
    quiz: [
      {
        question: 'Vstup A projde dvěma Obraceči za sebou. Co ukáže lampa?',
        options: ['totéž co vstup A', 'vždy stín', 'vždy světlo', 'opak vstupu A'],
        correct: 0,
        why: [
          '',
          'Obraceč nic nezhasíná natrvalo, jen obrací. Když vstup A svítí, první Obraceč dá stín a druhý z něj udělá zase světlo.',
          'Když vstup A mlčí, první Obraceč dá světlo a druhý z něj udělá zase stín.',
          'Opak dá jeden Obraceč. Druhý obrácení obrátí zpátky.',
        ],
        hint: 'Každý Obraceč obrátí světlo ve stín a stín ve světlo. Co udělají dva za sebou?',
        explain: 'Dvojí obrácení vrátí původní stav: ¬¬A = A. Česky: „není pravda, že neprší“ znamená „prší“.',
      },
    ],
    kodex: 'obracec',
  },
  {
    id: 'III-2',
    title: 'Pouto',
    kind: 'mixed',
    echo: {
      intro: ['Dvě cesty světla se tu spojují v jednu. Runa mezi nimi je Pouto.'],
      solved: ['Pouto pustí světlo, jen když svítí oba vstupy.', 'Lumenité ho tesali jako stříšku: ∧.'],
      skill: 'Bez jediného zbytečného kroku.',
    },
    parts: [
      {
        id: 'III-2',
        title: 'Zkoumání',
        kind: 'gate',
        config: { tasks: [{ mode: 'explore', circuit: single('and') }] },
        presentation: { task: 'Přepínej vstupy A a B a vyzkoušej všechny čtyři kombinace. Kdy lampa svítí?', showDigits: true, showSum: false, sizes: 'equal', ledger: false, knownBoard: true },
        hints: EXPLORE_HINTS,
        echo: {
          intro: ['Přepínej A a B a sleduj, kdy světlo dorazí k lampě.'],
          found: { 3: 'Ještě jedna kombinace chybí.' },
          solved: ['Lampa svítila jen jednou. Teď to zapiš na desku zákona.'],
        },
      },
      {
        id: 'III-2',
        title: 'Deska zákona',
        kind: 'table',
        config: { tasks: [{ mode: 'fill', circuit: single('and') }] },
        presentation: { task: 'Rozsviť na desce zákona řádky, ve kterých lampa svítí, a potvrď.', showDigits: true, showSum: false, sizes: 'equal', ledger: false },
        hints: [
          'Každý řádek desky je jedna kombinace vstupů. Ve kterém svítila lampa?',
          'Pouto pustilo světlo jen jednou: když svítily oba vstupy, tedy v řádku 1 1.',
        ],
        echo: {
          intro: ['Deska zákona: pro každou kombinaci vstupů jeden řádek.'],
          wrong: 'Deska nesedí. Vzpomeň si, kdy lampa svítila.',
          complete: 'Deska zákona Pouta je hotová.',
          solved: [],
        },
        quiz: [
          {
            question: 'Kdy svítí lampa za Poutem?',
            options: ['jen když svítí oba vstupy', 'když svítí aspoň jeden vstup', 'když svítí právě jeden vstup', 'když oba vstupy mlčí'],
            correct: 0,
            why: [
              '',
              'Jedno světlo Poutu nestačí. V řádcích 0 1 a 1 0 lampa mlčela.',
              'S jediným světlem Pouto mlčí. Potřebuje světlo z obou stran.',
              'Když oba vstupy mlčí, nemá Pouto co pustit. V řádku 0 0 lampa mlčela.',
            ],
            hint: 'Vzpomeň si, ve kterém řádku desky lampa svítila.',
            explain: 'Pouto (AND) pustí světlo, jen když svítí A i B. V matematice je to konjunkce A ∧ B: „prší a fouká“ platí, jen když platí obojí.',
          },
          qTableRows,
        ],
      },
    ],
    kodex: 'pouto',
  },
  {
    id: 'III-3',
    title: 'Rozcestí',
    kind: 'mixed',
    echo: {
      intro: ['Kudy světlo půjde? Na Rozcestí se cesty rozbíhají i sbíhají.'],
      solved: ['Rozcestí pustí světlo, když svítí aspoň jeden vstup.', 'Lumenité ho tesali jako písmeno V: ∨.'],
      skill: 'Bez jediného zbytečného kroku.',
    },
    parts: [
      {
        id: 'III-3',
        title: 'Zkoumání',
        kind: 'gate',
        config: { tasks: [{ mode: 'explore', circuit: single('or') }] },
        presentation: { task: 'Přepínej vstupy A a B a vyzkoušej všechny čtyři kombinace. Kdy lampa svítí?', showDigits: true, showSum: false, sizes: 'equal', ledger: false, knownBoard: true },
        hints: EXPLORE_HINTS,
        echo: {
          intro: ['Zkus všechny kombinace. Kdy zůstane lampa tmavá?'],
          found: { 3: 'Ještě jedna kombinace chybí.' },
          solved: ['Lampa mlčela jen jednou. Zapiš to na desku.'],
        },
      },
      {
        id: 'III-3',
        title: 'Deska zákona',
        kind: 'table',
        config: { tasks: [{ mode: 'fill', circuit: single('or') }] },
        presentation: { task: 'Rozsviť na desce zákona řádky, ve kterých lampa svítí, a potvrď.', showDigits: true, showSum: false, sizes: 'equal', ledger: false },
        hints: [
          'Ve kterých řádcích lampa svítila?',
          'Rozcestí mlčelo jen tehdy, když mlčely oba vstupy, tedy v řádku 0 0.',
        ],
        echo: {
          intro: ['A teď deska zákona Rozcestí.'],
          wrong: 'Deska nesedí. Kdy lampa mlčela?',
          complete: 'Deska zákona Rozcestí je hotová.',
          solved: [],
        },
        quiz: [
          {
            question: 'Kdy zůstane lampa za Rozcestím tmavá?',
            options: ['jen když oba vstupy mlčí', 'když mlčí aspoň jeden vstup', 'když svítí oba vstupy', 'nikdy'],
            correct: 0,
            why: [
              '',
              'Tak mlčí Pouto. Rozcestí stačí jediné světlo, a tak s jedním mlčícím vstupem svítí.',
              'Se dvěma světly Rozcestí svítí. „Nebo“ tu platí i pro obojí.',
              'V řádku 0 0 nepřichází žádné světlo, a tak lampa mlčí.',
            ],
            hint: 'Ve kterém řádku desky lampa mlčela?',
            explain: 'Rozcestí (OR) pustí světlo, když svítí aspoň jeden vstup. V matematice disjunkce A ∨ B: „půjdu do kina, nebo do divadla“ platí i tehdy, když půjdeš na obojí.',
          },
          {
            question: 'Ve kterých řádcích desky se liší Pouto a Rozcestí?',
            options: ['0 1 a 1 0', 'jen 1 1', 'jen 0 0', 've všech'],
            correct: 0,
            why: [
              '',
              'V řádku 1 1 svítí obě runy, tam se neliší.',
              'V řádku 0 0 obě runy mlčí, tam se neliší.',
              'V řádcích 0 0 a 1 1 dávají obě runy totéž.',
            ],
            hint: 'Polož obě desky vedle sebe.',
            explain: 'V řádcích 0 0 a 1 1 dávají obě runy totéž. Liší se, když svítí právě jeden vstup: Pouto mlčí, Rozcestí svítí.',
          },
        ],
      },
    ],
    kodex: 'rozcesti',
  },
  {
    id: 'III-4',
    title: 'Jen jeden',
    kind: 'mixed',
    echo: {
      intro: ['Tahle runa je vybíravá.', 'Vzpomínáš na Síň Počtářů? Jedna a jedna tam dala dole stín.'],
      solved: [
        'Výluka pustí světlo, když svítí právě jeden vstup.',
        'Dvě světla se v ní vyruší jako při sčítání jedna a jedna: dole zůstane stín.',
        'Výluku Lumenité tesali jako V s čárou: ⊻.',
      ],
      skill: 'Bez jediného zbytečného kroku.',
    },
    parts: [
      {
        id: 'III-4',
        title: 'Zkoumání',
        kind: 'gate',
        config: { tasks: [{ mode: 'explore', circuit: single('xor') }] },
        presentation: { task: 'Přepínej vstupy A a B a vyzkoušej všechny čtyři kombinace. Kdy lampa svítí?', showDigits: true, showSum: false, sizes: 'equal', ledger: false, knownBoard: true },
        hints: EXPLORE_HINTS,
        echo: {
          intro: ['Zkus všechny kombinace. Co udělá runa se dvěma světly?'],
          found: { 3: 'Ještě jedna kombinace chybí.' },
          solved: ['Dvě světla runa nepustila. Zapiš to na desku.'],
        },
      },
      {
        id: 'III-4',
        title: 'Deska zákona',
        kind: 'table',
        config: { tasks: [{ mode: 'fill', circuit: single('xor') }] },
        presentation: { task: 'Rozsviť na desce zákona řádky, ve kterých lampa svítí, a potvrď.', showDigits: true, showSum: false, sizes: 'equal', ledger: false },
        hints: [
          'Ve kterých řádcích lampa svítila?',
          'Výluka svítí, když svítí právě jeden vstup: v řádcích 0 1 a 1 0.',
        ],
        echo: {
          intro: ['Deska zákona Výluky.'],
          wrong: 'Deska nesedí. Co udělala runa, když dostala dvě světla?',
          complete: 'Deska zákona Výluky je hotová.',
          solved: [],
        },
        quiz: [
          {
            question: 'Výluka dostane dvě světla. Co lampa?',
            options: ['mlčí', 'svítí', 'pustí k lampě jen světlo z A', 'podle toho, které světlo přišlo dřív'],
            correct: 0,
            why: [
              '',
              'Se dvěma světly by svítilo Pouto i Rozcestí. Výluka chce právě jedno světlo, dvě se v ní vyruší.',
              'Výluka nevybírá vstup. Dvě světla se v ní vyruší a k lampě nedorazí nic.',
              'Runa si nepamatuje, co bylo dřív. Lampa záleží jen na tom, co svítí teď, a dvě světla dají stín.',
            ],
            hint: 'Výluka chce právě jedno světlo.',
            explain: 'Výluka (XOR) svítí, jen když svítí právě jeden vstup. Dvě světla se v ní vyruší.',
          },
          {
            // Symbolický zápis na základní cestě (K-III-09): přečíst A ⊻ B jako větu.
            question: 'Výluka má na kameni znak ⊻. Jak přečteš A ⊻ B, když A znamená „prší“ a B „fouká“?',
            options: ['buď prší, nebo fouká, ne obojí', 'prší, nebo fouká, klidně obojí', 'prší a zároveň fouká', 'ani neprší, ani nefouká'],
            correct: 0,
            why: [
              '',
              'To je Rozcestí, A ∨ B. Výluka obojí naráz nepustí: když prší i fouká, mlčí.',
              'To je Pouto, A ∧ B. Právě když prší i fouká, Výluka mlčí.',
              'Když neplatí ani jedno, Výluka mlčí. V řádku 0 0 lampa nesvítila.',
            ],
            hint: 'Výluka svítí, když svítí právě jeden vstup. Co to znamená pro déšť a vítr?',
            explain: 'A ⊻ B platí, když platí právě jedno z A a B. Česky „buď, anebo“, v matematice vylučovací disjunkce. Na rozdíl od A ∨ B neplatí, když prší i fouká.',
          },
          {
            question: 'Vzpomeň na Síň Počtářů: 1 + 1 = 10₂. Kterou číslici součtu dává Výluka?',
            options: ['číslici nižšího řádu', 'přenos do vyššího řádu', 'celý součet 10₂', 'žádnou, Výluka nesčítá'],
            correct: 0,
            why: [
              '',
              'Přenos je 1 jen u 1 + 1, a tam Výluka mlčí. Přenos dává Pouto.',
              'Výluka má jediný výstup, tedy jednu číslici. Součet 10₂ má dvě: přenos a nižší řád.',
              'Porovnej: 0 + 0 = 00₂, 0 + 1 = 01₂, 1 + 0 = 01₂, 1 + 1 = 10₂. Nižší řád je 0, 1, 1, 0, přesně deska Výluky.',
            ],
            hint: 'Porovnej desku Výluky s nižším řádem součtů 0 + 0, 0 + 1, 1 + 0 a 1 + 1.',
            explain: 'Výluka dává číslici nižšího řádu: 0, 1, 1, 0. Přenos do vyššího řádu dává Pouto, svítí jen u 1 + 1. Spolu tvoří poloviční sčítačku, potkáš ji v Hlubině Strojů.',
          },
        ],
      },
    ],
    kodex: 'vyluka',
  },
  {
    id: 'III-5',
    title: 'Které pravidlo?',
    kind: 'table',
    config: {
      tasks: [
        // Poznávané runy se losují nezávisle (poslední se neuhodne vylučováním), vyplňují se dvě různé.
        { mode: 'identify', circuit: single('or'), choices: ['and', 'or', 'xor'], answer: 'or' },
        { mode: 'fill', circuit: single('and') },
        { mode: 'identify', circuit: single('xor'), choices: ['and', 'or', 'xor'], answer: 'xor' },
        { mode: 'fill', circuit: single('or') },
        { mode: 'identify', circuit: single('xor'), choices: ['and', 'or', 'xor'], answer: 'xor' },
      ],
    },
    generate: genIII5,
    presentation: {
      // Lampa pod závojem: desku jde napsat jen podle zákona runy, ne opsat z lampy (D-III-06).
      task: 'Poznej podle desky runu pod závojem. Kde runu vidíš, vyplň desku podle runy. Lampa je tam pod závojem.',
      showDigits: true,
      showSum: false,
      sizes: 'equal',
      ledger: false,
      veilLamp: true,
    },
    hints: [
      'Projdi desku řádek po řádku. Kdy runa pustí světlo k lampě?',
      'Pouto svítí jen v řádku 1 1, Rozcestí ve všech kromě 0 0, Výluka v řádcích 0 1 a 1 0.',
    ],
    echo: {
      intro: ['Lumenité si runy zakrývali závojem.', 'Deska zákona ale prozradí, co se pod ním skrývá.'],
      step: { 0: 'Ano. Deska runu prozradila.' },
      wrong: 'Deska nesedí. Jak tahle runa pouští světlo?',
      complete: 'Pět desek, tři runy.',
      solved: ['Každá runa má svou desku zákona.', 'Kdo zná desku, pozná runu i bez pohledu pod závoj.'],
      skill: 'Každá deska napoprvé.',
    },
    quiz: [qTableLit],
    kodex: 'deska',
  },
  {
    id: 'III-6',
    title: 'Řetězy',
    kind: 'gate',
    config: {
      tasks: [
        { mode: 'slots', circuit: chain(), target: runeTable('nand') },
        { mode: 'slots', circuit: chain(), target: runeTable('nor') },
        { mode: 'slots', circuit: chain(), target: [1, 0, 0, 1] },
        // Než hráč větvení osadí, jednou hotové větvení prozkoumá: první obvod se dvěma cestami.
        exploreBranch,
        branchTask({ a: 'id', b: 'not', join: 'or' }),
      ],
    },
    generate: genIII6,
    presentation: {
      task: 'Runy se tu řadí za sebe. Osaď kameny tak, aby lampa svítila podle panelu Brána žádá.',
      showDigits: true,
      showSum: false,
      sizes: 'equal',
      ledger: false,
    },
    hints: [
      'Začni od brány: ve kterých řádcích má lampa mlčet? Která známá runa mlčí přesně ve zbylých řádcích?',
      'Najdi runu, která dá desku přesně obráceně, a za ni postav Obraceč.',
    ],
    echo: {
      intro: ['Světlo tu projde jednou runou a hned další, článek po článku.', 'Ze známých run tu vznikají nové.'],
      step: {
        0: 'Runa a za ní Obraceč: deska runy se obrátí.',
        1: 'Pouto s Obracečem je Zlomené pouto, Rozcestí s Obracečem Zavřené rozcestí.',
        2: 'Výluka a za ní Obraceč: lampa svítí, když jsou vstupy stejné. Lumenité tomu říkali Rovnost. Teď větvení.',
        3: 'Lampa svítila jen v řádku 0 1: obrácené A a k tomu B. Teď větvení postavíš ty.',
      },
      wrong: 'Brána se nepohnula. Ve kterých řádcích lampa nesedí? Přepni na ně vstupy.',
      complete: 'Řetězy drží.',
      solved: ['Runy postavené za sebou dají nové runy.', 'Zlomené pouto, Zavřené rozcestí a Rovnost jsou v moderním jazyce NAND, NOR a XNOR.'],
      skill: 'Každý řetěz napoprvé.',
    },
    quiz: [
      {
        question: 'Kdy lampa za Zlomeným poutem (NAND) mlčí?',
        options: ['jen když svítí oba vstupy', 'když mlčí aspoň jeden vstup', 'jen když oba vstupy mlčí', 'když svítí právě jeden vstup'],
        correct: 0,
        why: [
          '',
          'Tam mlčí Pouto. Obraceč za ním to obrátí, a tak Zlomené pouto v těch řádcích svítí.',
          'Jen v řádku 0 0 mlčí Rozcestí. Zlomené pouto tam svítí: Pouto v řádku 0 0 mlčí a Obraceč to obrátí.',
          'S jedním světlem Pouto mlčí a Obraceč to obrátí: Zlomené pouto svítí. Mlčí jen se dvěma světly.',
        ],
        hint: 'Zlomené pouto je Pouto a za ním Obraceč. Kdy svítí Pouto?',
        explain: 'Pouto svítí jen v řádku 1 1 a Obraceč to obrátí: Zlomené pouto mlčí jen tam, ve všech ostatních řádcích svítí. NAND = ¬(A ∧ B).',
      },
      {
        question: 'Jakou runu dostaneš, když za Výluku postavíš Obraceč?',
        options: ['Rovnost (XNOR)', 'Zavřené rozcestí (NOR)', 'Zlomené pouto (NAND)', 'Výluku (XOR)'],
        correct: 0,
        why: [
          '',
          'Zavřené rozcestí je obrácené Rozcestí, svítí jen v řádku 0 0. Obrácená Výluka svítí i v řádku 1 1.',
          'Zlomené pouto je obrácené Pouto, mlčí jen v řádku 1 1. Obrácená Výluka mlčí v řádcích 0 1 a 1 0.',
          'Obraceč desku nenechá být. Kde Výluka svítila, v řádcích 0 1 a 1 0, lampa za Obracečem mlčí.',
        ],
        hint: 'Obraceč obrátí každý řádek desky Výluky. Kdy pak lampa svítí?',
        explain: 'Výluka svítí, když se vstupy liší. Obraceč to obrátí: lampa svítí, když jsou vstupy stejné. To je Rovnost, moderně XNOR = ¬(A ⊻ B).',
      },
      {
        // Symbolický zápis na základní cestě (K-III-09): řetěz obrací výsledek runy, ne vstup.
        question: 'Rozcestí a za ním Obraceč. Který zápis to je?',
        options: ['¬(A ∨ B)', '¬A ∨ B', '¬A ∨ ¬B', '¬(A ∧ B)'],
        correct: 0,
        why: [
          '',
          'Tady se obrací jen vstup A, ještě před Rozcestím. To je větvení. V řetězu stojí Obraceč až za Rozcestím a obrací celý jeho výsledek.',
          'Tady se obrací každý vstup zvlášť, ještě před Rozcestím. Obraceč za runou obrací až její výsledek.',
          '∧ je Pouto, ¬(A ∧ B) je tedy Zlomené pouto. V tomhle řetězu je Rozcestí: ∨.',
        ],
        hint: 'Obraceč stojí až za Rozcestím. Co obrací: jeden vstup, nebo výsledek celé runy?',
        explain: 'Obraceč obrátí výsledek celého Rozcestí, proto ¬ stojí před závorkou: ¬(A ∨ B). To je Zavřené rozcestí, moderně NOR, „ani A, ani B“.',
      },
    ],
    kodex: 'retezy',
  },
  {
    id: 'III-7',
    title: 'Brána Zahrady',
    kind: 'mixed',
    echo: {
      intro: ['Bránu obrostly runy. Projde jen ten, kdo je zná a umí je skládat.', 'Tři zkoušky: deska, kameny a závoj.'],
      solved: [
        'Brána Zahrady se otevírá. Runy už mluví tvou řečí.',
        'Na dveřích se rozsvítila čtvrtá strana glyfu. Hlubší síně Zahrady se probouzejí.',
      ],
      skill: 'Celá brána bez jediného zbytečného kroku.',
    },
    parts: [
      {
        id: 'III-7',
        title: 'Deska',
        kind: 'table',
        config: {
          tasks: [
            { mode: 'fill', circuit: chain('or', 'not') },
            { mode: 'fill', circuit: branch({ a: 'not', b: 'id', join: 'and' }) },
          ],
        },
        generate: genIII7Fill,
        presentation: {
          task: 'První zkouška: vyplň desku zákona podle obvodu. Lampa je pod závojem, výsledek slož z run.',
          showDigits: true,
          showSum: false,
          sizes: 'equal',
          ledger: false,
          veilLamp: true,
        },
        hints: [
          'Pro každý řádek pusť v duchu světlo obvodem zleva doprava.',
          'Nejdřív urči, co vyjde z první runy, a teprve pak, co s tím udělá další.',
        ],
        echo: {
          intro: ['První zkouška: deska zákona obvodu. Lampu jsem zahalil, dokud desku nepotvrdíš. Co k lampě doteče, slož z run.'],
          wrong: 'Deska nesedí. Projdi ten řádek runou po runě.',
          solved: ['Deska sedí. Teď kameny.'],
        },
      },
      {
        id: 'III-7',
        title: 'Kameny',
        kind: 'gate',
        config: {
          tasks: [
            { mode: 'slots', circuit: chain(), target: [0, 1, 1, 0] },
            branchTask({ a: 'not', b: 'id', join: 'or' }),
            { mode: 'slots', circuit: chain(), target: runeTable('nand') },
          ],
        },
        generate: genIII7Gate,
        presentation: { task: 'Druhá zkouška: osaď kameny tak, aby lampa svítila podle panelu Brána žádá.', showDigits: true, showSum: false, sizes: 'equal', ledger: false },
        hints: [
          'Začni od lampy: kdy má svítit?',
          'Najdi runu s touhle deskou, nebo s deskou obrácenou, a za ni dej Obraceč.',
        ],
        echo: {
          intro: ['Druhá zkouška: prázdné kameny.'],
          wrong: 'Brána se nepohnula. Porovnej lampu s bránou řádek po řádku.',
          solved: ['Kameny drží. Zbývá závoj.'],
        },
      },
      {
        id: 'III-7',
        title: 'Závoj',
        kind: 'table',
        config: {
          tasks: [
            { mode: 'identify', circuit: single('nor'), choices: ['and', 'or', 'xor', 'nand', 'nor'], answer: 'nor' },
            { mode: 'identify', circuit: single('xor'), choices: ['and', 'or', 'xor', 'nand', 'nor'], answer: 'xor' },
          ],
        },
        generate: genIII7Identify,
        presentation: { task: 'Třetí zkouška: poznej runu pod závojem.', showDigits: true, showSum: false, sizes: 'equal', ledger: false },
        hints: [
          'Kdy lampa svítí? Najdi runu se stejnou deskou.',
          'Zlomené pouto a Zavřené rozcestí jsou obrácené Pouto a Rozcestí.',
        ],
        echo: {
          intro: ['Třetí zkouška: závoj.'],
          solved: [],
        },
      },
    ],
    kodex: 'zahrada',
  },
  {
    id: 'III-8',
    title: 'Zrcadla',
    kind: 'mixed',
    echo: {
      intro: ['Hlubší síně Zahrady. Tady se runy zrcadlí.', 'Dva různé obvody, a přece možná totéž.'],
      solved: [
        'Obrácené Pouto je totéž co Rozcestí obrácených vstupů. A naopak.',
        'Moderní lidé tomu říkají De Morganovy zákony.',
      ],
      skill: 'Zrcadla bez jediného zbytečného kroku.',
    },
    parts: [
      {
        id: 'III-8',
        title: 'První obvod',
        kind: 'table',
        config: { tasks: [{ mode: 'fill', circuit: chain('and', 'not') }] },
        presentation: {
          task: 'Vyplň desku zákona pro Pouto s Obracečem. Lampa je pod závojem, výsledek slož z run.',
          showDigits: true,
          showSum: false,
          sizes: 'equal',
          ledger: false,
          veilLamp: true,
        },
        hints: [
          'Pro každý řádek: co vyjde z Pouta a co z toho udělá Obraceč?',
          'Pouto svítí jen v řádku 1 1. Obraceč to obrátí.',
        ],
        echo: { intro: ['První obvod: Zlomené pouto.'], wrong: 'Deska nesedí. Pusť světlo nejdřív Poutem, pak Obracečem.', solved: ['Tuhle desku si zapamatuj.'] },
      },
      {
        id: 'III-8',
        title: 'Druhý obvod',
        kind: 'table',
        config: { tasks: [{ mode: 'fill', circuit: branch({ a: 'not', b: 'not', join: 'or' }) }] },
        presentation: {
          task: 'A teď deska obvodu, kde se obrací každý vstup zvlášť. Lampa je zase pod závojem.',
          showDigits: true,
          showSum: false,
          sizes: 'equal',
          ledger: false,
          veilLamp: true,
        },
        hints: [
          'Nejdřív obrať A i B, pak je pusť Rozcestím.',
          'Rozcestí svítí, když svítí aspoň jeden z obrácených vstupů, tedy když aspoň jeden původní mlčí.',
        ],
        echo: { intro: ['Druhý obvod vypadá úplně jinak.'], wrong: 'Deska nesedí. Obrať každý vstup a pak Rozcestí.', solved: ['Stejná deska jako u prvního obvodu. Zrcadlo!'] },
      },
      {
        id: 'III-8',
        title: 'Druhé zrcadlo',
        kind: 'gate',
        config: { tasks: [{ mode: 'slots', circuit: branch(), target: runeTable('nor') }] },
        presentation: { task: 'Zavřené rozcestí bez Rozcestí: osaď kameny tak, aby lampa svítila jen v řádku 0 0.', showDigits: true, showSum: false, sizes: 'equal', ledger: false },
        hints: [
          'Zrcadlo platí i obráceně. Co když obrátíš oba vstupy?',
          'Lampa má svítit, jen když oba vstupy mlčí, tedy když oba obrácené vstupy svítí. Která runa chce oba?',
        ],
        echo: { intro: ['Druhé zrcadlo postavíš ty.'], wrong: 'Brána se nepohnula. Kdy mají svítit oba obrácené vstupy?', complete: 'I druhé zrcadlo drží. Lampa nepozná, který obvod ji rozsvítil.', solved: [] },
        quiz: [
          {
            question: 'Jak jinak zapíšeš ¬(A ∨ B)?',
            options: ['¬A ∧ ¬B', '¬A ∨ ¬B', 'A ∧ B', '¬A ∨ B'],
            correct: 0,
            why: [
              '',
              'Negace prohodí i runu: z Rozcestí se stane Pouto. ¬A ∨ ¬B je zrcadlo Zlomeného pouta, ¬(A ∧ B).',
              'Bez obrácených vstupů svítí jen v řádku 1 1. ¬(A ∨ B) svítí jen v řádku 0 0.',
              'Tady se obrací jen A. Negace celé závorky obrátí oba vstupy a prohodí runu.',
            ],
            hint: 'Lampa svítí, jen když oba vstupy mlčí.',
            explain: '¬(A ∨ B) = ¬A ∧ ¬B a ¬(A ∧ B) = ¬A ∨ ¬B. Negace prohodí Pouto s Rozcestím.',
          },
          {
            question: '„Není pravda, že prší nebo fouká.“ Co to znamená?',
            options: ['neprší a nefouká', 'neprší, nebo nefouká', 'prší a fouká', 'prší, ale nefouká'],
            correct: 0,
            why: [
              '',
              'Tak se rozloží „Není pravda, že prší a fouká“. Popřením se „nebo“ změní na „a“.',
              'Když prší a fouká, věta „prší nebo fouká“ platí, a tak její popření neplatí.',
              'Když prší, věta „prší nebo fouká“ platí, a tak její popření neplatí.',
            ],
            hint: 'Kdyby pršelo, nebo foukalo, věta by neplatila.',
            explain: 'Podle De Morgana: ¬(prší ∨ fouká) = neprší ∧ nefouká.',
          },
        ],
      },
    ],
    kodex: 'zrcadla',
  },
  {
    id: 'III-9',
    title: 'Rovnost a Důsledek',
    kind: 'mixed',
    echo: {
      intro: ['Dvě runy, které znáš z matematiky, jen v kamenném šatu.'],
      solved: ['Rovnost svítí, když se vstupy shodují. Důsledek mlčí, jen když A platí a B ne.', 'Lumenité je tesali jako ⇔ a ⇒.'],
      skill: 'Bez jediného zbytečného kroku.',
    },
    parts: [
      {
        id: 'III-9',
        title: 'Rovnost',
        kind: 'gate',
        config: { tasks: [{ mode: 'explore', circuit: single('xnor') }] },
        presentation: { task: 'Vyzkoušej všechny čtyři kombinace. Kdy Rovnost pustí světlo?', showDigits: true, showSum: false, sizes: 'equal', ledger: false },
        hints: EXPLORE_HINTS,
        echo: { intro: ['Kdy asi svítí Rovnost?'], found: { 3: 'Ještě jedna kombinace chybí.' }, solved: ['Rovnost svítí, když jsou oba vstupy stejné. Teď Důsledek.'] },
      },
      {
        id: 'III-9',
        title: 'Důsledek',
        kind: 'gate',
        config: { tasks: [{ mode: 'explore', circuit: single('imp') }] },
        presentation: { task: 'Vyzkoušej všechny čtyři kombinace. Kdy Důsledek zůstane tmavý?', showDigits: true, showSum: false, sizes: 'equal', ledger: false },
        hints: EXPLORE_HINTS,
        echo: { intro: ['Důsledek: když A, pak B.'], found: { 3: 'Ještě jedna kombinace chybí.' }, solved: ['Důsledek mlčel jen jednou. Teď desky.'] },
      },
      {
        id: 'III-9',
        title: 'Desky',
        kind: 'table',
        config: {
          tasks: [
            // Desky se píšou zpaměti (lampa pod závojem) a runa se pozná až po desce té druhé (D-III-06).
            { mode: 'fill', circuit: single('xnor') },
            { mode: 'fill', circuit: single('imp') },
            { mode: 'identify', circuit: single('xnor'), choices: ['xnor', 'imp', 'xor', 'and'], answer: 'xnor' },
            { mode: 'identify', circuit: single('imp'), choices: ['xnor', 'imp', 'or', 'nand'], answer: 'imp' },
          ],
        },
        presentation: {
          task: 'Vyplň zpaměti desky obou run, lampa je pod závojem. Pak runy poznej podle desky.',
          showDigits: true,
          showSum: false,
          sizes: 'equal',
          ledger: false,
          veilLamp: true,
        },
        hints: [
          'Kdy by neplatil slib „Když prší, je mokro“? A kdy svítila Rovnost?',
          'Rovnost svítí, když se vstupy shodují. Důsledek mlčí jen v řádku 1 0: prší a mokro není.',
        ],
        echo: { intro: ['Desky zákona Rovnosti a Důsledku. Lampa je pod závojem: piš, co víš ze zkoumání.'], wrong: 'Deska nesedí. Kdy runa svítí?', complete: 'Obě desky sedí, i se zahalenou lampou.', solved: [] },
        quiz: [
          {
            question: 'Kdy neplatí důsledek „Když prší, je mokro“?',
            options: ['prší a není mokro', 'neprší a je mokro', 'neprší a není mokro', 'prší a je mokro'],
            correct: 0,
            why: [
              '',
              'Když neprší, slib nic neříká. Mokro může být i z jiného důvodu, třeba po kropení. Porušit slib jde, jen když prší a mokro není.',
              'Když neprší, slib nic neříká, a tak platí. Porušit ho jde, jen když prší a mokro není.',
              'Přesně tohle slib slibuje: prší a je mokro. Důsledek tu svítí.',
            ],
            hint: 'Důsledek mlčí jen v jediném řádku desky.',
            explain: 'A ⇒ B neplatí jen tehdy, když A platí a B ne. Když neprší, slib nikdo neporušil, ať je mokro, nebo ne.',
          },
          {
            question: 'Rovnost dává přesně obrácenou desku než…',
            options: ['Výluka', 'Pouto', 'Rozcestí', 'Obraceč'],
            correct: 0,
            why: [
              '',
              'Obrácené Pouto je Zlomené pouto: mlčí jen v řádku 1 1. Rovnost mlčí v řádcích 0 1 a 1 0.',
              'Obrácené Rozcestí je Zavřené rozcestí: svítí jen v řádku 0 0. Rovnost svítí i v řádku 1 1.',
              'Obraceč má jediný vstup a desku se dvěma řádky. Rovnost má dva vstupy a čtyři řádky.',
            ],
            hint: 'Kdy svítí runa, která chce právě jedno světlo?',
            explain: 'Výluka svítí, když se vstupy liší, Rovnost, když se shodují. A ⇔ B = ¬(A ⊻ B).',
          },
        ],
      },
    ],
    kodex: 'spojky',
  },
  {
    id: 'III-10',
    title: 'Hlas většiny',
    kind: 'mixed',
    echo: {
      intro: ['Tři strážci hlasují a brána poslechne většinu.'],
      solved: [
        'Hlas většiny svítí, když svítí aspoň dva ze tří vstupů.',
        'Hlas většiny jde složit z Pout u dvojic vstupů a Rozcestí za nimi. Funguje to i obráceně: Rozcestí u dvojic a za nimi Pouta.',
      ],
      skill: 'Bez jediného zbytečného kroku.',
    },
    parts: [
      {
        id: 'III-10',
        title: 'Zkoumání',
        kind: 'gate',
        config: { tasks: [{ mode: 'explore', circuit: majority() }] },
        presentation: { task: 'Tři vstupy, osm kombinací. Vyzkoušej je všechny.', showDigits: true, showSum: false, sizes: 'equal', ledger: false },
        hints: [
          'Kombinací je osm. Zkus všechny a sleduj, kdy lampa svítí.',
          'Nevracej se ke kombinaci, kterou už máš. Projdi čtyři kombinace A a B, přepni C a projdi je pozpátku.',
          'Zvýrazněný vstup vede k nové kombinaci.',
        ],
        echo: { intro: ['Tři strážci: A, B a C.'], found: { 4: 'Polovina kombinací.', 7: 'Ještě jedna.' }, solved: ['Lampa svítila, kdykoli svítily aspoň dva. Teď ten obvod sestavíš z run.'] },
      },
      {
        id: 'III-10',
        title: 'Stavba',
        kind: 'gate',
        config: { tasks: [{ mode: 'slots', circuit: majority(true), target: [0, 0, 0, 1, 0, 1, 1, 1] }] },
        presentation: { task: 'Osaď pět kamenů Pouty a Rozcestími tak, aby lampa poslouchala většinu.', showDigits: true, showSum: false, sizes: 'equal', ledger: false },
        hints: [
          'Většina znamená: svítí A a B, nebo A a C, nebo B a C.',
          'Levé kameny hlídají dvojice vstupů, pravé je slévají dohromady.',
        ],
        echo: { intro: ['Pět kamenů, dvě runy. Hlas většiny je na tobě.'], wrong: 'Brána se nepohnula. Které dvojice musí svítit obě?', complete: 'Většina rozhodla a brána poslechla.', solved: [] },
        quiz: [
          {
            question: 'V kolika řádcích desky svítí Hlas většiny se třemi vstupy?',
            options: ['4', '3', '2', '7'],
            correct: 0,
            why: [
              '',
              'Řádky s právě dvěma světly jsou tři: 011, 101 a 110. Aspoň dva vstupy svítí ale i v řádku 111.',
              'Dva vstupy potřebuje většina, to ale není počet řádků. Řádků, kde svítí aspoň dva vstupy, je víc.',
              'V sedmi řádcích svítí aspoň jeden vstup, tak často svítí Rozcestí. Většina chce aspoň dva.',
            ],
            hint: 'Spočítej řádky, kde svítí aspoň dva vstupy.',
            explain: 'Aspoň dva svítí v řádcích 011, 101, 110 a 111, tedy ve čtyřech z osmi.',
          },
        ],
      },
    ],
    kodex: 'vetsina',
  },
  {
    id: 'III-11',
    title: 'Prapečeť',
    kind: 'gate',
    config: { tasks: [nandOnly('not'), nandOnly('and'), nandOnly('or')] },
    presentation: {
      task: 'Máš jen Zlomená pouta. Natoč točité kameny u jejich vstupů tak, aby lampa svítila podle panelu Brána žádá.',
      showDigits: true,
      showSum: false,
      sizes: 'equal',
      ledger: false,
    },
    hints: [
      'Točité kameny vybírají, odkud do runy teče světlo. Co udělá Zlomené pouto, když dostane na oba vstupy totéž světlo?',
      'Zlomené pouto se stejným světlem na obou vstupech je Obraceč. Obraceč za Zlomeným poutem dá Pouto. Rozcestí je Zlomené pouto obrácených vstupů.',
    ],
    echo: {
      intro: [
        'Jde z jediné runy postavit všechny ostatní? Lumenité tvrdili, že ano.',
        'Tady máš jen Zlomená pouta. Kolečka u jejich vstupů jsou točité kameny: vybírají, odkud do runy teče světlo, a dotek kámen pootočí.',
      ],
      step: { 0: 'Zlomené pouto se dvěma stejnými světly je Obraceč.', 1: 'Obraceč za Zlomeným poutem: zase Pouto.' },
      wrong: 'Brána se nepohnula. Odkud teče světlo do každé runy?',
      complete: 'Obraceč, Pouto i Rozcestí z jediné runy.',
      solved: ['Ze Zlomeného pouta jde postavit každá runa.', 'Proto mu Lumenité říkali Prapečeť.'],
      skill: 'Každý obvod napoprvé.',
    },
    quiz: [
      {
        question: 'Kolik Zlomených pout potřebuješ na Obraceč?',
        options: ['jedno', 'dvě', 'tři', 'žádné, nejde to'],
        correct: 0,
        why: [
          '',
          'Dvě Zlomená pouta potřebuje Pouto: Zlomené pouto a za ním Obraceč. Obraceči stačí jedno.',
          'Tři potřebuje Rozcestí: dvě obrátí vstupy a třetí je spojí. Obraceči stačí jedno.',
          'Jde. Zlomené pouto se stejným světlem na obou vstupech mlčí, jen když to světlo svítí. To je Obraceč.',
        ],
        hint: 'Co udělá NAND, když do obou vstupů pustíš totéž světlo?',
        explain: 'NAND(A, A) = ¬(A ∧ A) = ¬A. Stačí jedno.',
      },
      {
        question: 'Proč je Zlomené pouto (NAND) zvláštní?',
        options: [
          'dá se z něj postavit každá jiná runa',
          'dá se z něj postavit jen Obraceč a Pouto',
          'jedno Zlomené pouto nahradí kteroukoli runu',
          'jako jediné mlčí se dvěma světly',
        ],
        correct: 0,
        why: [
          '',
          'Ze Zlomených pout šlo postavit i Rozcestí: Zlomené pouto obrácených vstupů. A z Obraceče, Pouta a Rozcestí se dá složit každá runa.',
          'Jedno Zlomené pouto dá jen Obraceč. Na Pouto byla potřeba dvě a na Rozcestí tři.',
          'Se dvěma světly mlčí i Výluka a Zavřené rozcestí. Zvláštní je Zlomené pouto tím, co se z něj dá postavit.',
        ],
        hint: 'Co všechno z něj teď umíš sestavit?',
        explain: 'NAND je univerzální: z NOT, AND a OR, které z něj jdou sestavit, se dá složit jakýkoli obvod.',
      },
    ],
    kodex: 'prapecet',
  },
  {
    id: 'III-12',
    title: 'Masky',
    kind: 'mask',
    config: {
      bits: 8,
      tasks: [
        { value: 0b10110110, op: 'and', target: 0b00000110, ideal: 0b00001111, say: 'Nech svítit jen pravou čtveřici.' },
        // Druhý nápis se stejnou maskou (F4, K-III-18): svítí tam, kde první v pravé čtveřici mlčel.
        { value: 0b11011001, op: 'and', target: 0b00001001, ideal: 0b00001111, carry: true, say: 'Maska zůstala, nápis je nový. Nech svítit jen pravou čtveřici.' },
        { value: 0b11011010, op: 'and', target: 0b01001000, say: 'Nech svítit jen ta světla, která žádá oltář.' },
        { value: 0b00000101, op: 'or', target: 0b11110101, ideal: 0b11110000, say: 'Rozsviť celou levou čtveřici.' },
        { value: 0b00100100, op: 'or', target: 0b10100110, say: 'Přidej světla, která žádá oltář. Svítící zůstanou.' },
        { value: 0b01101001, op: 'xor', target: 0b10010110, ideal: 0b11111111, say: 'Převrať všechny krystaly.' },
        { value: 0b11001010, op: 'xor', target: 0b11100011, say: 'Přepni jen ty krystaly, které se mají změnit.' },
      ],
    },
    generate: genIII12,
    presentation: {
      task: 'Runa skládá nápis s maskou krystal po krystalu. Rozsviť masku tak, aby výsledek vypadal, jak žádá oltář.',
      showDigits: true,
      showSum: false,
      sizes: 'equal',
      ledger: false,
    },
    hints: [
      'Porovnej výsledek s cílem krystal po krystalu. Co udělá runa, když maska svítí, a co, když mlčí?',
      'Pouto: kde maska mlčí, výsledek zhasne. Rozcestí: kde maska svítí, výsledek se rozsvítí. Výluka: kde maska svítí, krystal se přepne.',
    ],
    echo: {
      intro: ['Lumenité nepřepínali krystaly po jednom, ale všech osm naráz.', 'Maska řekne runě, kde má zasáhnout.'],
      // Po poslední masce přijde step i complete naráz a complete repliku kroku přebije: patří do závěru.
      // Úloha 1 je druhý nápis se stejnou maskou (F4), repliky dalších kroků se proto posunuly o jednu.
      step: {
        1: 'Maska 0000 1111 vybere pravou čtveřici z každého nápisu.',
        2: 'Pouto vybírá: kde maska mlčí, světlo zhasne.',
        4: 'Rozcestí rozsvěcí: kde maska svítí, je světlo.',
      },
      complete: 'Výluka přepíná. Šest masek, tři runy.',
      solved: ['Pouto s maskou vybírá, Rozcestí rozsvěcí, Výluka přepíná.', 'Moderní stroje tak pracují s bajty: AND, OR a XOR s maskou.'],
      skill: 'Ani jeden zbytečný krystal masky.',
    },
    quiz: [
      {
        question: 'Jakou maskou zhasneš levou čtveřici a pravou necháš, jak je?',
        options: ['AND s 0000 1111', 'OR s 0000 1111', 'XOR s 1111 0000', 'AND s 1111 0000'],
        correct: 0,
        why: [
          '',
          'Rozcestí nezhasíná, jen rozsvěcí. Pravou čtveřici by celou rozsvítilo a levou nechalo, jak je.',
          'Výluka levou čtveřici přepne: zhasne jen to, co svítilo, a rozsvítí, co mlčelo.',
          'Obráceně. Pouto nechá světlo jen tam, kde maska svítí, takže tahle maska nechá levou čtveřici a zhasne pravou.',
        ],
        hint: 'Kde má světlo zůstat, musí maska svítit. Kde má zhasnout, musí mlčet.',
        explain: 'AND s 0000 1111 nechá pravou čtveřici beze změny a levou zhasne.',
      },
      {
        question: 'Co udělá XOR s maskou 1111 1111?',
        options: ['převrátí všechny krystaly', 'rozsvítí všechny krystaly', 'zhasne všechny krystaly', 'nezmění žádný krystal'],
        correct: 0,
        why: [
          '',
          'Všechny rozsvítí Rozcestí (OR) s maskou samých jedniček. Výluka krystal, který svítil, zhasne.',
          'Zhasnou jen krystaly, které svítily. Ty, které mlčely, se rozsvítí.',
          'Nic nezmění maska samých nul. Výluka přepne každý krystal, kde maska svítí.',
        ],
        hint: 'Výluka přepne každý krystal, kde maska svítí.',
        // Bez odkazu na páku převrať z nepovinné II-13 (D-III-23).
        explain: 'XOR s jedničkou krystal přepne. S maskou samých jedniček se převrátí všech osm krystalů, jako by na každém krystalu stál Obraceč.',
      },
    ],
    kodex: 'masky',
  },
  {
    id: 'III-13',
    title: 'Tajná řeč',
    kind: 'mask',
    config: secretSpeech(0b10110001, 0b01011010),
    generate: genIII13,
    presentation: {
      task: 'Lumenité psali tajně: každé písmeno přepnuli klíčem. Nastav masku na klíč.',
      showDigits: true,
      showSum: false,
      sizes: 'equal',
      ledger: false,
    },
    hints: [
      'Klíč je v panelu Klíč. Rozsviť masku přesně podle něj. Klíč druhé zprávy neznáš: porovnej šifru s písmenem E krystal po krystalu.',
      'Výluka s klíčem písmeno zašifruje a stejný klíč ho vrátí. Neznámý klíč svítí právě tam, kde se šifra a písmeno E liší.',
    ],
    echo: {
      intro: ['Tady si Lumenité posílali zprávy, které nikdo jiný nepřečetl.', 'Nejdřív jedno písmeno zašifruj.'],
      // Klíč nalezený z písmene E rozšifruje celou druhou zprávu EXIL (F4, D-III-10). Závěr jen naznačí:
      // slovo může rozvést patro V.
      step: {
        0: 'Písmeno je k nepoznání. Klíč nechám v masce. Sleduj, co udělá se zprávou.',
        1: 'E. Stejný klíč, který písmeno zamkl, ho zase odemkl.',
        4: 'E, C, H, O. To jsem já. Tak mě Lumenité pojmenovali.',
        5: 'Klíč je venku a zůstane v masce. Sleduj zbytek zprávy.',
      },
      complete: 'Jedno známé písmeno prozradilo klíč a klíč celou zprávu: EXIL. Lumenité zmizeli. Tohle slovo po nich zůstalo.',
      solved: ['Výluka s klíčem šifruje a stejný klíč šifru zase odemkne.', 'Písmena jsou jen čísla: E je 69, tedy 0100 0101.'],
      skill: 'Oba klíče napoprvé.',
    },
    quiz: [
      {
        question: 'Zprávu přepneš klíčem (XOR) a pak ji přepneš stejným klíčem znovu. Co dostaneš?',
        options: ['původní zprávu', 'samé stíny', 'klíč', 'převrácenou zprávu'],
        correct: 0,
        why: [
          '',
          'Samé stíny dá zpráva přepnutá sama sebou. Tady se dvakrát přidá klíč a jeho dvě přepnutí se vyruší.',
          'Klíč vyjde, když se šifra přepne původní zprávou. Tak se hledal klíč druhé zprávy.',
          'Převrácenou zprávu dá maska samých jedniček. Klíč přepne jen některé krystaly a druhé přepnutí je vrátí.',
        ],
        hint: 'Co udělá dvakrát přepnutý krystal?',
        explain: 'Každý krystal přepnutý dvakrát je zpátky: (Z ⊻ K) ⊻ K = Z. Proto se XOR hodí na šifry.',
      },
    ],
    kodex: 'sifra',
  },
  {
    id: 'III-14',
    title: 'Méně je víc',
    kind: 'gate',
    config: lessIsMore(['nor', 'xnor', 'or', 'xor']),
    generate: genIII14,
    presentation: {
      task: 'Lumenité postavili obvod z několika run. Nahraď ho jedinou runou se stejnou deskou.',
      showDigits: true,
      showSum: false,
      sizes: 'equal',
      ledger: false,
    },
    // Deska brány je pod závojem až do první Zkoušky (F3, D-III-07): nápověda 1 vede ke starému obvodu.
    hints: [
      'Panel Brána žádá ukáže desku až po první Zkoušce. Do té doby pusť v duchu světlo starým obvodem, kombinaci po kombinaci: kdy lampa svítí?',
      'Najdi runu se stejnou deskou. Pomůžou zrcadla: obrácené vstupy a obrácený výstup prohodí Pouto s Rozcestím.',
    ],
    echo: {
      intro: ['Staré obvody Lumenitů byly zbytečně dlouhé.', 'Kde stačí jedna runa, nestav čtyři.', 'Desku brány uvidíš až po první Zkoušce.'],
      // Starý obvod se losuje (dvě až čtyři runy), replika proto počet neříká.
      step: { 0: 'Celý obvod, a přitom stačila jediná runa.' },
      wrong: 'Brána se nepohnula. Porovnej desku runy s deskou brány.',
      complete: 'Všechny obvody zkrácené.',
      solved: ['Dva obvody se stejnou deskou dělají totéž. Ten kratší je lepší.', 'Tak inženýři zjednodušují čipy.'],
      skill: 'Každá runa napoprvé.',
    },
    // Kvíz zkouší, co komnata cvičí: náhradu podle desky zákona (D-III-14).
    quiz: [
      {
        question: 'Kdy smíš starý obvod nahradit jedinou runou?',
        options: ['když mají obě stejnou desku zákona', 'když mají obě stejný počet vstupů', 'když runa svítí ve stejném počtu řádků', 'když je ta runa ve starém obvodu'],
        correct: 0,
        why: [
          '',
          'Dva vstupy mají Pouto i Rozcestí, a přesto dělají něco jiného. Musí sedět deska.',
          'Pouto i Zavřené rozcestí svítí v jediném řádku, každé ale v jiném. Musí sedět každý řádek.',
          'Obvod z Pouta a Obracečů může dělat totéž co Rozcestí. Rozhoduje deska, ne runy uvnitř.',
        ],
        hint: 'Co musí mít dva obvody stejné, aby dělaly totéž?',
        explain: 'Dva obvody se stejnou deskou zákona dělají totéž, ať je uvnitř cokoli. Kratší je lepší: méně hradel znamená menší, rychlejší a levnější čip.',
      },
      {
        question: 'Starý obvod je (A ∨ B) ∧ ¬(A ∧ B). Kterou jedinou runou ho nahradíš?',
        options: ['Výlukou (XOR)', 'Rozcestím (OR)', 'Zlomeným poutem (NAND)', 'Rovností (XNOR)'],
        correct: 0,
        why: [
          '',
          'V řádku 1 1 Rozcestí svítí. Obvod tam ale mlčí: ¬(A ∧ B) dá stín a poslední Pouto lampu zhasne.',
          'V řádku 0 0 Zlomené pouto svítí. Obvod tam ale mlčí: A ∨ B dá stín a poslední Pouto lampu nerozsvítí.',
          'Rovnost svítí, když jsou vstupy stejné. Tenhle obvod svítí, když se liší: v řádcích 0 1 a 1 0.',
        ],
        hint: 'Spočítej desku řádek po řádku: co dá A ∨ B, co ¬(A ∧ B) a co z toho udělá poslední Pouto?',
        explain: 'Obvod svítí, když svítí aspoň jeden vstup, ale ne oba: v řádcích 0 1 a 1 0. To je deska Výluky: (A ∨ B) ∧ ¬(A ∧ B) = A ⊻ B. Čtyři runy nahradí jediná.',
      },
    ],
    kodex: 'zjednoduseni',
  },
  {
    id: 'III-15',
    title: 'Velká brána Zahrady',
    kind: 'mixed',
    echo: {
      intro: ['Za touhle bránou už runy nemají tajemství. Prošli jí jen ti nejzvídavější z Lumenitů.', 'Tři zkoušky: závoj, Prapečeť a maska.'],
      solved: [
        'Velká brána Zahrady se otevírá. Na dveřích svítí celý glyf.',
        'Znáš všechny runy, umíš je zrcadlit, stavět z jediné a pouštět na všech osm krystalů naráz.',
      ],
      skill: 'Celá velká brána bez jediného zbytečného kroku.',
    },
    parts: [
      {
        id: 'III-15',
        title: 'Závoj',
        kind: 'table',
        config: {
          tasks: [
            { mode: 'identify', circuit: single('imp'), choices: ['and', 'or', 'xor', 'nand', 'nor', 'xnor', 'imp'], answer: 'imp' },
            { mode: 'identify', circuit: single('nor'), choices: ['and', 'or', 'xor', 'nand', 'nor', 'xnor', 'imp'], answer: 'nor' },
          ],
        },
        generate: genIII15Identify,
        presentation: { task: 'První zkouška: poznej runu pod závojem.', showDigits: true, showSum: false, sizes: 'equal', ledger: false },
        hints: [
          'Kdy lampa svítí? Najdi runu se stejnou deskou.',
          // Druhá runa se losuje i z Výluky a obrácených run: nápověda pokryje všechny (D-III-08).
          'Důsledek mlčí jen v řádku 1 0. Zlomené pouto, Zavřené rozcestí a Rovnost mají obrácené desky Pouta, Rozcestí a Výluky.',
        ],
        echo: { intro: ['První zkouška: závoj.'], solved: ['Runy poznáváš. Teď Prapečeť.'] },
      },
      {
        id: 'III-15',
        title: 'Prapečeť',
        kind: 'gate',
        config: { tasks: [nandOnly('or')] },
        generate: genIII15Nand,
        presentation: { task: 'Druhá zkouška: postav runu jen ze Zlomených pout.', showDigits: true, showSum: false, sizes: 'equal', ledger: false },
        hints: [
          'Točité kameny vybírají, odkud do runy teče světlo.',
          'Zlomené pouto se dvěma stejnými světly je Obraceč. Pouto je Zlomené pouto a Obraceč, Rozcestí je Zlomené pouto obrácených vstupů.',
        ],
        echo: { intro: ['Druhá zkouška: jen Zlomená pouta.'], wrong: 'Brána se nepohnula. Odkud teče světlo do každé runy?', solved: ['Prapečeť poslechla. Zbývá maska.'] },
      },
      {
        id: 'III-15',
        title: 'Maska',
        kind: 'mask',
        config: {
          bits: 8,
          tasks: [
            { value: 0b11011010, op: 'and', target: 0b01001000, say: 'Nech svítit jen ta světla, která žádá oltář.' },
            { value: 0b11001010, op: 'xor', target: 0b11100011, say: 'Přepni jen ty krystaly, které se mají změnit.' },
          ],
        },
        generate: genIII15Mask,
        presentation: { task: 'Třetí zkouška: rozsviť masku tak, aby výsledek vypadal, jak žádá oltář.', showDigits: true, showSum: false, sizes: 'equal', ledger: false },
        hints: [
          'Porovnej výsledek s cílem krystal po krystalu.',
          'Pouto vybírá, Rozcestí rozsvěcí, Výluka přepíná.',
        ],
        echo: { intro: ['Třetí zkouška: maska.'], solved: [] },
      },
    ],
    kodex: 'zahrada-hloub',
  },
];

/** Patro III: Zahrada Bran. */
export const ACT_III: ActDef = {
  numeral: 'III',
  title: 'Zahrada Bran',
  theme: 'Logika',
  glyphBase: 32,
  levels,
  lore: 'Schody vyvedou do zahrady kamenných bran. Runa v každé z nich rozhoduje, kudy světlo projde.',
  preview: 'Runy Obraceč, Pouto, Rozcestí a Výluka, deska zákona a první obvody z run.',
  review: [qAdd, qShiftLeft, qRead],
};
