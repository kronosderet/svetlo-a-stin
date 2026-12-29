/** Anglický slovník: Patro III. Klíč je česká věta z kódu, pravidla a slovníček v docs/PREKLAD.md. */
export const ACT3: Record<string, string> = {
  // content/act3.ts
  'Cesta světla': 'The Path of Light',
  'Rozsviť krystal vstupu a sleduj lampu. Vyzkoušej světlo i stín.': 'Light the input crystal and watch the lamp. Try both light and shadow.',
  'Dotkni se krystalu vstupu A a sleduj lampu na konci světlovodu.':
    'Touch the crystal of input A and watch the lamp at the end of the light channel.',
  'Kombinace jsou dvě: vstup svítí, nebo mlčí. Zkus obě.': 'There are two combinations: the input is lit or it is dark. Try both.',
  'Zvýrazněný vstup vede k nové kombinaci.': 'The highlighted input leads to a new combination.',
  'Zahrada Bran. Lumenité tu světlu stavěli cesty.': 'The Garden of Gates. Here the Lumenites built paths for light.',
  'První runě Zahrady říkali {{Obraceč|obracec}}.': 'They called the first rune of the Garden the {{Reverser|obracec}}.',
  'Světlovod vede od krystalu k lampě. Co lampa udělá?': 'A light channel leads from the crystal to the lamp. What will the lamp do?',
  'Lampa ukazuje, co k ní doteče: světlo, nebo stín.': 'The lamp shows what reaches it: light or shadow.',
  'Do cest se tu vkládají runy. Každá se světlem něco udělá.': 'Runes are set into the paths here. Each one does something to the light.',
  'Jediný dotek.': 'A single touch.',
  'Vlož runy do prázdných kamenů tak, aby lampa svítila přesně podle panelu Brána žádá. Pak spusť Zkoušku.':
    'Put runes into the empty stones so that the lamp is lit exactly as the panel “The gate demands” shows. Then run the Trial.',
  'Dotkni se prázdného kamene: runy se v něm střídají. Pak přepni vstup a sleduj lampu.':
    'Touch an empty stone: each touch brings another rune. Then flip the input and watch the lamp.',
  'Průchod pustí světlo, jak přišlo. Obraceč ho obrátí: ze světla udělá stín a ze stínu světlo.':
    'The Passage lets light through just as it came. The Reverser reverses it: it turns light into shadow and shadow into light.',
  'První runa Zahrady je Obraceč. Co asi obrací?': 'The first rune of the Garden is the Reverser. What might it reverse?',
  'Panel Brána žádá ukazuje, kdy má lampa svítit. Zkus, co runa se světlem udělá.':
    'The panel “The gate demands” shows when the lamp should be lit. See what the rune does to the light.',
  'Obraceč: kde bylo světlo, je stín. A naopak.': 'The Reverser: where there was light, there is shadow. And the other way round.',
  'Dva Obraceče za sebou se navzájem zruší.': 'Two Reversers, one after the other, cancel each other out.',
  'Brána se nepohnula. Přepni vstup a porovnej lampu s bránou.': 'The gate did not move. Flip the input and compare the lamp with the gate.',
  'Tři obvody, jedna runa.': 'Three circuits, one rune.',
  'Obraceč mění světlo ve stín a stín ve světlo.': 'The Reverser turns light into shadow and shadow into light.',
  'Lumenité ho tesali jako háček: ¬.': 'The Lumenites carved it as a small hook: ¬.',
  'Každý obvod napoprvé.': 'Every circuit on the first try.',
  'Vstup A projde dvěma Obraceči za sebou. Co ukáže lampa?': 'Input A passes through two Reversers, one after the other. What does the lamp show?',
  'totéž co vstup A': 'the same as input A',
  'vždy stín': 'always shadow',
  'vždy světlo': 'always light',
  'opak vstupu A': 'the opposite of input A',
  'Obraceč nic nezhasíná natrvalo, jen obrací. Když vstup A svítí, první Obraceč dá stín a druhý z něj udělá zase světlo.':
    'The Reverser does not put light out for good, it only reverses it. When input A is lit, the first Reverser gives shadow and the second turns it back into light.',
  'Když vstup A mlčí, první Obraceč dá světlo a druhý z něj udělá zase stín.':
    'When input A is dark, the first Reverser gives light and the second turns it back into shadow.',
  'Opak dá jeden Obraceč. Druhý obrácení obrátí zpátky.': 'One Reverser gives the opposite. The second one turns it back again.',
  'Každý Obraceč obrátí světlo ve stín a stín ve světlo. Co udělají dva za sebou?':
    'Each Reverser turns light into shadow and shadow into light. What do two of them do, one after the other?',
  'Dvojí obrácení vrátí původní stav: ¬¬A = A. Česky: „není pravda, že neprší“ znamená „prší“.':
    'Reversing twice brings back the original state: ¬¬A = A. In plain English: “it is not true that it is not raining” means “it is raining”.',
  'Dvě cesty světla se tu spojují v jednu. Runa mezi nimi je Pouto.': 'Here two paths of light join into one. The rune between them is the Bond.',
  'Pouto pustí světlo, jen když svítí oba vstupy.': 'The Bond lets light through only when both inputs are lit.',
  'Lumenité ho tesali jako stříšku: ∧.': 'The Lumenites carved it as a little roof: ∧.',
  'Bez jediného zbytečného kroku.': 'Without a single wasted step.',
  'Zkoumání': 'Exploration',
  'Přepínej vstupy A a B a vyzkoušej všechny čtyři kombinace. Kdy lampa svítí?':
    'Flip inputs A and B and try all four combinations. When is the lamp lit?',
  'Přepínej A a B a sleduj, kdy světlo dorazí k lampě.': 'Flip A and B and watch when light reaches the lamp.',
  'Ještě jedna kombinace chybí.': 'One more combination is missing.',
  'Lampa svítila jen jednou. Teď to zapiš na desku zákona.': 'The lamp was lit only once. Now record it on the law tablet.',
  'Rozsviť na desce zákona řádky, ve kterých lampa svítí, a potvrď.': 'On the law tablet, light the rows in which the lamp is lit, then confirm.',
  'Každý řádek desky je jedna kombinace vstupů. Ve kterém svítila lampa?':
    'Each row of the tablet is one combination of inputs. In which row was the lamp lit?',
  'Pouto pustilo světlo jen jednou: když svítily oba vstupy, tedy v řádku 1 1.':
    'The Bond let light through only once: when both inputs were lit, that is, in row 1 1.',
  'Deska zákona: pro každou kombinaci vstupů jeden řádek.': 'The law tablet: one row for every combination of inputs.',
  'Deska nesedí. Vzpomeň si, kdy lampa svítila.': 'The tablet does not match. Think back: when was the lamp lit?',
  'Deska zákona Pouta je hotová.': 'The law tablet of the Bond is complete.',
  'Kdy svítí lampa za Poutem?': 'When does the Bond light the lamp?',
  'jen když svítí oba vstupy': 'only when both inputs are lit',
  'když svítí aspoň jeden vstup': 'when at least one input is lit',
  'když svítí právě jeden vstup': 'when exactly one input is lit',
  'když oba vstupy mlčí': 'when both inputs are dark',
  'Jedno světlo Poutu nestačí. V řádcích 0 1 a 1 0 lampa mlčela.': 'One light is not enough for the Bond. In rows 0 1 and 1 0 the lamp was dark.',
  'S jediným světlem Pouto mlčí. Potřebuje světlo z obou stran.': 'With a single light the Bond is dark. It needs light from both sides.',
  'Když oba vstupy mlčí, nemá Pouto co pustit. V řádku 0 0 lampa mlčela.':
    'When both inputs are dark, the Bond has nothing to let through. In row 0 0 the lamp was dark.',
  'Vzpomeň si, ve kterém řádku desky lampa svítila.': 'Think back: in which row of the tablet was the lamp lit?',
  'Pouto (AND) pustí světlo, jen když svítí A i B. V matematice je to konjunkce A ∧ B: „prší a fouká“ platí, jen když platí obojí.':
    'The Bond (AND) lets light through only when both A and B are lit. In mathematics this is the conjunction A ∧ B: “it is raining and it is windy” is true only when both parts are true.',
  'Kudy světlo půjde? Na Rozcestí se cesty rozbíhají i sbíhají.': 'Which way will the light go? At the Crossroads the paths part and meet.',
  'Rozcestí pustí světlo, když svítí aspoň jeden vstup.': 'The Crossroads lets light through when at least one input is lit.',
  'Lumenité ho tesali jako písmeno V: ∨.': 'The Lumenites carved it as the letter V: ∨.',
  'Zkus všechny kombinace. Kdy zůstane lampa tmavá?': 'Try all the combinations. When does the lamp stay dark?',
  'Lampa mlčela jen jednou. Zapiš to na desku.': 'The lamp was dark only once. Record it on the tablet.',
  'Ve kterých řádcích lampa svítila?': 'In which rows was the lamp lit?',
  'Rozcestí mlčelo jen tehdy, když mlčely oba vstupy, tedy v řádku 0 0.':
    'The Crossroads was dark only when both inputs were dark, that is, in row 0 0.',
  'A teď deska zákona Rozcestí.': 'And now the law tablet of the Crossroads.',
  'Deska nesedí. Kdy lampa mlčela?': 'The tablet does not match. When was the lamp dark?',
  'Deska zákona Rozcestí je hotová.': 'The law tablet of the Crossroads is complete.',
  'Kdy zůstane lampa za Rozcestím tmavá?': 'When does the Crossroads leave the lamp dark?',
  'jen když oba vstupy mlčí': 'only when both inputs are dark',
  'když mlčí aspoň jeden vstup': 'when at least one input is dark',
  'když svítí oba vstupy': 'when both inputs are lit',
  'nikdy': 'never',
  'Tak mlčí Pouto. Rozcestí stačí jediné světlo, a tak s jedním mlčícím vstupem svítí.':
    'That is when the Bond is dark. The Crossroads needs just one light, so it is lit even with one dark input.',
  'Se dvěma světly Rozcestí svítí. „Nebo“ tu platí i pro obojí.': 'With two lights the Crossroads is lit. Here “or” also covers both at once.',
  'V řádku 0 0 nepřichází žádné světlo, a tak lampa mlčí.': 'In row 0 0 no light arrives, so the lamp is dark.',
  'Ve kterém řádku desky lampa mlčela?': 'In which row of the tablet was the lamp dark?',
  'Rozcestí (OR) pustí světlo, když svítí aspoň jeden vstup. V matematice disjunkce A ∨ B: „půjdu do kina, nebo do divadla“ platí i tehdy, když půjdeš na obojí.':
    'The Crossroads (OR) lets light through when at least one input is lit. In mathematics this is the disjunction A ∨ B: “I will go to the cinema or to the theatre” is true even if I go to both.',
  'Ve kterých řádcích desky se liší Pouto a Rozcestí?': 'In which rows of the tablet do the Bond and the Crossroads differ?',
  '0 1 a 1 0': '0 1 and 1 0',
  'jen 1 1': 'only 1 1',
  'jen 0 0': 'only 0 0',
  've všech': 'in all of them',
  'V řádku 1 1 svítí obě runy, tam se neliší.': 'In row 1 1 both runes are lit, so they do not differ there.',
  'V řádku 0 0 obě runy mlčí, tam se neliší.': 'In row 0 0 both runes are dark, so they do not differ there.',
  'V řádcích 0 0 a 1 1 dávají obě runy totéž.': 'In rows 0 0 and 1 1 both runes give the same result.',
  'Polož obě desky vedle sebe.': 'Put the two tablets side by side.',
  'V řádcích 0 0 a 1 1 dávají obě runy totéž. Liší se, když svítí právě jeden vstup: Pouto mlčí, Rozcestí svítí.':
    'In rows 0 0 and 1 1 both runes give the same result. They differ when exactly one input is lit: the Bond is dark, the Crossroads is lit.',
  'Jen jeden': 'Only One',
  'Tahle runa je vybíravá.': 'This rune is picky.',
  'Vzpomínáš na Síň Počtářů? Jedna a jedna tam dala dole stín.': 'Do you remember the Hall of Reckoners? There, one and one left a shadow below.',
  'Výluka pustí světlo, když svítí právě jeden vstup.': 'The Exclusion lets light through when exactly one input is lit.',
  'Dvě světla se v ní vyruší jako při sčítání jedna a jedna: dole zůstane stín.':
    'Two lights cancel out in it, just as when you add one and one: a shadow stays below.',
  'Výluku Lumenité tesali jako V s čárou: ⊻.': 'The Lumenites carved the Exclusion as a V with a line: ⊻.',
  'Zkus všechny kombinace. Co udělá runa se dvěma světly?': 'Try all the combinations. What does the rune do with two lights?',
  'Dvě světla runa nepustila. Zapiš to na desku.': 'The rune did not let two lights through. Record it on the tablet.',
  'Výluka svítí, když svítí právě jeden vstup: v řádcích 0 1 a 1 0.': 'The Exclusion is lit when exactly one input is lit: in rows 0 1 and 1 0.',
  'Deska zákona Výluky.': 'The law tablet of the Exclusion.',
  'Deska nesedí. Co udělala runa, když dostala dvě světla?': 'The tablet does not match. What did the rune do when it got two lights?',
  'Deska zákona Výluky je hotová.': 'The law tablet of the Exclusion is complete.',
  'Výluka dostane dvě světla. Co lampa?': 'The Exclusion gets two lights. The lamp is…',
  'pustí k lampě jen světlo z A': 'lit only by the light from A',
  'podle toho, které světlo přišlo dřív': 'lit or dark, depending on which light came first',
  'Se dvěma světly by svítilo Pouto i Rozcestí. Výluka chce právě jedno světlo, dvě se v ní vyruší.':
    'With two lights, both the Bond and the Crossroads would be lit. The Exclusion needs exactly one light; two cancel out in it.',
  'Výluka nevybírá vstup. Dvě světla se v ní vyruší a k lampě nedorazí nic.':
    'The Exclusion does not choose an input. Two lights cancel out in it and nothing reaches the lamp.',
  'Runa si nepamatuje, co bylo dřív. Lampa záleží jen na tom, co svítí teď, a dvě světla dají stín.':
    'The rune does not remember what came first. The lamp depends only on what is lit now, and two lights give shadow.',
  'Výluka chce právě jedno světlo.': 'The Exclusion needs exactly one light.',
  'Výluka (XOR) svítí, jen když svítí právě jeden vstup. Dvě světla se v ní vyruší.':
    'The Exclusion (XOR) is lit only when exactly one input is lit. Two lights cancel out in it.',
  'Výluka má na kameni znak ⊻. Jak přečteš A ⊻ B, když A znamená „prší“ a B „fouká“?':
    'The stone of the Exclusion bears the sign ⊻. How do you read A ⊻ B if A means “it is raining” and B means “it is windy”?',
  'buď prší, nebo fouká, ne obojí': 'either it is raining or it is windy, but not both',
  'prší, nebo fouká, klidně obojí': 'it is raining or it is windy, possibly both',
  'prší a zároveň fouká': 'it is raining and windy at the same time',
  'ani neprší, ani nefouká': 'it is neither raining nor windy',
  'To je Rozcestí, A ∨ B. Výluka obojí naráz nepustí: když prší i fouká, mlčí.':
    'That is the Crossroads, A ∨ B. The Exclusion does not allow both at once: when it is raining and windy, the Exclusion is dark.',
  'To je Pouto, A ∧ B. Právě když prší i fouká, Výluka mlčí.': 'That is the Bond, A ∧ B. But when it is raining and windy, the Exclusion is dark.',
  'Když neplatí ani jedno, Výluka mlčí. V řádku 0 0 lampa nesvítila.':
    'When neither is true, the Exclusion is dark. In row 0 0 the lamp was not lit.',
  'Výluka svítí, když svítí právě jeden vstup. Co to znamená pro déšť a vítr?':
    'The Exclusion is lit when exactly one input is lit. What does that mean for the rain and the wind?',
  'A ⊻ B platí, když platí právě jedno z A a B. Česky „buď, anebo“, v matematice vylučovací disjunkce. Na rozdíl od A ∨ B neplatí, když prší i fouká.':
    'A ⊻ B is true when exactly one of A and B is true. In plain English “either … or …, but not both”, in mathematics exclusive disjunction. Unlike A ∨ B, it is false when it is both raining and windy.',
  'Vzpomeň na Síň Počtářů: 1 + 1 = 10₂. Kterou číslici součtu dává Výluka?':
    'Remember the Hall of Reckoners: 1 + 1 = 10₂. Which digit of the sum does the Exclusion give?',
  'číslici nižšího řádu': 'the lower digit',
  'přenos do vyššího řádu': 'the carry to the higher place',
  'celý součet 10₂': 'the whole sum 10₂',
  'žádnou, Výluka nesčítá': 'none, the Exclusion does not add',
  'Přenos je 1 jen u 1 + 1, a tam Výluka mlčí. Přenos dává Pouto.':
    'The carry is 1 only for 1 + 1, and there the Exclusion is dark. The Bond gives the carry.',
  'Výluka má jediný výstup, tedy jednu číslici. Součet 10₂ má dvě: přenos a nižší řád.':
    'The Exclusion has a single output, so it gives one digit. The sum 10₂ has two: the carry and the lower digit.',
  'Porovnej: 0 + 0 = 00₂, 0 + 1 = 01₂, 1 + 0 = 01₂, 1 + 1 = 10₂. Nižší řád je 0, 1, 1, 0, přesně deska Výluky.':
    'Compare: 0 + 0 = 00₂, 0 + 1 = 01₂, 1 + 0 = 01₂, 1 + 1 = 10₂. The lower digit is 0, 1, 1, 0, exactly the tablet of the Exclusion.',
  'Porovnej desku Výluky s nižším řádem součtů 0 + 0, 0 + 1, 1 + 0 a 1 + 1.':
    'Compare the tablet of the Exclusion with the lower digit of the sums 0 + 0, 0 + 1, 1 + 0 and 1 + 1.',
  'Výluka dává číslici nižšího řádu: 0, 1, 1, 0. Přenos do vyššího řádu dává Pouto, svítí jen u 1 + 1. Spolu tvoří poloviční sčítačku, potkáš ji v Hlubině Strojů.':
    'The Exclusion gives the lower digit: 0, 1, 1, 0. The Bond gives the carry to the higher place; it is lit only for 1 + 1. Together they make a half adder. You will meet it in the Depths of Machines.',
  'Které pravidlo?': 'Which Rule?',
  'Poznej podle desky runu pod závojem. Kde runu vidíš, vyplň desku podle runy. Lampa je tam pod závojem.':
    'Use the tablet to recognise the rune under the veil. Where you can see the rune, fill in its tablet. There the lamp is under the veil.',
  'Projdi desku řádek po řádku. Kdy runa pustí světlo k lampě?': 'Go through the tablet row by row. When does the rune let light reach the lamp?',
  'Pouto svítí jen v řádku 1 1, Rozcestí ve všech kromě 0 0, Výluka v řádcích 0 1 a 1 0.':
    'The Bond is lit only in row 1 1, the Crossroads in all rows except 0 0, the Exclusion in rows 0 1 and 1 0.',
  'Lumenité si runy zakrývali závojem.': 'The Lumenites used to cover their runes with a veil.',
  'Deska zákona ale prozradí, co se pod ním skrývá.': 'But the law tablet reveals what is hidden beneath it.',
  'Ano. Deska runu prozradila.': 'Yes. The tablet gave the rune away.',
  'Deska nesedí. Jak tahle runa pouští světlo?': 'The tablet does not match. How does this rune let light through?',
  'Pět desek, tři runy.': 'Five tablets, three runes.',
  'Každá runa má svou desku zákona.': 'Every rune has its own law tablet.',
  'Kdo zná desku, pozná runu i bez pohledu pod závoj.': 'Know the tablet, and you know the rune, even without looking under the veil.',
  'Každá deska napoprvé.': 'Every tablet on the first try.',
  'Řetězy': 'Chains',
  'Runy se tu řadí za sebe. Osaď kameny tak, aby lampa svítila podle panelu Brána žádá.':
    'Here the runes stand one after another. Fill the stones so that the lamp is lit as the panel “The gate demands” shows.',
  'Začni od brány: ve kterých řádcích má lampa mlčet? Která známá runa mlčí přesně ve zbylých řádcích?':
    'Start from the gate: in which rows should the lamp be dark? Which of the runes you know is dark in exactly the other rows?',
  'Najdi runu, která dá desku přesně obráceně, a za ni postav Obraceč.':
    'Find the rune that gives exactly the reversed tablet, and put a Reverser after it.',
  'Světlo tu projde jednou runou a hned další, článek po článku.': 'Here light passes through one rune and straight into the next, link by link.',
  'Ze známých run tu vznikají nové.': 'Here new runes are born from the ones you know.',
  'Runa a za ní Obraceč: deska runy se obrátí.': 'A rune and a Reverser after it: the rune\'s tablet is reversed.',
  'Pouto s Obracečem je Zlomené pouto, Rozcestí s Obracečem Zavřené rozcestí.':
    'The Bond with a Reverser is the Broken Bond. The Crossroads with a Reverser is the Closed Crossroads.',
  'Výluka a za ní Obraceč: lampa svítí, když jsou vstupy stejné. Lumenité tomu říkali Rovnost. Teď větvení.':
    'The Exclusion, then a Reverser: lit when the inputs are the same. The Lumenites called it the Equality. Now branching.',
  'Lampa svítila jen v řádku 0 1: obrácené A a k tomu B. Teď větvení postavíš ty.':
    'The lamp was lit only in row 0 1: it needs A reversed and B as it is. Now you build the branching.',
  'Brána se nepohnula. Ve kterých řádcích lampa nesedí? Přepni na ně vstupy.':
    'The gate did not move. In which rows is the lamp wrong? Set the inputs to those rows.',
  'Řetězy drží.': 'The chains hold.',
  'Runy postavené za sebou dají nové runy.': 'Runes placed one after another make new runes.',
  'Zlomené pouto, Zavřené rozcestí a Rovnost jsou v moderním jazyce NAND, NOR a XNOR.':
    'In modern language, the Broken Bond, the Closed Crossroads and the Equality are NAND, NOR and XNOR.',
  'Každý řetěz napoprvé.': 'Every chain on the first try.',
  'Kdy lampa za Zlomeným poutem (NAND) mlčí?': 'When does the Broken Bond (NAND) leave the lamp dark?',
  'Tam mlčí Pouto. Obraceč za ním to obrátí, a tak Zlomené pouto v těch řádcích svítí.':
    'That is when the Bond is dark. The Reverser after it reverses this, so the Broken Bond is lit in those rows.',
  'Jen v řádku 0 0 mlčí Rozcestí. Zlomené pouto tam svítí: Pouto v řádku 0 0 mlčí a Obraceč to obrátí.':
    'The Crossroads is dark only in row 0 0. The Broken Bond is lit there: in row 0 0 the Bond is dark and the Reverser reverses this.',
  'S jedním světlem Pouto mlčí a Obraceč to obrátí: Zlomené pouto svítí. Mlčí jen se dvěma světly.':
    'With one light the Bond is dark and the Reverser reverses this: the Broken Bond is lit. It is dark only with two lights.',
  'Zlomené pouto je Pouto a za ním Obraceč. Kdy svítí Pouto?': 'The Broken Bond is the Bond with a Reverser after it. When is the Bond lit?',
  'Pouto svítí jen v řádku 1 1 a Obraceč to obrátí: Zlomené pouto mlčí jen tam, ve všech ostatních řádcích svítí. NAND = ¬(A ∧ B).':
    'The Bond is lit only in row 1 1 and the Reverser reverses this: the Broken Bond is dark only there and lit in all the other rows. NAND = ¬(A ∧ B).',
  'Jakou runu dostaneš, když za Výluku postavíš Obraceč?': 'Which rune do you get when you put a Reverser after the Exclusion?',
  'Rovnost (XNOR)': 'the Equality (XNOR)',
  'Zavřené rozcestí (NOR)': 'the Closed Crossroads (NOR)',
  'Zlomené pouto (NAND)': 'the Broken Bond (NAND)',
  'Výluku (XOR)': 'the Exclusion (XOR)',
  'Zavřené rozcestí je obrácené Rozcestí, svítí jen v řádku 0 0. Obrácená Výluka svítí i v řádku 1 1.':
    'The Closed Crossroads is the reversed Crossroads and is lit only in row 0 0. The reversed Exclusion is also lit in row 1 1.',
  'Zlomené pouto je obrácené Pouto, mlčí jen v řádku 1 1. Obrácená Výluka mlčí v řádcích 0 1 a 1 0.':
    'The Broken Bond is the reversed Bond and is dark only in row 1 1. The reversed Exclusion is dark in rows 0 1 and 1 0.',
  'Obraceč desku nenechá být. Kde Výluka svítila, v řádcích 0 1 a 1 0, lampa za Obracečem mlčí.':
    'The Reverser does not leave the tablet as it was. Where the Exclusion was lit, in rows 0 1 and 1 0, the lamp after the Reverser is dark.',
  'Obraceč obrátí každý řádek desky Výluky. Kdy pak lampa svítí?':
    'The Reverser reverses every row of the tablet of the Exclusion. When is the lamp lit then?',
  'Výluka svítí, když se vstupy liší. Obraceč to obrátí: lampa svítí, když jsou vstupy stejné. To je Rovnost, moderně XNOR = ¬(A ⊻ B).':
    'The Exclusion is lit when the inputs differ. The Reverser reverses this: the lamp is lit when the inputs are the same. That is the Equality, in modern terms XNOR = ¬(A ⊻ B).',
  'Rozcestí a za ním Obraceč. Který zápis to je?': 'The Crossroads and a Reverser after it. How do you write that?',
  'Tady se obrací jen vstup A, ještě před Rozcestím. To je větvení. V řetězu stojí Obraceč až za Rozcestím a obrací celý jeho výsledek.':
    'Here only input A is reversed, before it reaches the Crossroads. That is branching. In the chain, the Reverser stands after the Crossroads and reverses its whole result.',
  'Tady se obrací každý vstup zvlášť, ještě před Rozcestím. Obraceč za runou obrací až její výsledek.':
    'Here each input is reversed separately, before it reaches the Crossroads. A Reverser after a rune reverses only the result of the rune.',
  '∧ je Pouto, ¬(A ∧ B) je tedy Zlomené pouto. V tomhle řetězu je Rozcestí: ∨.':
    '∧ is the Bond, so ¬(A ∧ B) is the Broken Bond. This chain has the Crossroads: ∨.',
  'Obraceč stojí až za Rozcestím. Co obrací: jeden vstup, nebo výsledek celé runy?':
    'The Reverser stands after the Crossroads. What does it reverse: one input, or the result of the whole rune?',
  'Obraceč obrátí výsledek celého Rozcestí, proto ¬ stojí před závorkou: ¬(A ∨ B). To je Zavřené rozcestí, moderně NOR, „ani A, ani B“.':
    'The Reverser reverses the result of the whole Crossroads, so ¬ stands before the bracket: ¬(A ∨ B). That is the Closed Crossroads, in modern terms NOR, “neither A nor B”.',
  'Brána Zahrady': 'Gate of the Garden',
  'Bránu obrostly runy. Projde jen ten, kdo je zná a umí je skládat.': 'Runes have grown over the gate. Only those who know them and can combine them may pass.',
  'Tři zkoušky: deska, kameny a závoj.': 'Three trials: the tablet, the stones and the veil.',
  'Brána Zahrady se otevírá. Runy už mluví tvou řečí.': 'The Gate of the Garden is opening. The runes speak your language now.',
  'Na dveřích se rozsvítila čtvrtá strana glyfu. Hlubší síně Zahrady se probouzejí.':
    'The fourth side of the glyph has lit up on the door. The Deeper Halls of the Garden are waking.',
  'Deska': 'Tablet',
  'První zkouška: vyplň desku zákona podle obvodu. Lampa je pod závojem, výsledek slož z run.':
    'First trial: fill in the law tablet of the circuit. The lamp is under the veil, so work out the result from the runes.',
  'Pro každý řádek pusť v duchu světlo obvodem zleva doprava.': 'For each row, send light through the circuit in your mind, from left to right.',
  'Nejdřív urči, co vyjde z první runy, a teprve pak, co s tím udělá další.':
    'First find what comes out of the first rune, and only then what the next one does with it.',
  'První zkouška: deska zákona obvodu. Lampu jsem zahalil, dokud desku nepotvrdíš. Co k lampě doteče, slož z run.':
    'First trial: the law tablet of a circuit. I have veiled the lamp until you confirm. From the runes, work out what reaches it.',
  'Deska nesedí. Projdi ten řádek runou po runě.': 'The tablet does not match. Go through that row rune by rune.',
  'Deska sedí. Teď kameny.': 'The tablet matches. Now the stones.',
  'Kameny': 'Stones',
  'Druhá zkouška: osaď kameny tak, aby lampa svítila podle panelu Brána žádá.':
    'Second trial: fill the stones so that the lamp is lit as the panel “The gate demands” shows.',
  'Začni od lampy: kdy má svítit?': 'Start from the lamp: when should it be lit?',
  'Najdi runu s touhle deskou, nebo s deskou obrácenou, a za ni dej Obraceč.':
    'Find a rune with this tablet, or one with the reversed tablet and put a Reverser after it.',
  'Druhá zkouška: prázdné kameny.': 'Second trial: empty stones.',
  'Brána se nepohnula. Porovnej lampu s bránou řádek po řádku.': 'The gate did not move. Compare the lamp with the gate, row by row.',
  'Kameny drží. Zbývá závoj.': 'The stones hold. Only the veil is left.',
  'Závoj': 'Veil',
  'Třetí zkouška: poznej runu pod závojem.': 'Third trial: recognise the rune under the veil.',
  'Kdy lampa svítí? Najdi runu se stejnou deskou.': 'When is the lamp lit? Find the rune with the same tablet.',
  'Zlomené pouto a Zavřené rozcestí jsou obrácené Pouto a Rozcestí.':
    'The Broken Bond and the Closed Crossroads are the Bond and the Crossroads reversed.',
  'Třetí zkouška: závoj.': 'Third trial: the veil.',
  'Zrcadla': 'Mirrors',
  'Hlubší síně Zahrady. Tady se runy zrcadlí.': 'The Deeper Halls of the Garden. Here the runes have mirror images.',
  'Dva různé obvody, a přece možná totéž.': 'Two different circuits, and yet perhaps the same thing.',
  'Obrácené Pouto je totéž co Rozcestí obrácených vstupů. A naopak.':
    'The reversed Bond is the same as the Crossroads of reversed inputs. And the other way round.',
  'Moderní lidé tomu říkají De Morganovy zákony.': 'Modern people call this De Morgan\'s laws.',
  'Zrcadla bez jediného zbytečného kroku.': 'The mirrors without a single wasted step.',
  'První obvod': 'First Circuit',
  'Vyplň desku zákona pro Pouto s Obracečem. Lampa je pod závojem, výsledek slož z run.':
    'Fill in the law tablet for the Bond with a Reverser. The lamp is under the veil, so work out the result from the runes.',
  'Pro každý řádek: co vyjde z Pouta a co z toho udělá Obraceč?':
    'For each row: what comes out of the Bond, and what does the Reverser turn it into?',
  'Pouto svítí jen v řádku 1 1. Obraceč to obrátí.': 'The Bond is lit only in row 1 1. The Reverser reverses this.',
  'První obvod: Zlomené pouto.': 'The first circuit: the Broken Bond.',
  'Deska nesedí. Pusť světlo nejdřív Poutem, pak Obracečem.':
    'The tablet does not match. Send the light through the Bond first, then through the Reverser.',
  'Tuhle desku si zapamatuj.': 'Remember this tablet.',
  'Druhý obvod': 'Second Circuit',
  'A teď deska obvodu, kde se obrací každý vstup zvlášť. Lampa je zase pod závojem.':
    'And now the tablet of a circuit where each input is reversed separately. The lamp is under the veil again.',
  'Nejdřív obrať A i B, pak je pusť Rozcestím.': 'First reverse both A and B, then send them through the Crossroads.',
  'Rozcestí svítí, když svítí aspoň jeden z obrácených vstupů, tedy když aspoň jeden původní mlčí.':
    'The Crossroads is lit when at least one of the reversed inputs is lit, that is, when at least one of the original inputs is dark.',
  'Druhý obvod vypadá úplně jinak.': 'The second circuit looks completely different.',
  'Deska nesedí. Obrať každý vstup a pak Rozcestí.': 'The tablet does not match. Reverse each input first, then use the Crossroads.',
  'Stejná deska jako u prvního obvodu. Zrcadlo!': 'The same tablet as the first circuit. A mirror!',
  'Druhé zrcadlo': 'Second Mirror',
  'Zavřené rozcestí bez Rozcestí: osaď kameny tak, aby lampa svítila jen v řádku 0 0.':
    'The Closed Crossroads without a Crossroads: fill the stones so that the lamp is lit only in row 0 0.',
  'Zrcadlo platí i obráceně. Co když obrátíš oba vstupy?': 'The mirror works the other way round too. What if you reverse both inputs?',
  'Lampa má svítit, jen když oba vstupy mlčí, tedy když oba obrácené vstupy svítí. Která runa chce oba?':
    'The lamp should be lit only when both inputs are dark, that is, when both reversed inputs are lit. Which rune needs both?',
  'Druhé zrcadlo postavíš ty.': 'The second mirror is yours to build.',
  'Brána se nepohnula. Kdy mají svítit oba obrácené vstupy?': 'The gate did not move. When should both reversed inputs be lit?',
  'I druhé zrcadlo drží. Lampa nepozná, který obvod ji rozsvítil.': 'The second mirror holds, too. The lamp cannot tell which circuit lit it.',
  'Jak jinak zapíšeš ¬(A ∨ B)?': 'How else can you write ¬(A ∨ B)?',
  'Negace prohodí i runu: z Rozcestí se stane Pouto. ¬A ∨ ¬B je zrcadlo Zlomeného pouta, ¬(A ∧ B).':
    'Negation swaps the rune too: the Crossroads becomes the Bond. ¬A ∨ ¬B is the mirror of the Broken Bond, ¬(A ∧ B).',
  'Bez obrácených vstupů svítí jen v řádku 1 1. ¬(A ∨ B) svítí jen v řádku 0 0.':
    'Without reversed inputs it is lit only in row 1 1. ¬(A ∨ B) is lit only in row 0 0.',
  'Tady se obrací jen A. Negace celé závorky obrátí oba vstupy a prohodí runu.':
    'Here only A is reversed. Negating the whole bracket reverses both inputs and swaps the rune.',
  'Lampa svítí, jen když oba vstupy mlčí.': 'The lamp is lit only when both inputs are dark.',
  '¬(A ∨ B) = ¬A ∧ ¬B a ¬(A ∧ B) = ¬A ∨ ¬B. Negace prohodí Pouto s Rozcestím.':
    '¬(A ∨ B) = ¬A ∧ ¬B and ¬(A ∧ B) = ¬A ∨ ¬B. Negation swaps the Bond and the Crossroads.',
  '„Není pravda, že prší nebo fouká.“ Co to znamená?': '“It is not true that it is raining or windy.” What does this mean?',
  'neprší a nefouká': 'it is not raining and it is not windy',
  'neprší, nebo nefouká': 'it is not raining, or it is not windy',
  'prší a fouká': 'it is raining and it is windy',
  'prší, ale nefouká': 'it is raining but it is not windy',
  'Tak se rozloží „Není pravda, že prší a fouká“. Popřením se „nebo“ změní na „a“.':
    'That is the meaning of “It is not true that it is raining and windy”. Negation turns “or” into “and”.',
  'Když prší a fouká, věta „prší nebo fouká“ platí, a tak její popření neplatí.':
    'When it is raining and windy, the sentence “it is raining or windy” is true, so its negation is false.',
  'Když prší, věta „prší nebo fouká“ platí, a tak její popření neplatí.':
    'When it is raining, the sentence “it is raining or windy” is true, so its negation is false.',
  'Kdyby pršelo, nebo foukalo, věta by neplatila.': 'If it were raining or if it were windy, the sentence would be false.',
  'Podle De Morgana: ¬(prší ∨ fouká) = neprší ∧ nefouká.': 'By De Morgan\'s law: ¬(raining ∨ windy) = not raining ∧ not windy.',
  'Rovnost a Důsledek': 'Equality and Consequence',
  'Dvě runy, které znáš z matematiky, jen v kamenném šatu.': 'Two runes you know from mathematics, only dressed in stone.',
  'Rovnost svítí, když se vstupy shodují. Důsledek mlčí, jen když A platí a B ne.':
    'The Equality is lit when the inputs match. The Consequence is dark only when A is true and B is not.',
  'Lumenité je tesali jako ⇔ a ⇒.': 'The Lumenites carved them as ⇔ and ⇒.',
  'Vyzkoušej všechny čtyři kombinace. Kdy Rovnost pustí světlo?': 'Try all four combinations. When does the Equality let light through?',
  'Kdy asi svítí Rovnost?': 'When might the Equality be lit?',
  'Rovnost svítí, když jsou oba vstupy stejné. Teď Důsledek.': 'The Equality is lit when both inputs are the same. Now the Consequence.',
  'Vyzkoušej všechny čtyři kombinace. Kdy Důsledek zůstane tmavý?': 'Try all four combinations. When does the Consequence stay dark?',
  'Důsledek: když A, pak B.': 'The Consequence: if A, then B.',
  'Důsledek mlčel jen jednou. Teď desky.': 'The Consequence was dark only once. Now the tablets.',
  'Desky': 'Tablets',
  'Vyplň zpaměti desky obou run, lampa je pod závojem. Pak runy poznej podle desky.':
    'Fill in the tablets of both runes from memory; the lamp is under the veil. Then recognise the runes by their tablets.',
  'Kdy by neplatil slib „Když prší, je mokro“? A kdy svítila Rovnost?':
    'When would the promise “If it is raining, the ground is wet” be broken? And when was the Equality lit?',
  'Rovnost svítí, když se vstupy shodují. Důsledek mlčí jen v řádku 1 0: prší a mokro není.':
    'The Equality is lit when the inputs match. The Consequence is dark only in row 1 0: it is raining and the ground is not wet.',
  'Desky zákona Rovnosti a Důsledku. Lampa je pod závojem: piš, co víš ze zkoumání.':
    'The law tablets of the Equality and the Consequence. The lamp is under the veil: write what you learned by exploring.',
  'Obě desky sedí, i se zahalenou lampou.': 'Both tablets are right, even with the lamp under the veil.',
  'Deska nesedí. Kdy runa svítí?': 'The tablet does not match. When is the rune lit?',
  'Kdy neplatí důsledek „Když prší, je mokro“?': 'When is the Consequence “If it is raining, the ground is wet” false?',
  'prší a není mokro': 'it is raining and the ground is not wet',
  'neprší a je mokro': 'it is not raining and the ground is wet',
  'neprší a není mokro': 'it is not raining and the ground is not wet',
  'prší a je mokro': 'it is raining and the ground is wet',
  'Když neprší, slib nic neříká. Mokro může být i z jiného důvodu, třeba po kropení. Porušit slib jde, jen když prší a mokro není.':
    'When it is not raining, the promise says nothing. The ground may be wet for another reason, such as a sprinkler. The promise is broken only when it is raining and the ground is not wet.',
  'Když neprší, slib nic neříká, a tak platí. Porušit ho jde, jen když prší a mokro není.':
    'When it is not raining, the promise says nothing, so it holds. It is broken only when it is raining and the ground is not wet.',
  'Přesně tohle slib slibuje: prší a je mokro. Důsledek tu svítí.':
    'This is exactly what the promise says: it is raining and the ground is wet. The Consequence is lit here.',
  'Důsledek mlčí jen v jediném řádku desky.': 'The Consequence is dark in just one row of the tablet.',
  'A ⇒ B neplatí jen tehdy, když A platí a B ne. Když neprší, slib nikdo neporušil, ať je mokro, nebo ne.':
    'A ⇒ B is false only when A is true and B is not. When it is not raining, the promise is not broken, whether the ground is wet or not.',
  'Rovnost dává přesně obrácenou desku než…': 'The tablet of the Equality is exactly the reversed tablet of the…',
  'Obrácené Pouto je Zlomené pouto: mlčí jen v řádku 1 1. Rovnost mlčí v řádcích 0 1 a 1 0.':
    'The reversed Bond is the Broken Bond: it is dark only in row 1 1. The Equality is dark in rows 0 1 and 1 0.',
  'Obrácené Rozcestí je Zavřené rozcestí: svítí jen v řádku 0 0. Rovnost svítí i v řádku 1 1.':
    'The reversed Crossroads is the Closed Crossroads: it is lit only in row 0 0. The Equality is also lit in row 1 1.',
  'Obraceč má jediný vstup a desku se dvěma řádky. Rovnost má dva vstupy a čtyři řádky.':
    'The Reverser has a single input and a tablet with two rows. The Equality has two inputs and four rows.',
  'Kdy svítí runa, která chce právě jedno světlo?': 'One rune needs exactly one light. When is it lit?',
  'Výluka svítí, když se vstupy liší, Rovnost, když se shodují. A ⇔ B = ¬(A ⊻ B).':
    'The Exclusion is lit when the inputs differ, the Equality when they match. A ⇔ B = ¬(A ⊻ B).',
  'Hlas většiny': 'Voice of the Majority',
  'Tři strážci hlasují a brána poslechne většinu.': 'Three guards vote and the gate obeys the majority.',
  'Hlas většiny svítí, když svítí aspoň dva ze tří vstupů.': 'The Voice of the Majority is lit when at least two of the three inputs are lit.',
  'Hlas většiny jde složit z Pout u dvojic vstupů a Rozcestí za nimi. Funguje to i obráceně: Rozcestí u dvojic a za nimi Pouta.':
    'You can build it with the Bond on each pair of inputs, then the Crossroads. Or the other way round: the Crossroads on each pair, then the Bond.',
  'Tři vstupy, osm kombinací. Vyzkoušej je všechny.': 'Three inputs, eight combinations. Try them all.',
  'Kombinací je osm. Zkus všechny a sleduj, kdy lampa svítí.': 'There are eight combinations. Try them all and watch when the lamp is lit.',
  'Nevracej se ke kombinaci, kterou už máš. Projdi čtyři kombinace A a B, přepni C a projdi je pozpátku.':
    'Do not go back to a combination you already have. Go through the four combinations of A and B, flip C, then go through them backwards.',
  'Tři strážci: A, B a C.': 'Three guards: A, B and C.',
  'Polovina kombinací.': 'Half of the combinations.',
  'Ještě jedna.': 'One more.',
  'Lampa svítila, kdykoli svítily aspoň dva. Teď ten obvod sestavíš z run.':
    'The lamp was lit whenever at least two inputs were lit. Now build that circuit from runes.',
  'Stavba': 'Construction',
  'Osaď pět kamenů Pouty a Rozcestími tak, aby lampa poslouchala většinu.':
    'Fill the five stones with the Bond and the Crossroads so that the lamp obeys the majority.',
  'Většina znamená: svítí A a B, nebo A a C, nebo B a C.': 'Majority means: A and B are lit, or A and C, or B and C.',
  'Levé kameny hlídají dvojice vstupů, pravé je slévají dohromady.':
    'The stones on the left watch the pairs of inputs, those on the right merge them together.',
  'Pět kamenů, dvě runy. Hlas většiny je na tobě.': 'Five stones, two runes. The Voice of the Majority is up to you.',
  'Brána se nepohnula. Které dvojice musí svítit obě?': 'The gate did not move. Which inputs must be lit together, as a pair?',
  'Většina rozhodla a brána poslechla.': 'The majority has decided, and the gate obeys.',
  'V kolika řádcích desky svítí Hlas většiny se třemi vstupy?': 'With three inputs, in how many rows of the tablet is the Voice of the Majority lit?',
  'Řádky s právě dvěma světly jsou tři: 011, 101 a 110. Aspoň dva vstupy svítí ale i v řádku 111.':
    'There are three rows with exactly two lights: 011, 101 and 110. But at least two inputs are lit in row 111 too.',
  'Dva vstupy potřebuje většina, to ale není počet řádků. Řádků, kde svítí aspoň dva vstupy, je víc.':
    'Two is the number of inputs a majority needs, not the number of rows. There are more rows where at least two inputs are lit.',
  'V sedmi řádcích svítí aspoň jeden vstup, tak často svítí Rozcestí. Většina chce aspoň dva.':
    'At least one input is lit in seven rows, and that is how often the Crossroads is lit. A majority needs at least two.',
  'Spočítej řádky, kde svítí aspoň dva vstupy.': 'Count the rows where at least two inputs are lit.',
  'Aspoň dva svítí v řádcích 011, 101, 110 a 111, tedy ve čtyřech z osmi.':
    'At least two are lit in rows 011, 101, 110 and 111, that is, in four of the eight.',
  'Prapečeť': 'The Primal Seal',
  'Máš jen Zlomená pouta. Natoč točité kameny u jejich vstupů tak, aby lampa svítila podle panelu Brána žádá.':
    'You have only Broken Bonds. Turn the turning stones at their inputs so that the lamp is lit as the panel “The gate demands” shows.',
  'Točité kameny vybírají, odkud do runy teče světlo. Co udělá Zlomené pouto, když dostane na oba vstupy totéž světlo?':
    'The turning stones choose where each rune gets its light from. What does a Broken Bond do when both its inputs get the same light?',
  'Zlomené pouto se stejným světlem na obou vstupech je Obraceč. Obraceč za Zlomeným poutem dá Pouto. Rozcestí je Zlomené pouto obrácených vstupů.':
    'A Broken Bond with the same light on both inputs is a Reverser. A Reverser after a Broken Bond gives the Bond. The Crossroads is a Broken Bond of reversed inputs.',
  'Jde z jediné runy postavit všechny ostatní? Lumenité tvrdili, že ano.': 'Can a single rune build all the others? The Lumenites claimed it could.',
  'Tady máš jen Zlomená pouta. Kolečka u jejich vstupů jsou točité kameny: vybírají, odkud do runy teče světlo, a dotek kámen pootočí.':
    'You have only Broken Bonds here. The circles at their inputs are turning stones: they choose where the light comes from. Touch one to turn it.',
  'Zlomené pouto se dvěma stejnými světly je Obraceč.': 'A Broken Bond with two identical lights is a Reverser.',
  'Obraceč za Zlomeným poutem: zase Pouto.': 'A Reverser after a Broken Bond: the Bond again.',
  'Brána se nepohnula. Odkud teče světlo do každé runy?': 'The gate did not move. Where does each rune get its light from?',
  'Obraceč, Pouto i Rozcestí z jediné runy.': 'The Reverser, the Bond and the Crossroads, all from a single rune.',
  'Ze Zlomeného pouta jde postavit každá runa.': 'Every rune can be built from the Broken Bond.',
  'Proto mu Lumenité říkali Prapečeť.': 'That is why the Lumenites called it the Primal Seal.',
  'Kolik Zlomených pout potřebuješ na Obraceč?': 'How many Broken Bonds do you need for a Reverser?',
  'jedno': 'one',
  'dvě': 'two',
  'tři': 'three',
  'žádné, nejde to': 'none, it cannot be done',
  'Dvě Zlomená pouta potřebuje Pouto: Zlomené pouto a za ním Obraceč. Obraceči stačí jedno.':
    'It is the Bond that needs two Broken Bonds: a Broken Bond and a Reverser after it. A Reverser needs only one.',
  'Tři potřebuje Rozcestí: dvě obrátí vstupy a třetí je spojí. Obraceči stačí jedno.':
    'It is the Crossroads that needs three: two reverse the inputs and the third joins them. A Reverser needs only one.',
  'Jde. Zlomené pouto se stejným světlem na obou vstupech mlčí, jen když to světlo svítí. To je Obraceč.':
    'It can be done. Connect both inputs to the same source: the Broken Bond is dark only when that source is lit. That is a Reverser.',
  'Co udělá NAND, když do obou vstupů pustíš totéž světlo?': 'What does NAND do when you send the same light into both inputs?',
  'NAND(A, A) = ¬(A ∧ A) = ¬A. Stačí jedno.': 'NAND(A, A) = ¬(A ∧ A) = ¬A. One is enough.',
  'Proč je Zlomené pouto (NAND) zvláštní?': 'Why is the Broken Bond (NAND) special?',
  'dá se z něj postavit každá jiná runa': 'you can build every other rune from it',
  'dá se z něj postavit jen Obraceč a Pouto': 'you can build only the Reverser and the Bond from it',
  'jedno Zlomené pouto nahradí kteroukoli runu': 'a single Broken Bond can replace any rune',
  'jako jediné mlčí se dvěma světly': 'it is the only rune that is dark with two lights',
  'Ze Zlomených pout šlo postavit i Rozcestí: Zlomené pouto obrácených vstupů. A z Obraceče, Pouta a Rozcestí se dá složit každá runa.':
    'You built the Crossroads from Broken Bonds too: a Broken Bond of reversed inputs. And from the Reverser, the Bond and the Crossroads you can make every rune.',
  'Jedno Zlomené pouto dá jen Obraceč. Na Pouto byla potřeba dvě a na Rozcestí tři.':
    'A single Broken Bond gives only a Reverser. The Bond took two and the Crossroads three.',
  'Se dvěma světly mlčí i Výluka a Zavřené rozcestí. Zvláštní je Zlomené pouto tím, co se z něj dá postavit.':
    'The Exclusion and the Closed Crossroads are dark with two lights as well. The Broken Bond is special for what can be built from it.',
  'Co všechno z něj teď umíš sestavit?': 'What can you build from it by now?',
  'NAND je univerzální: z NOT, AND a OR, které z něj jdou sestavit, se dá složit jakýkoli obvod.':
    'NAND is universal: it can build NOT, AND and OR, and any circuit can be made from those.',
  'Masky': 'Masks',
  'Nech svítit jen pravou čtveřici.': 'Keep only the right quartet lit.',
  'Maska zůstala, nápis je nový. Nech svítit jen pravou čtveřici.': 'The mask has stayed, the inscription is new. Keep only the right quartet lit.',
  'Nech svítit jen ta světla, která žádá oltář.': 'Keep only the lights the altar demands.',
  'Rozsviť celou levou čtveřici.': 'Light the whole left quartet.',
  'Přidej světla, která žádá oltář. Svítící zůstanou.': 'Add the lights the altar demands. Those already lit will stay.',
  'Převrať všechny krystaly.': 'Reverse every crystal.',
  'Přepni jen ty krystaly, které se mají změnit.': 'Flip only the crystals that need to change.',
  'Runa skládá nápis s maskou krystal po krystalu. Rozsviť masku tak, aby výsledek vypadal, jak žádá oltář.':
    'The rune joins the inscription with the mask, crystal by crystal. Light the mask so that the result looks as the altar demands.',
  'Porovnej výsledek s cílem krystal po krystalu. Co udělá runa, když maska svítí, a co, když mlčí?':
    'Compare the result with the goal, crystal by crystal. What does the rune do where the mask is lit, and what does it do where the mask is dark?',
  'Pouto: kde maska mlčí, výsledek zhasne. Rozcestí: kde maska svítí, výsledek se rozsvítí. Výluka: kde maska svítí, krystal se přepne.':
    'The Bond: where the mask is dark, the result goes dark. The Crossroads: where the mask is lit, the result lights up. The Exclusion: where the mask is lit, the crystal flips.',
  'Lumenité nepřepínali krystaly po jednom, ale všech osm naráz.': 'The Lumenites did not flip crystals one by one, but all eight at once.',
  'Maska řekne runě, kde má zasáhnout.': 'The mask tells the rune where to act.',
  'Maska 0000 1111 vybere pravou čtveřici z každého nápisu.': 'The mask 0000 1111 selects the right quartet of any inscription.',
  'Pouto vybírá: kde maska mlčí, světlo zhasne.': 'The Bond selects: where the mask is dark, the light goes out.',
  'Rozcestí rozsvěcí: kde maska svítí, je světlo.': 'The Crossroads adds light: where the mask is lit, there is light.',
  'Výluka přepíná. Šest masek, tři runy.': 'The Exclusion flips. Six masks, three runes.',
  'Pouto s maskou vybírá, Rozcestí rozsvěcí, Výluka přepíná.': 'With a mask, the Bond selects, the Crossroads adds light and the Exclusion flips.',
  'Moderní stroje tak pracují s bajty: AND, OR a XOR s maskou.': 'Modern machines work with bytes this way: AND, OR and XOR with a mask.',
  'Ani jeden zbytečný krystal masky.': 'Not one wasted crystal in the masks.',
  'Jakou maskou zhasneš levou čtveřici a pravou necháš, jak je?': 'Which mask puts out the left quartet and leaves the right one as it is?',
  'AND s 0000 1111': 'AND with 0000 1111',
  'OR s 0000 1111': 'OR with 0000 1111',
  'XOR s 1111 0000': 'XOR with 1111 0000',
  'AND s 1111 0000': 'AND with 1111 0000',
  'Rozcestí nezhasíná, jen rozsvěcí. Pravou čtveřici by celou rozsvítilo a levou nechalo, jak je.':
    'The Crossroads puts nothing out, it only adds light. It would light the whole right quartet and leave the left one as it is.',
  'Výluka levou čtveřici přepne: zhasne jen to, co svítilo, a rozsvítí, co mlčelo.':
    'The Exclusion flips the left quartet: it puts out only what was lit, and lights what was dark.',
  'Obráceně. Pouto nechá světlo jen tam, kde maska svítí, takže tahle maska nechá levou čtveřici a zhasne pravou.':
    'It is the other way round. The Bond keeps light only where the mask is lit, so this mask keeps the left quartet and puts out the right one.',
  'Kde má světlo zůstat, musí maska svítit. Kde má zhasnout, musí mlčet.':
    'Where the light should stay, the mask must be lit. Where it should go out, the mask must be dark.',
  'AND s 0000 1111 nechá pravou čtveřici beze změny a levou zhasne.':
    'AND with 0000 1111 leaves the right quartet unchanged and puts out the left one.',
  'Co udělá XOR s maskou 1111 1111?': 'What does XOR with the mask 1111 1111 do?',
  'převrátí všechny krystaly': 'it reverses every crystal',
  'rozsvítí všechny krystaly': 'it lights every crystal',
  'zhasne všechny krystaly': 'it puts out every crystal',
  'nezmění žádný krystal': 'it changes no crystal',
  'Všechny rozsvítí Rozcestí (OR) s maskou samých jedniček. Výluka krystal, který svítil, zhasne.':
    'It is the Crossroads (OR) with a mask of all ones that lights every crystal. The Exclusion puts out a crystal that was lit.',
  'Zhasnou jen krystaly, které svítily. Ty, které mlčely, se rozsvítí.': 'Only the crystals that were lit go out. Those that were dark light up.',
  'Nic nezmění maska samých nul. Výluka přepne každý krystal, kde maska svítí.':
    'It is a mask of all zeros that changes nothing. The Exclusion flips every crystal where the mask is lit.',
  'Výluka přepne každý krystal, kde maska svítí.': 'The Exclusion flips every crystal where the mask is lit.',
  'XOR s jedničkou krystal přepne. S maskou samých jedniček se převrátí všech osm krystalů, jako by na každém krystalu stál Obraceč.':
    'XOR with a one flips the crystal. A mask of all ones reverses all eight crystals, as if a Reverser stood on each of them.',
  'Tajná řeč': 'Secret Speech',
  'Lumenité psali tajně: každé písmeno přepnuli klíčem. Nastav masku na klíč.':
    'The Lumenites wrote in secret: they flipped every letter with a key. Set the mask to the key.',
  'Klíč je v panelu Klíč. Rozsviť masku přesně podle něj. Klíč druhé zprávy neznáš: porovnej šifru s písmenem E krystal po krystalu.':
    'The key is in the panel “Key”. Light the mask exactly like it. You do not know the key to the second message: compare the cipher with the letter E, crystal by crystal.',
  'Výluka s klíčem písmeno zašifruje a stejný klíč ho vrátí. Neznámý klíč svítí právě tam, kde se šifra a písmeno E liší.':
    'The Exclusion with a key encrypts a letter, and the same key brings it back. The unknown key is lit exactly where the cipher and the letter E differ.',
  'Tady si Lumenité posílali zprávy, které nikdo jiný nepřečetl.': 'Here the Lumenites sent each other messages that no one else could read.',
  'Nejdřív jedno písmeno zašifruj.': 'First, encrypt one letter.',
  'Písmeno je k nepoznání. Klíč nechám v masce. Sleduj, co udělá se zprávou.':
    'The letter is beyond recognition. I will leave the key in the mask. Watch what it does to the message.',
  'E. Stejný klíč, který písmeno zamkl, ho zase odemkl.': 'E. The same key that locked the letter has unlocked it again.',
  'E, C, H, O. To jsem já. Tak mě Lumenité pojmenovali.': 'E, C, H, O. That is me. That is what the Lumenites named me.',
  'Klíč je venku a zůstane v masce. Sleduj zbytek zprávy.': 'The key is out, and it will stay in the mask. Watch the rest of the message.',
  'Jedno známé písmeno prozradilo klíč a klíč celou zprávu: EXIL. Lumenité zmizeli. Tohle slovo po nich zůstalo.':
    'One known letter gave away the key, and the key the whole message: EXILE. The Lumenites vanished. This word remained.',
  'Výluka s klíčem šifruje a stejný klíč šifru zase odemkne.': 'The Exclusion with a key encrypts, and the same key unlocks the cipher again.',
  'Písmena jsou jen čísla: E je 69, tedy 0100 0101.': 'Letters are only numbers: E is 69, that is, 0100 0101.',
  'Oba klíče napoprvé.': 'Both keys on the first try.',
  'Zprávu přepneš klíčem (XOR) a pak ji přepneš stejným klíčem znovu. Co dostaneš?':
    'You flip a message with a key (XOR), and then you flip it with the same key again. What do you get?',
  'původní zprávu': 'the original message',
  'samé stíny': 'nothing but shadows',
  'klíč': 'the key',
  'převrácenou zprávu': 'the message with every crystal reversed',
  'Samé stíny dá zpráva přepnutá sama sebou. Tady se dvakrát přidá klíč a jeho dvě přepnutí se vyruší.':
    'You get nothing but shadows when a message is flipped with itself. Here the key is applied twice, and its two flips cancel out.',
  'Klíč vyjde, když se šifra přepne původní zprávou. Tak se hledal klíč druhé zprávy.':
    'You get the key when the cipher is flipped with the original message. That is how the key to the second message was found.',
  'Převrácenou zprávu dá maska samých jedniček. Klíč přepne jen některé krystaly a druhé přepnutí je vrátí.':
    'It takes a mask of all ones to reverse every crystal. The key flips only some of them, and the second flip turns them back.',
  'Co udělá dvakrát přepnutý krystal?': 'What happens to a crystal that is flipped twice?',
  'Každý krystal přepnutý dvakrát je zpátky: (Z ⊻ K) ⊻ K = Z. Proto se XOR hodí na šifry.':
    'Every crystal flipped twice is back where it started: (M ⊻ K) ⊻ K = M, with message M and key K. That is why XOR is good for ciphers.',
  'Méně je víc': 'Less Is More',
  'Lumenité postavili obvod z několika run. Nahraď ho jedinou runou se stejnou deskou.':
    'The Lumenites built a circuit from several runes. Replace it with a single rune that has the same tablet.',
  'Panel Brána žádá ukáže desku až po první Zkoušce. Do té doby pusť v duchu světlo starým obvodem, kombinaci po kombinaci: kdy lampa svítí?':
    'The panel “The gate demands” shows the tablet only after the first Trial. Until then, send light through the old circuit in your mind, combination by combination: when is the lamp lit?',
  'Najdi runu se stejnou deskou. Pomůžou zrcadla: obrácené vstupy a obrácený výstup prohodí Pouto s Rozcestím.':
    'Find the rune with the same tablet. Mirrors will help: reversed inputs together with a reversed output swap the Bond and the Crossroads.',
  'Staré obvody Lumenitů byly zbytečně dlouhé.': 'The old circuits of the Lumenites were longer than they had to be.',
  'Kde stačí jedna runa, nestav čtyři.': 'Where one rune is enough, do not build four.',
  'Desku brány uvidíš až po první Zkoušce.': 'You will see the tablet of the gate only after the first Trial.',
  'Celý obvod, a přitom stačila jediná runa.': 'A whole circuit, and yet a single rune was enough.',
  'Brána se nepohnula. Porovnej desku runy s deskou brány.': 'The gate did not move. Compare the tablet of the rune with the tablet of the gate.',
  'Všechny obvody zkrácené.': 'All the circuits are shorter now.',
  'Dva obvody se stejnou deskou dělají totéž. Ten kratší je lepší.':
    'Two circuits with the same tablet do the same thing. The shorter one is better.',
  'Tak inženýři zjednodušují čipy.': 'This is how engineers simplify chips.',
  'Každá runa napoprvé.': 'Every rune on the first try.',
  'Kdy smíš starý obvod nahradit jedinou runou?': 'When can you replace the old circuit with a single rune?',
  'když mají obě stejnou desku zákona': 'when both have the same law tablet',
  'když mají obě stejný počet vstupů': 'when both have the same number of inputs',
  'když runa svítí ve stejném počtu řádků': 'when the rune is lit in the same number of rows',
  'když je ta runa ve starém obvodu': 'when that rune is part of the old circuit',
  'Dva vstupy mají Pouto i Rozcestí, a přesto dělají něco jiného. Musí sedět deska.':
    'The Bond and the Crossroads both have two inputs, and yet they do different things. The tablet must match.',
  'Pouto i Zavřené rozcestí svítí v jediném řádku, každé ale v jiném. Musí sedět každý řádek.':
    'The Bond and the Closed Crossroads are both lit in a single row, but each in a different one. Every row must match.',
  'Obvod z Pouta a Obracečů může dělat totéž co Rozcestí. Rozhoduje deska, ne runy uvnitř.':
    'A circuit made of the Bond and Reversers can do the same thing as the Crossroads. The tablet decides, not the runes inside.',
  'Co musí mít dva obvody stejné, aby dělaly totéž?': 'What must two circuits have in common to do the same thing?',
  'Dva obvody se stejnou deskou zákona dělají totéž, ať je uvnitř cokoli. Kratší je lepší: méně hradel znamená menší, rychlejší a levnější čip.':
    'Two circuits with the same law tablet do the same thing, whatever is inside. The shorter one is better: fewer logic gates mean a smaller, faster and cheaper chip.',
  'Starý obvod je (A ∨ B) ∧ ¬(A ∧ B). Kterou jedinou runou ho nahradíš?': 'The old circuit is (A ∨ B) ∧ ¬(A ∧ B). Which single rune can replace it?',
  'Výlukou (XOR)': 'the Exclusion (XOR)',
  'Rozcestím (OR)': 'the Crossroads (OR)',
  'Zlomeným poutem (NAND)': 'the Broken Bond (NAND)',
  'Rovností (XNOR)': 'the Equality (XNOR)',
  'V řádku 1 1 Rozcestí svítí. Obvod tam ale mlčí: ¬(A ∧ B) dá stín a poslední Pouto lampu zhasne.':
    'In row 1 1 the Crossroads is lit. But the circuit is dark there: ¬(A ∧ B) gives shadow and the last Bond puts out the lamp.',
  'V řádku 0 0 Zlomené pouto svítí. Obvod tam ale mlčí: A ∨ B dá stín a poslední Pouto lampu nerozsvítí.':
    'In row 0 0 the Broken Bond is lit. But the circuit is dark there: A ∨ B gives shadow and the last Bond does not light the lamp.',
  'Rovnost svítí, když jsou vstupy stejné. Tenhle obvod svítí, když se liší: v řádcích 0 1 a 1 0.':
    'The Equality is lit when the inputs are the same. This circuit is lit when they differ: in rows 0 1 and 1 0.',
  'Spočítej desku řádek po řádku: co dá A ∨ B, co ¬(A ∧ B) a co z toho udělá poslední Pouto?':
    'Work out the tablet row by row: what does A ∨ B give, what does ¬(A ∧ B) give, and what does the last Bond make of them?',
  'Obvod svítí, když svítí aspoň jeden vstup, ale ne oba: v řádcích 0 1 a 1 0. To je deska Výluky: (A ∨ B) ∧ ¬(A ∧ B) = A ⊻ B. Čtyři runy nahradí jediná.':
    'The circuit is lit when at least one input is lit, but not both: in rows 0 1 and 1 0. That is the tablet of the Exclusion: (A ∨ B) ∧ ¬(A ∧ B) = A ⊻ B. One rune replaces four.',
  'Velká brána Zahrady': 'Great Gate of the Garden',
  'Za touhle bránou už runy nemají tajemství. Prošli jí jen ti nejzvídavější z Lumenitů.':
    'Beyond this gate the runes have no more secrets. Only the most curious of the Lumenites ever passed through it.',
  'Tři zkoušky: závoj, Prapečeť a maska.': 'Three trials: the veil, the Primal Seal and the mask.',
  'Velká brána Zahrady se otevírá. Na dveřích svítí celý glyf.': 'The Great Gate of the Garden is opening. The whole glyph is lit on the door.',
  'Znáš všechny runy, umíš je zrcadlit, stavět z jediné a pouštět na všech osm krystalů naráz.':
    'You know all the runes. You can mirror them, build them from a single one and use them on all eight crystals at once.',
  'První zkouška: poznej runu pod závojem.': 'First trial: recognise the rune under the veil.',
  'Důsledek mlčí jen v řádku 1 0. Zlomené pouto, Zavřené rozcestí a Rovnost mají obrácené desky Pouta, Rozcestí a Výluky.':
    'The Consequence is dark only in row 1 0. The Broken Bond, the Closed Crossroads and the Equality have the reversed tablets of the Bond, the Crossroads and the Exclusion.',
  'První zkouška: závoj.': 'First trial: the veil.',
  'Runy poznáváš. Teď Prapečeť.': 'You recognise the runes. Now the Primal Seal.',
  'Druhá zkouška: postav runu jen ze Zlomených pout.': 'Second trial: build a rune from Broken Bonds alone.',
  'Točité kameny vybírají, odkud do runy teče světlo.': 'The turning stones choose where each rune gets its light from.',
  'Zlomené pouto se dvěma stejnými světly je Obraceč. Pouto je Zlomené pouto a Obraceč, Rozcestí je Zlomené pouto obrácených vstupů.':
    'A Broken Bond with two identical lights is a Reverser. The Bond is a Broken Bond and a Reverser, the Crossroads is a Broken Bond of reversed inputs.',
  'Druhá zkouška: jen Zlomená pouta.': 'Second trial: only Broken Bonds.',
  'Prapečeť poslechla. Zbývá maska.': 'The Primal Seal obeyed. Only the mask is left.',
  'Třetí zkouška: rozsviť masku tak, aby výsledek vypadal, jak žádá oltář.':
    'Third trial: light the mask so that the result looks as the altar demands.',
  'Porovnej výsledek s cílem krystal po krystalu.': 'Compare the result with the goal, crystal by crystal.',
  'Pouto vybírá, Rozcestí rozsvěcí, Výluka přepíná.': 'The Bond selects, the Crossroads adds light, the Exclusion flips.',
  'Třetí zkouška: maska.': 'Third trial: the mask.',
  'Zahrada Bran': 'Garden of Gates',
  'Logika': 'Logic',
  'Schody vyvedou do zahrady kamenných bran. Runa v každé z nich rozhoduje, kudy světlo projde.':
    'The stairs lead out into a garden of stone gates. The rune in each gate decides which way the light may go.',
  'Runy Obraceč, Pouto, Rozcestí a Výluka, deska zákona a první obvody z run.':
    'The runes Reverser, Bond, Crossroads and Exclusion, the law tablet and the first circuits made of runes.',
  // content/generators3.ts
  'Každým dotekem přepni jeden vstup a sleduj lampu.': 'With each touch, flip one input and watch the lamp.',
  'Kombinace jsou čtyři: oba stín, jen A, oba světlo, jen B. V tomhle pořadí stačí tři doteky.':
    'There are four combinations: both dark, only A lit, both lit, only B lit. In this order, three touches are enough.',
  'Začni od brány: ve kterém řádku má lampa jiný stav než ve zbylých třech?':
    'Start from the gate: in which row should the lamp differ from the other three?',
  'Má lampa svítit jen v jednom řádku? Spoj cesty Poutem a obrať vstup, který v tom řádku mlčí. Má mlčet jen v jednom řádku? Spoj cesty Rozcestím a obrať vstup, který v tom řádku svítí.':
    'Should the lamp be lit in only one row? Join the paths with the Bond and reverse the input that is dark in that row. Should it be dark in only one row? Join the paths with the Crossroads and reverse the input that is lit in that row.',
  'Tohle je větvení: jeden vstup se obrátí, než se cesty sejdou. Vyzkoušej všechny čtyři kombinace. Kdy lampa svítí?':
    'This is branching: one input is reversed before the paths meet. Try all four combinations. When is the lamp lit?',
  'EXIL': 'EXILE',
  'Zašifruj první písmeno: nastav masku na klíč.': 'Encrypt the first letter: set the mask to the key.',
  'Klíč zůstal v masce. Co udělá se šifrou?': 'The key has stayed in the mask. What will it do to the cipher?',
  'Druhá zpráva má jiný klíč, který neznáš. Víš jen, že začíná písmenem E (0100 0101). Najdi klíč.':
    'The second message has a different key, which you do not know. You know only that it begins with the letter E (0100 0101). Find the key.',
  'Nalezený klíč zůstal v masce. Co udělá se zbytkem zprávy?':
    'The key you found has stayed in the mask. What will it do to the rest of the message?',
};
