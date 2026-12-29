# Finále: Srdce Observatoře

**Stav:** návrh i rozhodnutí v kap. 6 schválil autor 29. 12. 2026 a tentýž den je Finále postavené, česky
i anglicky, ve větvi `finale`. Pak prošlo recenzí celé hry a vychází v 0.6 beta. Kapitoly 1 až 6 jsou
původní návrh. Co se upřesnilo při stavbě a co se změnilo po recenzi, je v kap. 7 a platí před návrhem.
Rozvíjí osnovu z docs/PLAN.md (kap. 6, Finále).

## 1. O co jde

Hra končí otázkou, proč se Srdce zastavilo. V-7 odpověděla napůl: nerozbilo se, jen mu došla píseň.
Finále tu píseň nechá hráče napsat. Píseň je program, jeden řádek je jeden rozkaz a rozkaz je jedna
oktáva. Hráč si má odnést tři věci:

- **Rozkaz je jen další dohoda.** Tatáž oktáva je podle dohody číslo, znak, nebo pokyn, co má stroj udělat.
- **Program je posloupnost rozkazů a záleží na pořadí.** Stroj mezi nimi drží hodnotu, a tak může začít
  tam, kde skončil.
- **Program, který se umí vrátit, nemusí nikdy skončit.** Rozkaz Znovu Lumenité měli v knize, jen ho do poslední
  písně nikdo nenapsal.

**Proč se Srdce zastavilo:** došlo na prázdnou polici a přečetlo ji jako každou jinou. Prázdná police je oktáva 00,
samý stín, a ta je v řeči Srdce rozkaz Ticho. Nikdo ho nenapsal, a přesto ho Srdce poslechlo. Procesor totiž
vždycky něco přečte, „nic“ v paměti není. Navazuje to na I-1 („I ticho je zpráva“) i na první slova Echa („Ticho.
Věky ticha.“).

**Závěrečná pointa:** nejkratší píseň, která nikdy neskončí a střídá samé světlo a samý stín, má dva řádky:
`5F 61`. Výpočtem ověřeno, že je mezi dvouřádkovými jediná. Hra o světle a stínu tak končí dvěma
oktávami, které hráč napíše vlastní rukou.

## 2. Srdce a jeho rozkazy

Srdce má čtyři krystaly, takže drží číslo 0 až 15. Hráč základní cesty víc nepotřebuje. Tlačítko **Úder**
provede jeden řádek, **Zpívej** pustí celou píseň. Co se nevejde, přeteče jako v nádobě z II-5.

| Oktáva | Rozkaz | Co udělá | Odkud to hráč zná |
|---|---|---|---|
| 00 | Ticho | píseň končí | I-1, V-7 |
| 1n | Vlož n | Srdce drží n | nové |
| 2n | Přičti n | sčítačka | II-4, IV-3 |
| 3n | Zdvoj n-krát | posun vlevo | II-6 |
| 4n | Rozpul n-krát | posun vpravo | II-6 |
| 5n | Výluka n | převrátí krystaly podle n | III-4 |
| 6n | Znovu od řádku n | píseň pokračuje řádkem n | odkaz jako v knize, V-14 |

Levý glyf vybere stroj, pravý mu dá číslo. Výběr dělá výhybka a rozdělovač z IV-5 a IV-6, hráč je tu vidí
při práci. Finále nepotřebuje nic z Hlubších síní.

Deska má tři části, na telefonu pod sebou:

```
   PÍSEŇ                    SRDCE                 PO ÚDERECH
 1  1 3  Vlož 3          ◆ ◇ ◆ ◇               3
 2  3 1  Zdvoj 1    ▸    8 4 2 1   = 10        3 6
 3  2 4  Přičti 4        [ Úder ] [ Zpívej ]   3 6 10
```

Každá hodnota má i svůj tón, takže píseň je slyšet. Zvuk nikdy nenese informaci navíc.

## 3. Komnaty

Finále je krátké patro o čtyřech komnatách, dohromady asi 25 až 35 minut (odhad bez měření), tedy jedna
hodina. Otevře se po bráně V-7, Hlubší síně nemá.

| # | Název | Nové | Rozhodnutí hráče |
|---|---|---|---|
| F-0 | První úder | stroj drží hodnotu | který řádek má zaznít první |
| F-1 | Rozkaz | instrukce: kód operace a číslo | kterým rozkazem k cíli |
| F-2 | Píseň | program, pořadí, hledání chyby | co vybrat, jak seřadit, co zkrátit |
| F-3 | Zpěv Srdce | návrat na dřívější řádek, smyčka | kam se vrátit, vlastní píseň |

### F-1 Rozkaz
1. **Čtení:** svítí oktáva a Srdce něco drží. Hráč na kotouči tipne, co bude držet po úderu (drží 6, rozkaz 25,
   bude 11).
2. **Zápis:** Srdce drží 5 a má držet 10. Hráč rozsvítí oktávu, která to udělá, a pak najde další dvě jiné.
   Řešení jsou právě čtyři, každé jiným strojem: `1A` Vlož A, `25` Přičti 5, `31` Zdvoj, `5F` Výluka F.
- **Aha:** ke stejnému výsledku vede víc rozkazů.
- **Kvíz:** co znamená oktáva 0011 0001 (podle dohody 49, znak 1, nebo Zdvoj); co je v rozkazu levý glyf.
- **Kodex:** Rozkaz → Instrukce (operační kód a operand).

### F-2 Píseň
1. **Pořadí:** tytéž tři řádky, Vlož 3, Zdvoj a Přičti 1, dají 7, nebo 8. Hráč je seřadí nejdřív na jedno, pak
   na druhé číslo. Obě řešení jsou jediná.
2. **Výběr:** z pěti karet (Vlož 3, Přičti 3, Zdvoj, Rozpul, Výluka F) složit čtyřřádkovou píseň na 7. Řešení je
   jediné: 3, 12, 15, 7.
3. **Falešný tón:** píseň dává jiné číslo, než má. Hráč ji projde po úderech, najde řádek, od kterého se
   rozchází s předpisem, a opraví ho.
4. **Zkrátit:** čtyřikrát Přičti 3 jedním řádkem, který vyjde stejně pro každý začátek. Vlož C nestačí, protože
   funguje jen od nuly. Řešení je jediné, Přičti C.
- **Kvíz:** co drží Srdce po třech řádcích (losované); proč na pořadí záleží.
- **Kodex:** Píseň → Program (instrukce v paměti za sebou).

### F-3 Zpěv Srdce
1. **Poslední píseň Lumenitů:** 1, 2, 4, 8 a pak 00. Hráč ji nechá zaznít a určí, proč Srdce utichlo.
2. **Znovu:** místo Ticha dá návrat. Od řádku 1 zní 1, 2, 4, 8 pořád dokola. Od kteréhokoli jiného řádku světlo
   přeteče a Srdce drží navždy nulu, takže záleží, kam se vrátí.
3. **Vlastní píseň:** co nejkratší, která nikdy neskončí a střídá samé světlo a samý stín. Jediné dvouřádkové
   řešení je `5F 61`. Delší píseň se přijme také, pečeť přesnosti chce dva řádky.
- **Kvíz:** co udělá píseň Přičti 3, Znovu od 1 (projde všech 16 kombinací čtyř krystalů a začne znovu); co je program.
- **Kodex:** Srdce Observatoře → Procesor (paměť, stroj na počítání, řadič a hodiny).
- **Potom volná hra:** hráč skládá vlastní písně a vidí, kolik mají oktáv.

**Epilog** nahradí dnešní závěrečnou kartu. Srdce tluče hráčovu píseň, rozsvítí se všechna patra a Echo řekne,
že Lumenité nezmizeli: jejich věda jen změnila jména. Krystal je bit, runa hradlo, Srdce procesor a hráč ho
nosí v kapse. Vedle glyfu se ukáže obraz skutečného čipu. Pod tím zůstane souhrn pečetí a zákonů.

## 4. První komnata podrobně: F-0 První úder

Nultá komnata ukáže nápad patra dotykem, bez kvízu a bez záznamu Kodexu. Tady: **Srdce drží hodnotu
i mezi údery.** Zároveň dá hráčům základní cesty první setkání s pamětí, která je jinak jen v Hlubších síních.

Na desce jsou čtyři krystaly s vahami, číslo, které váží, a řádky písně. Dotek řádku je jeho úder. Zpívej
ani oktávy tu ještě nejsou.

| Úloha | Zadání | Řádky | Cesta | Ideál |
|---|---|---|---|---|
| 1 | Srdce má jediný řádek. Udeř a sleduj, co bude držet. | Přičti 3 | 0 → 3 | 1 |
| 2 | Tentýž řádek. Ať Srdce drží 9. | Přičti 3 | 3 → 6 → 9 | 2 |
| 3 | Teď jsou řádky dva. Srdce drží 4, má držet 14. | Přičti 3, Zdvoj | 4 → 7 → 14 | 2 |

Třetí úloha je past na pořadí: kdo nejdřív zdvojí, má 8 a pak 11. Nejkratší cesta je jediná, ale zablokovat se
nedá, ke 14 se dojde z každé hodnoty nejvýš pěti údery.

- **Úvod Echa:** „Srdce Observatoře. Čtyři krystaly a jediný řádek písně.“ „Udeř.“
- **Po úloze 1:** „Tři. A drží je dál, i když je ticho.“
- **Po úloze 2:** „Řádek byl pořád stejný. Srdce ale začíná tam, kde skončilo.“
- **Závěr:** „Srdce si pamatuje, co drží. Proto má smysl, co zazní první a co potom.“
- **Pečeť přesnosti:** „Ani jeden úder navíc.“
- **Náznak:** Sleduj číslo pod krystaly před úderem a po něm.
- **Strategie:** Jdi od cíle zpátky: ze kterého čísla se na 14 dostaneš jedním úderem?
- **Ukázka kroku:** „Srdce drží 4. Čtrnáct je dvakrát 7 a 4 + 3 je 7. Udeř zvýrazněný řádek Přičti 3.“ Další řádek
  až na další stisk.
- **Čtečka:** po úderu „Přičti 3. Srdce drží 7: stín, světlo, světlo, světlo.“
- **Volná hra:** oba řádky dál fungují, nic se nepočítá.

## 5. Co z toho plyne pro kód

- **Nový archetyp Zpěv** (`song`): jádro s rozkazy a údery, herní třída, deska, obsluha, věty, hráč pro testy.
  F-0 a F-2 až F-3 stojí na něm, čtení a zápis v F-1 mohou využít Nápis s oktávou.
- **Smyčka se pozná výpočtem.** Srdce má jen 16 hodnot a píseň nejvýš 5 řádků, takže po 80 úderech je jisté,
  jestli skončí. Hra se tedy nikdy nezasekne.
- **Krátké patro v datech:** patro F s komnatami F-0 až F-3, bránou je F-3. Dnes je na několika místech
  napevno brána 7 a Hlubší síně 8 až 15: `levels.ts`, mapa, shrnutí a pracovní list, přehled třídy, testy.
- **Glyf patra:** základ 80, uprostřed nový znak (srdce).
- **Rozvržení postupu 7**, aby starší verze soubor odmítla a komnaty F nezahodila. Dosavadní postup zůstane.
- **Učitel:** cíl „program jako posloupnost bitů“ pokryje poprvé základní cesta (F-1 až F-3).
- **Angličtina hned se stavbou:** song, line, beat, „Silence“, „Again from line n“.

Etapy: 1) archetyp a F-0, 2) F-1 a F-2, 3) F-3 a epilog, 4) kontrola, dokumentace a vydání.

## 6. Rozhodnutí (všechna podle doporučení)

1. **Rozsah.** Osnova počítala s jedinou komnatou. Doporučuji čtyři: program, pořadí, chyba a smyčka se do
   jedné nevejdou, aniž by je Echo jen odvykládalo. Podmínky (když, tak) nechávám na pozdější „Zpěvy Srdce“
   z PLAN kap. 16.
2. **Návrat na řádek (smyčka).** V osnově není. Doporučuji ho přidat, protože vysvětlí, proč Srdce utichlo,
   a dá hře konec.
3. **Příběh.** Prázdná police 00 jako Ticho a dvouřádkový závěr `5F 61`.
4. **Paměť ve F-0.** Hráč zjistí, že Srdce drží hodnotu, ne jak to dělá. Na ozvěny z IV-8 Echo jen odkáže.
5. **Obraz čipu v epilogu.** Doporučuji vlastní kresbu ve stylu hry: nepotřebuje cizí licenci a nezvětší hru.
   Osnova chtěla fotku.
6. **Zkouška zasvěcení** (deset úloh na začátku a na konci hry). Měla přijít s patrem V a ve hře není.
   Doporučuji ji oddělit od Finále: vstupní test má smysl jen pro třídy, které teprve začnou.
7. **Číslo verze.** S Finále je hra poprvé celá od začátku do konce. Doporučuji 0.6 beta a 1.0 až po hodině
   se třídou.

## 7. Co se rozhodlo při stavbě

- **Všechny čtyři komnaty stojí na Zpěvu.** Nápis v F-1 nebylo potřeba půjčovat: čtení rozkazu má
  vlastní úlohu s kotoučem 0 až 15 a zápis osm krystalů ve dvou čtveřicích („co udělat“, „s jakým číslem“).
- **Kniha rozkazů** leží vedle desky a neprozradí víc, než hráč zná. Do F-3 v ní chybí Ticho a Znovu
  a prázdná oktáva se jmenuje jen „samý stín“, ať si pointu F-3 najde hráč sám. Na začátku F-3 kniha přizná, že
  má poslední list slepený, a po první úloze se list otevře.
- **Návrat nezní.** Řádek `6n` je úder bez tónu, v melodii je to šipka. Proto `5F 61` opravdu střídá 15 a 0.
  `65` na pátém řádku je smyčka, ve které nic nezní: hra ji pozná a řekne, proč to nestačí.
- **Píseň zní v čase** a výsledek přijde, až dozní. Smyčka zahraje jedno kolo navíc, ať je návrat slyšet.
- **Oprava písně (F-2) je jediný převrácený krystal**, navazuje na V-7. Projde ale každý rozkaz, který dá
  předepsaný tón.
- **Délka vlastní písně:** každý řádek nad dva stojí krok navíc, takže delší píseň projde bez pečeti přesnosti
  (jak se k ní hráč rozhodne, viz níž). Nejvíc má pět řádků, ve volné hře osm.
- **Losuje F-1 a F-2.** F-0 a F-3 jsou pevné, protože jejich čísla nese příběh.
- **Epilog** (`ui/song/Epilogue.svelte`) zpívá píseň, kterou hráč v F-3 opravdu napsal, a nahradil závěrečnou
  kartu prototypu. Čip je vlastní kresba.

### Co se změnilo po recenzi

Kódy DD, HD a KS jsou nálezy z [RECENZE-CELA-HRA.md](RECENZE-CELA-HRA.md).

- **Pointa F-3 je jedna** (DD-04, HD-14, HD-23): 00 je rozkaz Ticho, který nikdo nenapsal. Říká to Echo, možnost,
  ukázka kroku i Kodex. Mezi možnostmi je omyl „na páté polici nic není“, takže se opravdu vybírá, a pátý řádek je
  do prvního zpěvu pod prachem. Když píseň dozní, svítí řádek, na kterém Srdce přestalo.
- **F-3 má dvě části** (HD-08): 1. proč Srdce utichlo a návrat, s kvízem, 2. vlastní píseň bez kvízu. Vlastní píseň
  je tak poslední tah hry a kvíz neprozradí `5F 61`. Vítězná deska po F-3 není, přijde rovnou epilog.
- **Delší píseň je první krok, ne konec** (HD-07): Srdce ji přijme, Echo naznačí, že jde kratší, a hráč si vybere
  Zkusit kratší, nebo Nechat takhle. Hledání nic nestojí: kdo skončí u dvou řádků, má pečeť přesnosti, i když
  začal u tří. Kdo tři nechá, zaplatí krok za řádek navíc jako dřív.
- **Epilog jsou tři krátké obrazovky** (HD-09, HD-13, HD-24): Srdce s věží o šesti patrech, slova Lumenitů a dnešní
  jména, poslední věta Echa s pečetěmi a připomínkou uložení. Souhrn pater s tiskem je za odkazem a základní cestu
  ukazuje jako celou, Hlubší síně zvlášť. Kdo dohrál III-13, dostane větu o EXILu, po V-15 větu o Záři.
- **Cesta zpátky** (HD-11): píseň se ukládá do postupu (`progress.song`), na mapě Finále za ní vede uzel „Srdce
  zpívá“ a titul po dohrání říká jinou větu. Patro se všemi pečetěmi má na mapě zlatý rám a větu Echa (HD-29).
- **Srdce je kruhový stroj** (HD-10): osm čelistí kolem čtyř krystalů se s úderem sevře a s každou dohranou komnatou
  Finále se dvě rozsvítí. Velikost řídí proměnná `--heart` podle výšky okna.
- **Rozložení** (HD-03, HD-20): na počítači tři sloupce, čtveřice vedle sebe, kotouč s tlačítkem mezi oktávou
  a knihou. Na telefonu na výšku je v F-1 naráz číslo Srdce, rozkaz, kotouč i Udeř. Co se po dozpívání objeví pod
  trámem (možnosti v F-3, volba u delší písně), k tomu se stránka posune sama.
- **F-0, třetí úloha** (HD-15) je teď Přičti 3 a Rozpul ze 7 na 5. Se Zdvoj vedla ze špatného pořadí krátká oklika
  vždycky: 2 · (s + a) je totéž co 2 · s + a + a. S Rozpul stojí špatný začátek ještě čtyři údery, uvíznout nejde a po
  delší cestě Echo řekne, že stačí dva.
- **F-1** (DD-06, DD-07, DD-16): poslední čtení, Zdvoj, vždycky přeteče a kniha má řádek „Co se nevejde, přeteče.“
  Po Výluce Echo řekne, že jde krystal po krystalu, a los hlídá, aby nevyšla stejně jako součet. „Zdvoj 2krát“
  čtené jako krát 2 a Výluka počítaná jako sčítání mají vlastní hlášku. Strážce schodů se ptá vždycky na Výluku.
- **F-2** (HD-16, DD-14): prasklý rozkaz vypadá rozumně (posun 1 až 3, číslo aspoň 1), dřív se ve čtyřech losech
  z deseti prozradil sám. Půlení má vlastní nápovědu s čísly, ze kterých něco zbude.
- **Hlášky a tempo** (KS-12, KS-17): hláška ukáže na řádek, na kterém píseň opravdu skončila, i po skoku, a `01` až
  `0F` má ve F-3 vlastní větu. Se zklidněným pohybem zní píseň stejně rychle, vypne se jen stah Srdce.
- **Moderní jména** (DD-02) zazní i mimo Kodex: rozkaz (instrukce), operační kód, píseň jako program, registr,
  ladění, skok a smyčka. V kvízech není správná odpověď nejdelší v žádné z pěti slovních otázek (DD-03).

**Neověřeno:** Finále nehrála třída, délka 25 až 35 minut je pořád odhad, tóny nikdo neposlouchal na školních
počítačích a rozložení je změřené jen v bezhlavém prohlížeči, ne na skutečném telefonu.
