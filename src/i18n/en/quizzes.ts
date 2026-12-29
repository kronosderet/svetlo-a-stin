/** Anglický slovník: Kvízy. Klíč je česká věta z kódu, pravidla a slovníček v docs/PREKLAD.md. */
export const QUIZZES: Record<string, string> = {
  // content/quizzes.ts
  'Řada {0} krystalů má {1} kombinací. Kolik kombinací má řada {2} krystalů?':
    'A row of {0} crystals has {1} combinations. How many combinations does a row of {2} crystals have?',
  '{0} má řada {1} krystalů. Nový krystal přidá ke každé kombinaci dvě možnosti.':
    'A row of {1} crystals has {0}. The new crystal gives every combination two options.',
  'Kombinací nepřibývá pořád stejně. Každý krystal jejich počet zdvojí.':
    'The number of combinations does not grow by the same amount each time. Every crystal doubles it.',
  'Čtyřikrát víc by bylo se dvěma krystaly navíc. Jeden krystal počet jen zdvojí.':
    'Four times as many would need two extra crystals. One crystal only doubles the number.',
  'Počet kombinací není počet krystalů na druhou. Každý krystal ho zdvojí.':
    'The number of combinations is not the number of crystals squared. Every crystal doubles it.',
  'Přidej v duchu další krystal. Každá z {0} kombinací ho teď může mít zhasnutý, nebo rozsvícený.':
    'Imagine one more crystal. In each of the {0} combinations it can now be dark or lit.',
  'Každý nový krystal zdvojí počet kombinací: {0} · 2 = {1}.': 'Every new crystal doubles the number of combinations: {0} × 2 = {1}.',
  'Kolik kombinací má řada {0} krystalů?': 'How many combinations does a row of {0} crystals have?',
  'To je o jeden krystal míň. Jeden krystal má 2 kombinace a každý z dalších {0} krystalů jejich počet zdvojí.':
    'That is one crystal too few. One crystal has 2 combinations and each of the other {0} crystals doubles the number.',
  'To je o jeden krystal víc. První krystal dá rovnou 2 kombinace, zdvojují až ty další.':
    'That is one crystal too many. The first crystal gives just 2 combinations; only the ones after it double the number.',
  'Kombinace se nesčítají po dvou, s každým krystalem se násobí dvěma.':
    'Combinations are not added in twos. Each crystal multiplies their number by two.',
  'Začni u jednoho krystalu (2 kombinace) a s každým dalším zdvojnásob.':
    'Start with one crystal (2 combinations) and double for every crystal after it.',
  '2 · 2 · … · 2 ({0}krát) = 2{1} = {2}. Obecně: n krystalů má 2ⁿ kombinací.':
    '2 × 2 × … × 2 ({0} times) = 2{1} = {2}. In general, n crystals have 2ⁿ combinations.',
  'Pravý krystal zhasl, ale předání se nezastaví: rozsvítí se první zhasnutý krystal vlevo.':
    'The rightmost crystal went dark, but passing on does not stop there: the first dark crystal to the left lights up.',
  'To je o dva kroky dál. Jeden poutník přidá jen jednu čárku.': 'That is two steps further. One pilgrim adds only one mark.',
  'Předání jde zprava. Nejlevější krystal se tu nemění.': 'Passing on starts from the right. The leftmost crystal does not change here.',
  'To je o tři kroky dál. Jeden poutník přidá jen jednu čárku.': 'That is three steps further. One pilgrim adds only one mark.',
  'Předání nerozsvítí všechny krystaly. Jedničky vpravo zhasnou a rozsvítí se jediný krystal.':
    'Passing on does not light all the crystals. The 1s on the right go dark and a single crystal lights up.',
  'Všechno zhasne jen po 1111. Tady se předání zastaví u prvního zhasnutého krystalu.':
    'Everything goes dark only after 1111. Here passing on stops at the first dark crystal.',
  'Jaká kombinace následuje po {0}?': 'Which combination comes after {0}?',
  'Zprava: svítící krystaly zhasni, první zhasnutý rozsviť.': 'From the right: put out the lit crystals, then light the first dark one.',
  '{0} + 1 = {1}. Jedničky vpravo zhasly a přenos rozsvítil první zhasnutý krystal: {2} + 1 = {3}.':
    '{0} + 1 = {1}. The 1s on the right went dark and the carry lit the first dark crystal: {2} + 1 = {3}.',
  'zhasne': 'go dark',
  'Kolik krystalů se změní, když k {0} přičteš jedničku?': 'How many crystals change when you add 1 to {0}?',
  'Přičtení jedničky nemusí změnit jen jeden krystal. Předání běží přes všechny jedničky vpravo.':
    'Adding 1 can change more than one crystal. Passing on runs through all the 1s on the right.',
  '{0} {1}, ale rozsvítí se ještě nula za nimi.': '{1} {0}, but the 0 to their left lights up too.',
  'Zhasne': 'go dark',
  'Předání zhasne všechny jedničky vpravo, ne o jednu méně. Změní se {0}.': 'Passing on puts out all the 1s on the right, not one fewer. {0} change.',
  'Předání se zastaví na první nule. Krystaly dál vlevo se nezmění, změní se {0}.':
    'Passing on stops at the first 0. The crystals further left stay the same, so {0} change.',
  'Předání běží zprava přes všechny jedničky, dokud nenarazí na nulu.': 'Passing on runs from the right through all the 1s until it meets a 0.',
  '{0} vpravo {1} a nula za nimi se rozsvítí: {2} + 1 = {3}. Změní se {4}.':
    '{0} on the right {1} and the 0 to their left lights up: {2} + 1 = {3}. {4} change.',
  'Jaké je největší číslo, které zapíšeš {0} krystaly?': 'What is the largest number you can write with {0} crystals?',
  '{0} je počet kombinací. Jedna z nich je ale tma, nula, a tak největší číslo je o jedna menší.':
    '{0} is the number of combinations. But one of them is all dark, zero, so the largest number is one less.',
  '{0} je váha nejtěžšího krystalu. K ní přidej i všechny lehčí.': '{0} is the weight of the heaviest crystal. Add all the lighter ones to it.',
  'Krystaly se nenásobí. Sečti váhy všech, když svítí.': 'You do not multiply crystals. Add up the weights of all of them when they are lit.',
  'Rozsviť v duchu všech {0}: {1}.': 'Imagine all {0} of them lit: {1}.',
  '{0}{1} = 2{2} − 1 = {3}. Na číslo {4} už je potřeba další krystal.': '{0}{1} = 2{2} − 1 = {3}. The number {4} already needs one more crystal.',
  'Kolik krystalů je potřeba na zápis čísla {0}?': 'How many crystals do you need to write the number {0}?',
  '{0} unese nejvýš {1}, na {2} to nestačí.': '{0} hold {1} at most, and that is not enough for {2}.',
  'I {0} unese až {1}, {2} se vejde. Hledá se nejmenší počet.':
    '{0} already hold up to {1}, so {2} fits. The question asks for the smallest number of crystals.',
  '{0} unese až {1}, to je zbytečně moc. Na {2} stačí {3}.': '{0} hold up to {1}, and that is more than you need. {3} are enough for {2}.',
  'Hledej nejmenší počet krystalů, který unese aspoň {0}. Pomůže řada 128, 256, 512, 1024, 2048, 4096.':
    'Find the smallest number of crystals that can hold at least {0}. This row will help: 128, 256, 512, 1024, 2048, 4096.',
  '{0} unese nejvýš 2{1} − 1 = {2}, {3} už {4}. Na {5} je tedy potřeba {6}.':
    '{0} hold 2{1} − 1 = {2} at most, but {3} hold up to {4}. So {5} needs {6}.',
  'Kolik doteků nejméně stačí na všech {0} kombinací řady {1} krystalů?':
    'What is the smallest number of touches that takes you through all {0} combinations of a row of {1} crystals?',
  'První kombinaci, tmu, už máš bez doteku. Doteků je o jeden míň než kombinací.':
    'You already have the first combination, all dark, without a touch. You need one touch fewer than there are combinations.',
  'Jedním dotekem přibude jen jedna nová kombinace. Na všechny je potřeba víc doteků.':
    'One touch adds only one new combination. You need more touches to get them all.',
  'Doteků není dvakrát víc než kombinací. Každý dotek přidá jednu novou kombinaci.':
    'You do not need twice as many touches as combinations. Each touch adds one new combination.',
  'První kombinaci (tmu) už máš. Každý dotek přidá nejvýš jednu novou.':
    'You already have the first combination (all dark). Each touch adds one new combination at most.',
  'Tma je první kombinace a každý dotek přidá jednu novou: {0} − 1 = {1} doteků.':
    'All dark is the first combination and each touch adds one new one: {0} − 1 = {1} touches.',
  'dvou': 'two',
  'třech': 'three',
  'čtyřech': 'four',
  'Které dvě kombinace můžou při tichém kroku stát hned za sebou?': 'In the silent step, which two combinations can come one right after the other?',
  'Tyhle dvě se liší ve {0} krystalech. Tichý krok mění jediný krystal.':
    'These two differ in {0} crystals. The silent step changes just one crystal.',
  'Sousedé se smí lišit jen v jednom krystalu.': 'Neighbours may differ in only one crystal.',
  '{0} a {1} se liší jen v jednom krystalu. Ostatní dvojice se liší ve dvou krystalech nebo víc.':
    '{0} and {1} differ in just one crystal. The other pairs differ in two crystals or more.',
  'Tak se připisuje číslice v desítkové soustavě. V nápisu má každé místo dvojnásobnou váhu, ne desetinásobnou.':
    'That is how you add a digit at the end of a decimal number. In an inscription, each place weighs twice as much as the one to its right, not ten times as much.',
  'Plynoucí nápis: na kotoučích zapadlo {0} a přijde nový krystal, {1}. Jaké číslo nastavíš teď?':
    'Flowing inscription: the dials clicked into place at {0} and a new crystal arrives: {1}. Which number do you set now?',
  'Nový krystal přibude vpravo a starší se posunou o místo doleva, tím se jejich váha zdvojí. Zdvoj {0}, pak přičti 1.':
    'The new crystal joins on the right and the older ones move one place to the left, so their weight doubles. Double {0}, then add 1.',
  'Zdvojit bylo správně, nový krystal ale svítí. Přičti i jeho jedničku.': 'Doubling was right, but the new crystal is lit. Add its 1 as well.',
  'Stín nic nepřidá, starší krystaly se ale posunuly o místo doleva a jejich váha se zdvojila.':
    'Shadow adds nothing, but the older crystals moved one place to the left and their weight doubled.',
  'Nový krystal je stín a neváží nic. Zdvoj {0} a nic nepřičítej.': 'The new crystal is shadow and weighs nothing. Double {0} and add nothing.',
  'Nový krystal přibude vpravo a starší se posunou o místo doleva. Co to udělá s jejich váhou?':
    'The new crystal joins on the right and the older ones move one place to the left. What does that do to their weight?',
  '{0} · 2 + 1 = {1}. Starší krystaly se posunuly o místo doleva, jejich váha se zdvojila a nový krystal vpravo váží 1.':
    '{0} × 2 + 1 = {1}. The older crystals moved one place to the left, so their weight doubled, and the new crystal on the right weighs 1.',
  '{0} · 2 + 0 = {1}. Starší krystaly se posunuly o místo doleva a jejich váha se zdvojila. Stín nic nepřidá.':
    '{0} × 2 + 0 = {1}. The older crystals moved one place to the left, so their weight doubled. Shadow adds nothing.',
  'Nápis {0} plyne zleva po jednom krystalu. Která čísla budou postupně na kotoučích?':
    'The inscription {0} flows from the left, one crystal at a time. Which numbers will the dials show, step by step?',
  'Tady váží první krystal 1, druhý 2, třetí 4. Nejnovější krystal ale vždy stojí vpravo a starší se posunou doleva, takže se jejich váha zdvojí.':
    'Here the first crystal weighs 1, the second 2, the third 4. But the newest crystal always stands on the right and the older ones move left, so their weight doubles.',
  'Tady váží první krystal hned {0}, jako by bylo dopředu jasné, kolik krystalů přijde. Po každém krystalu se nápis čte, jako by končil.':
    'Here the first crystal weighs {0} straight away, as if you knew in advance how many crystals will come. After each crystal, read the inscription as if it ended there.',
  'To je počet světel. Každý nový krystal ale zdvojí váhu starších.':
    'That is the number of lights. But each new crystal doubles the weight of the older ones.',
  'Začni nulou. Po každém krystalu zdvoj, co je na kotoučích, a přičti nový krystal: světlo 1, stín 0.':
    'Start with zero. After each crystal, double what is on the dials and add the new crystal: light 1, shadow 0.',
  '{0}. Zdvoj a přičti: tak se čte zleva i bez znalosti vah (Hornerovo schéma).':
    '{0}. Double and add: this is how you read from the left without knowing the weights (Horner\'s method).',
  'O jedno písmeno vedle. A je 10, B 11 a tak dál.': 'One letter off. A is 10, B is 11 and so on.',
  'Jaký glyf patří čtveřici {0}?': 'Which glyph belongs to the quartet {0}?',
  '{0} je desítkový zápis, dva znaky. Glyf je jediný znak, pro 10 až 15 písmeno.':
    '{0} is the decimal number, two characters. A glyph is a single character, and for 10 to 15 it is a letter.',
  'Čtveřice je přečtená zrcadlově. Nejtěžší krystal, osmička, stojí vlevo.':
    'The quartet is read as a mirror image. The heaviest crystal, the 8, stands on the left.',
  '{0} je {1}. Čtveřice {2} váží {3} = {4}.': '{0} is {1}. The quartet {2} weighs {3} = {4}.',
  'Sečti váhy: {0}.': 'Add up the weights: {0}.',
  '{0}{1} = {2} = {3} = {4}{5}. Pro 10 až 15 má šestnáctková soustava písmena A až F.':
    '{0}{1} = {2} = {3} = {4}{5}. For 10 to 15, the hexadecimal system uses the letters A to F.',
  'Čteš proti směru hodinových ručiček. Po horní straně (8) přijde pravá (4), dolní (2) a levá (1).':
    'You are reading anticlockwise. After the top side (8) come the right (4), the bottom (2) and the left (1).',
  'Čtveřice je přečtená zrcadlově. Horní strana patří levému krystalu s váhou 8, levá strana pravému.':
    'The quartet is read as a mirror image. The top side belongs to the leftmost crystal with weight 8, the left side to the rightmost crystal.',
  'Začínáš u levé strany. Glyf se čte od horní strany, ta váží 8.':
    'You are starting from the left side. Read a glyph from the top side, which weighs 8.',
  'Začínáš u pravé strany. Glyf se čte od horní strany, ta váží 8.':
    'You are starting from the right side. Read a glyph from the top side, which weighs 8.',
  'Začínáš u dolní strany. Glyf se čte od horní strany, ta váží 8.':
    'You are starting from the bottom side. Read a glyph from the top side, which weighs 8.',
  'Na glyfu svítí {0} strana. Kterou čtveřici krystalů ten glyf zapisuje?':
    'The {0} sides of a glyph are lit. Which quartet of crystals does the glyph stand for?',
  'Glyf se čte po směru hodinových ručiček od horní strany: horní váží 8, pravá 4, dolní 2, levá 1. Krystaly zleva také 8, 4, 2, 1.':
    'Read a glyph clockwise from the top side: top weighs 8, right 4, bottom 2, left 1. The crystals from the left also weigh 8, 4, 2, 1.',
  'Svítí {0} strana: {1} = {2} = {3}{4}.': 'Lit sides: {0}. That makes {1} = {2} = {3}{4}.',
  'Jak se oktáva {0} zapíše dvěma glyfy?': 'How do you write the octave {0} with two glyphs?',
  'Glyfy jsou prohozené. Levá čtveřice dá levý glyf.': 'The glyphs are swapped. The left quartet gives the left glyph.',
  'Tohle je desítkový zápis. Glyfy jsou dva, jeden na každou čtveřici.': 'This is the decimal number. You need two glyphs, one for each quartet.',
  'Pravá čtveřice {0} je {1}, ne {2}. Zkontroluj nejlehčí krystal.': 'The quartet on the right, {0}, is {1}, not {2}. Check the lightest crystal.',
  'Levá čtveřice je {0}, pravá {1}. Každá je jeden glyf.': 'The quartet on the left is {0}, the one on the right is {1}. Each of them is one glyph.',
  '{0}{1} = {2} a {3}{4} = {5}, tedy {6}{7}. Desítkově {8} · 16 + {9} = {10}.':
    '{0}{1} = {2} and {3}{4} = {5}, so {6}{7}. In decimal, {8} × 16 + {9} = {10}.',
  'čtyřmístných': 'four-digit',
  'pětimístných': 'five-digit',
  'šestimístných': 'six-digit',
  'osmimístných': 'eight-digit',
  'Kolik je {0}{1} + {2}{3}?': 'What is {0}{1} + {2}{3}?',
  'Ve sloupci s váhou {0} svítí obě světla. Nezůstane z nich jedno: dvojice přeteče o sloupec vlevo.':
    'In the column with weight {0} both lights are lit. It is not enough to keep one of them: the pair overflows one column to the left.',
  'Dvojice nezmizela. Pod ní zůstal stín, ale světlo s váhou {0} se rozsvítí o sloupec vlevo.':
    'The pair did not vanish. Shadow stayed below it, but a light with weight {0} lights up one column to the left.',
  'Pod dvojicí nezůstane světlo. Obě světla odtečou do jednoho krystalu vlevo.':
    'No light stays below a pair. Both lights flow away into one crystal on the left.',
  'Sčítej po sloupcích. Kde se slijí dvě světla, dole zůstane stín a o sloupec vlevo se rozsvítí krystal.':
    'Add column by column. Where two lights merge, shadow stays below and a crystal lights up one column to the left.',
  '{0}{1} + {2}{3} = {4}{5}, tedy {6} + {7} = {8}. Dvě světla s váhou {9} váží {10}, a to je krystal o sloupec vlevo.':
    '{0}{1} + {2}{3} = {4}{5}, that is {6} + {7} = {8}. Two lights with weight {9} weigh {10}, and that is the crystal one column to the left.',
  'Ve sloupci s váhou {0} se slila dvě světla a sloupec vlevo je prázdný. Který krystal výsledku se rozsvítí?':
    'In the column with weight {0}, two lights merged, and the column to the left is empty. Which crystal of the result lights up?',
  'krystal s váhou 2': 'crystal with weight 2',
  'Dvě světla nejsou dvojka. Každé z nich váží {0}, dohromady {1}.': 'Two lights do not simply mean weight 2. Each of them weighs {0}, together {1}.',
  'Dvě světla se do jednoho krystalu nevejdou. Pod dvojicí zůstane stín.': 'Two lights do not fit into one crystal. Shadow stays below a pair.',
  'Krystal s váhou {0} neexistuje. Váhy jdou 1, 2, 4, 8, 16, 32 a každá je dvojnásobkem předchozí.':
    'There is no crystal with weight {0}. The weights go 1, 2, 4, 8, 16, 32 and each is double the one before.',
  'Kolik váží dvě světla s váhou {0}? Který krystal váží právě tolik?':
    'How much do two lights with weight {0} weigh? Which crystal weighs exactly that much?',
  '{0} + {1} = {2} a tolik váží krystal o sloupec vlevo. Každý krystal váží dvakrát víc než soused vpravo, proto dvojice v kterémkoli sloupci přeteče právě o jeden sloupec: {3}{4} + {5}{6} = {7}{8}.':
    '{0} + {1} = {2}, and that is the weight of the crystal one column to the left. Every crystal weighs twice as much as its neighbour on the right, so a pair in any column overflows by exactly one column: {3}{4} + {5}{6} = {7}{8}.',
  'Kolik krystalů nejvýš potřebuje součet dvou {0} dvojkových čísel?': 'At most, how many crystals does the sum of two {0} binary numbers need?',
  'Největší součet {0} + {1} = {2} se do {3} krystalů nevejde.': 'The largest sum, {0} + {1} = {2}, does not fit into {3} crystals.',
  'Přenos z nejvyššího sloupce přidá jen jedno místo: {0} se vejde do {1} krystalů.':
    'The carry from the highest column adds only one place: {0} fits into {1} crystals.',
  'Krystaly se nesčítají. Součet přidá nejvýš jedno místo vlevo, kam přeteče přenos.':
    'You do not add up the numbers of crystals. A sum needs at most one extra place on the left, where the carry goes.',
  'Největší součet je {0} + {1}. Kolik krystalů unese {2}?': 'The largest sum is {0} + {1}. How many crystals can hold {2}?',
  'Součet dvou n-bitových čísel má nejvýš n + 1 bitů: {0} + {1} = {2} = {3}{4} se vejde do {5} krystalů.':
    'The sum of two n-bit numbers has at most n + 1 bits: {0} + {1} = {2} = {3}{4} fits into {5} crystals.',
  'Světla {0} ({1}) posuneš o jedno místo vpravo. Kolik budou vážit?': 'You shift the lights {0} ({1}) right by one place. How much will they weigh?',
  'Posun vpravo jen rozpůlí: {0} : 2 = {1}. Nic nepřibude.': 'A shift right only halves: {0} ÷ 2 = {1}. Nothing is added.',
  'Nejpravější krystal byl ve stínu, takže se nic neztratilo: {0} : 2 = {1}.':
    'The rightmost crystal was in shadow, so nothing was lost: {0} ÷ 2 = {1}.',
  'To by byly dva posuny vpravo. Jeden posun rozpůlí.': 'That would be two shifts right. One shift halves.',
  'Posun vpravo nezdvojí, rozpůlí. Zdvojí posun vlevo.': 'A shift right does not double, it halves. A shift left doubles.',
  'Posun vpravo rozpůlí.': 'A shift right halves.',
  '{0} → {1} = {2}. Nejpravější krystal byl ve stínu, takže se nic neztratilo.':
    '{0} → {1} = {2}. The rightmost crystal was in shadow, so nothing was lost.',
  'dvě místa': 'two places',
  'tři místa': 'three places',
  'Co udělá posun o {0} vlevo?': 'What does a shift left by {0} do?',
  'vynásobí {0}': 'multiplies by {0}',
  'přičte {0}': 'adds {0}',
  'Posun nepřičítá. Každé místo vlevo číslo zdvojí.': 'A shift does not add. Every place to the left doubles the number.',
  'Každé místo zdvojí zvlášť: {0} = {1}, ne {2}.': 'Every place doubles once more: {0} = {1}, not {2}.',
  'Posun nepřičítá, násobí. Zkus to s jedničkou a s trojkou.': 'A shift does not add, it multiplies. Try it with 1 and with 3.',
  'Jeden posun zdvojí. A další?': 'One shift doubles. And the next one?',
  'Každý posun vlevo násobí dvěma: {0} = {1}. Obecně posun o k míst násobí 2ᵏ.':
    'Every shift left multiplies by two: {0} = {1}. In general, a shift by k places multiplies by 2ᵏ.',
  'Nádoba má čtyři krystaly. Co v ní zůstane po {0}{1} + {2}{3} ({4} + {5})?':
    'A vessel has four crystals. What stays in it after {0}{1} + {2}{3} ({4} + {5})?',
  'Tohle je pět krystalů. Nádoba unese jen čtyři, páté světlo vyteče.':
    'This is five crystals. The vessel holds only four, and the fifth light flows out.',
  'Nádoba nezůstane plná. Co se nevejde, vyteče, a zbude jen to, co je ve čtyřech krystalech.':
    'The vessel does not stay full. What does not fit flows out, and only what is in the four crystals stays.',
  'To je jen první sčítanec. Sečti oba.': 'That is only the first number. Add both.',
  'To je jen druhý sčítanec. Sečti oba.': 'That is only the second number. Add both.',
  'To je {0}. V nádobě zůstane {1} − 16 = {2}, tedy {3}{4}.': 'That is {0}. What stays in the vessel is {1} − 16 = {2}, that is {3}{4}.',
  'Sečti a podívej se, jestli se výsledek vejde do čtyř krystalů.': 'Add the numbers and see if the result fits into four crystals.',
  '{0} + {1} = {2} = {3}{4}. Páté světlo (16) se do nádoby nevejde a vyteče, zůstane {5}{6} = {7}.':
    '{0} + {1} = {2} = {3}{4}. The fifth light (16) does not fit into the vessel and flows out, so {5}{6} = {7} stays.',
  'Světla {0} ({1}) posuneš o {2} místa vlevo. Kolik budou vážit?': 'You shift the lights {0} ({1}) left by {2} places. How much will they weigh?',
  'Posun nenásobí počtem míst. Každé místo zdvojí: {0} · {1}.': 'A shift does not multiply by the number of places. Every place doubles: {0} × {1}.',
  'O jeden posun méně. Zdvojuj za každé místo.': 'One shift too few. Double once for every place.',
  'Posun nepřičítá, násobí.': 'A shift does not add, it multiplies.',
  'O jeden posun víc. Posun o {0} místa násobí {1}, ne {2}.': 'One shift too many. A shift by {0} places multiplies by {1}, not {2}.',
  'Každý posun vlevo zdvojí.': 'Every shift left doubles.',
  '{0} · {1} = {2} = {3}{4}. Posun o {5} místa násobí 2{6} = {7}.': '{0} × {1} = {2} = {3}{4}. A shift by {5} places multiplies by 2{6} = {7}.',
  'Jakými tahy dostaneš z 1 číslo {0} ({1}{2})?': 'Which moves take you from 1 to {0} ({1}{2})?',
  'Tyhle tahy postaví {0} = {1}{2}. Tahy kopírují číslice zápisu {3}{4}.': 'These moves build {0} = {1}{2}. The moves copy the digits of {3}{4}.',
  'Čti zápis zleva. První jednička je start, za každou další číslici zdvoj, a když je to jednička, přidej jednu.':
    'Read the binary number from the left. The first 1 is the start. For every digit after it, double, and if the digit is 1, add one.',
  '{0}: {1}. Tahy kopírují číslice zápisu.': '{0}: {1}. The moves copy the digits of the binary number.',
  'Kolik tahů nejméně potřebuješ z 1 na {0}?': 'What is the smallest number of moves from 1 to {0}?',
  'Start na 1 už je hotový, první tah ho zdvojí na 2. Počítej jen zdvojení.':
    'You already start at 1, and the first move doubles it to 2. Count only the doublings.',
  'Přičítat po jedné je pomalé. Zdvojením vyroste celé číslo naráz na dvojnásobek.':
    'Adding one at a time is slow. Doubling makes the whole number twice as big in one move.',
  'Tolik tahů by stálo přičítání po jedné. Zdvojování je mnohem rychlejší.':
    'That is how many moves it would take to add one at a time. Doubling is much faster.',
  'O tah méně. Zápis 1{0}{1} má {2} {3} a každá nula je jedno zdvojení.': 'One move too few. 1{0}{1} has {2} {3}, and each zero is one doubling.',
  'nulu': 'zero',
  'nul': 'zeros',
  '{0}: za každou nulu jedno zdvojení, tedy {1} {2}.': '{0}: one doubling for each zero, so {1} {2}.',
  'Kolik kopií prvního činitele sčítáš, když je druhý činitel {0}{1}?':
    'How many copies of the first factor do you add when the second factor is {0}{1}?',
  'Kopie přibude jen za jedničku druhého činitele, žádná navíc. Jedniček je {0}.':
    'You add a copy only for each 1 in the second factor, nothing extra. It has {0} ones.',
  'Kopie patří ke každé jedničce druhého činitele, i k té nejvíc vpravo. Jedniček je {0}.':
    'A copy belongs to every 1 in the second factor, even the rightmost one. It has {0} ones.',
  'Kopie nepatří ke každému místu, jen k místu s jedničkou.': 'A copy does not belong to every place, only to a place with a 1.',
  'Kopií není tolik, kolik je druhý činitel. Stačí jedna za každou jedničku jeho zápisu.':
    'The number of copies is not the second factor itself. You need just one copy for each 1 in its binary form.',
  'Kopie přibude za každou jedničku.': 'Each 1 brings one copy.',
  '{0}{1} má {2} {3}: kopie posunuté o {4} {5} ({6}). {7} = {8}.': '{0}{1} has {2} {3}: copies shifted by {4} {5} ({6}). {7} = {8}.',
  'Jaký zbytek zůstane po dělení {0} ({1}) {2}?': 'What is the remainder when you divide {0} ({1}) by {2}?',
  'šestnácti': 'sixteen',
  'osmi': 'eight',
  'Tohle je podíl, co zůstane na krystalech. Zbytek jsou krystaly, které spadnou vpravo.':
    'This is the quotient, what stays on the crystals. The remainder is the crystals that fall off on the right.',
  'Zkontroluj nejlehčí krystal. Spadnou přesně {0} vpravo, {1}.': 'Check the lightest crystal. Exactly {0} on the right fall off: {1}.',
  'Zbytek 0 by znamenal, že {0} krystaly vpravo jsou ve stínu. Tady některý svítí.':
    'A remainder of 0 would mean that the {0} crystals on the right are all in shadow. Here at least one is lit.',
  'Zbytek nejsou samé jedničky. Je to, co spadne: {0} krystaly vpravo, {1}.':
    'The remainder is not all 1s. It is what falls off: the {0} crystals on the right, {1}.',
  'Porovnej krystal s váhou 2. Spadnou {0} krystaly vpravo, {1} = {2}.':
    'Check the crystal with weight 2. The {0} crystals on the right fall off: {1} = {2}.',
  '{0} = 2{1}, tedy {2} posuny vpravo. Které krystaly spadnou?': '{0} = 2{1}, so that is {2} shifts right. Which crystals fall off?',
  '{0} posuny shodí {1} krystaly vpravo: {2} = {3}. Na krystalech zbude {4} = {5}. Opravdu: {6} · {7} + {8} = {9}.':
    '{0} shifts drop the {1} crystals on the right: {2} = {3}. What stays on the crystals is {4} = {5}. Check: {6} × {7} + {8} = {9}.',
  'Které číslo jde vydělit osmi beze zbytku?': 'Which number can be divided by eight with no remainder?',
  '{0} nekončí třemi stíny. Při třech posunech by spadlo světlo a zůstal by zbytek.':
    '{0} does not end in three shadows. Three shifts would drop a light, and that would leave a remainder.',
  'Osm jsou tři posuny. Co musí platit pro tři krystaly vpravo?': 'Eight means three shifts. What must be true of the three crystals on the right?',
  '{0} končí třemi stíny, takže při třech posunech nic nespadne: {1} : 8 = {2}.':
    '{0} ends in three shadows, so three shifts drop no light: {1} ÷ 8 = {2}.',
  'Jak se ve čtyřech krystalech zapíše −{0}?': 'How do you write −{0} with four crystals?',
  'Tohle je kladné {0}. Záporné číslo je doplněk: převrátit a přidat jednu.':
    'This is positive {0}. A negative number is the complement: flip every bit and add one.',
  'Jen převrácené. Ještě přidej jednu.': 'Only flipped. You still need to add one.',
  'Jednička je navíc dvakrát. Převrať a přidej jednu jen jednou.': 'One was added twice. Flip, then add one only once.',
  '{0} = {1}. Převrať a přidej jednu.': '{0} = {1}. Flip it and add one.',
  '{0} převrácené je {1}, plus jedna {2}. Kontrola: {3} + {4} = 1 0000, v nádobě zbude 0000.':
    '{0} flipped is {1}, plus one is {2}. Check: {3} + {4} = 1 0000, and 0000 stays in the vessel.',
  'Kolik je {0}{1} + {2}{3} v nádobě se čtyřmi krystaly?': 'What is {0}{1} + {2}{3} in a vessel with four crystals?',
  'Tohle je pět krystalů. Přenos z nejlevějšího sloupce se do nádoby nevejde a vyteče do přepadu.':
    'This is five crystals. The carry from the leftmost column does not fit into the vessel and flows out into the spillway.',
  'To je {0} + {1}. Doplněk ale znamená −{2}, takže se odčítá.': 'That is {0} + {1}. But the complement means −{2}, so you subtract.',
  'O jedna víc. {0}{1} už je celý doplněk čísla {2}, jednička navíc se nepřičítá.':
    'One too many. {0}{1} is already the whole complement of {2}, so you do not add another 1.',
  '{0}{1} je doplněk čísla {2}, tedy −{3}.': '{0}{1} is the complement of {2}, so it means −{3}.',
  '{0}{1} + {2}{3} = {4} {5}{6}. Přenos z nejlevějšího sloupce vyteče do přepadu a zbude {7}{8} = {9}, což je {10} − {11}. Tenhle přenos není chyba, rozdíl vyšel správně.':
    '{0}{1} + {2}{3} = {4} {5}{6}. The carry from the leftmost column flows out into the spillway and {7}{8} = {9} stays, which is {10} − {11}. This carry is not a mistake: the difference is correct.',
  '{0}{1}, tedy {2}': '{0}{1}, that is {2}',
  'Čtyři krystaly čteme se znaménkem, nesou tedy čísla −8 až 7. Co ukáže nádoba po {0}{1} + {2}{3} ({4} + {5})?':
    'We read the four crystals as a signed number, so they hold numbers from −8 to 7. What does the vessel show after {0}{1} + {2}{3} ({4} + {5})?',
  '{0} se do rozsahu −8 až 7 nevejde. Nejvyšší krystal svítí, a tak se {1}{2} čte jako {3}.':
    '{0} does not fit into the range −8 to 7. The highest crystal is lit, so {1}{2} is read as {3}.',
  'Zahazuje se jen přenos z nejlevějšího sloupce, a ten tu nevznikl. Nejvyšší krystal zůstane svítit.':
    'Only a carry from the leftmost column is thrown away, and there was none here. The highest crystal stays lit.',
  'Sčítačka se u největšího čísla nezastaví. Sečte jako vždy a výsledek se přečte se znaménkem.':
    'The adder does not stop at the largest number. It adds as always, and the result is read as a signed number.',
  'Sečti jako obvykle. Pak se podívej na nejvyšší krystal: u čísla se znaménkem znamená zápor.':
    'Add as usual. Then look at the highest crystal: if it is lit, the signed number is negative.',
  '{0}{1} + {2}{3} = {4}{5}. Ven nic nevyteklo, ale nejvyšší krystal svítí, takže se {6}{7} čte jako {8}. Součet {9} se do rozsahu −8 až 7 nevejde: to je přetečení se znaménkem.':
    '{0}{1} + {2}{3} = {4}{5}. Nothing flowed out, but the highest crystal is lit, so {6}{7} is read as {8}. The sum {9} does not fit into the range −8 to 7: this is signed overflow.',
  'Kolik je {0}{1} − {2}{3}?': 'What is {0}{1} − {2}{3}?',
  'Tohle je součet {0} + {1}, ne rozdíl.': 'This is the sum {0} + {1}, not the difference.',
  'Odečteno sloupec po sloupci bez výpůjčky. Kde nebylo z čeho brát, je potřeba si půjčit od souseda.':
    'Subtracted column by column without a loan. Where there was nothing to take from, you need to borrow from the neighbour.',
  'To je {0}. Zkus to sčítáním: {1} + {2} = {3}, takže {4} − {5} = {6}.': 'That is {0}. Check it by adding: {1} + {2} = {3}, so {4} − {5} = {6}.',
  'Kde nemáš z čeho brát, půjč si od souseda.': 'Where you have nothing to take from, borrow from the neighbour.',
  '{0}{1} − {2}{3} = {4}{5}, tedy {6} − {7} = {8}.': '{0}{1} − {2}{3} = {4}{5}, that is {6} − {7} = {8}.',
  'výpůjčka': 'loan',
  'výpůjček': 'loans',
  'Kolik výpůjček proběhne při {0}{1} − {2}{3}?': 'How many loans are needed for {0}{1} − {2}{3}?',
  'Jedna výpůjčka nestačí. Soused vlevo má také nulu, a tak si nejdřív půjčí od svého souseda.':
    'One loan is not enough. The neighbour on the left also has a 0, so it must first borrow from its own neighbour.',
  'Sloupec s jedničkou, od kterého se nakonec půjčuje, si už nepůjčuje: má z čeho dát.':
    'The column with the 1, which gives the loan in the end, does not borrow: it has something to give.',
  'Hned v prvním sloupci zprava je 0 − 1. Bez výpůjčky to nejde.': 'The very first column from the right is 0 − 1. It cannot be done without a loan.',
  'Začni vpravo. Kdo nemá z čeho půjčit, půjčí si nejdřív od souseda vlevo.':
    'Start on the right. A column that has nothing to lend must first borrow from its neighbour on the left.',
  '{0}{1} − {2}{3} = {4}{5}, tedy {6} − 1 = {7}. Všechny {8} nuly vpravo si postupně půjčí od souseda vlevo: {9}. Jednička, od které výpůjčka vyšla, si už nepůjčuje.':
    '{0}{1} − {2}{3} = {4}{5}, that is {6} − 1 = {7}. One after another, the {8} zeros on the right borrow from their neighbour on the left: {9}. The 1 that the loan came from does not borrow.',
  'Kolik tahů nejméně potřebuješ z {0} na {1}, když smíš zdvojit, rozpůlit, přidat jednu a ubrat jednu?':
    'What is the smallest number of moves from {0} to {1} if you may double, halve, add one and take away one?',
  'Tolik tahů má cesta bez ubírání. Kratší je cíl přestřelit a pak ubrat jednu.':
    'That is how many moves the path without taking away has. It is shorter to overshoot the target and then take away one.',
  'Tolik tahů by stálo přidávat po jedné. Zdvojení dělá velké kroky.':
    'That is how many moves it would take to add one at a time. Doubling makes big steps.',
  'Jde to o tah rychleji: {0}.': 'You can do it one move faster: {0}.',
  'Tak krátká cesta není. I s přestřelením a ubráním jedné je potřeba {0}.':
    'There is no path that short. Even if you overshoot and take away one, you need {0}.',
  'Zkus to od cíle. Liché číslo nevznikne zdvojením: vzniklo přidáním, nebo ubráním jedné.':
    'Try it from the target. Doubling never gives an odd number: an odd number comes from adding or taking away one.',
  'Nejkratší cesta je {0}, tedy {1}: cíl přestřelí až na {2} a pak ubere jednu. Cesta bez ubírání má {3}.':
    'The shortest path is {0}. It has {1}: it overshoots the target, goes up to {2} and then takes away one. The path without taking away has {3}.',
  'jedno místo': 'one place',
  'čtyři místa': 'four places',
  'osm míst': 'eight places',
  '{0} míst': '{0} places',
  'Jak nejrychleji spočítáš {0}{1} · {2}?': 'What is the fastest way to work out {0}{1} × {2}?',
  'posunem o {0} vlevo': 'shift left by {0}',
  'sečtením {0} kopií': 'add up {0} copies',
  'Jde to, ale pomalu. Násobení mocninou dvou je jen posun.': 'It works, but slowly. Multiplying by a power of two is just a shift.',
  'Každé místo posunu číslo zdvojí. {0}': 'Every place of the shift doubles the number. {0}',
  'Na zdvojení stačí jedno místo.': 'To double, one place is enough.',
  '{0} = {1}, stačí tedy {2}.': '{0} = {1}, so {2} are enough.',
  'přičtením {0}{1}': 'add {0}{1}',
  'Přičítání nenásobí.': 'Adding does not multiply.',
  'Násobit číslem {0} znamená {1} zdvojit, tedy posunout o {2}: {3}{4} → {5}{6}, tedy {7} · {8} = {9}.':
    'Multiplying by {0} means doubling {1}, which is a shift by {2}: {3}{4} → {5}{6}, that is {7} × {8} = {9}.',
  'Pouto {0} {1} vstupy pustí světlo, jen když svítí všechny. V kolika řádcích desky zákona svítí lampa?':
    'The Bond with {1} inputs lets light through only when all of them are lit. In how many rows of the law tablet is the lamp lit?',
  'Lampa nesvítí jednou za každý vstup. Všechny vstupy svítí naráz jen v jednom řádku.':
    'The lamp is not lit once for each input. All the inputs are lit together in only one row.',
  'Každý vstup svítí v polovině řádků. Pouto chce všechny naráz.': 'Each input is lit in half of the rows. The Bond wants all of them at once.',
  'Tak často svítí Rozcestí. Pouto svítí, jen když svítí všechno.':
    'That is how often the Crossroads is lit. The Bond is lit only when everything is lit.',
  'Kolik řádků desky má světlo na všech vstupech?': 'How many rows of the tablet have light on all the inputs?',
  'Všechny vstupy svítí jen v jediném řádku, {0}. V ostatních {1} řádcích lampa mlčí.':
    'All the inputs are lit in just one row, {0}. In the other {1} rows the lamp is dark.',
  'Rozcestí {0} {1} vstupy pustí světlo, když svítí aspoň jeden. V kolika řádcích desky zákona svítí lampa?':
    'The Crossroads with {1} inputs lets light through when at least one of them is lit. In how many rows of the law tablet is the lamp lit?',
  'V řádku {0} nesvítí žádný vstup, a tak lampa mlčí.': 'In row {0} no input is lit, so the lamp is dark.',
  'Rozcestí nechce právě jeden vstup, stačí mu aspoň jeden.': 'The Crossroads does not ask for exactly one input. At least one is enough.',
  'V polovině řádků svítí první vstup. Rozcestí ale stačí kterýkoli.':
    'The first input is lit in half of the rows. But for the Crossroads, any input is enough.',
  'Ve kterém řádku desky mlčí všechny vstupy?': 'In which row of the tablet are all the inputs dark?',
  'Lampa mlčí jen v řádku {0}. Svítí tedy {1} {2} řádcích z {3}.': 'The lamp is dark only in row {0}. So it is lit in {2} rows out of {3}.',
  'Kolik řádků má deska zákona pro runu {0} {1} vstupy?': 'How many rows does the law tablet have for a rune with {1} inputs?',
  'Řádků nepřibývá po dvou. Každý vstup jejich počet zdvojí, jako krystal kombinace.':
    'Rows are not added in twos. Each input doubles their number, just as a crystal doubles the combinations.',
  'Řádek není jeden na každý vstup. Každý řádek je jedna kombinace všech vstupů naráz.':
    'There is not one row for each input. Each row is one combination of all the inputs together.',
  'To je o jeden vstup méně.': 'That is one input too few.',
  'To je o jeden vstup víc.': 'That is one input too many.',
  'Každý řádek je jedna kombinace vstupů. Kolik kombinací {0} {1}?': 'Each row is one combination of inputs. How many combinations do {1} {0}?',
  'má': 'have',
  'Každý vstup je světlo, nebo stín, takže řádků je 2{0} = {1}. Stejně jako kombinací {2} krystalů v Předsíni.':
    'Each input is light or shadow, so there are 2{0} = {1} rows. That is the same as the number of combinations of {2} crystals in the Antechamber.',
  'Kolik váží nápis {0}?': 'How much does the inscription {0} weigh?',
  'Čteš zrcadlově. Nejtěžší krystal, osmička, stojí vlevo.': 'You are reading it as a mirror image. The heaviest crystal, the 8, stands on the left.',
  'To je počet světel. Každé ale váží jinak: zprava 1, 2, 4, 8.':
    'That is the number of lights. But each one weighs something different: from the right 1, 2, 4, 8.',
  'Pravý krystal svítí a váží 1. Přičti i jeho váhu.': 'The rightmost crystal is lit and weighs 1. Add its weight too.',
  'Pravý krystal je ve stínu, neváží nic.': 'The rightmost crystal is in shadow, so it weighs nothing.',
  'Sečti jen váhy svítících krystalů: {0} = {1}.': 'Add up only the weights of the lit crystals: {0} = {1}.',
  'Zprava váží 1, 2, 4, 8. Sečti váhy svítících krystalů.': 'From the right, the weights are 1, 2, 4, 8. Add up the weights of the lit crystals.',
  'Krystal v řadě váží {0}. Kolik váží jeho soused vlevo?': 'A crystal in the row weighs {0}. How much does its neighbour on the left weigh?',
  'Váhy nerostou o jedničku. Každý krystal váží dvakrát víc než soused vpravo.':
    'Weights do not grow by one. Every crystal weighs twice as much as its neighbour on the right.',
  'Tolik váží soused vpravo. Vlevo stojí těžší krystal.': 'That is how much the neighbour on the right weighs. The crystal on the left is heavier.',
  'To je krystal o dvě místa vlevo. Soused váží jen dvakrát víc.':
    'That is the crystal two places to the left. The neighbour weighs only twice as much.',
  'Váhy zprava: 1, 2, 4, 8, 16… Jak se mění od krystalu ke krystalu?':
    'Weights from the right: 1, 2, 4, 8, 16… How do they change from crystal to crystal?',
  'Každý krystal váží dvakrát víc než soused vpravo: {0} · 2 = {1}.':
    'Every crystal weighs twice as much as its neighbour on the right: {0} × 2 = {1}.',
  'Krystal v řadě váží {0}. Kolik váží jeho soused vpravo?': 'A crystal in the row weighs {0}. How much does its neighbour on the right weigh?',
  'Váhy neklesají o jedničku. Soused vpravo váží polovinu.': 'Weights do not drop by one. The neighbour on the right weighs half as much.',
  'Tolik váží soused vlevo. Vpravo stojí lehčí krystal.': 'That is how much the neighbour on the left weighs. The crystal on the right is lighter.',
  'To je krystal o dvě místa vpravo. Soused váží polovinu.': 'That is the crystal two places to the right. The neighbour weighs half as much.',
  'Každý krystal váží polovinu souseda vlevo: {0} : 2 = {1}.': 'Every crystal weighs half as much as its neighbour on the left: {0} ÷ 2 = {1}.',
  'Jak se čtyřmi krystaly zapíše {0}?': 'How do you write {0} with four crystals?',
  'Zrcadlově. Nejtěžší krystal stojí vlevo.': 'This is a mirror image. The heaviest crystal stands on the left.',
  'To je {0}.': 'That is {0}.',
  'Začni vlevo: vejde se osmička? Pak čtyřka, dvojka a jednička.': 'Start on the left: does the 8 fit? Then the 4, the 2 and the 1.',
  '{0} = {1}, tedy {2}.': '{0} = {1}, so {2}.',
  'Sečteno bez přenosů. Dvě světla ve sloupci dají 10₂: dole stín a dvojice přeteče doleva jako jedno světlo.':
    'Added without carries. Two lights in a column make 10₂: shadow below, and the pair overflows to the left as one light.',
  'Kde svítí obě světla, nestačí nechat jedno. Dvojice přeteče jako jedno světlo do sousedního sloupce.':
    'Where both lights are lit, it is not enough to leave one. The pair overflows into the next column as one light.',
  'To je {0}, ale {1} + {2} = {3}. Sečti znovu zprava po sloupcích.': 'That is {0}, but {1} + {2} = {3}. Add again, column by column from the right.',
  'Sčítej zprava po sloupcích. Dvě světla ve sloupci: dole stín a přenos doleva.':
    'Add column by column from the right. Two lights in a column: shadow below and a carry to the left.',
  '{0}{1} + {2}{3} = {4}{5}, tedy {6} + {7} = {8}.': '{0}{1} + {2}{3} = {4}{5}, that is {6} + {7} = {8}.',
  'Která runa {0}?': 'Which rune {0}?',
  'Vzpomeň si na desky zákona ze Zahrady.': 'Remember the law tablets from the Garden.',
  'Které z těchto čísel je liché?': 'Which of these numbers is odd?',
  '{0} končí stínem, takže je sudé. O lichosti rozhoduje jen pravý krystal.':
    '{0} ends in shadow, so it is even. Only the rightmost crystal decides if a number is odd.',
  'Lichost pozná jediný krystal. Který?': 'A single crystal tells you if a number is odd. Which one?',
  '{0} má rozsvícený pravý krystal s váhou 1, všechny ostatní váhy jsou sudé.':
    'In {0} the rightmost crystal, with weight 1, is lit. All the other weights are even.',
  'stínů': 'shadows',
  'Kolikrát za sebou jde {0} vydělit dvěma beze zbytku?': 'How many times can you keep dividing {0} by two with no remainder?',
  'To je počet světel. Dělení dvěma ale hlídá stíny vpravo.':
    'That is the number of lights. But for dividing by two, watch the shadows on the right.',
  '{0} Potom přijde světlo a půlit beze zbytku už nejde.': '{0} Then comes a light, and halving no longer works without a remainder.',
  'Vpravo je jen jeden stín.': 'There is only one shadow on the right.',
  'Vpravo jsou jen {0}.': 'There are only {0} on the right.',
  'Počítej stíny vpravo, dokud nepřijde první světlo.': 'Count the shadows on the right until the first light comes.',
  'Za prvním světlem zprava už stíny nepočítej. Stínů vpravo je {0}.':
    'Do not count the shadows beyond the first light from the right. The number of shadows on the right is {0}.',
  'jen jeden': 'only one',
  'Tolikrát ne: jakmile stojí vpravo světlo, další půlení nechá zbytek 1.':
    'Not that many times: as soon as a light stands on the right, the next halving leaves a remainder of 1.',
  'Každý stín vpravo je jedno půlení beze zbytku.': 'Each shadow on the right is one halving with no remainder.',
  '{0} končí {1}, takže jde {2} vydělit dvěma beze zbytku. {3} : {4} = {5}.':
    '{0} ends in {1}, so you can halve it {2} with no remainder. {3} ÷ {4} = {5}.',
  'jedním stínem': 'one shadow',
  '{0} stíny': '{0} shadows',
};
