/** Anglický slovník: Patro I. Klíč je česká věta z kódu, pravidla a slovníček v docs/PREKLAD.md. */
export const ACT1: Record<string, string> = {
  // content/act1.ts
  'Probuzení': 'Awakening',
  'Probuď krystal.': 'Wake the crystal.',
  'Krystal před tebou čeká na dotek.': 'The crystal in front of you is waiting for a touch.',
  'Dotkni se krystalu.': 'Touch the crystal.',
  'Světlo. Po tak dlouhé době.': 'Light. After such a long time.',
  'Jsem Echo, hlas, který tu zůstal.': 'I am Echo, the voice that stayed here.',
  'Observatoř se probouzí.': 'The Observatory is waking.',
  'Ticho': 'Silence',
  'Napodob krystal ve stěně.': 'Copy the crystal in the wall.',
  'Porovnej krystal s reliéfem ve stěně.': 'Compare the crystal with the carving in the wall.',
  'Když krystal ve stěně svítí, rozsviť i svůj. Když mlčí, svůj zhasni.':
    'When the crystal in the wall is lit, light yours too. When it is dark, put yours out.',
  'Krystal umí svítit. Umí ale i mlčet.': 'A crystal can shine. But it can also be silent.',
  'Stěna si pamatuje, jak kdysi zářil. Napodob ji.': 'The wall remembers how it once shone. Copy it.',
  'Svítí. Teď stěna ztichla.': 'It is lit. Now the wall has fallen silent.',
  'Mlčí. I ticho je zpráva.': 'It is silent. Silence is a message too.',
  'Jeden krystal: svítí, nebo mlčí. Nic mezi tím.': 'One crystal: lit or dark. Nothing in between.',
  'Na tomhle stála celá věda Lumenitů.': 'All the science of the Lumenites stood on this.',
  'Ani jeden zbytečný dotek.': 'Not one wasted touch.',
  'Dvě světla': 'Two Lights',
  'Napodob kombinaci vyrytou ve stěně.': 'Copy the combination carved in the wall.',
  'Porovnej krystaly s reliéfem ve stěně.': 'Compare the crystals with the carving in the wall.',
  'Rozsviť krystaly na místech, kde ve stěně září, a zhasni ty ostatní.':
    'Light the crystals in the places where they shine in the wall, and put out the others.',
  'Dva krystaly. Stěna si pamatuje, jak kdysi svítily.': 'Two crystals. The wall remembers how they once shone.',
  'Lumenité každé takové kombinaci říkali {{podoba|podoby}}.': 'The Lumenites called each such combination a {{form|podoby}}.',
  'Napodob, co vidíš.': 'Copy what you see.',
  'Ano. Pravý svítí, levý mlčí.': 'Yes. The right one is lit, the left one is silent.',
  'Zbývá poslední kombinace. Ta nejtišší.': 'One last combination remains. The quietest one.',
  'Dva krystaly, čtyři kombinace. Víc jich není.': 'Two crystals, four combinations. There are no more.',
  'Lumenité psali jen dvěma znaky: světlem a stínem. Kodex ti je teď přeloží.':
    'The Lumenites wrote with only two signs: light and shadow. Now the Codex will translate them for you.',
  'Kolik kombinací?': 'How Many Combinations?',
  'Najdi všechny kombinace tří krystalů.': 'Find all the combinations of three crystals.',
  'Nech levý krystal ve stínu. Kolik kombinací dají dva pravé krystaly?':
    'Leave the leftmost crystal in shadow. How many combinations do the two crystals on the right make?',
  'Projdi čtyři kombinace dvou pravých krystalů. Pak rozsviť levý a projdi tytéž čtyři pozpátku.':
    'Go through the four combinations of the two crystals on the right. Then light the leftmost one and go through the same four backwards.',
  'Tři krystaly. Kolik různých kombinací dokážou utvořit?': 'Three crystals. How many different combinations can they make?',
  'Každou novou kombinaci si deska zapamatuje. I tma, ve které stojíš, je kombinace. Ta první.':
    'The tablet remembers every new combination. Even the dark you stand in is a combination. The first one.',
  'Deska roste. Kde asi skončí?': 'The tablet is growing. Where will it end?',
  'Pořád roste. Kolik kombinací tři krystaly vůbec mají?': 'Still growing. Just how many combinations do three crystals have?',
  'Tuhle kombinaci už deska zná.': 'The tablet already knows this combination.',
  'Osm kombinací. Podívej se na desku: nahoře má levý krystal stín, dole světlo. V každé půlce jsou čtyři kombinace dvou krystalů.':
    'Eight combinations. Look at the tablet: in the top half the leftmost crystal is in shadow, in the bottom half it is lit. Each half holds the four combinations of two crystals.',
  'Každý krystal zdvojí svět. To byl první zákon Lumenitů.': 'Every crystal doubles the world. That was the first law of the Lumenites.',
  'Sedm doteků na osm kombinací, pokaždé jediná změna. Tenhle postup má i moderní jméno: Grayův kód.':
    'Seven touches for eight combinations, a single change each time. This method has a modern name too: Gray code.',
  'Váhy kamenů': 'Weights of the Stones',
  'Oltář žádá světlo o přesné váze.': 'The altar demands light of an exact weight.',
  'Rozsviť vždy jen jeden krystal a sleduj, kolik světlo váží.': 'Light only one crystal at a time and watch how much the light weighs.',
  'Začni nejtěžším krystalem, který se ještě vejde do požadované váhy. Pak pokračuj doprava.':
    'Start with the heaviest crystal that still fits into the demanded weight. Then go on to the right.',
  'Zvýrazněný krystal je potřeba přepnout.': 'The highlighted crystal needs to be flipped.',
  'Tyto krystaly nejsou stejné. Každý nese jinou váhu.': 'These crystals are not the same. Each one carries a different weight.',
  'Oltář žádá přesnou váhu světla. Zjisti, kolik který krystal váží.':
    'The altar demands an exact weight of light. Find out how much each crystal weighs.',
  'Jediný rozsvícený krystal prozradí svou váhu. Kámen si ji zapamatuje. A když znáš všechny váhy kromě jedné, dopočítá ji ze součtu.':
    'A crystal lit alone reveals its weight. The stone remembers it. And when you know all the weights but one, the stone works out the last one from the sum.',
  'Čtyři, dvě, jedna. Vidíš ten vzorec?': 'Four, two, one. Do you see the pattern?',
  'Oltář přijal. V zápisníku vidíš totéž moderním zápisem.': 'The altar has accepted. In the ledger you see the same thing in modern notation.',
  'Každý krystal váží dvakrát víc než soused vpravo.': 'Each crystal weighs twice as much as its neighbour on the right.',
  'Lumenité nezapisovali čísla znaky, ale váhou světla.': 'The Lumenites did not write numbers with digits, but with the weight of light.',
  'Žádný zbytečný dotek. Váhy už znáš.': 'No wasted touch. You know the weights now.',
  'Čtyři váhy': 'Four Weights',
  'Začni zleva: kolik asi váží největší krystal? Odhadni to, pak rozsviť jen ten krystal.':
    'Start from the left: how much might the largest crystal weigh? Estimate it, then light only that crystal.',
  'Hladový postup: vezmi největší váhu, která se vejde, odečti ji a pokračuj se zbytkem.':
    'The greedy method: take the largest weight that fits, subtract it and go on with what is left.',
  'Čtvrtý krystal. Větší než ostatní.': 'A fourth crystal. Larger than the others.',
  'Kolik asi váží? Odhadni to dřív, než se rozsvítí.': 'How much might it weigh? Make an estimate before it lights up.',
  'Na dveřích komnat jsou vytesané {{glyfy|glyf}}, čtveřice krystalů. Možná je jednou přečteš.':
    '{{Glyphs|glyf}}, quartets of crystals, are carved on the chamber doors. Perhaps one day you will read them.',
  'Osm. Sedí to s tvým odhadem?': 'Eight. Does it match your estimate?',
  'Osm, čtyři, dvě, jedna. Víc vah tu není.': 'Eight, four, two, one. There are no more weights here.',
  'Čtvrté číslo sedí. Víc jich oltář nechce.': 'The fourth number is right. The altar asks for no more.',
  'Čtyři krystaly: šestnáct kombinací, váhy od nuly do patnácti.': 'Four crystals: sixteen combinations, weights from zero to fifteen.',
  'Předsíň se probouzí.': 'The Antechamber is waking.',
  'Bez jediného zbytečného doteku. Lumenité by byli spokojeni.': 'Without a single wasted touch. The Lumenites would be pleased.',
  'Čtení nápisů': 'Reading Inscriptions',
  'Přečti nápis a nastav jeho váhu na kotoučích.': 'Read the inscription and set its weight on the dials.',
  'Které krystaly svítí? A kolik který váží?': 'Which crystals are lit? And how much does each one weigh?',
  'Zprava váží 1, 2, 4, 8. Sečti váhy svítících krystalů, zhasnuté přeskoč.':
    'From the right they weigh 1, 2, 4, 8. Add up the weights of the lit crystals and skip the dark ones.',
  'Stěny jsou plné nápisů. Lumenité jimi zapisovali čísla.': 'The walls are full of inscriptions. This is how the Lumenites wrote numbers.',
  'Kotouče zapadly. První nápis je přečtený.': 'The dials clicked into place. The first inscription is read.',
  'Teď váhy zmizí. Velikost krystalů ti ještě napoví.': 'Now the weights will vanish. The size of the crystals will still help you.',
  'A teď jsou krystaly stejné. Nejtěžší stojí vlevo.': 'And now the crystals are all the same size. The heaviest stands on the left.',
  'Čteš rychleji než já.': 'You read faster than I do.',
  'Stěna je přečtená. Zbývá jedna otázka.': 'The wall has been read. One question remains.',
  'Kotouče nezapadly. Porovnej obě kombinace.': 'The dials did not click into place. Compare the two combinations.',
  'Číst světlo je snadné: sečti váhy krystalů, které svítí.': 'Reading light is easy: add up the weights of the crystals that are lit.',
  'Stín neváží nic.': 'Shadow weighs nothing.',
  'Každý nápis napoprvé.': 'Every inscription on the first try.',
  'Brána Předsíně': 'Gate of the Antechamber',
  'Rozsviť krystaly tak, aby světlo vážilo, kolik žádá brána.': 'Light the crystals so that the light weighs what the gate demands.',
  'Čtyři krystaly váží zprava 1, 2, 4, 8.': 'The four crystals weigh, from the right, 1, 2, 4, 8.',
  'Číst: sečti váhy svítících krystalů. Psát: začni největší váhou, která se vejde, a se zbytkem pokračuj doprava.':
    'To read: add up the weights of the lit crystals. To write: start with the largest weight that fits and go on to the right with what is left.',
  'Tyhle dveře neotevře síla. Projde jen ten, kdo umí světlem číst i psát.':
    'Strength will not open these doors. Only those who can read and write with light may pass.',
  'Pět zkoušek, čtyři krystaly, žádné váhy ani součet.': 'Five trials, four crystals, no weights and no sum.',
  'Zapsáno. Teď čti.': 'Written. Now read.',
  'Správně. Brána se pohnula.': 'Correct. The gate moved.',
  'Teď nejtěžší světlo čtyř krystalů.': 'Now the heaviest light of four crystals.',
  'Brána se nepohnula. Porovnej obě kombinace.': 'The gate did not move. Compare the two combinations.',
  'Brána Předsíně se otevírá. Za ní vedou schody do Síně Počtářů, kde se světla začnou sčítat.':
    'The Gate of the Antechamber is opening. Behind it, stairs lead to the Hall of Reckoners, where lights are added.',
  'A na dveřích se rozsvítila čtvrtá strana glyfu: Hlubší síně Předsíně jsou otevřené.':
    'And on the door, the fourth side of the glyph lit up: the Deeper Halls of the Antechamber are open.',
  'Bez jediné chyby a bez zbytečného doteku.': 'Without a single mistake or wasted touch.',
  'Skryté váhy': 'Hidden Weights',
  'Váhy zmizely. Oltář přesto žádá přesnou váhu.': 'The weights have vanished. The altar still demands an exact weight.',
  'Váhy zmizely, ale zákon zůstal. Kolik váží krystal úplně vpravo? A jeho soused?':
    'The weights have vanished, but the law remains. How much does the rightmost crystal weigh? And its neighbour?',
  'Zprava 1, 2, 4, 8, 16. Vezmi největší váhu, která se vejde, odečti ji a pokračuj se zbytkem.':
    'From the right 1, 2, 4, 8, 16. Take the largest weight that fits, subtract it and go on with what is left.',
  'Hlubší síně. Sem chodili jen ti nejzvídavější z Lumenitů.': 'The Deeper Halls. Only the most curious of the Lumenites came here.',
  'Tady kámen váhy zapomněl. A krystaly jsou si podobné jako vejce vejci.':
    'Here the stone has forgotten the weights. And the crystals are as alike as drops of water.',
  'Pátý krystal je nový. Kolik asi váží? Zákon už znáš.': 'The fifth crystal is new. How much might it weigh? You already know the law.',
  'Přijato. Váhy nosíš v hlavě.': 'Accepted. You carry the weights in your head.',
  'Teď i součet zmizí. Zákon zůstal.': 'Now the sum will vanish too. The law remains.',
  'Šestnáct a víc. Bez pátého krystalu by to nešlo.': 'Sixteen and more. It could not be done without the fifth crystal.',
  'Váhy nejsou vyryté v kameni, ale v zákoně.': 'The weights are not carved in the stone, but in the law.',
  'Jedna, dvě, čtyři, osm, šestnáct. Tuhle řadu si zapamatuj.': 'One, two, four, eight, sixteen. Remember this row.',
  'Ani jeden zbytečný dotek, a to bez vah.': 'Not one wasted touch, and all without weights.',
  'Sudé a liché': 'Even and Odd',
  'Liché číslo': 'An odd number',
  'Liché číslo má rozsvícený pravý krystal, ten s váhou 1. Všechny ostatní váhy jsou sudé.':
    'An odd number has the rightmost crystal lit, the one of weight 1. All the other weights are even.',
  'Sudé číslo větší než 8': 'An even number greater than 8',
  'Sudé číslo má pravý krystal ve stínu. Větší než 8 potřebuje k osmičce ještě další světlo.':
    'An even number has the rightmost crystal in shadow. To be greater than 8, it needs the eight and at least one more light.',
  'Liché číslo menší než 6': 'An odd number less than 6',
  'Lichou váhu má jen pravý krystal. Zbytek musí vážit nejvýš 4.': 'Only the rightmost crystal has an odd weight. The rest must weigh at most 4.',
  'Číslo dělitelné čtyřmi, ale ne osmi': 'A number divisible by four, but not by eight',
  'Dělitelné čtyřmi má oba pravé krystaly ve stínu, jinak by zbyla jednička, dvojka nebo trojka. Aby nebylo dělitelné osmi, musí svítit krystal s váhou 4.':
    'A number divisible by four has the two rightmost crystals in shadow, otherwise one, two or three would be left over. So that it is not divisible by eight, the crystal of weight 4 must be lit.',
  'Číslo dělitelné osmi (ne nula)': 'A number divisible by eight (not zero)',
  'Dělitelné osmi má tři pravé krystaly ve stínu. Ve čtyřech krystalech je to jen osmička.':
    'A number divisible by eight has the three rightmost crystals in shadow. With four crystals, that is only eight itself.',
  'Oltář nežádá číslo, ale druh čísla. Rozsviť kterékoli, které se hodí.':
    'The altar does not demand a number, but a kind of number. Light any number that fits.',
  'Zkus pár lichých čísel za sebou: 1, 3, 5, 7. Co mají společného?':
    'Try a few odd numbers one after another: 1, 3, 5, 7. What do they have in common?',
  'Liché je číslo, které má rozsvícený pravý krystal. Dělitelné čtyřmi má vpravo dva stíny, osmi tři.':
    'An odd number has the rightmost crystal lit. A number divisible by four has two shadows on the right, one divisible by eight has three.',
  'Oltář se dělí na sudou a lichou stranu.': 'The altar is split into an even side and an odd side.',
  'Nežádá číslo, jen jeho druh. Který krystal o tom rozhoduje?': 'It does not demand a number, only its kind. Which crystal decides?',
  'Liché. Podívej se, který krystal svítí u každého lichého čísla.': 'Odd. See which crystal is lit in every odd number.',
  'Sudé: pravý krystal mlčí. Jen jednička je lichá váha.': 'Even: the rightmost crystal is silent. One is the only odd weight.',
  'Dělitelné čtyřmi: dva pravé krystaly ve stínu. Třetí zprava svítí, a tak osmi dělitelné není.':
    'Divisible by four: two shadows on the right. The third from the right is lit, so not divisible by eight.',
  'Osmička: tři stíny vpravo.': 'Eight: three shadows on the right.',
  'O lichosti rozhoduje jediný krystal, ten pravý.': 'A single crystal decides between odd and even: the rightmost one.',
  'Kolik stínů je vpravo, tolikrát jde číslo půlit beze zbytku. V Síni Počtářů to uvidíš na pákách.':
    'Each shadow at the right end is one halving with no remainder. You will see it on the levers in the Hall of Reckoners.',
  'Žádný zbytečný dotek.': 'No wasted touch.',
  'Nejvyšší světlo': 'The Highest Light',
  'Osm krystalů, celá oktáva. Oltář žádá světlo o přesné váze.': 'Eight crystals, a whole octave. The altar demands light of an exact weight.',
  'Kolik váží pět krystalů vpravo, když svítí všechny?': 'How much do the five rightmost crystals weigh when they are all lit?',
  'Samá světla vpravo dají vždy o jedna méně než váha dalšího krystalu: 1 + 2 + 4 + 8 + 16 = 31 = 32 − 1.':
    'Lights side by side from the right end always add up to one less than the weight of the next crystal: 1 + 2 + 4 + 8 + 16 = 31 = 32 − 1.',
  'Osm krystalů v řadě. Lumenité jim říkali oktáva.': 'Eight crystals in a row. The Lumenites called them an octave.',
  'Bez vah a bez součtu. Zákony už znáš.': 'No weights and no sum. You already know the laws.',
  'Pět světel vedle sebe: 31. O jedna méně než šestá váha.': 'Five lights side by side: 31. One less than the sixth weight.',
  'Třicet dva. Jedna navíc zhasla pět krystalů a rozsvítila šestý.': 'Thirty-two. One more put out five crystals and lit the sixth.',
  'Šest světel: 63. Zase o jedna méně než další váha.': 'Six lights: 63. Again one less than the next weight.',
  'Celá oktáva svítí. Těžší světlo z osmi krystalů neexistuje.': 'The whole octave is lit. Eight crystals can make no heavier light.',
  'Samá světla dají vždy o jedna méně než další váha.': 'Fill the row with light from the right: it always weighs one less than the next weight.',
  'Oktáva krystalů unese 256 kombinací, od 0 do 255.': 'An octave of crystals holds 256 combinations, from 0 to 255.',
  'Ani jeden zbytečný dotek, a to na osmi krystalech.': 'Not one wasted touch, and on eight crystals.',
  'Tichý krok': 'The Silent Step',
  'Projdi všech šestnáct kombinací tak, aby se žádná neopakovala. Tlačítko Zpět vrátí poslední krok.':
    'Go through all sixteen combinations without repeating any. The Undo button takes back the last step.',
  'Vzpomeň si na Kolik kombinací: deska se rozdělila podle levého krystalu. Projdi nejdřív polovinu se stínem vlevo.':
    'Think back to How Many Combinations? There the tablet was split by the leftmost crystal. First go through the half with shadow on the left.',
  'Zrcadlo: projdi osm kombinací tří pravých krystalů, pak rozsviť levý a projdi těch osm pozpátku.':
    'The mirror: go through the eight combinations of the three crystals on the right, then light the leftmost one and go through those eight backwards.',
  'Tudy Lumenité chodili po špičkách: každým krokem jediná změna.': 'Here the Lumenites walked on tiptoe: a single change with every step.',
  'Šestnáct kombinací a ani jedna dvakrát. Krystal, který vede na známou kombinaci, se nepohne.':
    'Sixteen combinations and none of them twice. A crystal that leads to a known combination will not move.',
  'Polovina cesty.': 'Half of the path.',
  'Poslední krok.': 'The last step.',
  'Šestnáct kombinací a každá právě jednou.': 'Sixteen combinations, each exactly once.',
  'Tichý krok má i moderní jméno: Grayův kód.': 'The Silent Step has a modern name too: Gray code.',
  'Polovina cesty, zrcadlo a druhá polovina pozpátku.': 'Half of the path, the mirror, and the other half backwards.',
  'Celá cesta napoprvé.': 'The whole path on the first try.',
  'Velký nápis': 'The Great Inscription',
  'Rozsviť krystaly tak, aby světlo vážilo, kolik žádá nápis.': 'Light the crystals so that the light weighs what the inscription demands.',
  'Nápis plyne zleva po jednom krystalu a starší zhasínají. Po každém krystalu nastav na kotoučích váhu všeho, co už prošlo.':
    'The inscription flows from the left, one crystal at a time, and the older ones go dark. After each crystal, set the dials to the weight of everything that has passed so far.',
  'Každý nový krystal přibude vpravo a všechny starší se posunou o místo doleva. Co to udělá s jejich váhou?':
    'Each new crystal is added on the right and all the older ones move one place to the left. What does that do to their weight?',
  'Krystal o místo vlevo váží dvakrát víc. Zdvoj váhu, která zapadla naposledy, a přičti nový krystal: světlo 1, stín 0.':
    'A crystal one place further left weighs twice as much. Double the weight that last clicked into place and add the new crystal: light 1, shadow 0.',
  'Oktáva váží zprava 1, 2, 4, 8, 16, 32, 64, 128.': 'The octave weighs, from the right, 1, 2, 4, 8, 16, 32, 64, 128.',
  'Čtení: sečti váhy svítících krystalů. Zápis: začni u 128 a ber každou váhu, která se ještě vejde.':
    'Reading: add up the weights of the lit crystals. Writing: start at 128 and take every weight that still fits.',
  'Nápis přes celou stěnu: oktáva v jediném slově.': 'An inscription across the whole wall: an octave in a single word.',
  'Tři kotouče, osm krystalů. Váhy už znáš až po sto dvacet osm.':
    'Three dials, eight crystals. You already know the weights up to one hundred and twenty-eight.',
  'Poslední nápis plyne zleva. Kolik krystalů přijde, nevíš.':
    'The last inscription flows from the left. How many crystals will come, you do not know.',
  'Celý nápis se rozsvítil. Každý nový krystal zdvojil váhu všeho vlevo od sebe.':
    'The whole inscription lit up. Each new crystal doubled the weight of everything to its left.',
  'Oktáva unese čísla od nuly do dvou set padesáti pěti.': 'An octave holds numbers from zero to two hundred and fifty-five.',
  'A každé z nich teď umíš přečíst i zapsat.': 'And now you can read and write every one of them.',
  'Stejně čte počítač dvojkové číslo z textu: zleva, a s každou číslicí zdvojí a přičte.':
    'A computer reads a binary number from text in the same way: from the left, and with each digit it doubles and adds.',
  'Celá oktáva bez chyby a bez zbytečného doteku.': 'A whole octave without a mistake or a wasted touch.',
  'Řeč glyfů': 'Speech of Glyphs',
  'Přečti čtveřici krystalů a nastav na kotouči její glyf.': 'Read the quartet of crystals and set its glyph on the dial.',
  'Rozsviť krystaly podle glyfu, který žádá nápis.': 'Light the crystals to match the glyph the inscription demands.',
  'Podívej se na glyf na kotouči: čtyři strany, čtyři krystaly.': 'Look at the glyph on the dial: four sides, four crystals.',
  'Glyf čti po směru hodinových ručiček od horní strany: horní váží 8, pravá 4, dolní 2, levá 1. Krystaly zleva také 8, 4, 2, 1.':
    'Read the glyph clockwise from the top side: the top weighs 8, the right 4, the bottom 2, the left 1. The crystals, from the left, also weigh 8, 4, 2, 1.',
  'Podívej se na dveře komnat: čtyři strany, čtyři světla.': 'Look at the chamber doors: four sides, four lights.',
  'Každá čtveřice krystalů má svůj glyf. Šestnáct kombinací, šestnáct znaků.':
    'Every quartet of crystals has its own glyph. Sixteen combinations, sixteen signs.',
  'Kotouč zapadl. Glyf sedí.': 'The dial clicked into place. The glyph is right.',
  'Teď opačně: z glyfu rozsviť krystaly.': 'Now the other way: light the crystals from the glyph.',
  'Glyf a čtveřice jsou jedno a totéž, jen jinak napsané.': 'A glyph and a quartet are one and the same, only written differently.',
  'Kotouč nezapadl. Porovnej obě kombinace.': 'The dial did not click into place. Compare the two combinations.',
  'Glyfy Lumenitů jsou šestnáctková soustava. Moderně se píšou 0 až 9 a A až F.':
    'The glyphs of the Lumenites are the hexadecimal system. Today they are written 0 to 9 and A to F.',
  'Číslo komnaty na dveřích teď umíš přečíst.': 'Now you can read the chamber number on the door.',
  'Každý glyf napoprvé.': 'Every glyph on the first try.',
  'Dvojznak': 'Twin Glyph',
  'Přečti oktávu jako dva glyfy a nastav je na kotoučích.': 'Read the octave as two glyphs and set them on the dials.',
  'Rozsviť oktávu podle dvou glyfů, které žádá nápis.': 'Light the octave to match the two glyphs the inscription demands.',
  'Rozděl oktávu na dvě čtveřice. Každá je jeden glyf.': 'Split the octave into two quartets. Each one is one glyph.',
  'Levá čtveřice patří na levý kotouč, pravá na pravý. Každou čti zvlášť: 8, 4, 2, 1.':
    'The left quartet belongs on the left dial, the right one on the right dial. Read each one separately: 8, 4, 2, 1.',
  'Kolik glyfů unese celou oktávu? Stačí jeden dvojznak.': 'How many glyphs does a whole octave need? One twin glyph is enough.',
  'Levá čtveřice, pravá čtveřice. Dva znaky místo osmi světel.': 'Left quartet, right quartet. Two signs instead of eight lights.',
  'Dva glyfy, jedna oktáva.': 'Two glyphs, one octave.',
  'Poslední dvojznak.': 'The last Twin Glyph.',
  'Ještě jedno. Levý glyf váží šestnáctkrát víc než pravý: dvojznak 10 neváží deset, ale šestnáct.':
    'One more thing. The left glyph weighs sixteen times as much as the right one: the Twin Glyph 10 weighs not ten, but sixteen.',
  'Dva glyfy unesou celou oktávu, od 00 do FF.': 'Two glyphs hold a whole octave, from 00 to FF.',
  'Tak se dodnes zapisují bajty: krátce a přehledněji než osm nul a jedniček.':
    'Bytes are still written this way today: shorter and clearer than eight zeros and ones.',
  'Každý dvojznak napoprvé.': 'Every Twin Glyph on the first try.',
  'Barva #FF8800 má tři bajty: červený, zelený a modrý. Kolik váží zelený?':
    'The colour #FF8800 has three bytes: red, green and blue. How much does the green one weigh?',
  'Zelený je prostřední dvojznak 88. Levý glyf váží šestnáctkrát víc než pravý.':
    'Green is the middle Twin Glyph, 88. The left glyph weighs sixteen times as much as the right one.',
  '88 je zápis glyfy. Desítkově váží levá osmička šestnáctkrát víc než pravá.':
    '88 is how it is written in glyphs. In decimal, the left eight weighs sixteen times as much as the right one.',
  '255 má červený bajt FF. Zelený je prostřední dvojznak 88.': '255 is the red byte, FF. Green is the middle Twin Glyph, 88.',
  '8 váží jen pravý glyf. Levý glyf váží šestnáctkrát víc a obě váhy se sečtou.':
    '8 is the weight of the right glyph alone. The left glyph weighs sixteen times as much, and the two weights are added together.',
  '88₁₆ = 8 · 16 + 8 = 136. Červený FF₁₆ = 255, modrý 00₁₆ = 0, a proto je barva oranžová.':
    '88₁₆ = 8 × 16 + 8 = 136. Red is FF₁₆ = 255, blue is 00₁₆ = 0, and that is why the colour is orange.',
  'Velká brána Předsíně': 'Great Gate of the Antechamber',
  'Práh téhle brány je skoro neošlapaný. Prošli tudy jen ti nejzvídavější z Lumenitů.':
    'The threshold of this gate is hardly worn. Only the most curious of the Lumenites passed through here.',
  'Čtyři zkoušky: tichý krok, druh čísla, oktáva a glyfy.': 'Four trials: the Silent Step, the kind of number, the octave and the glyphs.',
  'Velká brána Předsíně se otevírá. Na dveřích svítí celý glyf.': 'The Great Gate of the Antechamber is opening. The whole glyph is lit on the door.',
  'Umíš chodit tichým krokem z kterékoli kombinace, poznat druh čísla podle krystalů, číst oktávu a psát ji glyfy.':
    'You can walk the Silent Step from any combination, tell the kind of a number from its crystals, read an octave and write it in glyphs.',
  'Celá velká brána bez jediného zbytečného kroku.': 'The whole great gate without a single wasted step.',
  'První zkouška: projdi všech šestnáct kombinací od té, která už svítí, tak, aby se žádná neopakovala. Tlačítko Zpět vrátí poslední krok.':
    'First trial: go through all sixteen combinations, starting from the one that is already lit, without repeating any. The Undo button takes back the last step.',
  'Vzpomeň si na Kolik kombinací: deska se rozdělila podle levého krystalu. Projdi nejdřív všech osm kombinací, ve kterých levý krystal zůstane, jak je teď.':
    'Think back to How Many Combinations? There the tablet was split by the leftmost crystal. First go through all eight combinations in which the leftmost crystal stays as it is now.',
  'Zrcadlo: projdi osm kombinací tří pravých krystalů, pak přepni levý krystal a projdi těch osm pozpátku.':
    'The mirror: go through the eight combinations of the three crystals on the right, then flip the leftmost crystal and go through those eight backwards.',
  'První zkouška: tichý krok přes šestnáct kombinací. Tentokrát cesta nezačíná ve tmě, ale u kombinace, která už svítí.':
    'First trial: the Silent Step through sixteen combinations. This time the path does not begin in the dark, but at a combination that is already lit.',
  'Tichý krok zvládnutý. Teď druh čísla.': 'The Silent Step is mastered. Now the kind of number.',
  'Druh čísla': 'Kind of Number',
  'Druhá zkouška: oltář žádá druh čísla na celé oktávě. Rozsviť kterékoli číslo, které se hodí.':
    'Second trial: the altar demands a kind of number on a whole octave. Light any number that fits.',
  'Rozděl žádost oltáře na dvě části. Co říká o pravých krystalech a co o levých?':
    'Split the altar\'s demand into two parts. What does it say about the crystals on the right, and what about those on the left?',
  'Lichost nese pravý krystal a každý stín vpravo je jedno dělení dvěma beze zbytku: dělitelné osmi má vpravo tři stíny. Velikost určí nejvyšší světlo: krystaly vpravo od něj dají dohromady nejvýš o jedna méně než jeho váha.':
    'The rightmost crystal decides whether a number is odd, and each shadow at the right end is one division by two with no remainder: a number divisible by eight has three shadows on the right. The highest light decides the size: the crystals to the right of it add up to at most one less than its weight.',
  'Druhá zkouška: druh čísla. Osm krystalů a žádný součet.': 'Second trial: the kind of number. Eight crystals and no sum.',
  'Lichost, dělitelnost i velikost poznané bez součtu. Teď oktáva.':
    'Odd or even, divisible or not, large or small: you told them all without a sum. Now the octave.',
  'Oktáva': 'The Octave',
  'Třetí zkouška: přečti nápis a nastav jeho váhu na kotoučích.': 'Third trial: read the inscription and set its weight on the dials.',
  'Třetí zkouška: rozsviť oktávu tak, aby vážila, kolik žádá brána.': 'Third trial: light the octave so that it weighs what the gate demands.',
  'Třetí zkouška: oktáva, čísla až do 255.': 'Third trial: the octave, numbers up to 255.',
  'Oktáva přečtená. Teď glyfy.': 'The octave is read. Now the glyphs.',
  'Glyfy': 'Glyphs',
  'Čtvrtá zkouška: přečti oktávu jako dva glyfy.': 'Fourth trial: read the octave as two glyphs.',
  'Čtvrtá zkouška: rozsviť oktávu podle dvou glyfů.': 'Fourth trial: light the octave to match the two glyphs.',
  'Čtvrtá zkouška: oktáva dvěma glyfy.': 'Fourth trial: an octave in two glyphs.',
  'Předsíň Prvního Světla': 'Antechamber of First Light',
  'Bit a počítání': 'Bits and counting',
  // content/generators1.ts
  'Liché číslo má rozsvícený pravý krystal.': 'An odd number has the rightmost crystal lit.',
  'Větší než 127 má rozsvícený levý krystal s váhou 128: sedm krystalů vpravo od něj dá dohromady nejvýš 127.':
    'A number greater than 127 has the leftmost crystal lit, the one of weight 128: the seven crystals to the right of it add up to at most 127.',
  'Od 64 do 127 má levý krystal ve stínu a svítí krystal s váhou 64: krystaly vpravo od něj přidají nejvýš 63.':
    'A number from 64 to 127 has the leftmost crystal in shadow and the crystal of weight 64 lit: the crystals to the right of it add at most 63.',
  'Od 32 do 63 jsou dva levé krystaly ve stínu a svítí krystal s váhou 32: krystaly vpravo od něj přidají nejvýš 31.':
    'A number from 32 to 63 has the two leftmost crystals in shadow and the crystal of weight 32 lit: the crystals to the right of it add at most 31.',
  'Liché číslo větší než 127': 'An odd number greater than 127',
  'Liché číslo od 64 do 127': 'An odd number from 64 to 127',
  'Liché číslo od 32 do 63': 'An odd number from 32 to 63',
  'Liché číslo menší než 32': 'An odd number less than 32',
  '{0} Menší než 32 má tři levé krystaly ve stínu: pět krystalů vpravo dá dohromady nejvýš 31.':
    '{0} A number less than 32 has the three leftmost crystals in shadow: the five crystals on the right add up to at most 31.',
  'Číslo dělitelné osmi, větší než 127': 'A number divisible by eight, greater than 127',
  'Dělitelné osmi má tři pravé krystaly ve stínu. {0}': 'A number divisible by eight has the three rightmost crystals in shadow. {0}',
  'Číslo dělitelné šestnácti, větší než 127': 'A number divisible by sixteen, greater than 127',
  'Dělitelné šestnácti má čtyři pravé krystaly ve stínu. {0}': 'A number divisible by sixteen has the four rightmost crystals in shadow. {0}',
  'Číslo dělitelné čtyřmi, od 64 do 127': 'A number divisible by four, from 64 to 127',
  'Dělitelné čtyřmi má dva pravé krystaly ve stínu. {0}': 'A number divisible by four has the two rightmost crystals in shadow. {0}',
  'Sudé číslo od 32 do 63': 'An even number from 32 to 63',
  'Sudé číslo má pravý krystal ve stínu. {0}': 'An even number has the rightmost crystal in shadow. {0}',
  'Největší číslo dělitelné osmi': 'The largest number divisible by eight',
  'Dělitelné osmi má tři pravé krystaly ve stínu. Největší je, když svítí všech pět krystalů vlevo od nich: 255 − 7 = 248.':
    'A number divisible by eight has the three rightmost crystals in shadow. It is largest when all five crystals to the left of them are lit: 255 − 7 = 248.',
  'Největší číslo dělitelné čtyřmi': 'The largest number divisible by four',
  'Dělitelné čtyřmi má dva pravé krystaly ve stínu. Největší je, když svítí všech šest krystalů vlevo od nich: 255 − 3 = 252.':
    'A number divisible by four has the two rightmost crystals in shadow. It is largest when all six crystals to the left of them are lit: 255 − 3 = 252.',
  'Největší sudé číslo': 'The largest even number',
  'Sudé číslo má pravý krystal ve stínu. Největší je, když svítí všech sedm krystalů vlevo od něj: 255 − 1 = 254.':
    'An even number has the rightmost crystal in shadow. It is largest when all seven crystals to the left of it are lit: 255 − 1 = 254.',
  'Největší sudé číslo menší než 128': 'The largest even number less than 128',
  'Menší než 128 má levý krystal ve stínu, sudé číslo má ve stínu i pravý krystal. Největší je, když svítí všech šest krystalů mezi nimi: 127 − 1 = 126.':
    'A number less than 128 has the leftmost crystal in shadow, and an even number has the rightmost crystal in shadow too. It is largest when all six crystals between them are lit: 127 − 1 = 126.',
  // content/act1.ts
  '…{{ticho|archiv}}… {{věky|archiv}} ticha…': '…{{silence|archiv}}… {{ages|archiv}} of silence…',
  'Někdo přišel. {{Echo|sifra,kniha}} tě slyší. Dotkni se krystalu.': 'Someone has come. {{Echo|sifra,kniha}} can hear you. Touch the crystal.',
};
