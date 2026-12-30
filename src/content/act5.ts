/**
 * Obsah patra V, Archiv Hlasů (kódování): glyfy jako šestnáctkové číslice, písmena, barvy, obraz
 * a zvuk jako čísla a krátký zápis, v Hlubších síních ochrana, zkrácení a hledání záznamu. Proč je co kde,
 * popisuje docs/PATRO-V.md, kap. 9. Archetypy Oltář s glyfem, Nápis s glyfy a knihou, Mozaika a Léčitel
 * (core/puzzles/), losování z generators5.ts. Do seznamu komnat patro skládá levels.ts. Texty hlídají
 * src/tests/floor5Content.test.ts a texts.test.ts, řešitelnost content/levels.test.ts.
 */
import { qDecoder, qHalfAdder, qMux } from './generators4';
import {
  aliasTask,
  bookFlip,
  bookRead,
  bookTail,
  bookWrite,
  circleData,
  colorShelf,
  decodeWord,
  drawLetter,
  estimateTask,
  findCrack,
  finerSize,
  gateCircles,
  gateTree,
  gateWalk,
  firstSize,
  flippedCrystal,
  genV1Octave,
  genV2Write,
  genV3Mix,
  genV3Tip,
  genV4Draw,
  genV4Finer,
  genV4Shelves,
  genV5Glyphs,
  genV5Measure,
  genV5Shelf,
  genV6Longer,
  genV6Runs,
  GARBLED,
  garbledBook,
  garbledWhy,
  genV10,
  genV11Garbled,
  genV11Read,
  genV11Write,
  genV12,
  genV13,
  genV14,
  genV15Circles,
  genV15Tree,
  genV7Picture,
  genV7Shelf,
  genV7Voice,
  genV8,
  genV9,
  glyphLevels,
  guardCircles,
  guardLetter,
  hiddenSound,
  insertTask,
  INSERTS,
  lastShelf,
  LAST_SIZES,
  longerTask,
  messageTask,
  mixTask,
  paintPicture,
  pictureShelf,
  plantTree,
  qAddress,
  qCdMinutes,
  qCodeLength,
  qCrossGuards,
  qOddOctave,
  qSyndrome,
  qUtfSize,
  runsTask,
  SMALL_PICTURES,
  sortOctaves,
  soundShelf,
  tipTask,
  unpackTask,
  utfRead,
  utfWrite,
  walkShelves,
  VOICE_SAY,
  waveLevels,
} from './generators5';
import { qByteHex } from './quizzes';
import { seeded } from '../core/random';
import { tr } from '../i18n';
import type { ActDef, LevelDef, Presentation, QuizQuestion } from './types';

/** V-1: proč má glyfů být právě šestnáct. Každý distraktor má vlastní why (C7). */
const qSixteen: QuizQuestion = {
  question: 'Proč mají Lumenité právě šestnáct glyfů?',
  options: [
    'Čtyři krystaly mají 2⁴ = 16 kombinací.',
    'Největší číslo, které zapíše čtveřice krystalů, je 16.',
    'Každá strana glyfu má čtyři polohy.',
    'Číslic je deset a písmen šest, a tak to vyšlo.',
  ],
  correct: 0,
  hint: 'Kolik kombinací mají čtyři krystaly?',
  why: [
    '',
    'Největší číslo čtveřice je 8 + 4 + 2 + 1 = 15. Glyfů je šestnáct, protože se počítá i nula.',
    'Strana glyfu má jen dvě polohy jako krystal: svítí, nebo mlčí. Čtyři strany po dvou polohách dají 2 · 2 · 2 · 2 = 16.',
    'Je to obráceně: šestnáct kombinací potřebuje šestnáct znaků. Číslice 0 až 9 jich dají jen deset, proto přišla písmena A až F.',
  ],
  explain: 'Čtyři krystaly mají 2 · 2 · 2 · 2 = 2⁴ = 16 kombinací, od 0000 do 1111. Každá má svůj glyf, moderně šestnáctkovou číslici: 0 až 9 a A až F.',
};

/** V-2: který krystal dělí velká a malá písmena. */
const qCaseCrystal: QuizQuestion = {
  question: 'Znak A je 0100 0001 a znak a je 0110 0001. Jak poznáš malé písmeno od velkého?',
  options: ['Svítí mu třetí krystal zleva.', 'V knize stojí o řádek níž.', 'Svítí mu pravý krystal.', 'Má všechny krystaly převrácené.'],
  correct: 0,
  hint: 'Porovnej obě oktávy krystal po krystalu.',
  why: [
    '',
    'Malá písmena stojí v knize o dva řádky níž, ne o jeden: A je v řádku 4, a v řádku 6.',
    'Pravý krystal svítí u A i u a. Rozdíl je jinde.',
    'Převrácená oktáva by se lišila ve všech osmi krystalech. Tady se liší jen jeden.',
  ],
  explain: 'Velké a malé písmeno se liší jediným krystalem, třetím zleva: A je 41₁₆, a je 61₁₆. Sloupec mají stejný.',
};

/** V-2: proč v knize nejsou česká písmena. */
const qNoHooks: QuizQuestion = {
  question: 'Proč v Knize znaků nenajdeš č ani ř?',
  options: [
    'Kniha má jen 128 míst a všechna jsou obsazená.',
    'Písmeno s háčkem se do krystalů zapsat nedá.',
    'Písmena s háčky jsou ve sloupcích G až Z.',
    'Háčky se zapisují zvlášť krystalem úplně vpravo.',
  ],
  correct: 0,
  hint: 'Kolik má kniha řádků a kolik sloupců?',
  why: [
    '',
    'Zapsat jde každé písmeno, stačí se dohodnout na čísle. V téhle knize na něj jen nezbylo místo.',
    'Glyf má jen šestnáct podob, 0 až F. Sloupec G v knize není.',
    'Pravý krystal patří ke sloupci a mění znak na sousední: @ na A, B na C.',
  ],
  explain: 'ASCII má sedm bitů, tedy 2⁷ = 128 znaků, a vzniklo pro angličtinu: písmena bez háčků, číslice a znaménka. České znaky mají čísla ve větší knize, Unicode.',
};

/** V-3: kolik barev unesou tři oktávy. */
const qColorCount: QuizQuestion = {
  question: 'Každá ze tří oktáv barvy má 256 kombinací. Kolik barev dají dohromady?',
  options: ['256 · 256 · 256 barev', '3 · 256 = 768 barev', '256, oktávy jsou stejné', '24, tolik je krystalů'],
  correct: 0,
  hint: 'Ke každé z 256 červených můžeš přidat kteroukoli z 256 zelených.',
  why: [
    '',
    'Sčítalo by se, kdyby svítila vždy jen jedna oktáva. Tady se kombinují všechny tři.',
    'Každá oktáva se nastavuje zvlášť, FF 00 00 a 00 FF 00 jsou různé barvy.',
    'Krystalů je dvacet čtyři. Kombinací mají 2²⁴.',
  ],
  explain: '256 · 256 · 256 = 2²⁴ = 16 777 216, přes šestnáct milionů. Tolik barev umí běžná obrazovka.',
};

/** V-3: součet červeného a zeleného světla. */
const qYellow: QuizQuestion = {
  question: 'Jakou barvu má #FFFF00?',
  options: ['žlutou', 'purpurovou', 'hnědou', 'bílou'],
  correct: 0,
  hint: 'Která dvě světla svítí naplno a které vůbec?',
  why: [
    '',
    'Purpurová (magenta) vznikne z červené a modré: #FF00FF. Tady modrá nesvítí.',
    'Hnědě by to vyšlo pastelkami. Světla se sčítají, a tak je výsledek jasnější, ne tmavší.',
    'Bílá potřebuje naplno i modrou: #FFFFFF.',
  ],
  explain: 'Červená FF a zelená FF naplno, modrá 00 nic. Červené a zelené světlo dají dohromady žluté.',
};

/** V-4: pruhy místo přechodu. */
const qBands: QuizQuestion = {
  question: 'Na fotce oblohy jsou místo plynulého přechodu pruhy. Čeho je v záznamu málo?',
  options: ['odstínů na jeden bod', 'bodů, mřížka je moc hrubá', 'oktáv na polici', 'světla, obraz je moc tmavý'],
  correct: 0,
  hint: 'Co by se stalo s přechodem, kdyby bod uměl jen světlo a stín?',
  why: [
    '',
    'Hrubá mřížka (nízké rozlišení) dělá velké čtverečky a rozmazané hrany, ne pruhy.',
    'Police jen říká, kolik se vejde. Pruhy vznikly volbou, co na ni uložit.',
    'I tmavý obraz může mít plynulé přechody, když má dost odstínů.',
  ],
  explain: 'Málo odstínů znamená, že sousední hodnoty splynou do jedné a mezi pruhy je skok. Pomůže víc krystalů na bod, tedy větší barevná hloubka.',
};

/** V-5: proč se hudba měří 44 100krát za sekundu. */
const qSampling: QuizQuestion = {
  question: 'Ucho slyší asi do 20 000 kmitů za sekundu. Proč se hudba na CD měří 44 100krát za sekundu?',
  options: [
    'Každý kmit chce víc než dvě měření.',
    'Čím víc měření, tím je hudba hlasitější.',
    'Každé měření má 44 100 výšek.',
    'Aby se na CD vešlo co nejvíc písniček.',
  ],
  correct: 0,
  hint: 'Co se stalo s tónem, který kmital rychleji, než ho Lumenité stíhali měřit?',
  why: [
    '',
    'Hlasitost je ve výšce vlny, ne v počtu měření.',
    'Výšky určují krystaly na jedno měření, na CD jich je šestnáct. Tohle číslo říká, jak často se měří.',
    'Je to naopak, víc měření zabere víc místa.',
  ],
  explain: 'Vlnu zachytí jen záznam, který ji změří víc než dvakrát za kmit. 2 · 20 000 je 40 000, CD přidává rezervu. Počtu měření za sekundu se říká vzorkovací frekvence.',
};

/** V-5: s a f v telefonu. */
const qPhone: QuizQuestion = {
  question: 'Starší telefonní hovory měří hlas jen 8 000krát za sekundu. Proč se v nich pletou s a f?',
  options: [
    'Chybí rychlé kmity, kterými se liší.',
    'Telefon ukládá písmena, ne zvuk.',
    'Obě hlásky mají stejné číslo v Knize znaků.',
    'Telefon má málo krystalů na jedno měření.',
  ],
  correct: 0,
  hint: 'Jak rychlé kmity zachytí 8 000 měření?',
  why: [
    '',
    'Telefon přenáší změřené výšky vlny. O písmenech nic neví.',
    'V knize má s číslo 73₁₆ a f 66₁₆. Hovor ale knihu nepoužívá.',
    'Hrubé výšky by přidaly šum ve všech hláskách stejně. Tady chybí rychlé kmity.',
  ],
  explain: '8 000 měření zachytí jen kmity do 4 000 za sekundu. Sykavky s a f se liší hlavně nad touto hranicí.',
};

/** V-6: proč se fotky ZIPem skoro nezmenší. */
const qZip: QuizQuestion = {
  question: 'Složku s fotkami JPEG zabalíš do ZIPu a skoro se nezmenší. Proč?',
  options: [
    'Opakování v nich už nezbylo.',
    'ZIP umí zkrátit jen text.',
    'ZIP je ztrátový a fotky by poškodil.',
    'Fotky nejsou z krystalů.',
  ],
  correct: 0,
  hint: 'Co se stalo se šachovnicí, když ji hráč zkoušel zapsat krátce?',
  why: [
    '',
    'ZIP zkrátí cokoli, v čem se něco opakuje, třeba i obraz s velkými stejnými plochami.',
    'ZIP je bezztrátový, po rozbalení je všechno přesně stejné.',
    'I fotka je řada nul a jedniček. Jen v ní už není co zkrátit.',
  ],
  explain: 'JPEG je ztrátová komprese: zahodí, co oko nepozná, a zbytek bezztrátově zkrátí. Podruhé už není co ušetřit.',
};

/** V-7: význam dává dohoda, ne krystaly (myšlenka celého patra). */
const qAgreement: QuizQuestion = {
  question: 'Co znamená oktáva 0100 1000?',
  options: ['Záleží na dohodě, podle které ji čteš.', 'Vždycky písmeno H.', 'Vždycky číslo 72.', 'Nic, dokud ji někdo nezapíše dvěma glyfy.'],
  correct: 0,
  hint: 'Kde všude v Archivu oktáva mohla stát? V knize, v obrazu, v hlasu…',
  why: [
    '',
    'Písmeno H je to jen podle knihy znaků. V obrazu jsou tytéž krystaly osm bodů.',
    'Číslo 72 je to jen, když ji čteš podle vah. V knize je to písmeno, v obrazu osm bodů.',
    'Glyfy 48 jsou jen kratší zápis týchž krystalů. Co znamenají, neřeknou.',
  ],
  explain: 'Podle vah je to číslo 72, podle knihy znaků (ASCII) písmeno H, v obrazu osm bodů. Krystaly jsou pořád stejné, význam jim dává dohoda. Dnes se jí říká kódování.',
};

/** V-8: co hlídač neumí. */
const qTwoCracks: QuizQuestion = {
  question: 'V jedné oktávě se převrátily dva krystaly. Co udělá hlídač?',
  options: ['Mlčí, chyby si nevšimne.', 'Ozve se dvakrát.', 'Ozve se a řekne, které dva to jsou.', 'Vrátí oba krystaly zpátky.'],
  correct: 0,
  hint: 'Co udělají dva převrácené krystaly s počtem světel? Je potom sudý, nebo lichý?',
  why: [
    '',
    'Hlídač nepočítá chyby. Vidí jen, jestli je světel sudý, nebo lichý počet.',
    'Hlídač nezná místo ani u jediné chyby. A po dvou chybách je počet zase sudý.',
    'Hlídač nic neopravuje, jen hlásí lichý počet. Tady ani ten nenastal.',
  ],
  explain: 'Každá chyba změní počet světel o jedno. Po dvou je zase sudý, takže hlídač (paritní bit) odhalí jen lichý počet chyb.',
};

/** V-9: ozve se jen řádek. */
const qOnlyRow: QuizQuestion = {
  question: 'Ozval se 2. řádek a žádný sloupec. Převrátil se jediný krystal. Který?',
  options: ['Hlídač 2. řádku.', 'První krystal 2. řádku.', 'Hlídač 2. sloupce.', 'Nedá se to poznat.'],
  correct: 0,
  hint: 'Který krystal leží ve 2. řádku, a přitom v žádném ze sloupců s hlídačem?',
  why: [
    '',
    'První krystal leží i v 1. sloupci. Ten by se ozval také.',
    'Hlídač 2. sloupce v žádném řádku neleží. Ozval by se 2. sloupec.',
    'Dá. Každý krystal na desce leží v řádku i ve sloupci, jen hlídač řádku ne.',
  ],
  explain: 'Krystaly na desce mají vždy dva hlídače. Když se ozve jediný, převrátil se hlídač (paritní bit) a zpráva je v pořádku.',
};

/** V-10: proč tři kruhy a ne kříž. */
const qFifteen: QuizQuestion = {
  question: 'Hlídači stojí na místech 1, 2, 4, 8 a tak dál. Kolik jich ohlídá desku s 15 místy?',
  options: ['4', '3', '8', '15'],
  correct: 0,
  hint: 'Která z míst 1 až 15 jsou mocniny dvou?',
  why: [
    '',
    'Tři hlídači rozliší jen 2 · 2 · 2 = 8 možností: sedm míst a stav bez chyby.',
    'Osmička je číslo posledního hlídače, ne jejich počet. Hlídači stojí na místech 1, 2, 4 a 8.',
    'Patnáct je všech míst. Hlídač stojí jen tam, kde je mocnina dvou.',
  ],
  explain: 'Čtyři hlídači mají 2 · 2 · 2 · 2 = 16 kombinací: patnáct míst a „všechno sedí“. Na 11 krystalů zprávy tak stačí 4 hlídači.',
};

/** V-11: emoji je také jen číslo. */
const qEmoji: QuizQuestion = {
  question: 'Smajlík zabere v UTF-8 čtyři oktávy. Co v nich je?',
  options: ['Číslo smajlíku v knize znaků.', 'Malý obrázek z bodů.', 'Čtyři písmena, ze kterých se smajlík složí.', 'Název smajlíku anglicky.'],
  correct: 0,
  hint: 'Co bylo ve dvou oktávách písmene č? Obrázek písmene to nebyl.',
  why: [
    '',
    'Obrázek by zabral mnohem víc. Ten má v sobě písmo v zařízení, a proto smajlík vypadá všude trochu jinak.',
    'Oktávy nejsou samostatné znaky. Jsou to odkaz a místo v knize, jen o kousek delší než u háčků.',
    'Název by byl delší než čtyři oktávy. Smajlík má v knize své číslo jako každý jiný znak.',
  ],
  explain: 'Unicode dává číslo každému znaku všech písem i smajlíkům. UTF-8 to číslo zapíše jednou až čtyřmi oktávami.',
};

/** V-12: proč zpráva nepotřebuje mezery. */
const qNoSpaces: QuizQuestion = {
  question: 'Kódy písmen jsou různě dlouhé a zpráva nemá mezery. Proč ji přesto přečteš jen jedním způsobem?',
  options: ['Žádný kód není začátkem jiného.', 'Častá písmena mají kratší kód.', 'Každé písmeno je ve zprávě jen jednou.', 'Kódy mají dohromady celou oktávu.'],
  correct: 0,
  hint: 'Co by se stalo, kdyby písmeno sedělo na rozcestí, a ne na konci cesty?',
  why: [
    '',
    'To dělá zprávu krátkou, ne čitelnou. Čitelná je, protože cesta končí jen na listu.',
    'Písmena se opakovat mohou. Po každém začínáš znovu od kořene.',
    'Na oktávách tu nezáleží. Zpráva je jediná dlouhá řada krystalů.',
  ],
  explain: 'Písmena sedí jen na koncích cest. Jakmile k nějakému dojdeš, víš, že kód skončil a začíná další.',
};

/** V-13: odhad se zdůvodněním. */
const qGuess: QuizQuestion = {
  question: 'Kolik fotek se vejde na disk 256 GB? Která odpověď je odhad, a ne hádání?',
  options: ['Fotka má asi 4 MB, takže asi 64 000.', 'Hodně, určitě přes milion.', 'Přesně 64 000, víc k tomu není co říct.', 'Kamarád jich má 20 000, takže asi tolik.'],
  correct: 0,
  hint: 'U které odpovědi můžeš zkontrolovat, jak vznikla?',
  why: [
    '',
    'Nikdo neví, odkud milion je. Bez základu to je hádání.',
    'Číslo sedí, ale chybí, z čeho vychází. A přesné být nemůže, fotky jsou různě velké.',
    'Kolik fotek kdo má, neříká nic o tom, kolik se jich na disk vejde.',
  ],
  explain: 'Odhad řekne, z čeho vychází, a tak ho může každý ověřit nebo opravit. Odhad bez zdůvodnění je hádání.',
};

/** V-14: police, která ukazuje sama na sebe. */
const qLoop: QuizQuestion = {
  question: 'Na polici 2C leží číslo 2C. Co se stane tomu, kdo jde po odkazech?',
  options: ['Bude chodit pořád dokola.', 'Dojde na konec cesty.', 'Najde na polici písmeno 2C.', 'Vrátí se na začátek cesty.'],
  correct: 0,
  hint: 'Kam posílá police 2C? A kam ta další?',
  why: [
    '',
    'Konec cesty je police, která už dál neposílá. Tahle posílá pořád.',
    '2C je tu adresa, ne znak. O tom, co číslo znamená, rozhoduje dohoda.',
    'Na začátek žádný odkaz nevede. Police 2C posílá zase jen na 2C.',
  ],
  explain: 'Odkaz vede zpátky na tutéž polici a cesta nikdy neskončí. Programy se takhle umějí zaseknout v nekonečné smyčce.',
};

/** V-15: pořadí zkrácení a hlídačů. */
const qOrder: QuizQuestion = {
  question: 'Zpráva má být krátká a zároveň přežít praskliny. V jakém pořadí ji upravíš?',
  options: ['Nejdřív zkrátit, pak přidat hlídače.', 'Nejdřív přidat hlídače, pak zkrátit.', 'Na pořadí nezáleží.', 'Stačí zkrátit, krátká zpráva nepraskne.'],
  correct: 0,
  hint: 'Hlídači mají hlídat to, co na polici opravdu leží.',
  why: [
    '',
    'Hlídači by hlídali dlouhou zprávu, a na polici by ležela krátká. Prasklinu v ní by nikdo nepoznal včas.',
    'Záleží. Co leží na polici, musí mít hlídače.',
    'Krátké zprávě ublíží prasklina víc: po špatném krystalu se strom vydá jinou cestou a rozsype se i zbytek.',
  ],
  explain: 'Zkrácení ubere, co se opakuje, a hlídači pak přidají jen tolik, kolik je potřeba na opravu. Tak to dělají i skutečné záznamy.',
};

/** V-15: moderní jméno (C4), jako u ostatních bran. */
const qPointerName: QuizQuestion = {
  question: 'Jak se dnes říká číslu, které znamená místo, kde leží něco dalšího?',
  options: ['ukazatel', 'pixel', 'bajt', 'vzorek'],
  correct: 0,
  hint: 'Co leželo na policích Archivu vedle písmen?',
  why: [
    '',
    'Pixel je bod obrazu. Jeho číslo znamená barvu, ne místo.',
    'Bajt je oktáva. Může v něm být adresa, ale stejně dobře písmeno nebo barva.',
    'Vzorek je jedno měření zvuku, tedy výška vlny.',
  ],
  explain: 'Ukazatel je číslo, které znamená adresu. Na policích Archivu vedl k dalšímu písmenu, v programu vede k datům nebo k dalšímu rozkazu.',
};

/** Zápis písmene s háčkem nebo čárkou, druhá oktáva: odkaz už svítí a hledá se místo v další knize (V-11, V-15). */
const PLACE_HINTS: [string, string] = [
  'Odkaz už svítí a otevřel další knihu. Najdi písmeno v ní.',
  'Vlevo od písmene je levý glyf, nad ním pravý. Řádek patří do levé čtveřice, sloupec do pravé.',
];

/** Mozaika a Léčitel píšou zadání u každé úlohy (task.say); komnata zadání jen shrne pro mapu a čtečku. */
const board = (task: string): Presentation => ({ task, showDigits: true, showSum: false, sizes: 'equal', ledger: false });

/** Komnaty patra podle čísla: 0–7 základní cesta, 8–15 Hlubší síně. */
const levels: LevelDef[] = [
  // Nultá komnata patra: glyf na dveřích je čtveřice krystalů. Krystaly stojí v řadě jako jinde
  // a nad nimi svítí glyf, který kreslí: pořadí stran (horní, pravá, dolní, levá) hráč objeví sám.
  {
    id: 'V-0',
    title: 'Znak na dveřích',
    kind: 'altar',
    config: { bits: 4, goal: { kind: 'pattern', targets: [0b1000, 0b0011, 0b1101] }, reveal: 'never' },
    presentation: {
      task: 'Rozsviť krystaly tak, aby čtverec z krystalů svítil jako znak na dveřích.',
      showDigits: false,
      showSum: false,
      sizes: 'equal',
      ledger: false,
      glyphDoor: true,
    },
    hints: [
      'Dotkni se kteréhokoli krystalu a sleduj, která strana čtverce se rozsvítí.',
      'Každý krystal kreslí jednu stranu. Rozsviť krystaly stran, které svítí na dveřích, a ostatní zhasni.',
    ],
    echo: {
      intro: [
        'Archiv Hlasů. Na dveřích je vytesaný znak: čtverec, jehož strany svítí, nebo mlčí.',
        'Vedle něj je stejný čtverec. Kreslí ho krystaly pod ním.',
      ],
      step: {
        0: 'Horní strana. Kreslí ji krystal úplně vlevo.',
        1: 'Každý krystal má svou stranu. Zleva horní, pravá, dolní a levá.',
      },
      solved: [
        'Dveře se otevírají. Znak na dveřích jsou čtyři krystaly.',
        'Lumenité takovým znakům říkali glyfy. Jsou na dveřích všech komnat.',
      ],
    },
  },
  {
    id: 'V-1',
    title: 'Šestnáct znaků',
    kind: 'mixed',
    echo: {
      intro: ['Glyf na dveřích každé komnaty je její číslo.'],
      solved: [
        'Glyfy jsou šestnáctková soustava: číslice 0 až 9 a písmena A až F.',
        'Oktáva se vejde do dvou glyfů. Tak se bajty zapisují dodnes.',
      ],
      skill: 'Každý glyf napoprvé.',
    },
    parts: [
      {
        // Jeden glyf jako I-13, ale pro hráče základní cesty: váhy pod krystaly svítí ve dvou prvních
        // úlohách a písmena A až F přijdou až po číslicích. Kdo má Řeč glyfů přeloženou, přeskočí na oktávu.
        id: 'V-1',
        title: 'Jeden glyf',
        kind: 'inscription',
        config: {
          bits: 4,
          radix: 16,
          tasks: [
            { dir: 'read', value: 0b0101 },
            { dir: 'write', value: 0b0011 },
            { dir: 'read', value: 0b1010 },
            { dir: 'write', value: 0b1100 },
          ],
        },
        presentation: {
          task: 'Přečti čtveřici krystalů a nastav na kotouči její glyf.',
          writeTask: 'Rozsviť krystaly podle glyfu, který žádá nápis.',
          showDigits: true,
          showSum: false,
          sizes: 'equal',
          ledger: true,
          fade: { weights: 2 },
          knownBoard: { kodex: 'glyf' },
        },
        hints: [
          'Horní strana glyfu patří levému krystalu, levá strana pravému. Jako na dveřích.',
          'Glyf se čte od horní strany po směru hodinových ručiček: horní 8, pravá 4, dolní 2, levá 1. Krystaly zleva také 8, 4, 2, 1.',
        ],
        echo: {
          intro: [
            'Glyf se čte od horní strany po směru hodinových ručiček.',
            'Horní strana váží 8, pravá 4, dolní 2 a levá 1, stejně jako krystaly zleva.',
          ],
          step: {
            0: 'Pět. Dveře komnaty I-5 nesou přesně tenhle glyf.',
            1: 'Další čtveřice váží víc než devět. Číslice došly, a tak přijdou písmena.',
            2: 'A je deset, B jedenáct a tak dál až po F, patnáct.',
          },
          wrong: 'Kotouč nezapadl. Porovnej obě kombinace.',
          solved: ['Šestnáct kombinací, šestnáct glyfů. Teď oktáva.'],
        },
      },
      {
        // Oktáva jako dva glyfy (příprava na Knihu znaků): hráč základní cesty váhy 128 až 16
        // nepotřebuje, čte dvakrát čtveřici. Oktávu tu poprvé potká (docs/PATRO-V.md, kap. 4). Kdo má z Hlubších
        // síní i Dvojznak, přeskočí s jedním glyfem i oktávu a jde rovnou na otázky (HD-04).
        id: 'V-1',
        title: 'Oktáva',
        kind: 'inscription',
        config: {
          bits: 8,
          radix: 16,
          tasks: [
            { dir: 'read', value: 0x2c },
            { dir: 'write', value: 0xa7 },
            { dir: 'read', value: 0x39 },
          ],
        },
        generate: genV1Octave,
        presentation: {
          task: 'Přečti oktávu jako dva glyfy a nastav je na kotoučích.',
          writeTask: 'Rozsviť oktávu podle dvou glyfů, které žádá nápis.',
          showDigits: true,
          showSum: false,
          sizes: 'equal',
          ledger: true,
          knownBoard: { kodex: 'dvojznak' },
          writeHints: [
            'Levý glyf patří levé čtveřici krystalů (bitů), pravý pravé.',
            'Čti glyf po stranách: horní 8, pravá 4, dolní 2, levá 1. Krystaly čtveřice mají zleva tytéž váhy.',
          ],
        },
        hints: [
          'Rozděl osm krystalů (bitů) na dvě čtveřice. Každá je jeden glyf.',
          'Levá čtveřice patří na levý kotouč, pravá na pravý. Každou čti zvlášť: 8, 4, 2, 1.',
        ],
        echo: {
          intro: ['Osm krystalů je oktáva (bajt). Lumenité ji psali dvěma glyfy: levá čtveřice, pravá čtveřice.'],
          step: { 0: 'Dva glyfy, jedna oktáva.' },
          wrong: 'Kotouče nezapadly. Porovnej obě kombinace.',
          complete: 'Osm krystalů, a stačily na ně dva glyfy. Krystalům je to jedno, oku ne.',
          solved: [],
        },
        quiz: [qSixteen, qByteHex],
      },
    ],
    kodex: 'glyf',
  },
  {
    id: 'V-2',
    title: 'Kniha znaků',
    kind: 'mixed',
    echo: {
      intro: ['Tady se Lumenité dohodli, která oktáva je které písmeno.'],
      solved: [
        'Písmeno je číslo, na kterém se lidé dohodli. Dnešní kniha znaků se jmenuje ASCII.',
        'Stejná oktáva může být číslo, nebo písmeno. Krystaly samy to neřeknou.',
      ],
      skill: 'Zapsáno bez jediného překlepu.',
    },
    parts: [
      {
        // Čtení slova: kotouče vyberou řádek a sloupec, písmeno ukáže kniha. ECHO = 45 43 48 4F, řádek zůstává,
        // kotouče proto mezi znaky zůstanou, jak jsou. Jméno Echa z I-0 tím přeloží i hráč základní cesty.
        id: 'V-2',
        title: 'Čtení',
        kind: 'inscription',
        config: bookRead('ECHO'),
        presentation: {
          task: 'Přečti oktávu jako dva glyfy. Levý vybere v knize řádek, pravý sloupec.',
          showDigits: true,
          showSum: false,
          sizes: 'equal',
          ledger: false,
        },
        hints: [
          'Levá čtveřice je řádek knihy, pravá čtveřice sloupec.',
          'Čti každou čtveřici zvlášť vahami 8, 4, 2, 1. Kniha ti ukáže, na který znak kotouče míří.',
        ],
        echo: {
          intro: ['Přečti slovo, které svítí ve stěně. Je krátké a dobře ho znám.'],
          step: {
            0: 'E. V knize stojí v řádku 4 a sloupci 5.',
            1: 'Řádek zůstal, změnil se jen sloupec.',
          },
          solved: ['Čtyři čísla z knihy a je z nich mé jméno.'],
        },
      },
      {
        id: 'V-2',
        title: 'Zápis',
        kind: 'inscription',
        config: bookWrite('K7'),
        generate: genV2Write,
        presentation: {
          task: 'Najdi znak v knize a rozsviť jeho oktávu.',
          writeTask: 'Najdi znak v knize a rozsviť jeho oktávu.',
          showDigits: true,
          showSum: false,
          sizes: 'equal',
          ledger: false,
        },
        hints: [
          'Najdi znak v knize. Vlevo od něj je levý glyf, nad ním pravý.',
          'Řádek rozsviť v levé čtveřici, sloupec v pravé. Kniha ukazuje, na který znak krystaly právě míří.',
        ],
        echo: {
          intro: ['Teď piš ty. Každá police má značku: písmeno a číslici.'],
          step: { 0: 'Číslice jsou také znaky. Všechny stojí v řádku 3.' },
          solved: ['Číslice na značce je znak, ne číslo. Třeba sedmička stojí v knize pod 37: řádek 3, sloupec 7.'],
        },
      },
      {
        // Zvrat: velké a malé písmeno se liší jediným krystalem. Svítí velké písmeno, vyjít má malé, a pak obráceně.
        id: 'V-2',
        title: 'Velká a malá',
        kind: 'inscription',
        config: bookFlip('h', 'E'),
        presentation: {
          task: 'Změň písmeno jediným dotekem.',
          writeTask: 'Ve stěně svítí jiná velikost téhož písmene. Změň ji na tu, kterou žádá nápis, jediným dotekem.',
          showDigits: true,
          showSum: false,
          sizes: 'equal',
          ledger: false,
        },
        hints: [
          'Najdi v knize velké písmeno a stejné malé. Co mají společné a co ne?',
          'Sloupec je stejný, liší se jen řádek. Porovnej levé glyfy: kterou stranu má jeden navíc?',
        ],
        echo: {
          intro: ['Velká písmena křičí. Ztiš tohle, stačí jediný dotek.'],
          step: { 0: 'Jediný krystal, třetí zleva. A teď naopak: mé jméno začíná velkým písmenem.' },
          complete: 'Tentýž krystal, a písmeno zase vyrostlo. Díky.',
          solved: [],
        },
        quiz: [qCaseCrystal, qNoHooks],
      },
    ],
    kodex: 'kniha',
  },
  {
    id: 'V-3',
    title: 'Barvy světla',
    kind: 'mixed',
    echo: {
      intro: ['Na každou barvu stačila Lumenitům tři světla: červené, zelené a modré. Každé umí svítit slabě i silně.'],
      solved: [
        'Barva jsou tři čísla, dnes se tomu říká RGB. I tohle je jen dohoda.',
        'Stejné tři oktávy by jinde mohly být tři písmena.',
      ],
      skill: 'Každá barva na první namíchání.',
    },
    parts: [
      {
        id: 'V-3',
        title: 'Tip',
        kind: 'mosaic',
        config: { tasks: [tipTask(0xff8800, [0x00ff88, 0xff0000], 1)] },
        generate: genV3Tip,
        presentation: board('Podle kódu poznej barvu.'),
        hints: [
          'Rozděl kód na tři oktávy (bajty) po dvou glyfech. První je červená, druhá zelená, třetí modrá.',
          '00 je nic, 88 zhruba půl a FF naplno. Najdi kartu, která sedí ve všech třech.',
        ],
        echo: {
          intro: ['Každé světlo má svou oktávu, tedy dva glyfy. Zkus barvu uhodnout, než ji uvidíš.'],
          solved: ['Nejdřív červená, pak zelená, nakonec modrá. Teď barvu namíchej.'],
        },
      },
      {
        // Dvakrát okem podle dlaždice, potřetí jen podle slov. Nápovědy platí pro slova; k dlaždici má
        // vlastní hra (taskHints), protože druhá z nich říká vylosovanou barvu slovy (HD-17).
        id: 'V-3',
        title: 'Míchání',
        kind: 'mosaic',
        config: { tasks: [mixTask(0xffff00), mixTask(0x0088ff), mixTask(0xcc4400, true)] },
        generate: genV3Mix,
        presentation: board('Namíchej barvu třemi světly.'),
        hints: [
          'Každé světlo má vlastní dva kotouče. Pod nimi je tabulka: nic je 00, naplno FF.',
          'Nastav světla jedno po druhém: přečti, jak má být silné, a najdi k tomu dvojici glyfů.',
        ],
        echo: {
          intro: ['Tři světla se skládají přes sebe. Kde žádné nesvítí, je stín.'],
          step: {
            0: 'Žlutá! Červené a zelené světlo dají dohromady žluté.',
            1: 'Pastelkami by barva ztmavla. Světla se ale sčítají.',
          },
          complete: 'Jen podle slov, a barva sedí. Takhle ji skládá každá obrazovka.',
          solved: [],
        },
        quiz: [qColorCount, qYellow],
      },
    ],
    kodex: 'barvy',
  },
  {
    id: 'V-4',
    title: 'Obrazy ze světla',
    kind: 'mixed',
    echo: {
      intro: ['Lumenité kreslili do mřížky, jen celými čtverečky.'],
      solved: [
        'Mezi čtverečky nic není. Obraz se světu jen přibližuje.',
        'A za každé přiblížení se platí místem na polici.',
      ],
      skill: 'Na polici nezbylo místo nazmar.',
    },
    parts: [
      {
        id: 'V-4',
        title: 'Mřížka',
        kind: 'mosaic',
        config: { tasks: [drawLetter('A'), firstSize()] },
        generate: genV4Draw,
        presentation: board('Nakresli obraz podle glyfů.'),
        hints: [
          'Levý glyf jsou čtyři body vlevo, pravý čtyři body vpravo.',
          'Přepiš glyf na čtyři krystaly, třeba 4 je 0100. Kde je jednička, tam bod svítí.',
        ],
        echo: {
          intro: ['Horní polovina se zachovala. Dolní zbyla jen v glyfech.'],
          step: { 0: 'Písmeno. Tentokrát ne jako číslo z knihy, ale jako obraz.' },
          solved: ['Osm oktáv za jedno písmeno. V knize mu stačila jediná.'],
        },
      },
      {
        id: 'V-4',
        title: 'Zjemnění',
        kind: 'mosaic',
        config: { tasks: [finerSize(), pictureShelf('runa', 32)] },
        generate: genV4Finer,
        presentation: board('Zvol mřížku a odstíny, aby se obraz vešel.'),
        hints: [
          'Počítej krystaly (bity): kolik je bodů a kolik krystalů má jeden bod.',
          'Porovnej záznam s předlohou. Ztrácejí se tenké čáry, nebo chybějí přechody?',
        ],
        echo: {
          intro: ['Obraz jde zjemnit. Police ale není nekonečná.'],
          step: { 0: 'Dvakrát jemnější, čtyřikrát větší. S tím se musí počítat.' },
          solved: ['Tenké čáry potřebují jemnou mřížku, tedy vysoké rozlišení. Víc než světlo a stín nechtějí.'],
        },
      },
      {
        id: 'V-4',
        title: 'Dvě cesty',
        kind: 'mosaic',
        config: { tasks: [pictureShelf('mesic', 32), pictureShelf('brana', 128, true), pictureShelf('usvit', 128, true)] },
        generate: genV4Shelves,
        presentation: board('Pro každý obraz vyber cestu, která ho ukáže nejvěrněji a vejde se.'),
        hints: [
          'Podívej se na předlohu: jsou v ní hlavně ostré hrany, nebo přechody?',
          'Hrany chtějí víc bodů (rozlišení), přechody víc krystalů na bod (barevnou hloubku). Obojí naráz se na polici nevejde.',
        ],
        echo: {
          intro: ['Stejná police, jiný obraz. Bude mu stačit totéž?'],
          step: {
            0: 'Mlha nemá hrany. Místo bodů chtěla odstíny.',
            1: 'Teď už velikost odhaduješ předem. Tak plánovali i Lumenité.',
          },
          complete: 'Police je přesně plná a světlo se rozlévá beze švů. Tenhle obraz chtěl odstíny.',
          solved: [],
        },
        quiz: [qBands],
      },
    ],
    kodex: 'obraz',
  },
  {
    id: 'V-5',
    title: 'Hlas v číslech',
    kind: 'mixed',
    echo: {
      intro: ['Hlas je vlna a vlnu jde změřit.'],
      solved: [
        'Mezi měřeními nic není. Srdce si vlnu domyslí.',
        'Čím hustší a jemnější měření, tím věrnější hlas a tím plnější police.',
      ],
      skill: 'Každá výška sedí. Srdce poznalo hlas hned.',
    },
    parts: [
      {
        id: 'V-5',
        title: 'Měření',
        kind: 'mosaic',
        config: { tasks: [waveLevels({ cycles: 2, amp: 0.9, phase: 0.125 })] },
        generate: genV5Measure,
        presentation: board('Změř vlnu a pusť zápis Srdci.'),
        hints: [
          'Měří se jen uprostřed každého sloupce. Co je mezi měřeními (vzorky), zápis nezachytí.',
          'Najdi, kde vlna protíná střed sloupce, a nastav tam značku.',
        ],
        echo: {
          intro: ['Osm měření, každé třemi krystaly. Nastav výšky a pusť zápis Srdci.'],
          wrong: 'Srdce se zadrhlo. Některá výška nesedí na vlně.',
          solved: ['Slyšíš? Osm čísel a zní to skoro jako hlas.'],
        },
      },
      {
        id: 'V-5',
        title: 'Kolik měřit',
        kind: 'mosaic',
        config: { tasks: [aliasTask(6), soundShelf({ cycles: 9, amp: 1, phase: 0 }), soundShelf({ cycles: 2, amp: 0.9, phase: 0 })] },
        generate: genV5Shelf,
        presentation: board('Zvol, kolikrát hlas změřit a jak jemně.'),
        // Nápovědy polic; tip před nimi má vlastní.
        hints: [
          'Podívej se, kolikrát vlna kmitne. Kolik měření (vzorků) potřebuje, aby nezněla hlouběji?',
          'Každý kmit chce víc než dvě měření. Teprve místo, které pak na polici zbude, patří jemným výškám.',
        ],
        echo: {
          intro: ['Rychlejší vlna, vyšší tón. Co se stane, když kmitá rychleji, než ji stíháš měřit?'],
          step: {
            0: 'Z vysokého tónu zbyl hluboký. Zápis lže a nikdo to nepozná.',
            1: 'Víc než dvě měření na každý kmit, i když hrubá. Pod tím by rychlá vlna zněla falešně.',
          },
          solved: ['Pomalé vlně stačí měřit méně, zato jemně.'],
        },
      },
      {
        id: 'V-5',
        title: 'Zápis',
        kind: 'mosaic',
        config: { tasks: [glyphLevels({ cycles: 1, amp: 1, phase: 0.125 })] },
        generate: genV5Glyphs,
        presentation: board('Podle glyfů nastav vlnu a pusť ji Srdci.'),
        hints: [
          'Každý glyf patří jednomu sloupci, zleva doprava.',
          'Glyf přečti jako číslo: A je 10, F je 15. Tak vysoko patří značka.',
        ],
        echo: {
          intro: ['Tenhle hlas nikdo neslyšel celé věky. Zbyly z něj jen glyfy.'],
          wrong: 'Srdce se zadrhlo. Některá výška nesedí s glyfem.',
          complete: 'Po celých věkách zase zní. A Srdce mu odpovědělo: jeden úder.',
          solved: [],
        },
        quiz: [qSampling, qPhone],
      },
    ],
    kodex: 'hlas',
  },
  {
    id: 'V-6',
    title: 'Krátký zápis',
    kind: 'mixed',
    echo: {
      intro: ['Police byly plné a Lumenité museli šetřit.'],
      solved: [
        'Zkrátit zápis jde bez ztráty. Co se jednou zahodí, už se nevrátí.',
        'Kdo ztrátový obraz upraví a znovu uloží, pokaždé o kousek přijde. Kopírování mu neublíží.',
      ],
      skill: 'Ani jeden krystal navíc.',
    },
    parts: [
      {
        id: 'V-6',
        title: 'Zkrátit',
        kind: 'mosaic',
        config: { tasks: [runsTask([5, 8, 3]), unpackTask([[3, 2, 3], [2, 4, 2], [2, 4, 2], [3, 2, 3]])] },
        generate: genV6Runs,
        presentation: board('Zapiš řadu krátce, pak podle krátkého zápisu vrať obraz.'),
        hints: [
          'Úsek je řada stejných bodů za sebou. Nový začíná tam, kde se stín změní ve světlo nebo naopak.',
          'Jdi zleva a počítej body v každém úseku. Řada pod předlohou ukazuje, co tvůj zápis dá.',
        ],
        echo: {
          intro: ['Místo „stín, stín, stín, stín, stín“ stačí říct: pět stínů.'],
          step: { 0: 'Dvanáct krystalů místo šestnácti a nic nechybí.' },
          wrong: 'Zápis dá jinou řadu. Porovnej obě pod sebou.',
          solved: ['Obraz je zpátky, bod po bodu. Takovému zkrácení se dnes říká bezztrátová komprese.'],
        },
      },
      {
        id: 'V-6',
        title: 'Zahodit',
        kind: 'mosaic',
        config: { tasks: [longerTask([[6, 10], [4, 7, 5]], 2), messageTask(), colorShelf()] },
        generate: genV6Longer,
        presentation: board('Rozhodni, kdy zkrátit a kdy zahodit.'),
        // Nápovědy první úlohy; zpráva a barevný obraz mají vlastní.
        hints: [
          'Krátký zápis šetří jen tam, kde se něco opakuje.',
          'Spočítej v každé řadě úseky. Bez zkrácení má řada šestnáct krystalů, krátce čtyři za každý úsek.',
        ],
        echo: {
          intro: ['Někdy zkrácení nestačí. Pak je potřeba vybrat, co zahodit.'],
          step: {
            0: 'Šachovnice se zkrátit nedá. Nic se v ní neopakuje za sebou.',
            1: 'Ve slovech se nezahazuje nic.',
          },
          complete: 'Jas zůstal, jen barva zhrubla, a oko to sotva pozná. To je ztrátová komprese.',
          solved: [],
        },
        quiz: [qZip],
      },
    ],
    kodex: 'kratky',
  },
  {
    id: 'V-7',
    title: 'Poslední zpráva',
    kind: 'mixed',
    echo: {
      intro: ['Nejhlubší police Archivu. Leží v ní zpráva, kterou ještě nikdo nečetl.'],
      solved: [
        'Srdce se nerozbilo. Došla mu píseň a nikdo už nezapsal další.',
        'Ticho. Věky ticha. Tak zněla má první slova a Kodex ti je teď přeloží.',
      ],
      skill: 'Zpráva, obraz i hlas bez jediné chyby.',
    },
    parts: [
      {
        // Začátek slova už svítí a hráč čte poslední čtyři písmena (HD-04). Malá písmena stojí ve dvou řádcích
        // knihy (6 a 7), v Čtení V-2 zůstával jeden.
        id: 'V-7',
        title: 'Zpráva',
        kind: 'inscription',
        config: bookTail(tr('Zpivej'), 4),
        presentation: {
          task: 'Přečti poslední slovo Lumenitů. Každá oktáva je jeden znak z knihy.',
          showDigits: true,
          showSum: false,
          sizes: 'equal',
          ledger: false,
        },
        hints: [
          'Levá čtveřice je řádek knihy, pravá čtveřice sloupec. Malá písmena stojí v řádcích 6 a 7.',
          'Čti každou čtveřici zvlášť vahami 8, 4, 2, 1. Kniha ti ukáže, na který znak kotouče míří.',
        ],
        echo: {
          intro: ['První část zprávy je slovo. Začátek už svítí.'],
          step: { 0: 'Zbytek slova je malými písmeny.' },
          wrong: 'Kotouče nezapadly. Porovnej obě kombinace.',
          solved: ['Zpívej. Čárku kniha nezná, ale slovo poznáš i bez ní.'],
        },
      },
      {
        id: 'V-7',
        title: 'Obraz',
        kind: 'mosaic',
        config: { tasks: [paintPicture('srdce')] },
        generate: genV7Picture,
        presentation: board('Dokresli obraz se čtyřmi barvami.'),
        hints: [
          'Glyf jsou čtyři krystaly, a tedy dva body. Levá dvojice krystalů patří levému bodu.',
          'Rozepiš glyf na krystaly a rozděl je na dvojice. Barvu dvojice najdeš pod obrazem.',
        ],
        echo: {
          intro: ['Druhá část je obraz. Čtyři barvy, na každý bod dva krystaly.'],
          // Věta o srdci patří k úloze se srdcem: po ukázce kroku přijde na konec části ještě jiný obraz (HD-21).
          step: { 0: 'Tohle chtěli, aby po nich zůstalo.' },
          solved: ['Na celý obraz stačilo šestnáct oktáv (bajtů).'],
        },
      },
      {
        id: 'V-7',
        title: 'Hlas',
        kind: 'mosaic',
        config: { tasks: [glyphLevels({ cycles: 2, amp: 0.9, phase: 0.0625 }, VOICE_SAY), hiddenSound({ cycles: 9, amp: 1, phase: 0 })] },
        generate: genV7Voice,
        presentation: board('Podle glyfů nastav vlnu a hlas ulož na polici.'),
        hints: [
          'Každý glyf patří jednomu sloupci, zleva doprava. A je 10, F je 15.',
          'U police počítej: počet měření krát krystalů na měření, děleno osmi. Každý kmit chce víc než dvě měření.',
        ],
        echo: {
          intro: ['Třetí část je hlas. Zní mi povědomě.'],
          step: { 0: 'Srdce ten hlas zná. Jeden úder, a zase ticho.' },
          solved: ['Hlas je na polici.'],
        },
      },
      {
        id: 'V-7',
        title: 'Uložení',
        kind: 'mosaic',
        config: { tasks: [flippedCrystal(), lastShelf(LAST_SIZES[0])] },
        generate: genV7Shelf,
        presentation: board('Ulož zprávu, obraz i hlas tak, aby se vešly a nic důležitého nechybělo.'),
        hints: [
          'Ptej se, co se musí vrátit přesně a co oko nebo ucho nepozná.',
          'Sečti oktávy u každé možnosti a porovnej je s policí. Pak se ptej, co záznam ztratí.',
        ],
        echo: {
          intro: ['Zbývá uložit všechno tak, aby to našel i ten, kdo přijde po nás.'],
          step: { 0: 'Jediný krystal a ze slova je jiné slovo.' },
          complete: 'Všechno leží na svém místě a zpráva nepřišla ani o písmeno.',
          solved: [],
        },
        quiz: [qAgreement],
      },
    ],
    kodex: 'archiv',
  },

  // ───────────── Hlubší síně: zápis se dá ochránit, zkrátit a najít ─────────────
  {
    id: 'V-8',
    title: 'Hlídač',
    kind: 'healer',
    config: { tasks: [guardLetter('C'), guardLetter('A'), guardLetter('E'), sortOctaves('KODY', [null, 3, null, 6]), sortOctaves('HLAS', [0, null, 5, 2])] },
    generate: genV8,
    presentation: board('Nastav hlídače a pak poznej poškozené oktávy.'),
    hints: [
      'Písmeno v knize potřebuje jen sedm krystalů. Osmý, hlídač (paritní bit), dohlíží, aby jich v oktávě svítil sudý počet.',
      'Spočítej, kolik krystalů svítí. Na váhách nezáleží, jen na počtu.',
    ],
    echo: {
      intro: ['Hlubší síně Archivu. Krystaly praskají a pak lžou.', 'Lumenité proto nechávali osmý krystal hlídat.'],
      step: {
        0: 'Světel byl lichý počet, hlídač ho doplnil na sudý.',
        1: 'Počet už sudý byl, a tak hlídač mlčel.',
        3: 'Poškozenou oktávu poznáš, i když nevíš, co v ní stálo.',
      },
      wrong: 'Někde zůstal lichý počet světel. Spočítej je i s hlídačem.',
      complete: 'Každou prasklinu prozradil lichý počet světel. Stačil na to jediný krystal.',
      solved: ['Hlídači se dnes říká paritní bit.', 'Že něco prasklo, pozná. Kde přesně, ale neví.'],
      skill: 'Každá oktáva napoprvé.',
    },
    quiz: [qTwoCracks, qOddOctave],
    kodex: 'hlidac',
  },
  {
    id: 'V-9',
    title: 'Kříž hlídačů',
    kind: 'healer',
    config: {
      tasks: [
        findCrack('cross', SMALL_PICTURES.ram, 6),
        findCrack('cross', [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0], 9),
        findCrack('cross', [0, 1, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 0, 0], 3, true),
      ],
    },
    generate: genV9,
    presentation: board('Najdi převrácený krystal podle hlídačů řádků a sloupců.'),
    hints: [
      'Jeden hlídač (paritní bit) řekne řádek, druhý sloupec.',
      'Najdi řádek a sloupec s lichým počtem světel. Který krystal leží v obou?',
    ],
    echo: {
      intro: ['Jeden hlídač ví, že je něco špatně. Dva už vědí i kde.'],
      step: {
        0: 'Tady by chybu poznalo i oko. Příště ne.',
        1: 'Vzor nic neznamenal, a přesto je opravený.',
      },
      complete: 'Nikdo se neozval, a přesto je krystal zpátky. Stačilo počítat světla.',
      solved: ['Kdo ví, který krystal lže, umí ho i opravit: stačí ho převrátit.', 'Krystal zná jen dva stavy.'],
      skill: 'Každá prasklina na první dotek.',
    },
    quiz: [qOnlyRow, qCrossGuards],
    kodex: 'kriz',
  },
  {
    id: 'V-10',
    title: 'Tři kruhy',
    kind: 'healer',
    config: {
      tasks: [
        guardCircles(0b1011),
        guardCircles(0b0110),
        findCrack('circles', circleData(0b1101), 4),
        findCrack('circles', circleData(0b0101), 1),
        findCrack('circles', circleData(0b1110), 5, true),
      ],
    },
    generate: genV10,
    presentation: board('Nastav hlídače kruhů a pak podle nich najdi převrácený krystal.'),
    hints: [
      'Krystaly zprávy leží vždy aspoň ve dvou kruzích, hlídač jen v jednom.',
      'Který krystal leží právě v těch kruzích, které mají lichý počet? Čísla kruhů zkus sečíst.',
    ],
    echo: {
      intro: ['Tři hlídači a čtyři krystaly zprávy. Kříž by na ně chtěl čtyři.'],
      step: {
        1: 'Každý krystal má jinou sadu kruhů. Podle ní ho poznáš.',
        2: 'Sečti čísla kruhů, které se ozvaly. Vyjde místo.',
        3: 'Ozval se jediný kruh. Lhal hlídač a zpráva byla v pořádku.',
      },
      wrong: 'V některém kruhu zůstal lichý počet světel.',
      complete: 'Kruhy mlčely a součet přesto ukázal na to pravé místo.',
      solved: ['Hlídači stojí na místech 1, 2 a 4. Jsou to váhy a jejich součet ukáže na prasklinu.', 'Takhle si záznam opraví chybu bez pomoci. Dnes se tomu říká Hammingův kód.'],
      skill: 'Kruhy sečtené bez jediné chyby.',
    },
    quiz: [qFifteen, qSyndrome],
    kodex: 'kruhy',
  },
  {
    id: 'V-11',
    title: 'Háčky a čárky',
    kind: 'mixed',
    echo: {
      intro: ['Písmena s háčkem a čárkou se do první knihy nevešla, a tak Lumenité napsali další.'],
      solved: ['Kniha stačí jedna, když umí odkázat na jinou.', 'Rozsypaný text nebývá poškozený. Jen ho někdo čte jinou knihou, dnes se řekne jiným kódováním.'],
      skill: 'Každá oktáva z té správné knihy.',
    },
    parts: [
      {
        id: 'V-11',
        title: 'Čtení',
        kind: 'inscription',
        config: utfRead(tr('kůň')),
        generate: genV11Read,
        presentation: {
          task: 'Přečti slovo po oktávách. Glyfy C3, C4 a C5 nejsou znaky: posílají do další knihy.',
          showDigits: true,
          showSum: false,
          sizes: 'equal',
          ledger: false,
          bookHints: {
            place: [
              'Po odkazu se otevře další kniha. Její řádky začínají glyfy 8, 9, A a B.',
              'Čti každou čtveřici zvlášť vahami 8, 4, 2, 1. Kniha ti ukáže, na který znak kotouče míří.',
            ],
          },
        },
        hints: [
          'Levá čtveřice je řádek knihy, pravá sloupec. V řádku C stojí odkazy na další knihy.',
          'Čti každou čtveřici zvlášť vahami 8, 4, 2, 1. Kniha ti ukáže, na který znak kotouče míří.',
        ],
        echo: {
          intro: ['Obyčejné písmeno má pořád jednu oktávu. Písmeno s háčkem nebo čárkou dvě.'],
          step: {
            0: 'Tohle písmeno zná i první kniha. Další už ne.',
            1: 'Odkaz. Které je to písmeno, řekne až další oktáva.',
            2: 'Dvě oktávy, jedno písmeno.',
          },
          solved: ['Tři písmena, pět oktáv.'],
        },
      },
      {
        id: 'V-11',
        title: 'Zápis',
        kind: 'inscription',
        config: utfWrite(tr('č'), tr('ř')),
        generate: genV11Write,
        presentation: {
          task: 'Najdi v rejstříku knihu, ve které písmeno stojí, a rozsviť odkaz. Pak rozsviť místo písmene v té knize.',
          writeTask: 'Najdi v rejstříku knihu, ve které písmeno stojí, a rozsviť odkaz. Pak rozsviť místo písmene v té knize.',
          showDigits: true,
          showSum: false,
          sizes: 'equal',
          ledger: false,
          bookHints: { place: PLACE_HINTS },
        },
        hints: [
          'Rejstřík pod knihou říká, ve které knize písmeno najdeš. Nejdřív zapiš její číslo.',
          'První oktáva je číslo knihy, druhá místo v ní. Řádek patří do levé čtveřice, sloupec do pravé.',
        ],
        echo: {
          intro: ['Teď piš ty. Každé písmeno je odkaz a místo.'],
          step: { 0: 'Odkaz svítí a kniha se otevřela.' },
          solved: ['Obě písmena jsou zapsaná.'],
        },
      },
      {
        id: 'V-11',
        title: 'Jiná kniha',
        kind: 'mosaic',
        config: { tasks: [garbledWhy(GARBLED[0][1]), garbledBook(GARBLED[0][1], GARBLED[0][0])] },
        generate: genV11Garbled,
        presentation: board('Zjisti, co se stalo se zprávou, a vyber knihu, kterou ji číst.'),
        hints: [
          'Která písmena jsou rozbitá a která ne?',
          'Porovnej, kolik znaků stojí místo jednoho písmene s háčkem. Kolik má takové písmeno oktáv?',
        ],
        echo: {
          intro: ['Tahle zpráva ležela vedle. Vypadá rozbitě.'],
          step: { 0: 'Oktávy jsou celé. Jen dohoda byla jiná.' },
          complete: 'Slova jsou zpátky a nezměnila se ani jediná oktáva.',
          solved: [],
        },
        quiz: [qUtfSize, qEmoji],
      },
    ],
    kodex: 'hacky',
  },
  {
    id: 'V-12',
    title: 'Krátké pro časté',
    kind: 'mosaic',
    config: {
      tasks: [
        decodeWord(tr('AKRT'), tr('KARTA'), true),
        decodeWord(tr('AKLSO'), tr('SKALA')),
        plantTree('EAKX', [9, 5, 3, 1], [3, 1, 2, 0]),
        plantTree('EATMF', [12, 7, 4, 2, 1], [4, 2, 1, 3, 0], true),
      ],
    },
    generate: genV12,
    presentation: board('Přečti zprávu podle stromu a pak na strom rozmísti písmena.'),
    hints: [
      'Písmena sedí jen na koncích cest. Jakmile k nějakému dojdeš, začni znovu od kořene.',
      'Každé písmeno zabere tolik krystalů, kolik má cesta k němu, a to pokaždé, když ve zprávě je. Které má mít cestu nejkratší?',
    ],
    echo: {
      intro: ['Kniha dává každému písmenu osm krystalů. Častému i tomu, které nikdo nepíše.', 'Lumenité uměli i strom.'],
      step: {
        0: 'Mezery nejsou potřeba. Konec cesty je konec písmene.',
        1: 'Teď strom osaď. Ve zprávě se některá písmena opakují víc než jiná.',
        2: 'Častá písmena blízko, vzácná daleko.',
      },
      wrong: 'Zpráva může být kratší. Které časté písmeno má dlouhou cestu?',
      complete: 'Kratší už tahle zpráva nebude. A nechybí v ní ani písmeno.',
      solved: ['Nic se nezahodilo a zpráva je kratší než v knize.', 'Vzácné písmeno si připlatí, časté ušetří. Dnes se tomu říká Huffmanův kód.'],
      skill: 'Každé písmeno na svém místě.',
    },
    quiz: [qCodeLength, qNoSpaces],
    kodex: 'caste',
  },
  {
    id: 'V-13',
    title: 'Kolik se vejde?',
    kind: 'mosaic',
    config: { tasks: [estimateTask('fotky', 512, 0, 2), estimateTask('hudba', 32, 1, 1), estimateTask('text', 1, 2, 2)] },
    generate: genV13,
    presentation: board('Odhadni, kolik se vejde na disk. Nejdřív vyber, z čeho vycházíš.'),
    hints: [
      'Bez základu je odhad jen hádání. Kolik zabere jeden kus?',
      'Převeď disk na stejnou jednotku, jakou má jeden kus, a vyděl. Každý krok jednotek je tisíc.',
    ],
    echo: {
      intro: ['Police Lumenitů měly desítky oktáv. Ty vaše jich mají miliardy.', 'Tisíc oktáv je kilobajt, tisíc kilobajtů megabajt, tisíc megabajtů gigabajt.'],
      step: { 0: 'Přesně to nesedí a nemá. Stačí, aby seděl řád.', 1: 'Nejdřív jeden kus, potom dělení.' },
      wrong: 'Začni od jednoho kusu: kolik asi zabere?',
      complete: 'Tři odhady a u každého víš proč.',
      solved: ['Odhad se dá obhájit, hádání ne.', 'Text je proti obrazu skoro nic.'],
      skill: 'Každý odhad hned napoprvé.',
    },
    quiz: [qCdMinutes, qGuess],
    kodex: 'odhad',
  },
  {
    id: 'V-14',
    title: 'Police Archivu',
    kind: 'mosaic',
    config: { tasks: [walkShelves(seeded(14), tr('SVIT')), walkShelves(seeded(41), tr('RUNA'), 2), insertTask(seeded(4), INSERTS[0], 0)] },
    generate: genV14,
    presentation: board('Jdi z police na polici podle čísel, která na nich leží.'),
    hints: [
      'Číslo na mosazném štítku je adresa police. Číslo se šipkou, odkaz (ukazatel), je adresa té další.',
      'Najdi polici, která má na štítku stejné číslo, jaké leží na té, kde stojíš.',
    ],
    echo: {
      intro: ['Tady zpráva neleží pohromadě. Každé její písmeno je jinde.', 'Číslo už bylo znak i barva. Tady znamená místo.'],
      step: {
        0: 'Písmena ležela na přeskáčku. Pořadí drží čísla.',
        1: 'Některá police nenese nic než cestu dál. I to je užitečné.',
      },
      complete: 'Slovo má o písmeno víc a žádná police se nehnula.',
      solved: ['Odkazům se dnes říká ukazatele. Stačí přepsat jediný a pořadí je jiné.', 'Srdce čte svou píseň police za policí. Ale i jemu může číslo říct, kam skočit.'],
      skill: 'Ani jedna police navíc.',
    },
    quiz: [qAddress, qLoop],
    kodex: 'police',
  },
  {
    id: 'V-15',
    title: 'Velká brána Archivu',
    kind: 'mixed',
    echo: {
      intro: ['Za touhle bránou leží poslední záznam.', 'Adresa je poškozená, písmena rozházená a jméno chybí.'],
      solved: [
        'Zář byla poslední archivářka. Četla do krystalů, dokud Srdce tlouklo.',
        'Tenhle hlas je její. Já jsem to, co z něj zbylo.',
        'Záznam je opravený, zkrácený a na svém místě. Teď ho najde každý, kdo zná dohodu.',
      ],
      skill: 'Celý záznam bez jediné chyby.',
    },
    parts: [
      {
        id: 'V-15',
        title: 'Oprava',
        kind: 'healer',
        config: gateCircles([4, 2]),
        generate: genV15Circles,
        presentation: board('Oprav adresu záznamu podle hlídačů tří kruhů.'),
        hints: [
          'V každém kruhu má svítit sudý počet krystalů i s hlídačem (paritním bitem). Který kruh nesedí?',
          'Čísla kruhů, které nesedí, dají v součtu místo převráceného krystalu.',
        ],
        echo: {
          intro: ['Nejdřív adresa. Dva glyfy a v každém jedna prasklina.'],
          step: { 0: 'Levý glyf je celý.', 1: '5C. Tam cesta začíná.' },
          solved: ['Adresa je opravená.'],
        },
      },
      {
        id: 'V-15',
        title: 'Cesta',
        kind: 'mosaic',
        config: gateWalk(seeded(15)),
        generate: gateWalk,
        presentation: board('Od opravené adresy jdi po policích a přečti slovo.'),
        hints: [
          'Číslo na štítku je adresa police, odkaz se šipkou (ukazatel) je adresa té další.',
          'Na některých policích písmeno není. Jdi po odkazu dál.',
        ],
        echo: {
          intro: ['Některé police už nenesou nic než odkaz.'],
          solved: ['Hlas. Tady celou dobu ležel.'],
        },
      },
      {
        id: 'V-15',
        title: 'Jméno',
        kind: 'inscription',
        config: utfWrite(tr('Zář')),
        presentation: {
          task: 'Na záznamu chybí jméno. Zapiš ho i s čárkou a háčkem.',
          writeTask: 'Na záznamu chybí jméno. Zapiš ho i s čárkou a háčkem.',
          showDigits: true,
          showSum: false,
          sizes: 'equal',
          ledger: false,
          bookHints: {
            plain: [
              'Písmeno bez háčku a čárky stojí v první knize a stačí mu jediná oktáva.',
              'Najdi znak v knize. Vlevo od něj je levý glyf, nad ním pravý.',
            ],
            place: PLACE_HINTS,
          },
        },
        hints: [
          'Písmeno s čárkou nebo háčkem má dvě oktávy: odkaz na knihu a místo v ní.',
          'V rejstříku najdi knihu písmene a rozsviť její číslo. Pak v ní najdi řádek a sloupec.',
        ],
        echo: {
          intro: ['Ke každému hlasu patří jméno. Tohle v první knize celé nenajdeš.'],
          step: { 0: 'Velké Z.', 2: 'Čárka je na místě.' },
          solved: ['Zář.'],
        },
      },
      {
        id: 'V-15',
        title: 'Poslední slovo',
        kind: 'mosaic',
        config: gateTree(tr('EMSJ'), plantTree('EAKPG', [11, 8, 5, 2, 1], [4, 1, 3, 0, 2], true)),
        generate: genV15Tree,
        presentation: board('Osaď strom, aby byl záznam krátký, a přečti jeho poslední slovo.'),
        hints: [
          'Časté písmeno patří na krátkou cestu, vzácné na dlouhou.',
          'Při čtení začni u kořene, stín vede vlevo a světlo vpravo. Za každým písmenem začni znovu.',
        ],
        echo: {
          intro: ['Záznam je dlouhý a police krátká. Osaď strom.'],
          step: { 0: 'Vešel se. Zbývá poslední slovo.', 1: 'Jsem. Poslední slovo posledního záznamu.' },
          wrong: 'Záznam může být kratší. Které časté písmeno má dlouhou cestu?',
          complete: 'Dál už v záznamu nic není.',
          solved: [],
        },
        quiz: [qOrder, qPointerName],
      },
    ],
    kodex: 'archiv-hloub',
  },
];

/** Patro V: Archiv Hlasů. Po něm přijde Finále (act6.ts). */
export const ACT_V: ActDef = {
  numeral: 'V',
  title: 'Archiv Hlasů',
  theme: 'Kódování',
  glyphBase: 64,
  levels,
  lore: 'Pod Hlubinou leží Archiv. Lumenité do něj ukládali zprávy, barvy, obrazy i hlasy, všechno světlem a stínem.',
  preview: 'Glyfy jako číslice, písmena a barvy jako čísla, obraz a zvuk z krystalů, krátký zápis a v Hlubších síních hlídači, kteří chybu najdou i opraví.',
  // Strážce schodů: základní cesta Hlubiny (docs/PATRO-V.md, kap. 6). Malý počtář, výhybka a rozdělovač
  // jsou to, na čem stojí Finále.
  review: [qHalfAdder, qMux, qDecoder],
};
