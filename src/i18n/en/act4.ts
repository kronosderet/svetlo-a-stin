/** Anglický slovník: Patro IV a stroje. Klíč je česká věta z kódu, pravidla a slovníček v docs/PREKLAD.md. */
export const ACT4: Record<string, string> = {
  // content/act4.ts
  'Stroj, který počítá': 'The Machine That Counts',
  'lampy': 'lamps',
  'Přepínej krystaly A a B a sleduj obě lampy. Vyzkoušej všechny čtyři kombinace.':
    'Flip crystals A and B and watch both lamps. Try all four combinations.',
  'Každým dotekem přepni jeden krystal a podívej se na obě lampy.': 'With each touch, flip one crystal and look at both lamps.',
  'Kombinace jsou čtyři: nic, jen A, jen B, obojí. Lampy mají váhy 2 a 1.':
    'There are four combinations: none, only A, only B, both. The lamps have weights 2 and 1.',
  'Hlubina Strojů. Lumenité tu z run skládali stroje. Největší z nich, Srdce Observatoře, mlčí.':
    'Depths of Machines. Here the Lumenites built machines from runes. The greatest, the Heart of the Observatory, is silent.',
  'Hotový stroj pak zabalili do jediného kamene. Říkali tomu {{abstrakce|soucastka}}.':
    'Then they wrapped each finished machine into a single stone. They called it {{abstraction|soucastka}}.',
  'Tenhle má dvě lampy s vahami 2 a 1. Co asi dělá?': 'This one has two lamps with weights 2 and 1. What might it do?',
  'Lampy ukazují číslo. Jaké, to řeknou váhy pod nimi.': 'The lamps show a number. The weights below them tell you which.',
  'Lampy pokaždé ukážou, kolik krystalů svítí.': 'Each time, the lamps show how many crystals are lit.',
  'Stroj sčítá. 1 + 1 = 10, jako v Síni Počtářů.': 'The machine adds. 1 + 1 = 10, just like in the Hall of Reckoners.',
  'Runy umí počítat. Tady dole z nich poskládáš celé stroje.': 'Runes can count. Down here you will build whole machines from them.',
  'Bez jediného zbytečného doteku.': 'Without a single wasted touch.',
  'Malý počtář': 'The Little Reckoner',
  'Teď jsou prázdné oba kameny. Vlož do nich runy tak, aby lampy ukázaly součet A + B. Pak spusť Zkoušku.':
    'Now both stones are empty. Put runes in them so that the lamps show the sum A + B. Then run the Trial.',
  'Vlož do prázdného kamene runu tak, aby lampy ukázaly součet A + B. Pak spusť Zkoušku.':
    'Put a rune in the empty stone so that the lamps show the sum A + B. Then run the Trial.',
  'Dotýkej se prázdného kamene: runy se v něm střídají. Přepínej A a B a sleduj lampy.':
    'Touch the empty stone: each touch brings another rune. Flip A and B and watch the lamps.',
  'Lampa 1 je nižší řád součtu: svítí, když svítí právě jeden krystal. Lampa 2 je přenos: svítí jen u 1 + 1.':
    'Lamp 1 is the lower digit of the sum: it is lit when exactly one crystal is lit. Lamp 2 is the carry: it is lit only for 1 + 1.',
  'Teď stroj sestavíš z run.': 'Now you will build the machine from runes.',
  'Která runa dá nižší řád součtu? Vzpomeň na Zahradu.': 'Which rune gives the lower digit of the sum? Think back to the Garden.',
  'Výluka (XOR). Nižší řád je 1, jen když svítí právě jedno světlo.': 'The Exclusion (XOR). The lower digit is 1 only when exactly one light shines.',
  'Pouto (AND) dá přenos, Výluka (XOR) nižší řád.': 'The Bond (AND) gives the carry, the Exclusion (XOR) the lower digit.',
  'Lampy neukazují součet. Přepni krystaly podle desky a porovnej.':
    'The lamps do not show the sum. Set the crystals as the tablet says and compare.',
  'Dvě runy a stroj umí sčítat.': 'Two runes, and the machine can add.',
  'Výluka (XOR) a Pouto (AND) spolu sečtou dvě světla.': 'The Exclusion (XOR) and the Bond (AND) together add two lights.',
  'Moderní jméno je poloviční sčítačka.': 'Its modern name is the half adder.',
  'Oba stroje napoprvé.': 'Both machines on the first try.',
  'Proč na nižší řád součtu nestačí Rozcestí?': 'Why is the Crossroads not enough for the lower digit of the sum?',
  'U 1 + 1 by svítilo, dole má být 0': 'For 1 + 1 it would be lit, but the digit must be 0',
  'U 1 + 0 by mlčelo, dole má být 1': 'For 1 + 0 it would be dark, but the digit must be 1',
  'U 0 + 0 by svítilo, dole má být 0': 'For 0 + 0 it would be lit, but the digit must be 0',
  'Stačí, dá totéž co Výluka (XOR)': 'It is enough, it does the same as the Exclusion (XOR)',
  'U jednoho světla Rozcestí (OR) svítí, jak má. Splete se jen u 1 + 1.':
    'With one light, the Crossroads (OR) is lit, as it should be. It goes wrong only for 1 + 1.',
  'Bez světla Rozcestí (OR) mlčí, jak má. Splete se jen u 1 + 1.':
    'With no light, the Crossroads (OR) is dark, as it should be. It goes wrong only for 1 + 1.',
  'U 1 + 1 se liší: Rozcestí (OR) svítí, Výluka (XOR) zhasne. A dole má být 0.':
    'They differ for 1 + 1: the Crossroads (OR) is lit, the Exclusion (XOR) goes dark. And the lower digit must be 0.',
  'Zkus v duchu 1 + 1. Co by udělalo Rozcestí (OR) a co má ukázat lampa 1?':
    'Try 1 + 1 in your head. What would the Crossroads (OR) do, and what should lamp 1 show?',
  '1 + 1 = 10₂: dole 0 a přenos 1. Rozcestí (OR) by u dvou světel svítilo, Výluka (XOR) zhasne.':
    '1 + 1 = 10₂: the lower digit is 0 and the carry is 1. With two lights the Crossroads (OR) would be lit, but the Exclusion (XOR) goes dark.',
  'Na Malém počtáři svítí obě lampy, 2 i 1. Kolik světel do něj vteklo?':
    'On the Little Reckoner both lamps are lit, 2 and 1. How many lights flowed into it?',
  'Nejde to: nejvýš je 10₂, tedy dvě': 'It cannot happen: the most is 10₂, which is two',
  'Tři, protože obě lampy dají 11₂': 'Three, because both lamps make 11₂',
  'Dvě, protože 1 + 1 rozsvítí obě lampy': 'Two, because 1 + 1 lights both lamps',
  'Jedno: teče přece do obou run': 'One: after all, it flows into both runes',
  '11₂ by byla tři světla. Malý počtář ale má jen dva vstupy, A a B: dají nejvýš 1 + 1 = 10₂.':
    '11₂ would be three lights. But the Little Reckoner has only two inputs, A and B: they give 1 + 1 = 10₂ at most.',
  'Tak by to bylo s Rozcestím (OR) u lampy 1. Výluka (XOR) u dvou světel zhasne: 1 + 1 = 10₂, svítí jen lampa 2.':
    'That would be so with the Crossroads (OR) at lamp 1. The Exclusion (XOR) goes dark with two lights: 1 + 1 = 10₂, only lamp 2 is lit.',
  'Jedno světlo teče do obou run, ale Pouto (AND) bez druhého světla mlčí. Svítí jen lampa 1.':
    'One light does flow into both runes, but without a second light the Bond (AND) stays dark. Only lamp 1 is lit.',
  'Kolik je nejvíc, co dva krystaly dají dohromady?': 'What is the most that two crystals can make together?',
  'Dvě světla dají nejvýš 1 + 1 = 10₂, tedy dvě. Na 11₂ je potřeba třetí vstup, a ten přidá až stroj v další komnatě.':
    'Two lights make 1 + 1 = 10₂ at most, which is two. For 11₂ you need a third input, and that comes with the machine in the next chamber.',
  'Velký počtář': 'The Great Reckoner',
  'Ve sloupci Kaskády se ale slévají až tři světla: A, B a přenos zprava.':
    'But in a column of the Cascade up to three lights meet: A, B and the carry from the right.',
  'Dvě Výluky (XOR), dvě Pouta (AND) a Rozcestí (OR): úplná sčítačka.': 'Two Exclusions (XOR), two Bonds (AND) and a Crossroads (OR): a full adder.',
  'Sečte jeden sloupec Kaskády i s přenosem.': 'It adds one column of the Cascade, carry included.',
  'Přepínej krystaly A, B a přenos P. Sleduj, co ukážou lampy.': 'Flip crystals A and B and the carry P. Watch what the lamps show.',
  'Přepínej jeden krystal po druhém a sleduj obě lampy.': 'Flip one crystal at a time and watch both lamps.',
  'Kombinací je osm. Měň vždy jen jeden krystal, ať žádnou nevynecháš.':
    'There are eight combinations. Change only one crystal each time, so that you do not miss any.',
  'Tři vstupy, osm kombinací.': 'Three inputs, eight combinations.',
  'Lampy zase počítají světla, která svítí.': 'Once again, the lamps count the crystals that are lit.',
  'Všech osm. Tři světla dají 11, tedy tři.': 'All eight. Three lights give 11, which is three.',
  'Tři světla dají nejvýš 11, přesně podle zákona sloupce.': 'Three lights give 11 at most, just as the Law of the Column says.',
  'Doplň runy do prázdných kamenů, aby lampy ukázaly A + B + P. Pak spusť Zkoušku.':
    'Fill the empty stones with runes so that the lamps show A + B + P. Then run the Trial.',
  'Začni lampou 1: nižším řádem součtu tří světel.': 'Start with lamp 1: the lower digit of the sum of three lights.',
  'Nižší řád je Výluka (XOR) A a B a za ní Výluka s P: svítí při lichém počtu světel. Přenos svítí, když svítí aspoň dvě: buď A a B, nebo jedno z nich a P.':
    'The lower digit is the Exclusion (XOR) of A and B, followed by an Exclusion with P: it is lit for an odd number of lights. The carry is lit when at least two are lit: either A and B, or one of them and P.',
  'Teď stroj na tři světla sestav z run.': 'Now build the machine for three lights from runes.',
  'Lampy neukazují součet tří světel. Najdi řádek desky, kde se liší.':
    'The lamps do not show the sum of three lights. Find the row of the tablet where they differ.',
  'Velký počtář je hotový.': 'The Great Reckoner is finished.',
  'Řetěz sčítaček': 'A Chain of Adders',
  'Úplná sčítačka je teď jediný kámen. Natoč točité kameny přenosu tak, aby lampy ukázaly, co žádá brána. Pak spusť Zkoušku.':
    'The full adder is now a single stone. Set the turning stones of the carry so that the lamps show what the gate demands. Then run the Trial.',
  'Dotkni se točitého kamene u vstupu P. Střídá stín (prázdný krystal), světlo (plný krystal) a přenos z jiné sčítačky: třeba k2P je výstup P kamene k2.':
    'Touch the turning stone at input P. It changes between shadow (an empty crystal), light (a full crystal) and the carry from another adder: for example, k2P is output P of stone k2.',
  'Přenos teče jako v Kaskádě, z každého sloupce do sousedního vlevo. Do nejlehčího sloupce přitéká stín, pokud brána nežádá o jedničku víc.':
    'The carry flows as in the Cascade, from each column to its left neighbour. Shadow flows into the lightest column, unless the gate demands one more.',
  'Úplnou sčítačku z minulé komnaty Lumenité zabalili do jednoho kamene.':
    'The Lumenites wrapped the full adder from the last chamber into one stone.',
  'Malé kolečko u vstupu P je točitý kámen. Vybírá, odkud do sčítačky přitéká přenos. Dotkni se ho a sleduj lampy.':
    'The small circle at input P is a turning stone. It chooses where the adder gets its carry from. Touch it and watch the lamps.',
  'Sčítačky vedle sebe jsou sloupce Kaskády. Kudy teče přenos?': 'Adders side by side are the columns of the Cascade. Which way does the carry flow?',
  'Dva sloupce, dvě sčítačky. Přenos teče doleva. Teď může přenos přitéct z kterékoli sčítačky.':
    'Two columns, two adders. The carry flows left. Now the carry can come from any of the adders.',
  'Čtyři sčítačky sečtou čísla až do 15. Kaskáda z run.': 'Four adders add numbers up to 15. A Cascade made of runes.',
  'Světlo v prvním přenosu přidá jedničku navíc.': 'Light in the first carry adds one more.',
  'Lampy neukazují, co žádá brána. Nastav čísla, kde se stroj plete, a sleduj přenosy.':
    'The lamps do not show what the gate demands. Set the numbers where it goes wrong and follow the carries.',
  'Řetěz sčítaček sečte, co dostane.': 'A chain of adders adds whatever it is given.',
  'Z hotové sčítačky se stal jeden kámen. Tomu se říká abstrakce.': 'A finished adder became a single stone. This is called abstraction.',
  'Kdo zná součástku, nemusí myslet na runy uvnitř.': 'If you know the component, you need not think about the runes inside.',
  'Všechny tři řetězy napoprvé.': 'All three chains on the first try.',
  'Kolik úplných sčítaček potřebuje sčítání dvou osmibitových čísel?': 'How many full adders does it take to add two eight-bit numbers?',
  'Sčítačka sečte celý sloupec, oba krystaly naráz. Na osm sloupců stačí osm sčítaček.':
    'An adder adds a whole column, both crystals at once. For eight columns, eight adders are enough.',
  'Devátý krystal součtu rozsvítí přenos z poslední sčítačky. Další sčítačka na to není potřeba.':
    'The ninth crystal of the sum is lit by the carry from the last adder. No extra adder is needed for that.',
  'Jedna sčítačka sečte jeden sloupec, ne dva. Osmibitové číslo má osm sloupců.':
    'One adder adds one column, not two. An eight-bit number has eight columns.',
  'Každý sloupec sčítá jedna sčítačka. Kolik sloupců má osmibitové číslo?':
    'Each column is added by one adder. How many columns does an eight-bit number have?',
  'Osm sloupců, osm sčítaček. Přenos z té poslední rozsvítí devátý krystal součtu.':
    'Eight columns, eight adders. The carry from the last one lights the ninth crystal of the sum.',
  'Co udělá světlo místo stínu v přenosu do nejlehčí sčítačky?': 'The carry into the lightest adder is light instead of shadow. What does it do?',
  'přičte k součtu 1': 'it adds 1 to the sum',
  'přičte k součtu 2': 'it adds 2 to the sum',
  'zdvojnásobí součet': 'it doubles the sum',
  'odečte od součtu 1': 'it subtracts 1 from the sum',
  'Přenos z jiného sloupce váží dvakrát víc než ten sloupec. Tohle světlo ale přitéká zvenku, rovnou do sloupce s váhou 1.':
    'A carry from another column weighs twice as much as that column. But this light flows in from outside, straight into the column with weight 1.',
  'Zdvojnásobí posun o sloupec vlevo. Přenos do nejlehčího sloupce přidá jen jeho váhu, tedy 1.':
    'A shift one column to the left would double it. The carry into the lightest column adds only the weight of that column, which is 1.',
  'Světlo v přenosu přičítá, nikdy neodčítá. Do nejlehčího sloupce přidá jedničku.':
    'Light in the carry adds, it never subtracts. Into the lightest column it adds one.',
  'Jakou váhu má nejlehčí sloupec?': 'What weight does the lightest column have?',
  'Přenos do nejlehčího sloupce má váhu 1. Přesně tak počítač přičítá jedničku. Stejný trik pomáhá i při odčítání.':
    'The carry into the lightest column has weight 1. This is exactly how a computer adds one. The same trick also helps with subtraction.',
  'Strážce shody': 'The Match Keeper',
  'Jsou dvě čísla stejná? Tenhle stroj to pozná naráz.': 'Are two numbers the same? This machine can tell at once.',
  'Strážce shody hlídá každý sloupec zvlášť. Dnes se mu říká porovnávač, odborně komparátor.':
    'The Match Keeper watches each column separately. Today it is called a comparator.',
  'Počítač takhle pozná třeba správné heslo.': 'This is how a computer can tell, for example, that a password is right.',
  'Zkoumání bez opakování, stavba napoprvé.': 'Exploring without repeats, building on the first try.',
  'Rovnost z Řetězů je tu jediný kámen. Přepínej krystaly A a B. Kdy lampa svítí?':
    'The Equality from Chains is a single stone here. Flip crystals A and B. When is the lamp lit?',
  'Přepínej krystaly po jednom a sleduj lampu.': 'Flip the crystals one at a time and watch the lamp.',
  'Kombinace jsou čtyři. Lampa svítí ve dvou z nich. Co mají společného?':
    'There are four combinations. The lamp is lit in two of them. What do they have in common?',
  'V Řetězech tvořily Rovnost dvě runy, Výluka a za ní Obraceč. Tady je to jeden kámen. Kdy svítí?':
    'In Chains, the Equality was an Exclusion followed by a Reverser. Here it is one stone. When is it lit?',
  'Jedno světlo a jeden stín: lampa mlčí.': 'One light and one shadow: the lamp is dark.',
  'Rovnost svítí, když jsou obě světla stejná. Je to obrácená Výluka (XOR), moderně XNOR.':
    'The Equality is lit when both lights are the same. It is the Exclusion (XOR) reversed, today called XNOR.',
  'Vlož runy tak, aby lampa svítila přesně podle svého jména. Pak spusť Zkoušku.':
    'Put in runes so that the lamp is lit exactly as its name says. Then run the Trial.',
  'Teď dvoubitová čísla. Shodne se každý sloupec?': 'Now two-bit numbers. Does every column match?',
  'Shodne se každý sloupec? Pouto (AND) se zeptá obou naráz.': 'Does every column match? The Bond (AND) asks both at once.',
  'Různá čísla: Výluka (XOR) najde rozdíl a Rozcestí (OR) stačí jeden.':
    'Different numbers: the Exclusion (XOR) finds a difference, and one is enough for the Crossroads (OR).',
  'Lampa se plete. Nastav čísla z okénka Stroj se spletl a porovnej sloupec po sloupci.':
    'The lamp is wrong. Set the numbers where the machine went wrong and compare column by column.',
  'Strážce shody pozná stejná i různá čísla.': 'The Match Keeper recognises both matching and different numbers.',
  'Strážce shody porovnává dvě osmibitová čísla, která se liší jen v nejlehčím sloupci. Kolik Rovností svítí a co lampa „stejné“?':
    'The Match Keeper compares two eight-bit numbers that differ only in the lightest column. How many Equalities are lit, and is the “same” lamp lit?',
  '7 Rovností, lampa mlčí': '7 Equalities, the lamp is dark',
  '1 Rovnost, lampa mlčí': '1 Equality, the lamp is dark',
  '7 Rovností, lampa svítí': '7 Equalities, the lamp is lit',
  '8 Rovností, lampa svítí': '8 Equalities, the lamp is lit',
  'Rovnost (XNOR) svítí tam, kde jsou krystaly stejné. Liší se jen jeden sloupec, svítí tedy ostatních sedm.':
    'An Equality (XNOR) is lit where the crystals are the same. Only one column differs, so the other seven are lit.',
  'Pouto (AND) chce světlo ze všech osmi Rovností (XNOR). Stačí jedna zhasnutá a lampa mlčí.':
    'The Bond (AND) wants light from all eight Equalities (XNOR). If just one is dark, the lamp is dark.',
  'V nejlehčím sloupci se krystaly liší. Tam Rovnost (XNOR) zhasne, takže svítí jen sedm a lampa mlčí.':
    'In the lightest column the crystals differ. There the Equality (XNOR) goes dark, so only seven are lit and the lamp is dark.',
  'Rovnost (XNOR) svítí ve sloupci, kde jsou krystaly stejné. Kolik takových sloupců je? A co chce Pouto (AND)?':
    'An Equality (XNOR) is lit in a column where the crystals are the same. How many such columns are there? And what does the Bond (AND) want?',
  'Sedm sloupců se shoduje, sedm Rovností (XNOR) svítí. Pouto (AND) ale chce všech osm, takže lampa „stejné“ mlčí. Stačí jediný rozdíl.':
    'Seven columns match, so seven Equalities (XNOR) are lit. But the Bond (AND) wants all eight, so the “same” lamp is dark. A single difference is enough.',
  'Dvě cesty a jedna lampa. Volič V určuje, kterou cestou světlo poteče.': 'Two paths and one lamp. The selector V decides which path the light will take.',
  'Volič rozhoduje, kterou cestou teče světlo.': 'The selector decides which path the light takes.',
  'Inženýři výhybce říkají multiplexor. Takhle si procesor vybírá, s čím bude počítat.':
    'Engineers call the switch a multiplexer. This is how a processor chooses what it will compute with.',
  'Cíle nejkratší cestou, výhybka napoprvé.': 'The goals by the shortest way, the switch on the first try.',
  'Volič': 'Selector',
  'Rozsviť lampu krystalem A.': 'Light the lamp with crystal A.',
  'Rozsviť volič V. Co udělá lampa?': 'Light the selector V. What does the lamp do?',
  'Rozsviť lampu znovu. Krystaly A a V ať přitom svítí.': 'Light the lamp again while both A and V are lit.',
  'Zhasni A. Svítí lampa pořád?': 'Put out A. Is the lamp still lit?',
  'Splň cíle stroje. Sleduj, kterou cestou teče světlo.': 'Meet the goals of the machine. Watch which path the light takes.',
  'Přepínej krystaly a sleduj, které Pouto (AND) propouští světlo.': 'Flip the crystals and watch which Bond (AND) lets the light through.',
  'Volič ve stínu otevře horní cestu (A), volič ve světle dolní (B).':
    'The selector in shadow opens the upper path (A), the selector in light the lower one (B).',
  'Zkus, co volič dělá.': 'Try out what the selector does.',
  'Volič mlčí, lampa ukazuje A.': 'The selector is dark, the lamp shows A.',
  'Volič svítí a lampa teď poslouchá B.': 'The selector is lit, and now the lamp listens to B.',
  'Lampa svítí, protože svítí B.': 'The lamp is lit because B is lit.',
  'Když volič svítí, krystal A na lampu nemá vliv. Volič vybírá jednu ze dvou cest.':
    'When the selector is lit, crystal A has no effect on the lamp. The selector picks one of two paths.',
  'Natoč točité kameny a vlož runu, aby volič ve stínu pustil k lampě A a ve světle B. Pak spusť Zkoušku.':
    'Set the turning stones and put in a rune so that the lamp gets A when the selector is in shadow and B when it is in light. Then run the Trial.',
  'Horní Pouto (AND) má pustit A, když volič mlčí. Co z voliče k němu má téct?':
    'The upper Bond (AND) should let A through when the selector is dark. What should flow into it from the selector?',
  'Pouto (AND) pustí světlo, jen když svítí oba jeho vstupy. Horní Pouto tedy potřebuje světlo právě tehdy, když volič mlčí. Kde na desce takové světlo teče? A která runa spojí obě cesty?':
    'A Bond (AND) lets light through only when both its inputs are lit. So the upper Bond needs light exactly when the selector is dark. Where on the board does such light flow? And which rune joins the two paths?',
  'Teď výhybku sestav z run.': 'Now build the switch from runes.',
  'Lampa neposlouchá volič. Přepni V a sleduj obě Pouta.': 'The lamp does not listen to the selector. Flip V and watch both Bonds.',
  'Výhybka funguje.': 'The switch works.',
  'K čemu je ve výhybce Obraceč na voliči?': 'What does the Reverser on the selector do in the switch?',
  'pustí cestu A, když volič mlčí': 'it opens path A when the selector is dark',
  'obrátí světlo, než dojde k lampě': 'it reverses the light before it reaches the lamp',
  'zhasne lampu, když volič svítí': 'it puts out the lamp when the selector is lit',
  'k ničemu, výhybka jde i bez něj': 'nothing, the switch works without it too',
  'Obraceč (NOT) stojí na voliči, ne před lampou. Světlo z A ani z B neobrací.':
    'The Reverser (NOT) stands on the selector, not in front of the lamp. It does not reverse the light from A or from B.',
  'Když volič svítí, lampa ukazuje B. Když B svítí, svítí i lampa.': 'When the selector is lit, the lamp shows B. If B is lit, the lamp is lit too.',
  'Bez Obraceče (NOT) by obě Pouta (AND) otevíral volič naráz. Při stínu voliče by obě mlčela a A by k lampě nikdy nedoteklo.':
    'Without the Reverser (NOT), the selector would open both Bonds (AND) at once. With the selector in shadow, both would be dark and A would never reach the lamp.',
  'Odkud bere volič horní Pouto (AND), které pouští A?': 'The upper Bond (AND) lets A through. Where does it take the selector from?',
  'Horní Pouto (AND) pouští A jen ve stínu voliče. Světlo právě ve chvíli, kdy volič mlčí, mu dá Obraceč (NOT).':
    'The upper Bond (AND) lets A through only when the selector is in shadow. The Reverser (NOT) gives it light exactly when the selector is dark.',
  'Natoč točité kameny tak, aby číslo A rozsvítilo právě lampu se svým číslem. Pak spusť Zkoušku.':
    'Set the turning stones so that the number A lights exactly the lamp with its number. Then run the Trial.',
  'Každé Pouto (AND) rozsvítí jednu lampu. Kdy má svítit lampa 0 a kdy lampa 3?':
    'Each Bond (AND) lights one lamp. When should lamp 0 be lit, and when lamp 3?',
  'Lampa 3 chce oba krystaly ve světle, lampa 0 oba ve stínu. Stín obrátí Obraceč (NOT): Pouto (AND) pak bere světlo z něj.':
    'Lamp 3 wants both crystals in light, lamp 0 both in shadow. The Reverser (NOT) turns shadow into light: the Bond (AND) then takes its light from there.',
  'Dva krystaly, čtyři lampy.': 'Two crystals, four lamps.',
  'Každé číslo od 0 do 3 má rozsvítit jinou lampu.': 'Each number from 0 to 3 should light a different lamp.',
  'Lampa 0 chce dvakrát stín, lampa 3 dvakrát světlo.': 'Lamp 0 wants shadow twice, lamp 3 wants light twice.',
  'Každé číslo má svou lampu.': 'Every number has its own lamp.',
  'Některé číslo rozsvítí cizí lampu. Nastav to číslo krystaly a sleduj Pouta.':
    'One of the numbers lights the wrong lamp. Set that number with the crystals and watch the Bonds.',
  'Rozdělovač pošle každé číslo na jeho místo.': 'The distributor sends every number to its place.',
  'Rozdělovač pošle světlo právě na jedno místo. Dnes se mu říká dekodér.':
    'The distributor sends light to exactly one place. Today it is called a decoder.',
  'Paměť počítače takhle najde buňku podle čísla, které se jmenuje adresa.':
    'This is how computer memory finds a cell by its number, which is called an address.',
  'Oba rozdělovače napoprvé.': 'Both distributors on the first try.',
  'Rozdělovač se třemi krystaly. Kolik lamp potřebuje?': 'A distributor with three crystals. How many lamps does it need?',
  'Lamp je tolik, kolik je čísel, ne krystalů. Tři krystaly zapíšou čísla 0 až 7.':
    'There are as many lamps as there are numbers, not crystals. Three crystals write the numbers 0 to 7.',
  'Lamp nepřibývá po dvou. Každý krystal počet čísel zdvojí: 2 · 2 · 2 = 8.':
    'The lamps do not go up by two. Each crystal doubles how many numbers there are: 2 × 2 × 2 = 8.',
  'Čtyři lampy stačí dvěma krystalům. Třetí krystal počet čísel zdvojí.':
    'Four lamps are enough for two crystals. The third crystal doubles how many numbers there are.',
  'Kolik různých čísel zapíšou tři krystaly?': 'How many different numbers can three crystals write?',
  'Tři krystaly zapíšou čísla 0 až 7, to je osm lamp. S n krystaly je to 2ⁿ lamp.':
    'Three crystals write the numbers 0 to 7, and that makes eight lamps. With n crystals it is 2ⁿ lamps.',
  'Brána Hlubiny': 'Gate of the Depths',
  'Brána je složená z toho, co už umíš postavit. Tři zkoušky, každá s jiným strojem.':
    'This gate is made of things you can already build. Three trials, each with a different machine.',
  'Brána Hlubiny je otevřená.': 'The Gate of the Depths is open.',
  'Sčítačka, výhybka (multiplexor), rozdělovač (dekodér) a porovnávač. Z takových součástek je složený každý počítač.':
    'Adder, switch (multiplexer), distributor (decoder) and comparator. Every computer is built from components like these.',
  'Celá brána bez zbytečné zkoušky.': 'The whole gate without a wasted Trial.',
  'Sčítačka': 'Adder',
  'První zkouška: natoč točité kameny přenosu tak, aby lampy ukázaly, co žádá brána.':
    'First trial: set the turning stones of the carry so that the lamps show what the gate demands.',
  'Přenos teče z každého sloupce do sousedního vlevo.': 'The carry flows from each column to its left neighbour.',
  'Do nejlehčího sloupce přitéká stín, nebo světlo, když brána žádá o jedničku víc.':
    'Shadow flows into the lightest column, or light when the gate demands one more.',
  'První zkouška: řetěz sčítaček.': 'First trial: a chain of adders.',
  'Sčítačka počítá.': 'The adder adds.',
  'Cesty': 'Paths',
  'Druhá zkouška: natoč točité kameny, aby stroj posílal světlo, kam žádá brána.':
    'Second trial: set the turning stones so that the machine sends the light where the gate demands.',
  'U rozdělovače (dekodéru) si přečti čísla lamp: nejsou popořadě. U výhybky (multiplexoru) sleduj, co pouští volič.':
    'On the distributor (decoder), read the numbers of the lamps: they are not in order. On the switch (multiplexer), watch what the selector lets through.',
  'Lampa s číslem 3 chce dvakrát světlo, s číslem 0 dvakrát stín. Pouto (AND) výhybky (multiplexoru), které má pustit cestu při stínu voliče, bere volič z Obraceče (NOT).':
    'Lamp number 3 wants light twice, lamp number 0 wants shadow twice. In the switch (multiplexer), the Bond (AND) that should open its path when the selector is in shadow takes the selector from the Reverser (NOT).',
  'Druhá zkouška: rozdělovač a výhybka.': 'Second trial: the distributor and the switch.',
  'Světlo teče, kam má.': 'The light flows where it should.',
  'Porovnávač': 'Comparator',
  'Třetí zkouška: vlož runy tak, aby lampa svítila podle svého jména.': 'Third trial: put in runes so that the lamp is lit as its name says.',
  'Třetí zkouška: porovnávač.': 'Third trial: the comparator.',
  'Brána tě pustila třikrát. Teď se dvakrát zeptá.': 'The gate has let you pass three times. Now it has two questions.',
  'Jak se dnes říká stroji, který podle voliče pustí dál jeden ze dvou vstupů?':
    'What is the modern name for a machine that passes on one of two inputs, as its selector says?',
  'multiplexor': 'multiplexer',
  'dekodér': 'decoder',
  'komparátor': 'comparator',
  'Dekodér je rozdělovač: číslo z krystalů rozsvítí jednu z lamp. Žádný vstup nevybírá.':
    'A decoder is the distributor: a number from the crystals lights one of the lamps. It does not choose between inputs.',
  'Komparátor je porovnávač, Strážce shody: pozná, jestli jsou dvě čísla stejná.':
    'A comparator is the Match Keeper: it tells whether two numbers are the same.',
  'Poloviční sčítačka je Malý počtář: sečte dvě světla.': 'A half adder is the Little Reckoner: it adds two lights.',
  'Takhle pracuje výhybka. Jak ji přeložil Kodex?': 'This is how the switch works. How did the Codex translate it?',
  'Výhybka je multiplexor: volič vybere, která cesta teče dál. Rozdělovač je dekodér a Strážce shody porovnávač, odborně komparátor.':
    'The switch is a multiplexer: the selector picks which path flows on. The distributor is a decoder and the Match Keeper is a comparator.',
  'Hlubší síně. Tady stroje začínají pamatovat.': 'The Deeper Halls. Here the machines begin to remember.',
  'Ozvěna je paměť z run. V počítačích se jí říká klopný obvod.': 'The resonator is memory made of runes. In computers it is called a latch.',
  'Každý bit v registrech procesoru drží podobný kruh.': 'Every bit in the registers of a processor is held by a ring like this.',
  'Cíle nejkratší cestou, kruh napoprvé.': 'The goals by the shortest way, the ring on the first try.',
  'Kruh': 'Ring',
  'Rozsviť lampu Q.': 'Light lamp Q.',
  'Zhasni S. Svítí lampa dál?': 'Put out S. Is the lamp still lit?',
  'Zhasni lampu Q.': 'Put out lamp Q.',
  'Zhasni R. Zůstane lampa zhasnutá?': 'Put out R. Does the lamp stay dark?',
  'Splň cíle. Sleduj, co lampa udělá, když krystal zhasne.': 'Meet the goals. Watch what the lamp does when a crystal goes out.',
  'Rozsviť S, pak R, a vždy je zase zhasni. Sleduj lampu.': 'Light S and put it out again, then do the same with R. Watch the lamp.',
  'Obě Zavřená rozcestí (NOR) si vracejí světlo do kruhu. Když vstupy mlčí, kruh drží, co v něm bylo.':
    'The two Closed Crossroads (NOR) pass the light back to each other in a ring. When the inputs are dark, the ring holds what was in it.',
  'Dvě runy si tu navzájem vracejí světlo, jako ozvěna.': 'Here two runes pass the light back to each other. They make a resonator.',
  'Lampa svítí.': 'The lamp is lit.',
  'S zhaslo, a lampa svítí dál. Stroj si pamatuje.': 'S went out, and the lamp is still lit. The machine remembers.',
  'R lampu zhasne.': 'R puts the lamp out.',
  'Světlo v kruhu drží samo sebe.': 'Light in a ring holds itself.',
  'Natoč točité kameny tak, aby ozvěna prošla zkouškou paměti. Pak spusť Zkoušku.':
    'Set the turning stones so that the resonator passes the memory trial. Then run the Trial.',
  'Zkouška chce, aby lampa svítila dál i po zhasnutí S. Kudy se může světlo vracet?':
    'The trial wants the lamp to stay lit even after S goes out. Which way can the light come back?',
  'Runa, která bere druhé světlo ze vstupu, zapomene, jakmile vstup zhasne. Co jiného na desce drží světlo dál, jako v Kruhu?':
    'A rune that takes its second light from an input forgets as soon as that input goes out. What else on the board keeps its light, as in the Ring?',
  'Teď kruh uzavři.': 'Now close the ring.',
  'Zkouška paměti jde krok za krokem. Stejné vstupy mohou chtít různou lampu, podle toho, co bylo předtím.':
    'The memory trial goes step by step. The same inputs may want a different lamp, depending on what came before.',
  'Ozvěna zapomíná. Tlačítkem Od tmy zhasni paměť a projdi kroky zkoušky vstupy. Sleduj kruh.':
    'The resonator forgets. Clear it with From Dark, then go through the trial steps with the inputs. Watch the ring.',
  'Kruh je uzavřený.': 'The ring is closed.',
  'S i R mlčí. Co ukazuje lampa ozvěny?': 'S and R are both dark. What does the lamp of the resonator show?',
  'drží, co ukazovala naposledy': 'it holds what it last showed',
  'zhasne, protože S zhaslo': 'it goes out, because S went out',
  'rozsvítí se, protože R zhaslo': 'it lights up, because R went out',
  'mlčí, protože nic neteče dovnitř': 'it is dark, because nothing flows in',
  'S lampu jen rozsvítí. Když S zhasne, kruh drží světlo dál, jako ve druhém cíli Kruhu.':
    'S only lights the lamp. When S goes out, the ring keeps the light, as in the second goal of the Ring.',
  'R lampu zhasíná. Když R mlčí, lampa se sama nerozsvítí, jen drží, co měla.':
    'R puts the lamp out. When R is dark, the lamp does not light up by itself, it only holds what it had.',
  'Světlo teče kruhem: obě runy si ho vracejí, i když vstupy mlčí.':
    'The light flows in a ring: the two runes pass it back to each other even when the inputs are dark.',
  'Co se stalo s lampou ve druhém cíli Kruhu, když S zhaslo?': 'What happened to the lamp in the second goal of the Ring, when S went out?',
  'Když vstupy mlčí, kruh drží poslední stav. Právě proto je ozvěna paměť.':
    'When the inputs are dark, the ring holds its last state. That is exactly why the resonator is memory.',
  'Tep Srdce': 'Pulse of the Heart',
  'Srdce Observatoře kdysi utichlo, ale jeho tep tu zůstal. Paměť se mění jen v jeho rytmu.':
    'The Heart of the Observatory fell silent long ago, but its pulse has stayed here. Memory changes only in its rhythm.',
  'Ozvěna s tepem se mění jen ve chvíli tepu. Dnes se jí říká klopný obvod D.':
    'The pulsed resonator changes only at the moment of a pulse. Today it is called a D flip-flop.',
  'V počítači přijde takový tep miliardkrát za sekundu. Říká se mu hodinový signál, krátce hodiny.':
    'In a computer, such a pulse comes billions of times a second. It is called the clock signal, or just the clock.',
  'Brána tepu napoprvé, ani jeden tep navíc.': 'The pulse gate on the first try, and not one pulse too many.',
  'Brána tepu': 'Pulse Gate',
  'Natoč točité kameny tak, aby si ozvěna zapamatovala D jen ve chvíli, kdy svítí T. Pak spusť Zkoušku.':
    'Set the turning stones so that the resonator remembers D only while T is lit. Then run the Trial.',
  'Horní Pouto (AND) vede do S (rozsvítit), dolní do R (zhasnout). Obě pustí světlo jen se světlem T.':
    'The upper Bond (AND) leads to S (light up), the lower one to R (put out). Both let light through only when T is lit.',
  'Když D svítí, má se ozvěna (klopný obvod RS) při světle T rozsvítit, když D mlčí, zhasnout. Co tedy má téct do S a co do R?':
    'While T is lit, the resonator (RS latch) should light up if D is lit, and go out if D is dark. So what should flow into S, and what into R?',
  'Ozvěna z minulé komnaty je teď jeden kámen.': 'The resonator from the last chamber is now one stone.',
  'Krystal T je tep. Ozvěna má poslouchat D, jen když tep svítí.':
    'Crystal T is the pulse. The resonator should listen to D only while the pulse is lit.',
  'Ozvěna nepřevzala D, ačkoli T svítilo. Tlačítkem Od tmy zhasni paměť a projdi kroky 1 a 2 zkoušky. Sleduj, co teče do S a co do R.':
    'The resonator did not take in D, although T was lit. Clear the memory with From Dark and go through steps 1 and 2 of the trial. Watch what flows into S and what into R.',
  'Ozvěna (klopný obvod RS) poslouchá D jen při tepu.': 'The resonator (RS latch) listens to D only during the pulse.',
  'Rozsviť D a pak udeř tepem.': 'Light D, then strike a pulse.',
  'Zhasni D. Co udělá lampa?': 'Put out D. What does the lamp do?',
  'Rozsviť D, lampa ať zůstane zhasnutá.': 'Light D, but keep the lamp dark.',
  'Splň cíle. Tlačítko Tep (nebo klávesa T) je úder Srdce.': 'Meet the goals. The Pulse button (or the T key) is a beat of the Heart.',
  'Ozvěna s tepem se změní jen při tepu. Přepni D a pak udeř tepem.': 'The pulsed resonator changes only on a pulse. Flip D, then strike a pulse.',
  'Lampa ukazuje, co bylo na D při posledním tepu.': 'The lamp shows what was on D at the last pulse.',
  'Ozvěna s tepem je jeden kámen. Je přísnější než brána tepu.': 'The pulsed resonator is one stone. It is stricter than the pulse gate.',
  'Brána poslouchá D celou dobu, co svítí T. Ozvěna s tepem převezme D jen v okamžiku tepu.':
    'The gate listens to D for as long as T is lit. The pulsed resonator takes in D only at the moment of the pulse.',
  'Tep. Ozvěna převzala světlo z D.': 'A pulse. The resonator took in the light from D.',
  'D zhaslo, lampa svítí dál. Mění se jen při tepu.': 'D went out, the lamp is still lit. It changes only on a pulse.',
  'Další tep převzal stín.': 'The next pulse took in shadow.',
  'D svítí a ozvěna si toho nevšimla. Zatím.': 'D is lit and the resonator has not noticed. Not yet.',
  'D svítí, ale tep zatím neudeřil. Co ukazuje lampa ozvěny s tepem?':
    'D is lit, but there has been no pulse yet. What does the lamp of the pulsed resonator show?',
  'stav D při posledním tepu': 'the state of D at the last pulse',
  'stav D při prvním tepu': 'the state of D at the first pulse',
  'svítí, protože svítí D': 'it is lit, because D is lit',
  'mlčí, dokud tep zase neudeří': 'it is dark until the next pulse',
  'Každý tep převezme D znovu. Platí ten poslední.': 'Every pulse takes in D again. The last one counts.',
  'Ozvěna s tepem D neposlouchá průběžně. Převezme ho jen v okamžiku tepu.':
    'The pulsed resonator does not listen to D all the time. It takes it in only at the moment of the pulse.',
  'Ozvěna sama od sebe nezhasne. Drží, co převzala při posledním tepu, i světlo.':
    'The resonator does not go out by itself. It holds what it took in at the last pulse, even light.',
  'Kdy se ozvěna s tepem mění?': 'When does the pulsed resonator change?',
  'Jen při tepu. Mezi tepy drží, co převzala naposledy, ať se D mění, jak chce.':
    'Only on a pulse. Between pulses it holds what it last took in, however much D changes.',
  'Řada ozvěn': 'A Row of Resonators',
  'Jedna ozvěna udrží jedno světlo. Řada ozvěn udrží celé číslo.': 'One resonator can hold one light. A row of resonators can hold an entire number.',
  'Posun o patro výš násobí dvěma, jako páka ×2 v Přílivu.': 'A shift one level up multiplies by two, like the ×2 lever in Flow and Ebb.',
  'Řadě ozvěn se dnes říká registr. Když číslo posouvá, je to posuvný registr.':
    'Today a row of resonators is called a register. When it shifts the number, it is a shift register.',
  'Číslo uložené bez tepu navíc, posun napoprvé.': 'The number stored without an extra pulse, the shift on the first try.',
  'Paměť čísla': 'Memory for a Number',
  'Ulož do paměti číslo 5.': 'Store the number 5 in the memory.',
  'Nastav na vstupu 2. Paměť ať drží 5.': 'Set the input to 2. The memory should keep 5.',
  'Ulož 2.': 'Store 2.',
  'Vymaž paměť: všechny lampy ať jsou zhasnuté.': 'Clear the memory: all the lamps should be dark.',
  'Splň cíle. Číslo nastavíš krystaly D a tep je uloží do paměti.':
    'Meet the goals. Set the number with the D crystals, and a pulse stores it in the memory.',
  'Nastav číslo krystaly D a pak udeř tepem.': 'Set the number with the D crystals, then strike a pulse.',
  'Krystaly mají váhy 4, 2 a 1. Paměť se změní jen při tepu.': 'The crystals have weights 4, 2 and 1. The memory changes only on a pulse.',
  'Paměť na celé číslo: každá ozvěna si pamatuje jeden krystal D.': 'Memory for an entire number: each resonator remembers one D crystal.',
  'Pětka je v paměti.': 'Five is in the memory.',
  'Vstup se změnil, paměť drží.': 'The input has changed, the memory holds.',
  'Po tepu drží paměť dvojku.': 'After the pulse, the memory holds two.',
  'Řada ozvěn drží číslo, dokud nepřijde tep.': 'A row of resonators holds its number until a pulse comes.',
  'Posun': 'Shift',
  'Natoč točité kameny tak, aby každý tep posunul světlo o patro výš. Pak spusť Zkoušku.':
    'Set the turning stones so that every pulse moves the light one level up. Then run the Trial.',
  'Při každém tepu má každá ozvěna (klopný obvod D) převzít světlo od sousední ozvěny pod sebou.':
    'On every pulse, each resonator (D flip-flop) should take in the light from its neighbour below.',
  'Všechny ozvěny (klopné obvody D) převezmou světlo naráz, při jednom tepu. Pod nejlehčí ozvěnou už žádná není: odkud do ní má přitéct nové světlo?':
    'All the resonators (D flip-flops) take in light at once, on a single pulse. There is no resonator below the lightest one: where should its new light come from?',
  'Teď ať se číslo při tepu posouvá.': 'Now let the number shift on every pulse.',
  'Světlo neputuje, jak má. Tlačítkem Od tmy zhasni paměť a projdi kroky zkoušky tepem.':
    'The light goes astray. Clear the memory with From Dark and go through the trial steps with pulses.',
  'Světlo stoupá o patro s každým tepem.': 'The light climbs one level with every pulse.',
  'V řadě ozvěn je 3 (011₂). Co v ní bude po jednom tepu, když X mlčí?':
    'A row of resonators holds 3 (011₂). What will it hold after one pulse, if X is dark?',
  'To je posun o patro níž. Tady světlo stoupá: každá ozvěna bere světlo od sousedky pod sebou.':
    'That is a shift one level down. Here the light climbs: each resonator takes in the light from its neighbour below.',
  'Tep posun spustí. Každá ozvěna převezme světlo od sousedky pod sebou, číslo nezůstane stát.':
    'The pulse starts the shift. Each resonator takes in the light from its neighbour below, so the number does not stay as it was.',
  'Zespoda přitéká stín z X, ne světlo. Nejlehčí ozvěna po tepu zhasne.':
    'What flows in from below is shadow from X, not light. After the pulse, the lightest resonator is dark.',
  'Každé světlo stoupne o patro výš. Co přiteče zespoda?': 'Every light climbs one level. What flows in from below?',
  'Každé světlo stoupne o patro, tedy 3 · 2 = 6. Zespoda přiteče stín z X: 011₂ → 110₂.':
    'Every light climbs one level, so 3 × 2 = 6. Shadow flows in from below, from X: 011₂ → 110₂.',
  'Počítadlo hvězd': 'The Star Counter',
  'Lumenité tu počítali hvězdy. S každým tepem přibude jedna.': 'Here the Lumenites counted stars. Every pulse adds one.',
  'Ozvěny s tepem (klopné obvody D) drží číslo, sčítačky k němu přičtou jedna a tep uloží nový součet.':
    'Pulsed resonators (D flip-flops) hold the number, adders add one to it, and the pulse stores the new sum.',
  'Dnes je to čítač. Počítá kroky programu i sekundy v hodinkách.':
    'Today it is simply called a counter. It counts the steps of a program and the seconds in a watch.',
  'Hvězdy bez tepu navíc, počítadlo napoprvé.': 'The stars without an extra pulse, the counter on the first try.',
  'Počítání': 'Counting',
  'Napočítej do 3.': 'Count to 3.',
  'Napočítej do 6.': 'Count to 6.',
  'Počítej dál, až se počítadlo vrátí na 0.': 'Keep counting until the counter returns to 0.',
  'Splň cíle. Každý tep přidá jednu hvězdu.': 'Meet the goals. Every pulse adds one star.',
  'Udeř tepem a sleduj lampy.': 'Strike a pulse and watch the lamps.',
  'Každý tep přičte jedničku. Po sedmičce počítadlo přeteče.': 'Every pulse adds one. After seven, the counter overflows.',
  'Tohle počítadlo je hotové. Vyzkoušej, jak počítá.': 'This counter is finished. Try out how it counts.',
  'Tři tepy, tři hvězdy.': 'Three pulses, three stars.',
  'Šest.': 'Six.',
  'Po sedmi se počítadlo přetočí na nulu. Přeteče, jako Přetékající nádoba v Síni Počtářů.':
    'After seven, the counter goes back to zero. It overflows, like the Overflowing Vessel in the Hall of Reckoners.',
  'Každý tep přičte jedničku.': 'Every pulse adds one.',
  'Natoč točité kameny tak, aby každý tep přičetl jedničku. Pak spusť Zkoušku.':
    'Set the turning stones so that every pulse adds one. Then run the Trial.',
  'Každá ozvěna (klopný obvod D) má dostat součet ze sčítačky pod sebou.': 'Each resonator (D flip-flop) should get the sum from the adder below it.',
  'Sčítačky jen sečtou, co do nich teče. Číslo dodá paměť. Odkud se ale vezme jednička, kterou tep přičte?':
    'The adders only add what flows into them. The memory supplies the number. But where does the 1 that the pulse adds come from?',
  'Teď počítadlo sestav.': 'Now build the counter.',
  'Počítadlo nepočítá po jedné. Tlačítkem Od tmy zhasni paměť, udeř tepem a sleduj, kam teče součet.':
    'The counter is not counting by ones. Clear the memory with From Dark, strike a pulse and follow the sum.',
  'Počítadlo počítá.': 'The counter counts.',
  'Odčítačka': 'The Subtractor',
  'Natoč točité kameny tak, aby stroj počítal podle brány. Pak spusť Zkoušku.':
    'Set the turning stones so that the machine computes as the gate demands. Then run the Trial.',
  'Sčítačky umí jen přičítat, a přesto z nich jde odčítat.': 'Adders can only add, and yet you can subtract with them.',
  'Tři krystaly počítají dokola: po 7 přijde 0. Odečíst 1 je tu totéž jako přičíst 7.':
    'Three crystals count in a circle: after 7 comes 0. Here, subtracting 1 is the same as adding 7.',
  'Převrácené B a jednička v přenosu. Sčítačky odečítají.': 'Flipped B and a 1 in the carry. The adders subtract.',
  'Výluka (XOR) s M je obraceč na povel: M rozhodne, jestli se B převrátí.':
    'The Exclusion (XOR) with M is a Reverser on command: M decides whether B is flipped.',
  'Výsledek nesedí. Nastav příklad, kde se stroj plete, a sleduj přenosy.':
    'The result is wrong. Set the example where the machine goes wrong and follow the carries.',
  'Jeden stroj sčítá i odčítá.': 'One machine both adds and subtracts.',
  'Výluka (XOR) s M převrátí B jen při odčítání a M dodá i jedničku navíc.':
    'The Exclusion (XOR) with M flips B only when subtracting, and M also supplies the extra 1.',
  'Procesor nemá zvláštní odčítačku. Odčítá sčítačkou: převrátí B a přičte jedničku.':
    'A processor has no separate subtractor. It subtracts with an adder: it flips B and adds one.',
  'Obě odčítačky napoprvé.': 'Both subtractors on the first try.',
  'Proč při odčítání přitéká do nejlehčí sčítačky světlo?': 'When subtracting, why does light flow into the lightest adder?',
  '−B je převrácené B a 1 navíc': '−B is flipped B and an extra 1',
  'nemusí, stačí samotné převrácené B': 'it need not, flipped B is enough by itself',
  'odečte se tím jednička': 'it subtracts one',
  'zdvojnásobí se tím výsledek': 'it doubles the result',
  'Převrácené B je o jedna méně než −B. Na třech krystalech: převrácené 001₂ je 110₂, tedy 6, ale 0 − 1 je 7. Jednička navíc chybí.':
    'Flipped B is one less than −B. On three crystals, flipped 001₂ is 110₂, which is 6, but 0 − 1 is 7. The extra 1 is missing.',
  'Světlo v přenosu přičítá, neodčítá. Přičte jedničku, která k převrácenému B patří: −B = převrácené B + 1.':
    'Light in the carry adds, it does not subtract. It adds the 1 that belongs to flipped B: −B = flipped B + 1.',
  'Do nejlehčího sloupce přitéká váha 1. Zdvojnásobil by výsledek posun o sloupec vlevo.':
    'What flows into the lightest column has weight 1. To double the result, you would shift it one column to the left.',
  'Převrať B = 001₂ a přičti jedničku. Vyjde 111₂, tedy 7. Kolik je na třech krystalech 0 − 1?':
    'Flip every light of B = 001₂ and add one. You get 111₂, which is 7. What is 0 − 1 on three crystals?',
  '−B = převrácené B + 1. Převrácení udělají runy a jedničku přidá přenos do nejlehčího sloupce.':
    '−B = flipped B + 1. The runes do the flipping, and the carry into the lightest column adds the 1.',
  'Volič operace': 'The Operation Selector',
  'Stroj má počítat s A a B podle kódu operace O. Runy stojí pevně: natoč voliče výhybek tak, aby každý kód vybral svou runu. Pak spusť Zkoušku.':
    'The machine should compute with A and B by the operation code O. The runes are fixed: turn the selectors of the switches so that every code picks its own rune. Then run the Trial.',
  'Pouto (AND) a Rozcestí (OR) mají kódy 0 a 1. Liší se jen krystalem O s váhou 1. Který krystal O má tedy přepínat výhybku (multiplexor) mezi nimi?':
    'The Bond (AND) and the Crossroads (OR) have codes 0 and 1. They differ only in the O crystal with weight 1. So which O crystal should control the switch (multiplexer) between them?',
  'Výhybka (multiplexor) pustí horní cestu ○, když její volič mlčí, a dolní ●, když svítí. Poslední výhybka vybírá mezi kódy 0 a 1 nahoře a kódy 2 a 3 dole. Který krystal O je od sebe odliší?':
    'A switch (multiplexer) opens its upper path ○ when its selector is dark, and its lower path ● when it is lit. The last switch chooses between codes 0 and 1 above and codes 2 and 3 below. Which O crystal tells these pairs apart?',
  'Teď jsou kameny prázdné a kódy už nejdou shora dolů po pořádku. Osaď kameny runami tak, aby každý kód vybral svou runu. Pak spusť Zkoušku.':
    'Now the stones are empty, and the codes no longer run in order from top to bottom. Put runes in the stones so that every code picks its own rune. Then run the Trial.',
  'Stroj má počítat s A a B podle kódu operace O: každý kód vybere jednu runu. Pak spusť Zkoušku.':
    'The machine should compute with A and B by the operation code O: every code picks one rune. Then run the Trial.',
  'Kód operace je číslo O s vahami 2 a 1. Nastav kód a sleduj, kterou cestou světlo teče.':
    'The operation code is the number O with weights 2 and 1. Set a code and watch which path the light takes.',
  'Výhybka (multiplexor) pustí horní cestu ○, když její volič mlčí, a dolní ●, když svítí. Nastav kód a jdi od lampy zpátky po cestě, kterou výhybky pustí: runa na jejím konci patří k tomu kódu.':
    'A switch (multiplexer) opens its upper path ○ when its selector is dark, and its lower path ● when it is lit. Set a code and go back from the lamp along the path that the switches open: the rune at its end belongs to that code.',
  'Čtyři runy, tři výhybky a kód, který vybere, co se spočítá.': 'Four runes, three switches and a code that picks what is computed.',
  'Výhybka je tu zabalená do jednoho kamene, stejně jako sčítačka v Řetězu sčítaček.':
    'Here the switch is wrapped into one stone, just like the adder in A Chain of Adders.',
  'Výhybky ve dvou patrech vyberou jednu ze čtyř cest.': 'Switches on two levels pick one of four paths.',
  'Každý kód má svou runu.': 'Every code has its own rune.',
  'Některý kód vybere jinou operaci. Nastav ten kód krystaly O a sleduj výhybky.':
    'One of the codes picks the wrong operation. Set that code with the O crystals and follow the switches.',
  'Stroj umí čtyři operace.': 'The machine can do four operations.',
  'Kód operace vybírá, co stroj spočítá. Takhle pracuje část procesoru, která počítá: aritmeticko-logická jednotka (ALU).':
    'The operation code picks what the machine computes. This is how the computing part of a processor works: the arithmetic logic unit (ALU).',
  'Skutečná ALU volí i mezi sčítačkou a odčítačkou. Tady je jen její logická část, sčítačku k voliči připojí velká brána Hlubiny.':
    'A real ALU also chooses between an adder and a subtractor. This is only its logic part. The Great Gate of the Depths will join an adder to the selector.',
  'Oba voliče napoprvé.': 'Both selectors on the first try.',
  'Volič operace má kódy 0 = Pouto, 1 = Rozcestí, 2 = Výluka, 3 = Zlomené pouto. Krystaly O ukazují 10₂. Čí výsledek pustí výhybky k lampě?':
    'The operation selector has codes 0 = Bond, 1 = Crossroads, 2 = Exclusion, 3 = Broken Bond. The O crystals show 10₂. Which rune\'s result do the switches let through to the lamp?',
  'Výluky (XOR)': 'Exclusion (XOR)',
  'Rozcestí (OR)': 'Crossroads (OR)',
  'Pouta (AND)': 'Bond (AND)',
  'Zlomeného pouta (NAND)': 'Broken Bond (NAND)',
  'Čteš zrcadlově: 01₂ by byla jednička. Vlevo stojí krystal O s váhou 2, takže 10₂ je dvojka.':
    'You are reading it backwards: 01₂ would be one. The O crystal with weight 2 stands on the left, so 10₂ is two.',
  'Kód 0 by byl 00₂. Krystal O s váhou 2 ale svítí.': 'Code 0 would be 00₂. But the O crystal with weight 2 is lit.',
  'Kód 3 by byl 11₂, oba krystaly ve světle. Tady svítí jen krystal s váhou 2.':
    'Code 3 would be 11₂, both crystals in light. Here only the crystal with weight 2 is lit.',
  'Krystal O s váhou 2 svítí, s váhou 1 mlčí. Jaké číslo to je?':
    'The O crystal with weight 2 is lit, the one with weight 1 is dark. What number is that?',
  '10₂ = 2 a kód 2 patří Výluce (XOR). Všechny čtyři runy počítají naráz, výhybky (multiplexory) jen pustí k lampě výsledek té, kterou kód vybral.':
    '10₂ = 2, and code 2 belongs to the Exclusion (XOR). All four runes compute at once. The switches (multiplexers) only let through the result of the rune that the code picked.',
  'Násobicí stroj': 'The Multiplying Machine',
  'Lampy mají ukázat součin A × B.': 'The lamps should show the product A × B.',
  'Natoč točité kameny sčítaček tak, aby lampy ukázaly součin A × B. Pak spusť Zkoušku.':
    'Set the turning stones of the adders so that the lamps show the product A × B. Then run the Trial.',
  'Každé Pouto (AND) je kopie: jeden krystal A krát jeden krystal B. Váha kopie je součin vah, třeba A₂ × B₁ má váhu 2.':
    'Each Bond (AND) is a copy: one A crystal times one B crystal. The weight of a copy is the product of the weights. For example, A₂ × B₁ has weight 2.',
  'Lampa s váhou 2 dostane součet dvou prostředních Pout (AND) ze sčítačky 5. Přenos sčítačky 5 a horní Pouto sečte sčítačka 6: dají lampy 4 a 8.':
    'The lamp with weight 2 gets the sum of the two middle Bonds (AND) from adder 5. Adder 6 adds the carry of adder 5 and the top Bond: they give lamps 4 and 8.',
  'Násobí se tu kopiemi a sčítáním: kopie udělají Pouta, sečtou je sčítačky.':
    'Here you multiply by copying and adding: the Bonds make the copies, the adders add them up.',
  'Součin nesedí. Nastav příklad, kde se stroj plete, a sleduj, které kopie se sčítají.':
    'The product is wrong. Set the example where the machine goes wrong and watch which copies are added.',
  'Stroj násobí a žádnou násobilku nezná.': 'The machine multiplies, and it does not know any times tables.',
  'Kopie sečtené podle vah. Tak se násobí i na papíře.': 'Copies added by their weights. You multiply the same way on paper.',
  'Stejně násobí procesor, jen s mnohem víc sloupci. Takovému stroji se dnes říká násobička.':
    'A processor multiplies the same way, only with many more columns. Today such a machine is called a multiplier.',
  'Kolik Pout potřebuje násobicí stroj pro dvě tříbitová čísla?': 'How many Bonds does a multiplying machine need for two three-bit numbers?',
  'Šest je počet krystalů, 3 + 3. Pouto (AND) ale patří každé dvojici: každý krystal A s každým krystalem B.':
    'Six is the number of crystals, 3 + 3. But every pair has its own Bond (AND): each A crystal with each B crystal.',
  'Jedno Pouto (AND) na sloupec nestačí. Každý krystal A se násobí s každým krystalem B.':
    'One Bond (AND) per column is not enough. Each A crystal is multiplied by each B crystal.',
  'Osm je počet čísel, která zapíšou tři krystaly. Kopií je 3 · 3.': 'Eight is how many numbers three crystals can write. There are 3 × 3 copies.',
  'Každý krystal A se násobí s každým krystalem B.': 'Each A crystal is multiplied by each B crystal.',
  'Každý krystal A s každým krystalem B: 3 · 3 = 9 kopií.': 'Each A crystal with each B crystal: 3 × 3 = 9 copies.',
  'Velká brána Hlubiny': 'Great Gate of the Depths',
  'Srdce Observatoře kdysi utichlo, ale jeho stroje znáš.': 'The Heart of the Observatory fell silent long ago, but you know its machines.',
  'Brána chce totéž, co má ono: paměť, tep a runy v jednom.': 'The gate wants what the Heart has: memory, pulse and runes in one.',
  'Velká brána Hlubiny je otevřená.': 'The Great Gate of the Depths is open.',
  'Volič operace teď i sčítá a lampa přenos hlásí vyšší řád. Takhle vypadá skutečná aritmeticko-logická jednotka (ALU), jen má víc operací a víc krystalů.':
    'Now the operation selector can add too, and the carry lamp shows the higher digit. This is what a real arithmetic logic unit (ALU) looks like, only with more operations and more crystals.',
  'Paměť, tep, sčítačka a ALU: ze stejných součástek je složené Srdce Observatoře.':
    'Memory, pulse, adder and ALU: the Heart of the Observatory is built from the same components.',
  'Počítadlo s chodem': 'Counter with a Run Crystal',
  'První zkouška: natoč točité kameny tak, aby počítadlo šlo podle pravidla brány: o kolik tep přičte a co udělá, když chod C zhasne.':
    'First trial: set the turning stones so that the counter follows the rule of the gate: how much a pulse adds, and what it does when the run crystal C is out.',
  'Pravidlo brány říká, o kolik tep přičte a co se stane se zhasnutým C. Pouto (AND) mezi pamětí a sčítačkou rozhoduje, co z paměti do sčítačky teče.':
    'The rule of the gate says how much a pulse adds and what happens when C is out. The Bond (AND) between the memory and the adder decides what flows from the memory into the adder.',
  'Co má do sčítaček téct, když C svítí, a co, když zhasne? A do které sčítačky patří světlo navíc?':
    'What should flow into the adders when C is lit, and what when it is out? And which adder should get the extra light?',
  'První zkouška: počítadlo hvězd s krystalem chodu C. Paměť, sčítačka a runy v jednom stroji.':
    'First trial: a star counter with a run crystal C. Memory, adder and runes in one machine.',
  'Brána pokaždé vylosuje, o kolik tep přičte a jestli zhasnuté C počítadlo vynuluje, nebo jen zastaví. Čti pravidlo.':
    'Each time, chance decides how much a pulse adds, and whether the counter resets or only stops when C is out. Read the rule.',
  'Počítadlo nejde podle zkoušky. Tlačítkem Od tmy zhasni paměť a projdi kroky tepem. Přičítá každý tep tolik, kolik žádá pravidlo? A co udělá tep, když C zhasne?':
    'The counter does not follow the trial. Clear the memory with From Dark and go through the steps with pulses. Does every pulse add as much as the rule demands? And what does a pulse do when C is out?',
  'Se zhasnutým chodem počítadlo stojí, nebo se vynuluje. Tak se zastavují a nulují i stopky.':
    'When the run crystal is out, the counter stops or resets. A stopwatch is stopped and reset the same way.',
  'Druhá zkouška: osaď kameny voliče operace podle kódů brány. Jeden kód je součet: natoč točité kameny tak, aby lampa výsledek při součtu ukázala nižší řád A + B a lampa přenos vyšší řád. Voliče výhybek nemusí jít po pořádku.':
    'Second trial: put runes in the stones of the operation selector to match the codes of the gate. One code is the sum: set the turning stones so that, for the sum, the result lamp shows the lower digit of A + B and the carry lamp the higher digit. The selectors of the switches may be out of order.',
  'Přečti pravidlo: který kód patří které runě a který součtu? Poloviční sčítačka stojí tam, kam výhybky (multiplexory) pustí kód součtu.':
    'Read the rule: which code belongs to which rune, and which to the sum? The half adder stands on the path that the switches (multiplexers) open for the code of the sum.',
  'Nastav kód krystaly O a jdi od lampy zpátky po cestě, kterou výhybky pustí. Výhybka (multiplexor) pustí horní cestu ○, když její volič mlčí. Kterým výstupem sčítačky teče nižší řád a kterým přenos?':
    'Set a code with the O crystals and go back from the lamp along the path that the switches open. A switch (multiplexer) opens its upper path ○ when its selector is dark. Which output of the adder gives the lower digit, and which the carry?',
  'Druhá zkouška: volič operace. Sleduj, který krystal O vede ke které výhybce.':
    'Second trial: the operation selector. Watch which O crystal leads to which switch.',
  'Jeden kód tu runu nemá. Na jeho cestě stojí poloviční sčítačka: volič operace umí i sčítat.':
    'One code has no rune here. A half adder stands on its path: the operation selector can add too.',
  'Volič vybírá runy i součet. Brána má ještě jednu otázku.': 'The selector picks the runes and the sum. The gate has one more question.',
  'Který z těchto strojů potřebuje tep?': 'Which of these machines needs a pulse?',
  'počítadlo hvězd': 'The star counter',
  'řetěz úplných sčítaček': 'The chain of full adders',
  'volič operace': 'The operation selector',
  'Řetěz sčítaček nic nepamatuje. Přenos teče hned, bez tepu, a lampy ukážou součet toho, co právě teče dovnitř.':
    'A chain of adders remembers nothing. The carry flows at once, without a pulse, and the lamps show the sum of what is flowing in right now.',
  'Strážce shody (porovnávač) nemá paměť. Lampa hned ukáže, jestli se čísla shodují.':
    'The Match Keeper (comparator) has no memory. The lamp shows at once whether the numbers match.',
  'Volič operace (ALU) vybírá výsledek podle kódu, který právě svítí. Paměť nemá, tep nepotřebuje.':
    'The operation selector (ALU) picks a result by the code that is lit right now. It has no memory and needs no pulse.',
  'Který z nich si musí pamatovat, kolik už napočítal?': 'Which of them must remember how far it has counted?',
  'Počítadlo hvězd (čítač) drží číslo v ozvěnách s tepem (klopných obvodech D). Je to sekvenční obvod: výstup záleží i na tom, co bylo dřív. Sčítačka, porovnávač i volič operace (ALU) jsou kombinační obvody: počítají jen z toho, co do nich právě teče.':
    'The star counter holds its number in pulsed resonators (D flip-flops). It is a sequential circuit: its output also depends on what came before. The adder, the comparator and the operation selector (ALU) are combinational circuits: they compute only from what is flowing into them right now.',
  'Hlubina Strojů': 'Depths of Machines',
  'Obvody a paměť': 'Circuits and memory',
  'Patro hluboko pod Zahradou. Z run tu Lumenité stavěli stroje, které počítají a pamatují si. Největší z nich, Srdce Observatoře, už dlouho mlčí.':
    'A floor deep below the Garden. Here the Lumenites built machines from runes, machines that count and remember. The greatest of them, the Heart of the Observatory, has long been silent.',
  'Sčítačky z run, porovnávač, výhybka, rozdělovač a v Hlubších síních paměť a tep.':
    'Adders made of runes, the comparator, the switch, the distributor, and in the Deeper Halls memory and the pulse.',
  'Archiv Hlasů': 'Archive of Voices',
  // content/generators4.ts
  'Číslo A rozsvítí lampu se svým číslem.': 'The number A lights the lamp with its number.',
  'Volič ve stínu pustí k lampě B, ve světle A.': 'The selector lets B through to the lamp in shadow, A in light.',
  'Volič ve stínu pustí k lampě A, ve světle B.': 'The selector lets A through to the lamp in shadow, B in light.',
  'Druhá zkouška, rozdělovač: natoč točité kameny tak, aby číslo A rozsvítilo lampu se svým číslem.':
    'Second trial, the distributor: set the turning stones so that the number A lights the lamp with its number.',
  'Druhá zkouška, výhybka: natoč točité kameny a vlož runu, aby volič pouštěl k lampě A, nebo B, jak žádá brána.':
    'Second trial, the switch: set the turning stones and put in a rune so that the selector lets A or B through to the lamp, as the gate demands.',
  'Lampa se jmenuje „stejné“. Porovnávej po sloupcích: jsou krystaly A a B v jednom sloupci stejné?':
    'The lamp is called “same”. Compare column by column: are the A and B crystals in one column the same?',
  'Rovnost (XNOR) svítí, když jsou oba krystaly stejné. Čísla jsou stejná, když se shodne každý sloupec, a to pohlídá Pouto (AND).':
    'The Equality (XNOR) is lit when both crystals are the same. The numbers are the same when every column matches, and the Bond (AND) checks that.',
  'Lampa se jmenuje „různé“. Kdy se liší dvě čísla? Musí se lišit každý sloupec, nebo stačí jeden?':
    'The lamp is called “different”. When do two numbers differ? Must every column differ, or is one enough?',
  'Výluka (XOR) svítí ve sloupci, kde se krystaly liší. Lampa má svítit, když se liší aspoň jeden sloupec, a to pohlídá Rozcestí (OR).':
    'The Exclusion (XOR) is lit in a column where the crystals differ. The lamp should be lit when at least one column differs, and the Crossroads (OR) checks that.',
  'stejné': 'same',
  'různé': 'different',
  'Lampa svítí, když A = B.': 'The lamp is lit when A = B.',
  'Lampa svítí, když se A a B liší.': 'The lamp is lit when A and B differ.',
  'Každý tep posune světlo o patro výš.': 'Every pulse moves the light one level up.',
  'Každý tep posune světlo o patro níž.': 'Every pulse moves the light one level down.',
  'Odečíst B je totéž jako přičíst převrácené B a jedničku. Třeba 3 − 2: převrácené 010 je 101, tedy 5. 3 + 5 + 1 = 9, osmička přeteče a lampy ukážou 1.':
    'Subtracting B is the same as adding flipped B and a 1. Take 3 − 2: flipped 010 is 101, which is 5. 3 + 5 + 1 = 9, the eight overflows and the lamps show 1.',
  'Kde na desce teče převrácené B? A jednička navíc má váhu 1: kterým vstupem nejlehčí sčítačky může přitéct?':
    'Where on the board does flipped B flow? And the extra 1 has weight 1: through which input of the lightest adder can it flow in?',
  'Teď rozhoduje M: když mlčí, stroj sčítá, když svítí, odčítá. Prázdný kámen nad každou sčítačkou bere B i M.':
    'Now M decides: when it is dark, the machine adds, when it is lit, it subtracts. The empty stone above each adder takes both B and M.',
  'Co dá Výluka (XOR) s M, když M mlčí, a co, když svítí? A jednička navíc má do nejlehčího sloupce přitéct jen při odčítání.':
    'What does the Exclusion (XOR) with M give when M is dark, and what when M is lit? And the extra 1 should flow into the lightest column only when subtracting.',
  'invert': 'invert',
  'Natoč točité kameny tak, aby stroj odčítal podle brány. Pak spusť Zkoušku.':
    'Set the turning stones so that the machine subtracts as the gate demands. Then run the Trial.',
  'Natoč točité kameny a do prázdných kamenů vlož runy, ať stroj sčítá i odčítá podle brány. Pak spusť Zkoušku.':
    'Set the turning stones and put runes in the empty stones so that the machine adds and subtracts as the gate demands. Then run the Trial.',
  'Lampy mají ukázat A − B. Záporný výsledek se přetočí dokola: −1 je 7, −2 je 6.':
    'The lamps should show A − B. A negative result wraps around: −1 is 7, −2 is 6.',
  'Když M mlčí, lampy ukazují A + B. Když svítí, A − B. Přes 7 a pod 0 se výsledek přetočí: 7 + 1 je 0, 0 − 1 je 7.':
    'When M is dark, the lamps show A + B. When it is lit, A − B. Above 7 and below 0 the result wraps around: 7 + 1 is 0, 0 − 1 is 7.',
  'Kód {0}.': 'Code {0}.',
  'Součet': 'Sum',
  '{0} Při součtu ukáže lampa výsledek nižší řád A + B. Lampa přenos ukazuje vyšší řád A + B při každém kódu.':
    '{0} For the sum, the result lamp shows the lower digit of A + B. The carry lamp shows the higher digit of A + B for every code.',
  'jedna': 'one',
  'Když C zhasne, má počítadlo držet své číslo.': 'When C is out, the counter should hold its number.',
  'Když C zhasne, má tep počítadlo vynulovat.': 'When C is out, a pulse should reset the counter to zero.',
  'Tep při zhasnutém C nic nezmění: počítadlo drží své číslo.': 'A pulse with C out changes nothing: the counter holds its number.',
  'Tep při zhasnutém C počítadlo vynuluje.': 'A pulse with C out resets the counter to zero.',
  'Když C zhasne, má paměť dál téct do sčítaček, jen nic navíc. Tep pak do paměti zapíše totéž číslo.':
    'When C is out, the memory should still flow into the adders, just with nothing extra. The pulse then writes the same number into the memory.',
  'Pouto (AND) pustí světlo z paměti dál, jen když svítí i jeho druhý vstup. Odkud má ten druhý vstup brát světlo, aby cesta zůstala otevřená, ať C svítí, nebo mlčí?':
    'The Bond (AND) lets the light from the memory through only when its second input is lit too. Where should that second input take its light from, so that the path stays open whether C is lit or dark?',
  'Když C zhasne, nesmí do sčítaček téct nic z paměti ani nic navíc. Tep pak do paměti zapíše nulu.':
    'When C is out, nothing from the memory and nothing extra may flow into the adders. The pulse then writes zero into the memory.',
  'Pouto (AND) pustí světlo z paměti dál, jen když svítí i jeho druhý vstup. Odkud má ten druhý vstup brát světlo, aby se cesta se zhasnutým C zavřela?':
    'The Bond (AND) lets the light from the memory through only when its second input is lit too. Where should that second input take its light from, so that the path closes when C is out?',
  'Jednička navíc patří do nejlehčí sčítačky.': 'The extra 1 belongs in the lightest adder.',
  'A jednička do nejlehčí sčítačky má přitékat jen s chodem: odkud ji vzít? Sčítačka pod lampou 2 pak přičte přenos z nejlehčí.':
    'And the 1 should flow into the lightest adder only while the run crystal is lit: where can you take it from? The adder under lamp 2 then adds the carry from the lightest one.',
  'Dvojka navíc patří do sčítačky pod lampou 2, do nejlehčí nic.':
    'The extra 2 belongs in the adder under lamp 2, and nothing extra in the lightest one.',
  'A do které sčítačky má téct chod C, aby tep přičetl dvě? Nejlehčí sčítačka nedostane nic navíc.':
    'And which adder should the run crystal C flow into, so that a pulse adds two? The lightest adder gets nothing extra.',
  'První zkouška: natoč točité kameny tak, aby počítadlo počítalo {0}, dokud svítí chod C. {1}':
    'First trial: set the turning stones so that the counter counts {0} while the run crystal C is lit. {1}',
  'po jedné': 'by ones',
  'po dvou': 'by twos',
  'Dokud svítí chod C, každý tep přičte {0}. {1}{2}': 'While the run crystal C is lit, every pulse adds {0}. {1}{2}',
  ' Po {0} přijde 0.': ' After {0} comes 0.',
  'Počítadlo nejde podle zkoušky. Tlačítkem Od tmy zhasni paměť a projdi kroky tepem. Přičte každý tep se svítícím C {0}? {1}':
    'The counter does not follow the trial. Clear the memory with From Dark and go through the steps with pulses. Does every pulse with C lit add {0}? {1}',
  'Drží počítadlo své číslo, když C zhasne?': 'Does the counter hold its number when C is out?',
  'Vynuluje se počítadlo, když C zhasne?': 'Does the counter reset when C is out?',
  'nesvítí žádná': 'neither is lit',
  'svítí jen lampa 1': 'only lamp 1 is lit',
  'svítí jen lampa 2': 'only lamp 2 is lit',
  'svítí obě': 'both are lit',
  'svítí {0} i {1}': '{0} and {1} are lit',
  'svítí jen {0}': 'only {0} is lit',
  'svítí {0}, {1} mlčí': '{0} are lit, {1} is dark',
  'Lampa 1 je Výluka (XOR), ne Rozcestí (OR): u dvou světel zhasne. 1 + 1 = 10₂.':
    'Lamp 1 is the Exclusion (XOR), not the Crossroads (OR): with two lights it goes dark. 1 + 1 = 10₂.',
  'Chybí přenos. 1 + 1 = 10₂: dole zůstane stín a jednička teče do lampy 2.':
    'The carry is missing. 1 + 1 = 10₂: the lower digit stays in shadow and the 1 flows to lamp 2.',
  'Dvě světla nezmizí. 1 + 1 = 10₂, takže svítí lampa 2.': 'Two lights do not vanish. 1 + 1 = 10₂, so lamp 2 is lit.',
  'Lampa 2 je přenos, Pouto (AND). Svítí, jen když svítí A i B.': 'Lamp 2 is the carry, the Bond (AND). It is lit only when both A and B are lit.',
  'Obě lampy by byly 11₂, tedy tři. Ze dvou světel je nejvýš 1 + 1 = 10₂.':
    'Both lamps would be 11₂, which is three. Two lights give 1 + 1 = 10₂ at most.',
  'Jedno světlo dá 1. Lampa 1 je Výluka (XOR): svítí, když svítí právě jeden vstup.':
    'One light gives 1. Lamp 1 is the Exclusion (XOR): it is lit when exactly one input is lit.',
  'Na vstupech Malého počtáře (poloviční sčítačky) {0}. Co ukážou lampy 2 a 1?':
    'At the inputs of the Little Reckoner (half adder), {0}. What will lamps 2 and 1 show?',
  'Lampa 1 je nižší řád součtu, lampa 2 přenos. Kolik je to dvojkově?':
    'Lamp 1 is the lower digit of the sum, lamp 2 the carry. What is the sum in binary?',
  '{0} + {1} = {2}. Lampa 2 je přenos, Pouto (AND), lampa 1 nižší řád, Výluka (XOR).':
    '{0} + {1} = {2}. Lamp 2 is the carry, the Bond (AND). Lamp 1 is the lower digit, the Exclusion (XOR).',
  'Přenos P se nesečetl. {0} + {1} = {2}, ale do sloupce teče i P: {3} + {4} + 1 = {5}.':
    'The carry P was not added. {0} + {1} = {2}, but P flows into the column too: {3} + {4} + 1 = {5}.',
  'Lampa 1 není Rozcestí (OR). Je to nižší řád a svítí jen při lichém počtu světel. Při dvou světlech zhasne: 1 + 1 = 10₂.':
    'Lamp 1 is not the Crossroads (OR). It is the lower digit and is lit only for an odd number of lights. With two lights it goes dark: 1 + 1 = 10₂.',
  'To by byl součet {0}. Svítí {1}: {2} + {3} + {4} = {5}.': 'That would be a sum of {0}. The inputs give {1}: {2} + {3} + {4} = {5}.',
  'Na vstupech Velkého počtáře {0}. Co ukážou lampy 2 a 1?': 'At the inputs of the Great Reckoner, {0}. What will lamps 2 and 1 show?',
  'Sečti všechna tři světla, i přenos P. Kolik je to dvojkově?': 'Add up all three inputs, the carry P too. What is the sum in binary?',
  '{0} + {1} + {2} = {3} = {4}. Lampa 1 je nižší řád: Výluka (XOR) A a B a za ní Výluka s P. Svítí tedy při lichém počtu světel. Lampa 2 je přenos doleva.':
    '{0} + {1} + {2} = {3} = {4}. Lamp 1 is the lower digit: the Exclusion (XOR) of A and B, followed by an Exclusion with P. So it is lit for an odd number of lights. Lamp 2 is the carry to the left.',
  'jen když volič mlčí': 'only when the selector is dark',
  'jen když volič svítí': 'only when the selector is lit',
  'pokaždé, ať je volič jakýkoli': 'always, whatever the selector does',
  'nikdy, ať je volič jakýkoli': 'never, whatever the selector does',
  'Ve {0} voliče teče {1}, a {2} {3}.': 'With the selector in {0}, {1} flows through, and {2} is {3}.',
  'světle': 'light',
  'stínu': 'shadow',
  'Přehozený volič. ': 'That has the selector the wrong way round. ',
  'svítí, jen když volič mlčí': 'is lit only when the selector is dark',
  'svítí, jen když volič svítí': 'is lit only when the selector is lit',
  'svítí pokaždé, ať je volič jakýkoli': 'is always lit, whatever the selector does',
  'nesvítí nikdy, ať je volič jakýkoli': 'is never lit, whatever the selector does',
  'Krystal A výhybky {0}, krystal B {1}. Kdy svítí lampa?': 'In a switch, crystal A is {0} and crystal B is {1}. When is the lamp lit?',
  'Kterou cestu pustí volič ve stínu a kterou ve světle?': 'Which path does the selector open in shadow, and which in light?',
  'Volič ve stínu pouští k lampě A, ve světle B. A {0} a B {1}, takže lampa {2}.':
    'The selector lets A through to the lamp in shadow, B in light. A is {0} and B is {1}, so the lamp {2}.',
  'lampy 4, 2 a 1': 'lamps 4, 2 and 1',
  'lampy {0}': 'lamps {0}',
  'Čteš zrcadlově. Nejtěžší krystal, čtyřka, stojí vlevo: {0} = {1} = {2}.':
    'You are reading it backwards. The heaviest crystal, the four, stands on the left: {0} = {1} = {2}.',
  'Rozdělovač rozsvítí právě jednu lampu: tu s číslem {0} = {1}.': 'The distributor lights exactly one lamp: the one with the number {0} = {1}.',
  'To je počet světel. Každý krystal ale váží jinak: {0} = {1}.': 'That is the number of lights. But each crystal has a different weight: {0} = {1}.',
  'Lampa {0} svítí pro {1}.': 'Lamp {0} is lit for {1}.',
  'Rozdělovač se třemi krystaly A (váhy 4, 2, 1) dostane {0}. Co se rozsvítí?':
    'A distributor with three A crystals (weights 4, 2, 1) gets {0}. What lights up?',
  'Sečti váhy svítících krystalů. Kolik lamp rozdělovač rozsvítí?':
    'Add up the weights of the lit crystals. How many lamps does the distributor light?',
  '{0} = {1} = {2}. Rozdělovač rozsvítí jedinou lampu, lampu {3}. Ostatní mlčí.':
    '{0} = {1} = {2}. The distributor lights a single lamp, lamp {3}. The others are dark.',
  'Chybí nejtěžší lampa. Přenos z poslední sčítačky ji rozsvítí.': 'The heaviest lamp is missing. The carry from the last adder lights it.',
  'Sečteno sloupec po sloupci bez přenosů.': 'Added column by column, without the carries.',
  'Tohle by ukázalo Rozcestí (OR) po sloupcích. Sčítačka posílá přenos doleva.':
    'This is what the Crossroads (OR) would show, column by column. An adder sends the carry to the left.',
  'To je {0}, o {1} {2} než součet {3} + {4}.': 'That is {0}, {1} {2} than the sum {3} + {4}.',
  'víc': 'more',
  'méně': 'less',
  'Řetěz tří sčítaček sčítá A = {0} a B = {1}. Co ukážou čtyři lampy součtu?':
    'A chain of three adders adds A = {0} and B = {1}. What will the four lamps of the sum show?',
  'Sečti {0} + {1} a zapiš výsledek čtyřmi krystaly s vahami 8, 4, 2, 1.':
    'Add {0} + {1} and write the result with four crystals of weights 8, 4, 2, 1.',
  '{0} + {1} = {2} = {3}. Přenos z poslední sčítačky rozsvítí čtvrtou lampu.':
    '{0} + {1} = {2} = {3}. The carry from the last adder lights the fourth lamp.',
  'Tři krystaly unesou nejvýš 7. Po sedmičce počítadlo přeteče na 0.': 'Three crystals can hold 7 at most. After seven, the counter overflows to 0.',
  'Tep přičítá, neodčítá.': 'A pulse adds, it does not subtract.',
  'O jeden tep víc. Počítej tepy od čísla, které počítadlo ukazuje teď.':
    'One pulse too many. Count the pulses from the number the counter shows now.',
  'Počítej tepy po jednom od {0}: po sedmičce přijde 0, takže zbude {1}.':
    'Count the pulses one by one from {0}: after seven comes 0, so {1} is left.',
  'Tříbitové počítadlo hvězd ukazuje {0}. Co ukáže po {1} tepech?': 'A three-bit star counter shows {0}. What will it show after {1} pulses?',
  'Každý tep přičte jedna. Tři krystaly unesou nejvýš 7, pak počítadlo přeteče na 0.':
    'Every pulse adds one. Three crystals can hold 7 at most, then the counter overflows to 0.',
  '{0} + {1} = {2}, ale tři krystaly unesou nejvýš 7. Po sedmičce počítadlo přeteče na 0, takže zbude {3}.':
    '{0} + {1} = {2}, but three crystals can hold 7 at most. After seven, the counter overflows to 0, so {3} is left.',
  // content/machines.ts
  'součet': 'sum',
  'Lampy mají ukázat součet A + B + {0}.': 'The lamps should show the sum A + B + {0}.',
  'Lampy mají ukázat součet A + B.': 'The lamps should show the sum A + B.',
  'číslo': 'number',
  'paměť': 'memory',
  'hvězdy': 'stars',
  'výsledek': 'result',
  'přenos': 'carry',
  'operace': 'operation',
  // content/act4.ts
  'Srdce Observatoře také. Poslouchej: jeden úder, pak zase ticho.': 'So is the Heart of the Observatory. Listen: one beat, then silence again.',
};
