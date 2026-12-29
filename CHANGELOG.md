# Změny

Co se měnilo ve verzích hry, nejnovější nahoře. Podrobnosti jsou v popisech commitů a v
[docs/PLAN.md](docs/PLAN.md), kap. 17. Etapu oprav 0.4.4 až 0.4.8 rozepisuje
[docs/PLAN-OPRAV.md](docs/PLAN-OPRAV.md). Verze hry je v `package.json`.

Starší dokumenty a commity používají dřívější jména souborů. Jak se jmenují dnes, říká
[docs/TESTY.md](docs/TESTY.md) (testy) a sekce 0.4.9 alpha níže.

## Nevydáno

**Finále, Srdce Observatoře:** hra má konec. Čtyři komnaty (celkem 84) o tom, co je program, a epilog.
Česky i anglicky, návrh a rozhodnutí jsou v [docs/FINALE.md](docs/FINALE.md). Postup hráčů zůstává, soubor
s postupem z téhle verze ale starší verze nepřečte (rozvržení 7).

- **Nový archetyp Zpěv:** Srdce má čtyři krystaly a drží číslo i mezi údery. Řádek písně je rozkaz o jedné
  oktávě, levý glyf vybírá stroj a pravý mu dává číslo (Vlož, Přičti, Zdvoj, Rozpul, Výluka, Znovu, Ticho).
  Píseň zní úder po úderu a každá hodnota má svůj tón.
- F-0 První úder: Srdce začíná tam, kde skončilo, a záleží na tom, co zazní první.
- F-1 Rozkaz: přečíst instrukci podle knihy rozkazů a zapsat tři různé, které vedou ke stejnému číslu.
- F-2 Píseň: složit z karet, najít řádek, od kterého zní falešně, a nahradit čtyři řádky jedním.
- F-3 Zpěv Srdce: proč Srdce utichlo, návrat na dřívější řádek (smyčka) a vlastní píseň, která nikdy neskončí.
- **Epilog** místo závěrečné karty prototypu: Srdce zpívá píseň hráče, slova Lumenitů dostanou dnešní jména
  a patra se rozsvítí i se souhrnem pečetí a zákonů.
- Kodex má tři nové záznamy (Instrukce, Program, Procesor), schody k Finále Strážce s otázkami na glyfy,
  posun a runy a karta pro učitele poprvé pokrývá cíl „program jako posloupnost bitů“.
- Mapa, shrnutí, pracovní list a přehled třídy počítají s krátkým patrem bez Hlubších síní.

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
