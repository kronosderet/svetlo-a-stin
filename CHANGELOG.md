# Změny

Co se měnilo ve verzích hry, nejnovější nahoře. Podrobnosti jsou v popisech commitů a v
[docs/PLAN.md](docs/PLAN.md), kap. 17. Etapu oprav 0.4.4 až 0.4.8 rozepisuje
[docs/PLAN-OPRAV.md](docs/PLAN-OPRAV.md). Verze hry je v `package.json`.

Starší dokumenty a commity používají dřívější jména souborů. Jak se jmenují dnes, říká
[docs/TESTY.md](docs/TESTY.md) (testy) a sekce 0.4.9 alpha níže.

## 0.7 beta (30. 12. 2026)

Hra dostala nový vzhled: 24 grafických úprav podle návrhu v [docs/GRAFIKA.md](docs/GRAFIKA.md) (G-01 až G-25, bez G-19).
Hádanky ani postup hráčů se nemění a soubor s postupem z verze 0.6 funguje dál. Nová je jediná věta na schodech
k dohranému Finále.

**Čitelnost:**

- Číslo na kole oltáře leží nad prstencem: kontrast 10 : 1 místo 2,9 : 1.
- Zadání každé komnaty má klidný podklad, spáry zdi ani glyfy z pozadí jím neprocházejí.
- Popisky na deskách Dílny se s deskou nezmenší pod 10 px a deska na počítači využije volnou výšku.
- Zamčené komnaty a patra na mapě jdou přečíst, správná odpověď v kvízu má fajfku.
- Nápověda je zelená i v patře V a ve Finále. Zlatá patří světlu a výběru.
- Titul se vejde na školní monitor i s patičkou, název komnaty je přesně uprostřed a krystaly Oltáře jsou větší.
- Přehled třídy ukáže všechny sloupce bez posouvání do strany, i s dlouhými jmény a výsledky Strážce schodů.

**Vzhled:**

- Každé patro má vlastní kámen, světlo a vytesané pilíře.
- Mapa patra se na počítači vejde skoro na jednu obrazovku, trasa se vine po pergamenu.
- Hádanky patra V stojí na kamenné desce a hlídači mají krystaly jako zbytek hry.
- Schody do dalšího patra mají výjev, Kodex perokresby u třinácti hesel.
- Dveře mezi komnatami vypadají jako dveře, prázdný zápisník nesvítí a rozsvítí ho až první zápis.

**Pohyb a výkon:**

- Světlo v obvodech Brány a Dílny teče od krystalu k lampě.
- Echo má při řeči kolem světla prstence ozvěny, nová obrazovka se krátce rozsvítí.
- Svítící krystaly zaměstnávají pomalý počítač méně než polovinou dřívější práce.

## 0.6 beta (30. 12. 2026)

Hra má konec. Přibylo **Finále, Srdce Observatoře**, čtyři komnaty o tom, co je program, a epilog. Celkem má teď
84 komnat, česky i anglicky. Celou hru zároveň prošli tři virtuální odborníci (didaktik, herní designér
a kodérský specialista, [docs/RECENZE-CELA-HRA.md](docs/RECENZE-CELA-HRA.md)). Ze 76 nálezů je 75 opravených,
jeden (HD-19, hlídači už v bráně V-7) zůstává záměrně bez změny. Postup hráčů zůstává, soubor s postupem z téhle
verze ale starší verze nepřečte (rozvržení 7).

**Finále, Srdce Observatoře** (návrh a rozhodnutí v [docs/FINALE.md](docs/FINALE.md)):

- **Nový archetyp Zpěv:** Srdce má čtyři krystaly a drží číslo i mezi údery. Řádek písně je rozkaz o jedné
  oktávě, levý glyf vybírá stroj a pravý mu dává číslo (Vlož, Přičti, Zdvoj, Rozpul, Výluka, Znovu, Ticho).
  Píseň zní úder po úderu a každá hodnota má svůj tón.
- F-0 První úder: Srdce začíná tam, kde skončilo, a záleží na tom, co zazní první.
- F-1 Rozkaz: přečíst instrukci podle knihy rozkazů a zapsat tři různé, které vedou ke stejnému číslu.
- F-2 Píseň: složit z karet, najít řádek, od kterého zní falešně, a nahradit několik stejných řádků jedním.
- F-3 Zpěv Srdce: proč Srdce utichlo, návrat na dřívější řádek (smyčka) a vlastní píseň, která nikdy neskončí.
  Vlastní píseň je poslední tah hry. Delší než dva řádky Srdce přijme, Echo ale naznačí, že to jde kratší.
- **Epilog** místo závěrečné karty prototypu, tři krátké obrazovky: Srdce zpívá píseň hráče, slova Lumenitů
  dostanou dnešní jména a Echo se rozloučí. Z mapy se k němu dá vrátit.
- Srdce je velký kruhový stroj, který se s každým úderem sevře a s každou komnatou svítí víc.
- Kodex má tři nové záznamy (Instrukce, Program, Procesor), schody k Finále Strážce s otázkami na glyfy,
  posun a Výluku a karta pro učitele poprvé pokrývá cíl „program jako posloupnost bitů“.

**Postup a data:**

- Hra otevřená ve dvou kartách, nebo v kartě a jako nainstalovaná aplikace, si už nepřepisuje postup. Dohrané
  komnaty, pečetě, Kodex i statistiky se sloučí. Smazaný postup druhá karta nevrátí a soubor předchozího
  hráče se odpojí, takže se do něj další nezapíše.
- Nová verze hry nepřeruší komnatu rozehranou v jiné kartě. Načte se, až hráč odejde na mapu nebo na úvod.
- Jméno pro učitele se ukládá při psaní, takže se neztratí po Escape.

**Echo a ovládání:**

- Echo je na telefonu vždy vidět: na výšku mluví z proužku nad trámem, na šířku z trámu. V nízkém okně školního
  počítače mluví z trámu také a nezakrývá hádanku, otázky ani hlavní tlačítko.
- Otázka s odpověďmi, vysvětlení i tlačítko dál se po vyřešení samy posunou do obrazu, i po otočení telefonu.
- Další část komnaty začíná zadáním na obraze a hráč s klávesnicí nebo čtečkou zůstane u nové desky.
- Echo listuje úvodem samo, dokud hráč neudělá první tah, a po každé splněné úloze zmizí stará hláška o chybě.
  Závěrečnou repliku má každá komnata, ve které by jinak přes kvíz svítila stará. Hned po I-0 se představí.
- Nápověda během pauzy, znějící písně a přitékání nic nezapočítá. Podržená klávesa H nebo Enter vezme jen jednu.
- Točité kameny v Bráně a Dílně mají větší plochu. Na malém displeji je u desky volba, odkud do kamene teče světlo,
  a ukázka kroku posune desku tak, aby byl zvýrazněný kámen nebo krystal vidět.
- Lampy a runy na Desce zákona a tlačítka na trámu telefonu na šířku mají dotykovou plochu 44 px a Potvrdit je na desce
  vidět bez posouvání.
- Deska II-10 Násobení po lumenitsku se od 360 px vejde na šířku telefonu celá a dlouhé názvy komnat nejsou useknuté.
- Kniha znaků, Poslední zpráva a Háčky a čárky: na telefonu jsou při čtení vidět krystaly i kotouče naráz.
- Mapa na telefonu a tabletu: všech šest záložek pater se vejde na pergamen, kompas nestojí v nápisu Finále
  a razítko Vstoupit nezakrývá názvy Hlubších síní.
- Klávesnice a čtečka: Tab neuteče z otevřeného okna, fokus se vrátí, odkud hráč přišel, a po chybě v kvízu
  zůstane na odpovědi. Číslice jdou psát i horní řadou české klávesnice bez Shiftu. Enter potvrdí desku i po
  kliknutí na krystal, kámen nebo volbu a ve volné hře jde Enterem listovat úlohami přes všechny části komnaty.
- Čitelnější popisky na kameni a dřevě, nuly v tabulkách a váhy u strojů.
- Tlačítko na trámu se jmenuje Začít znovu, protože Znovu je teď rozkaz Srdce.

**Komnaty:**

- IV-5 Výhybka: úloha s voličem už nemůže uvíznout na cíli, který je splněný předem.
- **Archiv Hlasů je kratší:** základní cesta má 48 úloh místo 61 a 11 otázek místo 14. Kdo zná glyfy i dvojznak
  z Hlubších síní, přejde v Šestnácti znacích rovnou k otázkám.
- V-3: barvu míchá hráč okem podle dlaždice, popis slovy je na jedno tlačítko zdarma.
- V-6: ztrátový zápis barevného obrazu už není výběr ze tří hotových odpovědí. Hráč nastaví zvlášť jas
  a zvlášť barvu, buď pro každý bod, nebo společně pro celý blok. Hned vidí záznam vedle předlohy i to, kolik oktáv
  zabere jas a kolik barva.
- Nápovědy v Archivu radí k úloze, která je právě na obrazovce, i v částech s více druhy úloh.
- V-5 a V-7: police s rychlou vlnou sedí s pravidlem o víc než dvou měřeních na kmit. Vlnu jde nakreslit jedním
  tahem a celý tah vrátí jedno Zpět. Čára, kterou má hráč ve V-5 změřit, už v žádném sloupci neprochází uprostřed
  mezi dvěma výškami, takže je jasné, která je správná.
- V-7 a V-15: po chybě v rozhodnutí přijde jedna podobná úloha s jinými čísly.
- Echo v Archivu a ve Finále vedle lumenitských slov říká i dnešní, třeba oktáva (bajt) nebo hlídač (paritní bit).
- Opravené výpočty a vysvětlení: 512 GB fotek, velikost obrazu s barvou po blocích, lichý počet světel u hlídače,
  purpurová barva, kopírování fotek.
- Příběh patra IV: Srdce kdysi utichlo a po Bráně Hlubiny (IV-7) opravdu jednou udeří.
- Patro se všemi pečetěmi základní cesty má na mapě zlatý rám a větu Echa, celé patro i s Hlubšími síněmi rám dvojitý.

**Pro učitele:**

- Karty pater a tabulka v README uvádějí zvlášť minuty a zvlášť vyučovací hodiny. Patro V počítá se dvěma
  (V-0 až V-3 a V-4 až V-7).
- Přehled třídy: soubory stejného jména tabulku neshodí a žádný student z ní potichu nezmizí. Funguje přetažení
  celé složky i s vnořenými a soubor, který nejde přečíst, se vypíše.
- Pracovní list: u otázek s vylosovanými čísly píše student výpočet sám, v záhlaví je slovníček patra a k listu
  Finále patří Kniha rozkazů.
- Správnou odpověď v kvízu už neprozradí její délka, v žádném patře a v žádném jazyce.

**Angličtina:** opravy chyb používají učebnicové error, detect, correct a position, hlášky Kaskády nemíchají left
ve významu zbývá se směrem vlevo a V-12 se jmenuje Short Paths for Common Letters.

**Pro vývojáře:** `npm run pruchod` před vydáním otevře v nainstalovaném Edge nebo Chrome všech 84 komnat, česky
i anglicky, na počítači i telefonu, a z každého archetypu aspoň jednu komnatu dohraje. Hlídá konzoli, rozložení, okna
s fokusem a úklid po odchodu z komnaty ([docs/TESTY.md](docs/TESTY.md)). Náhodný hráč projde v testech všechny
komnaty náhodnými tahy a pak je dohraje podle ukázky kroku (`src/tests/randomPlay.test.ts`), rozhraní komnaty hlídá
`src/tests/roomUi.test.ts` a postup ve více kartách `src/game/progress/tabs.test.ts`.

## 0.5 beta (29. 12. 2026)

Hra má páté patro, **Archiv Hlasů**: 16 komnat o tom, jak se do krystalů zapíše písmeno, barva, obraz
i hlas, jak se zápis zkrátí a jak se ochrání před chybou. Celkem má teď 80 komnat, česky i anglicky.
Finále zatím chybí. Postup hráčů zůstává, soubor s postupem z této verze ale starší verze nepřečte.

- **Patro V, začátek:**
  - V-0 Znak na dveřích: Oltář s glyfem. Dveře ukazují glyf a vedle něj svítí glyf, který kreslí
    krystaly, takže hráč dotykem objeví, která strana patří kterému krystalu.
  - V-1 Šestnáct znaků: glyf jako šestnáctková číslice (písmena A až F až po číslicích) a oktáva
    dvěma glyfy. Kdo má z Hlubších síní přeloženou Řeč glyfů, přeskočí první část tlačítkem
    Glyfy znám. Komnata přeloží týž záznam Kodexu jako I-13, a tím i nečitelné glyfy z I-5.
  - Glyfy Archivu mají uprostřed tři řádky zápisu (znak patra 64). Postup má rozvržení 6, starší
    verze soubor s postupem odmítne.
  - Strážce schodů do Archivu se ptá na poloviční sčítačku, výhybku a rozdělovač. Karta patra pro
    učitele: šestnáctkovou soustavu a bajt má od V-1 i základní cesta.
  - Úvodní obrazovka počítá patra a komnaty z dat, Kodex skloňuje počet nepřeložených stránek.
- **Patro V, základní cesta:**
  - V-2 Kniha znaků: oktáva jako místo v tabulce ASCII. Hráč přečte slovo, zapíše slovo a číslici
    a jediným krystalem mění velikost písmen. Jméno Echa z I-0 teď přeloží i základní cesta.
  - Nový archetyp Mozaika: V-3 Barvy světla (tip barvy z kódu a míchání RGB), V-4 Obrazy ze světla
    (kresba podle glyfů, velikost obrazu, police), V-5 Hlas v číslech (měření vlny, přehrání,
    řídké měření) a V-6 Krátký zápis (délky úseků, co zahodit a co nikdy).
  - V-7 Poslední zpráva: brána o čtyřech částech (zpráva, obraz se čtyřmi barvami, hlas, uložení).
    Echo vysloví svá první slova z I-0 a záznam Zákony Archivu je přeloží.
  - Závěrečná karta patří Archivu: Srdce čeká na píseň, dál spí Finále. IV-7 končí prvním úderem Srdce.
  - Součet zákonů na závěrečné kartě počítá společný záznam Řeč glyfů jen jednou.
- **Patro V, Hlubší síně** (V-8 až V-15):
  - Nový archetyp Léčitel: V-8 Hlídač (paritní bit), V-9 Kříž hlídačů (dvourozměrná parita) a V-10 Tři
    kruhy (Hammingův kód). Hráč doplní hlídače a podle toho, kdo se ozve, najde převrácený krystal.
    Poslední úlohy jsou bez ozvání.
  - V-11 Háčky a čárky: Kniha znaků dostala další knihy podle UTF-8 a rejstřík českých písmen.
    Rozsypaný text není poškozený, jen čtený jinou knihou.
  - V-12 Krátké pro časté (strom kódů, Huffmanův kód), V-13 Kolik se vejde? (odhad s jednotkami, nejdřív
    základ, pak výsledek) a V-14 Police Archivu (adresy a ukazatele).
  - V-15 Velká brána Archivu: oprava adresy, cesta po policích, jméno s háčkem a poslední slovo ze stromu.
    Hráč se dozví, čí hlas je Echo.
- **Kodex, oprava nepřesností:** Oktáva (255 váží, když svítí všechny krystaly), Hlubší zákony Předsíně
  (počítač ukládá bajty, šestnáctkově se jen píšou), Doplněk a Odčítací stroj (takhle odčítá prakticky
  každý procesor, ne každý), Tajná řeč (klíč musí být náhodný, tajný, aspoň tak dlouhý jako zpráva a jen
  na jedno použití) a Tep Srdce (naráz se mění obvody řízené hranou, ne všechna paměť).
- **Angličtina:** celé patro V je přeložené. Slova, se kterými úlohy hrají (KLOS, kůň, KARTA), mají
  v angličtině vlastní protějšky se stejnými pravidly. Opravené popisky kotoučů pro čtečku, které
  zůstaly česky („jednotky“, „stovky“).

## 0.4.9 alpha (29. 12. 2026)

- **Anglická verze:** celá hra je i anglicky (Light & Shadow): komnaty, kvízy, Kodex, nápovědy, hlášení
  pro čtečku, podklady pro učitele i pracovní listy. Přepínač je v rohu úvodní obrazovky, postup hráče
  platí v obou jazycích. Nový hráč dostane jazyk podle prohlížeče (čeština a slovenština česky, ostatní
  anglicky), kdo už hrál, má dál češtinu. Odkaz s `?lang=en` otevře rovnou angličtinu.
  - Čeština zůstává zdrojem textů, angličtina je ve slovníku `src/i18n/en/`. Pravidla, slovníček pojmů
    a postup jsou v [docs/PREKLAD.md](docs/PREKLAD.md), chybějící překlady vypíše `npm run i18n`.
  - Nové testy: úplnost slovníku a celá hra odehraná anglicky.

- **Oprava v Přílivu:** po vyřešení komnaty zůstanou páky a kotouč s Přidej na desce, takže volná
  hra jde i dotykem a myší (dřív zmizely a zbyla jen klávesnice). Potvrdit a kameny Osudu se ve
  volné hře neukazují.

- **Koncept patra V** (Archiv Hlasů) v [docs/PATRO-V.md](docs/PATRO-V.md), přehled v docs/PLAN.md, kap. 6.

Přestavba repozitáře pro přispěvatele. Hra se pro hráče ani učitele nemění.

- Dokumenty o designu a vývoji se přestěhovaly z kořene do `docs/`: `PLAN.md`, `PLAN-OPRAV.md`,
  `PLAYTEST.md`, `RECENZE.md` se složkou `recenze/` a `TYPOGRAFIE.md`.
- `src/game/` má podsložky `archetypes/` (herní třídy), `words/` (hlášky a ukázky kroku),
  `progress/` (postup a soubor s postupem) a `teacher/` (PIN a přehled třídy).
  `src/content/random.ts` je teď `src/core/random.ts`.
- Generátory úloh jsou po patrech: `src/content/generators.ts` se rozdělil na `generators1.ts`
  a `generators2.ts`, vedle zůstaly `generators3.ts` a `generators4.ts`.
- Testy pojmenované podle verze (`v044ukazka`, `recenzeI`, `texty`…) jsou ve `src/tests/` s anglickými
  jmény podle tématu (`stepHintPlaythrough`, `floor1Review`, `texts`…). Úplný převod je
  v [docs/TESTY.md](docs/TESTY.md).
- Kód má doplněné komentáře a hlavičky souborů.
- Nové dokumenty: [CONTRIBUTING.md](CONTRIBUTING.md), [docs/ARCHITEKTURA.md](docs/ARCHITEKTURA.md),
  [docs/TESTY.md](docs/TESTY.md), [docs/README.md](docs/README.md) a tento soubor. README má část pro
  učitele, část pro vývojáře a krátké shrnutí anglicky.
- `.gitattributes` sjednocuje konce řádků, `.editorconfig` nastavení editorů. `package.json` má odkazy
  na repozitář, web a issues a požaduje Node 24 nebo novější.
- Nový workflow `.github/workflows/ci.yml` spustí typovou kontrolu, testy a build i na každém pull
  requestu. Odstraněny dvě nepoužité funkce (`sameTable`, `targetsOf`) a nepoužitý reexport `lampKey`.
- LICENSE jmenuje písma, která hra opravdu používá.

## 0.4.8 alpha (28. 11. 2026)

Velké mechaniky z balíku F5 plánu oprav, v podobě, kterou zvolil autor.

- II-13 Prázdná nádoba: hráč tipne počet jedniček na kotouči a jediné Přidej je přidá všechny.
  Jedničky přitékají postupně, netrefa vrátí nádobu na 3 a zapíše se do zápisníku.
- I-12 Velký nápis končí plynoucím nápisem: krystaly přicházejí zleva po jednom, starší zhasínají
  a na kotoučích se drží průběžná váha (Hornerovo schéma). Nový kvíz o čtení zleva.
- I-15 Velká brána Předsíně má čtyři zkoušky: Tichý krok na čtyřech krystalech od losované
  kombinace, nový druh čísla na oktávě bez součtu, oktáva a glyfy po čtyřech úlohách.
- IV-15 Velká brána Hlubiny: los mění i stavbu počítadla (krok 1 nebo 2, zhasnutý chod nuluje,
  nebo drží) a volič má kód součet s poloviční sčítačkou a lampou přenosu.
- Karta patra pro učitele popisuje nové podoby I-12, I-15 a IV-15.

## 0.4.7 alpha (28. 11. 2026)

Úpravy podle playtestu se třídou 24. 11. 2026 (18 žáků, docs/PLAYTEST.md, kap. 11) a balík F
bez F5.

- Vítězná deska po bráně: Další patro je na obvyklém místě a má fokus, Hlubší síně jsou samostatná
  odbočka (i na závěrečné kartě).
- Tichý krok: tah na kombinaci, kterou deska už zná, se odmítne a cesta zůstane. Zpět vrací krok
  a ukázka kroku ze slepé uličky řekne, o kolik kroků se vrátit.
- Přehled třídy zvýrazňuje komnaty podle podílu žáků, ne podle průměru, má sloupec Opakované pokusy
  a důvod zvýraznění slovy. Odhad času patra I vychází z playtestu.
- I-3: deska roste s nalezenými kombinacemi. II-11: podíl se potvrzuje tlačítkem Potvrdit.
- III-14 má cíl pod závojem do první Zkoušky, v III-12 platí maska i pro druhý nápis, v III-13 klíč
  rozšifruje celou druhou zprávu EXIL.
- Krystaly přenosu a vypínače kopií v Kaskádě mají dotykovou plochu 44 px.

## 0.4.6 alpha (23. 11. 2026)

Balík D a E1 až E6 z plánu oprav.

- Karta patra pro učitele ve Shrnutí patra: odhad času, cíle a u každé komnaty nový pojem, formální
  zápis a co ověřuje kvíz. Pracovní list s přepínačem Základní cesta, Hlubší síně, Vše.
- Výsledky Strážce schodů se ukládají do souboru s postupem. Přehled třídy má sloupce Nedokončili
  a Strážce schodů.
- Konec prototypu: závěrečná karta po IV-7 a IV-15, po velké bráně Další patro, razítko Vstoupit
  i u Hlubších síní.
- Čtečka obrazovky: krystaly číslované zprava, vzory slovy, strany glyfů, hlášení Brány, Desky
  a Dílny, ukázka kroku jmenuje místo.
- Runy jdou listovat i zpět, v III-14 nabídka run pro dotyk, zadání bez „vpravo“ a „vlevo“.
- Glyf záznamu Kodexu je glyf komnaty, která ho přeloží (u 22 záznamů pater I a II nesedělo).

## 0.4.5 alpha (22. 11. 2026)

Balík C z plánu oprav.

- Slovníček pojmů a značek (docs/PLAN.md, kap. 2.3) a společný test textů: zakázané obraty, záměny
  ze slovníčku a odkazy jen na komnaty, které hráč na cestě potkal.
- Každá špatná odpověď v kvízu má vlastní vysvětlení, i u losovaných otázek. Nové a opravené kvízy
  a otázky Strážců schodů.
- Kodex k tisku je věcně přesnější: sudost a lichost místo parity, doplněk s rozsahem −8 až 7,
  převod dělením krok po kroku pod sebou.
- Školní značky · a : v textech, ×2 a ÷2 na pákách, indexy ₂ a ₁₆. Od patra IV lumenitské i moderní
  názvy.
- Deska Dílny má značky stálého světla a stínu a kolíky výhybky ○ a ●. Zápisník Kaskády a Přílivu
  u doplňku.

## 0.4.4 alpha (20. 11. 2026)

Balíky A a B z nového plánu oprav před patrem V (docs/PLAN-OPRAV.md).

- Ukázka kroku dá po každém stisku jen jeden krok, ve všech archetypech. Tichý krok vede zrcadlovým
  Grayovým kódem, glyfy se ukazují po čtveřicích.
- Nový test projde každou komnatu jen podle ukázky kroku, od startu i z typické chyby.
- Nápovědy v Dílně podle úlohy, nápověda 2 v patře IV vysvětlí princip.
- Kaskáda pošle k přenosu a stupňuje hlášky, v II-8 řetěz výpůjček. Zkouška paměti ukáže skutečné
  lampy a má tlačítko Od tmy.
- Opory neprozradí objev: součet mizí v I-8 a I-9, lampa je zahalená v III-5 a III-9, Desku znám
  jen v III-2 až III-4.
- Generátory drží podmínky z textů (I-6, I-7, I-9, II-13, III-15, IV-13). Zbytečné doteky v I-10
  rozzáří Nápovědu.

## 0.4.3 alpha (20. 11. 2026)

- Didaktik, kurikulista a herní kritik prošli všech 64 komnat (docs/RECENZE.md, podrobnosti
  v docs/recenze/). Opravené jsou všechny ověřené nálezy.
- Zkratka „Zkusit bránu hned“ je zrušená, základní cesta se otevírá po jedné komnatě.
- Zápis v Nápisu sám pozná zrcadlo a krystal vedle a rozzáří Nápovědu. Ukázky kroku sedí s textem.
- Generátory dodržují podmínky z textů: II-13 začíná −3, Váhy Osudu bez shození vlevo, větvení
  s jedním Obracečem.
- Repliky Echa slyší čtečka obrazovky. Prapečeť a Dílna hlásí skutečné lampy.
- Patro I zkouší v kvízu čtení i zápis, pracovní list má víc otázek. Texty jsou rodově neutrální,
  „dotkni se“ místo „klikni“, všude „patro“.

## 0.4.2 alpha (19. 11. 2026)

- Vítězná deska se po vyřešení komnaty ukáže sama. Pokračovat je na trámu jen po návratu z desky.
- Páky posunu se sklápějí na stranu, kam posouvají.
- Kaskáda hlídá zachování světla: krystal se nerozsvítí, když do něj nemá odkud přitéct světlo,
  zatřese se a Echo řekne proč. Neplatí v branách II-7 a II-15, tam hráč ukazuje, že počítá sám.
- Nápověda v Kaskádě ukazuje jen krystaly, které jde přepnout.

## 0.4.1 alpha (19. 11. 2026)

- Nová hra začíná nultou komnatou I-0.
- II-0 Jedna a jedna je hračka se sčítáním dvou krystalů (dřívější Soutok), v II-2 je nová komnata
  Dvě dvojky se Zákonem dvojice, Dvě řady zanikly. Uložený postup se převede sám.
- Soubor s postupem má novou značku formátu. Verze 0.4 alpha ho odmítne, místo aby ho poškodila.
- Pokračovat ukáže vítěznou desku a pečetě se na ni otisknou jedna po druhé.
- Kamenné dveře mezi komnatami: zavřou se, za nimi se načte další obrazovka a dveře se do ní otevřou.
  Se zklidněným pohybem se obrazovka přepne hned.
- Po vstupu do komnaty skočí fokus na její nadpis. Podržený Enter nepotvrzuje dokola.
- Nová osnova patra V, Archiv Hlasů (docs/PLAN.md).

## 0.4 alpha (17. 11. 2026)

První verze s číslem alpha. Shrnuje práci od prvního prototypu. Verze 0.2 a 0.3 nevyšly: číslo
v `package.json` skočilo z 0.1.0 rovnou na 0.4.0-alpha.

- Postup jde uložit do souboru a načíst na jiném počítači. Hra jde sestavit jako jeden HTML soubor,
  který běží bez serveru a bez internetu.
- Každé patro má nultou komnatu, základní cestu 1–7 a Hlubší síně 8–15. Komnaty na procvičování
  losují úlohy při každém vstupu.
- Patro III Zahrada Bran (archetypy Brána, Deska zákona a Maska) a patro IV Hlubina Strojů (archetyp
  Dílna), celkem 64 komnat.
- Učitelský režim na PIN, přehled třídy ze souborů s postupem, Shrnutí patra k tisku, pracovní list.
- Webová aplikace (PWA): běží offline, jde nainstalovat, novou verzi nabídne sama. Nasazení na
  GitHub Pages, licence CC BY-NC-SA 4.0.
- Playtesty modelových žáků a úpravy podle nich: cílené hlášky chyb, opory mizící uvnitř komnaty,
  zkouška navíc v bráně, Strážce schodů mezi patry.
- Výraznější odezva na chybu, splněný krok a výhru. Vyřešená komnata zůstane ke zkoumání a její
  úlohy jdou prolistovat.
- Nová písma a sazba, hra na telefonu na výšku i na šířku.

## 0.1.0 (14. 11. 2026)

První prototyp.

- Patro I, Předsíň Prvního Světla: komnaty I-1 až I-10, archetypy Oltář, Nápis a Počítadlo
  poutníků.
- Patro II, Síň Počtářů: komnaty II-1 až II-10, archetypy Kaskáda (počítání pod sebou s přenosem
  a výpůjčkou, přepad, násobení) a Příliv (páky posunu, Váhy Osudu).
- Kodex po kapitolách, mapa s patry, tři pečetě, průvodce Echo, nápovědy ve třech stupních, kvízy.
- Rozložení pro nízké obrazovky (1366 × 768) i telefon, procedurální zvuk, testy logiky a obsahu.
