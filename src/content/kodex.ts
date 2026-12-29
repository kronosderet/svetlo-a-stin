/**
 * Kodex: slovník pojmů, který se hráči „překládá“ komnatu po komnatě. Každá komnata odemyká
 * nejvýš jeden záznam (LevelDef.kodex); zobrazuje ho ui/KodexPanel.svelte, přečtené záznamy
 * drží postup (game/progress/). Kapitoly a pořadí v panelu určují komnaty pater, ne pořadí v poli.
 */
import { localize } from '../i18n';
import type { KodexEntry } from './types';

/** Všechny záznamy Kodexu; id je klíč, na který odkazují komnaty a postup. */
export const KODEX: KodexEntry[] = localize([
  {
    id: 'jiskra',
    glyph: 0b0001,
    ancientName: 'Krystal',
    modernName: 'Bit',
    ancient: 'Nejmenší kus světla. Buď svítí, nebo mlčí. Nic mezi tím.',
    modern:
      'Bit (z angl. binary digit) je nejmenší jednotka informace. Nabývá jedné ze dvou hodnot. Ve stroji to může být vyšší, nebo nižší napětí; zmagnetováno jedním, nebo opačným směrem; světlo, nebo tma.',
    today: 'Moderní procesor má desítky miliard tranzistorů. Každý z nich je drobný vypínač: proud buď pustí, nebo ne.',
  },
  {
    id: 'svit-stin',
    glyph: 0b0010,
    ancientName: 'Světlo a stín',
    modernName: '1 a 0',
    ancient: 'Lumenité psali jen dvěma znaky: světlem a stínem.',
    modern:
      'Světlo zapisujeme jako 1, stín jako 0. Řadu krystalů pak čteme jako řetězec číslic: rozsvícený a zhasnutý krystal dají 10 (čti jedna-nula, ne deset). Odteď uvidíš pod krystaly i moderní zápis.',
    today: 'Celý obsah tvého telefonu (fotky, zprávy, hudba) je jen velmi dlouhá řada nul a jedniček.',
  },
  {
    id: 'podoby',
    glyph: 0b0011,
    ancientName: 'Zákon zdvojení',
    modernName: '2ⁿ kombinací',
    ancient: 'Každý nový krystal zdvojí svět.',
    modern:
      'n bitů má 2ⁿ různých kombinací: 1 bit → 2, 2 bity → 4, 3 bity → 8, 8 bitů → 256. Důvod: každý další bit může každou dosavadní kombinaci doplnit buď nulou, nebo jedničkou.',
    formula: 'počet kombinací = 2ⁿ',
    today: 'Osm bitů tvoří bajt. Jeden bajt rozliší 256 hodnot, tolik odstínů má jeden barevný kanál pixelu.',
  },
  {
    id: 'vaha',
    glyph: 0b0100,
    ancientName: 'Váha světla',
    modernName: 'Poziční hodnota',
    ancient: 'Každý krystal váží dvakrát víc než soused po pravici.',
    modern:
      'Dvojková (binární) soustava je poziční: každé místo v zápisu (řád) má svou váhu. Základ soustavy je 2, a tak jsou váhy řádů mocniny dvou: zprava 1, 2, 4, 8, 16… Hodnota čísla (celková váha světla) je součet vah těch řádů, na kterých stojí 1. Desítková soustava má základ 10 a váhy řádů 1, 10, 100…',
    formula: '101₂ = 1·2² + 0·2¹ + 1·2⁰ = 4 + 0 + 1 = 5',
    today: 'Takhle počítač ukládá každé celé číslo: v paměti leží jen řada bitů a váhu každého bitu určuje jeho místo.',
  },
  {
    id: 'prevod',
    glyph: 0b0101,
    ancientName: 'Hledání vah',
    modernName: 'Převod do dvojkové soustavy',
    ancient: 'Nejdřív nejtěžší kámen, který se vejde. Pak další.',
    modern:
      'Hladový postup: projdi váhy od největší. Když se váha vejde do zbytku, zapiš 1 a odečti ji, jinak zapiš 0. Největší číslo z n bitů je 2ⁿ − 1, tedy samé jedničky. Druhý postup: číslo děl dvěma, podíl zase dvěma a tak dál až do nuly. Zbytky čti od posledního k prvnímu. Oba postupy jsou ve vzorci, dělení krok po kroku pod sebou.',
    // Řádky vzorce se zalomí (white-space: pre-line v KodexPanel.svelte a SummaryScreen.svelte).
    formula: '13 = 8 + 4 + 1 = 1101₂\n13 : 2 = 6 zb. 1\n6 : 2 = 3 zb. 0\n3 : 2 = 1 zb. 1\n1 : 2 = 0 zb. 1\nzbytky od posledního k prvnímu: 1101₂',
    today:
      'Když počítač vypisuje číslo na obrazovku, převádí ho do desítkové soustavy stejným postupem: dělí deseti a zbytky jsou desítkové číslice, od poslední k první.',
  },
  {
    id: 'mocniny',
    glyph: 0b1000,
    ancientName: 'Řada vah',
    modernName: 'Mocniny dvojky',
    ancient: 'Kámen váhy zapomene. Kdo zná řadu, nepotřebuje je vidět.',
    modern:
      'Váhy řádů jsou mocniny dvojky. Řády se číslují zprava od nuly a řád i váží 2ⁱ. Každá váha je dvojnásobkem předchozí. Vyplatí se znát řadu zpaměti aspoň do 2¹⁰ = 1024. Bit se značí b, bajt (osm bitů) B. Kilobajt (kB) je podle předpon SI 1000 B, kibibajt (KiB) 2¹⁰ = 1024 B.',
    formula: '2⁰ … 2¹⁰ = 1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024',
    today:
      'Proto mají paměti „divné“ velikosti jako 512 nebo 4096 bajtů. A proto disk s 1 TB ukáže ve Windows jen asi 931 GB: výrobce počítá po tisících, systém po 1024.',
  },
  {
    id: 'cteni',
    glyph: 0b0110,
    ancientName: 'Čtení nápisu',
    modernName: 'Převod z dvojkové soustavy',
    ancient: 'Sečti váhy krystalů, které svítí. Stín neváží nic.',
    modern:
      'Dvojkové číslo převedeš do desítkové soustavy tak, že sečteš váhy řádů, na kterých stojí 1. Jde to i zleva bez znalosti vah: začni nulou a u každé číslice dosavadní hodnotu zdvojnásob a přičti tu číslici.',
    formula: '1101₂: 1 → 1·2 + 1 = 3 → 3·2 + 0 = 6 → 6·2 + 1 = 13',
    today:
      'Postup zleva se jmenuje Hornerovo schéma. Počítač ho používá, když čte číslo napsané v textu, jen místo dvojkou násobí desítkou.',
  },
  {
    id: 'parita',
    glyph: 0b1001,
    ancientName: 'Sudá a lichá',
    modernName: 'Sudost a lichost, dělitelnost mocninami dvou',
    ancient: 'Lichost nese jediný krystal, ten nejlehčí. Všechny ostatní váhy jsou sudé.',
    modern:
      'Číslo je liché, právě když má nejnižší bit 1. Každá nula vpravo znamená jedno dělení dvěma beze zbytku: končí-li zápis dvěma nulami, je číslo dělitelné čtyřmi, třemi nulami osmi, k nulami číslem 2ᵏ. Pozor: v kódování dat znamená parita něco jiného, totiž jestli je v zápisu sudý, nebo lichý počet jedniček.',
    formula: '1100₂ = 12; dvě nuly vpravo, proto 12 : 4 = 3',
    today: 'Počítač pozná sudé číslo pohledem na nejnižší bit, bez dělení. Stejně rychle pozná dělitelnost čtyřmi nebo osmi.',
  },
  {
    id: 'venec',
    glyph: 0b1010,
    ancientName: 'Oktáva',
    modernName: 'Bajt',
    ancient: 'Osm krystalů v řadě. Když svítí všechny, oktáva váží dvě stě padesát pět.',
    modern:
      'Osm bitů tvoří bajt. Bajt má 2⁸ = 256 kombinací, tedy hodnoty 0 až 255. Obecně je největší číslo z n bitů tvořené samými jedničkami a platí pro něj 2ⁿ − 1. Přičteš-li k němu jedničku, všechny bity se změní na 0 a vlevo přibude 1: vznikne 2ⁿ.',
    formula: '11111111₂ = 2⁸ − 1 = 255',
    today:
      'Barva pixelu se obvykle ukládá do tří bajtů: červená, zelená a modrá. Každý kanál má tedy hodnoty 0–255 a dohromady vychází 256³, přes 16,7 milionu barev.',
  },
  {
    id: 'predsin',
    glyph: 0b0111,
    ancientName: 'Zákony Předsíně',
    modernName: 'Shrnutí patra I',
    ancient: 'Kdo projde Předsíní, umí světlem číst i psát.',
    modern:
      'Bit má dvě hodnoty. n bitů má 2ⁿ kombinací a zapíše čísla 0 až 2ⁿ − 1. Dvojková soustava má základ 2 a řády váží zprava 1, 2, 4, 8… Čtení: sečti váhy jedniček. Zápis: od největší váhy, která se vejde, nebo dělením dvěma.',
    formula: 'čtení 1011₂ = 8 + 2 + 1 = 11; zápis 6 = 4 + 2 = 0110₂',
    today:
      'Tohle je celá abeceda počítačů. Stojí na ní sčítání, logika i paměť, které čekají v dalších patrech observatoře.',
  },

  {
    id: 'gray',
    glyph: 0b1011,
    ancientName: 'Tichý krok',
    modernName: 'Grayův kód',
    ancient: 'Každým krokem jediná změna a žádná kombinace dvakrát.',
    modern:
      'Grayův kód seřadí všech 2ⁿ kombinací tak, že se sousední liší v jediném bitu. Zrcadlová stavba: vezmi kód pro n − 1 bitů, připiš ho ještě jednou pozpátku, první polovině dej vlevo 0 a druhé 1.',
    formula: '00 → 01 → 11 → 10',
    today:
      'Otočné snímače polohy (třeba v kolečku myši nebo v robotech) používají Grayův kód: když se mění jediný bit, nemůže čidlo při přechodu omylem přečíst úplně jinou hodnotu.',
  },
  {
    id: 'glyf',
    glyph: 0b1101,
    ancientName: 'Čtveřicový glyf',
    modernName: 'Šestnáctková číslice',
    ancient: 'Čtyři strany, čtyři světla, šestnáct znaků.',
    modern:
      'Čtyři bity mají 16 kombinací, a to je přesně jedna číslice šestnáctkové (hexadecimální) soustavy. Ta má základ 16 a číslice 0–9, pro 10 až 15 písmena A–F. Každá čtveřice bitů se tak přepíše jediným znakem.',
    formula: '1101₂ = 8 + 4 + 1 = 13 = D₁₆',
    today: 'Programátoři píšou šestnáctkově adresy v paměti, kódy chyb i barvy na webu. Je to jen kratší zápis dvojkových čísel.',
  },
  {
    id: 'dvojznak',
    glyph: 0b1110,
    ancientName: 'Dvojznak',
    modernName: 'Bajt šestnáctkově',
    ancient: 'Oktáva se dá napsat dvěma glyfy.',
    modern:
      'Bajt má osm bitů, tedy dvě čtveřice. Každá čtveřice je jedna šestnáctková číslice, takže se bajt zapíše dvěma znaky od 00₁₆ do FF₁₆. Levý znak váží šestnáctkrát víc než pravý.',
    formula: '1011 0110₂ = B6₁₆ = 11 · 16 + 6 = 182',
    today: 'Barva #FF8800 jsou tři bajty: červená FF₁₆ = 255, zelená 88₁₆ = 136, modrá 00₁₆ = 0. Dohromady oranžová.',
  },
  {
    id: 'predsin-hloub',
    glyph: 0b1111,
    ancientName: 'Hlubší zákony Předsíně',
    modernName: 'Shrnutí Hlubších síní I',
    ancient: 'Velkou bránou Předsíně projde, kdo nosí váhy v hlavě, pozná lichost podle jediného krystalu, chodí tichým krokem, čte oktávy a píše glyfy.',
    modern:
      'Váhy řádů jsou mocniny dvojky: 1, 2, 4, 8, 16… Lichost nese nejnižší bit a každá nula vpravo je jedno dělení dvěma beze zbytku. Oktáva (bajt) nese čísla 0 až 255, n bitů nejvýš 2ⁿ − 1. Grayův kód projde všechny kombinace po jediné změně. Šestnáctková soustava zapíše každou čtveřici bitů jedním znakem.',
    formula: '255 = 1111 1111₂ = FF₁₆',
    today: 'Tím končí abeceda dat. Všechno, co počítač uloží, se skládá z bajtů. Šestnáctkově se jen píšou, ať se dají číst.',
  },

  // Akt II, Síň Počtářů: glyfy mají rozsvícený střed.
  {
    id: 'dvojice',
    glyph: 0b10010,
    ancientName: 'Zákon dvojice',
    modernName: 'Sčítání pod sebou',
    ancient: 'Dvě světla jedné váhy jsou jedno světlo o sloupec vlevo. V každém sloupci stejně.',
    modern:
      'Dvě jedničky ve stejném sloupci dají dole nulu a jedničku o sloupec vlevo: 1 + 1 = 10, 10 + 10 = 100, 1000 + 1000 = 10000. Platí to v každém sloupci, protože každá váha je dvojnásobkem váhy vpravo: dvě světla s váhou w váží 2w, přesně jako jedno světlo o sloupec vlevo. Proto se čísla sčítají pod sebou: zarovnají se zprava a každý sloupec se sečte zvlášť.',
    formula: '10₂ + 10₂ = 100₂ (2 + 2 = 4); 1101₂ + 1001₂ = 10110₂ (13 + 9 = 22)',
    today:
      'V desítkové soustavě je to totéž s desítkou: deset jednotek je jedna desítka, deset desítek jedna stovka. Ve dvojkové stačí na přechod dvě světla. A protože zákon platí v každém sloupci stejně, skládá se sčítačka v procesoru z řady stejných kousků, jednoho na sloupec. Takovou řadu poskládáš v Hlubině Strojů.',
  },
  {
    id: 'preliti',
    glyph: 0b10001,
    ancientName: 'Předání',
    modernName: 'Přenos (carry)',
    ancient: 'Když krystal přeteče, zhasne a předá světlo sousedovi vlevo.',
    modern:
      'Přičtení jedničky: zprava měň jedničky na nuly, dokud nenarazíš na nulu, a tu změň na jedničku. Jednička, která se tak posouvá doleva, se jmenuje přenos. V desítkové soustavě je to totéž: 0999 + 1 = 1000.',
    formula: '0111₂ + 1 = 1000₂ (7 + 1 = 8)',
    today:
      'Počítadlo kilometrů v autě předává desítky stejně: 0999 → 1000. Přenos z nejvyššího bitu si procesor poznamená do zvláštního bitu, kterému se říká příznak přenosu (carry flag).',
  },
  {
    id: 'sloupec',
    glyph: 0b10011,
    ancientName: 'Zákon sloupce',
    modernName: 'Sčítání s přenosem',
    ancient: 'Spočítej světla ve sloupci. Každá dvojice přeteče, co zbude, zůstane dole.',
    modern:
      'V každém sloupci sečti oba bity a přenos zprava. Výsledek 0 až 3 zapiš dvojkově: nižší číslici napiš dolů, vyšší pošli jako přenos do dalšího sloupce.',
    formula: '0 → 0; 1 → 1; 2 → 0, přenos 1; 3 → 1, přenos 1',
    today:
      'Obvod, který tohle pravidlo počítá pro jeden sloupec, se jmenuje úplná sčítačka (full adder). Postavíš si ji v Hlubině Strojů.',
  },
  {
    id: 'kaskada',
    glyph: 0b10100,
    ancientName: 'Kaskáda',
    modernName: 'Řetězení přenosu',
    ancient: 'Přenos padá ze stupně na stupeň jako voda.',
    modern:
      'Přenos z jednoho sloupce může způsobit přenos v dalším, a tak dál přes celé číslo. Součet dvou n-bitových čísel má proto nejvýš n + 1 bitů.',
    formula: '011111₂ + 1 = 100000₂ (31 + 1 = 32)',
    today:
      'Nejjednodušší sčítačka v procesoru řadí úplné sčítačky za sebe a přenos jimi probíhá postupně (ripple carry). Rychlé procesory přenos předvídají dopředu, aby nemusely čekat.',
  },
  {
    id: 'nadoba',
    glyph: 0b10101,
    ancientName: 'Přetékající nádoba',
    modernName: 'Přetečení (overflow)',
    ancient: 'Co se do nádoby nevejde, vyteče a je navždy ztracené.',
    modern:
      'Počítač ukládá čísla do pevného počtu bitů. Když součet potřebuje víc bitů, nejvyšší přenos se ztratí a zůstane jen zbytek. Ve 4 bitech se 12 + 6 = 18 nevejde: ztratí se 16 a zůstane 2. V bajtu z 255 + 1 zůstane 0.',
    formula: '1100₂ + 0110₂ = (1)0010₂; ve 4 bitech zbude 0010₂ = 2',
    today:
      'Přetečení způsobilo i skutečné havárie. Proto si procesor ztracený přenos poznamená do příznaku přenosu (carry flag) a programy si ho mohou zkontrolovat. U čísel se znaménkem hlídá přetečení jiný příznak (overflow flag).',
  },
  {
    // Id zůstává kvůli uloženému postupu; „odliv“ ve hře znamená jen posun vpravo (Příliv a odliv).
    id: 'odliv',
    glyph: 0b11000,
    ancientName: 'Výpůjčka',
    modernName: 'Odčítání s výpůjčkou',
    ancient: 'Kde nemáš z čeho brát, půjč si od souseda vlevo.',
    modern:
      'Odčítá se po sloupcích zprava. Když je ve sloupci 0 − 1, půjčíš si od sloupce vlevo: půjčená jednička má ve sloupci vpravo váhu 2, takže 10 − 1 = 1. Ve sloupci vlevo pak výpůjčku odečteš. Má-li i sloupec vlevo nulu, půjčí si nejdřív od svého souseda. Výpůjčka tak projde přes všechny nuly: 1000 − 0001 = 0111.',
    formula: '1000₂ − 0001₂ = 0111₂ (8 − 1 = 7)',
    today:
      'Procesory většinou odčítají jinak: přičtou takzvaný doplněk menšitele. Díky tomu jim stačí jedna sčítačka pro sčítání i odčítání.',
  },
  {
    id: 'priliv',
    glyph: 0b10110,
    ancientName: 'Příliv a odliv',
    modernName: 'Bitový posun',
    ancient: 'Posuň světla vlevo a jejich váha se zdvojí. Posuň je vpravo a polovina zmizí.',
    modern:
      'Posun vlevo (shift left, <<) přidá vpravo nulu a každý bit se ocitne na místě s dvojnásobnou váhou: číslo se vynásobí dvěma. Posun vpravo (>>) číslo vydělí dvěma a nejnižší bit se ztratí, takže 13 >> 1 = 6.',
    formula: '0101₂ << 1 = 1010₂ (5 · 2 = 10); 1101₂ >> 1 = 0110₂ (13 : 2 = 6, zbytek 1)',
    today: 'V desítkové soustavě funguje totéž s desítkou: připsáním nuly násobíš deseti. Programátoři posunem násobí a dělí mocninami dvou.',
  },
  {
    id: 'zdvojeni',
    glyph: 0b11001,
    ancientName: 'Zdvojení',
    modernName: 'Zápis jako návod',
    ancient: 'Z jediného světla vystavíš každé číslo. Návod je v jeho zápisu.',
    modern:
      'Čti dvojkový zápis zleva. Začni první jedničkou a za každou další číslici zdvoj; je-li to jednička, přidej ještě jedničku. Je to Hornerovo schéma ze Čtení nápisu, tentokrát jako stavební návod.',
    formula: '1₂ → 10₂ → 101₂ → 1011₂; 1 · 2 = 2; 2 · 2 + 1 = 5; 5 · 2 + 1 = 11',
    today:
      'Stejně počítače rychle umocňují: x¹³ nespočítají dvanácti násobeními, ale pár umocněními na druhou a násobeními podle zápisu 1101₂.',
  },
  {
    id: 'nasobeni',
    glyph: 0b11010,
    ancientName: 'Lumenitské násobení',
    modernName: 'Násobení posunem a sčítáním',
    ancient: 'Kdo umí posouvat a sčítat, nepotřebuje násobilku.',
    modern:
      'Za každou jedničku druhého činitele napiš první činitel posunutý na její místo a kopie sečti. Násobilka je ve dvojkové soustavě jen 0 · 1 = 0 a 1 · 1 = 1.',
    formula: '101₂ · 11₂ = 101₂ + 1010₂ = 1111₂ (5 · 3 = 15)',
    today: 'Tak násobí jednoduché procesory a stejně se násobí i pod sebou na papíře, jen s desítkovými ciframi.',
  },
  {
    id: 'pocetari',
    glyph: 0b10111,
    ancientName: 'Zákony Síně',
    modernName: 'Shrnutí patra II',
    ancient: 'Kdo projde bránou Síně Počtářů, umí světla sčítat, zdvojovat i půlit.',
    modern:
      'Sčítání po sloupcích s přenosem (2 → 0 a přenos, 3 → 1 a přenos). Součet dvou n-bitových čísel má nejvýš n + 1 bitů; při pevné šířce to, co se nevejde, přeteče. Posun vlevo násobí dvěma, posun vpravo dělí dvěma (co vypadne, se ztratí).',
    formula: '0110₂ + 0111₂ = 1101₂; 0101₂ << 2 = 10100₂',
    today:
      'Tyhle operace umí aritmetická jednotka každého procesoru (ALU). Odčítání a násobení najdeš v Hlubších síních, a jak ALU poskládat z hradel, v dalších patrech observatoře.',
  },
  {
    id: 'deleni',
    glyph: 0b11011,
    ancientName: 'Miska zbytku',
    modernName: 'Dělení posunem',
    ancient: 'Co spadne přes okraj, je zbytek.',
    modern:
      'Dělit číslem 2ᵏ znamená posunout o k míst vpravo. Na krystalech zůstane podíl a těch k bitů, které spadly přes okraj, je zbytek. Číslo jde vydělit 2ᵏ beze zbytku, právě když končí k nulami.',
    formula: '45 : 4 = 11 zb. 1; 101101₂ >> 2 = 1011₂, spadlo 01₂',
    today: 'Procesor dělí mocninami dvou posunem, protože je to mnohem rychlejší než obecné dělení. Překladače takové dělení samy nahrazují posunem.',
  },
  {
    id: 'tri-rady',
    glyph: 0b11100,
    ancientName: 'Přenos o dvě místa',
    modernName: 'Sčítání více čísel',
    ancient: 'Čtyři světla ve sloupci putují o dvě místa.',
    modern:
      'Při sčítání tří čísel se ve sloupci sejde až pět jedniček. Počet se zapíše dvojkově: poslední bit zůstane ve sloupci, další jde o jedno místo, a je-li jich čtyři a víc, jeden bit o dvě místa.',
    formula: '4 = 100₂; 5 = 101₂; 1111₂ + 1111₂ + 1111₂ = 101101₂ (15 + 15 + 15 = 45)',
    today: 'Rychlé násobičky v procesorech sčítají mnoho čísel naráz pomocí sčítaček, které berou tři bity a vracejí dva (carry-save).',
  },
  {
    id: 'doplnek',
    glyph: 0b11101,
    ancientName: 'Doplněk',
    modernName: 'Dvojkový doplněk',
    ancient: 'Odečíst znamená přičíst doplněk a zahodit, co přeteče.',
    modern:
      'Záporné číslo se v pevném počtu bitů zapisuje jako doplněk: převrať všechny bity a přičti 1. Ve čtyřech bitech je −3 = 1101₂. Nejvyšší bit říká znaménko (1 znamená zápor), takže čtyři bity nesou čísla −8 až 7; bez znaménka by se 1101₂ četlo jako 13. Odčítá se přičtením doplňku: a − b = a + doplněk(b). Přenos z nejvyššího bitu se zahodí a není to chyba, rozdíl vyjde správně. Přetečení se znaménkem nastane, až když se výsledek do rozsahu nevejde: 0111₂ + 0001₂ = 1000₂, tedy 7 + 1 dá −8.',
    formula: '−3 = 1101₂; 7 − 3: 0111₂ + 1101₂ = (1)0100₂, ve 4 bitech zbude 0100₂ = 4',
    today:
      'Takhle odčítá prakticky každý procesor: stačí mu jedna sčítačka pro sčítání i odčítání. Přetečení se znaménkem si poznamená do vlastního příznaku (overflow flag). Příznak přenosu (carry flag) zapisují procesory po odčítání různě: některé přenos, jiné výpůjčku.',
  },
  {
    id: 'pocetari-hloub',
    glyph: 0b11111,
    ancientName: 'Hlubší zákony Síně',
    modernName: 'Shrnutí Hlubších síní II',
    ancient: 'Kdo projde velkou bránou Síně, umí světla ubírat, násobit i dělit.',
    modern:
      'Odčítání s výpůjčkou, nebo přičtením doplňku (čtyři bity v doplňku nesou −8 až 7). Násobení je součet posunutých kopií podle jedniček druhého činitele. Dělení mocninou dvou je posun vpravo a zbytek je to, co vypadne.',
    formula: '101₂ · 110₂ = 1010₂ + 10100₂ = 11110₂ (5 · 6 = 30)',
    today: 'To je celá aritmetická jednotka procesoru. V dalších patrech observatoře se dozvíš, jak ji postavit z hradel.',
  },
  // Akt III, Zahrada Bran: glyfy mají uprostřed kosočtverec.
  {
    id: 'obracec',
    glyph: 0b100001,
    ancientName: 'Obraceč',
    modernName: 'NOT (negace)',
    ancient: 'Kde bylo světlo, je stín. Kde byl stín, je světlo.',
    modern:
      'Hradlo NOT má jeden vstup a výstup je vždy opačný: z 1 udělá 0 a z 0 udělá 1. Dvě hradla NOT za sebou se navzájem zruší. V matematice je to negace výroku: „prší“ a „neprší“. Jinde uvidíš i zápis Ā nebo A′.',
    formula: '¬0 = 1; ¬1 = 0; ¬¬A = A',
    today: 'Invertor stojí skoro v každém obvodu počítače. V programech je to operátor not, v některých jazycích vykřičník.',
  },
  {
    id: 'pouto',
    glyph: 0b100010,
    ancientName: 'Pouto',
    modernName: 'AND (konjunkce)',
    ancient: 'Světlo projde, jen když přijde z obou stran.',
    modern:
      'Hradlo AND dá na výstupu 1 jen tehdy, když jsou oba vstupy 1. Jinak dá 0. V matematice je to konjunkce: „prší a fouká“. Jinde uvidíš i název logický součin a zápis A · B: AND dá s jedničkami a nulami totéž co násobení.',
    formula: 'A ∧ B: 00 → 0; 01 → 0; 10 → 0; 11 → 1',
    today: 'Ve vyhledávači najdeš se slovem AND jen stránky, kde je obojí.',
  },
  {
    id: 'rozcesti',
    glyph: 0b100011,
    ancientName: 'Rozcestí',
    modernName: 'OR (disjunkce)',
    ancient: 'Stačí jedna cesta a světlo dorazí.',
    modern:
      'Hradlo OR dá na výstupu 1, když je aspoň jeden vstup 1. Nulu dá jen tehdy, když jsou oba vstupy 0. V matematice je to disjunkce: „půjdu do kina, nebo do divadla“ platí i tehdy, když půjdeš na obojí. Jinde uvidíš i název logický součet a zápis A + B. Logický součet 1 + 1 je ale 1, ne 10₂.',
    formula: 'A ∨ B: 00 → 0; 01 → 1; 10 → 1; 11 → 1',
    today: 'Ve vyhledávači najdeš se slovem OR stránky, kde je aspoň jedno z hledaných slov.',
  },
  {
    id: 'vyluka',
    glyph: 0b100100,
    ancientName: 'Výluka',
    modernName: 'XOR (vylučovací disjunkce)',
    ancient: 'Jen jedno světlo projde. Dvě se vyruší.',
    modern:
      'Hradlo XOR dá 1, když se vstupy liší (právě jeden je 1). Je to číslice nižšího řádu v součtu dvou bitů: 1 + 1 = 10₂, v nižším řádu zůstane 0. Česky „buď, anebo“, v matematice vylučovací disjunkce. Jinde uvidíš i zápis A ⊕ B.',
    formula: 'A ⊻ B: 00 → 0; 01 → 1; 10 → 1; 11 → 0',
    today: 'XOR se používá při sčítání, v šifrách a při kontrole chyb v přenesených datech.',
  },
  {
    id: 'deska',
    glyph: 0b100101,
    ancientName: 'Deska zákona',
    modernName: 'Pravdivostní tabulka',
    ancient: 'Kdo zná desku, pozná runu i pod závojem.',
    modern:
      'Pravdivostní tabulka vypíše výstup hradla nebo obvodu pro každou kombinaci vstupů. Pro n vstupů má 2ⁿ řádků. Dva obvody se stejnou tabulkou dělají totéž. Stejné tabulky se kreslí v matematice u výrokové logiky, často od řádku 1 1. Na pořadí řádků nezáleží, jen nesmí žádná kombinace chybět.',
    formula: 'n vstupů → 2ⁿ řádků',
    today: 'Inženýři podle pravdivostních tabulek navrhují čipy a programátoři jimi kontrolují složité podmínky.',
  },
  {
    id: 'retezy',
    glyph: 0b100110,
    ancientName: 'Zlomené pouto, Zavřené rozcestí a Rovnost',
    modernName: 'NAND, NOR a XNOR',
    ancient: 'Runa a za ní Obraceč dají runu novou.',
    modern:
      'NAND je AND s negací: dá 0 jen tehdy, když jsou oba vstupy 1. NOR je OR s negací: dá 1 jen tehdy, když jsou oba vstupy 0. XNOR je XOR s negací: dá 1, když mají oba vstupy stejnou hodnotu. V matematice mu odpovídá ekvivalence A ⇔ B. Skládáním hradel vznikají nové funkce.',
    formula: 'NAND = ¬(A ∧ B); NOR = ¬(A ∨ B); XNOR = ¬(A ⊻ B)',
    today: 'V dnešních čipech patří NAND a NOR k nejjednodušším a nejrychlejším hradlům, proto je návrháři rádi používají. XNOR porovná dva bity. Porovnáním všech bitů po dvojicích počítač zjistí, jestli jsou dvě čísla stejná.',
  },
  {
    id: 'zahrada',
    glyph: 0b100111,
    ancientName: 'Zákony Zahrady',
    modernName: 'Shrnutí patra III',
    ancient: 'Kdo projde bránou Zahrady, zná runy a umí je skládat.',
    modern:
      'NOT obrací, AND chce oba vstupy, OR stačí jeden, XOR chce právě jeden. Každé hradlo popisuje pravdivostní tabulka a hradla se dají řadit za sebe (NAND, NOR, XNOR) i větvit.',
    formula: '¬A; A ∧ B; A ∨ B; A ⊻ B',
    today: 'Z těchto hradel jsou složené všechny počítače. V Hlubině Strojů z nich poskládáš sčítačku a paměť.',
  },
  {
    id: 'zrcadla',
    glyph: 0b101000,
    ancientName: 'Zrcadla',
    modernName: 'De Morganovy zákony',
    ancient: 'Obrácené Pouto je Rozcestí obrácených cest. A naopak.',
    modern:
      'Negace prohodí AND a OR, když obrátíš i oba vstupy: ¬(A ∧ B) = ¬A ∨ ¬B a ¬(A ∨ B) = ¬A ∧ ¬B. Dva obvody se stejnou pravdivostní tabulkou jsou zaměnitelné. „Není pravda, že prší nebo fouká“ znamená „neprší a nefouká“.',
    formula: '¬(A ∧ B) = ¬A ∨ ¬B; ¬(A ∨ B) = ¬A ∧ ¬B',
    today: 'Programátoři tak přepisují podmínky v programech a návrháři čipů zaměňují jedna hradla za jiná.',
  },
  {
    id: 'spojky',
    glyph: 0b101001,
    ancientName: 'Rovnost a Důsledek',
    modernName: 'Ekvivalence a implikace',
    ancient: 'Rovnost svítí, když se cesty shodnou. Důsledek zhasne, jen když slib neplatí.',
    modern:
      'Ekvivalence A ⇔ B (XNOR) platí, když mají oba vstupy stejnou hodnotu. Implikace A ⇒ B neplatí jen tehdy, když A platí a B ne; v ostatních případech platí. V implikaci je A předpoklad a B závěr. „Když prší, je mokro“: když neprší, implikace platí, ať je mokro, nebo ne.',
    formula: 'A ⇔ B = ¬(A ⊻ B); A ⇒ B = ¬A ∨ B',
    today: 'Matematické věty mají často tvar implikace („jestliže…, pak…“) nebo ekvivalence („právě tehdy, když…“).',
  },
  {
    id: 'vetsina',
    glyph: 0b101010,
    ancientName: 'Hlas většiny',
    modernName: 'Funkce většiny',
    ancient: 'Tři strážci hlasují, brána poslechne většinu.',
    modern:
      'Funkce většiny dá 1, když jsou aspoň dva ze tří vstupů 1. Stačí hlídat dvojice vstupů: 1 musí být A i B, nebo A i C, nebo B i C. Pravdivostní tabulka pro tři vstupy má osm řádků.',
    formula: 'M(A, B, C) = (A ∧ B) ∨ (A ∧ C) ∨ (B ∧ C)',
    today: 'Přenos z úplné sčítačky je právě hlas většiny ze tří bitů. Letadla a vesmírné lodě hlasováním tří počítačů opravují chyby.',
  },
  {
    id: 'prapecet',
    glyph: 0b101011,
    ancientName: 'Prapečeť',
    modernName: 'Univerzální hradlo NAND',
    ancient: 'Z jediné runy postavíš všechny ostatní.',
    modern:
      'Z hradel NAND jde postavit NOT (oba vstupy spojené), AND (NAND a za ním NOT) i OR (NAND obrácených vstupů). Proto je NAND univerzální: stačí na libovolný obvod.',
    formula: '¬A = NAND(A, A); A ∧ B = ¬NAND(A, B); A ∨ B = NAND(¬A, ¬B)',
    today: 'NAND patří k nejjednodušším a nejrychlejším hradlům, proto ho návrháři čipů rádi používají. Paměť NAND flash ve flashkách a telefonech se jmenuje podle zapojení buněk, které připomíná hradlo NAND.',
  },
  {
    id: 'masky',
    glyph: 0b101100,
    ancientName: 'Masky',
    modernName: 'Bitové operace',
    ancient: 'Maska řekne runě, kde má zasáhnout.',
    modern:
      'AND, OR a XOR jde pustit na celý bajt naráz, bit po bitu. AND s maskou vybírá (kde je v masce 0, výsledek zhasne), OR nastavuje (kde je 1, rozsvítí), XOR přepíná.',
    formula: '1011 0110 AND 0000 1111 = 0000 0110',
    today: 'Programy tak čtou jednotlivé bity, nastavují práva k souborům nebo oddělují barevné kanály pixelu.',
  },
  {
    id: 'sifra',
    glyph: 0b101101,
    ancientName: 'Tajná řeč',
    modernName: 'Šifra XOR',
    ancient: 'Stejný klíč šifru zamkne i odemkne.',
    modern:
      'Zpráva XOR klíč dá šifru, šifra XOR stejný klíč dá zase zprávu, protože každý bit přepnutý dvakrát je zpátky. Písmena jsou v počítači jen čísla (ASCII: E = 69 = 0100 0101₂). Když celou zprávu šifruje jeden bajt klíče, prozradí ho jediné známé písmeno. Dokázaně neprolomitelná, i pro libovolně výkonný počítač, je jen šifra s opravdu náhodným a tajným klíčem, který je aspoň tak dlouhý jako zpráva a použije se jen jednou (Vernamova šifra). Moderní šifry s krátkým klíčem jsou bezpečné prakticky: prolomení by trvalo nesmírně dlouho.',
    formula: '(Z ⊻ K) ⊻ K = Z',
    today: 'XOR je součástí skoro všech moderních šifer, třeba těch, které chrání zprávy v telefonu nebo spojení s bankou.',
  },
  {
    id: 'zjednoduseni',
    glyph: 0b101110,
    ancientName: 'Méně je víc',
    modernName: 'Zjednodušení obvodu',
    ancient: 'Kde stačí jedna runa, nestav čtyři.',
    modern:
      'Dva obvody se stejnou pravdivostní tabulkou dělají totéž, takže delší obvod jde nahradit kratším. Stačí spočítat tabulku starého obvodu a najít hradlo, které má v každém řádku stejný výstup. Zkracovat jde i bez tabulky, pravidly jako ¬¬A = A nebo De Morganovými zákony.',
    formula: '(A ∨ B) ∧ ¬(A ∧ B) = A ⊻ B',
    today: 'Návrhové programy čipů automaticky hledají kratší obvody: méně hradel znamená menší, rychlejší a úspornější čip.',
  },
  {
    id: 'zahrada-hloub',
    glyph: 0b101111,
    ancientName: 'Hlubší zákony Zahrady',
    modernName: 'Shrnutí Hlubších síní III',
    ancient: 'Kdo projde velkou bránou Zahrady, umí runy zrcadlit, stavět z jediné a pouštět na všech osm krystalů naráz.',
    modern:
      'De Morganovy zákony, ekvivalence a implikace, funkce většiny, univerzalita NAND, bitové masky, šifra XOR a zjednodušování obvodů podle pravdivostní tabulky.',
    formula: '¬(A ∧ B) = ¬A ∨ ¬B; A ⇒ B = ¬A ∨ B; ¬A = NAND(A, A); (Z ⊻ K) ⊻ K = Z',
    today: 'S tímhle už jde navrhnout skutečnou součástku počítače. V Hlubině Strojů z run sestavíš sčítačku a paměť.',
  },
  {
    id: 'polovicni',
    glyph: 0b110001,
    ancientName: 'Malý počtář',
    modernName: 'Poloviční sčítačka',
    ancient: 'Výluka dá nižší řád, Pouto přenos. Dvě runy sečtou dvě světla.',
    modern:
      'Poloviční sčítačka sečte dva bity. Součet S je A XOR B, přenos P je A AND B. Výsledek je dvoubitové číslo PS: 0 + 0 = 00₂, 0 + 1 = 01₂, 1 + 1 = 10₂.',
    formula: 'S = A ⊻ B; P = A ∧ B',
    today: 'Je to nejmenší kousek každé kalkulačky. Z hradel se tu poprvé stává aritmetika.',
  },
  {
    id: 'uplna',
    glyph: 0b110010,
    ancientName: 'Velký počtář',
    modernName: 'Úplná sčítačka',
    ancient: 'Tři světla jednoho sloupce, dvě lampy výsledku.',
    modern:
      'Úplná sčítačka sečte tři bity: A, B a přenos P z nižšího řádu (zprava). Součet je XOR všech tří, tedy 1 při lichém počtu jedniček, přenos do vyššího řádu (doleva) svítí, když jsou jedničky aspoň dvě. Dá se složit ze dvou polovičních sčítaček a hradla OR.',
    formula: 'S = A ⊻ B ⊻ P; P doleva = (A ∧ B) ∨ (P ∧ (A ⊻ B))',
    today: 'Přesně tohle dělá jeden sloupec písemného sčítání. Procesor má takových sloupců 64.',
  },
  {
    id: 'soucastka',
    glyph: 0b110011,
    ancientName: 'Zabalený kámen',
    modernName: 'Součástka a abstrakce',
    ancient: 'Kdo zná, co kámen dělá, nemusí vědět, co je uvnitř.',
    modern:
      'Hotový obvod jde zabalit do součástky se vstupy a výstupy. Řetěz n úplných sčítaček sečte dvě n-bitová čísla: přenos teče z každého řádu do vyššího. Je to sčítačka s postupným přenosem (anglicky ripple-carry adder).',
    formula: 'n sčítaček → n-bitová čísla, součet má n + 1 bitů',
    today: 'Abstrakce je hlavní nástroj inženýrů i programátorů: z hradel jsou součástky, ze součástek procesor, z procesoru počítač.',
  },
  {
    id: 'porovnavac',
    glyph: 0b110100,
    ancientName: 'Strážce shody',
    modernName: 'Porovnávač (komparátor)',
    ancient: 'Rovnost v každém sloupci a Pouto nad nimi.',
    modern:
      'Dvě čísla jsou stejná, když se shodují ve všech bitech. Porovnávač dá XNOR každé dvojice bitů a výsledky spojí hradlem AND. Různost najde XOR a OR. Index je váha krystalu jako na desce: A₂ je krystal A s váhou 2. Skutečné komparátory poznají i to, které číslo je větší.',
    formula: 'A = B ⇔ (A₂ ⇔ B₂) ∧ (A₁ ⇔ B₁)',
    today: 'Porovnávání je v každém programu („když se rovná“). Procesor ale čísla často porovná tak, že je odečte a hlídá, jestli vyšla nula.',
  },
  {
    id: 'vyhybka',
    glyph: 0b110101,
    ancientName: 'Výhybka',
    modernName: 'Multiplexor',
    ancient: 'Volič otevře jednu cestu a druhou zavře.',
    modern: 'Multiplexor vybírá jeden ze vstupů podle voliče: Q = (A ∧ ¬V) ∨ (B ∧ V). Se dvěma voliči vybírá ze čtyř vstupů, se třemi z osmi.',
    formula: 'Q = (A ∧ ¬V) ∨ (B ∧ V)',
    today: 'Procesor jimi vybírá, odkud vezme čísla a kterou operaci použije. V programech je to podmínka „když, pak, jinak“.',
  },
  {
    id: 'rozdelovac',
    glyph: 0b110110,
    ancientName: 'Rozdělovač',
    modernName: 'Dekodér',
    ancient: 'Dva krystaly ukážou na jedno ze čtyř míst.',
    modern:
      'Dekodér převede n-bitové číslo na 2ⁿ výstupů, ze kterých svítí právě jeden. Každý výstup je AND vstupů nebo jejich negací.',
    formula: '2 bity → 4 výstupy; n bitů → 2ⁿ výstupů',
    today: 'Paměť RAM jím podle adresy vybere jednu buňku ze všech.',
  },
  {
    id: 'hlubina',
    glyph: 0b110111,
    ancientName: 'Zákony Hlubiny',
    modernName: 'Shrnutí patra IV',
    ancient: 'Brána Hlubiny se otevře tomu, kdo umí z run skládat stroje.',
    modern:
      'Hradla se skládají do kombinačních obvodů: poloviční a úplná sčítačka, řetěz sčítaček, porovnávač, multiplexor a dekodér. Kombinační obvod nemá paměť: jeho výstup záleží jen na tom, co právě teče na vstupy. Hotový obvod se dá zabalit do součástky.',
    formula: 'sčítačka, porovnávač, multiplexor, dekodér',
    today: 'Tyhle součástky najdeš v každém procesoru. V Hlubších síních k nim přibude paměť.',
  },
  {
    id: 'ozvena',
    glyph: 0b111000,
    ancientName: 'Ozvěna',
    modernName: 'Klopný obvod RS (paměť)',
    ancient: 'Dvě runy si vracejí světlo a kruh drží, co se v něm stalo.',
    modern:
      'Dvě hradla NOR zapojená do kruhu (zpětná vazba) si pamatují jeden bit. S (set) nastaví 1, R (reset) nastaví 0, a když oba mlčí, výstup drží poslední stav. S = R = 1 je zakázaný stav: obě hradla dají 0, takže ¬Q přestane být opakem Q. Po uvolnění obou vstupů naráz nejde říct, co si obvod zapamatuje. Obvod s pamětí se jmenuje sekvenční: jeho výstup záleží i na tom, co bylo dřív.',
    formula: 'Q = ¬(R ∨ ¬Q); ¬Q = ¬(S ∨ Q)',
    today: 'Každý bit v registrech procesoru a ve vyrovnávací paměti je takový kruh z tranzistorů.',
  },
  {
    id: 'tep',
    glyph: 0b111001,
    ancientName: 'Tep Srdce',
    modernName: 'Hodiny a klopný obvod D',
    ancient: 'Ozvěna s tepem poslouchá jen v rytmu Srdce.',
    modern:
      'Brána tepu je klopný obvod D řízený úrovní: dokud svítí T, výstup sleduje D. Ozvěna s tepem je klopný obvod D řízený hranou: D převezme jen v okamžiku hodinového pulzu a mezi pulzy drží. Právě takové obvody jsou v registrech a čítačích, jinak by světlo proteklo několika patry naráz. Hodinový signál (hodiny, takt) tak řídí, kdy se všechny tyhle obvody změní naráz.',
    formula: 'při tepu: Q ← D; jinak Q drží',
    today: 'Frekvence procesoru (třeba 3 GHz) říká, kolik miliard tepů za sekundu jeho hodiny udělají.',
  },
  {
    id: 'registr',
    glyph: 0b111010,
    ancientName: 'Řada ozvěn',
    modernName: 'Registr a posuvný registr',
    ancient: 'Ozvěny nad sebou drží celé číslo.',
    modern:
      'Registr je řada klopných obvodů D se společnými hodinami: při tepu uloží celé číslo. V posuvném registru bere každý bit hodnotu od souseda, takže tep posune číslo o řád: k vyšším řádům číslo násobí dvěma (· 2), k nižším dělí dvěma (: 2).',
    formula: '011₂ → 110₂ (3·2 = 6)',
    today: 'Procesor počítá v registrech. Posuvné registry posílají data po jednom bitu, třeba po kabelu USB.',
  },
  {
    id: 'citac',
    glyph: 0b111011,
    ancientName: 'Počítadlo hvězd',
    modernName: 'Čítač',
    ancient: 'Paměť a sčítačka v kruhu: každý tep jedna hvězda.',
    modern:
      'Čítač je registr, ke kterému sčítačka při každém tepu přičte 1. Tříbitový čítač počítá 0 až 7 a pak přeteče zpátky na 0.',
    formula: 'při tepu: Q ← Q + 1 (mod 2ⁿ)',
    today: 'Čítač instrukcí v procesoru ukazuje, který krok programu je na řadě. Digitální hodinky počítají kmity krystalu.',
  },
  {
    id: 'odcitacka',
    glyph: 0b111100,
    ancientName: 'Odčítací stroj',
    modernName: 'Sčítačka-odčítačka',
    ancient: 'Výluka převrátí B jen na povel a přenos přidá jedničku.',
    modern:
      'A − B = A + ¬B + 1 (dvojkový doplněk). Signál M jde do XOR s každým bitem B (při M = 1 je převrátí) a zároveň do přenosu nejnižšího řádu (přičte 1). Jeden obvod tak sčítá i odčítá.',
    formula: 'A − B = A + ¬B + 1',
    today: 'Takhle odčítá prakticky každý procesor: zvláštní odčítačku nepotřebuje.',
  },
  {
    id: 'alu',
    glyph: 0b111101,
    ancientName: 'Volič operace',
    modernName: 'Aritmeticko-logická jednotka (ALU)',
    ancient: 'Kód vybere runu, která promluví.',
    modern:
      'ALU spočítá všechny své operace naráz a multiplexor podle kódu operace vybere výsledek, který se má použít. Kód operace je kus instrukce programu. Skutečná ALU má mezi operacemi i sčítačku a odčítačku. Volič operace z run ukazuje její logickou část. Sčítačka je pro multiplexor jen další cesta a přenos ze sčítání vede na zvláštní výstup, příznak přenosu (carry flag).',
    formula: 'kód 00₂ → AND; 01₂ → OR; 10₂ → XOR; 11₂ → NAND',
    today: 'ALU počítá v každém procesoru. Instrukce programu jí říkají, kterou operaci má právě udělat.',
  },
  {
    id: 'nasobicka',
    glyph: 0b111110,
    ancientName: 'Násobicí stroj',
    modernName: 'Násobička',
    ancient: 'Pouta udělají kopie, sčítačky je sečtou.',
    modern:
      'Násobení dvojkových čísel je sčítání posunutých kopií. Kopie (částečné součiny) jsou AND bitů obou činitelů a sečtou je sčítačky. Index je váha krystalu jako na desce: B₂ je krystal B s váhou 2, a když svítí, přičte se A s váhou 2. Dvě n-bitová čísla potřebují n² hradel AND.',
    formula: 'A·B = A·B₁ + 2·A·B₂ + 4·A·B₄ + …',
    today: 'Procesory mají násobičky z tisíců hradel, které vynásobí dvě 64bitová čísla za pár tepů.',
  },
  {
    id: 'hlubina-hloub',
    glyph: 0b111111,
    ancientName: 'Hlubší zákony Hlubiny',
    modernName: 'Shrnutí Hlubších síní IV',
    ancient: 'Velká brána Hlubiny se otevře tomu, kdo zná stroje, které pamatují, počítají a volí.',
    modern:
      'Klopné obvody RS a D, hodiny, registry a posuvné registry, čítač, odčítání doplňkem, násobička a ALU s multiplexorem. Obvody s pamětí jsou sekvenční, obvody bez paměti kombinační. Registry, hodiny, čítač a ALU tvoří jádro procesoru. Chybí řadič: ten čte program a podle kódu operace říká ALU, co má spočítat.',
    formula: 'registry + hodiny + ALU + řadič = procesor',
    today: 'Srdci Observatoře zbývá dát program, posloupnost kódů operací, a řadič, který ho bude číst.',
  },
  // Patro V: Archiv Hlasů (znak patra 64). V-1 přeloží záznam 'glyf' z I-13.
  {
    id: 'kniha',
    glyph: 0b1000010,
    ancientName: 'Kniha znaků',
    modernName: 'Tabulka ASCII',
    ancient: 'Písmeno je místo v knize, na kterém se všichni shodli.',
    modern:
      'Text je v počítači řada čísel a znaková sada říká, které číslo je který znak. ASCII má 128 znaků po sedmi bitech: písmena anglické abecedy, číslice, znaménka a řídicí znaky. V tabulce je první šestnáctková číslice řádek a druhá sloupec. Velké a malé písmeno se liší jediným bitem s váhou 32. Číslice jako znak má jiné číslo než její hodnota: znak 7 je 37₁₆.',
    formula: 'E = 45₁₆ = 0100 0101₂; e = 65₁₆ = 0110 0101₂',
    today: 'ASCII je prvních 128 znaků Unicode, sady se všemi písmy světa. Tam mají svá čísla i česká písmena a emoji.',
  },
  {
    id: 'barvy',
    glyph: 0b1000011,
    ancientName: 'Barvy světla',
    modernName: 'Barevný model RGB',
    ancient: 'Tři světla přes sebe a je z nich každá barva.',
    modern:
      'Obrazovka skládá barvu ze tří světel: červeného, zeleného a modrého (red, green, blue). Každé má jeden bajt, tedy sílu 0 až 255. Barva jsou tři bajty a zapisuje se #RRGGBB, dvě šestnáctkové číslice na každé světlo. Světla se sčítají: červená a zelená dají žlutou, všechna tři naplno bílou.',
    formula: '#FFFF00: červená FF₁₆ = 255, zelená FF₁₆ = 255, modrá 00₁₆ = 0; 2²⁴ = 16 777 216 barev',
    today: 'Tak se píšou barvy na webu a v grafických programech. Tiskárna míchá barvy na papíře, a proto používá jiný model, CMYK.',
  },
  {
    id: 'obraz',
    glyph: 0b1000100,
    ancientName: 'Obrazy ze světla',
    modernName: 'Rastrový obraz: rozlišení a barevná hloubka',
    ancient: 'Svět je hladký, mozaika hranatá. Čím menší kameny, tím těžší stěna.',
    modern:
      'Rastrový obraz je mřížka bodů (pixelů) a každý bod je číslo. Rozlišení říká, kolik bodů obraz má, barevná hloubka, kolik bitů má jeden bod. S n bity na bod je 2ⁿ odstínů. Dvakrát jemnější mřížka znamená čtyřikrát víc bodů. Málo bodů rozmaže hrany, málo odstínů udělá z přechodů pruhy.',
    formula: 'velikost v bitech = šířka · výška · hloubka; 16 · 16 · 4 = 1024 bitů = 128 bajtů',
    today: 'Fotka z telefonu má kolem 12 milionů bodů po třech bajtech, nezkrácená by měla 36 MB.',
  },
  {
    id: 'hlas',
    glyph: 0b1000101,
    ancientName: 'Hlas v číslech',
    modernName: 'Vzorkování zvuku',
    ancient: 'Hlas je vlna. Zapiš, jak vysoko stojí, a Srdce ji vrátí.',
    modern:
      'Zvuk se digitalizuje tak, že se výška vlny v pravidelných chvílích změří (vzorkování) a zapíše číslem. Vzorkovací frekvence říká, kolikrát za sekundu se měří, bitová hloubka, jak jemně. Vlnu zachytí jen záznam, který ji změří víc než dvakrát za kmit. Pomalejší měření z ní udělá jiný, hlubší tón (aliasing).',
    formula: 'vzorkovací frekvence > 2 · nejvyšší frekvence zvuku; velikost v bitech = počet měření · hloubka',
    today: 'CD měří zvuk 44 100krát za sekundu po 16 bitech, zvlášť pro levé a pravé ucho.',
  },
  {
    id: 'kratky',
    glyph: 0b1000110,
    ancientName: 'Krátký zápis',
    modernName: 'Bezztrátová a ztrátová komprese',
    ancient: 'Co se opakuje, stačí říct jednou. Co nikdo nepozná, nemusíš říkat vůbec.',
    modern:
      'Bezztrátová komprese zapíše totéž kratšeji a původní data jdou vrátit přesně, třeba délky stejných úseků místo úseků samých (RLE). Hodí se pro texty, programy a kresby. Ztrátová komprese zahodí, co člověk nejspíš nepozná, a zahozené už se nevrátí. Hodí se pro fotky, hudbu a video. Opakované ztrátové ukládání ztráty sčítá.',
    formula: 'AAAAAAAABBBBCCCCCCCCCC → 8A4B10C',
    today: 'Bezztrátové jsou ZIP, PNG a FLAC, ztrátové JPEG, MP3 a video ve streamu. JPEG ukládá barvu hruběji než jas, protože oko je na jas citlivější. Kopírování souboru nic neubere, ztrácí se jen při novém uložení z programu.',
  },
  {
    id: 'archiv',
    glyph: 0b1000111,
    ancientName: 'Zákony Archivu',
    modernName: 'Shrnutí patra V',
    ancient: 'Krystal neví, co znamená. Ví to jen ten, kdo zná dohodu.',
    modern:
      'Text, barva, obraz i zvuk jsou v počítači řady bitů a význam jim dává dohoda, kódování. Znak je číslo v tabulce, barva tři bajty, obraz mřížka bodů, zvuk řada měření. Velikost záznamu je počet hodnot krát počet bitů na hodnotu. Text a program se ukládají bezztrátově, obraz a zvuk snesou i ztrátovou kompresi.',
    formula: '0100 1000₂ = 48₁₆ = 72 = H',
    today: 'Dohodu nese třeba přípona souboru: .txt, .png nebo .mp3 říká, jak bajty číst. Stejně je zapsaný i program, řada čísel, ve které procesor vidí rozkazy.',
  },
  {
    id: 'hlidac',
    glyph: 0b1001000,
    ancientName: 'Hlídač',
    modernName: 'Paritní bit',
    ancient: 'Osmý krystal nic neříká. Jen dohlíží, aby jich svítil sudý počet.',
    modern:
      'Paritní bit doplní data tak, aby měla sudý počet jedniček (sudá parita). Když se cestou jeden bit převrátí, počet je lichý a chyba se pozná. Který bit to byl, se nepozná, a dvě chyby se navzájem skryjí. Podobně hlídají data i kontrolní součty.',
    formula: 'C = 100 0011₂ má tři jedničky, s paritním bitem 1100 0011₂',
    today: 'ASCII má sedm bitů, a tak osmý často sloužil jako paritní. Dnes ho najdeš na sériové lince a v diskových polích.',
  },
  {
    id: 'kriz',
    glyph: 0b1001001,
    ancientName: 'Kříž hlídačů',
    modernName: 'Dvourozměrná parita',
    ancient: 'Jeden hlídač ukáže řádek, druhý sloupec. Kde se jejich pohledy kříží, tam je prasklina.',
    modern:
      'Data se zapíšou do mřížky a paritní bit dostane každý řádek i každý sloupec. Jedna chyba změní paritu jednoho řádku a jednoho sloupce, a tím je určené místo. Opravit ji znamená bit převrátit. Když nesedí jen řádek nebo jen sloupec, převrátil se samotný paritní bit.',
    formula: 'deska n · n bitů potřebuje 2n paritních bitů',
    today: 'Na stejné myšlence stojí disková pole: z disků, které zůstaly, a z parity se dopočítá obsah toho, který selhal.',
  },
  {
    id: 'kruhy',
    glyph: 0b1001010,
    ancientName: 'Tři kruhy',
    modernName: 'Hammingův kód (7,4)',
    ancient: 'Každý krystal zná své kruhy. Podle toho, které se ozvou, ho poznáš.',
    modern:
      'Na čtyři datové bity stačí tři paritní, dohromady sedm míst. Paritní bity stojí na místech 1, 2 a 4 a každý hlídá místa, v jejichž čísle se jeho váha objeví. Součet vah, které nesedí, je místo chyby. S r paritními bity jde ohlídat 2ʳ − 1 míst. Kód opraví jednu chybu, dvě chyby opraví špatně.',
    formula: 'nesedí 1 a 4, chyba je na místě 1 + 4 = 5',
    today: 'Rozšířený Hammingův kód opravuje chyby v pamětech serverů (ECC). QR kódy opravují víc chyb najednou, a proto jdou přečíst i ušpiněné.',
  },
  {
    id: 'hacky',
    glyph: 0b1001011,
    ancientName: 'Háčky a čárky',
    modernName: 'Unicode a UTF-8',
    ancient: 'Kniha, která neví, ať řekne, která ví.',
    modern:
      'Unicode dává číslo každému znaku všech písem. UTF-8 ho zapíše jedním až čtyřmi bajty. Prvních 128 znaků je stejných jako v ASCII a má jeden bajt. U delších znaků první bajt řekne, kolik jich bude, a každý další začíná bity 10. Když text někdo čte jinou znakovou sadou, vyjdou místo písmen s háčkem dva cizí znaky.',
    formula: 'r = 72₁₆; ř = C5 99₁₆; č = C4 8D₁₆',
    today: 'UTF-8 používá skoro celý web. Když vidíš v textu Å¾ místo ž, data jsou v pořádku a špatně je jen zvolené kódování.',
  },
  {
    id: 'caste',
    glyph: 0b1001100,
    ancientName: 'Krátké pro časté',
    modernName: 'Kód s proměnnou délkou (Huffmanův kód)',
    ancient: 'Co říkáš často, říkej krátce.',
    modern:
      'Častý znak dostane krátký kód a vzácný dlouhý, takže je zpráva v průměru kratší. Kódy jsou cesty stromem a znaky sedí jen na jeho listech. Žádný kód proto není začátkem jiného (prefixový kód) a zprávu jde číst bez mezer. Huffmanův postup takový strom postaví: pokaždé spojí dva nejméně časté uzly do jednoho.',
    formula: 'A = 0, K = 10, R = 110, T = 111; KARTA = 10 0 110 111 0',
    today: 'Huffmanův kód je uvnitř ZIP, PNG, JPEG i MP3. Stejný nápad měla už Morseova abeceda: E je jediná tečka.',
  },
  {
    id: 'odhad',
    glyph: 0b1001101,
    ancientName: 'Kolik se vejde',
    modernName: 'Jednotky dat a odhad velikosti',
    ancient: 'Kdo zná jeden kus, umí spočítat celou polici.',
    modern:
      'Bajt se značí B. 1 kB je tisíc bajtů, 1 MB milion a 1 GB miliarda. Odhad začíná velikostí jednoho kusu: strana textu má asi 2 kB, minuta zkrácené hudby 1 MB, fotka 4 MB, hodina filmu 3 GB. Potom stačí dělit a na řádu záleží víc než na číslicích. Pozor na bit a bajt: rychlost připojení se udává v megabitech za sekundu a bajt má osm bitů.',
    formula: '512 GB = 512 000 MB; 512 000 : 4 = 128 000 fotek',
    today: 'Paměť se počítá i po mocninách dvou: 1 KiB = 1024 bajtů. Windows tak měří disky, ale píše GB, a proto ukáže u disku 512 GB jen asi 477.',
  },
  {
    id: 'police',
    glyph: 0b1001110,
    ancientName: 'Police Archivu',
    modernName: 'Adresa a ukazatel',
    ancient: 'Číslo může být i cesta.',
    modern:
      'Paměť je řada očíslovaných bajtů a číslo bajtu je jeho adresa. Ukazatel je číslo, které znamená adresu jiného místa. Data proto nemusí ležet za sebou: ve spojovém seznamu nese každý prvek hodnotu a adresu dalšího. Vložit prvek znamená přepsat jeden ukazatel. Ukazatel, který vede zpátky, udělá z cesty smyčku.',
    formula: '[3A] = K, 5C; [5C] = O, 91; [91] = S, konec',
    today: 'Na adresách stojí každý program: procesor má registr s adresou rozkazu, který má číst jako další. Odkaz na webu je také adresa.',
  },
  {
    id: 'archiv-hloub',
    glyph: 0b1001111,
    ancientName: 'Hlubší zákony Archivu',
    modernName: 'Shrnutí Hlubších síní V',
    ancient: 'Záznam přežije toho, kdo ho psal, když ho má kdo hlídat, zkrátit a najít.',
    modern:
      'Paritní bit chybu odhalí, dvourozměrná parita a Hammingův kód ji i opraví. Unicode dává číslo každému znaku a UTF-8 ho zapíše jedním až čtyřmi bajty. Prefixový kód dá častým znakům krátký zápis. Adresa je číslo místa v paměti a ukazatel číslo, které na něj vede. Data se nejdřív zkrátí a teprve potom chrání.',
    formula: 'komprese, pak kontrola chyb, nakonec adresa',
    today: 'Přesně tak leží data na disku i cestují sítí. Stejně je zapsaná i píseň Srdce Observatoře: řada čísel, která nejsou písmena ani barvy, ale rozkazy.',
  },

  // Finále: Srdce Observatoře
  {
    id: 'rozkaz',
    glyph: 0b1010001,
    ancientName: 'Rozkaz',
    modernName: 'Instrukce',
    ancient: 'Jedna oktáva, jeden úder.',
    modern:
      'Procesor čte z paměti čísla a některá z nich bere jako instrukce. Instrukce má dvě části: operační kód (opcode) říká, co se má udělat, a operand s čím. Který kód znamená sčítání a který posun, určuje instrukční sada, tedy dohoda, podle které je procesor postavený. Tentýž bajt může být jinde číslo, znak nebo barva.',
    formula: '25₁₆ = 0010 0101₂: kód 2 (přičti), operand 5',
    today: 'Skutečné procesory znají stovky instrukcí. Telefon a stolní počítač mívají různé instrukční sady, a proto program přeložený pro jeden na druhém rovnou nepoběží.',
  },
  {
    id: 'pisen',
    glyph: 0b1010010,
    ancientName: 'Píseň',
    modernName: 'Program',
    ancient: 'Kdo změní pořadí řádků, napíše jinou píseň.',
    modern:
      'Program je posloupnost instrukcí uložených v paměti za sebou. Procesor jednu provede, výsledek si nechá v registru a pokračuje další, takže záleží na pořadí. Hledání chyb se říká ladění: program se prochází krok po kroku, dokud se nenajde místo, kde se poprvé rozejde s tím, co má dělat.',
    formula: 'vlož 3, zdvoj, přičti 1 → 7; vlož 3, přičti 1, zdvoj → 8',
    today: 'Programy se píšou v jazycích, které přečte člověk, třeba v Pythonu. Nakonec z nich vždycky vznikne řada instrukcí, tedy čísel. Nahradit delší řadu kratší se stejným výsledkem umí dnes překladač, říká se tomu optimalizace.',
  },
  {
    id: 'srdce',
    glyph: 0b1010011,
    ancientName: 'Srdce Observatoře',
    modernName: 'Procesor',
    ancient: 'Přečte, udeří, jde dál. Přestane, jen když přečte Ticho.',
    modern:
      'Procesor opakuje pořád totéž: přečte instrukci z paměti, provede ji a přejde k další. V registrech drží hodnoty, aritmeticko-logická jednotka počítá, řadič podle operačního kódu vybírá, která část bude pracovat, a hodiny udávají tempo. Vždycky něco přečte: i nuly v prázdné paměti bere jako instrukci. Proto musí být v programu napsané, kde má skončit. Instrukce skoku určí, že se má pokračovat jinde. Když skočí zpátky, vznikne smyčka, a ta nemusí nikdy skončit.',
    formula: '5F 61: převrať všechny bity, skoč na řádek 1',
    today: 'Procesor v telefonu provede za sekundu miliardy instrukcí. Je v něm to, co v Observatoři: bity, hradla, sčítačky, výběr z několika cest a paměť. A jedna smyčka v něm běží pořád: čeká, co uděláš.',
  },
]);

/** Záznam podle id (undefined, když neexistuje). */
export function kodexById(id: string): KodexEntry | undefined {
  return KODEX.find((e) => e.id === id);
}
