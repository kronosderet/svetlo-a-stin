# Recenze celé hry: kodérský specialista

Větev `finale`, commit 3b48ca7, 84 komnat, česky i anglicky, 29. 12. 2026. Recenze nic neopravovala, dočasné
testy jsou smazané. Čísla řádků platí pro tento commit.

## 1. Stav kódu

Kód je v dobrém stavu a jde dál udržovat. Jádra archetypů jsou čisté funkce, herní třídy mají jeden společný
základ a obsluha událostí je oddělená od Svelte, takže šla celá hra prohnat náhodnými tahy bez prohlížeče.
Generátory drží podmínky, odchod uprostřed znějící písně je ošetřený správně, slovník je úplný a build,
offline režim i samostatný soubor fungují. Chyby leží na okrajích, které testy v Node nevidí: souběh dvou
karet, práce se soubory v přehledu třídy, fokus v dialozích a nápověda ve chvíli, kdy deska něco přehrává.
Před vydáním je potřeba opravit tři vysoké nálezy. Dva z nich (KS-01, KS-03) nesouvisí s Finále a jsou i ve
vydané verzi 0.5 beta (soudě podle toho, že je commit Finále nemění), IV-5 (KS-02) také.

### Kontroly

| Kontrola | Výsledek |
|---|---|
| `npm run check` | 498 souborů, 0 chyb, 0 varování |
| `npm run i18n` | 4 718 textů, 4 718 překladů |
| `npm run build` | v pořádku; JS 1 488,6 kB (gzip 488,4 kB), CSS 181,9 kB (gzip 32,9 kB), mezipaměť PWA 25 souborů, 1 800,8 KiB |
| testy (tři díly) | 57 souborů, 471 + 322 + 1 456 = 2 249 testů, všechny prošly |
| `npm audit --omit=dev` | 0 zranitelností |

### Vlastní zkoušky

| Zkouška | Výsledek |
|---|---|
| Náhodné tahy, nápovědy, Zpět a pauzy, pak dohrání podle ukázky kroku a volná hra s listováním: všechny komnaty × 1 000 semínek česky, × 120 anglicky, patro V a Finále × 1 500 | žádný pád, tahy neklesají, výsledek přijde právě jednou, volná hra ho nezmění. Jediná výjimka: IV-5 (KS-02) |
| Všechny dosažitelné stavy úloh s cíli v Dílně | jediný cíl splněný předem: IV-5 (KS-02) |
| Losování 84 komnat × 1 500 semínek, kvízy × 400 | nejpomalejší los 2,8 ms, žádná dvojí možnost ani chybějící vysvětlení |
| Průchod 84 komnat v bezhlavém Chromu, obě řeči, 1366×650, 640×360 a 360×740 (jen úvodní stav komnaty) | žádná chyba v konzoli, žádné české písmeno v angličtině, stránka nepřetéká do strany |
| F-3 až po epilog v prohlížeči, obě řeči | v pořádku, Srdce zpívá hráčovu píseň |
| Offline po vypnutí serveru, nabídka nové verze | v pořádku, postup zůstal (viz ale KS-15) |
| Samostatný soubor (postavený mimo repozitář, 1 845 kB) z `file://` | běží, jazyk se přepne |
| 40 vstupů do IV-14 a odchodů | počet uzlů a posluchačů beze změny, halda +0,5 MB |

## 2. Nálezy

Závažnost: vysoká = ztráta postupu, pád, uvíznutí nebo špatný výsledek. Práce: malá = do hodiny,
střední = do půl dne, velká = víc.

### KS-01 Dvě otevřené karty si přepisují postup
- **Místo:** `src/game/progress/progress.svelte.ts:86` (postup se načte jednou), `:98-105` (`save()` zapíše celý objekt)
- **Koho:** hráč, obojí · **Kategorie:** data · **Závažnost:** vysoká · **Jistota:** reprodukováno v prohlížeči
- **Kroky:** otevřít hru ve dvou kartách. V kartě A dohrát I-0. V kartě B vstoupit do kterékoli komnaty.
- **Co se stane:** karta B uloží svůj starý stav a I-0 z `localStorage` zmizí. Stačí jakékoli uložení, i otevření
  Kodexu s novým záznamem. Totéž hrozí u nainstalované hry a karty prohlížeče, protože úložiště sdílejí.
- **Oprava:** před uložením přečíst uložený stav a sloučit ho (sjednotit komnaty, pečetě a Kodex, u statistik
  přičítat jen vlastní přírůstek) a poslouchat událost `storage`. Smazání postupu a načtení souboru musí sloučení
  obejít. Práce: střední.

### KS-02 IV-5 Volič: cíl „Zhasni A“ je splněný předem a ukázka kroku mlčí
- **Místo:** `src/content/act4.ts:409-417`, `src/core/puzzles/machine.ts` `checkGoal()` a `hint()` (větev goals)
- **Koho:** hráč na základní cestě, obojí · **Kategorie:** chyba · **Závažnost:** vysoká · **Jistota:** reprodukováno (test i prohlížeč)
- **Kroky:** v části Volič dotyky A, V, A, B. Je to přirozený pokus: na „Rozsviť lampu znovu“ hráč zkusí nejdřív A.
- **Co se stane:** B splní třetí cíl s A ve tmě. Čtvrtý cíl „Zhasni A“ v tu chvíli platí, hra ho ale vyhodnotí až
  po dalším tahu. Ukázka kroku nic nezvýrazní ani neřekne, přesto se započítá a vezme pečeť odvahy. Dál vede jen
  A rozsvítit a zase zhasnout, tedy 6 tahů proti ideálu 4 bez pečeti přesnosti.
- **Oprava:** třetímu cíli přidat `A: 1`. Pojistka v `checkGoal()`: cíl, který po splnění předchozího už platí,
  splnit hned. Test: projít všechny dosažitelné stavy cílů. Práce: malá.

### KS-03 Přehled třídy spadne na dvou souborech stejného jména
- **Místo:** `src/ui/screens/TeacherScreen.svelte:162` (`{#each students as s (s.file)}`), `:82-83`; stejná vada u hlášení `:141`
- **Koho:** učitel, obojí · **Kategorie:** chyba · **Závažnost:** vysoká · **Jistota:** reprodukováno v prohlížeči
- **Kroky:** vybrat naráz dva soubory `Svetlo-a-Stin-postup.json` od dvou žáků (každý z jiné složky).
- **Co se stane:** chyba `each_key_duplicate`, tabulka se nevykreslí a neobjeví se ani po přidání dalších souborů.
  Jméno souboru je stejné u všech, kdo si nevyplnili jméno.
- **Oprava:** klíčem ať je vlastní pořadové číslo, u hlášení index. Práce: malá (společně s KS-04).

### KS-04 Soubor se stejným jménem tiše nahradí jiného žáka
- **Místo:** `src/ui/screens/TeacherScreen.svelte:81-83`
- **Koho:** učitel, obojí · **Kategorie:** data · **Závažnost:** střední · **Jistota:** reprodukováno v prohlížeči
- **Kroky:** načíst soubor žáka Alfa, potom stejně pojmenovaný soubor žáka Beta.
- **Co se stane:** Alfa z přehledu zmizí bez upozornění a počty za třídu nesedí.
- **Oprava:** nahrazovat jen při shodě jména souboru i jména žáka, jinak ponechat oba a rozlišit je. Práce: malá.

### KS-05 Přetažení složky, které text sám nabízí, nefunguje
- **Místo:** `src/ui/screens/TeacherScreen.svelte:66-80`, text `:111`
- **Koho:** učitel, obojí · **Kategorie:** chyba · **Závažnost:** střední · **Jistota:** reprodukováno v prohlížeči
- **Kroky:** podle návodu „třeba celou složku ze sdíleného OneDrive“ přetáhnout složku.
- **Co se stane:** `file.text()` skončí `NotFoundError`, nic se neukáže a zahodí se i ostatní soubory z téhož
  přetažení. Stejně dopadne každý soubor, který nejde přečíst.
- **Oprava:** čtení každého souboru obalit do `try` s hlášením a složky projít přes `webkitGetAsEntry()`, nebo
  slib z textu vypustit. Práce: malá až střední.

### KS-06 Nápověda během znějící písně vezme pečeť odvahy a nic neřekne
- **Místo:** `src/game/archetypes/baseGame.svelte.ts:193-213` (`settledHint` je při `holding` null), `songGame.svelte.ts:193-202`
- **Koho:** hráč, obojí · **Kategorie:** časování · **Závažnost:** střední · **Jistota:** reprodukováno (test i prohlížeč)
- **Kroky:** F-3, druhá úloha: vzít dvě nápovědy, napsat správně 61, dát Zpívej a během písně stisknout H.
- **Co se stane:** počítadlo skočí na 3/3 a ukázka se započítá, i když píseň sedí a hra nemá co ukázat.
  Stejnou cestu má podle kódu přitékání v II-13 (`tideGame`, `holding` během `pouring`), to jsem nereprodukoval.
- **Oprava:** v `useHint()` při `holding` nic nedělat a tlačítko mít po tu dobu `aria-disabled`. Práce: malá.

### KS-07 Podržené H projede všechny tři nápovědy
- **Místo:** `src/ui/screens/Level.svelte:700` (opakování se hlídá jen u Enteru), `:716`
- **Koho:** hráč s klávesnicí, obojí · **Kategorie:** chyba · **Závažnost:** střední · **Jistota:** reprodukováno v prohlížeči
- **Kroky:** v III-7 podržet H asi půl vteřiny.
- **Co se stane:** stupeň 3/3, pečeť odvahy je pryč a brána přidá zkoušku navíc.
- **Oprava:** u H ignorovat `ev.repeat`; zvážit totéž u T (tep) a šipek na pákách. Práce: malá.

### KS-08 Jméno pro učitele se po Escape neuloží
- **Místo:** `src/ui/SettingsPanel.svelte:148` (`onchange`)
- **Koho:** hráč a učitel, obojí · **Kategorie:** data · **Závažnost:** střední · **Jistota:** reprodukováno v prohlížeči
- **Kroky:** Nastavení, napsat jméno, stisknout Escape.
- **Co se stane:** okno se zavře a jméno je prázdné. Soubor pak dostane výchozí název, což vede ke KS-03.
- **Oprava:** ukládat při `oninput`, nebo uložit rozepsanou hodnotu v `close()`. Práce: malá.

### KS-09 Z modálních oken jde Tabem odejít na pozadí a fokus se nevrací
- **Místo:** `src/ui/SettingsPanel.svelte:116`, `KodexPanel.svelte:74`, `altar/LevelComplete.svelte:136`, `song/Epilogue.svelte:93`
- **Koho:** hráč s klávesnicí a čtečkou, obojí · **Kategorie:** přístupnost · **Závažnost:** střední · **Jistota:** reprodukováno u Nastavení, u ostatních z kódu (nikde není `inert` ani past na fokus)
- **Kroky:** otevřít Nastavení v komnatě, Shift+Tab dvakrát; potom Escape.
- **Co se stane:** fokus stojí na Nápovědě a Znovu pod oknem, i když okno hlásí `aria-modal`. Po zavření spadne
  na `body`, ne na tlačítko, které okno otevřelo.
- **Oprava:** společná akce pro dialogy: obsahu pod oknem dát `inert`, zapamatovat a vrátit fokus. Práce: střední.

### KS-10 Točité kameny jsou na telefonu menší než prst
- **Místo:** `src/ui/machine/MachineBoard.svelte:749-782`, `src/ui/gate/Board.svelte:486`
- **Koho:** hráč na telefonu, obojí · **Kategorie:** přístupnost · **Závažnost:** střední · **Jistota:** změřeno v prohlížeči s dotykovou emulací, na skutečném telefonu ne
- **Co se stane:** na 640×360, tedy na velikosti z rozhodnutí R5, reaguje v IV-14 a IV-15 plocha asi 20×15 až
  23×20 px, v III-11 32×29 px. Zvětšení `inset: -7px` se zmenší spolu s deskou. Myší na 1366×768 má kámen
  v IV-7 23×23 px. CONTRIBUTING chce 44 px, WCAG 2.5.8 aspoň 24 px.
- **Oprava:** neviditelnou plochu počítat v pixelech obrazovky (vydělit měřítkem desky), nebo po dotyku nabídnout
  zdroje pod deskou jako u kamene s mnoha runami. Práce: střední.

### KS-11 Data žáků chrání před commitem jen nastavení tohoto počítače
- **Místo:** `.gitignore` (složka `gameplaytest saves` chybí, je jen v `.git/info/exclude`)
- **Koho:** vývojář, žáci · **Kategorie:** bezpečnost · **Závažnost:** střední · **Jistota:** ověřeno v konfiguraci gitu
- **Co se stane:** v jiném klonu nebo po novém stažení by `git add .` přidal soubory se jmény žáků do veřejného
  repozitáře. V repozitáři teď nejsou.
- **Oprava:** přidat složku do `.gitignore`. Práce: malá.

### KS-12 F-3: hláška po skoku ukáže na špatný řádek
- **Místo:** `src/game/words/songWords.ts:223-226` (`unknownLine` bere řádek za posledním úderem)
- **Koho:** hráč, obojí · **Kategorie:** chyba · **Závažnost:** nízká · **Jistota:** reprodukováno testem
- **Kroky:** vlastní píseň `63 5F 70`, Zpívej.
- **Co se stane:** „Na řádku 2 je 5F a levý glyf 5 v knize nestojí.“ Pětka je Výluka a v knize je, chyba leží na
  řádku 3. Podobně u `03` hra tvrdí, že glyf 0 v knize není, a kniha přitom ukazuje „00 Ticho“.
- **Oprava:** `run()` ať vrátí i řádek, na kterém píseň skončila; pro levý glyf 0 vlastní věta. Práce: malá.

### KS-13 Po odchodu z Tajné řeči hrají její tóny dál na mapě
- **Místo:** `src/game/archetypes/maskGame.svelte.ts:123`, `baseGame.svelte.ts:277-287` (časovač se při odchodu neruší), `inscriptionGame.svelte.ts:275`
- **Koho:** hráč, obojí · **Kategorie:** časování · **Závažnost:** nízká · **Jistota:** reprodukováno (test i prohlížeč)
- **Kroky:** III-13, najít klíč a hned odejít na mapu.
- **Co se stane:** další tři písmena se vyřeší sama a tóny zní na mapě asi tři vteřiny. Do postupu se nic
  nezapíše. Nápis podobně pošle hlášku o chybě 2,5 s po posledním dotyku, i když už je hráč jinde (z kódu).
- **Oprava:** společná metoda `dispose()` v `BaseGame`, kterou `Level.svelte` zavolá při odchodu. Práce: malá.

### KS-14 Čtečka u posledního dotyku Mozaiky mluví o další úloze
- **Místo:** `src/ui/screens/level/mosaicEvents.ts:19` (úloha se bere ze stavu po tahu)
- **Koho:** hráč se čtečkou, obojí · **Kategorie:** přístupnost · **Závažnost:** nízká · **Jistota:** reprodukováno testem
- **Co se stane:** V-14 po poslední polici řekne „Police D9: písmeno E, dál BA“ místo „písmeno N, konec“.
  V-12 řekne místo posledního písmene O „Písmeno A. Zatím .“. Poslední bod kresby v V-4 a V-7 se neohlásí.
  Závěrečné „Správně.“ s výsledkem zazní správně.
- **Oprava:** u těchto událostí brát úlohu před tahem (přidat ji do události). Práce: malá.

### KS-15 Načtení nové verze přeruší komnatu v druhé kartě
- **Místo:** `src/game/pwa.svelte.ts` (`registerSW`, `applyUpdate`), slib v README, oddíl Webová aplikace
- **Koho:** hráč, obojí · **Kategorie:** vydání · **Závažnost:** nízká · **Jistota:** reprodukováno v prohlížeči
- **Kroky:** karta A na titulu, karta B v I-7, v A dát Načíst.
- **Co se stane:** obnoví se i karta B a rozehraná komnata zmizí. README slibuje „nikdy ne uprostřed komnaty“.
- **Oprava:** v komnatě obnovení odložit až na odchod, nebo upravit README. Práce: střední.

### KS-16 Po chybné odpovědi v kvízu zmizí fokus
- **Místo:** `src/ui/altar/Quiz.svelte:41`, `src/ui/screens/StairsScreen.svelte:132`
- **Koho:** hráč s klávesnicí a čtečkou, obojí · **Kategorie:** přístupnost · **Závažnost:** nízká · **Jistota:** reprodukováno v kvízu, u Strážce z kódu
- **Co se stane:** zvolená možnost se vypne a fokus spadne na `body`.
- **Oprava:** místo `disabled` použít `aria-disabled`, jako to dělá tlačítko Nápovědy. Práce: malá.

### KS-17 Se zklidněným pohybem píseň proletí
- **Místo:** `src/game/archetypes/songGame.svelte.ts:200` (90 ms na úder)
- **Koho:** hráč, obojí · **Kategorie:** přístupnost · **Závažnost:** nízká · **Jistota:** změřeno v prohlížeči
- **Co se stane:** píseň 1, 2, 4, 8 v F-3 zazní za necelé 0,3 s, i když ji má hráč poslouchat až do konce. Omezení
  pohybu si hra převezme ze systému, takže se to týká i počítačů s vypnutými animacemi Windows.
- **Oprava:** tempo nechat stejné, vypnout jen animaci stahu. Práce: malá.

### KS-18 Číslice na české klávesnici fungují jen se Shiftem
- **Místo:** `src/ui/screens/level/keys.ts:41, 105, 120` (`ev.key`)
- **Koho:** hráč s klávesnicí bez číselného bloku · **Kategorie:** chyba · **Závažnost:** nízká · **Jistota:** reprodukováno v I-6
- **Co se stane:** horní řada (+ěščřžýáíé) kotouč nenastaví. Číslice se Shiftem fungují.
- **Oprava:** když `ev.key` není číslice, vzít `ev.code` `Digit0` až `Digit9` (v Přílivu nechat + jako páku). Práce: malá.

### KS-19 Kodex: „3 nepřeložených stránek“
- **Místo:** `src/ui/KodexPanel.svelte:94`
- **Koho:** hráč, CS · **Kategorie:** i18n · **Závažnost:** nízká · **Jistota:** reprodukováno v prohlížeči
- **Co se stane:** věta neskloňuje; do Finále to nevadilo, ostatní kapitoly mají 14 a 15 stránek.
- **Oprava:** `plural()`. Práce: malá.

### KS-20 Drobné chyby angličtiny ze skládání
- **Místo:** `src/i18n/en/act5.ts:813, 908, 914`; `src/i18n/en/act1.ts:286` a `src/content/ending.ts:18`
- **Koho:** hráč, EN · **Kategorie:** i18n · **Závažnost:** nízká · **Jistota:** první vypsáno testem, druhé vidět v prohlížeči
- **Co se stane:** V-13 losuje i 8 GB a vznikne „a 8 GB disk“. V epilogu stojí „The Octave → byte“ vedle „Crystal“
  a „Rune“, protože slovník má pro jedno české slovo jediný překlad a tenhle patří názvu komnaty.
- **Oprava:** větu přeformulovat bez členu; v epilogu použít jiný český klíč. Práce: malá.

### KS-21 Drobné popisky mají slabší kontrast
- **Místo:** popisky vstupů a vah v Bráně a Dílně, popisy v Nastavení (`--text-muted`)
- **Koho:** hráč, obojí · **Kategorie:** přístupnost · **Závažnost:** nízká · **Jistota:** změřeno přibližně ze snímku (barva textu proti nejčastější barvě pod ním)
- **Co se stane:** váhy u vstupů v IV-7 (11,5 px) mají asi 3,6 : 1, písmena vstupů 3,8 : 1 a popisy v Nastavení
  3,8 až 4,3 : 1. WCAG AA chce 4,5 : 1.
- **Oprava:** zesvětlit barvu těchto popisků, předtím ověřit nástrojem na kontrast. Práce: malá.

### KS-22 Žák beze jména má v přehledu divné jméno
- **Místo:** `src/ui/screens/TeacherScreen.svelte:78`
- **Koho:** učitel, hlavně EN · **Kategorie:** i18n · **Závažnost:** nízká · **Jistota:** reprodukováno v prohlížeči
- **Co se stane:** anglický soubor se ukáže jako „Light-and-Shadow-progress“, druhé stažení českého jen jako „(3)“.
- **Oprava:** odstranit obě předpony i číslo v závorce, jinak napsat „beze jména“. Práce: malá.

### KS-23 Dokumentace neodpovídá Finále
- **Místo:** `docs/ARCHITEKTURA.md:208` (`LAYOUT` „dnes 6“, je 7), `:228` (generátory „až generators5.ts“, je i 6)
- **Koho:** vývojář · **Kategorie:** údržba · **Závažnost:** nízká · **Jistota:** ověřeno čtením
- **Oprava:** upravit; číslo rozvržení raději nepsat a odkázat na `migrate.ts`. Práce: malá.

### KS-24 Testy nevidí chyby v prohlížeči ani méně obvyklé stavy
- **Místo:** `src/tests/stepHintPlaythrough.test.ts`, testy komponent přes `svelte/server`
- **Koho:** vývojář · **Kategorie:** údržba · **Závažnost:** nízká · **Jistota:** doloženo (KS-02 a KS-03 prošly 2 249 testy)
- **Co se stane:** ukázka kroku se zkouší jen od startu a z jedné typické chyby. Vykreslení na serveru nespouští
  efekty a nehlásí dvojí klíče.
- **Oprava:** přidat test s náhodnými tahy (84 komnat × 25 semínek trvá asi 5 s) a pár průchodů v prohlížeči
  spouštěných ručně před vydáním. Práce: střední.

## 3. Souhrn

| Závažnost | Počet | Nálezy |
|---|---|---|
| vysoká | 3 | KS-01 až KS-03 |
| střední | 8 | KS-04 až KS-11 |
| nízká | 13 | KS-12 až KS-24 |

### Deset nejdůležitějších oprav

1. KS-01 sloučení postupu ze dvou karet
2. KS-02 třetí cíl IV-5
3. KS-03 klíče v přehledu třídy
4. KS-04 soubory stejného jména
5. KS-05 přetažení složky a nečitelný soubor
6. KS-11 složka s daty žáků do `.gitignore`
7. KS-06 nápověda během písně
8. KS-07 podržené H
9. KS-08 jméno po Escape
10. KS-09 fokus v dialozích

### Před vydáním 0.6 beta

- KS-01 až KS-08 a KS-11. Kromě KS-01 a složek v KS-05 jde o malé úpravy.
- Malé opravy Finále: KS-12, KS-17, KS-19.
- Verze v `package.json` je pořád 0.5.0-beta. Před sloučením do `main` ji zvýšit a upravit README a CHANGELOG,
  protože push do `main` hru hned nasadí.

### Může počkat

KS-09 a KS-10 (větší zásah, ale brzy), KS-13 až KS-16, KS-18 a KS-20 až KS-24.

## 4. Co jsem neprověřil

- Skutečný telefon, tablet, Safari, Firefox a skutečnou čtečku (NVDA, VoiceOver). Zkoušel jsem jen Chrome.
- Slabý školní počítač: zpomalil jsem jen procesor (načtení 0,3 s při šestinásobném zpomalení), grafika běžela
  na zdejší kartě, takže o plynulosti na školním počítači to nic neříká.
- Zvuk poslechem; ověřil jsem jen, kdy se tóny spouštějí.
- Průběžné ukládání do souboru v Edge a Chrome (dialog systému) a chování s OneDrivem jsem jen četl.
- Rozložení desek uprostřed úloh, tisk a pracovní listy na papíře.
- Workflow na GitHubu jsem četl, nespouštěl.
- Patra I až IV jsem četl podle rizika, řádek po řádku jen herní třídy, jádro Mozaiky, Léčitele a Zpěvu a kód Finále.
