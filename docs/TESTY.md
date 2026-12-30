# Testy

Testy běží ve Vitestu (`vitest.config.ts`) v prostředí Node, bez prohlížeče. Co prohlížeč potřebuje, hlídá
[průchod v prohlížeči](#průchod-v-prohlížeči), který se pouští ručně před vydáním. Testy hlídají tři věci:

- **Logiku:** jádro archetypů (`src/core/`) počítá správně, ideální počet tahů sedí a každá komnata
  jde vyřešit.
- **Hru tak, jak ji hráč hraje:** herní třídy (`src/game/archetypes/*.svelte.ts`) se hrají přímo,
  i s runami Svelte. Test „hraj jen podle ukázky kroku“ projde každou komnatu jen podle nápovědy
  a společný test textů pošle události přes obsluhu komnaty (`src/ui/screens/level/*.ts`) a zapíše,
  co řekne Echo a co uslyší čtečka. Náhodný hráč zkouší každou komnatu bez plánu a pak ji podle
  ukázky kroku dohraje, takže najde i stavy, na které nikdo nepomyslel. Komponenty se vykreslují na
  serveru (`svelte/server`), ať jde ověřit popisky pro čtečku, pořadí tabulátoru a velikost
  dotykových ploch.
- **Obsah:** texty podle slovníčku (PLAN.md, kap. 2.3, pravidla v `src/content/textRules.ts`), kvízy
  s vysvětlením u každé špatné možnosti, Kodex k tisku, karta pro učitele a části README, které
  musí říkat totéž co hra.

Losované úlohy a otázky se zkoušejí přes mnoho semínek (`seeded()` ze `src/core/random.ts`), ne na
jednom losu. Ve složce `src/tests/` jsou testy celé hry a obsahu po patrech, testy jednoho modulu
leží vedle něj.

## Spuštění

```bash
npm test                                   # všechny testy (vitest run)
npm run test:watch                         # sleduje změny a spouští dotčené testy
npx vitest run src/tests/texts.test.ts     # jeden soubor
npx vitest run src/core/puzzles            # jedna složka
npx vitest run -t "II-13"                  # jen testy, jejichž jméno obsahuje II-13
npm run check                              # typová kontrola (svelte-check), CI ji spouští také
```

`npm test -- src/tests/texts.test.ts` funguje stejně jako `npx vitest run …`. Nejdéle běží
`src/tests/stepHintPlaythrough.test.ts`, `src/tests/texts.test.ts` a `src/tests/randomPlay.test.ts`:
odehrají každou komnatu, losované i přes víc semínek. Když randomPlay selže, hláška řekne komnatu, část
a semínko; s vyšším `SEEDS` v hlavičce souboru jde pustit důkladnější kontrola (500 semínek trvá asi minutu).

## Průchod v prohlížeči

```bash
npm run pruchod                 # celý průchod, asi minuta
npm run pruchod -- okna mapa    # jen průchody, které mají v názvu okna nebo mapa
```

Testy ve Vitestu vykreslují komponenty na serveru: nespouštějí efekty, neznají rozměry ani fokus a nic
neukážou z konzole. `scripts/pruchod.mjs` proto hru sestaví, podá ji vlastním serverem na volném portu a projde
ji v nainstalovaném Edge nebo Chrome bez okna, skutečnými kliknutími, dotyky a klávesami. Nic se neinstaluje.

**Měření rozložení v pracovní kopii** (`git worktree` uvnitř repozitáře): vývojový server v ní nenačte písma, protože
`node_modules` leží nad ní, a měřilo by se s náhradním písmem. Měřte na sestavené hře (`npm run build` a `npm run preview`).

**Kdy ho pustit:** před každým vydáním a po větší změně rozložení, oken, časovačů nebo obrazovky komnaty. V CI
neběží.

| Průchod | Co hlídá |
|---|---|
| komnaty | česky i anglicky, na počítači 1366 × 650 (displej 1366 × 768 s lištami prohlížeče) i telefonu 360 × 740: titul, mapa všech pater a vstup do každé komnaty; žádná chyba ani varování v konzoli, nic nepřetéká do strany, Echo je vidět |
| mapa | šířky 360, 430, 568, 768, 1024 a 1366 px, nový i dohraný postup: každá záložka patra je na obraze i na pergamenu a dotek v jejím středu patří jí |
| okna | Kodex, Nastavení a epilog (i Kodex nad epilogem): fokus je po otevření uvnitř, Tab ani Shift+Tab neuteče, Escape okno zavře a vrátí fokus na tlačítko, které ho otevřelo |
| odchod uprostřed děje | odchod uprostřed úvodu, který Echo čte, uprostřed písně, přitékání, pauzy v úloze a pauzy mezi dvěma částmi smíšené komnaty (III-2), před hláškou o chybě a před vítěznou deskou; na telefonu na šířku 740 × 360 odchod s výzvou otočit telefon na obraze, po otočení na výšku a zpátky (I-4): na mapě už nic nezazní, nedoběhne žádný časovač a postup se nezmění |
| kvíz po otočení telefonu | kvíz v I-3 otevřený na telefonu na šířku 844 × 390, otočený na výšku a zpátky: otázka i všechny možnosti jsou pokaždé na obraze nad trámem |
| Enter po kliknutí a listování | Enter po kliknutí na vstup spustí Zkoušku (IV-1), po kliknutí na Zvuk patří jemu (II-0); ve volné hře III-2 listuje na šipce až na kraj a neotevře výsledek; deska otevřená znovu, než zmizí, má fokus a po zavření ho vrátí |
| hra | jedna komnata z každého archetypu (`ARCHETYPES`) dohraná podle ukázky kroku až k vítězné desce na počítači, I-7 dotyky na telefonu; v I-1 i cesta z desky zpátky do komnaty a dveřmi do další |
| hra F-3 | na telefonu 375 × 667 začíná každá úloha zadáním na obraze, i po kvízu uprostřed komnaty |

Skript skončí kódem 0, nebo 1 s výpisem, co neprošlo a kde. Losování má pevné semínko (`SEED`), takže úlohy jsou
při každém spuštění stejné. Každá komnata se otevře ve vydaném i ve vývojovém sestavení, protože většinu varování
Svelte píše do konzole jen vývojové. Prohlížeč na neobvyklém místě mu ukáže proměnná `BROWSER_PATH`. Prohlížeč,
server i dočasnou složku po sobě skript uklidí i po chybě a po Ctrl+C.

**Co nehlídá:** vzhled (obrázky neporovnává), Firefox a Safari, čtečku obrazovky, tisk, schody, Shrnutí patra
a obrazovky učitele, hru bez internetu a nabídku nové verze, telefon na šířku uvnitř komnat (kromě kvízu v I-3 a výzvy
otočit telefon v I-4) a plynulost na pomalém počítači. Komnaty mimo `ARCHETYPES` jen otevře, nehraje je: to dělají
testy `stepHintPlaythrough` a `randomPlay`. Píseň a přitékání zastavuje při odchodu deska i `game.dispose()`, takže
odebrání jedné z těch dvou pojistek na nich poznat není. Odebrání `game.dispose()` ohlásí zkoušky v III-13, III-2 a I-7, kde druhá pojistka není.

Nový archetyp potřebuje řádek v `ARCHETYPES`, bez něj průchod skončí chybou. Zvýrazněný prvek ukázky kroku musí
být tlačítko se třídou `highlight` nebo `hl` a potvrzení `.btn-primary`, jinak ho průchod nenajde
(`scripts/pruchod/inPage.mjs`). Proto zatím nedohraje třeba II-3 (krystal přenosu) a F-1 (tip na kotouči).

## Kam patří nový test

- Test jednoho modulu vedle modulu: `src/core/puzzles/tide.ts` → `src/core/puzzles/tide.test.ts`.
- Test celé hry nebo obsahu patra do `src/tests/` s anglickým jménem podle tématu (`floor2TipDial`,
  `screenReaderFloors34`), ne podle verze.
- Hlavička v češtině: verze, položka plánu (třeba F2 z PLAN-OPRAV.md nebo nález recenze H-II-05)
  a co test hlídá.
- Co jde poznat jen v prohlížeči (rozložení, fokus, úklid po odchodu), do `scripts/pruchod.mjs`.
- Kódy jako F2, R2 nebo D-I-07 vysvětluje oddíl Kódy v komentářích v [README.md](README.md).

## Všechny testy

Sloupec Původ uvádí dřívější jméno souboru. Starší dokumenty (PLAN-OPRAV.md, RECENZE.md,
PLAYTEST.md, CHANGELOG) používají tato jména.

### Jádro (`src/core/`)

| Soubor | Co hlídá | Původ |
|---|---|---|
| `src/core/bits.test.ts` | práce s bity: počet jedniček, Hammingova vzdálenost, 2ⁿ kombinací, dvojkový zápis, rozklad na váhy, slovní popis kombinace, Grayův kód | |
| `src/core/random.test.ts` | zamíchaný kvíz: správná odpověď zůstane správná a nestojí pořád na stejném místě | `src/content/random.test.ts` |
| `src/core/puzzles/altar.test.ts` | Oltář: cílové váhy, odhalování vah, všechny kombinace, nápověda a její pořadí, Tichý krok (Grayův kód), skupiny čísel (Sudé a liché) | |
| `src/core/puzzles/cascade.test.ts` | Kaskáda: sčítání, přetečení nádoby, odčítání, násobení i s výběrem kopií, tři řady a přenos o dvě místa, ukázková úloha | |
| `src/core/puzzles/cascadeConserve.test.ts` | zachování světla v Kaskádě: krystal se nerozsvítí naprázdno, výpůjčka dá vpravo dvě světla | |
| `src/core/puzzles/cascadeFlow.test.ts` | přesouvání světel v Kaskádě: kam světlo po každém doteku odteče | |
| `src/core/puzzles/gate.test.ts` | runy, Brána (zkoumání, vkládání run, točité kameny Prapečeti) a Deska zákona | |
| `src/core/puzzles/healer.test.ts` | Léčitel: každá jediná prasklina se ozve jinak, dvě v oktávě se skryjí, co je tah a co chyba, volná hra, jména krystalů | |
| `src/core/puzzles/inscription.test.ts` | Nápis: čtení, zápis, kotouče, ideál, plynoucí nápis, glyfy, typické chyby čtení | |
| `src/core/puzzles/machine.test.ts` | Dílna, úlohy s cíli: ze všech dosažitelných stavů vede ukázka kroku dál, žádný cíl neplatí předem a kdyby platil, splní se hned (KS-02) | |
| `src/core/puzzles/mask.test.ts` | Maska: operace s maskou a klíč, který zůstává v masce | |
| `src/core/puzzles/mosaic.test.ts` | Mozaika: co je tah a co chyba, dohrání podle nápovědy na ideál, glyfy řádku, krátký zápis, nejvěrnější záznam na polici, cesta po adresách, strom kódů, odhad; předlohy obrazu, zvuku a barev (`core/media.ts`) | |
| `src/core/puzzles/tide.test.ts` | Příliv: páky, nejkratší cesty, průběh zkoušek, Váhy Osudu, převrácení (doplněk), tip na kotouči | |

### Obsah (`src/content/`)

| Soubor | Co hlídá | Původ |
|---|---|---|
| `src/content/generators.test.ts` | losované úlohy drží podmínky, o kterých mluví repliky Echa (I-5 až I-8, II-2 až II-9 a další) | |
| `src/core/puzzles/song.test.ts` | Zpěv: co dělají rozkazy, běh písně a rozpoznání smyčky, řádek, na kterém skončila, jediné dvouřádkové řešení `5F 61`, zkrácení písně, volba u delší vlastní písně, co je tah a co chyba, volná hra | |
| `src/content/levels.test.ts` | všechny komnaty a části: platná data, řešení podle nápověd v ideálním počtu tahů (losované přes 150 variant), třetí nápověda jen tam, kde ukázka kroku nemá větu; jedinečná id, jeden záznam Kodexu na komnatu, glyfy, základní cesta a Hlubší síně, zachování světla v Kaskádě | |
| `src/content/quizzes.test.ts` | správné odpovědi losovaných kvízů opravdu sedí | |

### Stav hry (`src/game/`) a rozhraní (`src/ui/`)

| Soubor | Co hlídá | Původ |
|---|---|---|
| `src/game/doors.test.ts` | kamenné dveře mezi komnatami: zavírající se dveře nepustí žádnou klávesu, otevírající nepustí podrženou | |
| `src/game/extraTask.test.ts` | zkouška navíc v bráně: stejný druh úlohy, ne opakování, najde se u každé úlohy každé brány s losováním | |
| `src/game/progress/migrate.test.ts` | převod uloženého postupu mezi rozvrženími komnat (z nejstaršího, do rozvržení 4 a 5, postup z novější verze beze změny) | `src/game/migrate.test.ts` |
| `src/game/progress/progressFile.test.ts` | soubor s postupem: zápis a čtení, jméno a statistiky, značka formátu, soubor z novější verze | `src/game/progressFile.test.ts` |
| `src/game/progress/tabs.test.ts` | postup ve více kartách: nic se neztratí ani nesečte dvakrát v žádném pořadí zápisů a událostí, smazaný a načtený postup druhá karta nevrátí, starší a novější verze hry, plné úložiště | |
| `src/game/progress/progressLink.test.ts` | spojený soubor s postupem: doplní i komnatu z jiné karty, postup dalšího hráče se do něj nedostane, ani když ukládání čeká na okno prohlížeče nebo na disk | |
| `src/game/pwa.test.ts` | nová verze ve více kartách: rozehranou komnatu v jiné kartě nepřeruší | |
| `src/game/teacher/classFiles.test.ts` | soubory třídy: stejně pojmenované soubory, znovu nahraný student, přetažená složka, nečitelný soubor, student beze jména | |
| `src/game/teacher/classOverview.test.ts` | přehled třídy: hotové komnaty po patrech, další komnata na základní cestě, kde se třída zasekla | `src/game/classOverview.test.ts` |
| `src/game/teacher/pin.test.ts` | SHA-256 a ověření PINu učitelského režimu | `src/game/pin.test.ts` |
| `src/game/words/cascadeWords.test.ts` | hlášky Kaskády bez krystalů přenosu a vysvětlení, proč se krystal nerozsvítil | `src/game/cascadeWords.test.ts` |
| `src/game/words/text.test.ts` | česká sazba, indexy a šipky, předložky v/ve a s/se před číslem, skloňování podle počtu, nečitelná slova, zápis verze hry | `src/game/text.test.ts` |
| `src/ui/gate/hitAreas.test.ts` | točité kameny v Bráně a Dílně: plochy pro prst (44 px) a myš (24 px) se při žádném měřítku nepřekrývají, na těsné desce je pod ní volba zdrojů a v nové úloze začíná od prvního kamene (KS-10) | |
| `src/ui/machine/layout.test.ts` | desky Dílny: prvky ani popisky se nepřekrývají | |
| `src/ui/gate/lightFlow.test.ts` | světlo v obvodu: kámen svítí až po svých vstupech, zpětná vazba skončí a v žádném stroji cesta k lampě netrvá déle než 520 ms | |
| `src/ui/floorLook.test.ts` | vzhled pater: každé má vlastní zeď i pilíř a na každé zdi stačí kontrast textu (4,5 : 1) i zhasnutého krystalu (3 : 1) | |

### Celá hra a patra (`src/tests/`)

| Soubor | Co hlídá | Původ |
|---|---|---|
| `src/tests/stepHintPlaythrough.test.ts` | každá komnata a část jde dohrát jen podle ukázek kroku, od startu i z typické chyby, losované přes víc semínek; každý stisk dá jeden krok (R2); třetí nápověda jen tam, kde ukázka nemá větu (A0, A8) | `src/content/v044ukazka.test.ts` (0.4.4) |
| `src/tests/randomPlay.test.ts` | náhodný hráč: každá část komnaty nejdřív náhodnými tahy, nápovědami, Zpět a pauzami, pak jen podle ukázky kroku a nakonec volná hra; pád, uvíznutí, ukázka beze slov, klesající tahy, výsledek dvakrát, tah po dohrání, hláška po odchodu (KS-24) | |
| `src/tests/floors14Voice.test.ts` | hlas Echa v patrech I až IV: představení na desce I-0, replika před každým kvízem, Srdce v patře IV mlčí a po IV-7 jednou udeří, úvody nezačínají jménem komnaty (HD-05, HD-06, HD-12, HD-22, HD-26) | |
| `src/tests/texts.test.ts` | společný test textů: zadání, nápovědy, repliky, kvízy, Kodex, Strážce schodů, karty pater, hlášky a ukázky kroku po odehrání každé části i texty komponent; zakázané obraty, záměny ze slovníčku, značky × a ÷, odkazy jen na komnaty na cestě hráče, why u kvízů, správnou odpověď neprozradí délka (`answerLength.ts`) | `src/content/texty.test.ts` (0.4.5) |
| `src/tests/english.test.ts` | anglická verze: data, kvízy, celá hra podle ukázky kroku, desky a obrazovky bez českého slova, id a postup stejné v obou jazycích | |
| `src/tests/englishRooms.test.ts` | komnaty s anglickými slovy: znovu celá kontrola dat a řešitelnosti (`levels.test.ts`) v angličtině, podmínky slov patra V a délka odpovědí | |
| `src/i18n/dictionary.test.ts` | anglický slovník: každý text ze zdrojů má překlad, nic navíc, v kódu není text mimo `tr()`, místa šablon sedí | |
| `src/tests/gameFlow.test.ts` | tok hry: vítězná deska po velké bráně, epilog po obrazovkách a z mapy, titul po dohrání, zlaté patro, glyf záznamu Kodexu = glyf komnaty (D1, D2) | `src/content/v046tok.test.ts` (0.4.6) |
| `src/tests/teacher.test.ts` | učitel a postup: Strážce schodů v postupu, přehled třídy, pracovní list, karta patra pro učitele u každé komnaty (D3 až D6) | `src/game/v046ucitel.test.ts` (0.4.6) |
| `src/tests/screenReaderFloors12.test.ts` | čtečka v patrech I a II: číslování krystalů zprava, vzory slovy, strany glyfů, zadání při přechodu části (E1, E2) | `src/game/v046ctecka12.test.ts` (0.4.6) |
| `src/tests/screenReaderFloors34.test.ts` | čtečka a dotyk v patrech III a IV: popisky, pořadí tabulátoru, živé oblasti (E3 až E6) | `src/content/v046ctecka34.test.ts` (0.4.6) |
| `src/tests/playtestUi.test.ts` | rozhraní podle playtestu se třídou: vítězná deska po bráně, přehled třídy podle podílu žáků, odhad času na kartě patra a v tabulce v README | `src/game/v047rozhrani.test.ts` (0.4.7) |
| `src/tests/uiReview.test.ts` | opravy rozhraní z recenze: otevírání komnat bez zkratky do brány, přehled třídy, ukázka kroku na hotové desce, čtečka slyší Echo, replika posledního kroku nezmizí | `src/game/recenzeUI.test.ts` (0.4.3) |
| `src/tests/roomUi.test.ts` | rozhraní komnaty po recenzi celé hry: Echo listuje úvodem samo a nad hotovou úlohou mlčí, proužek a trám nic neutají, posun kvízu do obrazu, nápověda během pauzy, podržené klávesy, česká klávesnice, okna nad sebou, časovače po odchodu, kontrast tlumeného textu (HD-01 až HD-06, KS-06 až KS-21), fokus při přechodu mezi částmi, dotykové plochy Desky zákona (lampy, runy) a tlačítek na trámu | |
| `src/tests/kodexSketches.test.ts` | perokresby v Kodexu: heslo existuje, rovnosti platí a sedí s nakreslenými krystaly, runy hráč už zná, v kresbě nejsou slova a zamčené heslo ji nemá | |
| `src/tests/floor1Content.test.ts` | patro I: Kodex k tisku, parita, texty, které předbíhají, kvízy I-13 a I-14, odstavec Stav v README (C4, C6, C8) | `src/content/v045patroI.test.ts` (0.4.5) |
| `src/tests/floor1HintsFeedback.test.ts` | Oltář a Nápis: Tichý krok a deska kombinací, glyfy po čtveřicích, ukázka v Počítadle, zbytečné doteky v I-10, mizící součet v I-8 a I-9, generátory proti textům (A1, A2, A4, B4, B5, B7) | `src/content/v044oltar.test.ts` (0.4.4) |
| `src/tests/floor1Mechanics.test.ts` | Oltář: rostoucí deska v Kolik kombinací? (F1), Tichý krok odmítne tah na známou kombinaci | `src/content/v047oltar.test.ts` (0.4.7) |
| `src/tests/floor1Review.test.ts` | opravy patra I z recenze: zpětná vazba zápisu, ukázka kroku u skupin čísel a Tichého kroku, hlášky Dvojznaku, kvízy | `src/content/recenzeI.test.ts` (0.4.3) |
| `src/tests/floor1StreamInscription.test.ts` | Velký nápis (I-12) a plynoucí nápis: jádro, generátor, ukázka kroku, hlášky, kvíz | `src/content/v048napis.test.ts` (0.4.8) |
| `src/tests/floor1GreatGate.test.ts` | velká brána Předsíně (I-15): čtyři zkoušky, Tichý krok od svítící kombinace, Druh čísla | `src/content/v048brana.test.ts` (0.4.8) |
| `src/tests/floor2Content.test.ts` | patro II: slovníček a značky (R7), přenos a přetečení, doplněk, kvízy, Strážce schodů (C1 až C4, C7 až C9) | `src/content/v045patroII.test.ts` (0.4.5) |
| `src/tests/floor2HintsFeedback.test.ts` | Kaskáda a Příliv: odmítnutí, které pošle k přenosu, chybná potvrzení, řetěz výpůjček, ukázka ve Vahách Osudu, pravidlo bran (B1, B2, A4, A6, B6, B7) | `src/content/v044kaskada.test.ts` (0.4.4) |
| `src/tests/floor2Mechanics.test.ts` | II-11 Dělení posunem s tlačítkem Potvrdit (F2), dotyková plocha 44 px v Kaskádě (E7), II-10 na šířku telefonu | `src/content/v047priliv.test.ts` (0.4.7) |
| `src/tests/floor2Review.test.ts` | opravy patra II z recenze, generátory přes mnoho semínek | `src/content/recenzeII.test.ts` (0.4.3) |
| `src/tests/floor2TipDial.test.ts` | II-13 Prázdná nádoba: tip na kotouči a jeden tah, hlášky, klávesy, zápisník | `src/content/v048tip.test.ts` (0.4.8) |
| `src/tests/floor3Content.test.ts` | patro III: why u kvízů, Kodex k tisku, slovníček, losované otázky (C1, C6, C7, C8) | `src/content/v045patroIII.test.ts` (0.4.5) |
| `src/tests/floor3HintsFeedback.test.ts` | Brána: jeden krok na stisk, ukázka u točitého kamene, nápovědy patra III, deska podle runy v III-5 a III-9, Desku znám jen v III-2 až III-4, losování III-15 (A3, A4, A6, B5 až B7) | `src/content/v044zahrada.test.ts` (0.4.4) |
| `src/tests/floor3Mechanics.test.ts` | Zahrada: deska pod závojem v III-14, maska pro druhý nápis v III-12, zpráva EXIL v III-13 (F3, F4) | `src/content/v047zahrada.test.ts` (0.4.7) |
| `src/tests/floor3Review.test.ts` | opravy patra III z recenze: větvení s jedním Obracečem, hlášky Brány, ukázka kroku v Prapečeti a Tajné řeči, texty | `src/content/recenzeIII.test.ts` (0.4.3) |
| `src/tests/floor4Content.test.ts` | patro IV: moderní jména v textech, značky na desce Dílny, Kodex k tisku, kvízy, Strážce schodů (C4 až C7, C9) | `src/content/v045patroIV.test.ts` (0.4.5) |
| `src/tests/floor4HintsFeedback.test.ts` | Dílna: jeden krok na stisk, důvod u točitého kamene, nápovědy podle úlohy, nápověda 2 jako princip, zkouška paměti s Od tmy, pořadí úloh ve Voliči operace (A3 až A5, A7, B3, B6) | `src/content/v044dilna.test.ts` (0.4.4) |
| `src/tests/floor4Review.test.ts` | opravy patra IV z recenze: generátory, hlášky Dílny, texty Hlubiny | `src/content/recenzeIV.test.ts` (0.4.3) |
| `src/tests/floor4GreatGate.test.ts` | velká brána Hlubiny (IV-15): los mění stavbu počítadla a voliče, každá podoba jde dohrát podle ukázky | `src/content/v048hlubina.test.ts` (0.4.8) |
| `src/tests/floor5Content.test.ts` | patro V, Archiv Hlasů: znak patra na glyfu, rozvržení 6, Strážce schodů do Archivu, V-0 Oltář s glyfem, V-1 Šestnáct znaků (společný záznam Kodexu, losovaná oktáva), V-2 Kniha znaků (tabulka ASCII, velikost písmen jediným krystalem, jméno Echa), podmínky generátorů V-3 až V-6, brána V-7 (zpráva, obrazy se čtyřmi barvami, co smí být ztrátové, první slova Echa), podmínky generátorů hlídačů V-8 až V-10, UTF-8 (V-11), strom, odhad a adresy (V-12 až V-14), velká brána V-15 (adresa z kruhů, cesta, jméno); od 0.6 i jediná správná police pro rychlou vlnu, míchání okem, zkouška navíc po chybné volbě, nejlepší tvar stromu, čtečka po posledním dotyku, závěrečné repliky, moderní jména a délka patra | |
| `src/tests/finaleContent.test.ts` | Finále: krátké patro s bránou F-3, zadání podle návrhu, kdy hráč uvidí rozkazy Ticho a Znovu, věty po chybě, zpěv písně v čase, klávesnice, volná hra | |

Společného hráče pro testy (odehraje část podle ukázky kroku a zapíše všechny hlášky) mají
`src/tests/texts.test.ts` a `src/tests/english.test.ts` v `src/tests/playRoom.ts`. Je tam i náhodný hráč
(`wander`) pro `src/tests/randomPlay.test.ts`: nový archetyp potřebuje řádek v `anyMove`.
