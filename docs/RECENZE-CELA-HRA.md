# Recenze celé hry: didaktik, herní designér, kodérský specialista

29. 12. 2026, větev `finale` (commit 3b48ca7), všech 84 komnat, česky i anglicky.

Tři virtuální odborníci prošli hru nezávisle na sobě a nic neopravovali. Podrobné zprávy:

- [didaktik](recenze/cela-hra-didaktik.md): nálezy DD-01 až DD-21,
- [herní designér](recenze/cela-hra-designer.md): nálezy HD-01 až HD-31,
- [kodérský specialista](recenze/cela-hra-koder.md): nálezy KS-01 až KS-24.

| Závažnost | Didaktik | Designér | Kodér | Celkem |
|---|---|---|---|---|
| vysoká | 1 | 2 | 3 | 6 |
| střední | 12 | 18 | 8 | 38 |
| nízká | 8 | 11 | 13 | 32 |

Tentýž problém občas našli dva odborníci, jedinečných věcí je tedy o něco méně než 76.

## 1. Verdikt

- **Obsah je správný a příběh drží.** Didaktik přepočítal 719 rovností v obou jazycích a neplatí jediná (DD-08).
  Základní cestou se dá projít až do konce a nic trvale nezablokuje.
- **Angličtina je plnohodnotná.** Významem sedí, slovní úlohy fungují. Opravit je potřeba odborné termíny u oprav
  chyb a asi dvacet vět, jedna z nich je v závěru F-3.
- **Kód je v pořádku, chyby leží na okrajích:** souběh dvou karet, soubory v přehledu třídy, nápověda ve chvíli, kdy
  deska něco přehrává.
- **Nejvíc hru brzdí to, co hráč nevidí.** Na telefonu zůstává Echo i s nápovědami pod obrazem, na školním počítači
  leží kvíz pod bublinou.
- **Všech šest vysokých nálezů je i ve vydané verzi 0.5 beta.** Finále je nepřineslo, jen některé zdědilo.

## 2. Šest vysokých nálezů

Všechny jsem po odbornících ověřil znovu, vlastním výpočtem, testem, měřením v prohlížeči nebo v kódu.

| Kód | Kde | Co se děje | Jak ověřeno | Oprava |
|---|---|---|---|---|
| KS-01 | celá hra | Dvě otevřené karty (nebo karta a nainstalovaná hra) si přepisují postup. Dohraná komnata zmizí. | kód: postup se čte jen při startu a ukládá celý, `progress.svelte.ts:86, 98` | před uložením sloučit s uloženým stavem, střední |
| KS-02 | IV-5, základní cesta | Po dotycích A, V, A, B je cíl „Zhasni A“ už splněný a hra to nepozná. Ukázka kroku mlčí, a přesto vezme pečeť. | zopakováno testem | třetímu cíli přidat A = 1 a pojistka v `checkGoal`, malá |
| KS-03 | přehled třídy | Dva naráz vybrané soubory stejného jména shodí celou tabulku. Stejně se jmenují soubory všech, kdo si nevyplnili jméno. | kód: `TeacherScreen.svelte:162`, klíč je název souboru | vlastní klíč, malá |
| HD-01 | telefon | Echo, nápovědy a vysvětlení chyb jsou pod obrazem: na výšku v 63 z 84 komnat, na šířku v 78. | změřeno: II-3, IV-3, V-2, F-1 na 360 × 740 | proužek Echa nad trámem, střední |
| HD-02 | počítač 1366 × 768 | Kvíz nebo tlačítko dál leží pod bublinou Echa. Ve 23 z 55 změřených komnat jsou zakryté všechny odpovědi, ve 44 tlačítko. | změřeno v F-1: tlačítko 736–780 px, bublina a trám od 632 px | v kvízu bublinu sbalit a otázku posunout do obrazu, malá |
| DD-01 | V-5, V-7 | Police s rychlou vlnou odmítne záznam 16 × 4, který je podle vzorkovací věty 4krát až 5krát věrnější než požadovaný 32 × 2. Popírá tím pravidlo z téže komnaty. | přepočítáno | losovat 9 nebo 10 kmitů, malá |

## 3. Na čem se shodli

- **F-3 si v pointě odporuje** (DD-04, HD-14, HD-23). Podle knihy je 00 rozkaz Ticho, Echo ale říká, že Srdci nikdo
  neporučil přestat. A rozkaz Znovu, který „Lumenitům chyběl“, stojí v jejich vlastní knize.
- **Patro V je na jednu hodinu moc dlouhé** (DD-10, HD-04, HD-18). Základní cesta má 61 úloh, ostatní patra 19 až 38.
  Karta pro učitele slibuje jednu hodinu, vychází spíš na dvě.
- **Kvízy ve V a ve Finále prozrazuje délka** (DD-03). Nejdelší odpověď je správná v 9 z 16 a ve 3 z 5 slovních
  otázek, v patrech I až IV jen ve 3 z 38.
- **Echo mluví ve špatnou chvíli** (HD-05, HD-06, KS-14). Další věty úvodu čekají na dotek a první tah je přepíše,
  takže v I-0 hráč mine i „Jsem Echo“. Ve 27 komnatách pak po poslední úloze mlčí a na obraze svítí stará chyba.
- **Finále předpokládá víc, než hráč základní cesty viděl** (DD-06, DD-07). Chybí připomenutí přetečení a toho, že
  Výluka funguje krystal po krystalu.

## 4. Doporučené balíky oprav

### Balík 1: chyby a viditelnost

Tohle bych opravil dřív, než hru uvidí další třída.

- **Šest vysokých nálezů** z kapitoly 2.
- **Data a učitel:** KS-04 (stejně pojmenovaný soubor nahradí jiného žáka), KS-05 (přetažená složka), KS-08 (jméno se
  po Escape neuloží), KS-11 (složka s daty žáků do `.gitignore`).
- **Nápověda, která bere pečeť neprávem:** KS-06 (během písně), KS-07 (podržené H).
- **Rozložení Finále:** HD-03 (tlačítko Udeř a Zpívej pod bublinou), KS-17 (se zklidněným pohybem píseň proletí).
- **Věcné chyby v textech:** DD-08 (512 000 : 4), DD-04 a HD-23 (pointa F-3), DD-12, DD-13, DD-14, HD-12 (rozpory
  příběhu), KS-12, KS-19.
- **Angličtina:** HD-27, KS-20 a tabulka drobností u didaktika.
- **Losy F-2:** HD-16. Ve čtyřech případech z deseti se prasklina prozradí sama, třeba „Zdvoj 0krát“.

### Balík 2: učení a hlas Echa

- **Echo:** HD-05 (úvod se posouvá sám, představení hned v I-0), HD-06 (závěrečné repliky do 27 komnat).
- **Moderní názvy ve V a ve Finále:** DD-02. Pravidlo plánu je chce v nápovědách, ve 100 nápovědách ale nejsou
  skoro žádné.
- **Kvízy:** DD-03 (délka odpovědí, s testem). **Anglické termíny oprav chyb:** DD-05 (error, detect, correct).
- **Finále pro základní cestu:** DD-06, DD-07, DD-16, HD-15 (past v F-0).
- **Učitel:** DD-10 (dvě hodiny na patro V), DD-11 (pracovní list).

### Balík 3: tempo a konec hry

Tady jde o vkus a rozsah, ne o chyby.

- **Zkrátit patro V:** HD-04, HD-18.
- **Konec:** HD-07 (třířádková píseň není konec), HD-08 (otázky před poslední úlohu), HD-09 (epilog na obrazovky),
  HD-11 (cesta zpátky k epilogu), HD-13 (EXIL a Zář), HD-10 (vzhled Srdce).
- **Telefon:** HD-20 (V-2 a F-1 na dvě obrazovky), KS-10 (točité kameny menší než prst).

### Může počkat

KS-09 (fokus v dialozích), KS-13 až KS-16, KS-18, KS-21 až KS-24 a zbylé nízké nálezy.

## 5. Co je potřeba rozhodnout

1. **Opravit nejdřív vydanou verzi?** Všech šest vysokých nálezů potkávají hráči už teď. Dají se vydat jako 0.5.1 bez
   Finále, nebo společně s ním v 0.6 beta.
2. **Zkracovat patro V, nebo jen přiznat dvě hodiny?** Didaktik chce navíc v bráně V-7 po chybné volbě další úlohu
   (DD-09), designér chce úloh méně (HD-04). Obojí najednou nejde.
3. **Jak má hra skončit?** Dnes se přijme i delší píseň a pak přijdou dvě otázky. Návrhy HD-07 a HD-08 mění rozhodnutí
   z [FINALE.md](FINALE.md), kap. 7.

## 6. Co zůstalo neprověřené

- Skutečný telefon, tablet, Safari, Firefox a čtečka obrazovky.
- Slabý školní počítač a zvuk poslechem.
- Finále ani patro V zatím nehrála třída. Odhady času jsou odhady.
- Angličtinu nečetl rodilý mluvčí ani skutečný nerodilý žák.
- Vlastním řešením je v prohlížeči dohraná jen část komnat, seznam je ve zprávě designéra. Ostatní prošly skriptem
  a čtením textů.
- Střední a nízké nálezy jsem ověřil namátkou (DD-02 až DD-08, DD-12, DD-13, HD-04, HD-06, HD-12, HD-16, KS-04
  až KS-07, KS-11, KS-12). U ostatních platí jistota, kterou uvádí jejich autor.

## 7. Stav oprav

Stav k 30. 12. 2026. Kapitoly 1 až 6 popisují hru před opravami a zůstávají beze změny.

**Ze 76 nálezů je 75 opravených a všechny opravy vyšly ve verzi 0.6 beta** spolu s Finále. Co se změnilo pro hráče
a pro učitele, je v [CHANGELOG.md](../CHANGELOG.md), rozhodnutí při opravách v [PATRO-V.md](PATRO-V.md), kap. 9, a ve
[FINALE.md](FINALE.md), kap. 7.

**HD-19 zůstává záměrně bez změny.** Návrh chtěl dát nejlehčí úlohu z Kříže hlídačů (V-9) do brány V-7. Brána ale
ověřuje, co hráč zná ze základní cesty, a hlídače potká až v Hlubších síních. Nová mechanika v bráně by navíc
prodloužila patro, které se kvůli HD-04 zkracovalo.

**Odpovědi na otázky z kapitoly 5:**

1. **Opravit nejdřív vydanou verzi?** Ne, verze 0.5.1 nevznikla. Všech šest vysokých nálezů je opravených společně
   s Finále v 0.6 beta.
2. **Zkracovat patro V, nebo přiznat dvě hodiny?** Obojí. Základní cesta má 48 úloh místo 61 a 11 otázek místo 14
   a karta pro učitele počítá se dvěma vyučovacími hodinami (V-0 až V-3 a V-4 až V-7). Další úlohu po chybném
   rozhodnutí (DD-09) brány V-7 a V-15 přidají, ale jen tomu, kdo chyboval, takže patro ostatním neprodlouží.
3. **Jak má hra skončit?** Vlastní píseň je poslední tah hry: otázky jsou před ní a hned po ní přijde epilog. Delší
   píseň Srdce přijme, Echo naznačí, že jde kratší, a hráč si vybere, jestli ji zkrátí. Epilog má tři krátké obrazovky
   a z mapy se k němu dá vrátit. Původní rozhodnutí tím mění [FINALE.md](FINALE.md), kap. 7.

**Co zůstává neověřené** (opravy jsou zkontrolované testy, čtením a v prohlížeči Edge bez okna):

- zvuk poslechem,
- skutečný telefon a tablet,
- Safari a Firefox,
- čtečka obrazovky,
- slabý školní počítač,
- tisk shrnutí a pracovních listů na papír,
- hodina se třídou: patro V a Finále žáci ještě nehráli a časy jsou odhady,
- angličtina očima rodilého mluvčího.
