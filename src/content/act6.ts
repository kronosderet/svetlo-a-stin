/**
 * Obsah Finále, Srdce Observatoře (program): Srdce drží číslo, řádek písně je rozkaz o jedné oktávě
 * a píseň je program. Krátké patro o čtyřech komnatách F-0 až F-3, bránou je F-3 a Hlubší síně nemá. Všechny
 * komnaty stojí na archetypu Zpěv (core/puzzles/song.ts), zadání skládá generators6.ts. F-3 má dvě části, ať
 * je vlastní píseň úplně poslední tah hry: po ní přijde rovnou epilog (ui/song/Epilogue.svelte). Návrh
 * a důvody: docs/FINALE.md. Do seznamu komnat patro skládá levels.ts.
 */
import type { Op } from '../core/puzzles/song';
import { add, double, flip, fixTask, genF1, genF2, halve, orderPair, ownTask, qAfterSong, returnTask, selectTask, set, shortTask, tipTask, writeTask } from './generators6';
import { qByteHex, qRuneByRule, qShiftLeft } from './quizzes';
import type { ActDef, LevelDef, Presentation, QuizQuestion } from './types';

/** Zpěv kreslí všechno sám: číslice pod krystaly hráč zná, opory navíc nepotřebuje. */
const board = (task: string): Presentation => ({ task, showDigits: true, showSum: false, sizes: 'equal', ledger: false });

/** F-1: stejná oktáva pro Srdce a pro Archiv. */
const qTwoReaders: QuizQuestion = {
  question: 'Na polici leží oktáva 0011 0001. Přečte ji Archiv podle knihy znaků i Srdce podle knihy rozkazů. Co z ní vyjde?',
  options: ['Archivu znak 1, Srdci rozkaz Zdvoj.', 'Oběma číslo 49, protože krystaly jsou stejné.', 'Oběma znak 1.', 'Archivu nic, rozkazy číst neumí.'],
  correct: 0,
  hint: 'Oktáva je 31. Najdi ji v knize znaků a pak v knize rozkazů.',
  why: [
    '',
    'Číslo 49 z ní vyjde tomu, kdo sčítá váhy. Tihle dva čtou podle svých knih.',
    'Znak 1 stojí v knize znaků. Srdce ale čte levý glyf jako stroj a pravý jako číslo.',
    'Archiv nepozná, že je to rozkaz. Vidí jen oktávu a najde k ní znak.',
  ],
  explain: 'Krystaly jsou stejné, liší se dohoda. 31 je v knize znaků jednička a v knize rozkazů Zdvoj jednou.',
};

/** F-1: části rozkazu. */
const qTwoGlyphs: QuizQuestion = {
  question: 'Rozkaz 25 má dva glyfy. Co říká ten levý?',
  options: ['Co má Srdce udělat.', 'S jakým číslem má pracovat.', 'Kolikátý řádek písně to je.', 'Kolik bude Srdce držet po úderu.'],
  correct: 0,
  hint: 'Který z glyfů se hledá v knize rozkazů?',
  why: [
    '',
    'To říká pravý glyf. Tady je to 5, tedy kolik se přičte.',
    'Číslo řádku v oktávě vůbec není. Řádky jdou prostě po sobě.',
    'To záleží i na čísle, které Srdce drží před úderem.',
  ],
  explain: 'Levý glyf vybírá stroj, 2 je Přičti. Dnes se mu říká operační kód. Pravý mu dává číslo, tady 5.',
};

/** F-2: proč záleží na pořadí. */
const qWhyOrder: QuizQuestion = {
  question: 'Proč u písně záleží na pořadí řádků?',
  options: [
    'Každý řádek pracuje s tím, co zbylo po předchozím.',
    'Srdce bere nejdřív řádky s menším levým glyfem, až pak ostatní.',
    'Každý řádek začíná znovu od nuly.',
    'Řádek výš v písni má větší váhu.',
  ],
  correct: 0,
  hint: 'Co dělá Srdce s číslem mezi dvěma údery?',
  why: [
    '',
    'Srdce řádky netřídí. Bere je shora dolů, jak leží.',
    'Naopak: číslo si Srdce drží i mezi údery.',
    'Váhu mají krystaly v čísle. Řádky ji nemají, jen jdou po sobě.',
  ],
  explain: 'Zdvojit a pak přičíst je něco jiného než přičíst a pak zdvojit. Proto jsou to dvě různé písně.',
};

/** F-3: smyčka projde všechny hodnoty. */
const qFullCircle: QuizQuestion = {
  question: 'Píseň má dva řádky: Přičti 3 a Znovu od řádku 1. Co udělá?',
  options: [
    'Projde všech šestnáct čísel a pak začne znovu.',
    'Skončí, jakmile se další číslo do čtyř krystalů nevejde.',
    'Zní v ní pořád jen 3.',
    'Zní v ní jen násobky tří do patnácti.',
  ],
  correct: 0,
  hint: 'Zahraj si ji v hlavě: 3, 6, 9, 12, 15. Co přijde potom?',
  why: [
    '',
    'Co se nevejde, přeteče: 15 + 3 = 18 a zbude 2. Píseň zní dál.',
    'Srdce mezi údery číslo drží. Přičítá se pokaždé k tomu, na kterém skončilo.',
    'Po patnáctce přijde 2, 5, 8 a dál. Postupně se dostane na každé číslo.',
  ],
  explain: '3, 6, 9, 12, 15, 2, 5, 8, 11, 14, 1, 4, 7, 10, 13, 0 a zase 3. Takovému kolu bez konce se dnes říká smyčka.',
};

/** F-3: co je program. Vysvětlení nesmí jmenovat 5F 61, vlastní píseň hráč teprve napíše. */
const qProgram: QuizQuestion = {
  question: 'Co je program?',
  options: [
    'Řada čísel, která stroj čte jako rozkazy.',
    'Rada, podle které se stroj může rozhodnout, co má udělat.',
    'Zvláštní krystaly uvnitř stroje.',
    'Věty, kterým stroj rozumí jako člověk.',
  ],
  correct: 0,
  hint: 'Z čeho byla píseň, která teď zní?',
  why: [
    '',
    'Stroj nic nezvažuje. Udělá přesně to, co řádek říká, i když je v něm chyba.',
    'Krystaly jsou stejné jako všude jinde. Rozdíl je jen v tom, podle které dohody se čtou.',
    'Stroj slovům nerozumí. Zná jen dohodu, která oktáva je který rozkaz.',
  ],
  explain: '31 je jen oktáva. Rozkaz z ní dělá až ten, kdo ji čte podle knihy rozkazů. A řada rozkazů je program.',
};

/** Kniha rozkazů, jak ji hráč postupně poznává: Ticho a Znovu přibudou až ve F-3. */
const MACHINES: Op[] = ['set', 'add', 'double', 'halve', 'flip'];

const levels: LevelDef[] = [
  // Nultá komnata: Srdce drží hodnotu i mezi údery. Hráč základní cesty se tu poprvé setká s pamětí;
  // jak uvnitř funguje, ukazují jen Hlubší síně Hlubiny.
  {
    id: 'F-0',
    title: 'První úder',
    kind: 'song',
    config: {
      tasks: [
        { mode: 'beat', lines: [add(3)], start: 0, goal: 3, say: 'Srdce má jediný řádek. Udeř a sleduj, co bude držet.' },
        { mode: 'beat', lines: [add(3)], start: 3, goal: 9, say: 'Tentýž řádek. Ať Srdce drží 9.' },
        // Past na pořadí: kdo nejdřív půlí, má 3 a k cíli ještě čtyři údery. Uvíznout se nedá.
        { mode: 'beat', lines: [add(3), halve(1)], start: 7, goal: 5, say: 'Teď jsou řádky dva. Srdce drží 7, má držet 5.' },
      ],
    },
    presentation: board('Udeř řádky písně tak, aby Srdce drželo číslo ze zadání.'),
    hints: ['Sleduj číslo pod krystaly před úderem a po něm.', 'Jdi od cíle zpátky: ze kterého čísla se na něj dá dostat jedním úderem?'],
    echo: {
      intro: ['Srdce Observatoře. Čtyři krystaly a jediný řádek písně.', 'Udeř.'],
      step: {
        0: 'Tři. A drží je dál, i když je ticho.',
        1: 'Řádek byl pořád stejný. Srdce ale začíná tam, kde skončilo.',
      },
      solved: ['Srdce si pamatuje, co drží. Dnes se takové paměti říká registr.', 'Proto má smysl, co zazní první a co potom.'],
      skill: 'Ani jeden úder navíc.',
      longer: 'Pět. Jde to i dvěma údery. Který měl zaznít první?',
    },
  },
  {
    id: 'F-1',
    title: 'Rozkaz',
    kind: 'song',
    config: { book: MACHINES, tasks: [tipTask(6, add(5)), tipTask(10, halve(1)), tipTask(13, flip(10)), tipTask(9, double(1)), writeTask(5, 10)] },
    generate: (rng) => ({ ...genF1(rng), book: MACHINES }),
    presentation: board('Přečti rozkaz a pak ho zapiš.'),
    hints: ['Levý glyf říká, co udělat. Pravý s jakým číslem.', 'Najdi levý glyf v knize rozkazů a spočítej, co rozkaz udělá s číslem, které Srdce drží.'],
    echo: {
      intro: ['Řádek písně není věta. Je to jediná oktáva (bajt).', 'Levý glyf říká, co má Srdce udělat, pravý s jakým číslem. Stroje znáš: sčítačku, posun i Výluku (XOR).'],
      step: {
        0: 'Levý glyf vybral stroj, pravý mu dal číslo. To je celý rozkaz (instrukce).',
        3: 'Číst už umíš. Teď piš.',
      },
      found: {
        1: 'První rozkaz máš. Najdi jiný stroj, který skončí stejně.',
        2: 'Dva stroje, stejné číslo. Kniha zná ještě další.',
      },
      complete: 'Ke stejnému číslu vede víc rozkazů. Který zvolit, rozhoduje ten, kdo píseň píše.',
      solved: ['Oktáva byla číslo, znak i barva. Tady je to rozkaz.', 'Krystaly to samy neřeknou. Záleží na tom, kdo je čte.'],
      skill: 'Každý rozkaz napoprvé.',
    },
    quiz: [qTwoReaders, qTwoGlyphs],
    kodex: 'rozkaz',
  },
  {
    id: 'F-2',
    title: 'Píseň',
    kind: 'song',
    config: { book: MACHINES, tasks: [...orderPair(3, 1), selectTask(3, 3, 7), fixTask([set(2), double(1), add(3), double(1)], 2, 1), shortTask(add(3), 4)] },
    generate: (rng) => ({ ...genF2(rng), book: MACHINES }),
    presentation: board('Slož píseň, oprav ji a zkrať.'),
    hints: ['Po každém řádku si řekni, co Srdce drží.', 'Začni od cíle: který rozkaz na něj vede a z jakého čísla?'],
    echo: {
      intro: ['Jeden rozkaz je jeden úder. Rozkazy pod sebou jsou píseň.', 'Srdce je bere shora dolů a začíná ze samého stínu, tedy od nuly.'],
      step: {
        0: 'Teď tytéž karty, ale jiný konec.',
        1: 'Stejné řádky, jiné pořadí, jiné číslo.',
        2: 'Jedna karta zůstala stranou. Ani do písně nepatří všechno, co je po ruce.',
        3: 'Jediný krystal, a falešně znělo všechno za ním. Opravit přitom stačilo jeden řádek.',
      },
      complete: 'Kratší píseň, stejný konec. I tomu se říká umění.',
      solved: ['Píseň jsou rozkazy za sebou. Dnes se tomu říká program.', 'A když zní falešně, hledej první řádek, který nesedí. Tak se programy ladí.'],
      skill: 'Každá píseň na první zazpívání.',
    },
    quiz: [qAfterSong, qWhyOrder],
    kodex: 'pisen',
  },
  // Dvě části: záhada a návrat s kvízem, pak vlastní píseň. Otázky tak nestojí mezi posledním tahem a koncem hry.
  {
    id: 'F-3',
    title: 'Zpěv Srdce',
    kind: 'mixed',
    echo: {
      intro: ['V nejhlubší polici leží píseň, kterou Lumenité nechali Srdci jako poslední.'],
      solved: ['Srdce tluče. Píseň, kterou zpívá, je tvoje.', 'Nic víc v ní není: jen světlo, stín a dohoda, jak je číst.'],
      skill: 'Dva řádky. Kratší píseň, která střídá světlo a stín, neexistuje.',
    },
    parts: [
      {
        id: 'F-3',
        title: 'Poslední píseň',
        kind: 'song',
        config: {
          book: ['silence', ...MACHINES, 'again'],
          tasks: [
            {
              // Pointa: 00 je také rozkaz. Nikdo ho nenapsal, prázdná police je samý stín, a Srdce ho poslechlo.
              mode: 'why',
              book: MACHINES,
              lines: [set(1), double(1), double(1), double(1), 0],
              say: 'Zazpívej poslední píseň Lumenitů a urči, proč po ní Srdce utichlo.',
              options: [
                { label: 'Číslo 8 je na čtyři krystaly moc.', why: 'Osmička se vejde, ve čtyřech krystalech je místo až do 15.' },
                { label: 'Přečetlo 00. I samý stín je pro ně rozkaz.', why: '' },
                { label: 'Na páté polici nic není, a tak nemělo co číst.', why: 'Něco tam je: 00, samý stín. Srdce přečte každou polici, i tuhle.' },
                { label: 'Řádky jsou ve špatném pořadí.', why: 'Každý řádek zdvojil, co mu ten předchozí nechal. 1, 2, 4, 8 znělo přesně, jak je psáno.' },
              ],
              correct: 1,
              because: 'Čtyři řádky zazněly, jak měly. Na pátém je 00, samý stín. Srdce ho přečetlo jako rozkaz a utichlo.',
              hints: ['Poslouchej píseň až do konce a podívej se, u kterého řádku Srdce přestalo.', 'Co leží na páté polici? A co dělá Srdce s každou oktávou, kterou přečte?'],
            },
            returnTask(),
          ],
        },
        presentation: board('Zjisti, proč Srdce utichlo, a vrať jeho píseň na začátek.'),
        hints: ['Sleduj, co Srdce drží na konci písně a na který řádek se má vrátit.', 'Rozkaz s levým glyfem 6 píseň vrátí. Pravý glyf je číslo řádku.'],
        echo: {
          intro: ['Pusť ji a poslouchej až do konce.'],
          step: {
            0: 'Prázdná police. Samý stín, a ten v řeči Srdce znamená Ticho. Nikdo ho tam nenapsal, a přesto ho Srdce poslechlo.',
            1: 'Zní to znovu. A znovu. V knize ten rozkaz celou dobu byl. Do písně ho nikdo nenapsal.',
          },
          solved: ['Rozkazu, který píseň vrátí, se dnes říká skok.'],
        },
        quiz: [qFullCircle, qProgram],
      },
      {
        id: 'F-3',
        title: 'Tvoje píseň',
        kind: 'song',
        config: { book: ['silence', ...MACHINES, 'again'], tasks: [ownTask()] },
        presentation: board('Napiš Srdci píseň, která neskončí.'),
        hints: ['Sleduj, co Srdce drží na konci písně a na který řádek se má vrátit.', 'Rozkaz s levým glyfem 6 píseň vrátí. Pravý glyf je číslo řádku.'],
        echo: {
          intro: ['Tohle byla jejich píseň. Srdce teď čeká na tvoji.'],
          step: { 0: 'Světlo, stín, světlo, stín. A žádné Ticho na konci.' },
          solved: [],
        },
      },
    ],
    kodex: 'srdce',
  },
];

/** Finále: Srdce Observatoře. Není to další patro (levels.ts, isFinale), jen stejná data. */
export const ACT_F: ActDef = {
  numeral: 'F',
  title: 'Srdce Observatoře',
  theme: 'Program',
  glyphBase: 80,
  gate: 3,
  levels,
  lore: 'Srdce stojí uprostřed Observatoře a mlčí. Co je k písni potřeba, to všechno už umíš.',
  preview: 'Srdce, které drží číslo, rozkazy o dvou glyfech, píseň, kterou jde složit i opravit, a nakonec jedna tvoje.',
  // Strážce schodů: na čem Finále stojí. Oktáva jako dva glyfy, posun a vždycky Výluka (jinou runu Srdce nemá).
  review: [qByteHex, qShiftLeft, (rng) => qRuneByRule(rng, 'xor')],
};
