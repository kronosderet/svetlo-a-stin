# Anglická verze

Jak je hra dvojjazyčná, jak se přidává a opravuje překlad a jak se pojmy hry jmenují anglicky.
Slovníček platí pro všechny texty, i pro patro V a Finále: jedno české slovo má jedno anglické.

## 1. Jak to funguje

- **Čeština je zdroj.** Texty se píšou česky tam, kde dosud: v datech `src/content/` a v kódu.
  Anglicky je celá hra ve slovníku `src/i18n/en/`, klíčem je česká věta.
- **V kódu** se text obalí: `tr('Potvrdit')`, šablona `` tr`Žádáno ${n}.` ``. Ve slovníku má šablona
  čísla míst: `'Žádáno {0}.': '{0} demanded.'`. Překlad smí místa přeházet nebo vynechat.
  `{0|move|moves}` vybere tvar podle čísla na místě 0, `{0^}` napíše hodnotu s velkým písmenem.
- **V datech obsahu** (`act1.ts` až `act6.ts`, `kodex.ts`, `quizzes.ts`, `generators*.ts`, `teacher.ts`) se obyčejné
  věty neobalují, přeloží je `localize()`. Obalují se jen šablony s `${…}`.
  a slova, která se do šablon vkládají (`tr('dvě místa')`). Zapomenuté najde `src/tests/english.test.ts`.
- **Slova, se kterými úloha hraje** (Kniha znaků, stromy, police), se nepřekládají doslova. Celý seznam je jeden
  text (`tr('KOS KLOS|BOK BLOK')`) a anglický protějšek musí držet stejná pravidla. Hlídá je
  `src/tests/englishRooms.test.ts`.
- **Id se nepřekládají.** Bývají to česká slova bez háčků (`tep`, `posun`), proto se jednoslovný řetězec
  bez háčků bere jako text jen ve známých polích (`TEXT_FIELDS` v `src/i18n/texts.ts`). Postup hráče
  tak platí v obou jazycích.
- **Jazyk se určí při startu** (`src/i18n/index.ts`): odkaz `?lang=en`, uložená volba, čeština pro toho,
  kdo už hrál, jinak jazyk prohlížeče. Přepínač na úvodní obrazovce hru načte znovu.
- **Další jazyk** by znamenal druhý slovník vedle `en/` a řádek v `LANGS`; výjimky pro češtinu jsou jen
  v `src/game/words/text.ts` (skloňování, předložky, sazba).
- **Změna české věty** změní klíč, takže překlad přestane sedět a test
  `src/i18n/dictionary.test.ts` to ohlásí. Co chybí a co je navíc, vypíše `npm run i18n`.

## 2. Pravidla anglických textů

- Britský pravopis (colour, neighbour, centre, practise), hráč je „you“, pokyny rozkazem.
- Jednoduchá angličtina pro hráče ve věku 16 až 17 let, i pro ty, kdo nejsou rodilí mluvčí. Krátké věty.
- Echo mluví v krátkých, trochu tajemných větách. Nevykládá, naznačuje. Replika nejvýš na dva řádky.
- „Touch“, ne „click“. „Floor“, ne „act“. Žádné dvojsmysly.
- Násobení × a dělení ÷ (česky · a :), zbytek „r“: 45 ÷ 4 = 11 r 1. Desetinná tečka. Indexy
  soustav (1101₂, D₁₆) a logické značky (∧ ∨ ⊻ ¬) beze změny.
- Písmena na deskách zůstávají: P je předané světlo (passed on, carry), V je volič (selector), S součet.
- Od patra IV lumenitské i moderní jméno: „Exclusion (XOR)“, „switch (multiplexer)“.
- Nečitelná slova `{{slovo|záznam}}`: přeloží se slovo, záznam za svislítkem zůstane.

## 3. Slovníček

| Česky | Anglicky |
|---|---|
| Světlo & Stín | Light & Shadow |
| Lumenité, lumenitský | the Lumenites, Lumenite |
| Echo (průvodce) | Echo |
| Kodex, záznam Kodexu | the Codex, Codex entry |
| Observatoř, Srdce (Observatoře) | the Observatory, the Heart (of the Observatory) |
| patro, komnata | floor, chamber |
| základní cesta, Hlubší síně | main path, the Deeper Halls |
| brána patra, velká brána | the floor's gate, the great gate |
| schody, Strážce schodů | stairs, the Keeper of the Stairs |
| pečeť brány / přesnosti / odvahy | Gate Seal / Precision Seal / Courage Seal |
| krystal; světlo, stín | crystal; light, shadow |
| svítí, mlčí (krystal, lampa) | is lit, is dark (Echo smí i „is silent“) |
| rozsvítit, zhasnout, přepnout | light, put out, flip |
| kombinace | combination |
| váha, žádá | weight, demands |
| oktáva, čtveřice (krystalů) | octave, quartet |
| glyf, strany glyfu (horní, pravá, dolní, levá) | glyph, sides (top, right, bottom, left) |
| Dvojznak | Twin Glyph |
| nápis, plynoucí nápis | inscription, flowing inscription |
| kotouč, kolo, páka | dial, wheel, lever |
| oltář, stěna, výklenek | altar, wall, niche |
| deska zákona, deska (kombinací) | law tablet, tablet (of combinations); deska jako celá plocha hádanky: board |
| zápisník | ledger |
| úloha, zkouška; Zkouška (tlačítko) | task, trial; the Trial, „run the Trial“ |
| Nápověda, ukázka kroku | Hint, step hint |
| Potvrdit, Zpět (o tah), Začít znovu, Přidej, Od tmy | Confirm, Undo, Restart, Add, From Dark |
| Znovu (rozkaz ve Finále) | Again; tlačítko na trámu se proto jmenuje Začít znovu |
| tah, ideál | move, ideal |
| sloupec, řada, dvojice (světel) | column, row, pair |
| předání, předat; přenos | passing on, pass on; carry |
| krystal přenosu, přenos o dvě místa | carry crystal, carry by two places |
| nádoba, přetéct, přetečení, přepad | vessel, overflow, overflow, spillway |
| výpůjčka, půjčit si | loan, borrow (moderně borrow) |
| příliv, odliv, posun vlevo / vpravo | flow, ebb, shift left / right |
| miska zbytku, misky vah, Osud | remainder bowl, pans of the scales, Fate |
| doplněk | complement |
| poutník | pilgrim |
| obvod, runa, kámen, točitý kámen | circuit, rune, stone, turning stone |
| vstup, lampa, větvení, závoj | input, lamp, branching, veil |
| Průchod | Passage |
| Obraceč (NOT) | the Reverser |
| Pouto (AND) | the Bond |
| Rozcestí (OR) | the Crossroads (jednotné číslo) |
| Výluka (XOR) | the Exclusion |
| Zlomené pouto (NAND) | the Broken Bond |
| Zavřené rozcestí (NOR) | the Closed Crossroads |
| Rovnost (XNOR), Důsledek (implikace) | the Equality, the Consequence |
| Prapečeť | the Primal Seal |
| maska, klíč, šifra, zpráva | mask, key, cipher, message |
| EXIL | EXILE |
| stroj, dílna, součástka | machine, workshop, component |
| Malý počtář (poloviční sčítačka) | the Little Reckoner (half adder) |
| Velký počtář (úplná sčítačka) | the Great Reckoner (full adder) |
| Strážce shody (porovnávač) | the Match Keeper (comparator) |
| výhybka, volič (multiplexor) | switch, selector (multiplexer) |
| rozdělovač (dekodér) | distributor (decoder) |
| ozvěna (klopný obvod RS) | resonator (RS latch) |
| tep, ozvěna s tepem (klopný obvod D) | pulse, pulsed resonator (D flip-flop) |
| řada ozvěn, počítadlo hvězd | row of resonators, star counter |
| Odčítačka, Volič operace, Násobicí stroj | Subtractor, Operation Selector, Multiplying Machine |
| Kniha znaků, znak | Book of Characters, character |
| znak na dveřích | sign on the door |
| police, uložit na polici, záznam | shelf, store on the shelf, record |
| značka police | mark |
| mřížka, bod, odstín | grid, dot, shade |
| přechod (v obrazu) | smooth shading |
| dlaždice, tvoje světlo | tile, your light |
| purpurová | magenta (ne purple) |
| měření, kmit | measurement, cycle (goes up and down) |
| krátký zápis, úsek | short notation, run |
| hlídač, ozvat se | guard, call out |
| chyba (v datech), odhalit, opravit | error, detect, correct (mistake jen o hráči, repair jen v řeči Echa) |
| místo (krystalu v kruzích, chyby) | position |
| prasklina, převrátit se | crack, flip |
| odkaz (na knihu, na polici) | link |
| rejstřík | index |
| strom, kořen, list | tree, root, leaf |
| základ (odhadu), odhad, hádání | basis, estimate, guess |
| píseň, řádek, rozkaz | song, line, command |
| úder, udeřit, zpívat | beat, strike, sing |
| kniha rozkazů | Book of Commands |
| Vlož, Přičti, Zdvoj, Rozpul, Výluka | Load, Add, Double, Halve, Exclusion |
| Znovu od řádku n, Ticho (rozkazy) | Again from line n, Silence |
| zní falešně, předpis | is out of tune, score |
| rozkaz (instrukce), operační kód | command (instruction), opcode |
| skok, smyčka, ladit (program) | jump, loop, debug |
| Zář (poslední archivářka) | Zoë |

### Patra a komnaty

| Patro | Anglicky | Téma |
|---|---|---|
| I Předsíň Prvního Světla | Antechamber of First Light | Bits and counting |
| II Síň Počtářů | Hall of Reckoners | Binary arithmetic |
| III Zahrada Bran | Garden of Gates | Logic |
| IV Hlubina Strojů | Depths of Machines | Circuits and memory |
| V Archiv Hlasů | Archive of Voices | Encoding |
| Finále: Srdce Observatoře | Finale: Heart of the Observatory | Program |

| Komnata | Anglicky | Komnata | Anglicky |
|---|---|---|---|
| I-0 Probuzení | Awakening | III-0 Cesta světla | The Path of Light |
| I-1 Ticho | Silence | III-1 Obraceč | Reverser |
| I-2 Dvě světla | Two Lights | III-2 Pouto | Bond |
| I-3 Kolik kombinací? | How Many Combinations? | III-3 Rozcestí | Crossroads |
| I-4 Váhy kamenů | Weights of the Stones | III-4 Jen jeden | Only One |
| I-5 Čtyři váhy | Four Weights | III-5 Které pravidlo? | Which Rule? |
| I-6 Čtení nápisů | Reading Inscriptions | III-6 Řetězy | Chains |
| I-7 Brána Předsíně | Gate of the Antechamber | III-7 Brána Zahrady | Gate of the Garden |
| I-8 Skryté váhy | Hidden Weights | III-8 Zrcadla | Mirrors |
| I-9 Sudé a liché | Even and Odd | III-9 Rovnost a Důsledek | Equality and Consequence |
| I-10 Nejvyšší světlo | The Highest Light | III-10 Hlas většiny | Voice of the Majority |
| I-11 Tichý krok | The Silent Step | III-11 Prapečeť | The Primal Seal |
| I-12 Velký nápis | The Great Inscription | III-12 Masky | Masks |
| I-13 Řeč glyfů | Speech of Glyphs | III-13 Tajná řeč | Secret Speech |
| I-14 Dvojznak | Twin Glyph | III-14 Méně je víc | Less Is More |
| I-15 Velká brána Předsíně | Great Gate of the Antechamber | III-15 Velká brána Zahrady | Great Gate of the Garden |
| II-0 Jedna a jedna | One and One | IV-0 Stroj, který počítá | The Machine That Counts |
| II-1 Počítadlo poutníků | The Pilgrims' Counter | IV-1 Malý počtář | The Little Reckoner |
| II-2 Dvě dvojky | Two Twos | IV-2 Velký počtář | The Great Reckoner |
| II-3 Krystaly přenosu | Carry Crystals | IV-3 Řetěz sčítaček | A Chain of Adders |
| II-4 Velká kaskáda | The Great Cascade | IV-4 Strážce shody | The Match Keeper |
| II-5 Přetékající nádoba | The Overflowing Vessel | IV-5 Výhybka | Switch |
| II-6 Příliv a odliv | Flow and Ebb | IV-6 Rozdělovač | Distributor |
| II-7 Brána Síně | Gate of the Hall | IV-7 Brána Hlubiny | Gate of the Depths |
| II-8 Výpůjčka | The Loan | IV-8 Ozvěna | Resonator |
| II-9 Zdvojení | Doubling | IV-9 Tep Srdce | Pulse of the Heart |
| II-10 Násobení po lumenitsku | Lumenite Multiplication | IV-10 Řada ozvěn | A Row of Resonators |
| II-11 Dělení posunem | Division by Shifting | IV-11 Počítadlo hvězd | The Star Counter |
| II-12 Tři řady | Three Rows | IV-12 Odčítačka | The Subtractor |
| II-13 Doplněk | The Complement | IV-13 Volič operace | The Operation Selector |
| II-14 Váhy Osudu | The Scales of Fate | IV-14 Násobicí stroj | The Multiplying Machine |
| II-15 Velká brána Síně | Great Gate of the Hall | IV-15 Velká brána Hlubiny | Great Gate of the Depths |

| Komnata | Anglicky | Komnata | Anglicky |
|---|---|---|---|
| V-0 Znak na dveřích | The Sign on the Door | V-8 Hlídač | Guard |
| V-1 Šestnáct znaků | Sixteen Signs | V-9 Kříž hlídačů | Cross of Guards |
| V-2 Kniha znaků | Book of Characters | V-10 Tři kruhy | Three Circles |
| V-3 Barvy světla | Colours of Light | V-11 Háčky a čárky | Letters with Accents |
| V-4 Obrazy ze světla | Pictures Made of Light | V-12 Krátké pro časté | Short Paths for Common Letters |
| V-5 Hlas v číslech | A Voice in Numbers | V-13 Kolik se vejde? | How Much Fits? |
| V-6 Krátký zápis | Short Notation | V-14 Police Archivu | Shelves of the Archive |
| V-7 Poslední zpráva | The Last Message | V-15 Velká brána Archivu | Great Gate of the Archive |
| F-0 První úder | The First Beat | F-2 Píseň | Song |
| F-1 Rozkaz | Command | F-3 Zpěv Srdce | Song of the Heart |

### Záznamy Kodexu

Záznam, který se jmenuje jako komnata, má i stejné anglické jméno. Jména, která kód vkládá do vět (runy,
součástky), jsou ve slovníku bez členu, proto ho nemají ani stejnojmenné komnaty. Ostatní:

| Česky | Anglicky |
|---|---|
| Krystal → Bit | Crystal → Bit |
| Světlo a stín → 1 a 0 | Light and Shadow → 1 and 0 |
| Zákon zdvojení → 2ⁿ kombinací | Law of Doubling → 2ⁿ combinations |
| Váha světla → Poziční hodnota | Weight of Light → Place value |
| Hledání vah → Převod do dvojkové soustavy | Finding Weights → Converting to binary |
| Čtení nápisu → Převod z dvojkové soustavy | Reading an Inscription → Converting from binary |
| Řada vah → Mocniny dvojky | Row of Weights → Powers of two |
| Sudá a lichá | Even and Odd |
| Oktáva → Bajt | Octave → Byte |
| Čtveřicový glyf → Šestnáctková číslice | Quartet Glyph → Hexadecimal digit |
| Dvojznak → Bajt šestnáctkově | Twin Glyph → A byte in hexadecimal |
| Zákon dvojice → Sčítání pod sebou | Law of the Pair → Column addition |
| Předání → Přenos (carry) | Passing On → Carry |
| Zákon sloupce → Sčítání s přenosem | Law of the Column → Addition with carry |
| Kaskáda → Řetězení přenosu | Cascade → Carry propagation |
| Výpůjčka → Odčítání s výpůjčkou | The Loan → Subtraction with borrow |
| Zdvojení → Zápis jako návod | Doubling → Notation as a recipe |
| Lumenitské násobení | Lumenite Multiplication |
| Miska zbytku → Dělení posunem | Remainder Bowl → Division by shifting |
| Přenos o dvě místa → Sčítání více čísel | Carry by Two Places → Adding several numbers |
| Deska zákona → Pravdivostní tabulka | Law Tablet → Truth table |
| Zabalený kámen → Součástka a abstrakce | Wrapped Stone → Component and abstraction |
| Odčítací stroj → Sčítačka-odčítačka | Subtracting Machine → Adder-subtractor |
| Zákony Předsíně / Síně / Zahrady / Hlubiny / Archivu | Laws of the Antechamber / Hall / Garden / Depths / Archive |
| Hlubší zákony … | Deeper Laws of the … |
| Shrnutí patra I, Shrnutí Hlubších síní I | Floor I summary, Deeper Halls I summary |
