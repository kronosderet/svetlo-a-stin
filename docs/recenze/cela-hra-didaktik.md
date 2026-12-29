# Recenze celé hry: didaktik

Recenzovaná verze: větev finale, 84 komnat, česky i anglicky. Podklady: texty všech komnat, výpis odehraných komnat, data a generátory v kódu, vlastní výpočty.

**Čeština:** Hra učí správně a poctivě. Přes všech šest pater drží jednu myšlenku (krystaly jsou stejné, význam jim dává dohoda) a téměř vždy nechá žáka věc zažít dřív, než ji pojmenuje. Patra I až IV jsou po minulé recenzi dotažená: její opravy, které jsem ověřil (I-7, I-9, I-11, II-13, III-6, III-11, IV-9, IV-12), drží a jediná stará slabina se vrátila na nových patrech, délka správné odpovědi v kvízech. Nová část je obsahově na stejné úrovni, ale chybí jí poslední průchod: jedno rozhodnutí ve V-5 jde proti vzorkovací větě, moderní pojmy zůstaly schované v Kodexu, kvízy prozrazuje délka odpovědi a Finále si v pointě odporuje. Nejlépe funguje přenos v kaskádě (II), závoj na lampě (III-7, III-8), volba mezi mřížkou a odstíny (V-4) a ladění písně (F-2).

**Angličtina:** Plnohodnotná verze, ne překlad na dluh. Významem odpovídá češtině, texty jsou krátké a šestnáctiletý nerodilý mluvčí jim bude rozumět, úlohy se slovy a písmeny jsou nahrazené vlastními a sedí na bajt. V patrech I až IV navíc doplňuje školní termíny (carry in, SR latch, denary, ciphertext). Slabší je patro V: u oprav chyb píše mistake a repair místo error a correct a v několika větách je znát česká stavba.

## Po patrech

### Patro I: Předsíň Prvního Světla

Nejlépe odladěné patro. Pořadí bit, 2ⁿ, váha, převod oběma směry sedí s učebnicí i s tím, co ukázal playtest, opory mizí uvnitř komnat a hlášky pojmenují zrcadlové čtení i počet světel místo vah. Opravy z minulé recenze drží: ukázka kroku v I-9 zvýrazní krystal, o kterém mluví, Tichý krok ze slepé uličky nelže, v I-7 má zápis zpětnou vazbu. Angličtina je tu nejvyzrálejší, zní přirozeně a drží slovníček. Nic, co by bránilo pochopení, jsem nenašel.

- **I-1** „I ticho je zpráva“ je nejdůležitější věta patra a Finále jí v F-3 odporuje (DD-04).
- **I-3** Dvě repliky nad rostoucí deskou nechají žáka tipnout osmičku, vysvětlení v kvízu jsou teď správně.
- **I-6** Mizení opor je vzorové: Echo každou změnu ohlásí.
- **I-12** Plynoucí nápis naučí Hornerovo schéma prací, ne výkladem, a hláška u stínu říká proč.
- **I-13, I-14** Kdo je prošel, dostane ve V-1 a na schodech do Finále znovu tutéž otázku na dva glyfy, jen s jinými čísly.

### Patro II: Síň Počtářů

Odborně čisté patro, rovnosti v textech, kvízech i Kodexu sedí (strojový přepočet). Zachování světla v kaskádě dělá z přenosu věc, kterou žák vidí. Přetečení nádoby, přetečení se znaménkem a zahozený přenos u doplňku jsou teď oddělené správně, v kvízu II-13 i v Kodexu. Angličtina zavádí loan pro výpůjčku a Kodex ji poctivě překládá jako borrow; v sousedství slova right ale plete sloveso „is left“.

- **II-3** Věta „Takhle sčítá každý počítač na světě“ přehání, o komnatu dál Kodex říká, že rychlé procesory přenos předvídají.
- **II-6** Posun se pak na základní cestě vrátí jen u Strážce schodů do Zahrady a do Finále, a to je dobře zvolené místo, protože Finále na něm stojí.
- **II-11** Potvrzení podílu dalo komnatě rozhodnutí, hláška řekne, kolik posunů dělení chce.
- **II-13** Nejlepší odborná pasáž patra: 13 se v nádobě chová jako −3, rozsah −8 až 7 a přetečení se znaménkem mají vlastní otázku.

### Patro III: Zahrada Bran

Didakticky nejčistší patro a po opravách bez vážné vady. Každá runa jde od zkoumání přes desku k moderní značce a větě z běžné řeči, závoj na lampě nutí výsledek skládat, ne opisovat, a De Morgan dostane jméno až po dvou stejných deskách. Prošel jsem všechny tabulky, výroky i negace v obou jazycích a sedí, anglické příklady („but not both“, „neither A nor B“) jsou věcně přesnější než pouhý překlad. Losované větvení už De Morgana nepředbíhá.

- **III-3** Nevylučovací „nebo“ je vyložené výslovně v obou jazycích, u OR to bývá nejčastější omyl.
- **III-4** Most „1 + 1 nechá dole stín“ drží a připravuje poloviční sčítačku.
- **III-6** Otázka na zápis rozlišuje ¬A ∨ B, ¬A ∨ ¬B a ¬(A ∨ B), tedy přesně to, v čem žáci chybují.
- **III-9** Implikace jako slib je nejlepší dostupný výklad řádku „neprší“.
- **III-11** Hláška u nenatočeného kamene už říká skutečnou příčinu.
- **III-12** Tady hra vysvětlí Výluku na celém čísle; Finále to potřebuje, ale síň je nepovinná (DD-07).
- **III-13** Podmínky neprolomitelné šifry jsou teď přesné, anglický Kodex správně zmiňuje ciphertext.

### Patro IV: Hlubina Strojů

Odborně nejhutnější patro a ukázka, jak má vypadat přechod k modernímu jazyku: nápovědy, Echo i kvízy píšou „Výluka (XOR)“, „výhybka (multiplexor)“. Vzorce, zakázaný stav RS, rozdíl mezi klopným obvodem řízeným úrovní a hranou, kombinační a sekvenční obvod i ALU jsou správně. Nápovědy druhého stupně teď dávají princip a otázku, ne hotové zapojení. Angličtina přidává školní názvy (carry in, SR latch, opcode), to učitel ocení.

- **IV-1** Otázka „obě lampy svítí“ prověří pochopení, ne paměť.
- **IV-3** Abstrakce je tu hra, ne definice.
- **IV-6** Slovo adresa zazní i hráči základní cesty, dobrá příprava na V-14 a na skok ve Finále.
- **IV-8, IV-9** Tlačítko Od tmy a hláška, který krok zkoušky padl, daly paměťovým strojům chybějící zpětnou vazbu.
- **IV-12** Doplněk si teď odvodí i hráč bez II-13 („po 7 přijde 0“).
- **IV-13** Kodex zavádí opcode; na základní cestě ho pak v F-1 nahrazuje jen operation code.

### Patro V: Archiv Hlasů

Nejambicióznější patro. Myšlenka „krystaly jsou stejné, význam jim dává dohoda“ prochází všemi komnatami a vrcholí ve V-7, to je přesně to, co má žák ze školní kapitoly o kódování mít. Fakta jsem přepočítal: ASCII, bajty UTF-8 i všechny rozsypané texty, velikosti obrazů a zvuku, parita, Hammingovy pozice, kódy stromů a jednotky sedí. Jediná neplatná rovnost v celé hře je u disku 512 GB (DD-08). Slabiny jsou čtyři: rozhodnutí o zvuku jde proti vzorkovací větě, kvízy prozrazuje délka odpovědi, patro je na jednu hodinu moc husté a anglický Kodex u oprav chyb nepoužívá učebnicové termíny.

- **V-0** Objev pořadí stran bez výkladu funguje, navazuje na dveře všech komnat.
- **V-1** Hráč základní cesty dostane šestnáctkovou soustavu správně jako zkratku pro lidi, ne jako jinou aritmetiku.
- **V-2** Jediný krystal mezi velkým a malým písmenem je nejlepší aha patra.
- **V-3** Tip před mícháním je dobrý, samo míchání jde ale opsat z tabulky pod kotouči; úvod mluví o „třech krystalech“.
- **V-4** Rozhodnutí mřížka, nebo odstíny učí víc než vzorec a velikost se počítá dřív, než ji police ukáže.
- **V-5** Aliasing je vidět a jde i přehrát, druhá úloha s policí ale pravidlo komnaty popírá.
- **V-6** Šachovnice, která se krátkým zápisem prodlouží, je správně zvolený protipříklad; 384 oktáv není z čeho spočítat.
- **V-7** Rozhodnutí „co smí být ztrátové“ stojí na významu, ne na počítání, jak má.
- **V-8** Kvíz o dvou chybách míří na skutečný omyl, vysvětlení druhé otázky ho ale samo udělá.
- **V-9** Otázka na převráceného hlídače je nejlepší otázka patra.
- **V-10** Součet čísel kruhů dává Hammingovu kódu smysl bez jediné rovnice.
- **V-11** Rozsypaný text přesně odpovídá skutečnosti (UTF-8 čtené jako Windows-1252), obě jazykové verze sedí na bajt.
- **V-12** Strom učí i ruce, u pěti písmen ale není tvar nejlepší možný.
- **V-13** Vyžadovat základ odhadu je výborné; u 512 GB hra ukáže neplatnou rovnost.
- **V-14** Vložení písmene jedním odkazem je vzorová úloha na spojový seznam.
- **V-15** Skutečná syntéza síní, otázka na pořadí komprese a ochrany je na úrovni semináře.

### Finále: Srdce Observatoře

Krátké, soustředěné a správně zvolené: instrukce, program, ladění, skok. F-0 dá paměť hráči základní cesty dotykem a F-2 učí ladit tak, jak se to má dělat, hledat první řádek, který nesedí. Výpočty písní, smyčky přes všech 16 hodnot i jedinečnost řešení sedí. Finále ale na dvou místech staví na tom, co hráč základní cesty neviděl (Výluka čísla s číslem, přetečení Srdce), a v rozhodující chvíli si odporuje v tom, co je Ticho. Angličtina je čistá, chybí jen termín opcode.

- **F-0** Třetí úloha je dobrá past na pořadí, ukázka kroku vede od chyby k cíli místo restartu.
- **F-1** Tři různé rozkazy ke stejnému číslu ukážou, že program není jediný správný; špatný tip ale hra jen zopakuje.
- **F-2** Zkrácení „ať Srdce začne na čemkoli“ správně vyřadí Vlož; nápověda k půlení je slepá.
- **F-3** Dvouřádková píseň 5F 61 je silný závěr, pointu s prázdnou policí je potřeba srovnat.

## Nálezy

Seřazeno podle dopadu na učení.

| Kód | Závažnost | Komnata | Jazyk | Nález |
|---|---|---|---|---|
| DD-01 | vysoká | V-5 (2. část), V-7 (3. část) | obojí | Police s rychlou vlnou odmítne záznam, který podle pravidla téže komnaty vlnu zachytí nejlépe |
| DD-02 | střední | V-1 až V-15, F-0 až F-3 | obojí | V Archivu a ve Finále se moderní pojmy skoro neobjeví mimo Kodex |
| DD-03 | střední | kvízy V-1 až V-15 a F-1 až F-3 | obojí | V Archivu a ve Finále je správná odpověď poznat podle délky |
| DD-04 | střední | F-3 | obojí | Ticho je jednou rozkaz, jednou „žádný rozkaz“ |
| DD-05 | střední | V-8, V-9, V-10, V-15 a jejich Kodex | EN | Anglicky „mistake“ a „repair“ místo „error“, „detect“ a „correct“ |
| DD-06 | střední | F-3 (a F-1, F-2) | obojí | Kvíz o smyčce chce přetečení, které hra ve Finále předtím neukáže |
| DD-07 | střední | F-1 (a pak F-2, F-3) | obojí | Výluka čísla s číslem je na základní cestě nová, ale komnata ji nezavede |
| DD-08 | střední | V-13 | obojí | „512 000 : 4 = 130 000“ |
| DD-09 | střední | V-7 | obojí | Klíčové rozhodnutí brány V-7 se dá proklikat |
| DD-10 | střední | karty pater II, III a V | obojí | Základní cesta Archivu se do jedné hodiny nevejde a odhady času mluví o dvou různých hodinách |
| DD-11 | střední | pracovní list V a F | obojí | Pracovní list Archivu a Finále nezjistí, jestli žák umí pojmy a výpočty |
| DD-12 | střední | V-8 | obojí | Kvíz o paritě vyvozuje „převrátil se jeden krystal“, hned vedle otázky, že to nejde poznat |
| DD-13 | střední | V-3 | obojí | „Jen tři krystaly“ na barvu, o chvíli později „krystalů je dvacet čtyři“ |
| DD-14 | nízká | F-2 (poslední úloha) | obojí | Nápověda k půlení radí zkusit píseň od jedničky, kde se nic nedozvíš |
| DD-15 | nízká | V-4, V-5, V-7 | obojí | Že 4 krystaly znamenají 16 odstínů, vidí jen čtečka |
| DD-16 | nízká | F-1 | obojí | Špatný tip v F-1 jen zopakuje rozkaz, typický omyl nepojmenuje |
| DD-17 | nízká | V-6 (2. část) | obojí | Odkud se vzalo 384 oktáv, žák nemá jak zjistit |
| DD-18 | nízká | V-14 | obojí | Srdce nečte píseň po odkazech, ale řádek za řádkem |
| DD-19 | nízká | V-12, V-15 | obojí | Pět písmen na pevném stromu: Huffmanův postup z Kodexu dá často kratší zprávu |
| DD-20 | nízká | V-3 | obojí | #FF00FF je purpurová (magenta), ne fialová / purple |
| DD-21 | nízká | V-6 | obojí | Hrozí představa, že se fotka kazí kopírováním |

### DD-01 Police s rychlou vlnou odmítne záznam, který podle pravidla téže komnaty vlnu zachytí nejlépe

**Komnata:** V-5 (2. část), V-7 (3. část) · **Jazyk:** obojí · **Kategorie:** chyba · **Závažnost:** vysoká · **Jistota:** ověřeno výpočtem

Komnata, Kodex i kvíz učí: vlnu zachytí záznam, který ji změří víc než dvakrát za kmit. Žák, který pravidlo použije, u vlny s 5 nebo 6 kmity spočítá, že stačí víc než 10 až 12 měření, a zvolí 16 měření po 4 krystalech (8 oktáv, přesně plná police). Hra to odmítne: „Vejde se, ale jde to věrněji. Vlna kmitá rychle a chce hlavně hodně měření“ a chce 32 měření po 2 krystalech. Odnese si, že pravidlo z Kodexu neplatí a že bitová hloubka se u rychlých zvuků obětuje. Obojí je opak skutečnosti. V odborném světě by 16 × 4 bylo asi čtyřikrát věrnější.

**Doklad:** src/content/generators5.ts:270 (cycles 5, 6) a :474 (V-7: 2, 5, 6); src/core/media.ts:101–115 (waveError spojuje měření rovnou čarou). Přepočet průměrné odchylky pro 5 a 6 kmitů: při rekonstrukci podle vzorkovací věty 16×4 = 0,014 až 0,020, 32×2 = 0,071 až 0,082; při spojení rovnou čarou vyjde naopak 0,085 až 0,132 proti 0,051 až 0,075. Kodex: „Vlnu zachytí jen záznam, který ji změří víc než dvakrát za kmit“ (kodex.ts, záznam hlas).

**Oprava:** Změnit jen los: rychlá vlna 9 nebo 10 kmitů (generators5.ts:270 a :474). Pak 16 měření je opravdu málo (z tónu zbude hlubší, 7 nebo 6 kmitů), správná je táž volba 32 × 2 a potvrdí ji obě metriky (0,07 až 0,11 proti 0,23 až 0,41). Hláška ať to řekne přes pravidlo. CS: „Vlna kmitne 9krát, takže chce víc než 18 měření. Až pak se ptej na jemné výšky.“ EN: “The wave has 9 cycles, so it needs more than 18 measurements. Only then ask about fine heights.”

### DD-02 V Archivu a ve Finále se moderní pojmy skoro neobjeví mimo Kodex

**Komnata:** V-1 až V-15, F-0 až F-3 · **Jazyk:** obojí · **Kategorie:** didaktika · **Závažnost:** střední · **Jistota:** ověřeno

Pravidlo „od patra IV oba názvy, platí i pro patro V“ na nových patrech neplatí. Žák nastaví rozlišení a barevnou hloubku, změří vzorky, doplní paritní bit a napíše program, ale v zadání, nápovědách, Echu ani v kvízech tahle slova neuslyší. Řekne učiteli „oktáva“, „mřížka“, „hlídač“, „rozkaz“ a na testu nepozná bajt, rozlišení, paritu ani instrukci. Dostane je jen jako řádek na vítězné desce (pět dvojic jmen zopakuje až epilog) a v Kodexu, který si 8 z 18 žáků v playtestu vůbec neotevřelo. U zvuku navíc „oktáva“ mate i sama: „Police unese 8 oktáv“ čte hudebně vzdělaný žák jako rozsah hlasu.

**Doklad:** Pravidlo: docs/PLAN.md kap. 2.3, „Od patra IV oba názvy … Pravidlo platí i pro patro V“. Počet textů s moderním pojmem: nápovědy patro IV 36 z 66, V 2 z 66, F 0 z 34; Echo IV 45 ze 167, V 4 ze 181, F 0 z 35. Mimo Kodex a kartu učitele: slovo bajt ve V-0 až V-14 jednou (V-1), barevná hloubka jednou, rozlišení, vzorkování a parita nikdy, instrukce a procesor v komnatách Finále nikdy, program jednou (F-3). Kodex a třída: docs/PLAYTEST.md kap. 11.3.

**Oprava:** Stejně jako v IV: po první zmínce a ve vysvětleních kvízů závorka. CS: „…tedy 128 oktáv (bajtů)“, „Málo bodů: nízké rozlišení“, „hlídač (paritní bit)“, „8 měření (vzorků)“, „rozkaz (instrukce)“, závěr F-2 „Píseň jsou rozkazy za sebou. Dnes se tomu říká program.“ EN: “…that is 128 octaves (bytes)”, “guard (parity bit)”, “8 measurements (samples)”, “command (instruction)”, “A song is commands in a row. Today this is called a program.” Test: každá komnata V a F má moderní jméno svého záznamu aspoň v jedné replice nebo vysvětlení.

### DD-03 V Archivu a ve Finále je správná odpověď poznat podle délky

**Komnata:** kvízy V-1 až V-15 a F-1 až F-3 · **Jazyk:** obojí · **Kategorie:** didaktika · **Závažnost:** střední · **Jistota:** ověřeno výpočtem

Nejdelší možnost je v patře V správná v 9 ze 16 pevných slovních otázek a ve Finále ve 3 z 5. V patrech I až IV, kde to minulá recenze opravila, jsou to 3 z 38. Žák, který bez přemýšlení klikne na nejdelší větu, trefí víc než polovinu těchto otázek napoprvé a učitel v přehledu třídy uvidí málo chyb v kvízu, tedy zdánlivě zvládnutou látku. Pravidlo z PLAN-OPRAV (C8, nález D-IV-07) se na nová patra nepřeneslo.

**Doklad:** Spočteno z dat obou jazyků (otázky s možností delší než 13 znaků, u losovaných první los): CS I–IV 3/38, V 9/16, F 3/5; EN I–IV 5/39, V 9/17, F 2/5. Nejkřiklavější: V-7 „Podle dohody: číslo 72, písmeno H, nebo osm bodů obrazu.“ proti „Vždycky písmeno H.“ (správná je 2,2× delší, anglicky 2,9×), V-6 ZIP, V-11 smajlík, V-2 č a ř, V-5 telefon, F-1 oktáva 31, F-2 pořadí.

**Oprava:** Zkrátit správné a dát chybným vlastní důvod. Příklady: V-7 CS „Záleží na dohodě, podle které ji čteš.“ / EN “It depends on the agreement you read it by.” (72, H a body nechat do vysvětlení). V-6 CS „Opakování v nich už nezbylo.“ / EN “There is no repetition left in them.” V-11 CS „Číslo smajlíku v knize znaků.“ / EN “The number of the smiley in the book.” F-1 CS chybná „Oběma číslo 49, protože krystaly jsou stejné.“ / EN “Both get the number 49, because the crystals are the same.” Přidat test: nejdelší možnost smí být správná nejvýš ve třetině otázek patra.

### DD-04 Ticho je jednou rozkaz, jednou „žádný rozkaz“

**Komnata:** F-3 · **Jazyk:** obojí · **Kategorie:** chyba · **Závažnost:** střední · **Jistota:** ověřeno

Hra od I-1 učí, že i ticho je zpráva, a kniha rozkazů v F-3 uvádí 00 jako rozkaz Ticho, „píseň končí“. Echo ale řekne: „Nikdo mu neporučil přestat, jen už nebylo co zpívat“ a správná odpověď i ukázka mluví o „žádném dalším rozkazu“. Žák si odnese, že v paměti může být „nic“ a že se program zastaví sám, když instrukce dojdou. Procesor přitom vždy něco přečte a tady se zastavil právě proto, že přečetl 00 a 00 znamená konec. Je to pointa celé hry, škoda, že si odporuje.

**Doklad:** src/content/act6.ts:196, 201, 213; src/game/words/songWords.ts:48 („Ticho“: „píseň končí“); docs/FINALE.md kap. 1 a 2 (00 = Ticho = píseň končí).

**Oprava:** act6.ts:213 CS: „Prázdná police. Samý stín, a ten v řeči Srdce znamená Ticho. Nikdo ho tam nenapsal, a přesto ho Srdce poslechlo.“ EN: “An empty shelf. Pure shadow, and in the language of the Heart that means Silence. Nobody wrote it there, yet the Heart obeyed.” Možnost (:196) CS: „Došlo na polici 00. Samý stín je v řeči Srdce také rozkaz: konec.“ EN: “It came to the shelf 00. In the language of the Heart, pure shadow is a command too: the end.” Ukázka (:201) CS: „…Na pátém je 00, samý stín. Srdce ho přečetlo jako konec písně.“

### DD-05 Anglicky „mistake“ a „repair“ místo „error“, „detect“ a „correct“

**Komnata:** V-8, V-9, V-10, V-15 a jejich Kodex · **Jazyk:** EN · **Kategorie:** překlad · **Závažnost:** střední · **Jistota:** ověřeno

Odborné termíny jsou error detection, error correction, error-correcting code. Kodex, který má lumenitské pojmy překládat do moderních, ale píše “the place of the mistake”, “The code repairs one mistake”, “repairs mistakes in the memory of servers (ECC)”. V celé moderní části hesel o paritě a Hammingovi slovo error není, takže si žák heslo nespojí s učebnicí ani s vyhledávačem. Mistake je navíc v angličtině omyl člověka, ne převrácený bit. Karta pro učitele přitom správně píše “detecting one error”.

**Doklad:** src/i18n/en/kodex.ts:462–482 (Guard, Cross of Guards, Three Circles) a Deeper Laws of the Archive; proti tomu teacher.ts/en: “Parity bit: … detecting one error”. Totéž slovo mají i anglické texty V-8 až V-10 v act5.ts (“Every mistake changes the number of lights by one”).

**Oprava:** V poli modern a today: “a bit flips on the way … the error is detected”; “One error changes the parity of one row and one column, and that gives its position. To correct it, you flip the bit.”; “The code corrects one error; if there are two, it corrects the wrong bit.”; “An extended Hamming code corrects errors in server memory (ECC, error-correcting code).” Echo si crack a repair nechat může. Do slovníčku PREKLAD.md přidat: chyba (v datech) = error, odhalit = detect, opravit = correct, místo = position.

### DD-06 Kvíz o smyčce chce přetečení, které hra ve Finále předtím neukáže

**Komnata:** F-3 (a F-1, F-2) · **Jazyk:** obojí · **Kategorie:** didaktika · **Závažnost:** střední · **Jistota:** ověřeno

Otázka „Přičti 3, Znovu od řádku 1“ jde vyřešit jen tak, že 15 + 3 dá 2. Losované úlohy F-1 a F-2 ale přetečení výslovně vylučují a v F-0 k němu dojde, jen když hráč jede mimo nejkratší cestu. Na základní cestě přetečení naposledy zaznělo v patře II (II-5, II-7), a v F-3 o něm mluví jen hláška po špatném návratu. Distraktor „Skončí, jakmile se číslo do krystalů nevejde“ je tak pro žáka stejně rozumný jako správná odpověď.

**Doklad:** src/content/generators6.ts:62–68 (clean: whole <= HEART_MAX) a :86, :158; kniha rozkazů (songWords.ts:42–49) o přetečení mlčí.

**Oprava:** Nechat v F-1 jednu z úloh čtení přetéct (třeba Přičti: 13 + 5) a říct to. CS: „18 se do čtyř krystalů nevejde. Zbude 2, jako v Přetékající nádobě.“ EN: “18 does not fit into four crystals. What is left is 2, as in the Overflowing Vessel.” Nejlevnější varianta: řádek pod knihou rozkazů „Co se nevejde, přeteče.“ / “What does not fit overflows.”

### DD-07 Výluka čísla s číslem je na základní cestě nová, ale komnata ji nezavede

**Komnata:** F-1 (a pak F-2, F-3) · **Jazyk:** obojí · **Kategorie:** didaktika · **Závažnost:** střední · **Jistota:** ověřeno

Hráč základní cesty zná Výluku jako runu se dvěma vstupy (III-4). Že se dá udělat na čtyřech krystalech naráz a že funguje jako výběrové převracení, ukazuje až nepovinná III-12 Masky. V F-1 ji potká v jediné úloze čtení, a hned na ní stojí Výluka F v F-2 a celé finále 5F 61. Úvod přitom říká „Stroje znáš: sčítačku, posun i Výluku“. Kniha rozkazů řekne pravidlo („převrátí krystaly, které v n svítí“), ale ne proč. Slabší žák pravidlo jen opíše.

**Doklad:** src/content/generators6.ts:81–88 (flip právě jednou); act3.ts:870 (III-12 je Hlubší síň); docs/FINALE.md kap. 2 uvádí jako předpoklad jen III-4.

**Oprava:** Po úloze s Výlukou krátká replika (podle rozkazu, ne podle pořadí). CS: „Výluka krystal po krystalu. Se světlem se převrátí, se stínem zůstane.“ EN: “The Exclusion, crystal by crystal. With light it flips, with shadow it stays.” Do ukázky kroku totéž pod sebou: 1101 ⊻ 1010 = 0111. Strážce schodů do Finále losuje jednu z pěti run (act6.ts:236, qRuneByRule); má se ptát vždy na Výluku, protože právě tu Finále potřebuje.

### DD-08 „512 000 : 4 = 130 000“

**Komnata:** V-13 · **Jazyk:** obojí · **Kategorie:** chyba · **Závažnost:** střední · **Jistota:** ověřeno

U disku 512 GB hra jako správný výpočet ukáže rovnost, která neplatí. Kodex téže komnaty i karta pro učitele mají 128 000. Žák, který počítá, hledá chybu u sebe; po hodině matematiky je to přesně ten druh „rovnítka“, který učitel škrtá.

**Doklad:** src/content/generators5.ts:727 (sum s rovnítkem) a :703–706 (rough na dvě platné číslice). 512·1000 : 4 = 128 000, zaokrouhleno 130 000. Padá ve čtvrtině losů úlohy o fotkách; u 64, 128 a 256 GB rovnost sedí. Kodex: kodex.ts:797.

**Oprava:** V sum fotek ukázat přesný podíl a pak zaokrouhlit. CS: „512 GB je 512 000 MB a 512 000 : 4 = 128 000, tedy asi 130 000.“ EN: “512 GB is 512,000 MB, and 512,000 ÷ 4 = 128,000, so about 130,000.” Test: žádné „=“ před hodnotou z rough().

### DD-09 Klíčové rozhodnutí brány V-7 se dá proklikat

**Komnata:** V-7 · **Jazyk:** obojí · **Kategorie:** didaktika · **Závažnost:** střední · **Jistota:** ověřeno

Brána patra má ověřit, že žák ví, co smí být ztrátové. Obě závěrečné úlohy jsou ale výběr ze tří možností. Špatná se zneplatní, ukáže důvod a žák klikne na další, bez opakování. Kdo nečte, projde nejvýš na třetí dotek. Zkoušku navíc dostane jen ten, kdo si řekl o ukázku kroku, tedy spíš poctivější žák. Učitel vidí jen „tahy navíc“.

**Doklad:** src/core/puzzles/mosaic.ts, act(), větev pick (tried, úloha běží dál); src/game/archetypes/baseGame.svelte.ts:211 (zkouška navíc jen při hintLevel ≥ 3). Další los přitom existuje: LAST_SIZES má čtyři varianty (generators5.ts:440–445).

**Oprava:** V branách přidat po chybné volbě jednu podobnou losovanou úlohu, stejně jako po ukázce kroku. Hláška CS: „Ještě jednou, s jinými čísly.“ EN: “Once more, with different numbers.”

### DD-10 Základní cesta Archivu se do jedné hodiny nevejde a odhady času mluví o dvou různých hodinách

**Komnata:** karty pater II, III a V · **Jazyk:** obojí · **Kategorie:** učitel · **Závažnost:** střední · **Jistota:** pravděpodobné

Karta slibuje „asi 45 až 60 minut, jedna hodina“. Patro má na základní cestě asi 60 úloh, 14 kvízových otázek a šest nových témat (šestnáctková soustava, ASCII, RGB, rastr, vzorkování, komprese), tedy látku dvou hodin podle samotného konceptu. Učitel, který tomu uvěří, skončí ve V-4 a bránu, kde se témata spojí, nestihne nikdo.

**Doklad:** src/content/teacher.ts:88; docs/PATRO-V.md kap. 7 („odpovídá dvěma hodinám sexty“). Playtest: medián 15 komnat za 45 minut na úlohách patra I, které mají jeden nápad na komnatu (PLAYTEST.md kap. 11.1). Slovo „hodina“ navíc na kartách znamená jednou 45 a jindy 60 minut (II „40 až 50 minut, jedna hodina“, V „45 až 60 minut, jedna hodina“), anglicky je pokaždé lesson. U patra III je rozsah „12 až 45 minut“ tak široký, že se podle něj plánovat nedá.

**Oprava:** CS: „asi 60 až 90 minut, dvě vyučovací hodiny: V-0 až V-3 a V-4 až V-7 (odhad bez měření)“ EN: “about 60 to 90 minutes, two lessons: V-0 to V-3 and V-4 to V-7 (estimate, not measured)”. Na všech kartách psát „vyučovací hodina“ a minuty uvádět zvlášť.

### DD-11 Pracovní list Archivu a Finále nezjistí, jestli žák umí pojmy a výpočty

**Komnata:** pracovní list V a F · **Jazyk:** obojí · **Kategorie:** učitel · **Závažnost:** střední · **Jistota:** ověřeno

List jsou jen otázky s výběrem z kvízů, tedy i ty, kde správnou prozradí délka. Neptá se na nic, co by žák musel sám zapsat: převod na šestnáctkovou číslici, výpočet velikosti obrazu, krátký zápis řady. Píše o krystalech, oktávách a rozkazech, takže učitel z něj nepozná, jestli žák zná bajt nebo instrukci. Ve Finále je šest různých otázek na osm míst a jedna z nich („Přečte ji Archiv podle knihy znaků i Srdce podle knihy rozkazů“) potřebuje knihu rozkazů, kterou papír nemá.

**Doklad:** src/content/teacher.ts, drawWorksheet (bere jen QuizItem s možnostmi); WorksheetScreen.svelte:25 (COUNT = 8); act6.ts: kvízy F-1 (2), F-2 (2), F-3 (2).

**Oprava:** U losovaných číselných otázek (qByteHex, qPictureSize, qRunLength, qAfterSong) tisknout místo možností řádek na odpověď a výpočet. Do záhlaví listu slovníček patra: „oktáva = bajt, krystal = bit, mřížka = rozlišení“ / “octave = byte, crystal = bit, grid = resolution”. K listu Finále přitisknout knihu rozkazů.

### DD-12 Kvíz o paritě vyvozuje „převrátil se jeden krystal“, hned vedle otázky, že to nejde poznat

**Komnata:** V-8 · **Jazyk:** obojí · **Kategorie:** chyba · **Závažnost:** střední · **Jistota:** ověřeno

První otázka vysvětlí, že hlídač odhalí lichý počet chyb. Druhá pak z lichého počtu světel vyvodí: „Jeden krystal se tedy převrátil.“ Z parity to neplyne, mohly to být i tři. Žák dostane správný závěr s nesprávným zdůvodněním, a to v místě, kde má pochopit, co parita říct umí a co ne.

**Doklad:** src/content/generators5.ts:913; proti němu act5.ts, kvíz V-8, explain: „hlídač odhalí jen lichý počet chyb“.

**Oprava:** CS: „…lichý počet. Něco se cestou převrátilo, nejspíš jediný krystal. Který, hlídač neřekne.“ EN: “…an odd number. Something flipped on the way, most likely a single crystal. The guard cannot say which one.”

### DD-13 „Jen tři krystaly“ na barvu, o chvíli později „krystalů je dvacet čtyři“

**Komnata:** V-3 · **Jazyk:** obojí · **Kategorie:** text · **Závažnost:** střední · **Jistota:** ověřeno

Krystal je od I-1 jeden bit: svítí, nebo mlčí. Úvod V-3 ale tvrdí, že Lumenité měli na barvy „jen tři krystaly: červený, zelený a modrý“. Kvíz téže komnaty pak jako vysvětlení řekne „Krystalů je dvacet čtyři“. Žák, který bere slovo vážně, čeká 2³ = 8 barev.

**Doklad:** src/content/act5.ts:660 proti :161; en/act5.ts:318.

**Oprava:** CS: „Barvy světla. Lumenité na ně měli jen tři světla: červené, zelené a modré. Každé umí svítit slabě i silně.“ EN: “Colours of Light. The Lumenites had only three lights for them: a red, a green and a blue one. Each can be dim or bright.”

### DD-14 Nápověda k půlení radí zkusit píseň od jedničky, kde se nic nedozvíš

**Komnata:** F-2 (poslední úloha) · **Jazyk:** obojí · **Kategorie:** chyba · **Závažnost:** nízká · **Jistota:** ověřeno

U losu „Rozpul, a to 3krát za sebou“ radí nápověda 1: „Projdi píseň v hlavě od jedničky a pak od jiného čísla. Kolikrát se hodnota změní dohromady?“ Od jedničky vyjde 0, 0, 0, takže žádné „kolikrát“ není.

**Doklad:** src/content/generators6.ts:141 (společná nápověda pro double i halve) a :170–171; padne ve 2 z 10 losů.

**Oprava:** Pro halve vlastní nápověda. CS: „Projdi píseň v hlavě od osmičky a pak od dvanáctky. Kolikrát je výsledek menší?“ EN: “Go through the song in your head from 8 and then from 12. How many times smaller is the result?”

### DD-15 Že 4 krystaly znamenají 16 odstínů, vidí jen čtečka

**Komnata:** V-4, V-5, V-7 · **Jazyk:** obojí · **Kategorie:** didaktika · **Závažnost:** nízká · **Jistota:** ověřeno

Tlačítka hloubky ukazují jen 1, 2, 4. Kvíz pak chce velikost obrazu „s 16 odstíny“. Žák musí vztah vyvodit z I-3 sám a naopak (z počtu odstínů na krystaly), což na základní cestě nikdy nedělal.

**Doklad:** src/ui/mosaic/Shelf.svelte: popisek tlačítka je jen číslo (1, 2, 4), „4 krystaly, 16 odstínů“ (depthWords) je pouze v aria-label. Převod počtu hodnot na počet bitů učí až Hlubší síň I-10.

**Oprava:** Pod řadu tlačítek vypsat zvolenou hloubku. CS: „4 krystaly na bod: 2 · 2 · 2 · 2 = 16 odstínů“. EN: “4 crystals per dot: 2 × 2 × 2 × 2 = 16 shades”.

### DD-16 Špatný tip v F-1 jen zopakuje rozkaz, typický omyl nepojmenuje

**Komnata:** F-1 · **Jazyk:** obojí · **Kategorie:** didaktika · **Závažnost:** nízká · **Jistota:** ověřeno

Po špatném čísle hra řekne „Levý glyf 3 je Zdvoj, pravý 2. Srdce drží 3 a 6 z toho nevyjde.“ Žák, který čte „Zdvoj 2“ jako „krát 2“, se nedozví, v čem je chyba. Jinde (čtení nápisů, posuny) hra typický omyl pojmenuje.

**Doklad:** docs/PLAN.md kap. 3.4; hra-F.md, F-1; generators6.ts:84 (Zdvoj a Rozpul se losují i s 2).

**Oprava:** Pro Zdvoj a Rozpul s číslem 2 doplnit výpočet po krocích. CS: „Zdvoj 2krát znamená dvakrát po sobě: 3, 6, 12.“ EN: “Double 2 times means twice in a row: 3, 6, 12.” Pro Výluku, když hráč sečte: „Výluka nesčítá, převrací krystaly.“ / “The Exclusion does not add, it flips crystals.”

### DD-17 Odkud se vzalo 384 oktáv, žák nemá jak zjistit

**Komnata:** V-6 (2. část) · **Jazyk:** obojí · **Kategorie:** didaktika · **Závažnost:** nízká · **Jistota:** ověřeno

Barva je podle V-3 tři bajty RGB. Možnost „Barvu mít po blocích 2 × 2“ najednou počítá s jasem zvlášť a barvou zvlášť, což hra nikde neřekne. Kdo počítá po svém, dostane pro společnou barvu bloku 192 oktáv, tedy totéž co poloviční mřížka, a nechápe rozdíl.

**Doklad:** src/content/generators5.ts:341–370; 256 (jas) + 2 · 64 (barva) = 384, 8 · 8 · 3 = 192.

**Oprava:** Doplnit do because. CS: „Jas má každý bod svůj: 256 oktáv. Dvě čísla barvy stačí jednou na čtyři body: 2 · 64 = 128. Dohromady 384.“ EN: “Every dot keeps its own brightness: 256 octaves. The two numbers for colour are shared by four dots: 2 × 64 = 128. Together 384.”

### DD-18 Srdce nečte píseň po odkazech, ale řádek za řádkem

**Komnata:** V-14 · **Jazyk:** obojí · **Kategorie:** didaktika · **Závažnost:** nízká · **Jistota:** ověřeno

Komnata o ukazatelích končí větou „Srdce čte svou píseň stejně: z police na polici.“ Žák si odnese, že instrukce jsou spojový seznam. Finále i Kodex přitom říkají, že instrukce leží v paměti za sebou a skok je výjimka.

**Doklad:** src/content/act5.ts:1245; Kodex Program: „posloupnost instrukcí uložených v paměti za sebou“.

**Oprava:** CS: „Srdce čte svou píseň police za policí. Ale i jemu může číslo říct, kam skočit.“ EN: “The Heart reads its song shelf after shelf. But a number can tell it where to jump, too.”

### DD-19 Pět písmen na pevném stromu: Huffmanův postup z Kodexu dá často kratší zprávu

**Komnata:** V-12, V-15 · **Jazyk:** obojí · **Kategorie:** didaktika · **Závažnost:** nízká · **Jistota:** ověřeno výpočtem

Hra řekne „Kratší zprávu tenhle strom nedá“ a Kodex „Huffmanův postup takový strom postaví“. Tvar stromu s pěti písmeny je ale vždy stejný žebřík. Nadaný žák, který si Huffmana zkusí na papíře, dostane kratší zprávu a neví, kdo má pravdu.

**Doklad:** src/content/generators5.ts:654 (dlouhy: 0, 10, 110, 1110, 1111) a :683–691. Simulace 100 000 losů: ve 61 % je Huffmanův strom kratší; u čtyř písmen nikdy. Příklad z výpisu: 9, 7, 6, 3, 2 dá na žebříku 61, Huffman 59.

**Oprava:** Losovat počty, pro které je žebřík optimální (podmínka do until), nebo větu v Kodexu zpřesnit. CS: „Huffmanův postup najde i nejlepší tvar stromu: pokaždé spojí…“ EN: “Huffman's method also finds the best shape of the tree: again and again, it joins…”

### DD-20 #FF00FF je purpurová (magenta), ne fialová / purple

**Komnata:** V-3 · **Jazyk:** obojí · **Kategorie:** chyba · **Závažnost:** nízká · **Jistota:** ověřeno

Vysvětlení i možnost nazývají #FF00FF fialovou, anglicky purple. Ve skládání světel se jmenuje purpurová (magenta) a na webu je purple #800080. Kodex o řádek dál zmiňuje CMYK, kde M je právě magenta.

**Doklad:** src/content/act5.ts:169, 174; en/act5.ts:57.

**Oprava:** CS: „purpurovou“; „Purpurová (magenta) vznikne z červené a modré: #FF00FF. Tady modrá nesvítí.“ EN: “magenta”; “Magenta is made of red and blue: #FF00FF. Here blue is off.”

### DD-21 Hrozí představa, že se fotka kazí kopírováním

**Komnata:** V-6 · **Jazyk:** obojí · **Kategorie:** didaktika · **Závažnost:** nízká · **Jistota:** názor

„Kdo ztrátový obraz ukládá znovu a znovu, pokaždé o kousek přijde“ si žáci běžně vyloží tak, že JPEG ztrácí i kopírováním nebo odesláním. Ztrácí se jen při novém zakódování po úpravě.

**Doklad:** act5.ts, závěr V-6; Kodex Krátký zápis: „Opakované ztrátové ukládání ztráty sčítá.“

**Oprava:** Do pole today. CS: „Kopírování souboru nic neubere, ztrácí se jen při novém uložení z programu.“ EN: “Copying the file loses nothing; the loss comes only when a program saves it again.”

## Drobnosti v textech a překladu

| Komnata | Jazyk | Teď | Lépe |
|---|---|---|---|
| V-7 (obraz) | EN | “Picture has 8 × 8 dots and four colours.” (chybí člen, en/act5.ts:434 a :709; slovo se sdílí s názvem části) | “The picture has 8 × 8 dots and four colours.” |
| V-7, V-15 (kvíz) | EN | “What do we call the book in which the letter H has the number 72 today?”, “…the place where something else lies today?” (today se váže k vedlejší větě) | “What is the modern name of the book in which H has the number 72?”, “What is the modern name for a number that gives the place of something else?” |
| V-13 | EN | “A photo has about 4 MB”, “A page of text has about 2 kB” | “A photo is about 4 MB”, “A page of text takes about 2 kB” |
| V-13 | EN | “It is enough if the size is about right.” (ztratil se řád) | “It is enough to get the order of magnitude right: thousands, not millions.” |
| V-2 a Kodex | EN | digits and signs; the letters of the English alphabet, digits, signs | digits and punctuation marks |
| V-2 (Kodex) | EN | “text is a row of numbers”, o dvě věty dál “the first hexadecimal digit is the row” | “text is a sequence of numbers” |
| V-2 (Kodex) | EN | capital and small letter bez učebnicového názvu | přidat jednou “(uppercase and lowercase)” |
| V-5 (kvíz) | EN | “Older phone calls measure the voice only 8,000 times per second.” | “Older telephone systems measure the voice only 8,000 times per second.” |
| V-10 (Kodex) | EN | “stand in places 1, 2 and 4” | “stand at positions 1, 2 and 4” |
| F-1 (Kodex) | EN | “the operation code says what to do” | “the operation code (opcode) says what to do”, stejně jako v IV-13 |
| F-1 | EN | “Every command at the first try.” | “Every command on the first try.” |
| F-2 | EN | “Add 3, 4 times in a row.” (čte se jako „přičti 3 a 4“) | “Do Add 3 four times in a row.” |
| II (hlášky) | EN | “In the first column from the right, one light is left.” (left vedle right) | “In the first column from the right, one light remains.” |
| V-2 (čtečka) | CS | „Nápis žádá číslice 3.“ | „Nápis žádá číslici 3.“ (ascii.ts:28 vrací jen 1. pád) |
| V-6 | CS i EN | „Tři glyfy místo šestnácti bodů“ srovnává různé jednotky, 3 : 16 | „Dvanáct krystalů místo šestnácti a nic nechybí.“ / “Twelve crystals instead of sixteen, and nothing is missing.” |
| V-6 (závěr) | CS | „Zahodit obsah jde jen jednou.“ (nejasné, anglicky je to dobře) | „Co se jednou zahodí, už se nevrátí.“ |
| V-13 (ukázka) | CS i EN | „256 : 3 je asi 85.“ bez jednotek | „256 GB : 3 GB je asi 85.“ / “256 GB ÷ 3 GB is about 85.” |
| IV a V (úvod patra) | CS i EN | IV „Nejhlubší patro“, V „Pod Hlubinou leží Archiv“ | IV „Patro hluboko pod Zahradou.“ / “A floor deep below the Garden.” |
| II-3 (závěr) | CS i EN | „Takhle sčítá každý počítač na světě.“ (podle II-4 rychlé procesory přenos předvídají) | „Tímhle pravidlem se řídí každý počítač na světě.“ / “Every computer in the world follows this rule.” |

## Deset nejdůležitějších oprav podle poměru dopadu a práce

1. DD-01: ve dvou generátorech změnit počet kmitů rychlé vlny z 5 a 6 na 9 a 10. Dvě čísla a jedna hláška, odstraní nejzávažnější věcnou chybu hry.
2. DD-04: přepsat tři věty o Tichu. Pointa celé hry přestane odporovat I-1 i knize rozkazů.
3. DD-02: závorky s moderními názvy do Echa, nápověd a vysvětlení V a F podle vzoru patra IV.
4. DD-03: zkrátit asi deset správných odpovědí a přidat test na délku.
5. DD-05: v anglickém Kodexu V-8 až V-10 a V-15 error, detect, correct, position. Jen text.
6. DD-08: „= 128 000, tedy asi 130 000“.
7. DD-06: jeden řádek v knize rozkazů „Co se nevejde, přeteče.“
8. DD-07: jedna replika o Výluce krystal po krystalu a Strážce, který se ptá na ni.
9. DD-10: na kartě patra V dvě vyučovací hodiny a dělicí bod po V-3.
10. DD-12 a DD-13: dvě věty, které kazí přesnost jinak výborných komnat.

## Co jsem ověřoval strojově

- 719 číselných rovností v textech a ve výpisu odehraných komnat (česky i anglicky, jeden los na komnatu; zápisy se zbytkem a dvojková čísla bez indexu jsem prošel ručně): chybná je právě jedna (DD-08).
- Věrnost záznamu zvuku pro všechny volby police, dvěma způsoby rekonstrukce (DD-01).
- Délky odpovědí ve všech kvízech obou jazyků (DD-03), výskyt moderních pojmů podle pater (DD-02).
- Rozsypané texty V-11 v obou jazycích bajt po bajtu a tvar stromu z V-12 proti Huffmanovu postupu (DD-19).

## Co jsem neprověřil

- Nic jsem neviděl v prohlížeči: posuzuji texty, výpis hlášek a kód, ne rozvržení, tempo animací ani to, jestli je aliasing ve V-5 opravdu slyšet. Přehrávání zvuku jsem četl jen v kódu.
- Volnou hru, přehled třídy na skutečných souborech a tištěné listy a shrnutí na papíře.
- Hlášky po chybě znám z jednoho průchodu na komnatu v podkladech a z kódu, ne ze všech možných chyb.
- Časy: odhad pro patro V je můj úsudek z počtu úloh a z playtestu patra I, neměřil je nikdo.
- Čtení angličtiny skutečným nerodilým žákem. Názory na srozumitelnost jsou odhad učitele.
- Losované kvízy jsem u délky odpovědí počítal na jednom losu, u správnosti klíčů jsem ověřil vzorce generátorů, ne každý los.
- RVP a ŠVP: s jejich zněním jsem neporovnával.
