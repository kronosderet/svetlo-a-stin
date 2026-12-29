/** Anglický slovník: Kodex. Klíč je česká věta z kódu, pravidla a slovníček v docs/PREKLAD.md. */
export const KODEX: Record<string, string> = {
  // content/kodex.ts
  'Krystal': 'Crystal',
  'Bit': 'Bit',
  'Nejmenší kus světla. Buď svítí, nebo mlčí. Nic mezi tím.': 'The smallest piece of light. It is lit or it is dark. Nothing in between.',
  'Bit (z angl. binary digit) je nejmenší jednotka informace. Nabývá jedné ze dvou hodnot. Ve stroji to může být vyšší, nebo nižší napětí; zmagnetováno jedním, nebo opačným směrem; světlo, nebo tma.':
    'A bit (short for binary digit) is the smallest unit of information. It takes one of two values. In a machine it can be a higher or a lower voltage, a magnet pointing one way or the other, light or darkness.',
  'Moderní procesor má desítky miliard tranzistorů. Každý z nich je drobný vypínač: proud buď pustí, nebo ne.':
    'A modern processor has tens of billions of transistors. Each of them is a tiny switch: it either lets the current through or it does not.',
  'Světlo a stín': 'Light and Shadow',
  '1 a 0': '1 and 0',
  'Lumenité psali jen dvěma znaky: světlem a stínem.': 'The Lumenites wrote with only two signs: light and shadow.',
  'Světlo zapisujeme jako 1, stín jako 0. Řadu krystalů pak čteme jako řetězec číslic: rozsvícený a zhasnutý krystal dají 10 (čti jedna-nula, ne deset). Odteď uvidíš pod krystaly i moderní zápis.':
    'We write light as 1 and shadow as 0. A row of crystals then reads as a string of digits: a lit crystal followed by a dark one gives 10 (say “one zero”, not “ten”). From now on you will also see the modern notation under the crystals.',
  'Celý obsah tvého telefonu (fotky, zprávy, hudba) je jen velmi dlouhá řada nul a jedniček.':
    'Everything in your phone (photos, messages, music) is just a very long row of 0s and 1s.',
  'Zákon zdvojení': 'Law of Doubling',
  '2ⁿ kombinací': '2ⁿ combinations',
  'Každý nový krystal zdvojí svět.': 'Every new crystal doubles the world.',
  'n bitů má 2ⁿ různých kombinací: 1 bit → 2, 2 bity → 4, 3 bity → 8, 8 bitů → 256. Důvod: každý další bit může každou dosavadní kombinaci doplnit buď nulou, nebo jedničkou.':
    'n bits have 2ⁿ different combinations: 1 bit → 2, 2 bits → 4, 3 bits → 8, 8 bits → 256. The reason: each new bit can extend every combination so far with either a 0 or a 1.',
  'počet kombinací = 2ⁿ': 'number of combinations = 2ⁿ',
  'Osm bitů tvoří bajt. Jeden bajt rozliší 256 hodnot, tolik odstínů má jeden barevný kanál pixelu.':
    'Eight bits make a byte. One byte can tell 256 values apart, and that is how many shades one colour channel of a pixel usually has.',
  'Váha světla': 'Weight of Light',
  'Poziční hodnota': 'Place value',
  'Každý krystal váží dvakrát víc než soused po pravici.': 'Every crystal weighs twice as much as its neighbour on the right.',
  'Dvojková (binární) soustava je poziční: každé místo v zápisu (řád) má svou váhu. Základ soustavy je 2, a tak jsou váhy řádů mocniny dvou: zprava 1, 2, 4, 8, 16… Hodnota čísla (celková váha světla) je součet vah těch řádů, na kterých stojí 1. Desítková soustava má základ 10 a váhy řádů 1, 10, 100…':
    'The binary system is positional: each place in a number has its own weight, its place value. The base of the system is 2, so the weights are powers of two: from the right 1, 2, 4, 8, 16… The value of a number (the total weight of its light) is the sum of the weights of the places that hold a 1. The decimal system (also called denary) has base 10 and weights 1, 10, 100…',
  '101₂ = 1·2² + 0·2¹ + 1·2⁰ = 4 + 0 + 1 = 5': '101₂ = 1×2² + 0×2¹ + 1×2⁰ = 4 + 0 + 1 = 5',
  'Takhle počítač ukládá každé celé číslo: v paměti leží jen řada bitů a váhu každého bitu určuje jeho místo.':
    'This is how a computer stores every whole number: memory holds only a row of bits, and the place of each bit decides its weight.',
  'Hledání vah': 'Finding Weights',
  'Převod do dvojkové soustavy': 'Converting to binary',
  'Nejdřív nejtěžší kámen, který se vejde. Pak další.': 'First the heaviest stone that fits. Then the next.',
  'Hladový postup: projdi váhy od největší. Když se váha vejde do zbytku, zapiš 1 a odečti ji, jinak zapiš 0. Největší číslo z n bitů je 2ⁿ − 1, tedy samé jedničky. Druhý postup: číslo děl dvěma, podíl zase dvěma a tak dál až do nuly. Zbytky čti od posledního k prvnímu. Oba postupy jsou ve vzorci, dělení krok po kroku pod sebou.':
    'The greedy method: go through the weights, starting from the largest. If a weight fits into what is left, write 1 and subtract it; if not, write 0. The largest number with n bits is 2ⁿ − 1, all 1s. The second method: divide the number by two, divide the quotient by two again, and so on down to zero. Read the remainders from last to first. The formula shows both methods, the division step by step, line by line.',
  '13 = 8 + 4 + 1 = 1101₂\n13 : 2 = 6 zb. 1\n6 : 2 = 3 zb. 0\n3 : 2 = 1 zb. 1\n1 : 2 = 0 zb. 1\nzbytky od posledního k prvnímu: 1101₂':
    '13 = 8 + 4 + 1 = 1101₂\n13 ÷ 2 = 6 r 1\n6 ÷ 2 = 3 r 0\n3 ÷ 2 = 1 r 1\n1 ÷ 2 = 0 r 1\nremainders from last to first: 1101₂',
  'Když počítač vypisuje číslo na obrazovku, převádí ho do desítkové soustavy stejným postupem: dělí deseti a zbytky jsou desítkové číslice, od poslední k první.':
    'When a computer shows a number on the screen, it converts it to decimal in the same way: it divides by ten, and the remainders are the decimal digits, from the last to the first.',
  'Řada vah': 'Row of Weights',
  'Mocniny dvojky': 'Powers of two',
  'Kámen váhy zapomene. Kdo zná řadu, nepotřebuje je vidět.': 'Stones forget their weights. Know the row, and you need not see them.',
  'Váhy řádů jsou mocniny dvojky. Řády se číslují zprava od nuly a řád i váží 2ⁱ. Každá váha je dvojnásobkem předchozí. Vyplatí se znát řadu zpaměti aspoň do 2¹⁰ = 1024. Bit se značí b, bajt (osm bitů) B. Kilobajt (kB) je podle předpon SI 1000 B, kibibajt (KiB) 2¹⁰ = 1024 B.':
    'The weights of the places are powers of two. Places are numbered from the right, starting from zero, and place i weighs 2ⁱ. Each weight is double the one before. It pays to know the row by heart at least up to 2¹⁰ = 1024. The symbol for a bit is b, for a byte (eight bits) B. By the SI prefixes, a kilobyte (kB) is 1000 B; a kibibyte (KiB) is 2¹⁰ = 1024 B.',
  'Proto mají paměti „divné“ velikosti jako 512 nebo 4096 bajtů. A proto disk s 1 TB ukáže ve Windows jen asi 931 GB: výrobce počítá po tisících, systém po 1024.':
    'That is why memory comes in “strange” sizes such as 512 or 4096 bytes. And that is why Windows shows a 1 TB disk as only about 931 GB: the maker counts in steps of 1000, the system in steps of 1024.',
  'Čtení nápisu': 'Reading an Inscription',
  'Převod z dvojkové soustavy': 'Converting from binary',
  'Sečti váhy krystalů, které svítí. Stín neváží nic.': 'Add the weights of the crystals that are lit. Shadow weighs nothing.',
  'Dvojkové číslo převedeš do desítkové soustavy tak, že sečteš váhy řádů, na kterých stojí 1. Jde to i zleva bez znalosti vah: začni nulou a u každé číslice dosavadní hodnotu zdvojnásob a přičti tu číslici.':
    'To convert a binary number to decimal, add the weights of the places that hold a 1. You can also go from the left without knowing the weights: start with zero, and for each digit double the value so far and add that digit.',
  '1101₂: 1 → 1·2 + 1 = 3 → 3·2 + 0 = 6 → 6·2 + 1 = 13': '1101₂: 1 → 1×2 + 1 = 3 → 3×2 + 0 = 6 → 6×2 + 1 = 13',
  'Postup zleva se jmenuje Hornerovo schéma. Počítač ho používá, když čte číslo napsané v textu, jen místo dvojkou násobí desítkou.':
    'Going from the left like this is called Horner\'s method. A computer uses it when it reads a number written as text, but it multiplies by ten instead of two.',
  'Sudá a lichá': 'Even and Odd',
  'Sudost a lichost, dělitelnost mocninami dvou': 'Even and odd numbers, divisibility by powers of two',
  'Lichost nese jediný krystal, ten nejlehčí. Všechny ostatní váhy jsou sudé.':
    'Only one crystal can make a number odd: the lightest. All other weights are even.',
  'Číslo je liché, právě když má nejnižší bit 1. Každá nula vpravo znamená jedno dělení dvěma beze zbytku: končí-li zápis dvěma nulami, je číslo dělitelné čtyřmi, třemi nulami osmi, k nulami číslem 2ᵏ. Pozor: v kódování dat znamená parita něco jiného, totiž jestli je v zápisu sudý, nebo lichý počet jedniček.':
    'A number is odd exactly when its lowest bit is 1. Each zero at the right end means one division by two with no remainder: a number that ends in two zeros is divisible by four, in three zeros by eight, in k zeros by 2ᵏ. Being even or odd is called the parity of a number. Careful: in data coding, parity means something else, namely whether the number of 1s is even or odd.',
  '1100₂ = 12; dvě nuly vpravo, proto 12 : 4 = 3': '1100₂ = 12; two zeros on the right, so 12 ÷ 4 = 3',
  'Počítač pozná sudé číslo pohledem na nejnižší bit, bez dělení. Stejně rychle pozná dělitelnost čtyřmi nebo osmi.':
    'A computer recognises an even number by looking at the lowest bit, without dividing. It recognises divisibility by four or eight just as fast.',
  'Bajt': 'Byte',
  'Osm bitů tvoří bajt. Bajt má 2⁸ = 256 kombinací, tedy hodnoty 0 až 255. Obecně je největší číslo z n bitů tvořené samými jedničkami a platí pro něj 2ⁿ − 1. Přičteš-li k němu jedničku, všechny bity se změní na 0 a vlevo přibude 1: vznikne 2ⁿ.':
    'Eight bits make a byte. A byte has 2⁸ = 256 combinations, so it holds the values 0 to 255. In general, the largest number with n bits is all 1s, and its value is 2ⁿ − 1. If you add one to it, all the bits change to 0 and a new 1 appears on the left: you get 2ⁿ.',
  'Barva pixelu se obvykle ukládá do tří bajtů: červená, zelená a modrá. Každý kanál má tedy hodnoty 0–255 a dohromady vychází 256³, přes 16,7 milionu barev.':
    'The colour of a pixel is usually stored in three bytes: red, green and blue. Each channel has values 0–255, which gives 256³ colours in total, more than 16.7 million.',
  'Zákony Předsíně': 'Laws of the Antechamber',
  'Shrnutí patra I': 'Floor I summary',
  'Kdo projde Předsíní, umí světlem číst i psát.': 'Whoever passes through the Antechamber can read and write with light.',
  'Bit má dvě hodnoty. n bitů má 2ⁿ kombinací a zapíše čísla 0 až 2ⁿ − 1. Dvojková soustava má základ 2 a řády váží zprava 1, 2, 4, 8… Čtení: sečti váhy jedniček. Zápis: od největší váhy, která se vejde, nebo dělením dvěma.':
    'A bit has two values. n bits have 2ⁿ combinations and can write the numbers 0 to 2ⁿ − 1. The binary system has base 2, and its places weigh, from the right, 1, 2, 4, 8… Reading: add the weights of the 1s. Writing: start from the largest weight that fits, or keep dividing by two.',
  'čtení 1011₂ = 8 + 2 + 1 = 11; zápis 6 = 4 + 2 = 0110₂': 'reading 1011₂ = 8 + 2 + 1 = 11; writing 6 = 4 + 2 = 0110₂',
  'Tohle je celá abeceda počítačů. Stojí na ní sčítání, logika i paměť, které čekají v dalších patrech observatoře.':
    'This is the whole alphabet of computers. Addition, logic and memory, which wait on the next floors of the Observatory, are all built on it.',
  'Grayův kód': 'Gray code',
  'Každým krokem jediná změna a žádná kombinace dvakrát.': 'One change with every step, and no combination twice.',
  'Grayův kód seřadí všech 2ⁿ kombinací tak, že se sousední liší v jediném bitu. Zrcadlová stavba: vezmi kód pro n − 1 bitů, připiš ho ještě jednou pozpátku, první polovině dej vlevo 0 a druhé 1.':
    'Gray code puts all 2ⁿ combinations in an order where neighbours differ in just one bit. You can build it with a mirror: take the code for n − 1 bits, write it out again in reverse order, then put a 0 on the left of the first half and a 1 on the left of the second half.',
  'Otočné snímače polohy (třeba v kolečku myši nebo v robotech) používají Grayův kód: když se mění jediný bit, nemůže čidlo při přechodu omylem přečíst úplně jinou hodnotu.':
    'Rotary encoders (in a mouse wheel or a robot, for example) use Gray code: only one bit changes at a time, so at the moment of change the sensor cannot read a completely different value by mistake.',
  'Čtveřicový glyf': 'Quartet Glyph',
  'Šestnáctková číslice': 'Hexadecimal digit',
  'Čtyři strany, čtyři světla, šestnáct znaků.': 'Four sides, four lights, sixteen signs.',
  'Čtyři bity mají 16 kombinací, a to je přesně jedna číslice šestnáctkové (hexadecimální) soustavy. Ta má základ 16 a číslice 0–9, pro 10 až 15 písmena A–F. Každá čtveřice bitů se tak přepíše jediným znakem.':
    'Four bits (a nibble) have 16 combinations, and that is exactly one digit of the hexadecimal system. It has base 16, the digits 0–9, and the letters A–F for 10 to 15. So every group of four bits can be written as a single character.',
  'Programátoři píšou šestnáctkově adresy v paměti, kódy chyb i barvy na webu. Je to jen kratší zápis dvojkových čísel.':
    'Programmers use hexadecimal for memory addresses, error codes and colours on the web. It is just a shorter way to write binary numbers.',
  'Bajt šestnáctkově': 'A byte in hexadecimal',
  'Oktáva se dá napsat dvěma glyfy.': 'Two glyphs are enough to write an octave.',
  'Bajt má osm bitů, tedy dvě čtveřice. Každá čtveřice je jedna šestnáctková číslice, takže se bajt zapíše dvěma znaky od 00₁₆ do FF₁₆. Levý znak váží šestnáctkrát víc než pravý.':
    'A byte has eight bits, which is two groups of four. Each group is one hexadecimal digit, so a byte is written with two characters, from 00₁₆ to FF₁₆. The left character weighs sixteen times more than the right one.',
  '1011 0110₂ = B6₁₆ = 11 · 16 + 6 = 182': '1011 0110₂ = B6₁₆ = 11 × 16 + 6 = 182',
  'Barva #FF8800 jsou tři bajty: červená FF₁₆ = 255, zelená 88₁₆ = 136, modrá 00₁₆ = 0. Dohromady oranžová.':
    'The colour #FF8800 is three bytes: red FF₁₆ = 255, green 88₁₆ = 136, blue 00₁₆ = 0. Together they make orange.',
  'Hlubší zákony Předsíně': 'Deeper Laws of the Antechamber',
  'Shrnutí Hlubších síní I': 'Deeper Halls I summary',
  'Velkou bránou Předsíně projde, kdo nosí váhy v hlavě, pozná lichost podle jediného krystalu, chodí tichým krokem, čte oktávy a píše glyfy.':
    'The Great Gate of the Antechamber opens to those who carry the weights in their head, know odd from even by a single crystal, walk the silent step, read octaves and write glyphs.',
  'Váhy řádů jsou mocniny dvojky: 1, 2, 4, 8, 16… Lichost nese nejnižší bit a každá nula vpravo je jedno dělení dvěma beze zbytku. Oktáva (bajt) nese čísla 0 až 255, n bitů nejvýš 2ⁿ − 1. Grayův kód projde všechny kombinace po jediné změně. Šestnáctková soustava zapíše každou čtveřici bitů jedním znakem.':
    'The weights of the places are powers of two: 1, 2, 4, 8, 16… The lowest bit makes a number odd, and each zero at the right end is one division by two with no remainder. An octave (byte) holds the numbers 0 to 255, n bits at most 2ⁿ − 1. Gray code goes through all the combinations one change at a time. Hexadecimal writes every group of four bits as one character.',
  '255 = 1111 1111₂ = FF₁₆': '255 = 1111 1111₂ = FF₁₆',
  'Zákon dvojice': 'Law of the Pair',
  'Sčítání pod sebou': 'Column addition',
  'Dvě světla jedné váhy jsou jedno světlo o sloupec vlevo. V každém sloupci stejně.':
    'Two lights of one weight are one light a column to the left. The same in every column.',
  'Dvě jedničky ve stejném sloupci dají dole nulu a jedničku o sloupec vlevo: 1 + 1 = 10, 10 + 10 = 100, 1000 + 1000 = 10000. Platí to v každém sloupci, protože každá váha je dvojnásobkem váhy vpravo: dvě světla s váhou w váží 2w, přesně jako jedno světlo o sloupec vlevo. Proto se čísla sčítají pod sebou: zarovnají se zprava a každý sloupec se sečte zvlášť.':
    'Two 1s in the same column give a 0 below and a 1 in the next column to the left: 1 + 1 = 10, 10 + 10 = 100, 1000 + 1000 = 10000. This is true in every column, because each weight is double the weight to its right: two lights of weight w weigh 2w, exactly as much as one light a column to the left. That is why we add numbers in columns: line them up on the right and add each column separately.',
  'V desítkové soustavě je to totéž s desítkou: deset jednotek je jedna desítka, deset desítek jedna stovka. Ve dvojkové stačí na přechod dvě světla. A protože zákon platí v každém sloupci stejně, skládá se sčítačka v procesoru z řady stejných kousků, jednoho na sloupec. Takovou řadu poskládáš v Hlubině Strojů.':
    'Decimal works the same way with ten: ten ones make one ten, ten tens make one hundred. In binary, two lights are enough to move on. And because the law is the same in every column, the adder in a processor is a row of identical pieces, one for each column. You will build such a row in the Depths of Machines.',
  'Předání': 'Passing On',
  'Přenos (carry)': 'Carry',
  'Přičtení jedničky: zprava měň jedničky na nuly, dokud nenarazíš na nulu, a tu změň na jedničku. Jednička, která se tak posouvá doleva, se jmenuje přenos. V desítkové soustavě je to totéž: 0999 + 1 = 1000.':
    'To add one, start from the right and change 1s to 0s until you meet a 0, then change that 0 to a 1. The 1 that moves to the left in this way is called the carry. Decimal does the same: 0999 + 1 = 1000.',
  'Počítadlo kilometrů v autě předává desítky stejně: 0999 → 1000. Přenos z nejvyššího bitu si procesor poznamená do zvláštního bitu, kterému se říká příznak přenosu (carry flag).':
    'The mileage counter in a car passes on its tens in the same way: 0999 → 1000. A processor records the carry from the highest bit in a special bit called the carry flag.',
  'Zákon sloupce': 'Law of the Column',
  'Sčítání s přenosem': 'Addition with carry',
  'Spočítej světla ve sloupci. Každá dvojice přeteče, co zbude, zůstane dole.':
    'Count the lights in the column. Every pair overflows; what is left stays below.',
  'V každém sloupci sečti oba bity a přenos zprava. Výsledek 0 až 3 zapiš dvojkově: nižší číslici napiš dolů, vyšší pošli jako přenos do dalšího sloupce.':
    'In each column, add the two bits and the carry from the right. Write the result, 0 to 3, in binary: put the lower digit below and send the higher digit to the next column as a carry.',
  '0 → 0; 1 → 1; 2 → 0, přenos 1; 3 → 1, přenos 1': '0 → 0; 1 → 1; 2 → 0, carry 1; 3 → 1, carry 1',
  'Obvod, který tohle pravidlo počítá pro jeden sloupec, se jmenuje úplná sčítačka (full adder). Postavíš si ji v Hlubině Strojů.':
    'The circuit that works out this rule for one column is called a full adder. You will build one in the Depths of Machines.',
  'Řetězení přenosu': 'Carry propagation',
  'Přenos padá ze stupně na stupeň jako voda.': 'The carry falls from step to step like water.',
  'Přenos z jednoho sloupce může způsobit přenos v dalším, a tak dál přes celé číslo. Součet dvou n-bitových čísel má proto nejvýš n + 1 bitů.':
    'A carry from one column can cause a carry in the next, and so on through the whole number. Even so, the sum of two n-bit numbers never has more than n + 1 bits.',
  'Nejjednodušší sčítačka v procesoru řadí úplné sčítačky za sebe a přenos jimi probíhá postupně (ripple carry). Rychlé procesory přenos předvídají dopředu, aby nemusely čekat.':
    'The simplest adder in a processor puts full adders in a chain, and the carry runs through them one by one (ripple carry). Fast processors work out the carries in advance (carry lookahead), so that they do not have to wait.',
  'Přetečení (overflow)': 'Overflow',
  'Co se do nádoby nevejde, vyteče a je navždy ztracené.': 'What the vessel cannot hold flows out and is lost for ever.',
  'Počítač ukládá čísla do pevného počtu bitů. Když součet potřebuje víc bitů, nejvyšší přenos se ztratí a zůstane jen zbytek. Ve 4 bitech se 12 + 6 = 18 nevejde: ztratí se 16 a zůstane 2. V bajtu z 255 + 1 zůstane 0.':
    'A computer stores numbers in a fixed number of bits. When a sum needs more bits, the highest carry is lost and only the rest stays. In 4 bits, 12 + 6 = 18 does not fit: 16 is lost and 2 is left. In a byte, 255 + 1 leaves 0.',
  '1100₂ + 0110₂ = (1)0010₂; ve 4 bitech zbude 0010₂ = 2': '1100₂ + 0110₂ = (1)0010₂; in 4 bits, 0010₂ = 2 is left',
  'Přetečení způsobilo i skutečné havárie. Proto si procesor ztracený přenos poznamená do příznaku přenosu (carry flag) a programy si ho mohou zkontrolovat. U čísel se znaménkem hlídá přetečení jiný příznak (overflow flag).':
    'Overflow has caused real accidents. That is why a processor records the lost carry in the carry flag, and programs can check it. For signed numbers, a different flag watches for overflow: the overflow flag.',
  'Odčítání s výpůjčkou': 'Subtraction with borrow',
  'Kde nemáš z čeho brát, půjč si od souseda vlevo.': 'Where there is nothing to take from, borrow from your neighbour on the left.',
  'Odčítá se po sloupcích zprava. Když je ve sloupci 0 − 1, půjčíš si od sloupce vlevo: půjčená jednička má ve sloupci vpravo váhu 2, takže 10 − 1 = 1. Ve sloupci vlevo pak výpůjčku odečteš. Má-li i sloupec vlevo nulu, půjčí si nejdřív od svého souseda. Výpůjčka tak projde přes všechny nuly: 1000 − 0001 = 0111.':
    'Subtract column by column from the right. When a column has 0 − 1, borrow from the column on the left: the borrowed 1 is worth 2 in this column, so in binary 10 − 1 = 1. Then take the borrow away from the column on the left. If that column is 0 too, it first borrows from its own neighbour. In this way the borrow passes through all the zeros: 1000 − 0001 = 0111.',
  'Procesory většinou odčítají jinak: přičtou takzvaný doplněk menšitele. Díky tomu jim stačí jedna sčítačka pro sčítání i odčítání.':
    'Most processors subtract in a different way: they add the complement of the number being subtracted. This way they need only one adder for both addition and subtraction.',
  'Bitový posun': 'Bit shift',
  'Posuň světla vlevo a jejich váha se zdvojí. Posuň je vpravo a polovina zmizí.':
    'Shift the lights left and their weight doubles. Shift them right and half is gone.',
  'Posun vlevo (shift left, <<) přidá vpravo nulu a každý bit se ocitne na místě s dvojnásobnou váhou: číslo se vynásobí dvěma. Posun vpravo (>>) číslo vydělí dvěma a nejnižší bit se ztratí, takže 13 >> 1 = 6.':
    'A left shift (<<) adds a 0 on the right, and every bit moves to a place with double the weight: the number is multiplied by two. A right shift (>>) divides the number by two and the lowest bit is lost, so 13 >> 1 = 6.',
  '0101₂ << 1 = 1010₂ (5 · 2 = 10); 1101₂ >> 1 = 0110₂ (13 : 2 = 6, zbytek 1)':
    '0101₂ << 1 = 1010₂ (5 × 2 = 10); 1101₂ >> 1 = 0110₂ (13 ÷ 2 = 6 r 1)',
  'V desítkové soustavě funguje totéž s desítkou: připsáním nuly násobíš deseti. Programátoři posunem násobí a dělí mocninami dvou.':
    'Decimal works the same way with ten: writing a zero at the end multiplies by ten. Programmers use shifts to multiply and divide by powers of two.',
  'Zápis jako návod': 'Notation as a recipe',
  'Z jediného světla vystavíš každé číslo. Návod je v jeho zápisu.': 'From a single light you can build any number. Its notation is the recipe.',
  'Čti dvojkový zápis zleva. Začni první jedničkou a za každou další číslici zdvoj; je-li to jednička, přidej ještě jedničku. Je to Hornerovo schéma ze Čtení nápisu, tentokrát jako stavební návod.':
    'Read the binary number from the left. Start with the first 1. For each digit that follows, double; if the digit is 1, also add one. This is Horner\'s method from Reading an Inscription, now used as a building recipe.',
  '1₂ → 10₂ → 101₂ → 1011₂; 1 · 2 = 2; 2 · 2 + 1 = 5; 5 · 2 + 1 = 11': '1₂ → 10₂ → 101₂ → 1011₂; 1 × 2 = 2; 2 × 2 + 1 = 5; 5 × 2 + 1 = 11',
  'Stejně počítače rychle umocňují: x¹³ nespočítají dvanácti násobeními, ale pár umocněními na druhou a násobeními podle zápisu 1101₂.':
    'Computers raise numbers to a power quickly in the same way: they do not work out x¹³ with twelve multiplications, but with a few squarings and multiplications that follow the digits of 1101₂.',
  'Lumenitské násobení': 'Lumenite Multiplication',
  'Násobení posunem a sčítáním': 'Multiplication by shifting and adding',
  'Kdo umí posouvat a sčítat, nepotřebuje násobilku.': 'Whoever can shift and add needs no times tables.',
  'Za každou jedničku druhého činitele napiš první činitel posunutý na její místo a kopie sečti. Násobilka je ve dvojkové soustavě jen 0 · 1 = 0 a 1 · 1 = 1.':
    'For each 1 in the second number, write a copy of the first number shifted to the place of that 1, then add the copies. The only products you need in binary are 0 × 1 = 0 and 1 × 1 = 1.',
  '101₂ · 11₂ = 101₂ + 1010₂ = 1111₂ (5 · 3 = 15)': '101₂ × 11₂ = 101₂ + 1010₂ = 1111₂ (5 × 3 = 15)',
  'Tak násobí jednoduché procesory a stejně se násobí i pod sebou na papíře, jen s desítkovými ciframi.':
    'Simple processors multiply like this. Long multiplication on paper works the same way, only with decimal digits.',
  'Zákony Síně': 'Laws of the Hall',
  'Shrnutí patra II': 'Floor II summary',
  'Kdo projde bránou Síně Počtářů, umí světla sčítat, zdvojovat i půlit.':
    'Whoever passes the gate of the Hall of Reckoners can add lights, double them and halve them.',
  'Sčítání po sloupcích s přenosem (2 → 0 a přenos, 3 → 1 a přenos). Součet dvou n-bitových čísel má nejvýš n + 1 bitů; při pevné šířce to, co se nevejde, přeteče. Posun vlevo násobí dvěma, posun vpravo dělí dvěma (co vypadne, se ztratí).':
    'Addition with carry, column by column (2 → 0 and a carry, 3 → 1 and a carry). The sum of two n-bit numbers has at most n + 1 bits; when the width is fixed, whatever does not fit overflows. A left shift multiplies by two, a right shift divides by two (what falls out is lost).',
  'Tyhle operace umí aritmetická jednotka každého procesoru (ALU). Odčítání a násobení najdeš v Hlubších síních, a jak ALU poskládat z hradel, v dalších patrech observatoře.':
    'The arithmetic logic unit (ALU) of every processor can do these operations. You will find subtraction and multiplication in the Deeper Halls, and how to build an ALU from gates on the next floors of the Observatory.',
  'Miska zbytku': 'Remainder Bowl',
  'Co spadne přes okraj, je zbytek.': 'What falls over the edge is the remainder.',
  'Dělit číslem 2ᵏ znamená posunout o k míst vpravo. Na krystalech zůstane podíl a těch k bitů, které spadly přes okraj, je zbytek. Číslo jde vydělit 2ᵏ beze zbytku, právě když končí k nulami.':
    'Dividing by 2ᵏ means shifting k places to the right. The quotient stays on the crystals, and the k bits that fell over the edge are the remainder. A number can be divided by 2ᵏ with no remainder exactly when it ends in k zeros.',
  '45 : 4 = 11 zb. 1; 101101₂ >> 2 = 1011₂, spadlo 01₂': '45 ÷ 4 = 11 r 1; 101101₂ >> 2 = 1011₂, 01₂ fell off',
  'Procesor dělí mocninami dvou posunem, protože je to mnohem rychlejší než obecné dělení. Překladače takové dělení samy nahrazují posunem.':
    'A processor divides by powers of two with a shift, because it is much faster than general division. Compilers replace such divisions with shifts automatically.',
  'Přenos o dvě místa': 'Carry by Two Places',
  'Sčítání více čísel': 'Adding several numbers',
  'Čtyři světla ve sloupci putují o dvě místa.': 'Four lights in a column travel two places.',
  'Při sčítání tří čísel se ve sloupci sejde až pět jedniček. Počet se zapíše dvojkově: poslední bit zůstane ve sloupci, další jde o jedno místo, a je-li jich čtyři a víc, jeden bit o dvě místa.':
    'When you add three numbers, up to five 1s can meet in one column, carries included. Write their count in binary: the last bit stays in the column, the next one moves one place, and if there are four or more, one bit moves two places.',
  'Rychlé násobičky v procesorech sčítají mnoho čísel naráz pomocí sčítaček, které berou tři bity a vracejí dva (carry-save).':
    'Fast multipliers in processors add many numbers at once with carry-save adders, which take in three bits and give back two.',
  'Dvojkový doplněk': 'Two\'s complement',
  'Záporné číslo se v pevném počtu bitů zapisuje jako doplněk: převrať všechny bity a přičti 1. Ve čtyřech bitech je −3 = 1101₂. Nejvyšší bit říká znaménko (1 znamená zápor), takže čtyři bity nesou čísla −8 až 7; bez znaménka by se 1101₂ četlo jako 13. Odčítá se přičtením doplňku: a − b = a + doplněk(b). Přenos z nejvyššího bitu se zahodí a není to chyba, rozdíl vyjde správně. Přetečení se znaménkem nastane, až když se výsledek do rozsahu nevejde: 0111₂ + 0001₂ = 1000₂, tedy 7 + 1 dá −8.':
    'In a fixed number of bits, a negative number is written as a complement: flip all the bits and add 1. In four bits, −3 = 1101₂. The highest bit gives the sign (1 means negative), so four bits hold the numbers −8 to 7; without a sign, 1101₂ would read as 13. To subtract, add the complement: a − b = a + complement(b). The carry from the highest bit is thrown away. That is not an error: the difference still comes out right. Signed overflow happens only when the result does not fit into the range: 0111₂ + 0001₂ = 1000₂, so 7 + 1 gives −8.',
  '−3 = 1101₂; 7 − 3: 0111₂ + 1101₂ = (1)0100₂, ve 4 bitech zbude 0100₂ = 4':
    '−3 = 1101₂; 7 − 3: 0111₂ + 1101₂ = (1)0100₂, in 4 bits 0100₂ = 4 is left',
  'Hlubší zákony Síně': 'Deeper Laws of the Hall',
  'Shrnutí Hlubších síní II': 'Deeper Halls II summary',
  'Kdo projde velkou bránou Síně, umí světla ubírat, násobit i dělit.':
    'Whoever passes the Great Gate of the Hall can take lights away, multiply them and divide them.',
  'Odčítání s výpůjčkou, nebo přičtením doplňku (čtyři bity v doplňku nesou −8 až 7). Násobení je součet posunutých kopií podle jedniček druhého činitele. Dělení mocninou dvou je posun vpravo a zbytek je to, co vypadne.':
    'Subtraction with borrow, or by adding the complement (four bits in two\'s complement hold −8 to 7). Multiplication is the sum of shifted copies, one for each 1 in the second number. Division by a power of two is a right shift, and the remainder is what falls out.',
  '101₂ · 110₂ = 1010₂ + 10100₂ = 11110₂ (5 · 6 = 30)': '101₂ × 110₂ = 1010₂ + 10100₂ = 11110₂ (5 × 6 = 30)',
  'To je celá aritmetická jednotka procesoru. V dalších patrech observatoře se dozvíš, jak ji postavit z hradel.':
    'That is all the arithmetic of a processor\'s ALU. On the next floors of the Observatory you will learn how to build it from gates.',
  'NOT (negace)': 'NOT (negation)',
  'Kde bylo světlo, je stín. Kde byl stín, je světlo.': 'Where there was light, there is shadow. Where there was shadow, there is light.',
  'Hradlo NOT má jeden vstup a výstup je vždy opačný: z 1 udělá 0 a z 0 udělá 1. Dvě hradla NOT za sebou se navzájem zruší. V matematice je to negace výroku: „prší“ a „neprší“. Jinde uvidíš i zápis Ā nebo A′.':
    'A NOT gate has one input, and its output is always the opposite: it turns 1 into 0 and 0 into 1. Two NOT gates in a row cancel each other out. In mathematics this is the negation of a statement: “it is raining” and “it is not raining”. In textbooks you will also see it written as Ā or A′.',
  'Invertor stojí skoro v každém obvodu počítače. V programech je to operátor not, v některých jazycích vykřičník.':
    'Almost every circuit in a computer contains an inverter, another name for the NOT gate. In programs it is the operator not, in some languages an exclamation mark (!).',
  'AND (konjunkce)': 'AND (conjunction)',
  'Světlo projde, jen když přijde z obou stran.': 'Light passes only when it comes from both sides.',
  'Hradlo AND dá na výstupu 1 jen tehdy, když jsou oba vstupy 1. Jinak dá 0. V matematice je to konjunkce: „prší a fouká“. Jinde uvidíš i název logický součin a zápis A · B: AND dá s jedničkami a nulami totéž co násobení.':
    'An AND gate gives 1 only when both inputs are 1. Otherwise it gives 0. In mathematics this is conjunction: “it is raining and it is windy”. In textbooks you will also see the name logical product and the notation A · B or just AB: with 1s and 0s, AND gives the same result as multiplication.',
  'Ve vyhledávači najdeš se slovem AND jen stránky, kde je obojí.':
    'In many search engines, the word AND finds only the pages that contain both words.',
  'OR (disjunkce)': 'OR (disjunction)',
  'Stačí jedna cesta a světlo dorazí.': 'One path is enough, and the light arrives.',
  'Hradlo OR dá na výstupu 1, když je aspoň jeden vstup 1. Nulu dá jen tehdy, když jsou oba vstupy 0. V matematice je to disjunkce: „půjdu do kina, nebo do divadla“ platí i tehdy, když půjdeš na obojí. Jinde uvidíš i název logický součet a zápis A + B. Logický součet 1 + 1 je ale 1, ne 10₂.':
    'An OR gate gives 1 when at least one input is 1. It gives 0 only when both inputs are 0. In mathematics this is disjunction: “I will go to the cinema or to the theatre” is true even if you go to both. In textbooks you will also see the name logical sum and the notation A + B. But the logical sum 1 + 1 is 1, not 10₂.',
  'Ve vyhledávači najdeš se slovem OR stránky, kde je aspoň jedno z hledaných slov.':
    'In many search engines, the word OR finds the pages that contain at least one of the words.',
  'XOR (vylučovací disjunkce)': 'XOR (exclusive or)',
  'Jen jedno světlo projde. Dvě se vyruší.': 'One light alone passes. Two cancel out.',
  'Hradlo XOR dá 1, když se vstupy liší (právě jeden je 1). Je to číslice nižšího řádu v součtu dvou bitů: 1 + 1 = 10₂, v nižším řádu zůstane 0. Česky „buď, anebo“, v matematice vylučovací disjunkce. Jinde uvidíš i zápis A ⊕ B.':
    'An XOR gate gives 1 when its inputs differ (exactly one of them is 1). It is the lower digit of the sum of two bits: 1 + 1 = 10₂, so the lower digit is 0. In everyday English it is “one or the other, but not both”, in mathematics exclusive disjunction. In textbooks you will also see it written as A ⊕ B.',
  'XOR se používá při sčítání, v šifrách a při kontrole chyb v přenesených datech.':
    'XOR is used in addition, in ciphers and in checking transmitted data for errors.',
  'Pravdivostní tabulka': 'Truth table',
  'Kdo zná desku, pozná runu i pod závojem.': 'Whoever knows the law tablet knows the rune, even under a veil.',
  'Pravdivostní tabulka vypíše výstup hradla nebo obvodu pro každou kombinaci vstupů. Pro n vstupů má 2ⁿ řádků. Dva obvody se stejnou tabulkou dělají totéž. Stejné tabulky se kreslí v matematice u výrokové logiky, často od řádku 1 1. Na pořadí řádků nezáleží, jen nesmí žádná kombinace chybět.':
    'A truth table lists the output of a gate or a circuit for every combination of inputs. For n inputs it has 2ⁿ rows. Two circuits with the same table do the same thing. Mathematics uses the same tables in propositional logic, often with T and F instead of 1 and 0, and often starting from the row 1 1. The order of the rows does not matter, as long as no combination is missing.',
  'n vstupů → 2ⁿ řádků': 'n inputs → 2ⁿ rows',
  'Inženýři podle pravdivostních tabulek navrhují čipy a programátoři jimi kontrolují složité podmínky.':
    'Engineers use truth tables to design chips, and programmers use them to check complicated conditions.',
  'Zlomené pouto, Zavřené rozcestí a Rovnost': 'The Broken Bond, the Closed Crossroads and the Equality',
  'NAND, NOR a XNOR': 'NAND, NOR and XNOR',
  'Runa a za ní Obraceč dají runu novou.': 'A rune with the Reverser behind it becomes a new rune.',
  'NAND je AND s negací: dá 0 jen tehdy, když jsou oba vstupy 1. NOR je OR s negací: dá 1 jen tehdy, když jsou oba vstupy 0. XNOR je XOR s negací: dá 1, když mají oba vstupy stejnou hodnotu. V matematice mu odpovídá ekvivalence A ⇔ B. Skládáním hradel vznikají nové funkce.':
    'NAND is AND followed by negation: it gives 0 only when both inputs are 1. NOR is OR followed by negation: it gives 1 only when both inputs are 0. XNOR is XOR followed by negation: it gives 1 when both inputs have the same value. In mathematics it matches the equivalence A ⇔ B. Joining gates together creates new functions.',
  'NAND = ¬(A ∧ B); NOR = ¬(A ∨ B); XNOR = ¬(A ⊻ B)': 'NAND = ¬(A ∧ B); NOR = ¬(A ∨ B); XNOR = ¬(A ⊻ B)',
  'V dnešních čipech patří NAND a NOR k nejjednodušším a nejrychlejším hradlům, proto je návrháři rádi používají. XNOR porovná dva bity. Porovnáním všech bitů po dvojicích počítač zjistí, jestli jsou dvě čísla stejná.':
    'In today\'s chips, NAND and NOR are among the simplest and fastest gates, so designers like to use them. XNOR compares two bits. By comparing all the bits pair by pair, a computer finds out whether two numbers are the same.',
  'Zákony Zahrady': 'Laws of the Garden',
  'Shrnutí patra III': 'Floor III summary',
  'Kdo projde bránou Zahrady, zná runy a umí je skládat.': 'Whoever passes the Gate of the Garden knows the runes and can join them together.',
  'NOT obrací, AND chce oba vstupy, OR stačí jeden, XOR chce právě jeden. Každé hradlo popisuje pravdivostní tabulka a hradla se dají řadit za sebe (NAND, NOR, XNOR) i větvit.':
    'NOT reverses, AND needs both inputs, OR needs at least one, XOR needs exactly one. Every gate is described by a truth table, and gates can be put in a chain (NAND, NOR, XNOR) or in branches.',
  'Z těchto hradel jsou složené všechny počítače. V Hlubině Strojů z nich poskládáš sčítačku a paměť.':
    'All computers are built from these gates. In the Depths of Machines you will use them to build an adder and a memory.',
  'De Morganovy zákony': 'De Morgan\'s laws',
  'Obrácené Pouto je Rozcestí obrácených cest. A naopak.': 'The Bond reversed is the Crossroads of reversed paths. And the other way round.',
  'Negace prohodí AND a OR, když obrátíš i oba vstupy: ¬(A ∧ B) = ¬A ∨ ¬B a ¬(A ∨ B) = ¬A ∧ ¬B. Dva obvody se stejnou pravdivostní tabulkou jsou zaměnitelné. „Není pravda, že prší nebo fouká“ znamená „neprší a nefouká“.':
    'Negation swaps AND and OR if you also reverse both inputs: ¬(A ∧ B) = ¬A ∨ ¬B and ¬(A ∨ B) = ¬A ∧ ¬B. Two circuits with the same truth table can replace each other. “It is not true that it is raining or windy” means “it is not raining and it is not windy”.',
  'Programátoři tak přepisují podmínky v programech a návrháři čipů zaměňují jedna hradla za jiná.':
    'Programmers use these laws to rewrite conditions in programs, and chip designers use them to replace some gates with others.',
  'Ekvivalence a implikace': 'Equivalence and implication',
  'Rovnost svítí, když se cesty shodnou. Důsledek zhasne, jen když slib neplatí.':
    'The Equality is lit when the paths agree. The Consequence goes dark only when a promise is broken.',
  'Ekvivalence A ⇔ B (XNOR) platí, když mají oba vstupy stejnou hodnotu. Implikace A ⇒ B neplatí jen tehdy, když A platí a B ne; v ostatních případech platí. V implikaci je A předpoklad a B závěr. „Když prší, je mokro“: když neprší, implikace platí, ať je mokro, nebo ne.':
    'The equivalence A ⇔ B (XNOR) is true when both inputs have the same value. The implication A ⇒ B is false only when A is true and B is not; in all other cases it is true. In an implication, A is the premise and B is the conclusion. “If it is raining, the ground is wet”: when it is not raining, the implication is true whether the ground is wet or not.',
  'Matematické věty mají často tvar implikace („jestliže…, pak…“) nebo ekvivalence („právě tehdy, když…“).':
    'Theorems in mathematics often have the form of an implication (“if…, then…”) or an equivalence (“if and only if”, or iff for short).',
  'Funkce většiny': 'Majority function',
  'Tři strážci hlasují, brána poslechne většinu.': 'Three guards vote, and the gate obeys the majority.',
  'Funkce většiny dá 1, když jsou aspoň dva ze tří vstupů 1. Stačí hlídat dvojice vstupů: 1 musí být A i B, nebo A i C, nebo B i C. Pravdivostní tabulka pro tři vstupy má osm řádků.':
    'The majority function gives 1 when at least two of its three inputs are 1. It is enough to check the pairs of inputs: both A and B must be 1, or both A and C, or both B and C. The truth table for three inputs has eight rows.',
  'Přenos z úplné sčítačky je právě hlas většiny ze tří bitů. Letadla a vesmírné lodě hlasováním tří počítačů opravují chyby.':
    'The carry of a full adder is exactly the majority vote of three bits. Some aircraft and spacecraft correct errors by letting three computers vote.',
  'Univerzální hradlo NAND': 'NAND, the universal gate',
  'Z jediné runy postavíš všechny ostatní.': 'From a single rune you can build all the others.',
  'Z hradel NAND jde postavit NOT (oba vstupy spojené), AND (NAND a za ním NOT) i OR (NAND obrácených vstupů). Proto je NAND univerzální: stačí na libovolný obvod.':
    'From NAND gates you can build NOT (join both inputs), AND (a NAND followed by a NOT) and OR (a NAND of reversed inputs). That is why NAND is called universal: it is enough to build any logic circuit.',
  '¬A = NAND(A, A); A ∧ B = ¬NAND(A, B); A ∨ B = NAND(¬A, ¬B)': '¬A = NAND(A, A); A ∧ B = ¬NAND(A, B); A ∨ B = NAND(¬A, ¬B)',
  'NAND patří k nejjednodušším a nejrychlejším hradlům, proto ho návrháři čipů rádi používají. Paměť NAND flash ve flashkách a telefonech se jmenuje podle zapojení buněk, které připomíná hradlo NAND.':
    'NAND is one of the simplest and fastest gates, so chip designers like to use it. The NAND flash memory in USB sticks and phones is named after the way its cells are connected, which resembles a NAND gate.',
  'Bitové operace': 'Bitwise operations',
  'AND, OR a XOR jde pustit na celý bajt naráz, bit po bitu. AND s maskou vybírá (kde je v masce 0, výsledek zhasne), OR nastavuje (kde je 1, rozsvítí), XOR přepíná.':
    'AND, OR and XOR can work on a whole byte at once, bit by bit. AND with a mask selects (where the mask is 0, the result goes dark), OR sets (where the mask is 1, the result lights up), and XOR flips.',
  '1011 0110 AND 0000 1111 = 0000 0110': '1011 0110 AND 0000 1111 = 0000 0110',
  'Programy tak čtou jednotlivé bity, nastavují práva k souborům nebo oddělují barevné kanály pixelu.':
    'Programs use this to read single bits, set file permissions or separate the colour channels of a pixel.',
  'Šifra XOR': 'XOR cipher',
  'Stejný klíč šifru zamkne i odemkne.': 'The same key locks the message and unlocks it.',
  '(Z ⊻ K) ⊻ K = Z': '(M ⊻ K) ⊻ K = M',
  'XOR je součástí skoro všech moderních šifer, třeba těch, které chrání zprávy v telefonu nebo spojení s bankou.':
    'XOR is a part of almost all modern ciphers, such as those that protect the messages in your phone or your connection to the bank.',
  'Zjednodušení obvodu': 'Simplifying a circuit',
  'Dva obvody se stejnou pravdivostní tabulkou dělají totéž, takže delší obvod jde nahradit kratším. Stačí spočítat tabulku starého obvodu a najít hradlo, které má v každém řádku stejný výstup. Zkracovat jde i bez tabulky, pravidly jako ¬¬A = A nebo De Morganovými zákony.':
    'Two circuits with the same truth table do the same thing, so a longer circuit can be replaced with a shorter one. Just work out the table of the old circuit and find a gate that has the same output in every row. You can also shorten a circuit without a table, with rules such as ¬¬A = A or De Morgan\'s laws.',
  'Návrhové programy čipů automaticky hledají kratší obvody: méně hradel znamená menší, rychlejší a úspornější čip.':
    'Chip design programs look for shorter circuits automatically: fewer gates mean a smaller, faster chip that uses less energy.',
  'Hlubší zákony Zahrady': 'Deeper Laws of the Garden',
  'Shrnutí Hlubších síní III': 'Deeper Halls III summary',
  'Kdo projde velkou bránou Zahrady, umí runy zrcadlit, stavět z jediné a pouštět na všech osm krystalů naráz.':
    'Whoever passes the Great Gate of the Garden can mirror runes, build them all from one, and run them on all eight crystals at once.',
  'De Morganovy zákony, ekvivalence a implikace, funkce většiny, univerzalita NAND, bitové masky, šifra XOR a zjednodušování obvodů podle pravdivostní tabulky.':
    'De Morgan\'s laws, equivalence and implication, the majority function, NAND as a universal gate, bit masks, the XOR cipher, and simplifying circuits with a truth table.',
  '¬(A ∧ B) = ¬A ∨ ¬B; A ⇒ B = ¬A ∨ B; ¬A = NAND(A, A); (Z ⊻ K) ⊻ K = Z': '¬(A ∧ B) = ¬A ∨ ¬B; A ⇒ B = ¬A ∨ B; ¬A = NAND(A, A); (M ⊻ K) ⊻ K = M',
  'S tímhle už jde navrhnout skutečnou součástku počítače. V Hlubině Strojů z run sestavíš sčítačku a paměť.':
    'This is enough to design a real computer component. In the Depths of Machines you will build an adder and a memory from runes.',
  'Výluka dá nižší řád, Pouto přenos. Dvě runy sečtou dvě světla.':
    'The Exclusion gives the lower place, the Bond gives the carry. Two runes add two lights.',
  'Poloviční sčítačka sečte dva bity. Součet S je A XOR B, přenos P je A AND B. Výsledek je dvoubitové číslo PS: 0 + 0 = 00₂, 0 + 1 = 01₂, 1 + 1 = 10₂.':
    'A half adder adds two bits. The sum S is A XOR B, and the carry P (the light passed on) is A AND B. The result is the two-bit number PS: 0 + 0 = 00₂, 0 + 1 = 01₂, 1 + 1 = 10₂. In textbooks the carry is usually called C.',
  'Je to nejmenší kousek každé kalkulačky. Z hradel se tu poprvé stává aritmetika.':
    'It is the smallest piece of every calculator. Here, for the first time, gates turn into arithmetic.',
  'Tři světla jednoho sloupce, dvě lampy výsledku.': 'Three lights of one column, two lamps of the result.',
  'Úplná sčítačka sečte tři bity: A, B a přenos P z nižšího řádu (zprava). Součet je XOR všech tří, tedy 1 při lichém počtu jedniček, přenos do vyššího řádu (doleva) svítí, když jsou jedničky aspoň dvě. Dá se složit ze dvou polovičních sčítaček a hradla OR.':
    'A full adder adds three bits: A, B and the carry P from the lower place (on the right). The sum is the XOR of all three, so it is 1 when the number of 1s is odd. The carry to the higher place (on the left) is lit when there are at least two 1s. You can build a full adder from two half adders and an OR gate. Textbooks usually call the two carries carry in and carry out.',
  'S = A ⊻ B ⊻ P; P doleva = (A ∧ B) ∨ (P ∧ (A ⊻ B))': 'S = A ⊻ B ⊻ P; P to the left = (A ∧ B) ∨ (P ∧ (A ⊻ B))',
  'Přesně tohle dělá jeden sloupec písemného sčítání. Procesor má takových sloupců 64.':
    'This is exactly what one column of addition on paper does. A 64-bit processor has 64 such columns.',
  'Zabalený kámen': 'Wrapped Stone',
  'Součástka a abstrakce': 'Component and abstraction',
  'Kdo zná, co kámen dělá, nemusí vědět, co je uvnitř.': 'Know what the stone does, and you need not know what is inside.',
  'Hotový obvod jde zabalit do součástky se vstupy a výstupy. Řetěz n úplných sčítaček sečte dvě n-bitová čísla: přenos teče z každého řádu do vyššího. Je to sčítačka s postupným přenosem (anglicky ripple-carry adder).':
    'A finished circuit can be wrapped up as a component with inputs and outputs. A chain of n full adders adds two n-bit numbers: the carry flows from each place to the next higher one. This is called a ripple-carry adder.',
  'n sčítaček → n-bitová čísla, součet má n + 1 bitů': 'n adders → n-bit numbers, the sum has n + 1 bits',
  'Abstrakce je hlavní nástroj inženýrů i programátorů: z hradel jsou součástky, ze součástek procesor, z procesoru počítač.':
    'Abstraction is the main tool of engineers and programmers: gates make components, components make a processor, a processor makes a computer.',
  'Porovnávač (komparátor)': 'Comparator',
  'Rovnost v každém sloupci a Pouto nad nimi.': 'The Equality in every column, and the Bond above them all.',
  'Dvě čísla jsou stejná, když se shodují ve všech bitech. Porovnávač dá XNOR každé dvojice bitů a výsledky spojí hradlem AND. Různost najde XOR a OR. Index je váha krystalu jako na desce: A₂ je krystal A s váhou 2. Skutečné komparátory poznají i to, které číslo je větší.':
    'Two numbers are the same when all their bits agree. A comparator takes the XNOR of each pair of bits and joins the results with an AND gate. To detect a difference, use XOR and OR. The index is the weight of the crystal, as on the board: A₂ is the crystal of A with weight 2. Real comparators can also tell which number is greater.',
  'Porovnávání je v každém programu („když se rovná“). Procesor ale čísla často porovná tak, že je odečte a hlídá, jestli vyšla nula.':
    'Almost every program compares things (“if this equals that”). But a processor often compares numbers by subtracting them and checking whether the result is zero.',
  'Multiplexor': 'Multiplexer',
  'Volič otevře jednu cestu a druhou zavře.': 'The selector opens one path and closes the other.',
  'Multiplexor vybírá jeden ze vstupů podle voliče: Q = (A ∧ ¬V) ∨ (B ∧ V). Se dvěma voliči vybírá ze čtyř vstupů, se třemi z osmi.':
    'A multiplexer chooses one of its inputs according to the selector V: Q = (A ∧ ¬V) ∨ (B ∧ V). With two selectors it chooses from four inputs, with three from eight. In textbooks the selector is usually called S or SEL.',
  'Procesor jimi vybírá, odkud vezme čísla a kterou operaci použije. V programech je to podmínka „když, pak, jinak“.':
    'A processor uses multiplexers to choose where its numbers come from and which operation to use. In programs this is the condition “if, then, else”.',
  'Dekodér': 'Decoder',
  'Dva krystaly ukážou na jedno ze čtyř míst.': 'Two crystals point to one of four places.',
  'Dekodér převede n-bitové číslo na 2ⁿ výstupů, ze kterých svítí právě jeden. Každý výstup je AND vstupů nebo jejich negací.':
    'A decoder turns an n-bit number into 2ⁿ outputs, and exactly one of them is lit. Each output is an AND of the inputs or their negations.',
  '2 bity → 4 výstupy; n bitů → 2ⁿ výstupů': '2 bits → 4 outputs; n bits → 2ⁿ outputs',
  'Paměť RAM jím podle adresy vybere jednu buňku ze všech.': 'RAM uses a decoder to find one memory cell among all the others by its address.',
  'Zákony Hlubiny': 'Laws of the Depths',
  'Shrnutí patra IV': 'Floor IV summary',
  'Brána Hlubiny se otevře tomu, kdo umí z run skládat stroje.': 'The Gate of the Depths opens to those who can build machines from runes.',
  'Hradla se skládají do kombinačních obvodů: poloviční a úplná sčítačka, řetěz sčítaček, porovnávač, multiplexor a dekodér. Kombinační obvod nemá paměť: jeho výstup záleží jen na tom, co právě teče na vstupy. Hotový obvod se dá zabalit do součástky.':
    'Gates are joined into combinational circuits: the half adder and the full adder, the chain of adders, the comparator, the multiplexer and the decoder. A combinational circuit has no memory: its output depends only on what is flowing into its inputs right now. A finished circuit can be wrapped up as a component.',
  'sčítačka, porovnávač, multiplexor, dekodér': 'adder, comparator, multiplexer, decoder',
  'Tyhle součástky najdeš v každém procesoru. V Hlubších síních k nim přibude paměť.':
    'You will find these components in every processor. In the Deeper Halls, memory joins them.',
  'Klopný obvod RS (paměť)': 'RS latch (memory)',
  'Dvě runy si vracejí světlo a kruh drží, co se v něm stalo.': 'Two runes return the light to each other, and the ring keeps what happened in it.',
  'Dvě hradla NOR zapojená do kruhu (zpětná vazba) si pamatují jeden bit. S (set) nastaví 1, R (reset) nastaví 0, a když oba mlčí, výstup drží poslední stav. S = R = 1 je zakázaný stav: obě hradla dají 0, takže ¬Q přestane být opakem Q. Po uvolnění obou vstupů naráz nejde říct, co si obvod zapamatuje. Obvod s pamětí se jmenuje sekvenční: jeho výstup záleží i na tom, co bylo dřív.':
    'Two NOR gates connected in a ring (feedback) remember one bit. S (set) sets it to 1, R (reset) sets it to 0, and when both are dark, the output holds its last state. S = R = 1 is the forbidden state: both gates give 0, so ¬Q is no longer the opposite of Q. If both inputs are then released at the same moment, you cannot tell what the circuit will remember. A circuit with memory is called sequential: its output also depends on what happened before. Many textbooks call this circuit an SR latch.',
  'Každý bit v registrech procesoru a ve vyrovnávací paměti je takový kruh z tranzistorů.':
    'Every bit in a processor\'s registers and in its cache is held by a ring of transistors like this one.',
  'Hodiny a klopný obvod D': 'The clock and the D flip-flop',
  'Ozvěna s tepem poslouchá jen v rytmu Srdce.': 'The pulsed resonator listens only when the Heart beats.',
  'při tepu: Q ← D; jinak Q drží': 'on a pulse: Q ← D; otherwise Q holds',
  'Frekvence procesoru (třeba 3 GHz) říká, kolik miliard tepů za sekundu jeho hodiny udělají.':
    'The clock speed of a processor (3 GHz, for example) says how many billion pulses its clock makes every second.',
  'Registr a posuvný registr': 'Register and shift register',
  'Ozvěny nad sebou drží celé číslo.': 'One above another, the resonators hold an entire number.',
  'Registr je řada klopných obvodů D se společnými hodinami: při tepu uloží celé číslo. V posuvném registru bere každý bit hodnotu od souseda, takže tep posune číslo o řád: k vyšším řádům číslo násobí dvěma (· 2), k nižším dělí dvěma (: 2).':
    'A register is a row of D flip-flops with a shared clock: on a pulse it stores an entire number. In a shift register, each bit takes its value from its neighbour, so a pulse moves the number by one place: towards the higher places it multiplies the number by two (× 2), towards the lower places it divides it by two (÷ 2).',
  '011₂ → 110₂ (3·2 = 6)': '011₂ → 110₂ (3×2 = 6)',
  'Procesor počítá v registrech. Posuvné registry posílají data po jednom bitu, třeba po kabelu USB.':
    'A processor calculates with the numbers in its registers. Shift registers send data one bit at a time, for example along a USB cable.',
  'Čítač': 'Counter',
  'Paměť a sčítačka v kruhu: každý tep jedna hvězda.': 'Memory and an adder in a ring: one star for every pulse.',
  'Čítač je registr, ke kterému sčítačka při každém tepu přičte 1. Tříbitový čítač počítá 0 až 7 a pak přeteče zpátky na 0.':
    'A counter is a register to which an adder adds 1 on every pulse. A three-bit counter counts from 0 to 7 and then overflows back to 0.',
  'při tepu: Q ← Q + 1 (mod 2ⁿ)': 'on a pulse: Q ← Q + 1 (mod 2ⁿ)',
  'Čítač instrukcí v procesoru ukazuje, který krok programu je na řadě. Digitální hodinky počítají kmity krystalu.':
    'The program counter in a processor shows which step of the program comes next. A digital watch counts the vibrations of a quartz crystal.',
  'Odčítací stroj': 'Subtracting Machine',
  'Sčítačka-odčítačka': 'Adder-subtractor',
  'Výluka převrátí B jen na povel a přenos přidá jedničku.': 'The Exclusion flips B only on command, and the carry adds one.',
  'A − B = A + ¬B + 1 (dvojkový doplněk). Signál M jde do XOR s každým bitem B (při M = 1 je převrátí) a zároveň do přenosu nejnižšího řádu (přičte 1). Jeden obvod tak sčítá i odčítá.':
    'A − B = A + ¬B + 1 (two\'s complement). The signal M goes into an XOR with every bit of B (when M = 1, it flips them) and is also the carry into the lowest place (where it adds 1). So one circuit can both add and subtract.',
  'Aritmeticko-logická jednotka (ALU)': 'Arithmetic logic unit (ALU)',
  'Kód vybere runu, která promluví.': 'The code chooses the rune that will speak.',
  'ALU spočítá všechny své operace naráz a multiplexor podle kódu operace vybere výsledek, který se má použít. Kód operace je kus instrukce programu. Skutečná ALU má mezi operacemi i sčítačku a odčítačku. Volič operace z run ukazuje její logickou část. Sčítačka je pro multiplexor jen další cesta a přenos ze sčítání vede na zvláštní výstup, příznak přenosu (carry flag).':
    'An ALU works out all its operations at once, and a multiplexer uses the operation code (opcode) to select the result that is needed. The opcode is a part of a program instruction. A real ALU also has an adder and a subtractor among its operations. The Operation Selector made of runes shows the logic part of an ALU. To the multiplexer, the adder is just another path, and the carry from the addition goes to a separate output, the carry flag.',
  'kód 00₂ → AND; 01₂ → OR; 10₂ → XOR; 11₂ → NAND': 'code 00₂ → AND; 01₂ → OR; 10₂ → XOR; 11₂ → NAND',
  'ALU počítá v každém procesoru. Instrukce programu jí říkají, kterou operaci má právě udělat.':
    'There is an ALU at work in every processor. The instructions of the program tell it which operation to do at each moment.',
  'Násobička': 'Multiplier',
  'Pouta udělají kopie, sčítačky je sečtou.': 'Bonds make the copies, adders add them up.',
  'Násobení dvojkových čísel je sčítání posunutých kopií. Kopie (částečné součiny) jsou AND bitů obou činitelů a sečtou je sčítačky. Index je váha krystalu jako na desce: B₂ je krystal B s váhou 2, a když svítí, přičte se A s váhou 2. Dvě n-bitová čísla potřebují n² hradel AND.':
    'Multiplying binary numbers means adding shifted copies. The copies (partial products) are ANDs of the bits of both numbers, and adders add them up. The index is the weight of the crystal, as on the board: B₂ is the crystal of B with weight 2, and when it is lit, A is added with weight 2. Two n-bit numbers need n² AND gates.',
  'A·B = A·B₁ + 2·A·B₂ + 4·A·B₄ + …': 'A×B = A×B₁ + 2×A×B₂ + 4×A×B₄ + …',
  'Procesory mají násobičky z tisíců hradel, které vynásobí dvě 64bitová čísla za pár tepů.':
    'Processors have multipliers made of thousands of gates, which multiply two 64-bit numbers in a few pulses of the clock.',
  'Hlubší zákony Hlubiny': 'Deeper Laws of the Depths',
  'Shrnutí Hlubších síní IV': 'Deeper Halls IV summary',
  'Velká brána Hlubiny se otevře tomu, kdo zná stroje, které pamatují, počítají a volí.':
    'The Great Gate of the Depths opens to those who know the machines that remember, count and choose.',
  'Klopné obvody RS a D, hodiny, registry a posuvné registry, čítač, odčítání doplňkem, násobička a ALU s multiplexorem. Obvody s pamětí jsou sekvenční, obvody bez paměti kombinační. Registry, hodiny, čítač a ALU tvoří jádro procesoru. Chybí řadič: ten čte program a podle kódu operace říká ALU, co má spočítat.':
    'The RS latch and the D flip-flop, the clock, registers and shift registers, the counter, subtraction with the complement, the multiplier, and the ALU with its multiplexer. Circuits with memory are sequential, circuits without memory are combinational. Registers, the clock, the counter and the ALU form the core of a processor. The control unit is still missing: it reads the program and uses the opcode to tell the ALU what to work out.',
  'registry + hodiny + ALU + řadič = procesor': 'registers + clock + ALU + control unit = processor',
  'K Srdci Observatoře patří ještě program, posloupnost kódů operací, a řadič, který ho čte.':
    'Two more things belong to the Heart of the Observatory: a program, which is a sequence of opcodes, and a control unit that reads it.',
  // content/kodex.ts
  'Osm krystalů v řadě. Když svítí všechny, oktáva váží dvě stě padesát pět.':
    'Eight crystals in a row. With every one lit, an octave weighs two hundred and fifty-five.',
  'Tím končí abeceda dat. Všechno, co počítač uloží, se skládá z bajtů. Šestnáctkově se jen píšou, ať se dají číst.':
    'The alphabet of data is now complete. Everything a computer stores is made of bytes. Hexadecimal is just a way to write them so that people can read them.',
  'Takhle odčítá prakticky každý procesor: stačí mu jedna sčítačka pro sčítání i odčítání. Přetečení se znaménkem si poznamená do vlastního příznaku (overflow flag). Příznak přenosu (carry flag) zapisují procesory po odčítání různě: některé přenos, jiné výpůjčku.':
    'Practically every processor subtracts like this: it needs only one adder for both addition and subtraction. It records signed overflow in a separate flag, the overflow flag. Processors differ in how they set the carry flag after a subtraction: some store the carry, others the borrow.',
  'Zpráva XOR klíč dá šifru, šifra XOR stejný klíč dá zase zprávu, protože každý bit přepnutý dvakrát je zpátky. Písmena jsou v počítači jen čísla (ASCII: E = 69 = 0100 0101₂). Když celou zprávu šifruje jeden bajt klíče, prozradí ho jediné známé písmeno. Dokázaně neprolomitelná, i pro libovolně výkonný počítač, je jen šifra s opravdu náhodným a tajným klíčem, který je aspoň tak dlouhý jako zpráva a použije se jen jednou (Vernamova šifra). Moderní šifry s krátkým klíčem jsou bezpečné prakticky: prolomení by trvalo nesmírně dlouho.':
    'Message XOR key gives the cipher (textbooks say ciphertext), and the cipher XOR the same key gives the message again, because a bit flipped twice is back where it was. In a computer, letters are just numbers (ASCII: E = 69 = 0100 0101₂). When a single key byte encrypts the whole message, one known letter gives the key away. Only a cipher with a truly random and secret key, at least as long as the message and used only once, is proven to be unbreakable, even for a computer of unlimited power (the one-time pad, or Vernam cipher). Modern ciphers with short keys are safe in practice: breaking them would take an enormously long time.',
  'Brána tepu je klopný obvod D řízený úrovní: dokud svítí T, výstup sleduje D. Ozvěna s tepem je klopný obvod D řízený hranou: D převezme jen v okamžiku hodinového pulzu a mezi pulzy drží. Právě takové obvody jsou v registrech a čítačích, jinak by světlo proteklo několika patry naráz. Hodinový signál (hodiny, takt) tak řídí, kdy se všechny tyhle obvody změní naráz.':
    'The pulse gate is a D latch. It is level-triggered: as long as T is lit, the output follows D. The pulsed resonator is a D flip-flop. It is edge-triggered: it takes in D only at the instant of the clock pulse and holds it between pulses. Registers and counters are made of flip-flops; with latches, the light would run through several stages at once. The clock signal (the clock for short) sets the moment when all the flip-flops change together.',
  'Takhle odčítá prakticky každý procesor: zvláštní odčítačku nepotřebuje.': 'Practically every processor subtracts like this: it needs no separate subtractor.',
  'Tabulka ASCII': 'The ASCII table',
  'Písmeno je místo v knize, na kterém se všichni shodli.': 'A letter is a place in a book that everyone agreed on.',
  'Text je v počítači řada čísel a znaková sada říká, které číslo je který znak. ASCII má 128 znaků po sedmi bitech: písmena anglické abecedy, číslice, znaménka a řídicí znaky. V tabulce je první šestnáctková číslice řádek a druhá sloupec. Velké a malé písmeno se liší jediným bitem s váhou 32. Číslice jako znak má jiné číslo než její hodnota: znak 7 je 37₁₆.':
    'In a computer, text is a sequence of numbers, and a character set says which number is which character. ASCII has 128 characters of seven bits each: the letters of the English alphabet, digits, punctuation marks and control characters. In the table, the first hexadecimal digit is the row and the second the column. A capital and a small letter (uppercase and lowercase) differ in a single bit, with weight 32. A digit as a character has a different number from its value: the character 7 is 37₁₆.',
  'ASCII je prvních 128 znaků Unicode, sady se všemi písmy světa. Tam mají svá čísla i česká písmena a emoji.':
    'ASCII is the first 128 characters of Unicode, the set with all the world\'s scripts. There, accented letters and emoji have their numbers too.',
  'Barevný model RGB': 'The RGB colour model',
  'Tři světla přes sebe a je z nich každá barva.': 'Three lights on top of one another, and they make every colour.',
  'Obrazovka skládá barvu ze tří světel: červeného, zeleného a modrého (red, green, blue). Každé má jeden bajt, tedy sílu 0 až 255. Barva jsou tři bajty a zapisuje se #RRGGBB, dvě šestnáctkové číslice na každé světlo. Světla se sčítají: červená a zelená dají žlutou, všechna tři naplno bílou.':
    'A screen makes a colour from three lights: red, green and blue. Each has one byte, a strength from 0 to 255. A colour is three bytes and is written #RRGGBB, two hexadecimal digits for each light. Lights add up: red and green make yellow, all three at full strength make white.',
  '#FFFF00: červená FF₁₆ = 255, zelená FF₁₆ = 255, modrá 00₁₆ = 0; 2²⁴ = 16 777 216 barev':
    '#FFFF00: red FF₁₆ = 255, green FF₁₆ = 255, blue 00₁₆ = 0; 2²⁴ = 16,777,216 colours',
  'Tak se píšou barvy na webu a v grafických programech. Tiskárna míchá barvy na papíře, a proto používá jiný model, CMYK.':
    'This is how colours are written on the web and in graphics programs. A printer mixes colours on paper, so it uses a different model, CMYK.',
  'Rastrový obraz: rozlišení a barevná hloubka': 'Raster images: resolution and colour depth',
  'Svět je hladký, mozaika hranatá. Čím menší kameny, tím těžší stěna.': 'The world is smooth, a mosaic has corners. The smaller the stones, the heavier the wall.',
  'Rastrový obraz je mřížka bodů (pixelů) a každý bod je číslo. Rozlišení říká, kolik bodů obraz má, barevná hloubka, kolik bitů má jeden bod. S n bity na bod je 2ⁿ odstínů. Dvakrát jemnější mřížka znamená čtyřikrát víc bodů. Málo bodů rozmaže hrany, málo odstínů udělá z přechodů pruhy.':
    'A raster image is a grid of dots (pixels), and every dot is a number. The resolution says how many dots the image has, the colour depth how many bits each dot has. With n bits per dot there are 2ⁿ shades. A grid twice as fine has four times as many dots. Too few dots blur the edges, too few shades turn smooth shading into bands.',
  'velikost v bitech = šířka · výška · hloubka; 16 · 16 · 4 = 1024 bitů = 128 bajtů': 'size in bits = width × height × depth; 16 × 16 × 4 = 1024 bits = 128 bytes',
  'Fotka z telefonu má kolem 12 milionů bodů po třech bajtech, nezkrácená by měla 36 MB.':
    'A phone photo has about 12 million dots of three bytes each. Without compression it would take 36 MB.',
  'Vzorkování zvuku': 'Sampling sound',
  'Hlas je vlna. Zapiš, jak vysoko stojí, a Srdce ji vrátí.': 'A voice is a wave. Write down how high it stands, and the Heart will bring it back.',
  'Zvuk se digitalizuje tak, že se výška vlny v pravidelných chvílích změří (vzorkování) a zapíše číslem. Vzorkovací frekvence říká, kolikrát za sekundu se měří, bitová hloubka, jak jemně. Vlnu zachytí jen záznam, který ji změří víc než dvakrát za kmit. Pomalejší měření z ní udělá jiný, hlubší tón (aliasing).':
    'Sound is digitised by measuring the height of the wave at regular moments (sampling) and writing it as a number. The sampling rate says how many times per second it is measured, the bit depth how finely. A record captures a wave only if it measures it more than twice per cycle. Slower measuring turns it into a different, lower tone (aliasing).',
  'vzorkovací frekvence > 2 · nejvyšší frekvence zvuku; velikost v bitech = počet měření · hloubka':
    'sampling rate > 2 × highest frequency of the sound; size in bits = number of samples × depth',
  'CD měří zvuk 44 100krát za sekundu po 16 bitech, zvlášť pro levé a pravé ucho.':
    'A CD measures sound 44,100 times per second with 16 bits, separately for the left and the right ear.',
  'Bezztrátová a ztrátová komprese': 'Lossless and lossy compression',
  'Co se opakuje, stačí říct jednou. Co nikdo nepozná, nemusíš říkat vůbec.': 'What repeats need be said only once. What no one notices need not be said at all.',
  'Bezztrátová komprese zapíše totéž kratšeji a původní data jdou vrátit přesně, třeba délky stejných úseků místo úseků samých (RLE). Hodí se pro texty, programy a kresby. Ztrátová komprese zahodí, co člověk nejspíš nepozná, a zahozené už se nevrátí. Hodí se pro fotky, hudbu a video. Opakované ztrátové ukládání ztráty sčítá.':
    'Lossless compression writes the same thing in a shorter way, and the original data can be brought back exactly, for example the lengths of equal runs instead of the runs themselves (RLE). It suits texts, programs and drawings. Lossy compression throws away what people will most likely not notice, and what is thrown away never comes back. It suits photos, music and video. Each time you save with loss again, the losses add up.',
  'AAAAAAAABBBBCCCCCCCCCC → 8A4B10C': 'AAAAAAAABBBBCCCCCCCCCC → 8A4B10C',
  'Bezztrátové jsou ZIP, PNG a FLAC, ztrátové JPEG, MP3 a video ve streamu. JPEG ukládá barvu hruběji než jas, protože oko je na jas citlivější. Kopírování souboru nic neubere, ztrácí se jen při novém uložení z programu.':
    'ZIP, PNG and FLAC are lossless; JPEG, MP3 and streamed video are lossy. JPEG stores colour more coarsely than brightness, because the eye is more sensitive to brightness. Copying the file loses nothing; the loss comes only when a program saves it again.',
  'Zákony Archivu': 'Laws of the Archive',
  'Shrnutí patra V': 'Floor V summary',
  'Krystal neví, co znamená. Ví to jen ten, kdo zná dohodu.': 'A crystal does not know what it means. Only those who know the agreement do.',
  'Text, barva, obraz i zvuk jsou v počítači řady bitů a význam jim dává dohoda, kódování. Znak je číslo v tabulce, barva tři bajty, obraz mřížka bodů, zvuk řada měření. Velikost záznamu je počet hodnot krát počet bitů na hodnotu. Text a program se ukládají bezztrátově, obraz a zvuk snesou i ztrátovou kompresi.':
    'In a computer, text, colour, pictures and sound are rows of bits, and an agreement gives them meaning: encoding. A character is a number in a table, a colour is three bytes, a picture is a grid of dots, sound is a row of measurements. The size of a record is the number of values times the number of bits per value. Text and programs are stored without loss, pictures and sound can bear lossy compression.',
  'Dohodu nese třeba přípona souboru: .txt, .png nebo .mp3 říká, jak bajty číst. Stejně je zapsaný i program, řada čísel, ve které procesor vidí rozkazy.':
    'The file extension, for example, carries the agreement: .txt, .png or .mp3 says how to read the bytes. A program is written in the same way, as a row of numbers in which the processor sees instructions.',
  'Paritní bit': 'Parity bit',
  'Osmý krystal nic neříká. Jen dohlíží, aby jich svítil sudý počet.': 'The eighth crystal says nothing. It only makes sure that an even number of them is lit.',
  'Paritní bit doplní data tak, aby měla sudý počet jedniček (sudá parita). Když se cestou jeden bit převrátí, počet je lichý a chyba se pozná. Který bit to byl, se nepozná, a dvě chyby se navzájem skryjí. Podobně hlídají data i kontrolní součty.':
    'A parity bit is added to data so that the number of ones is even (even parity). When a bit flips on the way, the count is odd and the error is detected. You cannot tell which bit it was, and two errors hide each other. Checksums detect errors in data in a similar way.',
  'C = 100 0011₂ má tři jedničky, s paritním bitem 1100 0011₂': 'C = 100 0011₂ has three ones, with a parity bit it is 1100 0011₂',
  'ASCII má sedm bitů, a tak osmý často sloužil jako paritní. Dnes ho najdeš na sériové lince a v diskových polích.':
    'ASCII has seven bits, so the eighth often served as a parity bit. Today you find it on serial lines and in disk arrays.',
  'Dvourozměrná parita': 'Two-dimensional parity',
  'Jeden hlídač ukáže řádek, druhý sloupec. Kde se jejich pohledy kříží, tam je prasklina.':
    'One guard shows the row, another the column. Where their eyes meet, there is the crack.',
  'Data se zapíšou do mřížky a paritní bit dostane každý řádek i každý sloupec. Jedna chyba změní paritu jednoho řádku a jednoho sloupce, a tím je určené místo. Opravit ji znamená bit převrátit. Když nesedí jen řádek nebo jen sloupec, převrátil se samotný paritní bit.':
    'Data are written in a grid, and every row and every column gets a parity bit. One error changes the parity of one row and one column, and that gives its position. To correct it, you flip the bit. When only a row or only a column does not fit, the parity bit itself has flipped.',
  'deska n · n bitů potřebuje 2n paritních bitů': 'a board of n × n bits needs 2n parity bits',
  'Na stejné myšlence stojí disková pole: z disků, které zůstaly, a z parity se dopočítá obsah toho, který selhal.':
    'Disk arrays are built on the same idea: from the disks that are left, and from the parity, you can work out what was on the one that failed.',
  'Hammingův kód (7,4)': 'The Hamming code (7,4)',
  'Každý krystal zná své kruhy. Podle toho, které se ozvou, ho poznáš.': 'Every crystal knows its circles. You recognise it by which of them call out.',
  'Na čtyři datové bity stačí tři paritní, dohromady sedm míst. Paritní bity stojí na místech 1, 2 a 4 a každý hlídá místa, v jejichž čísle se jeho váha objeví. Součet vah, které nesedí, je místo chyby. S r paritními bity jde ohlídat 2ʳ − 1 míst. Kód opraví jednu chybu, dvě chyby opraví špatně.':
    'For four data bits, three parity bits are enough, seven positions in all. The parity bits stand at positions 1, 2 and 4, and each checks the positions whose number contains its weight. The sum of the weights that do not fit is the position of the error. With r parity bits you can check 2ʳ − 1 positions. The code corrects one error; if there are two, it corrects the wrong bit.',
  'nesedí 1 a 4, chyba je na místě 1 + 4 = 5': '1 and 4 do not fit, the error is at position 1 + 4 = 5',
  'Rozšířený Hammingův kód opravuje chyby v pamětech serverů (ECC). QR kódy opravují víc chyb najednou, a proto jdou přečíst i ušpiněné.':
    'An extended Hamming code corrects errors in server memory (ECC, error-correcting code). QR codes correct several errors at once, and that is why you can read them even when they are dirty.',
  'Unicode a UTF-8': 'Unicode and UTF-8',
  'Kniha, která neví, ať řekne, která ví.': 'Let the book that does not know name the one that does.',
  'Unicode dává číslo každému znaku všech písem. UTF-8 ho zapíše jedním až čtyřmi bajty. Prvních 128 znaků je stejných jako v ASCII a má jeden bajt. U delších znaků první bajt řekne, kolik jich bude, a každý další začíná bity 10. Když text někdo čte jinou znakovou sadou, vyjdou místo písmen s háčkem dva cizí znaky.':
    'Unicode gives a number to every character of every script. UTF-8 writes it in one to four bytes. The first 128 characters are the same as in ASCII and have one byte. For longer characters, the first byte says how many there will be, and each of the others begins with the bits 10. When someone reads the text with a different character set, two strange characters appear in place of an accented letter.',
  'r = 72₁₆; ř = C5 99₁₆; č = C4 8D₁₆': 'e = 65₁₆; ê = C3 AA₁₆; ō = C5 8D₁₆',
  'UTF-8 používá skoro celý web. Když vidíš v textu Å¾ místo ž, data jsou v pořádku a špatně je jen zvolené kódování.':
    'Almost the whole web uses UTF-8. When you see Ã± in a text instead of ñ, the data are fine, and only the chosen encoding is wrong.',
  'Kód s proměnnou délkou (Huffmanův kód)': 'Variable-length code (Huffman code)',
  'Co říkáš často, říkej krátce.': 'What you say often, say briefly.',
  'Častý znak dostane krátký kód a vzácný dlouhý, takže je zpráva v průměru kratší. Kódy jsou cesty stromem a znaky sedí jen na jeho listech. Žádný kód proto není začátkem jiného (prefixový kód) a zprávu jde číst bez mezer. Huffmanův postup takový strom postaví: pokaždé spojí dva nejméně časté uzly do jednoho.':
    'A frequent character gets a short code and a rare one a long code, so on average the message is shorter. The codes are paths in a tree, and characters sit only on its leaves. That is why no code is the beginning of another one (a prefix code), and the message can be read without spaces. Huffman\'s method builds such a tree: again and again, it joins the two least frequent nodes into one.',
  'A = 0, K = 10, R = 110, T = 111; KARTA = 10 0 110 111 0': 'T = 0, A = 10, S = 110, R = 111; START = 110 0 10 111 0',
  'Huffmanův kód je uvnitř ZIP, PNG, JPEG i MP3. Stejný nápad měla už Morseova abeceda: E je jediná tečka.':
    'Huffman coding is inside ZIP, PNG, JPEG and MP3. Morse code already had the same idea: E is a single dot.',
  'Kolik se vejde': 'How Much Fits',
  'Jednotky dat a odhad velikosti': 'Units of data and estimating size',
  'Kdo zná jeden kus, umí spočítat celou polici.': 'If you know one item, you can reckon the whole shelf.',
  'Bajt se značí B. 1 kB je tisíc bajtů, 1 MB milion a 1 GB miliarda. Odhad začíná velikostí jednoho kusu: strana textu má asi 2 kB, minuta zkrácené hudby 1 MB, fotka 4 MB, hodina filmu 3 GB. Potom stačí dělit a na řádu záleží víc než na číslicích. Pozor na bit a bajt: rychlost připojení se udává v megabitech za sekundu a bajt má osm bitů.':
    'The symbol for a byte is B. 1 kB is a thousand bytes, 1 MB a million and 1 GB a billion. An estimate begins with the size of one item: a page of text takes about 2 kB, a minute of compressed music 1 MB, a photo 4 MB, an hour of film 3 GB. Then you only divide, and the order of magnitude matters more than the digits. Mind bits and bytes: connection speed is given in megabits per second, and a byte has eight bits.',
  '512 GB = 512 000 MB; 512 000 : 4 = 128 000 fotek': '512 GB = 512,000 MB; 512,000 ÷ 4 = 128,000 photos',
  'Paměť se počítá i po mocninách dvou: 1 KiB = 1024 bajtů. Windows tak měří disky, ale píše GB, a proto ukáže u disku 512 GB jen asi 477.':
    'Memory is also counted in powers of two: 1 KiB = 1024 bytes. Windows measures disks this way but writes GB, and so it shows a 512 GB disk as only about 477.',
  'Adresa a ukazatel': 'Address and pointer',
  'Číslo může být i cesta.': 'A number can also be a way.',
  'Paměť je řada očíslovaných bajtů a číslo bajtu je jeho adresa. Ukazatel je číslo, které znamená adresu jiného místa. Data proto nemusí ležet za sebou: ve spojovém seznamu nese každý prvek hodnotu a adresu dalšího. Vložit prvek znamená přepsat jeden ukazatel. Ukazatel, který vede zpátky, udělá z cesty smyčku.':
    'Memory is a row of numbered bytes, and the number of a byte is its address. A pointer is a number that means the address of another place. So data do not have to lie one after another: in a linked list, each item carries a value and the address of the next one. To insert an item, you rewrite one pointer. A pointer that leads back turns the path into a loop.',
  '[3A] = K, 5C; [5C] = O, 91; [91] = S, konec': '[3A] = K, 5C; [5C] = O, 91; [91] = S, end',
  'Na adresách stojí každý program: procesor má registr s adresou rozkazu, který má číst jako další. Odkaz na webu je také adresa.':
    'Every program is built on addresses: a processor has a register with the address of the instruction it should read next. A link on the web is an address too.',
  'Hlubší zákony Archivu': 'Deeper Laws of the Archive',
  'Shrnutí Hlubších síní V': 'Deeper Halls V summary',
  'Záznam přežije toho, kdo ho psal, když ho má kdo hlídat, zkrátit a najít.': 'A record outlives its writer when there is someone to guard it, shorten it and find it.',
  'Paritní bit chybu odhalí, dvourozměrná parita a Hammingův kód ji i opraví. Unicode dává číslo každému znaku a UTF-8 ho zapíše jedním až čtyřmi bajty. Prefixový kód dá častým znakům krátký zápis. Adresa je číslo místa v paměti a ukazatel číslo, které na něj vede. Data se nejdřív zkrátí a teprve potom chrání.':
    'A parity bit detects an error; two-dimensional parity and the Hamming code can also correct it. Unicode gives a number to every character, and UTF-8 writes it in one to four bytes. A prefix code gives frequent characters a short notation. An address is the number of a place in memory, and a pointer is a number that leads to it. Data are first compressed, and only then protected.',
  'komprese, pak kontrola chyb, nakonec adresa': 'compression, then error checking, and finally the address',
  'Přesně tak leží data na disku i cestují sítí. Stejně je zapsaná i píseň Srdce Observatoře: řada čísel, která nejsou písmena ani barvy, ale rozkazy.':
    'This is exactly how data lie on a disk and travel through a network. The song of the Heart of the Observatory is written in the same way: a row of numbers that are neither letters nor colours, but commands.',

  // Finále: Srdce Observatoře
  'Instrukce': 'Instruction',
  'Jedna oktáva, jeden úder.': 'One octave, one beat.',
  'Procesor čte z paměti čísla a některá z nich bere jako instrukce. Instrukce má dvě části: operační kód (opcode) říká, co se má udělat, a operand s čím. Který kód znamená sčítání a který posun, určuje instrukční sada, tedy dohoda, podle které je procesor postavený. Tentýž bajt může být jinde číslo, znak nebo barva.':
    'A processor reads numbers from memory and takes some of them as instructions. An instruction has two parts: the operation code (opcode) says what to do, and the operand says with what. Which code means addition and which one a shift is set by the instruction set, the agreement the processor is built on. Elsewhere the same byte can be a number, a character or a colour.',
  '25₁₆ = 0010 0101₂: kód 2 (přičti), operand 5': '25₁₆ = 0010 0101₂: code 2 (add), operand 5',
  'Skutečné procesory znají stovky instrukcí. Telefon a stolní počítač mívají různé instrukční sady, a proto program přeložený pro jeden na druhém rovnou nepoběží.':
    'Real processors know hundreds of instructions. A phone and a desktop computer often have different instruction sets, and so a program compiled for one will not run directly on the other.',
  'Kdo změní pořadí řádků, napíše jinou píseň.': 'Change the order of the lines and you write a different song.',
  'Program je posloupnost instrukcí uložených v paměti za sebou. Procesor jednu provede, výsledek si nechá v registru a pokračuje další, takže záleží na pořadí. Hledání chyb se říká ladění: program se prochází krok po kroku, dokud se nenajde místo, kde se poprvé rozejde s tím, co má dělat.':
    'A program is a sequence of instructions stored one after another in memory. The processor carries out one, keeps the result in a register and goes on to the next, so the order matters. Looking for errors is called debugging: you go through the program step by step until you find the place where it first differs from what it should do.',
  'vlož 3, zdvoj, přičti 1 → 7; vlož 3, přičti 1, zdvoj → 8': 'load 3, double, add 1 → 7; load 3, add 1, double → 8',
  'Programy se píšou v jazycích, které přečte člověk, třeba v Pythonu. Nakonec z nich vždycky vznikne řada instrukcí, tedy čísel. Nahradit delší řadu kratší se stejným výsledkem umí dnes překladač, říká se tomu optimalizace.':
    'Programs are written in languages that people can read, such as Python. In the end they always become a row of instructions, that is, numbers. Today a compiler can replace a longer row with a shorter one that gives the same result. This is called optimisation.',
  'Procesor': 'Processor',
  'Přečte, udeří, jde dál. Přestane, jen když přečte Ticho.': 'It reads, it beats, it goes on. It stops only when it reads Silence.',
  'Procesor opakuje pořád totéž: přečte instrukci z paměti, provede ji a přejde k další. V registrech drží hodnoty, aritmeticko-logická jednotka počítá, řadič podle operačního kódu vybírá, která část bude pracovat, a hodiny udávají tempo. Vždycky něco přečte: i nuly v prázdné paměti bere jako instrukci. Proto musí být v programu napsané, kde má skončit. Instrukce skoku určí, že se má pokračovat jinde. Když skočí zpátky, vznikne smyčka, a ta nemusí nikdy skončit.':
    'A processor does the same thing over and over: it reads an instruction from memory, carries it out and moves on to the next. Registers hold values, the arithmetic logic unit calculates, the control unit uses the operation code to choose which part will work, and the clock sets the pace. It always reads something: even zeros in empty memory are an instruction to it. That is why a program must say where it ends. A jump instruction says to go on somewhere else. When it jumps back, it makes a loop, and a loop may never end.',
  '5F 61: převrať všechny bity, skoč na řádek 1': '5F 61: flip all the bits, jump to line 1',
  'Procesor v telefonu provede za sekundu miliardy instrukcí. Je v něm to, co v Observatoři: bity, hradla, sčítačky, výběr z několika cest a paměť. A jedna smyčka v něm běží pořád: čeká, co uděláš.':
    'The processor in a phone carries out billions of instructions per second. It has the same things inside as the Observatory: bits, gates, adders, a choice between several paths, and memory. And one loop in it runs all the time: it waits to see what you will do.',
};
