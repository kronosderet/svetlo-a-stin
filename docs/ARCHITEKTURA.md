# Architektura

Jak je hra postavená: vrstvy a složky, cesta jednoho tahu od dotyku po hlášku, archetypy,
nápovědy, pečetě, postup, losování, Kodex, podklady pro učitele a build. Na konci je postup pro
přidání komnaty a archetypu.

Dokument popisuje kód po přestavbě, která následuje po verzi 0.4.8 alpha. Původní technický plán
je v [PLAN.md](PLAN.md), kap. 11. Skutečná stavba se od něj v detailech liší (třeba složky
`core/circuit/` a `tools/` nevznikly), platí tento dokument. Testy popisuje [TESTY.md](TESTY.md),
pravidla pro přispěvatele [CONTRIBUTING.md](../CONTRIBUTING.md). Kódy v komentářích (R2, F2, C7,
D-I-07…) vysvětluje [README.md](README.md) v oddílu Kódy v komentářích.

## 1. Vrstvy a složky

```
src/
  core/        čistá logika bez Svelte a bez prohlížeče
    puzzles/   jeden modul na archetyp: zadání → stav → tah → nový stav a události
  content/     data: komnaty po patrech, generátory, kvízy, Kodex, podklady pro učitele
  game/        reaktivní stav (Svelte 5 runy) a texty skládané z dat
    archetypes/  herní třídy: BaseGame a jedna třída na archetyp
    words/       hlášky, ukázky kroku, sazba
    progress/    postup, statistiky komnat, slučování karet, převod rozvržení, soubor s postupem, odemykání
    teacher/     PIN učitelského režimu, čtení souborů třídy a přehled třídy
  ui/          komponenty a obrazovky (Svelte 5, SVG)
    screens/     obrazovky; screens/level/ = obsluha komnaty po archetypech
  audio/       procedurální zvuk
  i18n/        jazyk hry: tr(), localize() a anglický slovník en/
  tests/       testy celé hry a obsahu po patrech
```

**`src/core/`** je čistá logika. `bits.ts` počítá s bity (pozice 0 je nejpravější krystal),
`logic.ts` zná runy (logická hradla), `random.ts` losuje. Ve `core/puzzles/` má každý archetyp
jeden modul. Operace dostane zadání (`config`) a stav (`state`) a vrátí nový stav a seznam událostí
(`{ state, events }`). Nic nemění na místě a nic nekreslí, takže jde testovat bez prohlížeče.
Každý modul počítá i ideální počet tahů (`par`) a krok pro nápovědu (`hintBit`, `bestOp`, `hint`
a podobně).

**`src/content/`** jsou data. Komnaty pater jsou v `act1.ts` až `act6.ts` (`act6.ts` je krátké Finále), generátory úloh
v `generators1.ts` až `generators6.ts` (jeden soubor na patro), kvízy v `quizzes.ts` (losované kvízy patra V u jeho generátorů, společný
pomocník `make` v `makeQuiz.ts`), Kodex
v `kodex.ts`, stroje Dílny v `machines.ts`, jména run v `runes.ts`, podklady pro učitele
v `teacher.ts`, texty epilogu a souhrny pater v `ending.ts` a autorství v `about.ts`. Typy dat jsou
v `types.ts`, seznam pater a pomocníci (`ACTS`, `instantiate`, `partsOf`, `nextLevelId`…)
v `levels.ts` a pravidla herních textů v `textRules.ts`.

**`src/game/`** drží stav hry v runách Svelte 5 (`$state`, `$derived`). Soubory s runami končí
`.svelte.ts`. V kořeni složky jsou Echo (`echo.svelte.ts`), navigace mezi obrazovkami
(`nav.svelte.ts`), nastavení (`settings.svelte.ts`), kamenné dveře mezi komnatami
(`doors.svelte.ts`, `doorKeys.ts`), listování úloh ve volné hře (`browse.svelte.ts`), zkouška navíc
v bráně (`extraTask.ts`), síla efektů (`fx.svelte.ts`), hlídání plynulosti (`perf.ts`) a webová
aplikace (`pwa.svelte.ts`).

**`src/ui/`** kreslí. Obrazovky jsou v `ui/screens/` (titul, mapa, komnata, schody, Shrnutí patra,
přehled třídy, pracovní list), desky archetypů v `ui/altar/`, `ui/inscription/`, `ui/cascade/`,
`ui/tide/`, `ui/gate/`, `ui/machine/`, `ui/mosaic/`, `ui/healer/` a `ui/song/` (tam je i epilog). Společné prvky (krystal, bublina Echa, Kodex, Nastavení,
pečeť, vrstva efektů) leží přímo v `ui/`. Kde Echo mluví, rozhodne `Level.svelte` podle místa: volná bublina
nad trámem jen tam, kde se hádanka celá vejde, jinak přímo na trámu (nízké okno počítače, telefon na šířku)
nebo v proužku o dvou řádcích nad ním (telefon na výšku). Prvky, které drží dole přes obsah, mají atribut
`data-dock`; `ui/reveal.ts` podle nich posouvá kvíz a hlavní tlačítko úlohy do obrazu. Okna přes hru
(`role="dialog"`) používají akci `modal` z `ui/actions.ts`: drží Tab uvnitř, vrátí fokus a ví, které leží nahoře.

**Vstup:** `index.html` načte `src/main.ts`. Ten načte písma a `app.css`, připojí `App.svelte`
a zapne českou sazbu `typoCz` nad celým dokumentem (předložky a čísla nezůstanou na konci řádku).
`App.svelte` přepíná obrazovky podle `nav.screen`. Obrazovku mění jen `go()` z `nav.svelte.ts`.

**Vzhled:** barvy, písma, materiály a společné třídy jsou v `src/app.css` (paleta a pravidla v [PLAN.md](PLAN.md),
kap. 8). Zeď, světlo a pilíře patra drží `ui/floorLook.ts` a kreslí je `ui/Background.svelte` podle obrazovky.
Zelený prstenec ukázky kroku je třída `.hl`; krystal, páka a miska Kaskády mají vlastní. Pořadí, ve kterém se v Bráně
a v Dílně rozsvěcují vodiče, kameny a lampy, počítá `ui/gate/lightFlow.ts` a kreslí `ui/gate/LightWire.svelte`. Výjevy
na schodech jsou v `ui/scenes/`, perokresby Kodexu v `ui/kodex/`.

**`src/i18n/`** drží jazyk hry. Čeština je zdroj: `tr('věta')` a `` tr`šablona ${x}` `` v kódu i `localize(data)`
nad daty obsahu (patra, Kodex, učitel, i to, co vrátí generátory) hledají v anglickém slovníku `en/` podle
české věty. Jazyk se určí jednou při startu (odkaz `?lang=`, uložená volba, prohlížeč), takže přeložené smí být
i konstanty modulů; přepínač `ui/LangSwitch.svelte` na titulu stránku načte znovu. Id se nepřekládají
(`texts.ts` rozliší id a text), takže postup platí v obou jazycích. Podrobně [PREKLAD.md](PREKLAD.md).

**Směr závislostí:** i18n nezná nic jiného a smějí ho používat všichni, core nezná game ani ui, content stojí na core, game na core a content, ui na
všem. Dvě výjimky: `core/random.ts` bere typ otázky kvízu z `content/types.ts` (jen typ)
a `content/quizzes.ts` používá jazykové pomocníky z `game/words/text.ts` (`plural`, `inNum`,
`withNum`).

## 2. Cesta jednoho tahu

Příklad: hráč v Přílivu (II-6) sklopí páku posunu vlevo.

1. **UI:** `src/ui/tide/Tide.svelte` dostane od obrazovky komnaty hru (`game`) a páka zavolá
   `game.pull('shl')`.
2. **Herní třída:** `TideGame.pull()` v `src/game/archetypes/tideGame.svelte.ts` zkontroluje, jestli
   se hraje, uloží stav pro Zpět a zavolá čistou logiku.
3. **Jádro:** `pull(config, state, op)` v `src/core/puzzles/tide.ts` vrátí nový stav a události
   (`pull`, při splněné zkoušce `step`, na konci `complete`).
4. **Herní třída:** zapíše nový stav (`$state`, takže se deska překreslí sama), u splněné zkoušky
   vynuluje stupeň nápovědy a chvíli podrží výsledek (`hold()`). Každou událost pošle obrazovce
   jako `GameEvent` (`{ kind: 'tide', event, state }`). Když je hádanka hotová, zavolá `solve()`:
   přijde kvíz, nebo rovnou výsledek.
5. **Obrazovka komnaty:** `handle()` v `src/ui/screens/Level.svelte` předá událost obsluze archetypu
   `onTide()` v `src/ui/screens/level/tideEvents.ts`.
6. **Obsluha archetypu:** zahraje zvuk (`src/audio/sound.ts`), spustí efekty (prach, vlna světla),
   nechá Echo říct repliku z dat komnaty (`echo.step`, `echo.spill`…) a pošle hlášení čtečce
   (`ctx.announce`). Co obsluha od obrazovky potřebuje, popisuje `LevelCtx` v
   `src/ui/screens/level/context.ts`. Výtka a nápověda patří jen k rozdělané úloze: jakmile je
   splněná, `tidyEcho()` je z bubliny uklidí, i když úloha vlastní repliku nemá.
7. **Hlášení:** `announce()` v `Level.svelte` sebere všechna hlášení z jedné chvíle, `mergeSpeech()`
   z nich udělá jeden text bez opakování a ten jde do živé oblasti `aria-live="polite"`. Každá
   replika, která se objeví v bublině Echa, jde čtečce také. Dalšími větami úvodu listuje `EchoReader`
   sám, dokud hráč neudělá první tah.
8. **Výsledek:** po poslední části přijde událost `solved`. `Level.svelte` sečte výsledky částí
   (`combineResults`), zapíše je do postupu (`recordResult`), přeloží záznam Kodexu a ukáže
   vítěznou desku s pečetěmi (`src/ui/altar/LevelComplete.svelte`).

Klávesy hádanky (číslice na kotouče, šipky na páky, Enter na potvrzení a Zkoušku, T na tep) obsluhuje
`puzzleKey()` v `src/ui/screens/level/keys.ts`. Komu patří Enter, rozhoduje `ownsEnter()`
v `keyboardFocus.ts`: tlačítku, na které hráč došel klávesnicí, a vždycky tlačítkům, která na odpovědi nic nemění (Echo,
trám, lišta, poslech, úder). Po kliknutí nebo doteku na krystal, kámen či volbu potvrzuje Enter hádanku. Nové vedlejší
tlačítko na desce patří do seznamu `ASIDE`, hlídá to `src/tests/roomUi.test.ts`.

Hra se vytváří v `Level.svelte` (`createGame()`) při každém vstupu do komnaty. `App.svelte` obaluje
komnatu blokem `{#key}`, takže nový pokus (Začít znovu) postaví komnatu od nuly, s novou hrou a novým
losem.

## 3. Archetypy

Archetyp je typ hádanky. Každý má modul jádra, herní třídu, komponentu desky a obsluhu událostí.

| Archetyp | Jádro (`src/core/puzzles/`) | Herní třída (`src/game/archetypes/`) | Deska (`src/ui/`) | Události (`src/ui/screens/level/`) | Komnaty |
|---|---|---|---|---|---|
| Oltář (i Počítadlo a Oltář s glyfem) | `altar.ts` | `altarGame.svelte.ts` | `altar/Altar.svelte` | `altarEvents.ts` | I-0 až I-5, I-8 až I-11, II-1 Počítadlo poutníků, části I-15, V-0 |
| Nápis (kotouče, i s glyfy) | `inscription.ts` | `inscriptionGame.svelte.ts` | `inscription/Inscription.svelte` | `inscriptionEvents.ts` | I-6, I-7, I-12 až I-14, části I-15, V-1, V-2, části V-7, V-11, V-15 |
| Kaskáda | `cascade.ts` | `cascadeGame.svelte.ts` | `cascade/Cascade.svelte` | `cascadeEvents.ts` | II-0, II-2 až II-5, II-8, II-10, II-12, části II-7, II-13, II-15 |
| Příliv | `tide.ts` | `tideGame.svelte.ts` | `tide/Tide.svelte` | `tideEvents.ts` | II-6, II-9, II-11, II-14, části II-7, II-13, II-15 |
| Brána | `gate.ts` | `gateGame.svelte.ts` | `gate/Gate.svelte` | `gateEvents.ts` (`onGate`) | III-0, III-1, III-6, III-11, III-14, části III-2 až III-4, III-7 až III-10, III-15 |
| Deska zákona | `table.ts` | `tableGame.svelte.ts` | `gate/Desk.svelte` | `gateEvents.ts` (`onTable`) | III-5, části III-2 až III-4, III-7 až III-9, III-15 |
| Maska | `mask.ts` | `maskGame.svelte.ts` | `gate/Mask.svelte` | `maskEvents.ts` | III-12, III-13, část III-15 |
| Dílna | `machine.ts` | `machineGame.svelte.ts` | `machine/Workshop.svelte` | `machineEvents.ts` | všechny komnaty patra IV (IV-0 až IV-15) |
| Mozaika | `mosaic.ts` | `mosaicGame.svelte.ts` | `mosaic/Mosaic.svelte` | `mosaicEvents.ts` | V-3 až V-6, V-12 až V-14, části V-7, V-11, V-15 |
| Léčitel | `healer.ts` | `healerGame.svelte.ts` | `healer/Healer.svelte` | `healerEvents.ts` | V-8 až V-10, část V-15 |
| Zpěv | `song.ts` | `songGame.svelte.ts` | `song/Song.svelte` | `songEvents.ts` | F-0 až F-3 |

Počítadlo není samostatný archetyp: je to Oltář s `presentation.counter`. Oltář s glyfem (V-0) je Oltář s `presentation.glyphDoor`: cíl je glyf na dveřích a vedle něj svítí glyf z krystalů. Kniha znaků (V-2) je Nápis s `config.book`:
vedle kotoučů leží tabulka ASCII (`src/core/ascii.ts`), s `book.utf8` (V-11) i další knihy podle UTF-8
(`src/core/utf8.ts`). Mozaika má deset druhů úloh: kreslení, výšky měření, police, krátký zápis, mísič
barev, volba, cesta po adresách, čtení stromu kódů, osazení stromu a odhad. Předlohy obrazu, zvuku
a barev bere z `src/core/media.ts`. Léčitel má tři rozložení desky (oktáva, kříž, tři kruhy).
Zpěv je malý počítač: řádek písně je rozkaz o jedné oktávě a `run()` píseň odehraje celou. Srdce má jen
šestnáct hodnot, takže se smyčka pozná podle opakovaného stavu a hra se nemůže zaseknout. Píseň zní v čase
(`SongGame.sing`, `playback`) a vyhodnotí se, teprve když dozní. Režimy uvnitř archetypu
(Tichý krok, plynoucí nápis, Váhy Osudu, tip na kotouči, točité kameny…) popisuje hlavička
modulu jádra.

**Smíšená komnata** (`MixedLevel` v `src/content/types.ts`) je řada hádanek různých archetypů.
Používají ji brány pater a komnaty, které střídají zkoumání a stavbu. `Level.svelte` hraje části
po sobě, každá má vlastní zadání, nápovědy a repliky a pečetě se počítají za celou komnatu.

**Společný základ:** `BaseGame` v `src/game/archetypes/baseGame.svelte.ts` řeší, co mají všechny
komnaty stejné: fáze hra → kvíz → vyřešeno, stupně nápovědy a ukázku kroku, tahy proti ideálu,
pečetě, zkoušku navíc v bráně a volnou hru po vyřešení (prvky se dají dál přepínat a nic se
nepočítá, úlohy jdou prolistovat).

**Texty archetypů** skládají čisté funkce v `src/game/words/`: `altarWords.ts`,
`inscriptionWords.ts`, `cascadeWords.ts`, `machineWords.ts`, společné ukázky kroku v
`stepWords.ts`, hláška pro hotovou desku v `settledHint.ts` a jazykoví pomocníci v `text.ts`.

## 4. Nápovědy a ukázka kroku

Každá komnata má v datech `hints`: první stupeň je náznak, druhý strategie. Třetí stisk je
**ukázka kroku**: deska zvýrazní jeden prvek (krystal, páku, řádek, kámen) a Echo k tomu řekne větu,
proč právě ten (vlastnost `stepHint` herní třídy, věty ze `src/game/words/`). Třetí text v `hints`
mají jen komnaty, kde ukázka kroku vlastní větu nemá (váhy, které hráč teprve objevuje, zkoumání,
cíle v Dílně). Že třetí text je tam a jen tam, hlídá `src/content/levels.test.ts`
a `src/tests/stepHintPlaythrough.test.ts`. Kde část skládá různé druhy úloh, má úloha vlastní nápovědy
(`taskHints` herní třídy): Brána, Dílna, Mozaika, Léčitel a Zpěv v poli `hints` úlohy, Nápis v `presentation`
(`streamHints`, `writeHints`, `bookHints`).

Jak to běží (`BaseGame.useHint()`):

- Stisk Nápovědy zvýší stupeň o jedna a připočte nápovědu. Třetí stupeň se počítá i jako ukázka
  kroku (`stepHints`). Jen ukázky kroku berou pečeť odvahy, náznaky ne.
- **R2, jeden krok na stisk:** když hráč udělá ukázaný krok, herní třída vrátí stupeň na 2.
  Další krok ukáže až další stisk a započítá se znovu (třeba `TideGame.pull()`:
  `if (shown === op) this.hintLevel = 2`). Splněná úloha vrací stupeň na 0. Rozhodnutí R2 je
  v [PLAN-OPRAV.md](PLAN-OPRAV.md), kap. 3.1.
- **Během pauzy** (splněný krok, znějící píseň, přitékání; `holding`) nápověda nic neukáže ani nezapočítá
  a tlačítko je `aria-disabled`.
- **Hotová deska (`settledHint`):** když deska sedí a chybí jen potvrzení nebo Zkouška, třetí stisk
  nic neukáže ani nezapočítá. Hra jen řekne, co zbývá („Všechno sedí. Stačí potvrdit.“), a stupeň
  zůstane na 2. Texty jsou v `src/game/words/settledHint.ts`.
- **Zkouška navíc v bráně:** po ukázce kroku v bráně patra (7) nebo velké bráně (15) přidá hra na
  konec části jednu podobnou losovanou úlohu, nejvýš jednu za část (`src/game/extraTask.ts`). Totéž
  udělá po chybné volbě v rozhodnutí, které by šlo proklikat (`retry` u úloh Mozaiky a Léčitele).
- **Pomoc při uvíznutí** (`Level.svelte`): po dvou chybách v úloze se tlačítko Nápovědy rozzáří,
  po 45 s bez akce hra sama vezme první stupeň a Echo řekne náznak.

**Pravidlo pro obsah:** každá komnata musí jít dohrát jen podle ukázek kroku, jeden krok na stisk,
od startu i z typické chyby. Hlídá to `src/tests/stepHintPlaythrough.test.ts`: každou komnatu
a každou část odehraje skutečnou herní třídou a dotýká se jen zvýrazněného prvku.

## 5. Pečetě a statistiky komnat

Výsledek komnaty je `LevelResult` (`baseGame.svelte.ts`): tahy, ideál (`par`), všechny nápovědy,
ukázky kroku a chyby v kvízu. Z nich `sealsOf()` určí tři pečetě:

| Pečeť | Pole | Kdy |
|---|---|---|
| Pečeť brány | `solved` | komnata je otevřená |
| Pečeť přesnosti | `skill` | tahy nejvýš v ideálním počtu a kvíz napoprvé |
| Pečeť odvahy | `pure` | žádná ukázka kroku |

Ideál počítá jádro archetypu (`par` v `core/puzzles/*.ts`). U smíšené komnaty se tahy i ideály
částí sčítají (`combineResults`). Postup si pamatuje nejlepší pečetě ze všech pokusů.

**Statistiky komnat** (`RoomStats` v `src/game/progress/roomStats.ts`) sbírají podklady pro přehled
třídy: kolikrát hráč komnatu otevřel (`recordEntry` při vstupu), kolik vzal nápověd a ukázek kroku
(`recordHint` hned při stisku, ať je vidět i u nedokončených komnat), kolikrát ji dokončil, kolik
kroků udělal nad ideál a kolik chyb měl v kvízu (`recordResult`).

## 6. Postup

- **Kde:** `src/game/progress/progress.svelte.ts`. Postup je `$state` uložený v `localStorage`
  prohlížeče (klíč `svetlo-stin.progress.v1`). Obsahuje pečetě komnat, statistiky, výsledky Strážce
  schodů (`stairs`), jméno pro učitele, přeložené a viděné záznamy Kodexu, píseň z poslední komnaty
  (`song`) a číslo rozvržení komnat. Nastavení je zvlášť v `src/game/settings.svelte.ts`.
- **Více karet:** hra otevřená dvakrát (dvě karty, nebo karta a nainstalovaná hra) má jedno úložiště.
  Karta si proto pamatuje poslední společný stav (`base`), před každou změnou převezme, co zapsaly
  ostatní (`sync()`), a cizí zápis převezme i na událost `storage`. Slučuje `src/game/progress/merge.ts`:
  komnaty, pečetě a Kodex se sjednotí, k počtům se přičte jen vlastní přírůstek, u jména a písně platí
  novější změna. Smazání postupu a načtení souboru se neslučují: změní značku období (klíč
  `svetlo-stin.progress.epoch`, zapisuje se před postupem) a ostatní karty podle ní svůj starý postup
  zahodí a odpojí soubor předchozího hráče. Postup měňte jen funkcemi z `progress.svelte.ts` (uvnitř
  `change()` nebo `replace()`), přímý zápis do `progress` by sloučení obešel.
- **Odemykání:** `src/game/progress/unlock.ts`. Základní cesta se otevírá po jedné komnatě napříč
  patry, Hlubší síně patra po jeho bráně a pak zase po jedné. Hotová komnata je vždy otevřená.
  Učitelský režim otevře všechno.
- **Převod rozvržení:** `src/game/progress/migrate.ts`. `LAYOUT` říká, jak jsou komnaty očíslované.
  Současné číslo i co které znamenalo je v komentáři u `LAYOUT`, tady se nepíše, aby nezastaralo. Když
  se komnaty přečíslují, přibude krok převodu a postup v prohlížeči i v souboru se převede sám. S novým
  patrem se `LAYOUT` zvyšuje i bez přečíslování (patro V, Finále): starší verze soubor odmítne, místo
  aby komnaty, které nezná, zahodila (PLAN.md, kap. 11.6). Postup z novějšího rozvržení se v prohlížeči
  nepřevádí ani neslučuje, jen převezme.
- **Soubor s postupem:** `src/game/progress/progressFile.ts` zapisuje a kontroluje soubor JSON
  (značka formátu `svetlo-a-stin-postup-2`), ponechá jen známé komnaty a záznamy a soubor z novější
  verze odmítne. `src/game/progress/progressLink.svelte.ts` v Edge a Chrome drží spojení se
  souborem, který si hráč vybral, a po každém uložení ho doplní, i když komnatu dohrála jiná karta.
  Jinde se soubor stáhne. Spojení platí do zavření stránky a skončí i tehdy, když postup v jiné kartě
  někdo smaže nebo nahradí, a to i uprostřed ukládání.
- **Nová pole** v postupu jsou vždy volitelná: starší soubor se načte a starší verze hry pole
  přeskočí.

## 7. Losování úloh

- **Zdroj náhody:** `src/core/random.ts`. Typ `Rng` je funkce jako `Math.random`. Hra používá
  `Math.random`, testy `seeded(semínko)`, takže každý los jde zopakovat. Pomocníci: `int`, `pick`,
  `shuffled`, `until` (losuje, dokud výsledek nesplní podmínku), `sequence` a `shuffleOptions`
  (zamíchá možnosti kvízu).
- **Komnaty na procvičování a zkoušky** mají v datech `generate: (rng) => config`. Při každém vstupu
  i po Začít znovu je `instantiate()` v `src/content/levels.ts` zavolá a komnata dostane nové úlohy.
  Generátory jsou v `src/content/generatorsN.ts`, jeden soubor na patro (Finále má `generators6.ts`).
- **Kvízy** mohou mít místo pevné otázky generátor `(rng) => QuizQuestion` (`src/content/quizzes.ts`).
  Herní třída ho zavolá při vstupu a možnosti zamíchá.
- **Proč některé úlohy zůstávají pevné:** generátor musí držet stejné podmínky jako ručně vybraná
  úloha, ať repliky Echa a nápovědy sedí na každý los. Kde Echo nebo nápověda mluví o konkrétní
  úloze (ukázková úloha na začátku, závěrečná zkouška, komnata, která pojem teprve zavádí), zůstává
  úloha pevná a repliky s konkrétními čísly se losují jen tam, kde jsou obecné.
- **Testy losování** projdou každý generátor přes mnoho semínek (`src/content/levels.test.ts`
  150 variant na komnatu, testy pater 200 až 300) a ověří, že každý los jde vyřešit a sedí na texty.

## 8. Kodex, kvízy a podklady pro učitele

- **Kodex:** záznamy jsou v `src/content/kodex.ts` (lumenitské a moderní jméno, výklad, moderní
  zápis `modern`, vzorec `formula`, použití dnes `today`). Komnata s `kodex: 'id'` záznam po vyřešení
  „přeloží“. Glyf záznamu je glyf komnaty, která ho přeloží (číslo komnaty a znak patra). Panel je
  `src/ui/KodexPanel.svelte`. Nečitelná slova v řeči Echa (`{{slovo|záznam}}`) se dají přečíst,
  až Kodex záznam přeloží (`src/game/words/text.ts`).
- **Kvízy:** `quiz` v datech komnaty, hraje se po hádance (fáze `quiz`, `src/ui/altar/Quiz.svelte`).
  Každá špatná možnost má vlastní vysvětlení `why`. Chyba v kvízu bere pečeť přesnosti.
- **Strážce schodů:** tři rychlé otázky na schodech do dalšího patra (`review` v datech patra,
  `src/ui/screens/StairsScreen.svelte`). Výsledek prvního průchodu se ukládá do postupu.
- **Shrnutí patra** (`src/ui/screens/SummaryScreen.svelte`) tiskne zákony patra. V učitelském režimu
  přidá kartu patra pro učitele z `src/content/teacher.ts` (`TEACHER_ROOMS`, `TEACHER_FLOORS`):
  nový pojem, formální zápis a co ověřuje kvíz u každé komnaty, odhad času a cíle patra. Tabulka
  „Patra pro učitele“ v README říká totéž. Čas se píše všude stejně: minuty a zvlášť počet
  vyučovacích hodin (`src/tests/playtestUi.test.ts`).
- **Pracovní list** (`src/ui/screens/WorksheetScreen.svelte`) losuje otázky z kvízů zvolené části
  patra (`drawWorksheet` v `teacher.ts`). U losovaných otázek s číselnou odpovědí student píše výpočet
  a výsledek sám, možnosti mají jen ostatní. Která otázka to je, se pozná z tvaru správné odpovědi;
  losovaná otázka, která se ptá na jednu z možností („Které z těchto čísel…“), patří do `NEEDS_OPTIONS`.
  Co komnata učí úlohami a v kvízu se na to neptá, ale na papír to patří, je v `PAPER`. V záhlaví je
  slovníček patra (`WORDS`), který neprozradí odpověď ani vylučováním, a u Finále Kniha rozkazů. Nové
  patro potřebuje vlastní slovníček.
- **Přehled třídy** (`src/ui/screens/TeacherScreen.svelte`) čte soubory s postupem, které učitel
  přetáhne nebo vybere, i celou složku. Čtení a zařazení do přehledu je v
  `src/game/teacher/classFiles.ts`: každý soubor se čte zvlášť, znovu nahraný soubor nahradí svou starší
  podobu a cizí postup pod stejným názvem zůstane vedle. Výpočty jsou v
  `src/game/teacher/classOverview.ts`. Všechno se počítá v paměti stránky a nic se neodesílá.
- **Učitelský režim** se zapíná PINem v Nastavení. V kódu je jen otisk PINu
  (`src/game/teacher/pin.ts`), PIN posílá učitelům autor. Nejde o zabezpečení, jen o pojistku,
  aby si žáci režim nezapnuli sami.

## 9. Build a nasazení

- **Vývoj:** `npm run dev` spustí Vite na portu 5173 (`vite.config.ts`). Sledování souborů běží
  pollingem, protože autor vyvíjí na síťovém disku.
- **Webová aplikace:** `npm run build` sestaví `dist/` s relativními cestami (`base: './'`), takže
  hra běží v kořeni domény i v podsložce. `vite-plugin-pwa` přidá manifest a service worker, který
  uloží celou hru (skripty, styly a latinková písma) do zařízení. Nová verze se nenačte sama:
  `src/game/pwa.svelte.ts` a `src/ui/UpdateToast.svelte` ji nabídnou mimo komnatu. Service worker se
  přepne ve všech kartách naráz. Karta, ve které hráč novou verzi potvrdil, se načte hned, ostatní až
  na mapě nebo na úvodní obrazovce (karta se spojeným souborem jen nabídne načtení). Licence
  přibalených knihoven a písem jdou do `licence-knihoven.md`.
- **Verze hry** je v `package.json`. Vite ji předá jako `__APP_VERSION__` a `versionLabel()`
  v `src/content/about.ts` ji ukáže bez pomlčky a bez nulové opravy (`0.5.0-beta` jako „0.5 beta“, `0.4.9-alpha` jako „0.4.9 alpha“).
- **Samostatný soubor:** `npm run build:single` sestaví build v režimu `single` (bez service workeru)
  a `scripts/build-single.mjs` do jediné stránky vloží skript, styly, písma (jen woff2 a latinku)
  i ikonu. Výsledek je `release/Svetlo-a-Stin.html`. Skript skončí chybou, když stránka odkazuje na
  další soubor.
- **Písmo pro logické znaky:** `scripts/subset-logika.py` vyřízne z Noto Sans Math znaky ∧ ∨ ⊻ ⇔ ⇒
  a další do `src/assets/fonts/svetlo-logika.woff2` (potřebuje Python s fontTools a brotli).
- **CI:** `.github/workflows/deploy.yml` po každém pushi do `main` spustí `npm run check`,
  `npm test` a `npm run build` a nasadí `dist/` na GitHub Pages
  (<https://kronosderet.github.io/svetlo-a-stin/>). Na pull requestech spustí stejné tři kroky
  `.github/workflows/ci.yml`, bez nasazení. Průchod v prohlížeči (`npm run pruchod`) se pouští ručně před vydáním
  ([TESTY.md](TESTY.md)).

## 10. Jak přidat komnatu

1. **Číslo:** 0 až 7 je základní cesta (0 nultá komnata, 7 brána patra), 8 až 15 Hlubší síně
   (15 velká brána). Volné číslo je na mapě zapečetěné. Číslo je zároveň glyf komnaty. Krátké patro
   má v `ActDef` vlastní `gate` (Finále 3) a Hlubší síně mít nemusí.
2. **Data:** komnatu zapište do `src/content/actN.ts` na místo podle čísla: `id`, `title`, `kind`,
   `config` (zadání archetypu, typy v `src/core/puzzles/*.ts`), `presentation` (zadání a opory),
   `hints` (náznak a strategie), `echo` (úvod, repliky, závěr), případně `quiz` a `kodex`.
   Komnata z víc hádanek je `kind: 'mixed'` s `parts`.
3. **Losování:** komnata na procvičování dostane `generate` z `src/content/generatorsN.ts`.
   Generátor musí držet podmínky, o kterých mluví texty.
4. **Kvíz:** pevné otázky s `why` u každé špatné možnosti, nebo generátor v `src/content/quizzes.ts`.
5. **Kodex:** nový záznam v `src/content/kodex.ts`. Komnata překládá nejvýš jeden záznam a glyf
   záznamu je glyf komnaty, kde je záznam doma. Pojem, který učí dvě komnaty, má jeden společný
   záznam (`glyf` překládá I-13 i V-1). Nečitelné slovo může mít víc záznamů: `{{Echo|sifra,kniha}}`.
6. **Učitel:** záznam v `TEACHER_ROOMS` v `src/content/teacher.ts`. Chybějící záznam najde
   `src/tests/teacher.test.ts`.
7. **Přečíslování:** když se mění čísla existujících komnat, zvyšte `LAYOUT` a přidejte krok převodu
   v `src/game/progress/migrate.ts` s testem v `migrate.test.ts`. Co číslo znamená, dopište do
   komentáře u `LAYOUT`.
8. **Texty:** podle slovníčku v PLAN.md, kap. 2.3 a pravidel v [CONTRIBUTING.md](../CONTRIBUTING.md).
   Text smí jmenovat jen komnaty a záznamy, které hráč na cestě už potkal.
9. **Testy:** `npm test`. Komnatu samy projdou `src/content/levels.test.ts` (platná data, řešení
   v ideálním počtu), `src/tests/stepHintPlaythrough.test.ts` (hra jen podle ukázky) a
   `src/tests/texts.test.ts` (texty). Nová mechanika dostane vlastní test.
10. **Angličtina:** překlad všech nových textů do `src/i18n/en/` podle [PREKLAD.md](PREKLAD.md). Chybějící najde
    `src/i18n/dictionary.test.ts` a vypíše `npm run i18n`.
11. **Dokumentace:** odstavec Stav a tabulka pater v README, kartu pro učitele a záznam v CHANGELOG
    pod Nevydáno.

## 11. Jak přidat archetyp

Archetyp prochází celou hrou, proto se přidává na víc místech. Hledejte `case 'machine'`, ukáže
většinu z nich.

1. **Jádro:** `src/core/puzzles/novy.ts` se zadáním (`NovyConfig`), stavem, událostmi, operacemi
   `{ state, events }`, ideálem `par` a krokem pro ukázku. Test vedle něj (`novy.test.ts`).
2. **Typy a data:** `NovyLevel` a rozšíření `PuzzleLevel` v `src/content/types.ts`, větev
   v `instantiatePuzzle()` v `src/content/levels.ts`.
3. **Herní třída:** `src/game/archetypes/novyGame.svelte.ts` jako potomek `BaseGame` (stav, `moves`,
   `step`, `canUndo`, `undo`, `taskCount`, `sliceTasks`, `showSolved`, `stepHint`). Událost do
   `GameEvent` v `baseGame.svelte.ts`. Při ukázaném kroku vrátit `hintLevel` na 2 (R2).
4. **Texty:** ukázky kroku a hlášky v `src/game/words/`, hotová deska v `settledHint.ts`, druh úlohy
   pro zkoušku navíc v `src/game/extraTask.ts`, když se druh nepozná.
5. **UI:** deska v `src/ui/novy/Novy.svelte`, obsluha událostí `src/ui/screens/level/novyEvents.ts`,
   klávesy v `src/ui/screens/level/keys.ts`, v `Level.svelte` větve v `createGame()`, `handle()`,
   `bitsOf()` a ve vykreslení desky.
6. **Testy celé hry:** `createGame`, `look`, `act`, `spoil` a `finish` v
   `src/tests/stepHintPlaythrough.test.ts`, stejné větve v `src/tests/playRoom.ts` (společný hráč
   testů texts, english a randomPlay), vykreslení desky v `board()` v `src/tests/english.test.ts` a kontroly
   archetypu v `puzzleChecks()` v `src/content/levels.test.ts`.
   Krátkou komnatu nového archetypu přidejte do `ARCHETYPES` v `scripts/pruchod.mjs`.
7. **Přístupnost:** popisky pro čtečku (`aria-label`), hlášení po tahu, ovládání klávesnicí, dotykové
   cíle aspoň 44 px. Komponenty jdou vykreslit v testu přes `svelte/server`
   (vzor v `src/tests/screenReaderFloors34.test.ts`).
8. **Dokumentace:** řádek v tabulce archetypů výš a v docs/TESTY.md.
