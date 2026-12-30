# Jak přispět

Díky za zájem o Světlo & Stín. Hra učí žáky sexty gymnázia (16–17 let) binární čísla, logiku
a obvody. Píše se ve Svelte 5, TypeScriptu a Vite, texty jsou česky. Tento soubor říká, jak hru
spustit, jak je kód uspořádaný, jaká pravidla platí pro texty a přístupnost a jak poslat změnu.

Podrobnosti jsou v dalších dokumentech:

- [docs/ARCHITEKTURA.md](docs/ARCHITEKTURA.md): vrstvy, cesta jednoho tahu, archetypy, nápovědy,
  postup, build, jak přidat komnatu a archetyp,
- [docs/TESTY.md](docs/TESTY.md): co který test hlídá a jak spustit jeden soubor,
- [docs/PREKLAD.md](docs/PREKLAD.md): anglická verze, pravidla překladu a slovníček pojmů,
- [docs/README.md](docs/README.md): přehled všech dokumentů,
- [CHANGELOG.md](CHANGELOG.md): co se měnilo ve verzích.

Otázky a nápady patří do [issues](https://github.com/kronosderet/svetlo-a-stin/issues), jinak
autorovi na kotyza.jakub@centrum.cz.

## Začátek

Potřebujete Node.js 24 nebo novější (s ním přijde npm) a git.

```bash
git clone https://github.com/kronosderet/svetlo-a-stin.git
cd svetlo-a-stin
npm install
npm run dev           # vývojový server na http://localhost:5173
```

| Příkaz | Co dělá |
|---|---|
| `npm run dev` | vývojový server s okamžitým překreslením (port 5173) |
| `npm test` | všechny testy (Vitest, bez prohlížeče) |
| `npm run test:watch` | testy při každé změně |
| `npm run check` | typová kontrola (svelte-check) |
| `npm run i18n` | vypíše texty, které nemají anglický překlad |
| `npm run pruchod` | projde hru v nainstalovaném Edge nebo Chrome, před vydáním (docs/TESTY.md) |
| `npm run build` | webová aplikace (PWA) do `dist/` |
| `npm run preview` | vyzkoušet build na http://localhost:4173, i offline režim |
| `npm run build:single` | jeden samostatný soubor `release/Svetlo-a-Stin.html` |

Python je potřeba jen pro `scripts/subset-logika.py`, který vyřízne písmo pro logické znaky.
Spouští se jen tehdy, když texty začnou používat nový znak.

## Kde co je

```
src/
  core/        čistá logika bez UI: bity, runy, losování, archetypy (core/puzzles/)
  content/     data: komnaty po patrech (act1.ts až act6.ts), generátory, kvízy, Kodex, učitel
  game/        stav hry v runách Svelte: archetypes/, words/, progress/, teacher/
  ui/          komponenty a obrazovky; ui/screens/level/ = obsluha komnaty po archetypech
  audio/       procedurální zvuk
  i18n/        jazyk hry a anglický slovník
  tests/       testy celé hry a obsahu po patrech
docs/          design, plán oprav, playtesty, recenze, architektura, testy
scripts/       samostatný HTML soubor, výpis chybějících překladů, průchod v prohlížeči, výřez písma
```

Herní pojmy mají v kódu anglická jména:

| Ve hře | V kódu |
|---|---|
| patro | `act` (`ActDef`, `ACTS`, `act1.ts`) |
| komnata | `level` (`LevelDef`), číslo komnaty `roomNumber()` |
| Hlubší síně (komnaty 8–15) | `advanced` (`isAdvanced`, `advancedRooms`) |
| brána patra (7, ve Finále 3) a velká brána (15) | `GATE`, `gateOf`, `GREAT_GATE`, `isGateRoom` |
| Oltář, Nápis, Kaskáda, Příliv | `altar`, `inscription`, `cascade`, `tide` |
| Brána (obvod s runami), Deska zákona, Maska, Dílna | `gate`, `table`, `mask`, `machine` |
| Mozaika, Léčitel, Kniha znaků | `mosaic`, `healer`, `inscription` s `config.book` |
| Zpěv: píseň, řádek, rozkaz, úder | `song`: `lines`, `code`, `Op`, `Beat` |
| nápověda, ukázka kroku | `hint`, `stepHint` |
| ideální počet tahů | `par` |
| pečeť brány, přesnosti, odvahy | `seals.solved`, `seals.skill`, `seals.pure` |
| Strážce schodů | `review` (otázky patra), `stairs` (výsledek v postupu) |

Pozor na dvojí „bránu“: `gate` je archetyp obvodu s runami ze Zahrady Bran, `isGateRoom()` je
komnata 7 nebo 15 v kterémkoli patře.

## Konvence

- **Komentáře česky, identifikátory anglicky.** Proměnné, funkce, typy a soubory mají anglická
  jména, komentáře, hlavičky souborů a texty pro hráče jsou česky.
- **Hlavička souboru:** každý modul začíná krátkým komentářem, co dělá a kdo ho používá (vzor:
  `src/core/puzzles/tide.ts`). Komentář říká proč, ne co je vidět z kódu.
- **Kódy v komentářích:** R2, F2, C7, D-I-07 a podobné odkazují na rozhodnutí autora, plán oprav
  a nálezy recenze. Co znamenají a kde je najít, říká oddíl Kódy v komentářích
  v [docs/README.md](docs/README.md).
- **Svelte 5 runy:** `$state`, `$derived`, `$effect`, `$props`. Reaktivní moduly mimo komponenty
  končí `.svelte.ts` a importují se i s příponou (`'./progress.svelte.ts'`). Stará syntaxe
  (`export let`, `$:`, stores) se v projektu nepoužívá.
- **Jádro je čisté:** `src/core/` nezná Svelte ani prohlížeč. Operace archetypu vrací nový stav
  a seznam událostí, nic nemění na místě. Zvuky, efekty a hlášky přidává až obsluha v
  `src/ui/screens/level/`.
- **Styl:** dvě mezery, jednoduché uvozovky, středníky, UTF-8 (`.editorconfig`). Formátovač
  v projektu není, držte se okolního kódu.
- **Konce řádků:** `.gitattributes` (`* text=auto`) ukládá do repozitáře LF a pracovní kopii
  nechá podle systému (ve Windows s `core.autocrlf` CRLF). Diff tak nenese změny konců řádků.

## Texty pro hráče

Hráčům je 16 až 17 let a hra běží ve škole na počítačích, tabletech i telefonech. Pravidla vycházejí
ze slovníčku pojmů a značek v [docs/PLAN.md](docs/PLAN.md), kap. 2.3, a platí pro zadání, nápovědy,
repliky Echa, kvízy, Kodex, hlášky i popisky pro čtečku.

- **Žádné dvojsmysly.** Ne „pohraj si s ní“, „postav ho“, „chodí spolu“. Text si přečtěte očima
  puberťáka.
- **K hráči rodově neutrálně.** Přítomný čas a neutrální vazby: „Brána se otevírá“, ne „Otevřel jsi
  bránu“. Ne „sám“, „prošel“, „zvládl jsi“, „abys dělil“, „všiml sis“.
- **„Dotkni se“, ne „klikni“.** Hra se hraje i prstem.
- **„Patro“, ne „akt“.** V kódu se patrům říká `act`, hráč slyší jen „patro“.
- **Spisovně:** „také“, ne „taky“.
- **Pokyn s předmětem:** „rozsviť zvýrazněný krystal“, ne „rozsviť ho“.
- **Čísla:** skloňování podle počtu dělá `plural()` (1 tah, 2 tahy, 5 tahů), předložku před číslem
  `inNum()` (v 5, ve 3) a `withNum()` (s 5, se 3), vše v `src/game/words/text.ts`.
- **Jedno slovo, jeden pojem.** Lumenitská a moderní jména podle slovníčku (krystal = bit,
  předání = přenos, deska zákona = pravdivostní tabulka…). Od patra IV oba názvy: „Výluka (XOR)“.
- **Značky:** v textech, Kodexu a kvízech školní · a :. Lumenitské ×2 a ÷2 jen na pákách a na kole.
- **Odkazy:** text smí jmenovat jen komnaty a záznamy Kodexu, které hráč na své cestě už potkal.
- **Nečitelná slova:** `{{slovo|záznam}}` se v řeči Echa ukáže jako glyfy, dokud Kodex záznam
  nepřeloží.
- **Krátce:** krátké věty, replika Echa nejvýš na dva řádky.
- **Anglicky:** ke každému novému nebo změněnému textu patří překlad v `src/i18n/en/`. Text v kódu se
  obaluje do `tr()`, v datech jen šablony s `${…}` a slova, která se do nich vkládají (docs/PREKLAD.md).

Pravidla hlídá `src/content/textRules.ts` a společný test `src/tests/texts.test.ts`. Ten projde
všechny texty v datech, odehraje každou komnatu, aby zazněly i hlášky, a přečte texty komponent
`.svelte`. Nový zakázaný obrat patří do `FORBIDDEN_RULES` v `textRules.ts`, ne do jednotlivých
testů. Nezlomitelné mezery za jednopísmennými předložkami doplní hra sama (`typoCz`), pravidla sazby
jsou v [docs/TYPOGRAFIE.md](docs/TYPOGRAFIE.md).

## Přístupnost

Cíl je, aby hráč se čtečkou obrazovky slyšel totéž, co vidící hráč vidí, nic navíc a nic méně.

- **Hlášení:** každý tah, splněná úloha a chyba se ohlásí přes `ctx.announce()` v obsluze archetypu
  (`src/ui/screens/level/*Events.ts`). Repliky Echa jdou čtečce samy. Krystaly se pro čtečku
  číslují zprava a s váhou jen tam, kde ji hra už ukázala (`crystalName()` v
  `src/game/words/text.ts`).
- **Popisky:** každý ovládací prvek má `aria-label`, který říká stav (svítí, mlčí, zvýrazněný
  ukázkou kroku).
- **Klávesnice:** každý prvek jde ovládat klávesnicí s viditelným fokusem. Zkratky hádanek jsou
  v `src/ui/screens/level/keys.ts`. Po vstupu do komnaty skočí fokus na její nadpis, mezi částmi
  smíšené komnaty na jméno nové části (`catchFocus` v `src/ui/actions.ts`). Při listování ve volné hře
  zůstane na použité šipce nebo kosočtverci.
- **Dotyk:** dotykové cíle aspoň 44 × 44 px. Každé přetažení musí mít náhradu dotykem.
- **Zařízení:** počítač (i školní 1366 × 768), tablet a telefon na šířku (rozhodnutí R5
  v docs/PLAN-OPRAV.md). Desky se navrhují do šířky 640 px. Vyzkoušejte telefon na šířku (výška do
  500 px) a úzkou obrazovku 360 px.
- **Pohyb a barva:** se zklidněným pohybem (`prefers-reduced-motion` nebo Nastavení) se vypnou
  otřesy, částice a posuny. Informace nikdy nenese jen barva. Barvy se berou z proměnných v `src/app.css`: zlatá je
  světlo a výběr, zelená (`.hl`, `--ok`) nápověda, `--warn` a `--alarm` výstraha.
- **Výkon:** záře přechodem, ne `filter`, a nic, co by se v klidu hýbalo uvnitř prvku s filtrem.
- **Ověření:** komponentu jde vykreslit v testu přes `svelte/server` a zkontrolovat popisky
  a pořadí tabulátoru (vzor `src/tests/screenReaderFloors34.test.ts`). Ručně pomůže NVDA nebo
  Předčítání ve Windows.

## Pravidlo ukázky kroku

Každá komnata musí jít dohrát jen podle ukázek kroku. Hráč tiskne Nápovědu, třetí stisk zvýrazní
jeden prvek a řekne proč, a hráč se dotkne jen toho prvku. Platí:

- **Jeden krok na stisk (R2):** po provedeném kroku ukáže další krok až další stisk. Herní třída po
  ukázaném kroku vrátí stupeň nápovědy na 2.
- **Text sedí se zvýrazněním:** věta ukázky mluví o tom prvku, který svítí.
- **I z chyby:** ukázka dovede k řešení od startu i z typické chyby (třeba ze slepé uličky pošle
  ke Zpět).
- **Hotová deska:** když deska sedí a chybí jen potvrzení, hra řekne, co zbývá, a nic nezapočítá
  (`src/game/words/settledHint.ts`).
- **Třetí text nápovědy** v datech jen tam, kde ukázka kroku vlastní větu nemá.

Hlídá to `src/tests/stepHintPlaythrough.test.ts`. Novou komnatu projde sám: hraje všechny komnaty
z `ACTS`, losované přes víc semínek.

## Jak přidat komnatu

Stručně (podrobně v [docs/ARCHITEKTURA.md](docs/ARCHITEKTURA.md), kap. 10):

1. Vyberte číslo: 0–7 základní cesta (7 brána), 8–15 Hlubší síně (15 velká brána).
2. Zapište komnatu do `src/content/actN.ts`: zadání, opory, nápovědy, repliky Echa, kvíz, Kodex.
3. Komnata na procvičování dostane generátor v `src/content/generatorsN.ts`.
4. Losovaný kvíz patří do `src/content/quizzes.ts`, pevné otázky mají `why` u každé špatné možnosti.
5. Nový záznam Kodexu do `src/content/kodex.ts`, karta pro učitele do `src/content/teacher.ts`.
6. Když se mění čísla existujících komnat, přidejte převod postupu v `src/game/progress/migrate.ts`.
7. Spusťte `npm test` a komnatu zahrajte v prohlížeči, i se čtečkou a na úzké obrazovce.
8. Přeložte texty do `src/i18n/en/` podle slovníčku v docs/PREKLAD.md (co chybí, vypíše `npm run i18n`).
9. Doplňte README (odstavec Stav, tabulka pater) a CHANGELOG (Nevydáno).

## Testy

Test jednoho modulu leží vedle modulu (`tide.ts` → `tide.test.ts`). Test celé hry nebo obsahu patra
patří do `src/tests/` a jmenuje se anglicky podle tématu (`floor2TipDial.test.ts`), ne podle verze.
Hlavička testu česky řekne verzi, položku plánu nebo nález recenze a co test hlídá. Losování se
zkouší přes mnoho semínek (`seeded()` ze `src/core/random.ts`). Seznam všech testů je
v [docs/TESTY.md](docs/TESTY.md).

Testy běží bez prohlížeče. Rozložení, okna s fokusem, konzoli a úklid po odchodu z komnaty hlídá
`npm run pruchod`: hru sestaví a projde v Edge nebo Chrome, který už na počítači je. Trvá asi minutu a v CI neběží.

## Jak poslat změnu

1. U větší změny (nová komnata, mechanika, změna textů, které něco učí) nejdřív založte issue
   a popište, co a proč. Hra se opírá o didaktický plán a rozhodnutí autora (docs/PLAN.md,
   docs/PLAN-OPRAV.md).
2. Změnu dělejte ve vlastní větvi a pošlete pull request do `main`. V popisu napište, co se změní
   pro hráče nebo učitele a jak jste změnu ověřili.
3. Před pull requestem spusťte `npm run check`, `npm test` a `npm run build`. Všechno musí projít.
   Na pull requestu je spustí i workflow `.github/workflows/ci.yml`. Po sloučení do `main` je
   `.github/workflows/deploy.yml` spustí znovu a hru nasadí jen tehdy, když projdou.
   Když se mění obrazovky, okna, časovače nebo styly, a vždycky před sloučením do `main` (to je vydání),
   pusťte i `npm run pruchod`.
4. Do [CHANGELOG.md](CHANGELOG.md) pod Nevydáno připište, co se změnilo.
5. Popis commitu česky, první řádek říká, co se změnilo.

## Data z playtestů

Data z hraní se žáky (soubory s postupem, poznámky, fotky, výsledky) obsahují jména žáků a do
repozitáře nikdy nepatří, ani do issues a pull requestů. Soubor s postupem nese jméno, které si žák
vyplnil, i v názvu souboru. Dokumenty o playtestu používají anonymní označení (S01 až S18 v
docs/PLAYTEST.md, kap. 11) a testy pracují se smyšlenými daty.

## Licence příspěvků

Celé dílo je pod licencí [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.cs)
a autor k němu nabízí i samostatné komerční licence. Když pošlete příspěvek (kód, text, úlohu,
grafiku), souhlasíte s tím, že se zveřejní pod licencí CC BY-NC-SA 4.0 a že ho autor smí nabízet
také pod komerční licencí. Zdrojový kód je veřejný, licence ale není open source podle OSI, protože
zakazuje komerční užití. Závazné je znění licence v souboru [LICENSE](LICENSE).
