# Patro V: Archiv Hlasů (koncept)

**Stav:** koncept z 29. 11. 2026. Celé patro, V-0 až V-15, je ve hře od verze 0.5 beta, Finále od verze 0.6 beta
([FINALE.md](FINALE.md)). Rozhodnutí, ve kterých se stavba od konceptu liší, jsou v kap. 9. Nahrazuje osnovu Aktu V ze 17. 11. 2026
(docs/PLAN.md, kap. 6, tam zůstal jen přehled). Podklady:
- hodiny sexty „Šestnáctková soustava a kódování“ a „Digitalizace a komprese“ (ŠVP 7.2.3, září);
- osnova ze 17. 11. a rozhodnutí, která čekala na přípravu patra V (docs/PLAN-OPRAV.md, kap. 3.3);
- poučení z recenze 0.4.2 a z playtestu se třídou (docs/RECENZE.md, docs/PLAYTEST.md, kap. 11).

## 1. Co si má hráč odnést

Do Archivu Lumenité ukládali zprávy, barvy, obrazy i hlasy. Na základní cestě patro vede ke třem
myšlenkám, které stejně formuluje shrnutí hodin sexty:

- **Cokoli jde zapsat světlem a stínem, je to jen otázka dohody.** Písmeno, barva, bod obrazu
  i výška zvuku jsou čísla. Stejná oktáva je podle dohody číslo, písmeno, nebo řádek obrazu.
- **Digitalizace měří po krocích a vždycky něco zahodí.** Mezi čtverečky obrazu ani mezi měřeními
  zvuku nic není. Kvalitu určují parametry (rozlišení, barevná hloubka, počet měření, jemnost
  měření) a každé zlepšení se platí místem.
- **Komprese buď zapíše totéž chytřeji, nebo zahodí, co nepoznáme.** Bezztrátová jde rozbalit
  přesně, ztrátová ne, a proto se ztráty při opakovaném ukládání sčítají.

Hlubší síně přidají čtvrtou myšlenku, kterou chce PLAN kap. 1.1: **zápis se dá ochránit.**
Hlídací krystaly chybu odhalí, a když jich je dost, i opraví.

Na první myšlenku navazuje Finále: i rozkaz pro Srdce je jen oktáva.

## 2. Rozhodnutí

### 2.1 Rozhodnutí autora (29. 11. 2026)

| | Rozhodnutí |
|---|---|
| Odhad velikosti | **Rozpočet police** (kap. 3): velikost je rozhodnutí v komnatách obrazu, zvuku a komprese, ne výpočet. V Hlubších síních vlastní komnata s odhady. |
| Ztrátová komprese | **Zahodit, co oko nepozná:** hráč volí, co zahodit, aby se obraz vešel, a porovná, co je poznat méně. |
| Základ a síně | Rozdělení nechal autor na návrhu, viz 2.2. |

### 2.2 Co patří na základní cestu

Základní cesta je povinná pro celou třídu, proto na ni patří to, co učí hodiny sexty a co by měl
umět každý žák (ŠVP 7.2.3: zapsat a převést šestnáctkově, vysvětlit digitalizaci a její úskalí,
vyjmenovat parametry kvality obrazu a zvuku, porovnat způsoby kódování):

- šestnáctková číslice jako zkratka pro čtveřici bitů;
- znak jako číslo podle dohody (ASCII), velká a malá písmena se liší jediným bitem;
- barva jako tři čísla (RGB, zápis #RRGGBB), míchání světla;
- obraz jako mřížka čísel: rozlišení a barevná hloubka;
- zvuk jako řada měření: vzorkovací frekvence a bitová hloubka;
- komprese bezztrátová i ztrátová a kdy se která hodí.

Do Hlubších síní jde, co je nad rámec hodiny nebo potřebuje víc komnat za sebou:
- **parita a oprava chyb** (hlídací krystal, kříž hlídačů, Hammingův kód). V hodinách není a dává
  smysl jen celá: odhalit, opravit a nakonec opravit úsporně. Na základní cestě by se vešla jen
  první třetina;
- **UTF-8:** hodina ho zmíní (rozsypaný text, ř má dva bajty), hra ho dá vyzkoušet v síni;
  na základní cestě zůstane kvíz a věta Echa;
- **kód s proměnnou délkou** (strom znaků), **odhady ve skutečných jednotkách** (kB, MB, GB)
  a **adresy** (číslo jako místo, most k Finále).

Proti osnově ze 17. 11. tak barvy a komprese přecházejí na základní cestu, parita a kříž strážců
do Hlubších síní. Strážci s vahami se spojují s Třemi kruhy do jedné komnaty.

### 2.3 Převzatá doporučení z PLAN-OPRAV kap. 3.3

Autor je zatím nepotvrdil, koncept s nimi počítá:
- Finále má v datech vlastní patro F-0.
- Pojmy, které už mají Hlubší síně starších pater (šestnáctková číslice I-13, ASCII v III-13),
  mají v Kodexu jeden společný záznam, který přeloží kterákoli z komnat.
- Paritní krystal má vlastní slovo: **hlídač** (hlídací krystal). Slovo strážce už nese Strážce
  shody (porovnávač) a Strážce schodů.
- Místa v Hammingově kódu se číslují zprava, jako váhy.
- Paměť pro hráče základní cesty přijde na začátku Finále.
- Nové archetypy jsou varianty Nápisu nebo Oltáře, kde to jde (kap. 6).
- Zkratka Glyfy znám ve V-1 pro hráče s přeloženou Řečí glyfů (I-13).
- Délka celé hry: přiznat 5 až 7 hodin.

## 3. Rozpočet police

Archiv má police a každá unese jen určitý počet oktáv. Hráč základní cesty zná krystal (bit)
a z V-1 a V-2 oktávu jako dva glyfy, takže se počítá v krystalech a oktávách: 1 krystal = 1 bit,
oktáva = 8 krystalů = 1 bajt (slovníček v docs/PLAN.md, kap. 2.3).

- U police je sloupec oktáv, který se plní podle toho, co hráč zvolí. Co přeteče, police nepřijme.
- Rozhodnutí je vždy stejné: **nejvěrnější zápis, který se vejde.** Hráč porovnává dvě nebo tři
  cesty (jemnější mřížka, víc odstínů, víc měření, kratší zápis) a vybírá podle toho, co záznam
  potřebuje.
- Velikost se nejdřív ukazuje živě. V dalších úlohách zmizí jako mizející opora a hráč musí
  velikost **tipnout dřív, než ji police ukáže** (předpověď, poučení z recenze: komnaty bez
  rozhodnutí a předpovědi učí jen sdělením).
- Aha, kterou má mechanika přinést: dvakrát jemnější mřížka zabere čtyřikrát víc místa. Odhad
  vychází z dvou čísel, kolik je bodů a kolik krystalů má jeden bod.
- Skutečné jednotky (kB, MB, GB) a odhady typu „kolik fotek se vejde na 512 GB“ jsou v síni V-13.
  Pravidlo z hodiny „Odhad bez zdůvodnění je hádání“ tam hra vyžaduje: hráč nejdřív vybere,
  z čeho vychází.

## 4. Co zná hráč základní cesty

Základní cesta Archivu počítá jen se základními cestami Aktů I až IV (tabulka v docs/PLAN.md,
kap. 6, Akt V). Z toho plyne:
- **Oktáva jsou dva glyfy.** Váhy 128 až 16 hráč nepotřebuje. Barva FF 88 00 se čte po glyfech
  (F je nejvíc světla), ne desítkově.
- **Kdo prošel Hlubšími síněmi, nedělá totéž podruhé:** zkratka Glyfy znám ve V-1 (s Dvojznakem i přes
  oktávu), ve V-2 Echo své jméno řekne jinak než v Tajné řeči, ve V-8 Echo odliší hlídače od
  Sudé a liché (tam rozhodoval pravý krystal čísla, tady počet světel).
- **Hlubší síně Archivu** se otevřou i hráči základní cesty. Staví proto jen na základních cestách
  a na základní cestě Archivu.
- **Nečitelná slova:** {{glyfy}} z I-5 přeloží V-1, jméno Echa z I-0 přeloží V-2 a první slova
  Echa v I-0 („… ticho… věky ticha“) přeloží brána V-7.

## 5. Komnaty

| # | Název | Archetyp | Nové | Rozhodnutí hráče |
|---|---|---|---|---|
| V-0 | Znak na dveřích | Oltář s glyfem | (nultá komnata) | rozsvítit strany podle glyfu |
| V-1 | Čtveřice | Nápis s glyfy | šestnáctková číslice | čtení a zápis glyfu, A až F |
| V-2 | Kniha znaků | Kniha znaků | ASCII, velká a malá písmena | který jediný krystal změní velikost písmen |
| V-3 | Barvy světla | Mísič barev | RGB, #RRGGBB | tip barvy z kódu, pak namíchat |
| V-4 | Obrazy ze světla | Mozaika s policí | rozlišení a barevná hloubka | jemnější mřížka, nebo víc odstínů |
| V-5 | Hlas v číslech | Mozaika s policí (sloupce) | vzorkování zvuku | kolik měření a jak jemně |
| V-6 | Krátký zápis | Mozaika s policí | bezztrátová a ztrátová komprese | zkrátit, nebo zahodit, a co |
| V-7 | **Poslední zpráva** | smíšená | syntéza | co smí být ztrátové a co ne |
| | *Hlubší síně* | | | *nepovinné, otevřou se po bráně patra* |
| V-8 | Hlídač | Léčitel | paritní bit | doplnit hlídače, poznat poškozenou desku |
| V-9 | Kříž hlídačů | Léčitel | oprava jedné chyby | najít průsečík a opravit |
| V-10 | Tři kruhy | Léčitel | Hammingův kód (7,4) | sečíst místa ozvaných hlídačů |
| V-11 | Háčky a čárky | Kniha znaků | UTF-8 | kterou knihou text číst |
| V-12 | Krátké pro časté | Strom znaků | kód s proměnnou délkou | rozmístit písmena na strom |
| V-13 | Kolik se vejde? | Odhad | jednotky a odhad velikosti | z čeho vyjít a jaký řád výsledku |
| V-14 | Police Archivu | Kniha znaků | adresa | kam vede číslo na polici |
| V-15 | **Velká brána Archivu** | smíšená | syntéza síní | ochránit, zapsat, zkrátit a najít |

### V-0 Znak na dveřích (nultá komnata)
Na dveřích je glyf, kolem čtverce čtyři krystaly. Když svítí stejné strany jako na glyfu, dveře se
otevřou: glyf je čtveřice krystalů. Beze změny proti osnově ze 17. 11.

### V-1 Čtveřice
- **Nápad:** strany glyfu se čtou od horní po směru hodinových ručiček, horní váží 8. Dveře komnat,
  kterými hráč prošel, nesou jejich čísla (I-5 je 5). Pro 10 až 15 číslice nestačí, proto A až F.
- **Úlohy:** čtení i zápis jednoho glyfu, na konci oktáva jako dva glyfy (příprava na V-2).
- **Zkratka:** kdo má přeloženou Řeč glyfů (I-13), dostane Glyfy znám a jde rovnou na závěrečnou
  zkoušku.
- **Pointa z hodiny:** šestnáctková soustava není další způsob, jak počítač počítá, je to zkratka
  pro lidi. Echo to řekne výslovně.
- **Kvíz:** proč právě 16 znaků (2⁴ = 16), převod 1010 1100 na AC.
- **Kodex:** Čtveřice → Šestnáctková číslice (společný záznam s I-13).

### V-2 Kniha znaků
- **Nápad:** písmeno má v knize řádek podle levého glyfu a sloupec podle pravého, tak se tabulka
  ASCII tiskne dodnes: 4 a 5 je E.
- **Úlohy:** přečíst krátké slovo písmeno po písmenu, pak zapsat slovo pro Echo.
- **Zvrat:** HELLO má jít zapsat malými písmeny jediným dotekem na každé písmeno. Který krystal to
  je? Velká a malá písmena se liší přesně o 32, tedy jedním krystalem (třetí zleva). Číslice
  jsou v řádku 3: znak 7 je 3 7, pravý glyf je ta číslice.
- **Echo:** naváže na Tajnou řeč (III-13), přeloží jméno Echa.
- **Kvíz:** proč v knize chybí č a ř (128 znaků nestačí, odkaz na V-11), který krystal dělí velká
  a malá písmena.
- **Kodex:** Kniha znaků → ASCII (společný záznam s Tajnou řečí).

### V-3 Barvy světla
- **Nápad:** obrazovka svítí jen třemi barvami světla, červenou, zelenou a modrou. Každá má dva
  glyfy od 00 do FF, celá barva tři oktávy, zápis #RRGGBB.
- **Úlohy:** nejdřív tip: podle kódu barvy vybrat jednu ze tří ukázek (předpověď), pak barvu
  namíchat na šesti glyfových kotoučích. Pak obráceně: podle ukázky napsat kód.
- **Aha:** červená a zelená dají žlutou. Míchání světla funguje jinak než míchání barev na papíře.
- **Přístupnost:** cíl je vždy i kódem a slovy (třeba „hodně červené, trochu zelené, žádná
  modrá“), komnata jde vyřešit bez rozlišování barev.
- **Kvíz:** kolik barev unesou tři oktávy (256³, přes 16 milionů), co je #FFFF00.
- **Kodex:** Barvy světla → Barevný model RGB.

### V-4 Obrazy ze světla
- **Nápad:** obraz je mřížka čísel. Lumenité kreslili do mřížky jen celými čtverečky, svítí,
  nebo nesvítí.
- **Úlohy:**
  1. nakreslit písmeno A do mřížky 8 × 8 podle glyfů řádků (každý řádek dvě čtveřice) a zjistit,
     kolik zabere (64 krystalů = 8 oktáv);
  2. obraz zjemnit tak, aby se vešel na polici: víc menších čtverečků (rozlišení), nebo dovolit
     i odstíny šedi (2, 4, nebo 16 odstínů, tedy 1, 2, nebo 4 krystaly na bod);
  3. dvě police a dva obrazy: kresba s ostrými hranami potřebuje rozlišení, měkký obraz odstíny.
     Hráč pro každý vybere cestu, která se vejde a obraz věrněji ukáže.
- **Aha:** dvakrát jemnější mřížka zabere čtyřikrát víc. Mezi čtverečky nic není, spojitému světu
  se jde jen přiblížit za cenu většího zápisu.
- **Kvíz:** kolik oktáv má 16 × 16 bodů se 16 odstíny (128), proč je při 16 odstínech na
  přechodu vidět pruhy.
- **Kodex:** Obrazy ze světla → Rastrový obraz, rozlišení a barevná hloubka.

### V-5 Hlas v číslech
- **Nápad:** hlas je vlna. Lumenité ji v pravidelných chvílích změřili a každou výšku zapsali
  několika krystaly. Srdce zápis přehraje.
- **Úlohy:**
  1. podle nakreslené vlny nastavit výšky měření a pustit je Srdci;
  2. melodie se má vejít na polici: kolik měření a kolik krystalů na měření (2, 3, nebo 4);
  3. podle řady glyfů vlnu nakreslit.
- **Aha:** víc měření i jemnější měření zní věrněji a zabere víc místa. Druhá aha: když je měření
  míň než dvakrát na jednu vlnu, z tónu se stane jiný, hlubší tón. Hráč to uslyší i uvidí.
- **Přístupnost:** komnata jde vyřešit i bez zvuku. Vlna je nakreslená a shoda se ukáže i očima,
  čtečka uslyší výšky měření.
- **Kvíz:** proč CD měří 44 100krát za sekundu (ucho slyší zhruba do 20 000 kmitů a měřit se
  musí aspoň dvakrát častěji), proč se v telefonu pletou s a f.
- **Kodex:** Hlas v číslech → Vzorkování zvuku (vzorkovací frekvence, bitová hloubka).

### V-6 Krátký zápis
- **Nápad:** záznam se nevejde na polici. Dá se zapsat chytřeji, nebo z něj něco zahodit.
- **Úlohy:**
  1. **bezztrátově:** řádek obrazu zapsat jako „tři stíny, dvě světla, tři stíny“ (jako
     AAAAAAAABBBBCCCCCCCCCC → 8A4B10C) a podle krátkého zápisu obraz přesně vrátit;
  2. šachovnice se krátkým zápisem prodlouží: hráč pozná, na co se hodí a na co ne;
  3. zpráva se nevejde o kousek: text se smí zapsat kratšeji, ale nic se z něj nezahazuje;
  4. **ztrátově (zahodit, co oko nepozná):** barevný obraz 16 × 16 má na bod tři oktávy, jednu pro jas a dvě
     pro barvu, dohromady 768, a police unese 400. Hráč nastaví dvě volby: jas (každý bod, nebo blok 2 × 2) a barvu
     (každý bod, blok 2 × 2, blok 4 × 4). Začíná nejhrubším záznamem, takže nejdřív uvidí rozpadlé hrany a pak
     zjemňuje, kolik se vejde. Vedle předlohy vidí živý záznam a velikost jako součet, třeba
     „jas 256 + barva 128 = 384 oktáv“. To je také nejvěrnější záznam, který se vejde.
- **Aha:** oko je citlivější na jas než na barvu, proto JPEG ukládá barvu hruběji. Co ztrátová
  komprese zahodí, už se nevrátí.
- **Echo:** fotka uložená padesátkrát za sebou ztrácí pokaždé, proto se pracovní verze drží
  bezztrátově.
- **Kvíz:** proč se složka s fotkami ZIPem skoro nezmenší, které záznamy patří bezztrátově
  (dokumenty, kód) a které ztrátově (fotky, hudba, video).
- **Kodex:** Krátký zápis → Bezztrátová a ztrátová komprese.

### V-7 Poslední zpráva (brána)
Brána je těžší než komnaty před ní (poučení z recenze, H-I-15):
1. **zpráva:** přečíst písmena z dvojic glyfů, část velkými a část malými písmeny (V-2);
2. **obraz v barvách:** podle glyfů nakreslit obraz s paletou barev tak, aby se vešel na polici
   (V-3 a V-4);
3. **hlas:** z řady měření nastavit vlnu a pustit ji Srdci (V-5);
4. **uložení:** zprávu, obraz a hlas uložit na police tak, aby se vešly. Co smí být ztrátové?
   Zpráva ne, jediný změněný krystal změní písmeno; obraz a hlas ano (V-6).

Zpráva řekne, proč se Srdce zastavilo, a Echo konečně vysloví svá první slova z I-0. Kvíz: co
znamená oktáva 0100 1000 (podle dohody 72, H, nebo řádek obrazu). Otevře Finále, Hlubší síně
a záznam Zákony Archivu.

### V-8 Hlídač
Osmý krystal Lumenité nechávali na hlídání: rozsvítí se tak, aby v oktávě svítil sudý počet
krystalů. Hráč nejdřív doplní hlídače k několika písmenům, pak mezi přijatými deskami pozná ty,
které poškodila prasklina (lichý počet světel). Kvíz: dvě praskliny ve stejné oktávě hlídač
neodhalí. Kodex: Hlídač → Paritní bit.

### V-9 Kříž hlídačů
Deska 4 × 4 má hlídače na konci každého řádku i pod každým sloupcem. Po jedné prasklině se ozve
jeden řádek a jeden sloupec a poškozený krystal je v jejich průsečíku. Hráč ho najde a opraví,
nejdřív na obrazu, pak na vzoru, ve kterém chybu okem poznat nejde. Kodex: Kříž hlídačů →
Dvourozměrná parita.

### V-10 Tři kruhy
Spojuje Tři kruhy a Strážce s vahami z osnovy ze 17. 11. Čtyři krystaly zprávy leží v průnicích
tří kruhů, v každém kruhu je jeden hlídač a v kruhu musí svítit sudý počet krystalů. Místa jsou
číslovaná zprava 1 až 7 jako váhy, hlídači stojí na místech 1, 2 a 4. Hráč nejdřív hlídače
doplní, pak podle kruhů, které se ozvou, najde poškozený krystal: čísla ozvaných hlídačů dají
v součtu jeho místo (ozve se 1 a 4: krystal 5). Aha: tři hlídači uhlídají čtyři krystaly, kříž
by na ně potřeboval víc. Kvíz: kolik hlídačů potřebuje 15 krystalů. Kodex: Tři kruhy →
Hammingův kód.

### V-11 Háčky a čárky
- **Nápad:** česká písmena se do knihy nevejdou. Glyfy C3, C4 a C5 znamenají, že písmeno je v jiné
  knize a ukáže ho další oktáva (č = C4 8D).
- **Úlohy:** číst a psát slova s háčky. Pak rozsypaný text „Å¾lutÃ½ kÅ¯Åˆ“: data jsou
  v pořádku, jen je někdo četl jinou knihou. Hráč vybere, kterou knihou text číst, a text se
  složí na „žlutý kůň“.
- **Kvíz:** proč má ř dvě oktávy a r jednu, proč je emoji také jen číslo.
- **Kodex:** Háčky a čárky → Unicode a UTF-8.

### V-12 Krátké pro časté
Kód je strom rozcestí jako rozdělovač z IV-6: stín vede vlevo, světlo vpravo, na konci cesty je
písmeno. Častá písmena jsou blízko kořene a mají krátký kód. Hráč čte zprávu bez mezer (žádný kód
není začátkem jiného), pak sám rozmístí písmena tak, aby zpráva byla co nejkratší. Kodex: Krátké
pro časté → Kód s proměnnou délkou (Huffmanův kód).

### V-13 Kolik se vejde?
- **Nápad:** skutečné police mají tisíce a miliony oktáv. 1000 oktáv je kilobajt (kB), tisíc kB
  megabajt (MB), tisíc MB gigabajt (GB).
- **Úlohy:** odhady z hodiny sexty, třeba kolik fotek se vejde na 512 GB, kolik hodin hudby na
  32 GB, kolik stran textu na 1 GB. Hráč nejdřív vybere, z čeho vychází (fotka asi 4 MB, minuta
  hudby asi 1 MB, strana textu asi 2 kB), pak výsledek nastaví na kotoučích. Hra přijme odhad ve
  správném řádu a ukáže výpočet.
- **Pravidlo:** odhad bez zdůvodnění je hádání. Kdo zvolí špatný základ, dostane zpětnou vazbu na
  základ, ne jen na číslo.
- **Kvíz:** proč se CD minuta vejde na disk 128 GB tolikrát (asi 10 MB na minutu), rozdíl mezi
  kB a KiB jen v Kodexu.
- **Kodex:** Kolik se vejde → Jednotky dat a odhad velikosti.

### V-14 Police Archivu
Police Archivu jsou číslované dvojicemi glyfů. Na některých leží písmeno, na jiných číslo další
police. Hráč jde z police na polici a skládá zprávu. Číslo tu znamená místo, další dohoda.
Kvíz: co když police ukazuje sama na sebe. Most k Finále: Srdce čte rozkazy z polic stejně.
Kodex: Police Archivu → Adresa a ukazatel.

### V-15 Velká brána Archivu
Syntéza síní, těžší než komnaty před ní: zprávu chráněnou třemi kruhy opravit, slovo s háčky
zapsat, krátkým kódem ji zkrátit a cestou po policích najít, kam patří. Odemyká Hlubší zákony
Archivu a poslední část příběhu: komu patřil hlas, ze kterého je Echo.

## 6. Archetypy a kód

| Archetyp | Komnaty | Základ |
|---|---|---|
| Oltář s glyfem | V-0 | hotový (Oltář) |
| Nápis s glyfy | V-1 | hotový (I-13, I-14) |
| Kniha znaků | V-2, V-11, V-14 | varianta Nápisu: dva glyfové kotouče vyberou řádek a sloupec tabulky 16 × 8 |
| Mísič barev | V-3, V-7 | varianta Nápisu: šest glyfových kotoučů a náhled barvy |
| Mozaika s policí | V-4, V-5, V-6, V-7 | nová: mřížka krystalů, sloupec police, varianta se sloupci a přehráním (Web Audio) |
| Léčitel | V-8, V-9, V-10, V-15 | varianta Oltáře: skupiny krystalů se sudým počtem světel, ozvané skupiny svítí |
| Strom znaků | V-12, V-15 | nový: strom rozcestí a čtení bez mezer |
| Odhad | V-13 | nový, malý: výběr základu a kotouče s jednotkou |

Další důsledky pro kód (z osnovy ze 17. 11., platí dál):
- Glyf patra potřebuje třetí bit značky: základ 64 a maska 112 místo 48, uprostřed glyfu nový znak.
- Nečitelné slovo s víc záznamy: `{{Echo|sifra,kniha}}` přeloží kterýkoli z nich.
- Zkratka Glyfy znám ve V-1 jako Desku znám (`skip()`).
- Strážce schodů do Archivu se ptá na základní cestu Hlubiny: sčítačka, výhybka, rozdělovač.
- LAYOUT 6, vydání 0.5.0.

Pravidla, která platí pro všechny nové archetypy (CONTRIBUTING.md a docs/ARCHITEKTURA.md):
- každá komnata jde dohrát jen podle ukázky kroku, jeden krok na stisk (R2);
- každý distraktor kvízu má why (C7), texty projdou společným testem textů;
- čtečka slyší všechno, co vidící hráč vidí (mřížka po řádcích, police jako počet oktáv, barva
  slovy, vlna jako výšky měření);
- desky se vejdou do 640 px na šířku (R5). Mřížka 8 × 8 s plochami 44 px má 352 px. Mřížka
  16 × 16 se na telefonu jen ukazuje a kreslí se po blocích, nebo se přiblíží.

## 7. Podklady pro učitele

Karta patra V (src/content/teacher.ts) dostane cíle z PLAN kap. 1.1. Řádek Kódování se rozšíří
o to, co patro učí na základní cestě: „znak, barva, obraz a zvuk jako čísla, parametry kvality
obrazu a zvuku, bezztrátová a ztrátová komprese, odhad velikosti“. Parita a oprava chyb zůstanou
v cílech, které pokrývají jen Hlubší síně.

Odhad času ukazuje karta pro učitele (`TEACHER_FLOORS`). Původní odhad jedné hodiny pro základní cestu
byl podle recenze celé hry (DD-10, HD-04) krátký, cesta se proto ve verzi 0.6 zkrátila (kap. 9). Upřesní ho
hodina se třídou.

## 8. Otevřené otázky

1. **Jméno paritního krystalu:** návrh hlídač (kap. 2.3). Jiné možnosti: svědek, pečetní krystal
   (pečeť už ale znamená ocenění komnaty).
2. **Zvuk ve třídě:** V-5 počítá s přehráním. Bez sluchátek komnata funguje i očima, ale aha
   s hlubším tónem je slyšet jen se zvukem.
3. **Ztrátová komprese a hráč základní cesty:** bloky 2 × 2 v barvě potřebují obraz v barvách
   z V-3 a V-4. Pokud by V-6 vyšla dlouhá, ztrátová část se přesune jako druhá zkouška do V-7.
4. **Finále:** osnova Zpěvu Srdce (docs/PLAN.md, kap. 6) zůstává, doplní se po stavbě V-14.
5. **Pořadí stavby:** návrh je 0.5.0 se základní cestou V-0 až V-7 a Finále, Hlubší síně Archivu
   v dalších verzích 0.5.x.

## 9. Stavba 0.5.0

Patro V se stavělo ve větvi `patro-v` a do `main` přišlo až hotové jako verze 0.5 beta (rozhodnutí autora), protože každý push do
`main` hru hned nasadí žákům. Po každé etapě musí projít `npm run check`, `npm test` a `npm run build`.

| Etapa | Co přibude | Stav |
|---|---|---|
| 1 | Základ patra: `src/content/act5.ts`, znak patra na glyfu, `LAYOUT` 6, Strážce schodů do Archivu, karta patra pro učitele; V-0 Znak na dveřích, V-1 Šestnáct znaků | hotovo (20. 12. 2026) |
| 2 | V-2 Kniha znaků (varianta Nápisu: znak podle dvou glyfů), přeložení jména Echa | hotovo (29. 12. 2026) |
| 3 | V-3 Barvy světla (Mozaika) | hotovo (29. 12. 2026) |
| 4 | Mozaika s policí: V-4 obraz, V-5 zvuk (Web Audio), V-6 komprese | hotovo (29. 12. 2026) |
| 5 | V-7 Poslední zpráva, konec prototypu po bráně Archivu | hotovo (29. 12. 2026) |
| 6 | Hlubší síně V-8 až V-15 (nový archetyp Léčitel) | hotovo (29. 12. 2026) |
| 7 | Finále, Zpěv Srdce | hotovo (29. 12. 2026), viz [FINALE.md](FINALE.md) |
| 8 | Vydání 0.5 beta: README, CHANGELOG, playtest v prohlížeči, překlad do angličtiny, sloučení do `main` | hotovo (29. 12. 2026), Finále přišlo v 0.6 beta |

Rozhodnutí etapy 1, která koncept nechal otevřená:
- **Znak patra na glyfu:** základ 64, maska znaku patra 112 (bity 4 až 6). Archiv má uprostřed glyfu tři
  krátké řádky jako zápis v knize.
- **V-0 bez čtverce krystalů:** krystaly stojí v řadě jako jinde a nad nimi svítí živý glyf dveří.
  Dotek krystalu rozsvítí jeho stranu, takže hráč sám objeví pořadí horní, pravá, dolní, levá
  (krystaly zleva), na kterém stojí V-1. Čtverec krystalů by toto pořadí schoval.
- **Společný záznam Kodexu:** V-1 přeloží záznam Čtveřicový glyf z I-13 (kap. 2.3). Glyf záznamu zůstává
  glyf I-13, komnaty, ve které je záznam doma. Nečitelné slovo {{glyfy}} z I-5 se tím přeloží samo.
  Kodex ukáže záznam v kapitole patra I i V.
- **V-1 se jmenuje Šestnáct znaků, ne Čtveřice.** Společný test textů bere jména komnat jako odkazy
  a „Čtveřice“ na začátku věty je v textech patra I běžné slovo (kvízy I-13): jméno komnaty by se
  s ním srazilo.
- **V-1 má dvě části:** jeden glyf (číslice, pak písmena A až F, váhy pod krystaly ve dvou prvních
  úlohách) a oktávu dvěma glyfy, kterou poprvé potká i hráč základní cesty. Zkratka Glyfy znám
  přeskočí první část.
- **Rozestavěné patro v testech:** `hasBasicPath` a `hasDeepHalls` v `src/content/levels.ts`. Patro je
  celé, takže se už žádný test nepřeskakuje. Podmínky zůstávají pro další rozestavěné patro.

Rozhodnutí etap 2 až 5:
- **Kniha znaků má vlastní záznam Kodexu** (`kniha`), ne společný s Tajnou řečí: III-13 učí šifru XOR
  a ASCII jen používá. Jméno Echa přeloží kterýkoli z obou záznamů (`{{Echo|sifra,kniha}}`).
- **Slova bez dvou stejných písmen za sebou:** druhé stejné písmeno by nedalo žádnou práci. Proto
  „ahoj“, a ne „hello“.
- **Mísič barev není varianta Nápisu, ale úloha Mozaiky.** V-3 až V-7 stojí na jednom archetypu se šesti
  druhy úloh: kreslení, výšky měření, police, krátký zápis, mísič a volba (předpověď).
- **Police počítá věrnost z předlohy.** Každý záznam se porovná s předlohou a nejlepší, který se vejde,
  je právě jeden. Test hlídá, že je od druhého nejlepšího zřetelně vzdálený.
- **Barvy se míchají z pěti sil** (00, 44, 88, CC, FF), ať jdou říct slovy: nic, trochu, půl, hodně, naplno.
- **V-6 porovnává obrazy v barvách** vedle sebe, předlohu a záznam (od 0.6 police s volbou jasu a barvy, viz níž).
- **V-7, zpráva Lumenitů je „Zpivej“** (bez čárky, tu kniha nezná). Srdce se nerozbilo, došla mu píseň,
  a píseň je program: to je most k Finále.
- **V-7, uložení:** polovina zprávy by ušetřila stejně místa jako hrubší obraz a hlas. Rozhoduje tedy
  význam, ne počítání.
- **Konec prototypu bez Hlubších síní:** karta je neslibuje a vede zpátky na mapu. S V-8 se odbočka
  objevila sama.
- **Cíle pro učitele:** nové řádky komprese a odhad velikosti záznamu.

Rozhodnutí etapy 6 (Hlubší síně):
- **Hlubší síně se staví před Finále**, v konceptu byly až po něm (rozhodnutí autora z 29. 12. 2026).
- **Léčitel je samostatný archetyp**, ne varianta Oltáře: tři druhy úloh (doplnit hlídače, najít prasklinu,
  označit poškozené oktávy) a tři rozložení. Poslední úlohy V-9 a V-10 jsou bez ozvání, hráč světla spočítá.
- **Slovo parita** zazní jen v Kodexu: v záznamu Sudá a lichá a v záznamech hlídačů. Echo i kvízy mluví
  o hlídači.
- **Strom, odhad a adresy jsou úlohy Mozaiky**, ne nové archetypy.
- **V-11 čte UTF-8 po oktávách:** první je odkaz na knihu (C3, C4, C5), druhá místo v ní. V rejstříku pod
  knihou hráč najde, kde které české písmeno hledat. Rozsypané texty nemají í a č, protože jejich druhá
  oktáva ve Windows-1252 žádný viditelný znak nemá.
- **V-12, osazení stromu:** dotek posune písmeno o místo blíž ke kořeni. Tvar stromu je daný, Huffmanův
  postup popisuje jen Kodex.
- **V-13 chce řád, ne číslo:** základ má tři možnosti, výsledek čtyři, každý desetkrát větší.
- **V-14, vložení písmene:** poslední úloha ukáže, k čemu odkazy jsou: stačí přepsat jediný.
- **V-15, čí hlas je Echo:** poslední archivářka se jmenovala Zář. Kruhy dají adresu 5C, cesta slovo HLAS,
  jméno se zapíše i s čárkou a háčkem a poslední slovo záznamu je JSEM.

Rozhodnutí při překladu do angličtiny:
- **Slova úloh se nepřekládají doslova.** Každý seznam slov je ve slovníku jako jeden text a anglický
  protějšek drží stejná pravidla (žádná dvě stejná písmena za sebou, pět oktáv, písmena ze stromu).
  Hlídá to `src/tests/englishRooms.test.ts`.
- **V-11 má v angličtině jiná písmena:** místo háčků písmena jako ê, ñ, ö nebo ō, a tak i jiný rejstřík.
- **Jméno archivářky** je anglicky Zoë (má tečky, které v první knize nejsou), poslední slovo záznamu ECHO
  a slovo na policích VOICE. Zpráva Lumenitů je „Sing“.

Rozhodnutí při opravách po recenzi celé hry (0.6 beta, `docs/RECENZE-CELA-HRA.md`):
- **Základní cesta má 48 úloh místo 61 a 11 otázek místo 14** (HD-04, HD-18). V-2 má osm úloh (ECHO, značka police,
  velké a malé písmeno), ve V-7 začátek slova už svítí a hráč čte čtyři písmena, ve V-1 ubyla úloha v každé
  části. K tomu odešly úlohy, které jen opakovaly jinou: druhý tip ve V-3, druhá vlna ve V-5, druhá řada ve V-6
  a velikost obrazu ve V-7 (říká ji závěr části). Z kvízů vypadly otázky, které učí totéž co úloha: velikost obrazu
  ve V-4, krátký zápis řady ve V-6 a jméno tabulky ve V-7. První dvě zůstaly v `generators5.ts`: kvíz je
  nepoužívá, hodí se do pracovního listu (DD-11).
- **Ztrátový zápis ve V-6 je police, ne výběr ze tří karet** (HD-18, DD-17). Začíná nejhrubším záznamem jako
  ostatní police: hráč nejdřív uvidí rozpadlé hrany a ke správné volbě vedou dva tahy, ne jediný. Pod každou volbou stojí, kolik zabere („Dvě oktávy na čtyři body: 2 · 64 = 128 oktáv“).
  Los mění jen velikost police (384, 400, 448 nebo 512). Od 384 do 575 oktáv vyjde pokaždé 256 + 128, ať se jas proti
  barvě váží jakkoli: jemnější v jasu ani v barvě se nic nevejde. Větší police by unesla i hrubý jas s jemnou barvou
  (64 + 512 = 576) a o věrnosti by rozhodla jen váha v hodnocení, proto ji hra nedá. Odchylka váží jas a dvě čísla
  barvy 6 : 1 : 1. Předloha je krajina při západu slunce: přes hrany se mění hlavně jas a barva je po obou stranách
  blízká, aby i na velkých bodech platilo, že hrubší barvu oko sotva pozná. Zadání říká „místo tří světel“, protože
  ve V-3 měl bod červenou, zelenou a modrou.
- **Nápověda radí k úloze na obrazovce.** Kde část skládá různé druhy úloh, má každá úloha vlastní dvojici (`hints`
  u úloh Mozaiky a Léčitele), nebo nápovědy části patří jedinému druhu, který vlastní nemá. Ve V-1 má vlastní dvojici
  zápis oktávy (`writeHints`) a ve V-11 a V-15 znak z první knihy a místo v další knize (`bookHints`).
- **Glyfy znám s Dvojznakem:** kdo prošel I-14, přeskočí ve V-1 i oktávu a zbudou mu otázky.
- **Rychlá vlna má 9 nebo 10 kmitů** (DD-01). S 5 nebo 6 kmity bylo podle vzorkovací věty věrnější 16 měření po
  4 krystalech, ale hra chtěla 32 po 2. Teď vyjde táž volba, ať se měření spojí rovně, nebo podle vzorkovací věty,
  a hláška mluví pravidlem „víc než dvě měření na kmit“. Test počítá obojí.
- **Barvu hráč míchá okem podle dlaždice** (HD-17). Slova řekne tlačítko Popsat slovy, zdarma, a druhá nápověda;
  čtečka je slyší hned. Okem jsou jen síly nic, půl a naplno a nastavená hodnota platí za nejbližší sílu, takže
  oko stačí; platí to i pro ukázku kroku, takže po ní další světlo zase chce nový stisk (R2). Třetí barva zůstala
  poslepu podle slov.
- **Vlnu kreslí jen jeden prst** (HD-30): druhý prst nebo dlaň na desce tah nepřetáhne a tah skončí i s úlohou.
- **Zkouška navíc po chybné volbě** (DD-09) je v uložení zprávy (V-7) a v kruzích velké brány (V-15): obojí by
  jinak šlo proklikat. Převrácený krystal ve V-7 se neopakuje, jiná čísla nemá. Strom, cesta a jméno ve V-15
  chtějí stavbu nebo výpočet, tam zůstala jen zkouška po ukázce kroku. Kruhy navíc mají jiný glyf než adresa.
- **V-7 je vždy srdce** a hlas má vlastní zadání (HD-21). Majáku a lodi patří zkouška navíc.
- **Srdce odpoví úderem** na poznaný hlas ve V-5 a ve V-7 (HD-06, HD-22). Úder je i ve slovech Echa.
- **Strom má jen počty, pro které je jeho tvar nejlepší** (DD-19): kratší zprávu nedá ani Huffmanův postup.
- **Písmena ve V-4 nejsou souměrná podle vodorovné osy** (HD-31), jinak stačilo horní polovinu zrcadlit.
- **Moderní jména zazní i mimo Kodex** (DD-02): v nápovědách, závěrech a vysvětleních, vždy vedle lumenitského.
  Paritní bit tak smí stát i v komnatách hlídačů, jinde slovo parita dál patří jen Kodexu.
- **Kříž hlídačů do V-7 nepřišel** (HD-19): brána ověřuje, co hráč zná, a hlídače potká až v Hlubších síních.
- **Kniha znaků na telefonu:** při čtení stojí krystaly v jedné řadě nad kotouči a kniha je sbalená, při zápisu je
  otevřená. Mimo komnaty s knihou se Nápis nezměnil (HD-20).
