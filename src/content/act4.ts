/**
 * Obsah patra IV, Hlubina Strojů (obvody a paměť): sčítačky, porovnávač, výhybka, rozdělovač,
 * ozvěny, čítač, odčítačka, ALU a násobička. Komnaty s úlohami, zadáním, nápovědami, replikami Echa
 * a kvízy. Archetyp Dílna (core/puzzles/machine.ts); rozložení strojů je v machines.ts, losované
 * podoby zkoušek v generators4.ts. Texty hlídají src/tests/floor4*.test.ts, řešitelnost levels.test.ts.
 */
import type { Rune } from '../core/logic';
import { LIGHT, SHADOW } from '../core/puzzles/machine';
import {
  aluTask,
  compareHints,
  compareTask,
  decoderTask,
  genIV15Alu,
  genIV15Run,
  genIV7Adder,
  genIV7Compare,
  genIV7Route,
  muxTask,
  qChainSum,
  qCounter,
  qDecoder,
  qFullAdder,
  qHalfAdder,
  qMux,
  routeTasks,
  runTask,
  shiftTask,
  subtractHints,
  subtractTask,
} from './generators4';
import {
  chainTask,
  compare1,
  countScript,
  counter,
  fullAdder,
  fullTarget,
  gatedLatch,
  gatedScript,
  halfAdder,
  halfTarget,
  latchScript,
  multiplier,
  multiplyTarget,
  mux,
  register,
  singleFlip,
  srLatch,
} from './machines';
import { qAdd, qRead, qRuneByRule } from './quizzes';
import type { ActDef, LevelDef, Presentation } from './types';

/** Nabídka run pro prázdné kameny se dvěma vstupy. */
const TWO: Rune[] = ['and', 'or', 'xor'];
// Třetí nápověda u zkoumání a cílů není: ukázka kroku tu má vlastní větu (machineWords.moveStepWords, E4).

/** Prezentace Dílny: číslice 0/1, váhy u čísel a živé hodnoty čísel pod deskou. */
const bench = (task: string, more: Partial<Presentation> = {}): Presentation => ({
  task,
  showDigits: true,
  showSum: false,
  sizes: 'equal',
  ledger: false,
  showWeights: true,
  showValues: true,
  ...more,
});

// Stavby, na které úloha odkazuje dvakrát (stroj i deska zákona spočítaná z něj), stojí stranou.
const half1 = halfAdder('and', TWO);
const half2 = halfAdder(TWO, TWO);
// V kameni přenosu jen Pouto a Rozcestí: Výluka by tu prošla taky (dílčí přenosy nikdy nesvítí
// naráz) a Echo by pak mluvilo o Rozcestí, které na desce není.
const fullBuild = fullAdder({ s: TWO, c2: TWO, c: ['and', 'or'] });
const counterBuild = counter(
  [
    ['h2.S', 'h1.S', 'h0.S'],
    ['h2.S', 'h1.S', 'h0.S'],
    ['h2.S', 'h1.S', 'h0.S'],
  ],
  [SHADOW, LIGHT],
);
const mulBuild = multiplier(
  [
    ['p01', 'p10', 'p11'],
    ['p01', 'p10', 'p11'],
  ],
  [
    ['p11', 'p00', 'p10'],
    ['h1.P', 'h1.S', 'p01'],
  ],
);
/** Operace Voliče operace (ALU) v pořadí kódů 0–3. */
const OPS: Rune[] = ['and', 'or', 'xor', 'nand'];

/** Komnaty patra podle čísla: 0–7 základní cesta, 8–15 Hlubší síně. */
const levels: LevelDef[] = [
  // Nultá komnata patra: hotový stroj, který sčítá. Hráč jen zkouší krystaly a čte lampy.
  {
    id: 'IV-0',
    title: 'Stroj, který počítá',
    kind: 'machine',
    // Odečet pod deskou je nadepsaný jen „lampy“: „A + B“ by prozradilo, na co se Echo ptá.
    config: { tasks: [{ mode: 'explore', machine: { ...halfAdder(), numbers: [{ label: 'lampy', bits: ['l2', 'l1'] }] } }] },
    presentation: bench('Přepínej krystaly A a B a sleduj obě lampy. Vyzkoušej všechny čtyři kombinace.'),
    hints: [
      'Každým dotekem přepni jeden krystal a podívej se na obě lampy.',
      'Kombinace jsou čtyři: nic, jen A, jen B, obojí. Lampy mají váhy 2 a 1.',
    ],
    echo: {
      intro: [
        // Srdce zazní už na základní cestě (D2, H-IV-09): stroje patra k němu směřují.
        'Hlubina Strojů. Lumenité tu z run skládali stroje. Největší z nich, Srdce Observatoře, mlčí.',
        'Hotový stroj pak zabalili do jediného kamene. Říkali tomu {{abstrakce|soucastka}}.',
        'Tenhle má dvě lampy s vahami 2 a 1. Co asi dělá?',
      ],
      found: {
        2: 'Lampy ukazují číslo. Jaké, to řeknou váhy pod nimi.',
        4: 'Lampy pokaždé ukážou, kolik krystalů svítí.',
      },
      solved: ['Stroj sčítá. 1 + 1 = 10, jako v Síni Počtářů.', 'Runy umí počítat. Tady dole z nich poskládáš celé stroje.'],
      skill: 'Bez jediného zbytečného doteku.',
    },
  },
  {
    id: 'IV-1',
    // Lumenitské jméno z Kodexu: moderní „poloviční sčítačku“ řekne Echo až po vyřešení.
    title: 'Malý počtář',
    kind: 'machine',
    config: {
      tasks: [
        { mode: 'build', machine: half1, target: halfTarget(half1) },
        {
          mode: 'build',
          machine: half2,
          target: halfTarget(half2),
          say: 'Teď jsou prázdné oba kameny. Vlož do nich runy tak, aby lampy ukázaly součet A + B. Pak spusť Zkoušku.',
        },
      ],
    },
    presentation: bench('Vlož do prázdného kamene runu tak, aby lampy ukázaly součet A + B. Pak spusť Zkoušku.'),
    hints: [
      'Dotýkej se prázdného kamene: runy se v něm střídají. Přepínej A a B a sleduj lampy.',
      'Lampa 1 je nižší řád součtu: svítí, když svítí právě jeden krystal. Lampa 2 je přenos: svítí jen u 1 + 1.',
    ],
    echo: {
      intro: ['Teď stroj sestavíš z run.', 'Která runa dá nižší řád součtu? Vzpomeň na Zahradu.'],
      // Od patra IV mluví nápovědy, vysvětlení kvízů a závěry Echa oběma jmény (C4): runy hráč zná ze Zahrady.
      // „Nižší řád“ místo „spodní číslice“ jako v Kodexu Výluky (C6).
      step: {
        0: 'Výluka (XOR). Nižší řád je 1, jen když svítí právě jedno světlo.',
        1: 'Pouto (AND) dá přenos, Výluka (XOR) nižší řád.',
      },
      wrong: 'Lampy neukazují součet. Přepni krystaly podle desky a porovnej.',
      complete: 'Dvě runy a stroj umí sčítat.',
      solved: ['Výluka (XOR) a Pouto (AND) spolu sečtou dvě světla.', 'Moderní jméno je poloviční sčítačka.'],
      skill: 'Oba stroje napoprvé.',
    },
    quiz: [
      {
        question: 'Proč na nižší řád součtu nestačí Rozcestí?',
        options: ['U 1 + 1 by svítilo, dole má být 0', 'U 1 + 0 by mlčelo, dole má být 1', 'U 0 + 0 by svítilo, dole má být 0', 'Stačí, dá totéž co Výluka (XOR)'],
        why: [
          '',
          'U jednoho světla Rozcestí (OR) svítí, jak má. Splete se jen u 1 + 1.',
          'Bez světla Rozcestí (OR) mlčí, jak má. Splete se jen u 1 + 1.',
          'U 1 + 1 se liší: Rozcestí (OR) svítí, Výluka (XOR) zhasne. A dole má být 0.',
        ],
        correct: 0,
        hint: 'Zkus v duchu 1 + 1. Co by udělalo Rozcestí (OR) a co má ukázat lampa 1?',
        explain: '1 + 1 = 10₂: dole 0 a přenos 1. Rozcestí (OR) by u dvou světel svítilo, Výluka (XOR) zhasne.',
      },
      {
        question: 'Na Malém počtáři svítí obě lampy, 2 i 1. Kolik světel do něj vteklo?',
        options: ['Nejde to: nejvýš je 10₂, tedy dvě', 'Tři, protože obě lampy dají 11₂', 'Dvě, protože 1 + 1 rozsvítí obě lampy', 'Jedno: teče přece do obou run'],
        why: [
          '',
          '11₂ by byla tři světla. Malý počtář ale má jen dva vstupy, A a B: dají nejvýš 1 + 1 = 10₂.',
          'Tak by to bylo s Rozcestím (OR) u lampy 1. Výluka (XOR) u dvou světel zhasne: 1 + 1 = 10₂, svítí jen lampa 2.',
          'Jedno světlo teče do obou run, ale Pouto (AND) bez druhého světla mlčí. Svítí jen lampa 1.',
        ],
        correct: 0,
        hint: 'Kolik je nejvíc, co dva krystaly dají dohromady?',
        explain: 'Dvě světla dají nejvýš 1 + 1 = 10₂, tedy dvě. Na 11₂ je potřeba třetí vstup, a ten přidá až stroj v další komnatě.',
      },
    ],
    kodex: 'polovicni',
  },
  {
    id: 'IV-2',
    title: 'Velký počtář',
    kind: 'mixed',
    echo: {
      intro: ['Ve sloupci Kaskády se ale slévají až tři světla: A, B a přenos zprava.'],
      solved: ['Dvě Výluky (XOR), dvě Pouta (AND) a Rozcestí (OR): úplná sčítačka.', 'Sečte jeden sloupec Kaskády i s přenosem.'],
      skill: 'Bez jediného zbytečného kroku.',
    },
    parts: [
      {
        id: 'IV-2',
        title: 'Zkoumání',
        kind: 'machine',
        config: { tasks: [{ mode: 'explore', machine: fullAdder() }] },
        presentation: bench('Přepínej krystaly A, B a přenos P. Sleduj, co ukážou lampy.'),
        hints: [
          'Přepínej jeden krystal po druhém a sleduj obě lampy.',
          'Kombinací je osm. Měň vždy jen jeden krystal, ať žádnou nevynecháš.',
        ],
        echo: {
          intro: ['Tři vstupy, osm kombinací.'],
          found: {
            4: 'Lampy zase počítají světla, která svítí.',
            8: 'Všech osm. Tři světla dají 11, tedy tři.',
          },
          solved: ['Tři světla dají nejvýš 11, přesně podle zákona sloupce.'],
        },
      },
      {
        id: 'IV-2',
        title: 'Stavba',
        kind: 'machine',
        config: {
          tasks: [
            {
              mode: 'build',
              machine: fullBuild,
              target: fullTarget(fullBuild),
            },
          ],
        },
        presentation: bench('Doplň runy do prázdných kamenů, aby lampy ukázaly A + B + P. Pak spusť Zkoušku.'),
        hints: [
          'Začni lampou 1: nižším řádem součtu tří světel.',
          'Nižší řád je Výluka (XOR) A a B a za ní Výluka s P: svítí při lichém počtu světel. Přenos svítí, když svítí aspoň dvě: buď A a B, nebo jedno z nich a P.',
        ],
        echo: {
          intro: ['Teď stroj na tři světla sestav z run.'],
          wrong: 'Lampy neukazují součet tří světel. Najdi řádek desky, kde se liší.',
          complete: 'Velký počtář je hotový.',
          solved: [],
        },
        // Losované vstupy (C9): Malý počtář z minulé komnaty a Velký počtář se světlem v přenosu.
        // Tři světla (1 + 1 + 1 = 11₂) jsou jedna z variant druhé otázky.
        quiz: [qHalfAdder, qFullAdder],
      },
    ],
    kodex: 'uplna',
  },
  {
    id: 'IV-3',
    title: 'Řetěz sčítaček',
    kind: 'machine',
    // Ve druhém řetězu nabízí točitý kámen přenos z kterékoli sčítačky: vzor „od souseda“ se musí rozmyslet.
    config: { tasks: [chainTask(2, 0, false), chainTask(4, 0, true, true), chainTask(3, 1)] },
    presentation: bench(
      'Úplná sčítačka je teď jediný kámen. Natoč točité kameny přenosu tak, aby lampy ukázaly, co žádá brána. Pak spusť Zkoušku.',
    ),
    hints: [
      // Značky na točitém kameni (C5): krystaly místo číslic 0 a 1, výstup kamene jako k2P.
      'Dotkni se točitého kamene u vstupu P. Střídá stín (prázdný krystal), světlo (plný krystal) a přenos z jiné sčítačky: třeba k2P je výstup P kamene k2.',
      'Přenos teče jako v Kaskádě, z každého sloupce do sousedního vlevo. Do nejlehčího sloupce přitéká stín, pokud brána nežádá o jedničku víc.',
    ],
    echo: {
      intro: [
        'Úplnou sčítačku z minulé komnaty Lumenité zabalili do jednoho kamene.',
        'Malé kolečko u vstupu P je točitý kámen. Vybírá, odkud do sčítačky přitéká přenos. Dotkni se ho a sleduj lampy.',
        'Sčítačky vedle sebe jsou sloupce Kaskády. Kudy teče přenos?',
      ],
      step: {
        0: 'Dva sloupce, dvě sčítačky. Přenos teče doleva. Teď může přenos přitéct z kterékoli sčítačky.',
        1: 'Čtyři sčítačky sečtou čísla až do 15. Kaskáda z run.',
        2: 'Světlo v prvním přenosu přidá jedničku navíc.',
      },
      wrong: 'Lampy neukazují, co žádá brána. Nastav čísla, kde se stroj plete, a sleduj přenosy.',
      complete: 'Řetěz sčítaček sečte, co dostane.',
      solved: ['Z hotové sčítačky se stal jeden kámen. Tomu se říká abstrakce.', 'Kdo zná součástku, nemusí myslet na runy uvnitř.'],
      skill: 'Všechny tři řetězy napoprvé.',
    },
    quiz: [
      {
        // Oktávu zavádí až I-10 v Hlubších síních: základní cesta říká osmibitové číslo (C1, odkazy na cestě).
        question: 'Kolik úplných sčítaček potřebuje sčítání dvou osmibitových čísel?',
        options: ['8', '16', '9', '4'],
        why: [
          '',
          'Sčítačka sečte celý sloupec, oba krystaly naráz. Na osm sloupců stačí osm sčítaček.',
          'Devátý krystal součtu rozsvítí přenos z poslední sčítačky. Další sčítačka na to není potřeba.',
          'Jedna sčítačka sečte jeden sloupec, ne dva. Osmibitové číslo má osm sloupců.',
        ],
        correct: 0,
        hint: 'Každý sloupec sčítá jedna sčítačka. Kolik sloupců má osmibitové číslo?',
        explain: 'Osm sloupců, osm sčítaček. Přenos z té poslední rozsvítí devátý krystal součtu.',
      },
      {
        question: 'Co udělá světlo místo stínu v přenosu do nejlehčí sčítačky?',
        options: ['přičte k součtu 1', 'přičte k součtu 2', 'zdvojnásobí součet', 'odečte od součtu 1'],
        why: [
          '',
          'Přenos z jiného sloupce váží dvakrát víc než ten sloupec. Tohle světlo ale přitéká zvenku, rovnou do sloupce s váhou 1.',
          'Zdvojnásobí posun o sloupec vlevo. Přenos do nejlehčího sloupce přidá jen jeho váhu, tedy 1.',
          'Světlo v přenosu přičítá, nikdy neodčítá. Do nejlehčího sloupce přidá jedničku.',
        ],
        correct: 0,
        hint: 'Jakou váhu má nejlehčí sloupec?',
        explain: 'Přenos do nejlehčího sloupce má váhu 1. Přesně tak počítač přičítá jedničku. Stejný trik pomáhá i při odčítání.',
      },
    ],
    kodex: 'soucastka',
  },
  {
    id: 'IV-4',
    title: 'Strážce shody',
    kind: 'mixed',
    echo: {
      intro: ['Jsou dvě čísla stejná? Tenhle stroj to pozná naráz.'],
      solved: ['Strážce shody hlídá každý sloupec zvlášť. Dnes se mu říká porovnávač, odborně komparátor.', 'Počítač takhle pozná třeba správné heslo.'],
      skill: 'Zkoumání bez opakování, stavba napoprvé.',
    },
    parts: [
      {
        id: 'IV-4',
        title: 'Rovnost',
        kind: 'machine',
        config: { tasks: [{ mode: 'explore', machine: compare1('xnor') }] },
        presentation: bench('Rovnost z Řetězů je tu jediný kámen. Přepínej krystaly A a B. Kdy lampa svítí?'),
        hints: [
          'Přepínej krystaly po jednom a sleduj lampu.',
          'Kombinace jsou čtyři. Lampa svítí ve dvou z nich. Co mají společného?',
        ],
        echo: {
          intro: ['V Řetězech tvořily Rovnost dvě runy, Výluka a za ní Obraceč. Tady je to jeden kámen. Kdy svítí?'],
          found: { 2: 'Jedno světlo a jeden stín: lampa mlčí.' },
          solved: ['Rovnost svítí, když jsou obě světla stejná. Je to obrácená Výluka (XOR), moderně XNOR.'],
        },
      },
      {
        id: 'IV-4',
        title: 'Stavba',
        kind: 'machine',
        config: { tasks: [compareTask(true), compareTask(false)] },
        presentation: bench('Vlož runy tak, aby lampa svítila přesně podle svého jména. Pak spusť Zkoušku.'),
        // Každá úloha má vlastní nápovědy podle jména lampy (taskHints), tyhle jsou nápovědy první.
        hints: compareHints(true),
        echo: {
          intro: ['Teď dvoubitová čísla. Shodne se každý sloupec?'],
          step: {
            0: 'Shodne se každý sloupec? Pouto (AND) se zeptá obou naráz.',
            1: 'Různá čísla: Výluka (XOR) najde rozdíl a Rozcestí (OR) stačí jeden.',
          },
          // Šestnáct řádků se jako deska neukáže: chybu ukazuje okénko „Stroj se spletl“.
          wrong: 'Lampa se plete. Nastav čísla z okénka Stroj se spletl a porovnej sloupec po sloupci.',
          complete: 'Strážce shody pozná stejná i různá čísla.',
          solved: [],
        },
        // Otázka na princip (C7, D-IV-21): počet sčítaček na oktávu se ptá už IV-3.
        quiz: [
          {
            question: 'Strážce shody porovnává dvě osmibitová čísla, která se liší jen v nejlehčím sloupci. Kolik Rovností svítí a co lampa „stejné“?',
            options: ['7 Rovností, lampa mlčí', '1 Rovnost, lampa mlčí', '7 Rovností, lampa svítí', '8 Rovností, lampa svítí'],
            why: [
              '',
              'Rovnost (XNOR) svítí tam, kde jsou krystaly stejné. Liší se jen jeden sloupec, svítí tedy ostatních sedm.',
              'Pouto (AND) chce světlo ze všech osmi Rovností (XNOR). Stačí jedna zhasnutá a lampa mlčí.',
              'V nejlehčím sloupci se krystaly liší. Tam Rovnost (XNOR) zhasne, takže svítí jen sedm a lampa mlčí.',
            ],
            correct: 0,
            hint: 'Rovnost (XNOR) svítí ve sloupci, kde jsou krystaly stejné. Kolik takových sloupců je? A co chce Pouto (AND)?',
            explain: 'Sedm sloupců se shoduje, sedm Rovností (XNOR) svítí. Pouto (AND) ale chce všech osm, takže lampa „stejné“ mlčí. Stačí jediný rozdíl.',
          },
        ],
      },
    ],
    kodex: 'porovnavac',
  },
  {
    id: 'IV-5',
    title: 'Výhybka',
    kind: 'mixed',
    echo: {
      intro: ['Dvě cesty a jedna lampa. Volič V určuje, kterou cestou světlo poteče.'],
      solved: [
        'Volič rozhoduje, kterou cestou teče světlo.',
        'Inženýři výhybce říkají multiplexor. Takhle si procesor vybírá, s čím bude počítat.',
      ],
      skill: 'Cíle nejkratší cestou, výhybka napoprvé.',
    },
    parts: [
      {
        id: 'IV-5',
        title: 'Volič',
        kind: 'machine',
        config: {
          tasks: [
            {
              mode: 'goals',
              machine: mux(),
              goals: [
                {
                  say: 'Rozsviť lampu krystalem A.',
                  lamps: { q: 1 },
                  inputs: { A: 1, B: 0, V: 0 },
                },
                {
                  say: 'Rozsviť volič V. Co udělá lampa?',
                  lamps: { q: 0 },
                  inputs: { A: 1, B: 0, V: 1 },
                },
                {
                  // A musí svítit: jinak by poslední cíl („Zhasni A“) platil dřív, než na něj dojde (KS-02).
                  say: 'Rozsviť lampu znovu. Krystaly A a V ať přitom svítí.',
                  lamps: { q: 1 },
                  inputs: { A: 1, V: 1 },
                },
                {
                  say: 'Zhasni A. Svítí lampa pořád?',
                  lamps: { q: 1 },
                  inputs: { A: 0, V: 1 },
                },
              ],
            },
          ],
        },
        presentation: bench('Splň cíle stroje. Sleduj, kterou cestou teče světlo.'),
        hints: [
          'Přepínej krystaly a sleduj, které Pouto (AND) propouští světlo.',
          'Volič ve stínu otevře horní cestu (A), volič ve světle dolní (B).',
        ],
        echo: {
          intro: ['Zkus, co volič dělá.'],
          found: {
            1: 'Volič mlčí, lampa ukazuje A.',
            2: 'Volič svítí a lampa teď poslouchá B.',
            // Odpověď na 4. cíl („Zhasni A“) zazní až po něm, v závěru části.
            3: 'Lampa svítí, protože svítí B.',
          },
          solved: ['Když volič svítí, krystal A na lampu nemá vliv. Volič vybírá jednu ze dvou cest.'],
        },
      },
      {
        id: 'IV-5',
        title: 'Stavba',
        kind: 'machine',
        config: { tasks: [muxTask(false)] },
        presentation: bench('Natoč točité kameny a vlož runu, aby volič ve stínu pustil k lampě A a ve světle B. Pak spusť Zkoušku.'),
        hints: [
          'Horní Pouto (AND) má pustit A, když volič mlčí. Co z voliče k němu má téct?',
          'Pouto (AND) pustí světlo, jen když svítí oba jeho vstupy. Horní Pouto tedy potřebuje světlo právě tehdy, když volič mlčí. Kde na desce takové světlo teče? A která runa spojí obě cesty?',
        ],
        echo: {
          intro: ['Teď výhybku sestav z run.'],
          wrong: 'Lampa neposlouchá volič. Přepni V a sleduj obě Pouta.',
          complete: 'Výhybka funguje.',
          solved: [],
        },
        // Princip stavby a losované vstupy (C7, C9). Výplně „svítí napůl“ a „bliká“ zmizely.
        quiz: [
          {
            question: 'K čemu je ve výhybce Obraceč na voliči?',
            options: ['pustí cestu A, když volič mlčí', 'obrátí světlo, než dojde k lampě', 'zhasne lampu, když volič svítí', 'k ničemu, výhybka jde i bez něj'],
            why: [
              '',
              'Obraceč (NOT) stojí na voliči, ne před lampou. Světlo z A ani z B neobrací.',
              'Když volič svítí, lampa ukazuje B. Když B svítí, svítí i lampa.',
              'Bez Obraceče (NOT) by obě Pouta (AND) otevíral volič naráz. Při stínu voliče by obě mlčela a A by k lampě nikdy nedoteklo.',
            ],
            correct: 0,
            hint: 'Odkud bere volič horní Pouto (AND), které pouští A?',
            explain: 'Horní Pouto (AND) pouští A jen ve stínu voliče. Světlo právě ve chvíli, kdy volič mlčí, mu dá Obraceč (NOT).',
          },
          qMux,
        ],
      },
    ],
    kodex: 'vyhybka',
  },
  {
    id: 'IV-6',
    title: 'Rozdělovač',
    kind: 'machine',
    config: {
      tasks: [decoderTask([0, 1, 2, 3], [0, 3]), decoderTask([0, 1, 2, 3])],
    },
    presentation: bench('Natoč točité kameny tak, aby číslo A rozsvítilo právě lampu se svým číslem. Pak spusť Zkoušku.'),
    hints: [
      'Každé Pouto (AND) rozsvítí jednu lampu. Kdy má svítit lampa 0 a kdy lampa 3?',
      'Lampa 3 chce oba krystaly ve světle, lampa 0 oba ve stínu. Stín obrátí Obraceč (NOT): Pouto (AND) pak bere světlo z něj.',
    ],
    echo: {
      intro: ['Dva krystaly, čtyři lampy.', 'Každé číslo od 0 do 3 má rozsvítit jinou lampu.'],
      step: {
        0: 'Lampa 0 chce dvakrát stín, lampa 3 dvakrát světlo.',
        1: 'Každé číslo má svou lampu.',
      },
      wrong: 'Některé číslo rozsvítí cizí lampu. Nastav to číslo krystaly a sleduj Pouta.',
      complete: 'Rozdělovač pošle každé číslo na jeho místo.',
      solved: [
        'Rozdělovač pošle světlo právě na jedno místo. Dnes se mu říká dekodér.',
        'Paměť počítače takhle najde buňku podle čísla, které se jmenuje adresa.',
      ],
      skill: 'Oba rozdělovače napoprvé.',
    },
    quiz: [
      {
        question: 'Rozdělovač se třemi krystaly. Kolik lamp potřebuje?',
        options: ['8', '3', '6', '4'],
        why: [
          '',
          'Lamp je tolik, kolik je čísel, ne krystalů. Tři krystaly zapíšou čísla 0 až 7.',
          'Lamp nepřibývá po dvou. Každý krystal počet čísel zdvojí: 2 · 2 · 2 = 8.',
          'Čtyři lampy stačí dvěma krystalům. Třetí krystal počet čísel zdvojí.',
        ],
        correct: 0,
        hint: 'Kolik různých čísel zapíšou tři krystaly?',
        explain: 'Tři krystaly zapíšou čísla 0 až 7, to je osm lamp. S n krystaly je to 2ⁿ lamp.',
      },
      qDecoder,
    ],
    kodex: 'rozdelovac',
  },
  {
    id: 'IV-7',
    title: 'Brána Hlubiny',
    kind: 'mixed',
    echo: {
      intro: ['Brána je složená z toho, co už umíš postavit. Tři zkoušky, každá s jiným strojem.'],
      solved: [
        'Brána Hlubiny je otevřená.',
        'Sčítačka, výhybka (multiplexor), rozdělovač (dekodér) a porovnávač. Z takových součástek je složený každý počítač.',
        // Konec základní cesty patra: Srdce, které v IV-0 mlčelo, je složené ze stejných součástek
        // a jednou udeří (beat: úder je i slyšet). Pak mlčí až do Finále, v IV-9 a IV-15 zbyl jen jeho tep.
        'Srdce Observatoře také. Poslouchej: jeden úder, pak zase ticho.',
      ],
      beat: true,
      skill: 'Celá brána bez zbytečné zkoušky.',
    },
    parts: [
      {
        id: 'IV-7',
        title: 'Sčítačka',
        kind: 'machine',
        config: { tasks: [chainTask(3)] },
        generate: genIV7Adder,
        presentation: bench('První zkouška: natoč točité kameny přenosu tak, aby lampy ukázaly, co žádá brána.'),
        hints: [
          'Přenos teče z každého sloupce do sousedního vlevo.',
          'Do nejlehčího sloupce přitéká stín, nebo světlo, když brána žádá o jedničku víc.',
        ],
        echo: {
          intro: ['První zkouška: řetěz sčítaček.'],
          solved: ['Sčítačka počítá.'],
        },
      },
      {
        id: 'IV-7',
        title: 'Cesty',
        kind: 'machine',
        // Každá úloha má vlastní zadání: runa se vkládá jen do výhybky.
        config: { tasks: routeTasks([2, 0, 3, 1], false) },
        generate: genIV7Route,
        presentation: bench('Druhá zkouška: natoč točité kameny, aby stroj posílal světlo, kam žádá brána.'),
        hints: [
          'U rozdělovače (dekodéru) si přečti čísla lamp: nejsou popořadě. U výhybky (multiplexoru) sleduj, co pouští volič.',
          'Lampa s číslem 3 chce dvakrát světlo, s číslem 0 dvakrát stín. Pouto (AND) výhybky (multiplexoru), které má pustit cestu při stínu voliče, bere volič z Obraceče (NOT).',
        ],
        echo: {
          intro: ['Druhá zkouška: rozdělovač a výhybka.'],
          solved: ['Světlo teče, kam má.'],
        },
      },
      {
        id: 'IV-7',
        title: 'Porovnávač',
        kind: 'machine',
        config: { tasks: [compareTask(false)] },
        generate: genIV7Compare,
        presentation: bench('Třetí zkouška: vlož runy tak, aby lampa svítila podle svého jména.'),
        // Úloha má vlastní nápovědy podle vylosovaného jména lampy (taskHints).
        hints: compareHints(false),
        echo: { intro: ['Třetí zkouška: porovnávač.'], complete: 'Brána tě pustila třikrát. Teď se dvakrát zeptá.', solved: [] },
        // Druhá otázka se ptá na moderní jméno (C4, K-IV-13): součástky patra už Kodex přeložil.
        quiz: [
          qChainSum,
          {
            question: 'Jak se dnes říká stroji, který podle voliče pustí dál jeden ze dvou vstupů?',
            options: ['multiplexor', 'dekodér', 'komparátor', 'poloviční sčítačka'],
            why: [
              '',
              'Dekodér je rozdělovač: číslo z krystalů rozsvítí jednu z lamp. Žádný vstup nevybírá.',
              'Komparátor je porovnávač, Strážce shody: pozná, jestli jsou dvě čísla stejná.',
              'Poloviční sčítačka je Malý počtář: sečte dvě světla.',
            ],
            correct: 0,
            hint: 'Takhle pracuje výhybka. Jak ji přeložil Kodex?',
            explain: 'Výhybka je multiplexor: volič vybere, která cesta teče dál. Rozdělovač je dekodér a Strážce shody porovnávač, odborně komparátor.',
          },
        ],
      },
    ],
    kodex: 'hlubina',
  },

  // ───────────── Hlubší síně: paměť a stroje, které z ní žijí ─────────────
  {
    id: 'IV-8',
    title: 'Ozvěna',
    kind: 'mixed',
    echo: {
      intro: ['Hlubší síně. Tady stroje začínají pamatovat.'],
      solved: ['Ozvěna je paměť z run. V počítačích se jí říká klopný obvod.', 'Každý bit v registrech procesoru drží podobný kruh.'],
      skill: 'Cíle nejkratší cestou, kruh napoprvé.',
    },
    parts: [
      {
        id: 'IV-8',
        title: 'Kruh',
        kind: 'machine',
        config: {
          tasks: [
            {
              mode: 'goals',
              machine: srLatch(),
              goals: [
                { say: 'Rozsviť lampu Q.', lamps: { Q: 1 } },
                {
                  say: 'Zhasni S. Svítí lampa dál?',
                  lamps: { Q: 1 },
                  inputs: { S: 0, R: 0 },
                },
                { say: 'Zhasni lampu Q.', lamps: { Q: 0 } },
                {
                  say: 'Zhasni R. Zůstane lampa zhasnutá?',
                  lamps: { Q: 0 },
                  inputs: { S: 0, R: 0 },
                },
              ],
            },
          ],
        },
        presentation: bench('Splň cíle. Sleduj, co lampa udělá, když krystal zhasne.'),
        hints: [
          'Rozsviť S, pak R, a vždy je zase zhasni. Sleduj lampu.',
          'Obě Zavřená rozcestí (NOR) si vracejí světlo do kruhu. Když vstupy mlčí, kruh drží, co v něm bylo.',
        ],
        echo: {
          intro: ['Dvě runy si tu navzájem vracejí světlo, jako ozvěna.'],
          found: {
            1: 'Lampa svítí.',
            2: 'S zhaslo, a lampa svítí dál. Stroj si pamatuje.',
            3: 'R lampu zhasne.',
          },
          solved: ['Světlo v kruhu drží samo sebe.'],
        },
      },
      {
        id: 'IV-8',
        title: 'Stavba',
        kind: 'machine',
        config: {
          tasks: [
            {
              mode: 'build',
              machine: srLatch(['R', 'nq'], ['S', 'q']),
              script: latchScript,
            },
          ],
        },
        presentation: bench('Natoč točité kameny tak, aby ozvěna prošla zkouškou paměti. Pak spusť Zkoušku.'),
        hints: [
          'Zkouška chce, aby lampa svítila dál i po zhasnutí S. Kudy se může světlo vracet?',
          'Runa, která bere druhé světlo ze vstupu, zapomene, jakmile vstup zhasne. Co jiného na desce drží světlo dál, jako v Kruhu?',
        ],
        echo: {
          // Zkouška paměti je tu poprvé: řádky jsou kroky v čase, ne řádky desky zákona.
          intro: ['Teď kruh uzavři.', 'Zkouška paměti jde krok za krokem. Stejné vstupy mohou chtít různou lampu, podle toho, co bylo předtím.'],
          // Zkouška jde od zhasnuté paměti (failureWords): už první replika po chybě o tom ví.
          wrong: 'Ozvěna zapomíná. Tlačítkem Od tmy zhasni paměť a projdi kroky zkoušky vstupy. Sleduj kruh.',
          complete: 'Kruh je uzavřený.',
          solved: [],
        },
        quiz: [
          {
            question: 'S i R mlčí. Co ukazuje lampa ozvěny?',
            options: ['drží, co ukazovala naposledy', 'zhasne, protože S zhaslo', 'rozsvítí se, protože R zhaslo', 'mlčí, protože nic neteče dovnitř'],
            why: [
              '',
              'S lampu jen rozsvítí. Když S zhasne, kruh drží světlo dál, jako ve druhém cíli Kruhu.',
              'R lampu zhasíná. Když R mlčí, lampa se sama nerozsvítí, jen drží, co měla.',
              'Světlo teče kruhem: obě runy si ho vracejí, i když vstupy mlčí.',
            ],
            correct: 0,
            hint: 'Co se stalo s lampou ve druhém cíli Kruhu, když S zhaslo?',
            explain: 'Když vstupy mlčí, kruh drží poslední stav. Právě proto je ozvěna paměť.',
          },
        ],
      },
    ],
    kodex: 'ozvena',
  },
  {
    id: 'IV-9',
    title: 'Tep Srdce',
    kind: 'mixed',
    echo: {
      // „Kdysi utichlo“ platí i pro toho, kdo přijde do Hlubších síní až po Finále, kde Srdce zase tluče.
      intro: ['Srdce Observatoře kdysi utichlo, ale jeho tep tu zůstal. Paměť se mění jen v jeho rytmu.'],
      solved: [
        'Ozvěna s tepem se mění jen ve chvíli tepu. Dnes se jí říká klopný obvod D.',
        'V počítači přijde takový tep miliardkrát za sekundu. Říká se mu hodinový signál, krátce hodiny.',
      ],
      skill: 'Brána tepu napoprvé, ani jeden tep navíc.',
    },
    parts: [
      {
        id: 'IV-9',
        title: 'Brána tepu',
        kind: 'machine',
        config: {
          tasks: [
            {
              mode: 'build',
              machine: gatedLatch(['D', 'nd'], ['D', 'nd']),
              script: gatedScript,
            },
          ],
        },
        presentation: bench('Natoč točité kameny tak, aby si ozvěna zapamatovala D jen ve chvíli, kdy svítí T. Pak spusť Zkoušku.'),
        hints: [
          'Horní Pouto (AND) vede do S (rozsvítit), dolní do R (zhasnout). Obě pustí světlo jen se světlem T.',
          'Když D svítí, má se ozvěna (klopný obvod RS) při světle T rozsvítit, když D mlčí, zhasnout. Co tedy má téct do S a co do R?',
        ],
        echo: {
          intro: ['Ozvěna z minulé komnaty je teď jeden kámen.', 'Krystal T je tep. Ozvěna má poslouchat D, jen když tep svítí.'],
          // Bez světla T Pouta nic nepustí: každé chybné natočení padne ve 2. kroku, kde ozvěna D nepřevezme.
          // Z živé paměti může 2. krok vyjít dobře, proto od tmy a oba kroky.
          wrong: 'Ozvěna nepřevzala D, ačkoli T svítilo. Tlačítkem Od tmy zhasni paměť a projdi kroky 1 a 2 zkoušky. Sleduj, co teče do S a co do R.',
          solved: ['Ozvěna (klopný obvod RS) poslouchá D jen při tepu.'],
        },
      },
      {
        id: 'IV-9',
        title: 'Tep',
        kind: 'machine',
        config: {
          tasks: [
            {
              mode: 'goals',
              machine: singleFlip(),
              goals: [
                { say: 'Rozsviť D a pak udeř tepem.', lamps: { Q: 1 } },
                {
                  say: 'Zhasni D. Co udělá lampa?',
                  lamps: { Q: 1 },
                  inputs: { D: 0 },
                },
                { say: 'Zhasni lampu Q.', lamps: { Q: 0 } },
                {
                  say: 'Rozsviť D, lampa ať zůstane zhasnutá.',
                  lamps: { Q: 0 },
                  inputs: { D: 1 },
                },
              ],
            },
          ],
        },
        presentation: bench('Splň cíle. Tlačítko Tep (nebo klávesa T) je úder Srdce.'),
        hints: [
          'Ozvěna s tepem se změní jen při tepu. Přepni D a pak udeř tepem.',
          'Lampa ukazuje, co bylo na D při posledním tepu.',
        ],
        echo: {
          intro: [
            'Ozvěna s tepem je jeden kámen. Je přísnější než brána tepu.',
            'Brána poslouchá D celou dobu, co svítí T. Ozvěna s tepem převezme D jen v okamžiku tepu.',
          ],
          found: {
            1: 'Tep. Ozvěna převzala světlo z D.',
            2: 'D zhaslo, lampa svítí dál. Mění se jen při tepu.',
            3: 'Další tep převzal stín.',
          },
          complete: 'D svítí a ozvěna si toho nevšimla. Zatím.',
          solved: [],
        },
        quiz: [
          {
            question: 'D svítí, ale tep zatím neudeřil. Co ukazuje lampa ozvěny s tepem?',
            options: ['stav D při posledním tepu', 'stav D při prvním tepu', 'svítí, protože svítí D', 'mlčí, dokud tep zase neudeří'],
            why: [
              '',
              'Každý tep převezme D znovu. Platí ten poslední.',
              'Ozvěna s tepem D neposlouchá průběžně. Převezme ho jen v okamžiku tepu.',
              'Ozvěna sama od sebe nezhasne. Drží, co převzala při posledním tepu, i světlo.',
            ],
            correct: 0,
            hint: 'Kdy se ozvěna s tepem mění?',
            explain: 'Jen při tepu. Mezi tepy drží, co převzala naposledy, ať se D mění, jak chce.',
          },
        ],
      },
    ],
    kodex: 'tep',
  },
  {
    id: 'IV-10',
    // Lumenitské jméno z Kodexu (C4, K-IV-19): moderní „registr“ zazní až v závěru.
    title: 'Řada ozvěn',
    kind: 'mixed',
    echo: {
      intro: ['Jedna ozvěna udrží jedno světlo. Řada ozvěn udrží celé číslo.'],
      solved: [
        'Posun o patro výš násobí dvěma, jako páka ×2 v Přílivu.',
        'Řadě ozvěn se dnes říká registr. Když číslo posouvá, je to posuvný registr.',
      ],
      skill: 'Číslo uložené bez tepu navíc, posun napoprvé.',
    },
    parts: [
      {
        id: 'IV-10',
        title: 'Paměť čísla',
        kind: 'machine',
        config: {
          tasks: [
            {
              mode: 'goals',
              machine: register(),
              goals: [
                {
                  say: 'Ulož do paměti číslo 5.',
                  lamps: { Q2: 1, Q1: 0, Q0: 1 },
                },
                {
                  say: 'Nastav na vstupu 2. Paměť ať drží 5.',
                  lamps: { Q2: 1, Q1: 0, Q0: 1 },
                  inputs: { D2: 0, D1: 1, D0: 0 },
                },
                { say: 'Ulož 2.', lamps: { Q2: 0, Q1: 1, Q0: 0 } },
                {
                  say: 'Vymaž paměť: všechny lampy ať jsou zhasnuté.',
                  lamps: { Q2: 0, Q1: 0, Q0: 0 },
                },
              ],
            },
          ],
        },
        presentation: bench('Splň cíle. Číslo nastavíš krystaly D a tep je uloží do paměti.'),
        hints: ['Nastav číslo krystaly D a pak udeř tepem.', 'Krystaly mají váhy 4, 2 a 1. Paměť se změní jen při tepu.'],
        echo: {
          intro: ['Paměť na celé číslo: každá ozvěna si pamatuje jeden krystal D.'],
          found: {
            1: 'Pětka je v paměti.',
            2: 'Vstup se změnil, paměť drží.',
            3: 'Po tepu drží paměť dvojku.',
          },
          solved: ['Řada ozvěn drží číslo, dokud nepřijde tep.'],
        },
      },
      {
        id: 'IV-10',
        title: 'Posun',
        kind: 'machine',
        config: { tasks: [shiftTask('left')] },
        presentation: bench('Natoč točité kameny tak, aby každý tep posunul světlo o patro výš. Pak spusť Zkoušku.'),
        hints: [
          'Při každém tepu má každá ozvěna (klopný obvod D) převzít světlo od sousední ozvěny pod sebou.',
          'Všechny ozvěny (klopné obvody D) převezmou světlo naráz, při jednom tepu. Pod nejlehčí ozvěnou už žádná není: odkud do ní má přitéct nové světlo?',
        ],
        echo: {
          intro: ['Teď ať se číslo při tepu posouvá.'],
          wrong: 'Světlo neputuje, jak má. Tlačítkem Od tmy zhasni paměť a projdi kroky zkoušky tepem.',
          complete: 'Světlo stoupá o patro s každým tepem.',
          solved: [],
        },
        quiz: [
          {
            question: 'V řadě ozvěn je 3 (011₂). Co v ní bude po jednom tepu, když X mlčí?',
            options: ['6 (110₂)', '1 (001₂)', '3 (011₂)', '7 (111₂)'],
            why: [
              '',
              'To je posun o patro níž. Tady světlo stoupá: každá ozvěna bere světlo od sousedky pod sebou.',
              'Tep posun spustí. Každá ozvěna převezme světlo od sousedky pod sebou, číslo nezůstane stát.',
              'Zespoda přitéká stín z X, ne světlo. Nejlehčí ozvěna po tepu zhasne.',
            ],
            correct: 0,
            hint: 'Každé světlo stoupne o patro výš. Co přiteče zespoda?',
            explain: 'Každé světlo stoupne o patro, tedy 3 · 2 = 6. Zespoda přiteče stín z X: 011₂ → 110₂.',
          },
        ],
      },
    ],
    kodex: 'registr',
  },
  {
    id: 'IV-11',
    title: 'Počítadlo hvězd',
    kind: 'mixed',
    echo: {
      intro: ['Lumenité tu počítali hvězdy. S každým tepem přibude jedna.'],
      solved: [
        'Ozvěny s tepem (klopné obvody D) drží číslo, sčítačky k němu přičtou jedna a tep uloží nový součet.',
        'Dnes je to čítač. Počítá kroky programu i sekundy v hodinkách.',
      ],
      skill: 'Hvězdy bez tepu navíc, počítadlo napoprvé.',
    },
    parts: [
      {
        id: 'IV-11',
        title: 'Počítání',
        kind: 'machine',
        config: {
          tasks: [
            {
              mode: 'goals',
              machine: counter(),
              goals: [
                { say: 'Napočítej do 3.', lamps: { Q2: 0, Q1: 1, Q0: 1 } },
                { say: 'Napočítej do 6.', lamps: { Q2: 1, Q1: 1, Q0: 0 } },
                {
                  say: 'Počítej dál, až se počítadlo vrátí na 0.',
                  lamps: { Q2: 0, Q1: 0, Q0: 0 },
                },
              ],
            },
          ],
        },
        presentation: bench('Splň cíle. Každý tep přidá jednu hvězdu.'),
        hints: ['Udeř tepem a sleduj lampy.', 'Každý tep přičte jedničku. Po sedmičce počítadlo přeteče.'],
        echo: {
          intro: ['Tohle počítadlo je hotové. Vyzkoušej, jak počítá.'],
          found: { 1: 'Tři tepy, tři hvězdy.', 2: 'Šest.' },
          // Podstatné jméno „přetečení“ patří ve slovníčku nádobě (C1): počítadlo přeteče jako ona.
          solved: ['Po sedmi se počítadlo přetočí na nulu. Přeteče, jako Přetékající nádoba v Síni Počtářů.'],
        },
      },
      {
        id: 'IV-11',
        title: 'Stavba',
        kind: 'machine',
        config: {
          tasks: [
            {
              mode: 'build',
              machine: counterBuild,
              script: countScript,
              rule: 'Každý tep přičte jedničku.',
            },
          ],
        },
        presentation: bench('Natoč točité kameny tak, aby každý tep přičetl jedničku. Pak spusť Zkoušku.'),
        hints: [
          'Každá ozvěna (klopný obvod D) má dostat součet ze sčítačky pod sebou.',
          'Sčítačky jen sečtou, co do nich teče. Číslo dodá paměť. Odkud se ale vezme jednička, kterou tep přičte?',
        ],
        echo: {
          intro: ['Teď počítadlo sestav.'],
          wrong: 'Počítadlo nepočítá po jedné. Tlačítkem Od tmy zhasni paměť, udeř tepem a sleduj, kam teče součet.',
          complete: 'Počítadlo počítá.',
          solved: [],
        },
        quiz: [qCounter],
      },
    ],
    kodex: 'citac',
  },
  {
    id: 'IV-12',
    title: 'Odčítačka',
    kind: 'machine',
    config: { tasks: [subtractTask('invert'), subtractTask('switch')] },
    presentation: bench('Natoč točité kameny tak, aby stroj počítal podle brány. Pak spusť Zkoušku.'),
    // Doplněk zavádí nepovinná II-13: úvod a nápověda 1 ho odvodí samy, bez odkazu na ni.
    // Každá úloha má vlastní nápovědy (taskHints, generators4.ts), tyhle jsou nápovědy první.
    hints: subtractHints('invert'),
    echo: {
      intro: [
        'Sčítačky umí jen přičítat, a přesto z nich jde odčítat.',
        'Tři krystaly počítají dokola: po 7 přijde 0. Odečíst 1 je tu totéž jako přičíst 7.',
      ],
      step: {
        0: 'Převrácené B a jednička v přenosu. Sčítačky odečítají.',
        1: 'Výluka (XOR) s M je obraceč na povel: M rozhodne, jestli se B převrátí.',
      },
      wrong: 'Výsledek nesedí. Nastav příklad, kde se stroj plete, a sleduj přenosy.',
      complete: 'Jeden stroj sčítá i odčítá.',
      solved: [
        'Výluka (XOR) s M převrátí B jen při odčítání a M dodá i jedničku navíc.',
        'Procesor nemá zvláštní odčítačku. Odčítá sčítačkou: převrátí B a přičte jedničku.',
      ],
      skill: 'Obě odčítačky napoprvé.',
    },
    quiz: [
      {
        question: 'Proč při odčítání přitéká do nejlehčí sčítačky světlo?',
        options: ['−B je převrácené B a 1 navíc', 'nemusí, stačí samotné převrácené B', 'odečte se tím jednička', 'zdvojnásobí se tím výsledek'],
        why: [
          '',
          'Převrácené B je o jedna méně než −B. Na třech krystalech: převrácené 001₂ je 110₂, tedy 6, ale 0 − 1 je 7. Jednička navíc chybí.',
          'Světlo v přenosu přičítá, neodčítá. Přičte jedničku, která k převrácenému B patří: −B = převrácené B + 1.',
          'Do nejlehčího sloupce přitéká váha 1. Zdvojnásobil by výsledek posun o sloupec vlevo.',
        ],
        correct: 0,
        hint: 'Převrať B = 001₂ a přičti jedničku. Vyjde 111₂, tedy 7. Kolik je na třech krystalech 0 − 1?',
        explain: '−B = převrácené B + 1. Převrácení udělají runy a jedničku přidá přenos do nejlehčího sloupce.',
      },
    ],
    kodex: 'odcitacka',
  },
  {
    id: 'IV-13',
    title: 'Volič operace',
    kind: 'machine',
    // Nejdřív snazší úloha: runy stojí, hráč točí voliče a pozná, jak kód vede výhybky. Ve druhé jsou
    // voliče výhybek přehozené: runy nejdou shora dolů v pořadí kódů, cesty se musí přečíst.
    // Každá úloha má vlastní zadání: v první se jen točí voliče, ve druhé jen osazují kameny.
    config: {
      tasks: [
        {
          ...aluTask(OPS, 'selectors'),
          say: 'Stroj má počítat s A a B podle kódu operace O. Runy stojí pevně: natoč voliče výhybek tak, aby každý kód vybral svou runu. Pak spusť Zkoušku.',
          // Výhybka s nenastaveným voličem nic nepustí: nápovědy komnaty (sleduj cestu, runa na konci) patří až druhé úloze.
          hints: [
            'Pouto (AND) a Rozcestí (OR) mají kódy 0 a 1. Liší se jen krystalem O s váhou 1. Který krystal O má tedy přepínat výhybku (multiplexor) mezi nimi?',
            'Výhybka (multiplexor) pustí horní cestu ○, když její volič mlčí, a dolní ●, když svítí. Poslední výhybka vybírá mezi kódy 0 a 1 nahoře a kódy 2 a 3 dole. Který krystal O je od sebe odliší?',
          ],
        },
        {
          ...aluTask(OPS, 'runes', 'crossed'),
          say: 'Teď jsou kameny prázdné a kódy už nejdou shora dolů po pořádku. Osaď kameny runami tak, aby každý kód vybral svou runu. Pak spusť Zkoušku.',
        },
      ],
    },
    presentation: bench('Stroj má počítat s A a B podle kódu operace O: každý kód vybere jednu runu. Pak spusť Zkoušku.'),
    hints: [
      'Kód operace je číslo O s vahami 2 a 1. Nastav kód a sleduj, kterou cestou světlo teče.',
      'Výhybka (multiplexor) pustí horní cestu ○, když její volič mlčí, a dolní ●, když svítí. Nastav kód a jdi od lampy zpátky po cestě, kterou výhybky pustí: runa na jejím konci patří k tomu kódu.',
    ],
    echo: {
      intro: [
        'Čtyři runy, tři výhybky a kód, který vybere, co se spočítá.',
        'Výhybka je tu zabalená do jednoho kamene, stejně jako sčítačka v Řetězu sčítaček.',
      ],
      step: {
        0: 'Výhybky ve dvou patrech vyberou jednu ze čtyř cest.',
        1: 'Každý kód má svou runu.',
      },
      wrong: 'Některý kód vybere jinou operaci. Nastav ten kód krystaly O a sleduj výhybky.',
      complete: 'Stroj umí čtyři operace.',
      // ALU jen jako logická část (C6, K-IV-05): sčítačku k voliči připojí až velká brána (kód součet).
      solved: [
        'Kód operace vybírá, co stroj spočítá. Takhle pracuje část procesoru, která počítá: aritmeticko-logická jednotka (ALU).',
        'Skutečná ALU volí i mezi sčítačkou a odčítačkou. Tady je jen její logická část, sčítačku k voliči připojí velká brána Hlubiny.',
      ],
      skill: 'Oba voliče napoprvé.',
    },
    // Kódy jsou přímo v otázce: pravidlo brány kvíz zakryje (C7, D-IV-08). Runy počítají naráz,
    // výhybky jen vyberou výsledek.
    quiz: [
      {
        question: 'Volič operace má kódy 0 = Pouto, 1 = Rozcestí, 2 = Výluka, 3 = Zlomené pouto. Krystaly O ukazují 10₂. Čí výsledek pustí výhybky k lampě?',
        options: ['Výluky (XOR)', 'Rozcestí (OR)', 'Pouta (AND)', 'Zlomeného pouta (NAND)'],
        why: [
          '',
          'Čteš zrcadlově: 01₂ by byla jednička. Vlevo stojí krystal O s váhou 2, takže 10₂ je dvojka.',
          'Kód 0 by byl 00₂. Krystal O s váhou 2 ale svítí.',
          'Kód 3 by byl 11₂, oba krystaly ve světle. Tady svítí jen krystal s váhou 2.',
        ],
        correct: 0,
        hint: 'Krystal O s váhou 2 svítí, s váhou 1 mlčí. Jaké číslo to je?',
        explain: '10₂ = 2 a kód 2 patří Výluce (XOR). Všechny čtyři runy počítají naráz, výhybky (multiplexory) jen pustí k lampě výsledek té, kterou kód vybral.',
      },
    ],
    kodex: 'alu',
  },
  {
    id: 'IV-14',
    title: 'Násobicí stroj',
    kind: 'machine',
    config: {
      tasks: [
        {
          mode: 'build',
          machine: mulBuild,
          target: multiplyTarget(mulBuild),
          rule: 'Lampy mají ukázat součin A × B.',
        },
      ],
    },
    presentation: bench('Natoč točité kameny sčítaček tak, aby lampy ukázaly součin A × B. Pak spusť Zkoušku.'),
    hints: [
      'Každé Pouto (AND) je kopie: jeden krystal A krát jeden krystal B. Váha kopie je součin vah, třeba A₂ × B₁ má váhu 2.',
      'Lampa s váhou 2 dostane součet dvou prostředních Pout (AND) ze sčítačky 5. Přenos sčítačky 5 a horní Pouto sečte sčítačka 6: dají lampy 4 a 8.',
    ],
    echo: {
      intro: ['Násobí se tu kopiemi a sčítáním: kopie udělají Pouta, sečtou je sčítačky.'],
      wrong: 'Součin nesedí. Nastav příklad, kde se stroj plete, a sleduj, které kopie se sčítají.',
      complete: 'Stroj násobí a žádnou násobilku nezná.',
      solved: ['Kopie sečtené podle vah. Tak se násobí i na papíře.', 'Stejně násobí procesor, jen s mnohem víc sloupci. Takovému stroji se dnes říká násobička.'],
      skill: 'Napoprvé.',
    },
    quiz: [
      {
        question: 'Kolik Pout potřebuje násobicí stroj pro dvě tříbitová čísla?',
        options: ['9', '6', '3', '8'],
        why: [
          '',
          'Šest je počet krystalů, 3 + 3. Pouto (AND) ale patří každé dvojici: každý krystal A s každým krystalem B.',
          'Jedno Pouto (AND) na sloupec nestačí. Každý krystal A se násobí s každým krystalem B.',
          'Osm je počet čísel, která zapíšou tři krystaly. Kopií je 3 · 3.',
        ],
        correct: 0,
        hint: 'Každý krystal A se násobí s každým krystalem B.',
        explain: 'Každý krystal A s každým krystalem B: 3 · 3 = 9 kopií.',
      },
    ],
    kodex: 'nasobicka',
  },
  {
    id: 'IV-15',
    title: 'Velká brána Hlubiny',
    kind: 'mixed',
    echo: {
      intro: ['Srdce Observatoře kdysi utichlo, ale jeho stroje znáš.', 'Brána chce totéž, co má ono: paměť, tep a runy v jednom.'],
      solved: [
        'Velká brána Hlubiny je otevřená.',
        'Volič operace teď i sčítá a lampa přenos hlásí vyšší řád. Takhle vypadá skutečná aritmeticko-logická jednotka (ALU), jen má víc operací a víc krystalů.',
        'Paměť, tep, sčítačka a ALU: ze stejných součástek je složené Srdce Observatoře.',
      ],
      skill: 'Celá brána bez zbytečné zkoušky.',
    },
    parts: [
      {
        id: 'IV-15',
        title: 'Počítadlo s chodem',
        kind: 'machine',
        // Los mění chování (krok 1 nebo 2, zhasnuté C nuluje, nebo drží) a s ním i řešení (H-IV-12).
        // Zadání, pravidlo, nápovědy i první repliku po chybě má proto každá úloha vlastní (runTask).
        config: { tasks: [runTask()] },
        generate: genIV15Run,
        presentation: bench(
          'První zkouška: natoč točité kameny tak, aby počítadlo šlo podle pravidla brány: o kolik tep přičte a co udělá, když chod C zhasne.',
        ),
        hints: [
          'Pravidlo brány říká, o kolik tep přičte a co se stane se zhasnutým C. Pouto (AND) mezi pamětí a sčítačkou rozhoduje, co z paměti do sčítačky teče.',
          'Co má do sčítaček téct, když C svítí, a co, když zhasne? A do které sčítačky patří světlo navíc?',
        ],
        echo: {
          intro: [
            'První zkouška: počítadlo hvězd s krystalem chodu C. Paměť, sčítačka a runy v jednom stroji.',
            'Brána pokaždé vylosuje, o kolik tep přičte a jestli zhasnuté C počítadlo vynuluje, nebo jen zastaví. Čti pravidlo.',
          ],
          // Každá úloha má vlastní první repliku po chybě (runTask), tahle platí jen bez ní.
          wrong: 'Počítadlo nejde podle zkoušky. Tlačítkem Od tmy zhasni paměť a projdi kroky tepem. Přičítá každý tep tolik, kolik žádá pravidlo? A co udělá tep, když C zhasne?',
          solved: ['Se zhasnutým chodem počítadlo stojí, nebo se vynuluje. Tak se zastavují a nulují i stopky.'],
        },
      },
      {
        id: 'IV-15',
        title: 'Volič',
        kind: 'machine',
        config: { tasks: [aluTask(['nand', 'sum', 'and', 'or'], 'runes', 'crossed')] },
        generate: genIV15Alu,
        presentation: bench(
          'Druhá zkouška: osaď kameny voliče operace podle kódů brány. Jeden kód je součet: natoč točité kameny tak, aby lampa výsledek při součtu ukázala nižší řád A + B a lampa přenos vyšší řád. Voliče výhybek nemusí jít po pořádku.',
        ),
        hints: [
          'Přečti pravidlo: který kód patří které runě a který součtu? Poloviční sčítačka stojí tam, kam výhybky (multiplexory) pustí kód součtu.',
          'Nastav kód krystaly O a jdi od lampy zpátky po cestě, kterou výhybky pustí. Výhybka (multiplexor) pustí horní cestu ○, když její volič mlčí. Kterým výstupem sčítačky teče nižší řád a kterým přenos?',
        ],
        echo: {
          intro: [
            'Druhá zkouška: volič operace. Sleduj, který krystal O vede ke které výhybce.',
            'Jeden kód tu runu nemá. Na jeho cestě stojí poloviční sčítačka: volič operace umí i sčítat.',
          ],
          // Před kvízem: jinak by nad otázkou zůstala replika poslední chybné Zkoušky.
          complete: 'Volič vybírá runy i součet. Brána má ještě jednu otázku.',
          solved: [],
        },
        // Rozdíl kombinačního a sekvenčního obvodu (C6, K-IV-08), oba pojmy zná hráč z Kodexu.
        quiz: [
          {
            question: 'Který z těchto strojů potřebuje tep?',
            options: ['počítadlo hvězd', 'řetěz úplných sčítaček', 'Strážce shody', 'volič operace'],
            why: [
              '',
              'Řetěz sčítaček nic nepamatuje. Přenos teče hned, bez tepu, a lampy ukážou součet toho, co právě teče dovnitř.',
              'Strážce shody (porovnávač) nemá paměť. Lampa hned ukáže, jestli se čísla shodují.',
              'Volič operace (ALU) vybírá výsledek podle kódu, který právě svítí. Paměť nemá, tep nepotřebuje.',
            ],
            correct: 0,
            hint: 'Který z nich si musí pamatovat, kolik už napočítal?',
            explain:
              'Počítadlo hvězd (čítač) drží číslo v ozvěnách s tepem (klopných obvodech D). Je to sekvenční obvod: výstup záleží i na tom, co bylo dřív. Sčítačka, porovnávač i volič operace (ALU) jsou kombinační obvody: počítají jen z toho, co do nich právě teče.',
          },
        ],
      },
    ],
    kodex: 'hlubina-hloub',
  },
];

/** Patro IV: Hlubina Strojů. Pod ní leží Archiv Hlasů (act5.ts). */
export const ACT_IV: ActDef = {
  numeral: 'IV',
  title: 'Hlubina Strojů',
  theme: 'Obvody a paměť',
  glyphBase: 48,
  levels,
  lore: 'Patro hluboko pod Zahradou. Z run tu Lumenité stavěli stroje, které počítají a pamatují si. Největší z nich, Srdce Observatoře, už dlouho mlčí.',
  preview: 'Sčítačky z run, porovnávač, výhybka, rozdělovač a v Hlubších síních paměť a tep.',
  // Strážce schodů (C9, D-IV-19): sčítání s přenosem místo počtu řádků desky. Na něm stojí
  // sčítačky IV-1 až IV-3 a kvíz brány, naposledy se opakovalo na schodech do III.
  review: [qRuneByRule, qAdd, qRead],
};
