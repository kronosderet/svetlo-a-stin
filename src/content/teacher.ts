/**
 * Podklady pro učitele (docs/PLAN-OPRAV.md, D5 a D6; rozhodnutí R4: karta patra bez RVP).
 * - Karta patra: u každé komnaty nový pojem, formální zápis a co ověřuje kvíz, u patra odhad času.
 *   Z dat skládá Shrnutí patra v učitelském režimu blok pro učitele (SummaryScreen.svelte), stejná
 *   tabulka po patrech je v README. Které cíle z docs/PLAN.md, kap. 1.1 jsou jen v Hlubších síních,
 *   se počítá z cílů u komnat.
 * - Pracovní list: otázky z kvízů zvolené části patra a slovníček patra (WorksheetScreen.svelte).
 * Stejně patro V a Finále: komnaty mají záznam v TEACHER_ROOMS a patro v TEACHER_FLOORS.
 * Chybějící záznam nebo kvíz, který nesedí s komnatou, najde test src/tests/teacher.test.ts.
 * Data jsou tu, ne v act1.ts až act6.ts, aby texty pro hráče a podklady pro učitele šly upravovat zvlášť.
 */
import { qOddOctave, qPictureSize, qRunLength } from './generators5';
import { BASIC_PATH, advancedRooms, basicRooms, partsOf } from './levels';
import { qDivisible, qOdd } from './quizzes';
import { seeded, shuffleOptions, shuffled, type Rng } from '../core/random';
import { localize } from '../i18n';
import type { ActDef, LevelDef, QuizItem, QuizQuestion } from './types';

/** Vzdělávací cíle z docs/PLAN.md, kap. 1.1 (oblast a co hráč dokáže), v pořadí tabulky. */
export const GOALS = localize([
  { id: 'bit', area: 'Bit a stav', label: 'co je bit' },
  { id: 'kombinace', area: 'Bit a stav', label: 'kolik stavů má n bitů (2ⁿ)' },
  { id: 'bajt', area: 'Bit a stav', label: 'co je bajt' },
  { id: 'dvojkova', area: 'Soustavy', label: 'převod mezi dvojkovou a desítkovou soustavou' },
  { id: 'sestnactkova', area: 'Soustavy', label: 'šestnáctková soustava' },
  { id: 'scitani', area: 'Aritmetika', label: 'sčítání s přenosem' },
  { id: 'odcitani', area: 'Aritmetika', label: 'odčítání s výpůjčkou' },
  { id: 'preteceni', area: 'Aritmetika', label: 'přetečení v pevném počtu bitů' },
  { id: 'posun', area: 'Aritmetika', label: 'posun jako násobení a dělení dvěma' },
  { id: 'hradla', area: 'Logika', label: 'NOT, AND, OR, XOR, NAND, NOR' },
  { id: 'tabulka', area: 'Logika', label: 'pravdivostní tabulka' },
  { id: 'demorgan', area: 'Logika', label: 'De Morganovy zákony' },
  { id: 'scitacka', area: 'Obvody', label: 'poloviční a úplná sčítačka' },
  { id: 'porovnavac', area: 'Obvody', label: 'porovnávač' },
  { id: 'multiplexor', area: 'Obvody', label: 'multiplexor' },
  { id: 'dekoder', area: 'Obvody', label: 'dekodér' },
  { id: 'zpetnaVazba', area: 'Paměť', label: 'zpětná vazba' },
  { id: 'klopnyObvod', area: 'Paměť', label: 'klopný obvod' },
  { id: 'citac', area: 'Paměť', label: 'čítač' },
  { id: 'ascii', area: 'Kódování', label: 'ASCII' },
  { id: 'parita', area: 'Kódování', label: 'parita a oprava chyb' },
  { id: 'obrazZvuk', area: 'Kódování', label: 'obraz a zvuk jako řady čísel' },
  { id: 'komprese', area: 'Kódování', label: 'bezztrátová a ztrátová komprese' },
  { id: 'velikost', area: 'Kódování', label: 'odhad velikosti záznamu' },
  { id: 'doplnek', area: 'Kódování', label: 'záporná čísla ve dvojkovém doplňku' },
  { id: 'soucastky', area: 'Abstrakce', label: 'skládání součástek z jednodušších' },
  { id: 'program', area: 'Abstrakce', label: 'program jako posloupnost bitů' },
] as const);

/** Id vzdělávacího cíle z GOALS. */
export type GoalId = (typeof GOALS)[number]['id'];

/** Co komnata učí, moderními slovy pro učitele. */
export interface TeacherRoom {
  /** Nový pojem komnaty; u nulté komnaty a bran, co ukazuje nebo shrnuje. */
  concept: string;
  /** Formální zápis, ke kterému komnata vede (jak ho píše Kodex nebo učebnice). */
  notation?: string;
  /** Co ověřuje kvíz: jedna položka na otázku, v pořadí kvízu komnaty (u smíšené komnaty přes všechny části). */
  quiz?: string[];
  /** Cíle z docs/PLAN.md, kap. 1.1, které komnata pokrývá. */
  goals?: GoalId[];
}

/**
 * Odhad času patra. Patro I vychází z playtestu se třídou 24. 11. 2026 (18 žáků, hra 0.4.6, dvě
 * skupiny, každá jednu hodinu po 45 minutách): základní cestu patra I dohráli všichni, 12 z 18 po
 * bráně pokračovalo do jeho Hlubších síní a 10 z nich je prošlo celé nebo skoro celé (docs/PLAYTEST.md,
 * kap. 11.1). Za 45 minut žáci dohráli 9 až 22 komnat (medián kolem 15).
 * Ostatní patra jsou odhad bez měření (modelový playtest v docs/PLAYTEST.md a recenze kurikulisty).
 * Text stojí ve větě „Odhad času: základní cesta …; Hlubší síně …“ (SummaryScreen.svelte). Všude stejně:
 * nejdřív minuty, pak kolik je to vyučovacích hodin. Samotné „hodina“ znamenalo jednou 45 a jindy 60 minut.
 */
export interface TeacherFloor {
  /** Odhad času základní cesty. */
  basic: string;
  /** Odhad času Hlubších síní. */
  deep: string;
}

/** Odhad času po patrech (klíč = římská číslice patra). */
export const TEACHER_FLOORS: Record<string, TeacherFloor> = localize({
  I: {
    basic: 'asi 20 až 40 minut, jedna vyučovací hodina (playtest 24. 11. 2026: za 45 minut ji dohrálo všech 18 žáků, nejpomalejším zabrala skoro celou vyučovací hodinu)',
    deep: 'asi 20 až 30 minut, se základní cestou jedna až dvě vyučovací hodiny (týž playtest: 12 z 18 žáků po bráně pokračovalo do Hlubších síní a 10 z nich je za 45 minut prošlo celé nebo skoro celé; za tu dobu žáci dohráli 9 až 22 komnat, medián kolem 15)',
  },
  II: { basic: 'asi 40 až 50 minut, jedna vyučovací hodina, pomalejším se brána nemusí vejít (odhad bez měření)', deep: 'asi 60 až 90 minut, dvě vyučovací hodiny (odhad bez měření)' },
  III: { basic: 'asi 25 až 45 minut, jedna vyučovací hodina, pomalejší dohrají bránu na začátku další (odhad bez měření)', deep: 'asi 45 až 90 minut, jedna až dvě vyučovací hodiny (odhad bez měření)' },
  IV: { basic: 'asi 25 až 60 minut, pro běžnou třídu dvě vyučovací hodiny: IV-0 až IV-3 a IV-4 až IV-7 (odhad bez měření)', deep: 'asi 45 až 90 minut, jedna až dvě vyučovací hodiny, hodí se pro seminář (odhad bez měření)' },
  // Šest nových témat a asi 60 úloh: látka dvou hodin (docs/PATRO-V.md, kap. 7; DD-10). Upřesní ho hodina se třídou.
  V: { basic: 'asi 60 až 90 minut, dvě vyučovací hodiny: V-0 až V-3 a V-4 až V-7 (odhad bez měření)', deep: 'asi 60 až 90 minut, dvě vyučovací hodiny (odhad bez měření)' },
  // Finále Hlubší síně nemá (docs/FINALE.md).
  F: { basic: 'asi 25 až 35 minut, jedna vyučovací hodina i s povídáním o epilogu (odhad bez měření)', deep: 'žádné, Finále je nemá' },
});

/** Komnaty po id. Kvíz popisuje, co otázka ověřuje; losované otázky označí blok sám. */
export const TEACHER_ROOMS: Record<string, TeacherRoom> = localize({
  // Patro I: Předsíň Prvního Světla
  'I-0': { concept: 'Úvod: krystal se dá rozsvítit (bez nového pojmu)' },
  'I-1': { concept: 'Bit: dva stavy, svítí, nebo mlčí', goals: ['bit'] },
  'I-2': { concept: 'Hodnoty bitu 1 a 0, řada bitů jako kombinace', notation: 'světlo = 1, stín = 0', goals: ['bit'] },
  'I-3': {
    concept: 'Počet kombinací n bitů',
    notation: 'počet kombinací = 2ⁿ',
    quiz: ['počet kombinací o bit delší řady', 'počet kombinací n bitů'],
    goals: ['kombinace'],
  },
  'I-4': { concept: 'Poziční hodnota: řád, váha řádu, základ soustavy 2', notation: '101₂ = 1·2² + 0·2¹ + 1·2⁰ = 5', goals: ['dvojkova'] },
  'I-5': {
    concept: 'Převod z desítkové do dvojkové soustavy (hladový postup, dělení dvěma)',
    notation: '13 = 8 + 4 + 1 = 1101₂',
    quiz: ['zápis čísla do 15 čtyřmi bity'],
    goals: ['dvojkova'],
  },
  'I-6': {
    concept: 'Převod z dvojkové do desítkové soustavy (Hornerovo schéma)',
    notation: '1101₂ = 8 + 4 + 1 = 13',
    quiz: ['přečtení čtyřbitového čísla'],
    goals: ['dvojkova'],
  },
  'I-7': { concept: 'Brána: čtení i zápis čísel na čtyřech bitech, bez vah', notation: '1011₂ = 11; 6 = 0110₂', goals: ['dvojkova'] },
  'I-8': { concept: 'Pátý bit a mocniny dvojky', notation: '2⁰ … 2¹⁰ = 1, 2, 4, …, 1024', goals: ['dvojkova'] },
  'I-9': {
    concept: 'Sudost a lichost podle nejnižšího bitu, dělitelnost mocninami dvou',
    notation: '1100₂ = 12; 12 : 4 = 3',
    quiz: ['liché číslo podle nejnižšího bitu', 'kolikrát jde číslo vydělit dvěma (nuly vpravo)'],
  },
  'I-10': {
    concept: 'Bajt (osm bitů) a největší číslo n bitů',
    notation: '1111 1111₂ = 2⁸ − 1 = 255',
    quiz: ['největší číslo n bitů (2ⁿ − 1)', 'kolik bitů je potřeba na dané číslo'],
    goals: ['bajt', 'kombinace'],
  },
  'I-11': {
    concept: 'Grayův kód: sousední kombinace se liší jediným bitem',
    notation: '00 → 01 → 11 → 10',
    quiz: ['nejmenší počet kroků přes všech 2ⁿ kombinací', 'dvě kombinace, které se liší jediným bitem'],
    goals: ['kombinace'],
  },
  'I-12': {
    concept: 'Převody oběma směry na osmi bitech (bajt) a čtení zleva bez znalosti vah (Hornerovo schéma)',
    notation: '201 = 128 + 64 + 8 + 1 = 1100 1001₂; 101101₂: 1 → 2 → 5 → 11 → 22 → 45',
    quiz: ['jeden krok čtení zleva: zdvojit a přičíst nový bit', 'mezivýsledky čtení zleva u čtyř nebo pěti bitů'],
    goals: ['dvojkova', 'bajt'],
  },
  'I-13': {
    concept: 'Šestnáctková číslice: čtyři bity jako jeden znak',
    notation: '1101₂ = 13 = D₁₆',
    quiz: ['čtveřice bitů jako šestnáctková číslice', 'glyf jako čtveřice bitů (strany 8, 4, 2, 1)'],
    goals: ['sestnactkova'],
  },
  'I-14': {
    concept: 'Bajt jako dvě šestnáctkové číslice',
    notation: '1011 0110₂ = B6₁₆ = 11 · 16 + 6 = 182',
    quiz: ['bajt zapsaný dvěma šestnáctkovými číslicemi', 'hodnota bajtu 88₁₆ v barvě #FF8800'],
    goals: ['sestnactkova', 'bajt'],
  },
  'I-15': {
    concept: 'Velká brána: Grayův kód z libovolné kombinace, druh čísla podle bitů (lichost, dělitelnost mocninou dvojky, velikost), bajt a jeho šestnáctkový zápis',
    notation: '255 = 1111 1111₂ = FF₁₆; 248 = 1111 1000₂ je největší násobek osmi',
    goals: ['bajt', 'sestnactkova'],
  },

  // Patro II: Síň Počtářů
  'II-0': { concept: 'Úvod: součet dvou bitů', notation: '1 + 1 = 10₂', goals: ['scitani'] },
  'II-1': {
    concept: 'Přičtení jedničky a přenos (carry)',
    notation: '0111₂ + 1 = 1000₂ (7 + 1 = 8)',
    quiz: ['kombinace po přičtení jedničky', 'kolik bitů změní přičtení jedničky'],
    goals: ['scitani'],
  },
  'II-2': {
    concept: 'Sčítání pod sebou ve dvojkové soustavě',
    notation: '10₂ + 10₂ = 100₂; 1101₂ + 1001₂ = 10110₂',
    quiz: ['součet dvou čtyřbitových čísel', 'do kterého řádu jde přenos ze sloupce'],
    goals: ['scitani'],
  },
  'II-3': {
    concept: 'Sčítání s přenosem: tři jedničky ve sloupci',
    notation: '1 + 1 + 1 = 11₂: dole 1, přenos 1',
    quiz: ['zápis a přenos, když se ve sloupci sečtou tři jedničky'],
    goals: ['scitani'],
  },
  'II-4': {
    concept: 'Řetězení přenosu přes víc sloupců',
    notation: '011111₂ + 1 = 100000₂ (31 + 1 = 32)',
    quiz: ['kolik bitů nejvýš potřebuje součet dvou n-bitových čísel'],
    goals: ['scitani'],
  },
  'II-5': {
    concept: 'Přetečení (overflow) v pevném počtu bitů',
    notation: '1100₂ + 0110₂ = (1)0010₂, ve čtyřech bitech zbude 0010₂',
    quiz: ['kolik bitů potřebuje součet, aby se vešel', '255 + 1 v jednom bajtu'],
    goals: ['preteceni'],
  },
  'II-6': {
    concept: 'Bitový posun: vlevo násobí dvěma, vpravo dělí dvěma',
    notation: '0101₂ << 1 = 1010₂; 1101₂ >> 1 = 0110₂, zbytek 1',
    quiz: ['posun vpravo jako dělení dvěma', 'posun o několik míst vlevo jako násobení mocninou dvojky'],
    goals: ['posun'],
  },
  'II-7': {
    concept: 'Brána: sčítání s přenosem a posuny',
    notation: '0110₂ + 0111₂ = 1101₂; 0101₂ << 2 = 10100₂',
    quiz: ['co po přetečení zůstane ve čtyřech bitech', 'posun vlevo o dvě nebo tři místa'],
    goals: ['scitani', 'preteceni', 'posun'],
  },
  'II-8': {
    concept: 'Odčítání s výpůjčkou',
    notation: '1000₂ − 0001₂ = 0111₂ (8 − 1 = 7)',
    quiz: ['rozdíl dvou čtyřbitových čísel', 'počet výpůjček v rozdílu'],
    goals: ['odcitani'],
  },
  'II-9': {
    concept: 'Dvojkový zápis jako návod: · 2 a + 1 (Hornerovo schéma)',
    notation: '1 · 2 = 2; 2 · 2 + 1 = 5; 5 · 2 + 1 = 11',
    quiz: ['posloupnost · 2 a + 1 podle dvojkového zápisu', 'nejmenší počet zdvojení z 1 na mocninu dvojky'],
    goals: ['posun'],
  },
  'II-10': {
    concept: 'Násobení posunem a sčítáním',
    notation: '101₂ · 11₂ = 101₂ + 1010₂ = 1111₂ (5 · 3 = 15)',
    quiz: ['počet posunutých kopií podle jedniček druhého činitele'],
    goals: ['posun', 'scitani'],
  },
  'II-11': {
    concept: 'Dělení mocninou dvojky posunem vpravo, zbytek',
    notation: '45 : 4 = 11 zb. 1; 101101₂ >> 2 = 1011₂',
    quiz: ['zbytek po dělení mocninou dvojky', 'dělitelnost osmi podle nul vpravo'],
    goals: ['posun'],
  },
  'II-12': {
    concept: 'Sčítání tří čísel: přenos o dvě místa',
    notation: '1111₂ + 1111₂ + 1111₂ = 101101₂ (15 + 15 + 15 = 45)',
    quiz: ['pět jedniček ve sloupci: zápis a přenos'],
    goals: ['scitani'],
  },
  'II-13': {
    concept: 'Dvojkový doplněk: záporná čísla, odčítání sčítáním, přetečení se znaménkem',
    notation: '−3 = 1101₂; 7 − 3: 0111₂ + 1101₂ = (1)0100₂',
    quiz: ['zápis záporného čísla ve čtyřech bitech', 'součet s doplňkem ve čtyřech bitech', 'přetečení se znaménkem (rozsah −8 až 7)'],
    goals: ['doplnek'],
  },
  'II-14': {
    concept: 'Nejkratší cesta mezi čísly: · 2, : 2, + 1, − 1',
    notation: '12 · 2 · 2 − 1 = 47',
    quiz: ['nejmenší počet tahů z čísla na číslo', 'násobení mocninou dvojky posunem vlevo'],
    goals: ['posun'],
  },
  'II-15': {
    concept: 'Velká brána: odčítání s výpůjčkou, násobení a nejkratší cesta',
    notation: '101₂ · 110₂ = 1010₂ + 10100₂ = 11110₂ (5 · 6 = 30)',
    quiz: ['zbytek po dělení mocninou dvojky', 'součet s doplňkem ve čtyřech bitech'],
    goals: ['odcitani', 'posun', 'doplnek'],
  },

  // Patro III: Zahrada Bran
  'III-0': { concept: 'Úvod: vstup a výstup obvodu' },
  'III-1': { concept: 'NOT (negace)', notation: '¬0 = 1; ¬1 = 0; ¬¬A = A', quiz: ['dvojí negace'], goals: ['hradla'] },
  'III-2': {
    concept: 'AND (konjunkce) a pravdivostní tabulka',
    notation: 'A ∧ B',
    quiz: ['kdy platí AND', 'počet řádků tabulky pro n vstupů'],
    goals: ['hradla', 'tabulka'],
  },
  'III-3': {
    concept: 'OR (disjunkce)',
    notation: 'A ∨ B',
    quiz: ['kdy OR neplatí', 'řádky, ve kterých se liší AND a OR'],
    goals: ['hradla', 'tabulka'],
  },
  'III-4': {
    concept: 'XOR (vylučovací disjunkce)',
    notation: 'A ⊻ B',
    quiz: ['XOR dvou jedniček', 'čtení A ⊻ B jako výroku', 'XOR jako nižší řád součtu'],
    goals: ['hradla', 'tabulka'],
  },
  'III-5': {
    concept: 'Pravdivostní tabulka: poznat hradlo podle tabulky',
    notation: 'n vstupů → 2ⁿ řádků',
    quiz: ['v kolika řádcích platí AND, nebo OR se třemi či čtyřmi vstupy'],
    goals: ['tabulka'],
  },
  'III-6': {
    concept: 'Skládání hradel: NAND, NOR, XNOR',
    notation: 'NAND = ¬(A ∧ B); NOR = ¬(A ∨ B); XNOR = ¬(A ⊻ B)',
    quiz: ['kdy NAND dává 0', 'XOR a za ním NOT dá XNOR', 'zápis obvodu OR a za ním NOT'],
    goals: ['hradla'],
  },
  'III-7': { concept: 'Brána: tabulka složeného obvodu a stavba podle tabulky', notation: '¬A; A ∧ B; A ∨ B; A ⊻ B', goals: ['hradla', 'tabulka'] },
  'III-8': {
    concept: 'De Morganovy zákony',
    notation: '¬(A ∧ B) = ¬A ∨ ¬B; ¬(A ∨ B) = ¬A ∧ ¬B',
    quiz: ['jiný zápis ¬(A ∨ B)', 'negace složeného výroku v češtině'],
    goals: ['demorgan'],
  },
  'III-9': {
    concept: 'Ekvivalence a implikace',
    notation: 'A ⇔ B = ¬(A ⊻ B); A ⇒ B = ¬A ∨ B',
    quiz: ['kdy implikace neplatí', 'ekvivalence jako negace XOR'],
    goals: ['tabulka'],
  },
  'III-10': {
    concept: 'Funkce většiny se třemi vstupy',
    notation: 'M(A, B, C) = (A ∧ B) ∨ (A ∧ C) ∨ (B ∧ C)',
    quiz: ['v kolika řádcích tabulky platí funkce většiny'],
    goals: ['tabulka'],
  },
  'III-11': {
    concept: 'NAND jako univerzální hradlo',
    notation: '¬A = NAND(A, A); A ∨ B = NAND(¬A, ¬B)',
    quiz: ['kolik NAND stačí na NOT', 'proč je NAND univerzální'],
    goals: ['hradla'],
  },
  'III-12': {
    concept: 'Bitové operace s maskou (AND, OR, XOR)',
    notation: '1011 0110 AND 0000 1111 = 0000 0110',
    quiz: ['maska, která vynuluje levou čtveřici', 'XOR s maskou samých jedniček'],
    goals: ['hradla'],
  },
  'III-13': { concept: 'Šifra XOR, písmena jako čísla (ASCII)', notation: '(Z ⊻ K) ⊻ K = Z', quiz: ['dvojí XOR stejným klíčem'], goals: ['ascii'] },
  'III-14': {
    concept: 'Zjednodušení obvodu: stejná tabulka, méně hradel',
    notation: '(A ∨ B) ∧ ¬(A ∧ B) = A ⊻ B',
    quiz: ['kdy jde obvod nahradit jedním hradlem', 'obvod, který se zjednoduší na XOR'],
    goals: ['tabulka'],
  },
  'III-15': {
    concept: 'Velká brána: tabulka pod závojem, NAND a maska',
    notation: '¬(A ∧ B) = ¬A ∨ ¬B; ¬A = NAND(A, A)',
    goals: ['demorgan', 'hradla'],
  },

  // Patro IV: Hlubina Strojů
  'IV-0': { concept: 'Úvod: obvod, který sečte dva bity', notation: '1 + 1 = 10₂', goals: ['scitacka'] },
  'IV-1': {
    concept: 'Poloviční sčítačka',
    notation: 'S = A ⊻ B; P = A ∧ B',
    quiz: ['proč na nižší řád součtu nestačí OR', 'proč poloviční sčítačka nedá 11₂'],
    goals: ['scitacka'],
  },
  'IV-2': {
    concept: 'Úplná sčítačka (se vstupem přenosu)',
    notation: 'S = A ⊻ B ⊻ P; P doleva = (A ∧ B) ∨ (P ∧ (A ⊻ B))',
    quiz: ['výstupy poloviční sčítačky pro dané vstupy', 'výstupy úplné sčítačky pro dané vstupy'],
    goals: ['scitacka'],
  },
  'IV-3': {
    concept: 'Součástka a abstrakce: řetěz úplných sčítaček',
    notation: 'n sčítaček → n-bitová čísla, součet má n + 1 bitů',
    quiz: ['počet sčítaček pro dvě osmibitová čísla', 'přenos 1 do nejnižší sčítačky přičte jedničku'],
    goals: ['scitacka', 'soucastky'],
  },
  'IV-4': {
    concept: 'Porovnávač (komparátor)',
    notation: 'A = B ⇔ (A₂ ⇔ B₂) ∧ (A₁ ⇔ B₁)',
    quiz: ['porovnání čísel, která se liší v jediném bitu'],
    goals: ['porovnavac'],
  },
  'IV-5': {
    concept: 'Multiplexor',
    notation: 'Q = (A ∧ ¬V) ∨ (B ∧ V)',
    quiz: ['k čemu je NOT na voliči', 'výstup multiplexoru pro dané vstupy'],
    goals: ['multiplexor'],
  },
  'IV-6': {
    concept: 'Dekodér',
    notation: 'n bitů → 2ⁿ výstupů',
    quiz: ['počet výstupů dekodéru pro n bitů', 'výstup, který rozsvítí dané číslo'],
    goals: ['dekoder'],
  },
  'IV-7': {
    concept: 'Brána: sčítačka, multiplexor a porovnávač',
    notation: 'S = A ⊻ B ⊻ P; Q = (A ∧ ¬V) ∨ (B ∧ V)',
    quiz: ['součet řetězem tří sčítaček', 'moderní jméno multiplexoru'],
    goals: ['scitacka', 'porovnavac', 'multiplexor', 'soucastky'],
  },
  'IV-8': {
    concept: 'Zpětná vazba a klopný obvod RS (paměť)',
    notation: 'Q = ¬(R ∨ ¬Q); ¬Q = ¬(S ∨ Q)',
    quiz: ['co klopný obvod RS drží, když S = R = 0'],
    goals: ['zpetnaVazba', 'klopnyObvod'],
  },
  'IV-9': {
    concept: 'Hodinový signál a klopný obvod D',
    notation: 'při tepu Q ← D; jinak Q drží',
    quiz: ['co ukazuje klopný obvod D mezi tepy'],
    goals: ['klopnyObvod'],
  },
  'IV-10': {
    concept: 'Registr a posuvný registr',
    notation: '011₂ → 110₂ (3 · 2 = 6)',
    quiz: ['obsah posuvného registru po jednom tepu'],
    goals: ['klopnyObvod', 'posun'],
  },
  'IV-11': { concept: 'Čítač', notation: 'při tepu Q ← Q + 1 (mod 2ⁿ)', quiz: ['stav tříbitového čítače po několika tepech'], goals: ['citac'] },
  'IV-12': {
    concept: 'Sčítačka-odčítačka: odčítání přes dvojkový doplněk',
    notation: 'A − B = A + ¬B + 1',
    quiz: ['proč při odčítání vstupuje do nejnižší sčítačky přenos 1'],
    goals: ['doplnek', 'soucastky'],
  },
  'IV-13': {
    concept: 'ALU (její logická část) a kód operace',
    notation: 'kód 00₂ → AND; 01₂ → OR; 10₂ → XOR; 11₂ → NAND',
    quiz: ['čí výsledek pustí kód operace 10₂'],
    goals: ['multiplexor', 'soucastky'],
  },
  'IV-14': {
    concept: 'Násobička z AND a sčítaček',
    notation: 'A·B = A·B₁ + 2·A·B₂ + 4·A·B₄ + …',
    quiz: ['počet AND v násobičce dvou tříbitových čísel'],
    goals: ['scitacka', 'soucastky'],
  },
  'IV-15': {
    concept: 'Velká brána: čítač s chodem (losovaný krok a nulování, nebo držení) a ALU s operací součet a příznakem přenosu; kombinační a sekvenční obvod',
    notation: 'registry + hodiny + ALU + řadič = procesor',
    quiz: ['sekvenční obvod: který potřebuje hodinový signál'],
    goals: ['citac', 'klopnyObvod', 'soucastky'],
  },

  // Patro V: Archiv Hlasů
  'V-0': { concept: 'Úvod: znak ze čtyř stran zapisuje čtyři bity (bez nového pojmu)' },
  'V-1': {
    concept: 'Šestnáctková číslice jako zápis čtyř bitů, bajt jako dvě šestnáctkové číslice; šestnáctkovou soustavu poprvé potká i hráč základní cesty',
    notation: '1010₂ = A₁₆; 1010 1100₂ = AC₁₆',
    quiz: ['proč má šestnáctková soustava 16 číslic', 'bajt dvěma šestnáctkovými číslicemi'],
    goals: ['sestnactkova', 'bajt'],
  },
  'V-2': {
    concept: 'Znak jako číslo podle tabulky ASCII, velké a malé písmeno se liší jedním bitem',
    notation: 'E = 45₁₆ = 0100 0101₂',
    quiz: ['kterým bitem se liší velké a malé písmeno', 'proč v ASCII nejsou česká písmena'],
    goals: ['ascii'],
  },
  'V-3': {
    concept: 'Barva jako tři bajty RGB, zápis #RRGGBB, sčítání světel',
    notation: '#FF8800: červená 255, zelená 136, modrá 0',
    quiz: ['kolik barev rozliší tři bajty', 'součet červeného a zeleného světla'],
    goals: ['obrazZvuk'],
  },
  'V-4': {
    concept: 'Rastrový obraz: rozlišení a barevná hloubka, velikost obrazu, volba podle druhu obrazu',
    notation: 'velikost = šířka · výška · hloubka',
    quiz: ['velikost obrazu v bajtech z rozlišení a počtu odstínů', 'jak se projeví malá barevná hloubka'],
    goals: ['obrazZvuk', 'velikost'],
  },
  'V-5': {
    concept: 'Digitalizace zvuku: vzorkovací frekvence, bitová hloubka a zkreslení při řídkém vzorkování (aliasing)',
    notation: 'vzorkovací frekvence > 2 · nejvyšší frekvence zvuku',
    quiz: ['proč CD vzorkuje 44 100krát za sekundu', 'co řídké vzorkování v telefonu ztratí'],
    goals: ['obrazZvuk', 'velikost'],
  },
  'V-6': {
    concept: 'Bezztrátová komprese (délky úseků, RLE), kdy nepomůže, a ztrátová komprese: co zahodit a kdy to nejde',
    notation: 'AAAAAAAABBBB → 8A4B',
    quiz: ['zápis řady délkami úseků', 'proč se zkrácené fotky dál nezmenší'],
    goals: ['komprese', 'velikost'],
  },
  'V-7': {
    concept: 'Brána: text, obraz a zvuk jako čísla, velikost záznamu a volba, co smí být ztrátové',
    notation: '0100 1000₂ = 72 = H; 8 · 8 · 2 = 128 bitů = 16 bajtů',
    quiz: ['co znamená bajt bez znalosti kódování', 'moderní jméno znakové tabulky'],
    goals: ['ascii', 'obrazZvuk', 'komprese', 'velikost'],
  },
  'V-8': {
    concept: 'Paritní bit: doplnění na sudý počet jedniček a odhalení jedné chyby',
    notation: 'C = 100 0011₂ → 1100 0011₂',
    quiz: ['co paritní bit udělá po dvou chybách', 'poškozený bajt podle počtu jedniček'],
    goals: ['parita'],
  },
  'V-9': {
    concept: 'Dvourozměrná parita: místo jedné chyby z řádku a sloupce a její oprava',
    notation: 'n · n bitů, 2n paritních bitů',
    quiz: ['chyba v samotném paritním bitu', 'počet paritních bitů pro desku n · n'],
    goals: ['parita'],
  },
  'V-10': {
    concept: 'Hammingův kód (7,4): tři paritní bity najdou a opraví jednu chybu ze sedmi míst',
    notation: 'místo chyby = součet vah, které nesedí; 1 + 4 = 5',
    quiz: ['počet paritních bitů pro 15 míst', 'místo chyby podle kruhů, které se ozvaly'],
    goals: ['parita', 'dvojkova'],
  },
  'V-11': {
    concept: 'Unicode a UTF-8: písmeno s diakritikou má dva bajty, text čtený jinou znakovou sadou',
    notation: 'r = 72₁₆; ř = C5 99₁₆',
    quiz: ['velikost českého slova v bajtech', 'co je v bajtech emoji'],
    goals: ['ascii', 'velikost'],
  },
  'V-12': {
    concept: 'Kód s proměnnou délkou (prefixový, Huffmanův): čtení podle stromu a rozmístění znaků podle četnosti',
    notation: 'A = 0, K = 10, R = 110, T = 111',
    quiz: ['délka slova v bitech podle kódů', 'proč jde zprávu číst bez mezer'],
    goals: ['komprese', 'velikost'],
  },
  'V-13': {
    concept: 'Jednotky kB, MB, GB a odhad velikosti se zdůvodněním',
    notation: '512 GB = 512 000 MB; 512 000 : 4 = 128 000',
    quiz: ['minuty hudby z CD na disku', 'čím se liší odhad od hádání'],
    goals: ['velikost'],
  },
  'V-14': {
    concept: 'Adresa a ukazatel, spojový seznam, vložení prvku přepsáním jednoho ukazatele',
    notation: '[3A] = K, 5C; [5C] = O, 91',
    quiz: ['rozdíl mezi adresou a obsahem', 'ukazatel na sebe a nekonečná smyčka'],
    goals: ['sestnactkova'],
  },
  'V-15': {
    concept: 'Velká brána: oprava Hammingovým kódem, ukazatele, UTF-8 a prefixový kód v jednom záznamu',
    notation: 'komprese → kontrola chyb → adresa',
    quiz: ['pořadí komprese a ochrany proti chybám', 'moderní jméno ukazatele'],
    goals: ['parita', 'ascii', 'komprese'],
  },
  // Finále: Srdce Observatoře
  'F-0': { concept: 'Úvod: stroj drží hodnotu i mezi kroky (registr), záleží na pořadí kroků' },
  'F-1': {
    concept: 'Instrukce: operační kód a operand v jednom bajtu, čtení i zápis',
    notation: '25₁₆ = přičti 5; 31₁₆ = zdvoj',
    quiz: ['tentýž bajt jako znak a jako instrukce', 'co říká operační kód'],
    goals: ['program', 'sestnactkova'],
  },
  'F-2': {
    concept: 'Program jako posloupnost instrukcí, ladění krok po kroku a nahrazení kratším programem se stejným výsledkem',
    notation: 'vlož 3; zdvoj; přičti 1 → 7',
    quiz: ['výsledek programu o třech instrukcích', 'proč záleží na pořadí instrukcí'],
    goals: ['program'],
  },
  'F-3': {
    concept: 'Skok a nekonečná smyčka, vlastní program o dvou instrukcích, části procesoru',
    notation: '5F₁₆ = převrať bity; 61₁₆ = skoč na řádek 1',
    quiz: ['co udělá smyčka se sčítáním na čtyřech bitech', 'co je program'],
    goals: ['program', 'soucastky'],
  },
});

// --- Karta patra ---

/** Otázky kvízu komnaty, u smíšené komnaty ze všech částí v pořadí. */
export const quizOf = (level: LevelDef): QuizItem[] => partsOf(level).flatMap((p) => p.quiz ?? []);

/** Cíl z PLAN 1.1 a komnaty, které ho pokrývají. */
export interface GoalUse {
  id: GoalId;
  area: string;
  label: string;
  rooms: string[];
}

/** Cíle, které vybrané komnaty pokrývají, v pořadí PLAN 1.1. */
export function goalsIn(levels: LevelDef[], notes: Record<string, TeacherRoom> = TEACHER_ROOMS): GoalUse[] {
  return GOALS.map((g) => ({ ...g, rooms: levels.filter((l) => notes[l.id]?.goals?.includes(g.id)).map((l) => l.id) })).filter(
    (g) => g.rooms.length > 0,
  );
}

/** Cíle, které patro pokrývá jen v Hlubších síních: hráč jen základní cesty celé hry je nepotká. */
export function deepOnlyGoals(act: ActDef, notes: Record<string, TeacherRoom> = TEACHER_ROOMS, basicPath: LevelDef[] = BASIC_PATH): GoalUse[] {
  const basic = new Set(goalsIn(basicPath, notes).map((g) => g.id));
  return goalsIn(advancedRooms(act), notes).filter((g) => !basic.has(g.id));
}

/** Řádek karty: komnata, co učí a co ověřuje kvíz (drawn = losovaná čísla). */
export interface CardRow {
  level: LevelDef;
  note: TeacherRoom | undefined;
  quiz: { text: string; drawn: boolean }[];
}

/** Řádky karty patra pro vybrané komnaty (notes jde podstrčit v testech). */
export function cardRows(levels: LevelDef[], notes: Record<string, TeacherRoom> = TEACHER_ROOMS): CardRow[] {
  return levels.map((level) => {
    const note = notes[level.id];
    return { level, note, quiz: quizOf(level).map((item, k) => ({ text: note?.quiz?.[k] ?? '', drawn: typeof item === 'function' })) };
  });
}

// --- Pracovní list ---

/** Ze které části patra list bere otázky: základní cesta, Hlubší síně, nebo vše. */
export type WorksheetScope = 'basic' | 'deep' | 'all';

/** Volby části patra na obrazovce pracovního listu (popisky přepínače). */
export const WORKSHEET_SCOPES: { id: WorksheetScope; label: string }[] = localize([
  { id: 'basic', label: 'Základní cesta' },
  { id: 'deep', label: 'Hlubší síně' },
  { id: 'all', label: 'Vše' },
]);

/** Komnaty patra, které do zvolené části patří. */
export function worksheetRooms(act: ActDef, scope: WorksheetScope): LevelDef[] {
  return scope === 'basic' ? basicRooms(act) : scope === 'deep' ? advancedRooms(act) : act.levels;
}

/**
 * Otázky, které na list patří, i kdyby je kvíz komnaty neměl: velikost obrazu a krátký zápis učí Archiv
 * úlohami, takže v komnatě je kvíz opakovat nemusí. Na papíře je student spočítat má (DD-11).
 */
const PAPER: Record<string, QuizItem[]> = localize({ 'V-4': [qPictureSize], 'V-6': [qRunLength] });

/** Otázky komnat na list, každá jen jednou (stejný generátor bývá ve víc komnatách). */
const itemsIn = (levels: LevelDef[]): QuizItem[] => [...new Set(levels.flatMap((l) => [...quizOf(l), ...(PAPER[l.id] ?? [])]))];

/** Odkud list bere otázky: id komnat s kvízem. */
export const worksheetSources = (act: ActDef, scope: WorksheetScope): string[] =>
  worksheetRooms(act, scope)
    .filter((l) => quizOf(l).length > 0)
    .map((l) => l.id);

/** Otázka na papíře. written: student píše výpočet a odpověď sám, možnosti se netisknou. */
export type WorksheetQuestion = QuizQuestion & { written: boolean };

/** Losované otázky, které se ptají na jednu z možností („Které z těchto čísel…“): bez nich nedávají smysl. */
const NEEDS_OPTIONS: ReadonlySet<QuizItem> = new Set(localize([qOdd, qDivisible, qOddOctave]));

/** Odpověď, kterou jde rovnou napsat: číslo, nápis, glyfy, řada čísel nebo krátký zápis (7A2B6C). */
const VALUE = /^(asi |about )?(?=.*\d|[A-F]{1,2}$)[\dA-Z₂₁₆ →(),.]+$/;

/**
 * Losované číselné otázky se na papíře tisknou bez možností: učitel z nich pozná, jestli student převod
 * nebo velikost obrazu opravdu spočítá, a výsledek neprozradí ani délka odpovědi (DD-11).
 */
const isWritten = (item: QuizItem, q: QuizQuestion): boolean => typeof item === 'function' && !NEEDS_OPTIONS.has(item) && VALUE.test(q.options[q.correct]);

/**
 * Vybere až count otázek v náhodném pořadí, možnosti zamíchá. Aspoň polovina jsou otázky, u kterých
 * student odpověď píše (když jich část patra tolik má). Žádná otázka se neopakuje. Když jich část
 * patra má málo (základ patra I), losované otázky přijdou znovu s jinými čísly.
 */
function draw(items: QuizItem[], count: number, rng: Rng): WorksheetQuestion[] {
  const out: WorksheetQuestion[] = [];
  const seen = new Set<string>();
  const add = (item: QuizItem) => {
    for (let t = 0; t < 6 && out.length < count; t++) {
      const q = typeof item === 'function' ? item(rng) : item;
      if (!seen.has(q.question)) {
        seen.add(q.question);
        out.push({ ...shuffleOptions(q, rng), written: isWritten(item, q) });
        return;
      }
      if (typeof item !== 'function') return;
    }
  };
  // Druh otázky je u každého losu stejný, stačí ho poznat z jednoho.
  const toWrite = shuffled(rng, items.filter((i) => typeof i === 'function' && isWritten(i, i(seeded(1))))).slice(0, Math.ceil(count / 2));
  for (const item of [...toWrite, ...shuffled(rng, items.filter((i) => !toWrite.includes(i)))]) add(item);
  const drawn = items.filter((i) => typeof i === 'function');
  for (let round = 0; round < 3 && out.length < count; round++) for (const item of shuffled(rng, drawn)) add(item);
  return shuffled(rng, out);
}

/** Otázky pracovního listu. U „Vše“ půl ze základní cesty a půl z Hlubších síní (když jedna část nestačí, doplní ji druhá). */
export function drawWorksheet(act: ActDef, scope: WorksheetScope, count: number, rng: Rng): WorksheetQuestion[] {
  if (scope !== 'all') return draw(itemsIn(worksheetRooms(act, scope)), count, rng);
  const deep = draw(itemsIn(advancedRooms(act)), Math.floor(count / 2), rng);
  const basic = draw(itemsIn(basicRooms(act)), count - deep.length, rng);
  const rest = count - basic.length - deep.length;
  const more = rest > 0 ? draw(itemsIn(advancedRooms(act)), count, rng).filter((q) => !deep.some((d) => d.question === q.question)) : [];
  return shuffled(rng, [...basic, ...deep, ...more.slice(0, rest)]);
}

/**
 * Slovníček do záhlaví listu: slova Lumenitů z otázek patra a jejich dnešní jména („oktáva = bajt“).
 * Otázky jsou ve slovech hry, bez slovníčku by učitel nepoznal, jestli student nezná bajt, nebo jen slovo oktáva.
 */
const WORDS: Record<string, { basic: string[]; deep: string[] }> = localize({
  I: {
    basic: ['krystal = bit', 'světlo = 1, stín = 0', 'nápis = číslo ve dvojkové soustavě', 'váha = poziční hodnota'],
    deep: ['oktáva = bajt (osm bitů)', 'čtveřice = čtyři bity (půlbajt)', 'glyf = šestnáctková číslice', 'tichý krok = krok v Grayově kódu'],
  },
  II: {
    basic: ['krystal = bit', 'světlo = 1, stín = 0', 'sloupec = řád', 'předání doleva = přenos (carry)', 'nádoba = pevný počet bitů', 'co se do nádoby nevejde = přetečení (overflow)'],
    deep: ['doplněk = dvojkový doplněk', 'kopie = částečný součin', 'zdvojit, rozpůlit = posun o jedno místo'],
  },
  III: {
    basic: [
      'runa = logické hradlo',
      'světlo = 1, stín = 0',
      'lampa = výstup',
      'deska zákona = pravdivostní tabulka',
      'Obraceč = NOT',
      'Pouto = AND',
      'Rozcestí = OR',
      'Výluka = XOR',
      'Zlomené pouto = NAND',
      'Zavřené rozcestí = NOR',
      'Rovnost = XNOR',
    ],
    deep: ['Důsledek = implikace', 'Hlas většiny = funkce většiny', 'čtveřice = čtyři bity (půlbajt)'],
  },
  IV: {
    basic: [
      'lampa = výstup',
      'Obraceč = NOT',
      'Pouto = AND',
      'Rozcestí = OR',
      'Výluka = XOR',
      'Rovnost = XNOR',
      'Malý počtář = poloviční sčítačka',
      'Velký počtář = úplná sčítačka',
      'Strážce shody = porovnávač (komparátor)',
      'výhybka = multiplexor',
      'rozdělovač = dekodér',
    ],
    deep: [
      'Zlomené pouto = NAND',
      'tep = hodinový signál',
      'ozvěna = klopný obvod RS',
      'ozvěna s tepem = klopný obvod D',
      'řada ozvěn = registr',
      'počítadlo hvězd = čítač',
      'násobicí stroj = násobička',
    ],
  },
  V: {
    basic: [
      'krystal = bit',
      'oktáva = bajt (osm bitů)',
      'glyf = šestnáctková číslice',
      'Kniha znaků = tabulka ASCII',
      'mřížka = rozlišení',
      'bod = pixel',
      'odstíny = barevná hloubka',
      'měření = vzorek',
    ],
    deep: [
      'hlídač = paritní bit',
      'kříž hlídačů = dvourozměrná parita',
      'kruhy = Hammingův kód',
      'kódy písmen = prefixový kód',
      'police = místo v paměti',
      'odkaz = ukazatel',
    ],
  },
  F: {
    basic: [
      'krystal = bit',
      'oktáva = bajt (osm bitů)',
      'glyf = šestnáctková číslice',
      'Srdce = procesor s jedním registrem',
      'rozkaz = instrukce',
      'Kniha rozkazů = instrukční sada',
      'píseň = program',
      'řádek = adresa instrukce',
    ],
    deep: [],
  },
});

/**
 * Dvojice slovníčku pro zvolenou část patra. Dnešní jméno, na které se některá otázka listu ptá, vynechá, a vynechá
 * i jména tolika dalších možností, aby správná nezbyla jako jediná, kterou slovníček nevysvětluje.
 */
export function worksheetWords(act: ActDef, scope: WorksheetScope, questions: readonly WorksheetQuestion[]): string[] {
  const words = WORDS[act.numeral] ?? { basic: [], deep: [] };
  // Hlubší síně stojí na základu patra, jejich list proto dostane i jeho slova.
  const pairs = [...words.basic, ...(scope === 'basic' ? [] : words.deep)];
  const hidden = new Set<string>();
  /** Dvojice, které možnost vysvětlují. Krátké možnosti (čísla, písmena) žádné jméno nenesou. */
  const naming = (option: string) =>
    /\p{L}{3}/u.test(option) ? pairs.filter((pair) => !hidden.has(pair) && pair.split(' = ').slice(1).join(' = ').toLowerCase().includes(option.toLowerCase())) : [];
  for (const q of questions.filter((x) => !x.written)) {
    const answer = naming(q.options[q.correct]);
    if (answer.length === 0) continue;
    for (const pair of answer) hidden.add(pair);
    // Zůstat smí nejvýš jedno jméno špatné možnosti, a to nejzákladnější (slovníček začíná krystalem a oktávou).
    const others = q.options.flatMap(naming).sort((a, b) => pairs.indexOf(a) - pairs.indexOf(b));
    for (const pair of others.slice(1)) hidden.add(pair);
  }
  return pairs.filter((pair) => !hidden.has(pair));
}

/** Potřebuje list Knihu rozkazů? Otázky Finále se ptají na oktávy, které jinak přečte jen hra. */
export const needsCommandBook = (act: ActDef, scope: WorksheetScope): boolean => worksheetRooms(act, scope).some((l) => partsOf(l).some((p) => p.kind === 'song'));
