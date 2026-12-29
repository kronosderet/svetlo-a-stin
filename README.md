# Světlo & Stín

Didaktická hra o binární matematice, logice a výpočtech v atmosféře zapomenuté civilizace.
Cílová skupina: sexta gymnázia (16–17 let). Hraje se v prohlížeči na počítači, tabletu
i telefonu, bez účtů a bez serveru.

**Hrát online:** <https://kronosderet.github.io/svetlo-a-stin/> · **in English:**
<https://kronosderet.github.io/svetlo-a-stin/?lang=en>

[Pro učitele](#pro-učitele) · [Pro vývojáře](#pro-vývojáře) · [Autoři a licence](#autoři-a-licence)
· [About (English)](#about-english)

**Stav:** Akty I až V a Finále, 84 komnat (poslední vydaná verze je 0.5 beta, ještě bez Finále). Každé patro začíná nultou komnatou, která ukáže
základní nápad patra jednoduchou hrou, pokračuje základní cestou 1–7 (komnata 7 je brána)
a má nepovinné Hlubší síně 8–15 (komnata 15 je velká brána).
Akt I, Předsíň Prvního Světla: základ (bit, kombinace 2ⁿ, poziční hodnota, převody oběma
směry), Hlubší síně (pátý krystal a mocniny dvojky, sudost a lichost, bajt, Grayův kód,
šestnáctková soustava a glyfy).
Akt II, Síň Počtářů: základ (sčítání s přenosem, přetečení, posuny ×2 a ÷2, smíšená brána),
Hlubší síně (odčítání s výpůjčkou, stavba čísla, násobení s výběrem kopií, dělení posunem se
zbytkem, tři řady, dvojkový doplněk, Váhy Osudu).
Akt III, Zahrada Bran: základ (runy NOT, AND, OR, XOR jako spojky výrokové logiky, pravdivostní
tabulky, skládání run do NAND, NOR a XNOR, smíšená brána), Hlubší síně (De Morgan, ekvivalence
a implikace, funkce většiny, univerzalita NAND, bitové masky, šifra XOR, zjednodušení obvodu).
Akt IV, Hlubina Strojů: základ (poloviční a úplná sčítačka, řetěz sčítaček jako součástky,
porovnávač, výhybka, rozdělovač, smíšená brána), Hlubší síně (ozvěna a tep, registr a posun,
počítadlo, odčítání doplňkem, volič operace, násobička).
Akt V, Archiv Hlasů: základ (šestnáctkové číslice, ASCII, barvy RGB, rozlišení a barevná hloubka
obrazu, vzorkování zvuku, bezztrátová a ztrátová komprese, smíšená brána), Hlubší síně (paritní bit,
dvourozměrná parita, Hammingův kód, UTF-8, Huffmanův kód, odhad velikosti dat, adresa a ukazatel).
Finále, Srdce Observatoře: čtyři komnaty bez Hlubších síní (stroj, který drží hodnotu, instrukce
z operačního kódu a operandu, program a hledání chyby, skok a smyčka) a epilog.

Archetypy Oltář, Nápis (kotouče, i s glyfy), Počítadlo, Kaskáda (počítání pod sebou), Příliv
(páky posunu), Brána (obvod s runami a točitými kameny), Deska zákona (pravdivostní tabulka),
Maska (bitové operace s oktávou), Dílna (stroje z run a součástek s pamětí a tepem), Mozaika
(barvy, obraz a zvuk čísly, komprese, adresy), Léčitel (hlídači chyb) a Zpěv (program pro Srdce); brány pater jsou
smíšené komnaty. Komnaty na procvičování a zkoušky losují úlohy při každém vstupu
(`src/content/generators1.ts` až `generators6.ts`, jeden soubor na patro).

Hra je česky a anglicky. Jazyk se přepíná na úvodní obrazovce, nový hráč ho dostane podle prohlížeče
a odkaz s `?lang=en` otevře rovnou angličtinu. Jak překlad funguje, říká [docs/PREKLAD.md](docs/PREKLAD.md).

Herní design a plán vývoje jsou v [docs/PLAN.md](docs/PLAN.md), přehled všech dokumentů
v [docs/README.md](docs/README.md) a změny po verzích v [CHANGELOG.md](CHANGELOG.md).

## Pro učitele

### Webová aplikace (doporučená cesta k hráčům)

Hra je progresivní webová aplikace (PWA). Hráčům stačí dát adresu
<https://kronosderet.github.io/svetlo-a-stin/>, třeba jako QR kód na tabuli. Vlastní kopii jde
nahrát na libovolný statický hosting (Nasazení v části Pro vývojáře).

- Běží v prohlížeči na počítači, tabletu i telefonu.
- Jde nainstalovat jako aplikace s vlastní ikonou, která se spouští v celém okně: v Chrome a Edge
  tlačítkem Nainstalovat hru (na úvodní obrazovce nebo v Nastavení), na Androidu i z nabídky
  prohlížeče, na iPhonu a iPadu v Safari přes Sdílet → Přidat na plochu.
- Po první návštěvě běží i bez internetu: service worker uloží celou hru (asi 1,7 MB).
- Novou verzi nabídne sama. Načte se, až ji hráč potvrdí, a nikdy ne uprostřed komnaty.
- Postup zůstává jen v zařízení. Hra nemá server ani účty a nic neodesílá.
- Safari na iPhonu a iPadu maže data webů, které nikdo delší dobu neotevřel. Hry přidané
  na plochu se to netýká, proto tam doporučte instalaci a zálohu postupu do souboru.

### Samostatný soubor (bez serveru a bez internetu)

Příkaz `npm run build:single` (viz Pro vývojáře) sestaví jediný soubor `release/Svetlo-a-Stin.html`
(asi 1,7 MB), ve kterém je vložené všechno: skript, styly, písma i ikona. Stačí ho zkopírovat na flashku, sdílený disk nebo poslat e-mailem
a otevřít dvojklikem v prohlížeči (Edge, Chrome). Nepotřebuje server ani připojení k internetu.
Hodí se pro počítače bez internetu. Instalaci ani automatické aktualizace nemá a na telefonu
se otevírá špatně, tam patří webová verze. Po každé úpravě hry soubor vytvořte znovu.

### Postup, učitelský režim a nastavení

- Postup se ukládá v prohlížeči daného počítače. Mezi dvěma hráči u jednoho počítače ho smažte
  v Nastavení → Smazat postup.
- **Postup na jiném počítači:** v Nastavení → Uložit do souboru si ho hráč uloží třeba do svého
  školního OneDrive. V Edge a Chrome si vybere místo sám a hra pak po každé komnatě soubor sama
  doplňuje. Jinde se soubor stáhne. Na jiném počítači ho načte tlačítkem Načíst postup ze souboru
  na úvodní obrazovce (nebo v Nastavení) a v Edge a Chrome může zapnout průběžné ukládání do téhož
  souboru. Spojení se souborem platí do zavření stránky a smazání postupu ho zruší.
- **Jméno pro učitele:** v Nastavení si hráč může vyplnit jméno. Uloží se do souboru s postupem
  a soubor se podle něj i jmenuje, takže se soubory od celé třídy nepletou.
- **Učitelský režim:** v Nastavení po zadání PINu, který učitelům posílá autor
  (kotyza.jakub@centrum.cz). Otevře všechna patra a komnaty
  (ukázky na projektoru) a zpřístupní **Přehled třídy**: přetáhněte do něj soubory s postupem od
  studentů a uvidíte, kdo je kde a ve kterých komnatách se třída zasekává. Nic se neodesílá.
  Sloupec Nedokončili počítá každého, kdo komnatu otevřel a nedokončil, i když ji třeba hrál
  na konci hodiny. O zvýraznění komnaty rozhoduje podíl studentů, kteří do ní vstoupili, ne průměr,
  který zkreslí jeden student (od verze 0.4.7): ukázku kroku chtěl aspoň každý třetí, aspoň každý
  třetí komnatu otevřel aspoň dvakrát a nedokončil, nebo aspoň každý pátý měl tři a více pokusů
  bez dokončení (pokus je vstup do komnaty i nový začátek tlačítkem Znovu). Vždy jde aspoň o dva
  studenty a pod názvem komnaty stojí, proč je zvýrazněná. U ukázek kroku a kroků nad ideál je
  vedle průměru i počet studentů, ať je vidět, když průměr táhne nahoru jediný student. Sloupec
  Strážce schodů ukáže, kolik otázek student trefil napoprvé na schodech do patra II až V a k Finále
  (soubory od verze 0.4.6).
  Od verze 0.4.4 dá ukázka kroku po každém stisku Nápovědy jen jeden krok a počítá se každý stisk.
  Průměr ukázek kroku proto vyjde vyšší než se soubory ze starších verzí.
- **Shrnutí patra** (tlačítko na mapě) vytiskne přeložené zákony patra na jednu stránku.
  V učitelském režimu má na konci kartu patra pro učitele, která se tiskne na samostatnou stránku:
  u každé komnaty nový pojem, formální zápis a co ověřuje kvíz, k tomu odhad času a cíle, které
  patro pokrývá jen v Hlubších síních.
- **Pracovní list** (v učitelském režimu tlačítko na mapě): krátký test na papír s klíčem odpovědí
  pro základní cestu, pro Hlubší síně, nebo pro celé patro. Záhlaví listu říká, co pokrývá.
- **Úsporná grafika** (Nastavení) vypne rozostření a částice. Když se hra trhá, zapne se sama.

### Patra pro učitele

Stejná data jako karta patra ve Shrnutí patra (`src/content/teacher.ts`), tady po patrech. Základní
cesta (komnaty 0–7) je povinná, Hlubší síně (8–15) nepovinné. Čas patra I vychází z playtestu
se třídou 24. 11. 2026 (18 žáků, hra 0.4.6, hodina 45 minut): základní cestu patra I dohráli všichni,
12 z 18 po bráně pokračovalo do jeho Hlubších síní a 10 z nich je prošlo celé nebo skoro celé, za 45
minut žáci dohráli 9 až 22 komnat (medián kolem 15). Čas ostatních pater je odhad bez měření z modelového playtestu (`docs/PLAYTEST.md`) a recenze
kurikulisty, upřesní ho hodina se třídou. Výstupy RVP přibudou, až bude jejich znění ověřené.

| Patro | Základní cesta: nové pojmy | Hlubší síně: nové pojmy | Odhad času | Cíle z PLAN 1.1 jen v Hlubších síních |
|---|---|---|---|---|
| I Předsíň Prvního Světla | bit, 2ⁿ kombinací, poziční hodnota, převody mezi dvojkovou a desítkovou soustavou | mocniny dvojky, sudost a lichost, bajt, Grayův kód, šestnáctková soustava | základ asi 20 až 40 minut, Hlubší síně asi 20 až 30 minut (playtest 24. 11. 2026), dohromady jedna až dvě vyučovací hodiny | bajt (I-10, I-12, I-14, I-15), šestnáctková soustava (I-13 až I-15) |
| II Síň Počtářů | sčítání s přenosem, přetečení, bitový posun | odčítání s výpůjčkou, násobení a dělení posunem, sčítání tří čísel, dvojkový doplněk | základ asi 40 až 50 minut, jedna vyučovací hodina, Hlubší síně asi 60 až 90 minut, dvě vyučovací hodiny (odhad bez měření) | odčítání s výpůjčkou (II-8, II-15), dvojkový doplněk (II-13, II-15) |
| III Zahrada Bran | NOT, AND, OR, XOR, pravdivostní tabulka, NAND, NOR, XNOR | De Morganovy zákony, ekvivalence a implikace, funkce většiny, univerzální NAND, masky, šifra XOR a ASCII, zjednodušení obvodu | základ asi 25 až 45 minut, jedna vyučovací hodina, Hlubší síně asi 45 až 90 minut, jedna až dvě vyučovací hodiny (odhad bez měření) | De Morganovy zákony (III-8, III-15), ASCII (III-13) |
| IV Hlubina Strojů | poloviční a úplná sčítačka, součástka a abstrakce, porovnávač, multiplexor, dekodér | klopné obvody RS a D, registr, čítač, sčítačka-odčítačka, ALU, násobička | základ asi 25 až 60 minut, pro běžnou třídu dvě vyučovací hodiny (IV-0 až IV-3 a IV-4 až IV-7), Hlubší síně asi 45 až 90 minut, jedna až dvě vyučovací hodiny (odhad bez měření) | zpětná vazba (IV-8), klopný obvod (IV-8 až IV-10, IV-15), čítač (IV-11, IV-15), dvojkový doplněk (IV-12) |
| V Archiv Hlasů | šestnáctková číslice, ASCII, RGB, rozlišení a barevná hloubka, vzorkování zvuku, bezztrátová a ztrátová komprese | paritní bit, dvourozměrná parita, Hammingův kód, UTF-8, Huffmanův kód, jednotky dat a odhad velikosti, adresa a ukazatel | základ asi 60 až 90 minut, dvě vyučovací hodiny (V-0 až V-3 a V-4 až V-7), Hlubší síně asi 60 až 90 minut, dvě vyučovací hodiny (odhad bez měření) | parita a oprava chyb (V-8 až V-10, V-15) |
| Finále Srdce Observatoře | instrukce (operační kód a operand), program, ladění, skok a smyčka, části procesoru | Finále nemá | základ asi 25 až 35 minut, jedna vyučovací hodina i s povídáním o epilogu (odhad bez měření) | žádné |

## Pro vývojáře

Hra je napsaná ve Svelte 5, TypeScriptu a Vite, texty jsou česky a anglický překlad je ve slovníku. Kde začít:

- [CONTRIBUTING.md](CONTRIBUTING.md): spuštění, konvence, pravidla textů a přístupnosti, jak poslat
  změnu,
- [docs/ARCHITEKTURA.md](docs/ARCHITEKTURA.md): vrstvy, cesta jednoho tahu, archetypy, nápovědy,
  postup, build, jak přidat komnatu nebo archetyp,
- [docs/TESTY.md](docs/TESTY.md): co který test hlídá a jak spustit jeden soubor,
- [docs/README.md](docs/README.md): přehled všech dokumentů,
- [CHANGELOG.md](CHANGELOG.md): změny po verzích.

### Spuštění

Potřebuje Node.js 24 nebo novější.

```bash
npm install
npm run dev        # vývojový server na http://localhost:5173
npm test           # testy logiky, obsahu komnat a textů
npm run check      # typová kontrola (svelte-check)
npm run build      # webová aplikace (PWA) do dist/
npm run preview    # vyzkoušet build na http://localhost:4173 (i s offline režimem)
npm run build:single  # jeden samostatný HTML soubor do release/
```

### Struktura

```
src/
  core/        čistá logika bez UI: bity, runy, losování, všechny archetypy (core/puzzles/)
  content/     data komnat po patrech (act1.ts až act6.ts), generátory, kvízy, Kodex, učitel
  game/        stav hry: herní třídy, hlášky, postup, učitel, Echo, navigace, PWA
  ui/          komponenty a obrazovky (Svelte 5, SVG)
  audio/       procedurální zvuk (Web Audio, pentatonika)
  tests/       testy celé hry a obsahu po patrech
docs/          design, plán oprav, playtesty, recenze, architektura, testy
scripts/       samostatný HTML soubor, výpis chybějících překladů, výřez písma pro logické znaky
public/        ikony aplikace
```

Postup hráče a nastavení se ukládají do `localStorage` prohlížeče. Přidání komnaty je hlavně
úprava dat v `src/content/`, postup je v [CONTRIBUTING.md](CONTRIBUTING.md).

### Nasazení

`npm run build` vytvoří složku `dist/` s relativními cestami, takže hra funguje v kořeni domény
i v podsložce.

- **GitHub Pages:** workflow `.github/workflows/deploy.yml` po každém pushi do `main` spustí
  typovou kontrolu, testy a build a hru nasadí na <https://kronosderet.github.io/svetlo-a-stin/>.
  GitHub Pages jsou zdarma jen pro veřejné repozitáře; u soukromého se nasazení přeskočí.
  Jednorázově v repozitáři: Settings → Pages → Source: GitHub Actions.
- **Cloudflare Pages nebo Netlify** (zdarma i pro soukromý repozitář): propojit repozitář,
  příkaz pro build `npm run build`, výstupní složka `dist`.

Ikony aplikace jsou v `public/`: 192 a 512 px, maskovatelná 512 px pro Android a 180 px pro
iPhone. Vycházejí ze znaku hry ve `favicon.svg`.

## Autoři a licence

Hru vytvořil **Jakub Kotyza** ve spolupráci s **Claude**, umělou inteligencí od Anthropic.

Celé dílo (kód, texty, úlohy, grafika) je pod licencí
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.cs), podrobnosti jsou
v souboru [LICENSE](LICENSE). Zdrojový kód je veřejný, licence ale není open source podle OSI:
zakazuje komerční užití, a to definice open source nepřipouští. Pro komerční užití nabízí autor
samostatné licence.

- **Veřejné školy, doma, samostudium:** hru můžete volně používat, upravovat a sdílet, když
  uvedete autora („Světlo & Stín, Jakub Kotyza, CC BY-NC-SA 4.0“) a upravené verze sdílíte pod
  stejnou licencí.
- **Soukromé školy, placené kurzy a doučování, prodej, placené aplikace a platformy:** potřebujete
  komerční licenci. Napište na kotyza.jakub@centrum.cz.
- **PIN učitelského režimu** posílá učitelům autor na stejné adrese.

Písma (SIL Open Font License) a přibalené knihovny (MIT) mají vlastní licence. Webová verze je
uvádí v souboru `licence-knihoven.md`. Hra používá Cinzel (nadpisy), Atkinson Hyperlegible Next
(text), Atkinson Hyperlegible Mono (číslice a vzorce) a Cormorant Garamond (citáty). Logické znaky
∧ ∨ ⊻ ⇔ ⇒ kreslí výřez z Noto Sans Math (`src/assets/fonts/`, licence vedle písma).

Příspěvky (pull requesty) jsou vítané, postup je v [CONTRIBUTING.md](CONTRIBUTING.md). Posláním
příspěvku souhlasíte, že se zveřejní pod licencí CC BY-NC-SA 4.0 a že ho autor smí nabízet také
pod komerční licencí.

## About (English)

Světlo & Stín (Light & Shadow) is an educational browser game that teaches binary numbers, Boolean
logic, digital circuits and data encoding to upper-secondary students aged 16–17. Players wake up a
forgotten observatory: crystals are bits, runes are logic gates, and a Codex translates each
discovery into modern notation. It has five floors and a finale, 84 chambers in total (the latest release, 0.5 beta, does not include the finale yet). The game is in English and Czech, its documentation is in Czech.

Play online at <https://kronosderet.github.io/svetlo-a-stin/?lang=en>. The switch in the corner of the
title screen changes the language, your progress stays. After the first visit the game also runs offline
and can be installed as an app.

To run it locally you need Node.js 24 or newer: `npm install`, then `npm run dev`
(http://localhost:5173), `npm test` and `npm run build`. Contributor guides (in Czech) are in
[CONTRIBUTING.md](CONTRIBUTING.md), [docs/ARCHITEKTURA.md](docs/ARCHITEKTURA.md) and
[docs/TESTY.md](docs/TESTY.md).

License: the whole work (code, texts, tasks and graphics) is licensed under
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The source code is public,
but the license is not open source in the OSI sense, because it does not allow commercial use.
Commercial licenses are available from the author at kotyza.jakub@centrum.cz. By sending a
contribution you agree that it is published under CC BY-NC-SA 4.0 and that the author may also
offer it under a commercial license.
