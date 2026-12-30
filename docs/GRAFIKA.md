# Grafická revize a návrh úprav

**Stav:** návrh z 30. 12. 2026 k verzi 0.6 beta (`09fcb29`). Autor tentýž den vybral všechno kromě G-19 (výsledek s jedním
hlavním tlačítkem) a úpravy jsou ve hře od verze 0.7 beta. Kapitoly 1 až 7 jsou původní návrh. Co se při stavbě
upřesnilo, je v kap. 8 a platí před návrhem.

**Jak vznikl.** Grafik prošel snímky všech komnat a obrazovek a všech 84 komnat proměřil na 1366 × 650 a na telefonu 390 × 844
(rozložení, velikost písma po zmenšení desky, kontrast proti skutečně vykreslenému pozadí). Návrhy vyzkoušel na sestavené hře
přes přidané styly. Hlavní čísla (G-01 až G-03, G-07, G-09, G-12) pak přeměřil nezávisle druhý skript a doplnil G-24 a G-25.
Nevyzkoušené zůstávají G-22 a G-23, G-21 je vyzkoušené jen zčásti.

> Zkušební styly jsou v [grafika/css](grafika/css), skripty ukázek v [grafika/js](grafika/js) a kreslené výjevy pater
> v [grafika/obrazky](grafika/obrazky). Styly mají `!important` a přebíjejí komponenty: do hry patří hodnoty z nich, ne soubory
> samotné. Snímky před a po jsou kvůli velikosti mimo repozitář.

---

## 1. Celkový dojem

Hra má vlastní tvář a drží ji od titulu po epilog. Nejsilnější je krystal na podstavci (tvar, jas i číslice říkají totéž),
rozdíl kámen = Lumenité a pergamen = dnešek, a zdrženlivé světlo. Tohle se nesmí pokazit.

Nejvíc ji brzdí tři věci. **Za prvé tlumí to hlavní a zvýrazňuje vedlejší:** číslo, které oltář žádá, je ztmavené (2,95 : 1), zatímco
prázdný zápisník a zlaté glyfy v pozadí svítí. **Za druhé všechna patra vypadají stejně:** 84 komnat má jednu hnědou zeď, takže Zahrada není
zahrada a voda pod Předsíní nehučí. **Za třetí patro V vypadlo z rodiny:** jeho desky visí na holé zdi, hlídači nemají krystaly, ale
kostky, a nápověda tam má jinou barvu než ve zbytku hry. Většina oprav je jen CSS.

---

## 2. Nálezy a návrhy

### A. Chyby (něco je špatně)

#### G-01 Číslo na kole oltáře je zakryté tmavým prstencem
- **Kde:** všechna kola „Požadovaná váha“, „Oltář žádá“, „Brána žádá“ (I-4, I-7, I-8, II-6, II-9…) · `src/ui/Disc.svelte:126` a `:171`
- **Teď:** ozubený prstenec (`.disc-ring .rim`, výplň `rgba(30,22,14,.55)`) je plný kruh a leží **nad** číslem, protože `.disc-face` nemá
  `position`. Zlato `#f2c14e` se tak vykreslí jako `#7b6534`. Změřený kontrast **2,95 : 1**, má být přes 9 : 1. Je to nejdůležitější číslo úlohy.
- **Návrh:** `.disc-face { position: relative; z-index: 1; }`. Nic víc.
- **Přínos velký · pracnost malá · riziko žádné** · `css/kolo.css`

#### G-02 Zadání stojí přímo na spárách zdi a na svítících glyfech
- **Kde:** všechny komnaty · `.task-text` (např. `src/ui/altar/Altar.svelte:295`, `mosaic/Mosaic.svelte`, `gate/Gate.svelte`), `src/ui/Background.svelte:238`
- **Teď:** v dohraném patře zasahuje svítící glyf kola do textu zadání v **66 z 84** komnat na počítači (kontrolní měření: 64); hezky je to vidět v I-4, V-9 a V-14.
  Vodorovná spára zdiva prochází textem v 15 komnatách na počítači a ve 36 na telefonu. Plán přitom v kap. 8.3 říká, že text nikdy nestojí na rušné textuře.
  Ozdoba navíc svítí víc než zadání a sílí s každou hotovou komnatou.
- **Návrh:** zadání do vytesané prohlubně, stejné, jakou už má „Tvé světlo váží“: `background: rgba(14,10,6,.6)`, `padding: 5px 22px 6px`,
  `border-radius: 6px`, vnitřní stín, barva `--text` místo `--text-muted`, `max-width: calc(46rem + 44px)`. Glyfy na kole ztlumit
  z `rgba(242,193,78,.62)` na `.30` a zrušit jejich `drop-shadow`. Postup z nich pořád jde poznat.
- **Přínos velký · pracnost malá · riziko:** zadání je o 11 px vyšší. Spolu s G-03 to v IV-12 znamená 9 px pod trámem. IV-13 a IV-15 se nevejdou už dnes
  (stránka je o 60 a 104 px delší než okno), tam prohlubeň stáhnout na `padding: 1px 22px`.
- `css/klid.css`

#### G-03 Popisky na deskách strojů mají 7,7 až 9,8 px, i když je kolem místo
- **Kde:** patro IV na 1366 × 650 (i na telefonu), nejvíc IV-0, IV-1, IV-12 až IV-15 · `src/ui/machine/Workshop.svelte:447`, `MachineBoard.svelte:103`, `:623`, `:632`
- **Teď:** deska si pro zbytek komnaty odečítá 330 px výšky, takže spadne na nejmenší měřítko 0,7. Čísla kamenů mají **7,7 px**, jména run
  **8,3 px**, váhy a nuly 9,8 px. V IV-0 přitom pod deskou zbývá 72 px. Písmo pod 10,4 px má 16 komnat: celé patro IV kromě IV-4 a navíc III-14. Kontrola v `docs/TYPOGRAFIE.md` přitom hledala všechno pod 10,5 px.
- **Návrh:** od 900 px šířky `--bench-reserve: calc(268px + var(--under))` a popisky proti zmenšení vyrovnat:
  `font-size: max(12px, calc(11.5px / var(--k)))`, kolíky a točité kameny `11px / var(--k)`, čísla kamenů `10.5px / var(--k)`.
  V IV-0 pak mají jména run 11,5 px.
- **Přínos velký · pracnost malá · riziko:** v nejhustší desce IV-13 se číslo kamene (k3, k4) dotkne znaku runy a v IV-12 se jméno Obraceč dotkne točitého kamene. Tam posunout `.no` o 3 px do rohu a jména run stáhnout na 10,5 px.
  Překryvy prvků a popisků hlídá `src/ui/machine/layout.test.ts`, po zvětšení písma ho projít.
- `css/stroje.css`

#### G-04 Lampa svítí dřív, než k ní dojde světlo
- **Kde:** Brána a Dílna (patra III a IV) · `src/ui/gate/Board.svelte:329`, `:570` · `src/ui/machine/MachineBoard.svelte:484` až `:493`
- **Teď:** po doteku se všechny vodiče rozsvěcují najednou (přechod barvy 240 ms) a lampa svítí **hned v prvním snímku**, protože přechod pozadí
  s `radial-gradient` prohlížeč neumí. Následek tedy předběhne příčinu. IV-5 přitom hráči říká „Sleduj, kterou cestou teče světlo“ a plán v kap. 7.4 slibuje, že „světlo proteče vodiči“.
- **Návrh:** světlo nechat téct: cesty vodičů už začínají u zdroje, stačí `pathLength="100"`, `stroke-dasharray: 100` a `stroke-dashoffset` 100 → 0
  za **160 ms** lineárně, zpoždění **90 ms × vrstva obvodu** (nejvýš 4 vrstvy, celkem do 520 ms). Lampa se rozsvítí animací se stejným zpožděním. Stav hry se mění
  okamžitě, čeká jen kresba, takže vstup nic neblokuje. Při `reducedMotion` se ukáže rovnou výsledek (pravidlo v `app.css` to udělá samo).
- **Přínos velký** (vzhled tu učí) **· pracnost střední** (vrstvu dodá `settle`) **· riziko malé:** při rychlém klikání zkontrolovat, že se animace nehromadí.
- `css/tok.css`

#### G-05 Zamčené komnaty a drobné popisky na kameni jsou pod 4,5 : 1
- **Kde:** mapa · `src/ui/screens/MapScreen.svelte:698` a `:545`; štítky na kamenných deskách · `src/ui/altar/Altar.svelte:317`
- **Teď:** `opacity: .6` dá názvu zamčené komnaty **3,9 : 1**, kódu 2,8 : 1, větě „otevře se po bráně patra“ 2,7 : 1 a zamčené záložce 2,4 : 1. Norma vypnuté prvky omlouvá,
  jenže tohle je informace, co hráče čeká. Popisky „Stěna“, „Krystaly“, „Poutníci“ (12 px) mají na světlých místech kamene 4,1 : 1.
- **Návrh:** místo průhlednosti barva: název `#4a3a26` (8 : 1), kód a věta `--ink-muted` (6,2 : 1), zamčená záložka plná barva a čárkovaný rámeček. Že je zamčeno, dál říká zámek a prázdné pečetě.
  Štítky na kameni na `#ece2ce`, tedy na stejný `--label`, který už mají desky Dílny a Brány.
- **Přínos střední · pracnost malá · riziko žádné** · `css/zamcene.css`

#### G-06 Nápověda je v patře V a ve Finále zlatá, jinde zelená
- **Kde:** `healer/HealCell.svelte:97`, `healer/Healer.svelte:312`, `mosaic/{Choice,DrawGrid,Levels,Mixer,Shelf,Stepper,Tree,Walk}.svelte`, `song/{Lines,Song}.svelte`
- **Teď:** v patrech I až IV ukazuje krok zelený prstenec a zelené je i Echo v tónu nápovědy (`Crystal.svelte` to má v komentáři jako pravidlo celé hry).
  V patře V a ve Finále je rámeček zlatý až bílý, takže splývá s výběrem a s „tady stojíš“. Ve V-14 mají obě police skoro stejný rámeček a jen jedna je nápověda.
- **Návrh:** všude `outline: 3px solid var(--ok); outline-offset: 3px` (v mřížce V-4 `1px` a `z-index: 2`) a společná třída, ať se to znovu nerozejde. Zlatá zůstane pro „vybráno“.
- **Přínos střední · pracnost malá · riziko žádné** · `css/napoveda.css`

#### G-07 Název komnaty je 77 px vlevo od středu
- **Kde:** hlavička komnaty a mapy · `src/ui/screens/Level.svelte:1013`, `MapScreen.svelte:344`
- **Teď:** název se centruje mezi šipkou (44 px) a skupinou nástrojů (asi 190 px). Ve všech 84 komnatách je na 1366 px o **77 px** mimo osu, na které stojí kolo, zadání i deska. Schody to mají správně.
- **Návrh:** od 920 px `.topbar { display: grid; grid-template-columns: 1fr minmax(0, auto) 1fr }` a nástroje `justify-self: end`. Na telefonu (27 px) nechat, dlouhé názvy tam místo potřebují.
- **Přínos střední · pracnost malá · riziko:** ověřit nejdelší anglický název na 920 až 1000 px · `css/hlavicka.css`

#### G-08 Titul se na školní obrazovce nevejde
- **Kde:** 1366 × 650 · `src/ui/screens/Title.svelte:157`, `:198`, `:227`
- **Teď:** pod okrajem zůstane celá patička, tedy i Nastavení a verze. V angličtině po dohrání má text tři řádky a tlačítko „Load progress from a file“ leží až na hraně okna. Na 1920 je naopak znak pořád 220 px a střed působí prázdně.
- **Návrh:** do výšky 760 px znak 156 px, okraje `12px 16px 84px`, mezery 8 px, text do 46rem. Od 1600 × 860 znak 290 px, logo 7.4rem, text 1.5rem, větší hlavní tlačítko a pochodně 96 px.
- **Přínos střední · pracnost malá · riziko žádné** · `css/titul.css`

#### G-09 Svítící krystal zaměstnává počítač, i když se nic neděje
- **Kde:** `src/ui/Crystal.svelte:281` (dva `drop-shadow`), `:204`, `:276`, `:401`; úsporná grafika `src/app.css:515`
- **Teď:** krystal se vznáší **uvnitř** SVG, na kterém visí filtr, takže se záře přepočítává v každém snímku. V klidu, při procesoru zpomaleném 6×, žere hlavní vlákno
  **37 %** (I-13, čtyři světla) a **43 %** (II-11, pět). V úsporné grafice je to 27 a 25 %.
- **Návrh:** filtr zrušit, záři nechat na `.halo` (silnější přechod `rgba(255,214,130,.62)` 18 % → `.26` 38 % → 0 v 66 %) a vznášet celý obrázek přes `transform`. Změřeno: **19 %** v obou komnatách, vzhled skoro stejný. Kontrolní měření: ze 46 na 26 % a z 51 na 27 %, úsporná grafika
  21 a 26 %. Běžná grafika by tedy zatěžovala počítač zhruba jako dnes úsporná.
  Měkký okraj paprsku z podstavce udělat přechodem, ne `blur`.
- **Přínos střední** (na slabém Chromebooku velký) **· pracnost malá · riziko:** při zasunutí krystalu se smí hýbat jen kámen, ne podstavec; zkontrolovat ořez lůžka
- `css/vykon.css`

#### G-10 V epilogu leží váhy 8 a 1 na zlatém prstenci Srdce
- **Kde:** epilog, první obrazovka · `src/ui/song/Heart.svelte:148`. V F-1 a F-2 se prstence skoro dotýkají.
- **Návrh:** `.inside { bottom: calc(var(--s) * .045) }` a mezera krystalů `calc(var(--s) * .016)`.
- **Přínos malý · pracnost malá · riziko žádné** · `css/drobne.css`

#### G-24 Přehled třídy schovává poslední sloupce
- **Kde:** učitelský režim · `src/ui/screens/TeacherScreen.svelte:257`
- **Teď:** obrazovka má nejvýš 1080 px, takže na tabulky zbývá 984 px. Tabulka studentů má 1152 až 1164 px a tabulka komnat 1020 px (anglicky obě 1114 px).
  „Ukázky kroku“, „Strážce schodů“ a „Ø chyb v kvízu“ tak leží za okrajem, a to i na monitoru 1920 px, kde je místa dost.
- **Návrh:** `max-width: 1280px`. Obě tabulky se pak vejdou celé, česky i anglicky, od okna 1280 px. Na užším displeji se dál posouvají.
- **Přínos střední** (pro učitele velký) **· pracnost malá · riziko malé:** víc než čtyři žáky a dlouhá jména ověřit při stavbě · `css/prehled.css`

#### G-25 Správná odpověď v kvízu se pozná jen barvou
- **Kde:** všechny kvízy · `src/ui/altar/Quiz.svelte:150`
- **Teď:** po zásahu napoprvé dostane správná odpověď zelený rámeček a písmo, ostatní zůstanou beze změny. Špatná odpověď je přeškrtnutá, správná vlastní znak nemá.
  Kap. 10 plánu přitom říká, že informaci nikdy nenese jen barva.
- **Návrh:** fajfka ✓ za odpovědí (je ve výřezu Svetlo Logika). Čtečka už dnes slyší „(správně)“.
- **Přínos malý · pracnost malá · riziko žádné** · `css/kviz.css`

### B. Vylepšení (šlo by to líp)

#### G-11 Každé patro dostane vlastní kámen, světlo a pilíře
- **Kde:** pozadí všech obrazovek · `src/ui/Background.svelte`
- **Teď:** jedna zeď pro celou hru. Od I-0 po F-3 se mění jen název nahoře, po krajích je na 1366 px 110 px a na 1920 px 386 px prázdné zdi.
- **Návrh:** `data-floor` na `.bg` a tři věci: odstín zdi, barva bočního světla a vytesaný pilíř s motivem patra **mimo** herní sloupec. Hodnoty jsou v kapitole 3. Zlato, krystaly, desky i pergamen zůstávají stejné.
- **Přínos velký · pracnost střední · riziko:** pilíře jen od 1280 px, na telefonu nese patro jen barva. Jas zdi zůstává ve stejném rozmezí (dnes 0,023 až 0,033, po úpravě 0,023 až 0,034), obrys zhasnutého krystalu má dál kolem 4 : 1.
- `css/patra.css` (14 kB i s kresbami)

#### G-12 Mapa patra na jednu obrazovku
- **Kde:** `src/ui/screens/MapScreen.svelte:569`, `:580`, `:747`
- **Teď:** mapa je svislý seznam vysoký **1631 px**. Razítko „Vstoupit“ u sedmé komnaty (II-6) leží na y = **870**, tedy mimo okno 650 i 768 px, a stránka vždy začíná nahoře (`nav.svelte.ts:45`). Pravá půlka listu je přitom prázdná.
- **Návrh:** od 1000 px se trasa vine po pergamenu: pět medailonů doprava, ohyb, zbytek zpátky doleva a na konci schody. Hlava patra na jeden řádek, Hlubší síně ve čtyřech sloupcích. Výška **677 px**, razítko na y = 341. Pořadí v kódu i pro Tab se nemění.
- **Přínos velký · pracnost střední** (jen CSS, ale hodně stavů) **· riziko:** anglické názvy se lámou, stránka má 710 až 762 px; nic nepřetéká. Od 1600 px medailony a písmo zvětšit. Telefon beze změny.
- `css/mapa.css`

#### G-13 Hádanky patra V postavit na kamennou desku
- **Kde:** V-4 až V-6, V-8 až V-10, V-12 až V-15 · `src/ui/mosaic/Mosaic.svelte:120`, `src/ui/healer/Healer.svelte:185`
- **Teď:** Kaskáda, Brána, Dílna i Maska mají kamennou desku. Mřížka, kruhy, strom a police patra V visí na zdi a prosvítají jimi spáry a trojúhelník kola.
- **Návrh:** `.bench` dostane materiál `.stone`, `padding: 14px 28px` (telefon `10px 8px`), `border-radius: 14px`. Karty s možnostmi (V-3) ne, ty deskou už jsou. Kruhy zúžit na `46vh`, stínové větve stromu zesvětlit na `#b7a9cc`.
- **Přínos velký · pracnost malá · riziko:** V-4, V-6 a V-10 mají na 650 px už jen 9 až 13 px rezervy · `css/desky-V.css`

#### G-14 Výjevy pater na schodech
- **Kde:** `src/ui/screens/StairsScreen.svelte:108`; stejný obraz se hodí na desku po bráně patra a zmenšený do epilogu
- **Teď:** vstup do nového patra, nejsilnější chvíle příběhu, je textová karta s ikonou 44 px.
- **Návrh:** pás 168 px (telefon 110 px) s vrstvenou siluetou v SVG. Nakreslil jsem pět ukázek: akvadukt, kde světla přetékají z mísy do mísy doleva jako přenos; řada bran s runami; soukolí s jednou lampou; ulička polic s vlnou hlasu; Srdce, které mlčí.
  Karta se rozšíří na 920 px a celá se vejde na 650 px. Svítí jen krystaly a světlo.
- **Přínos velký · pracnost velká** (ukázky mají 4 až 18 kB, chce to doladit kresbu a přidat Předsíň) **· riziko:** nový text netřeba, obraz je ozdoba (`aria-hidden`). Po dohrání F-3 rozsvítit Srdce (přepínač `ZIVE`).
- `obrazky/*.svg`, `css/schody.css`

#### G-15 Hlídači mají mít krystaly, ne kostky
- **Kde:** V-8 až V-10, V-15 · `src/ui/healer/HealCell.svelte:26`
- **Teď:** šestiúhelník se třemi čarami ze středu čte oko jako krychli. Jinde má krystal protáhlý tvar s vnitřními hranami, a krystal = bit je hlavní znak hry.
- **Návrh:** obrys `22,2 35,12 35,32 22,42 9,32 9,12`, krátké hrany jako v `Gem.svelte`, výplně `#gem-on` a `#gem-off`, obrys `--umbra`. Číslice uprostřed zůstává.
- **Přínos střední · pracnost malá · riziko žádné** · `css/krystal-hlidac.css`, `js/js-krystal.js`

#### G-16 Dveře, které jsou dveře
- **Kde:** přechod mezi komnatami · `src/ui/DoorTransition.svelte:50`
- **Teď:** křídla mají stejné zdivo jako zeď, takže se přes obrazovku přisune zeď. Časy (480 + 160 + 1300 ms) jsou v pořádku.
- **Návrh:** hladké desky, dva bronzové pásy s nýty a velká tesaná pečeť přes spáru, krystal uprostřed zůstává. Barva desky může jít podle patra.
- **Přínos střední · pracnost malá · riziko žádné** (jas stejný jako dnes) · `css/dvere.css`

#### G-17 Prázdný zápisník nemá svítit
- **Kde:** patra I a II a V-1 · `src/ui/Ledger.svelte:74`, `CascadeLedger`, `TideLedger`
- **Teď:** list 270 × 210 px s větou „Zatím prázdný“ je nejsvětlejší plocha obrazovky, oko jde první na něj.
- **Návrh:** prázdný list `#b3a27d`, bez pevné výšky, text plným inkoustem (nad 4,5 : 1). S prvním zápisem se za 500 ms rozsvítí na dnešní pergamen a stane se odměnou.
- **Přínos střední · pracnost malá · riziko:** list po prvním zápisu vyroste, místo držet v mřížce · `css/zapisnik.css`

#### G-18 Větší krystaly na nízké obrazovce
- **Kde:** Oltář na 1366 × 650 · `src/ui/CrystalRow.svelte:96`
- **Teď:** strop `11vh` dá krystal široký 65 px, hádanka I-0 zabírá 16 % plochy a první dojem ze hry je malý.
- **Návrh:** do výšky 820 px a od 900 px šířky `15vh` (strop 104 px zůstává). Krystal má 97 px, I-0 zabírá 23 %.
- **Přínos střední · pracnost malá · riziko:** pět až osm krystalů v řadě drží dál šířka, změna se jich skoro nedotkne · `css/krystaly.css`

#### G-19 Výsledek: jedno hlavní tlačítko
- **Kde:** `src/ui/altar/LevelComplete.svelte:186`, `:349`
- **Teď:** čtyři stejně velké bloky vedle sebe a pod nimi zlatý rámeček „Ulož si ho do souboru“, který soutěží s „Další komnata“.
- **Návrh:** vedlejší volby jako podtržené odkazy (výška 44 px zůstane), hlavní tlačítko 52 px a 18 px písmo, uložení v neutrální barvě, pečetě 84 px místo 66 px.
- **Přínos střední · pracnost malá · riziko:** na I-7 a dalších branách je karta na 650 px už dnes těsná, tam nechat pečetě 66 px · `css/vysledek.css`

#### G-20 Perokresby v Kodexu
- **Kde:** `src/ui/KodexPanel.svelte:114`
- **Teď:** 75 hesel jen textem. Pojmy jako poziční hodnota, přenos nebo výhybka se obrázkem pochopí rychleji.
- **Návrh:** pod citát pás 60 až 90 px kreslený inkoustem: vlevo jak to vypadalo u Lumenitů, šipka, vpravo dnešní zápis červeně. Začít asi 12 hesly (bit, poziční hodnota, 2ⁿ kombinací, přenos, přetečení, posun, NOT, AND, OR, XOR, poloviční sčítačka, multiplexor). Ukázka: Krystal → Bit.
- **Přínos střední · pracnost velká · riziko:** kresba musí projít didaktickou kontrolou a číst se i v tisku. Čtečka ji nepotřebuje, text říká totéž.
- `css/kodex.css`, `js/js-kodex.js`

#### G-21 Echo má mít podobu, když mluví
- **Kde:** `src/ui/EchoBubble.svelte:212`, `:351`
- **Teď:** světlo Echa má v trámu 22 px a chová se stejně, ať mluví, mlčí nebo radí.
- **Návrh:** žádná postava, hlas zůstane hlasem: světlo 28 px, při psaní repliky dva prstence ozvěny (`scale` .7 → 1.55, `opacity` .9 → 0, 1,4 s, po 0,7 s), v klidu nehybné. Dnešní stálé otáčení čárkovaného kroužku zrušit.
- **Přínos střední · pracnost malá až střední · riziko žádné.** Vyzkoušeno jen zčásti: v ukázce se prstence nespustily, protože třída `typing` je dnes jen na tlačítku „dál“. Patří na celou bublinu. `css/echo.css`

#### G-22 Změna obrazovky je tvrdý střih
- **Kde:** titul, mapa, komnata, schody · `src/App.svelte:52`
- **Teď:** mapa zmizí a komnata je v prvním snímku celá (ověřeno), jen dveře mezi komnatami přechod mají.
- **Návrh:** nová obrazovka se za 160 ms rozsvítí z `opacity: 0`, `ease-out`, bez pohybu a bez čekání na vstup.
- **Přínos malý · pracnost malá · riziko:** nesmí běžet pod otevírajícími se dveřmi · nevyzkoušeno

#### G-23 Pojmenovat barvy, které přibyly mimo paletu
- **Kde:** `src/ui/**`, nejvíc patro V
- **Teď:** v komponentách je 146 různých barev zapsaných číslem. Patro V má vlastní výstrahu (`#c2410c`, `#ffb59a`, `#ff8a5c`, `#ff9d7a` místo `--warn`) a čtyři modré pro tři různé věci: vlnu hlasu, adresu police a čip v epilogu.
- **Návrh:** tokeny `--alarm: #c2410c` (plocha), `--warn` pro text a obrys, `--voice: #a9bdf2` pro zvuk. Adresa police zůstane odlišná, ale s vlastním tokenem. Lampa a její přechod (`#fff6d8`, `#ffd27a`, `#c98a2a`) jako jedna proměnná.
- **Přínos malý** (pro hráče), střední pro údržbu **· pracnost střední · riziko malé** · nevyzkoušeno

---

## 3. Směry pro barvy a pozadí pater

Pravidlo: mění se jen kámen a boční světlo, ne zlato ani herní desky. Jas zdi zůstává, takže se kontrast nehne.

| Patro | Nálada | Zeď | Boční světlo (střed / okraj) | Světlo zdola | Pilíř |
|---|---|---|---|---|---|
| I Předsíň | pochodně, jako dnes | `#3e3227` | `255,150,60` .26 / `255,120,40` .10 | ne | velký krystal |
| II Síň Počtářů | voda, vlhký kámen | `#2b3634` | `96,200,190` .20 / `60,150,150` .08 | `70,170,170` .14 | mísy a proud |
| III Zahrada Bran | mech a listí | `#363828` | `206,196,104` .20 / `140,140,60` .08 | ne | brána a větvička |
| IV Hlubina Strojů | měď a žár | `#3a2c26` | `255,104,48` .24 / `200,60,30` .10 | `255,90,40` .13 | soukolí |
| V Archiv Hlasů | šero a prach | `#302c36` | `172,150,230` .20 / `110,96,180` .08 | ne | police se svitky |
| Finále | zlatavý kámen | `#43351f` | `255,208,110` .30 / `255,180,70` .12 | `255,200,100` .10 | Srdce s paprsky |

**Barvosleposti.** Přepočet pro deuteranopii, protanopii a tritanopii: zlatá a zelená nápověda se liší vždy dost (ΔE 55 a víc). Nejslabší dvojice je
zelená nápověda proti tlumenému textu (protanopie ΔE 6) a zelená proti terakotě (ΔE 19). Obě mají i tvar nebo text, takže informace se neztrácí. Další důvod, proč ukázku kroku vždy kreslit prstencem.

**Projektor ve třídě.** Přepočet se světlem v místnosti (10 % bílé, výpočet, ne měření v učebně): běžný text 5,8 : 1, obrys zhasnutého krystalu 2,8 : 1, číslo na kole dnes 2,1 : 1, po G-01 6 : 1.
Zvláštní světlý režim není potřeba, stačí G-01, G-02 a G-03.

---

## 4. Co neměnit

- **Krystal na podstavci** a jeho zasunutí s prachem: nejlepší prvek hry.
- **Pergamen = dnešní zápis, kámen = Lumenité.** Proto ani perokresby (G-20) nepatří na kámen.
- **Zlato jen pro světlo a hlavní tlačítko.** Barvy pater se zlata nedotýkají.
- **Písma** a jejich role; **pečetě a medailony**; **páky** Přílivu; **červený Tep** (jediné kulaté červené tlačítko, má být výjimka).
- **Tlumená chyba:** zarudnutí krajů, prasklý sloupec a prach ze stropu jsou zřetelné a neruší.
- **Různý vzhled adresy a obsahu police (V-14).** Je to záměr, jejich záměna je hlavní chyba komnaty.
- **Časy dveří a výsledku.** Dají se přeskočit a tempo sedí.

## 5. Zavržené nápady

- **Sytější barvy zdí** (první verze II `#273634`, III `#30361f`): vypadaly jako malovaná zeď a přebíjely desky. Ztlumeno.
- **Měkký tmavý pruh pod zadáním:** působil jako lišta aplikace. Prohlubeň už ve hře je.
- **Tmavší prázdný zápisník** (`#8f8063`): text spadl na 3 : 1.
- **Rezerva desky 248 px** (G-03): IV-3, IV-11 a IV-12 zajely pod trám. Proto 268 px.
- **Zářící Srdce na schodech k Finále:** odporovalo textu, Srdce tam ještě mlčí.
- **Tekoucí voda, padající listí a kouř v pozadí:** trvalý pohyb by rušil hádanku a zatížil Chromebooky.
- **Rastrové ilustrace a postava Echa:** velikost souboru, licence a jiný styl. Hlas bez těla je pro příběh silnější.
- **Světlý motiv pro projektor:** podle výpočtu není potřeba.

## 6. Doporučené pořadí

1. **Rychlé úpravy (jen CSS):** G-01, G-02, G-03, G-06, G-07, G-05, G-10, G-08, G-13, G-15, G-18, G-17, G-24, G-25. Samotné G-01 stojí dva řádky.
2. **Větší zlepšení:** G-11 (patra), G-12 (mapa), G-04 (tekoucí světlo), G-09 (výkon), G-16 (dveře), G-19 (výsledek), G-21, G-22.
3. **Velké věci:** G-14 (výjevy pater), G-20 (perokresby v Kodexu), G-23 (tokeny barev).

G-02 a G-03 dělat spolu, protože obě mění výšku desek patra IV. G-11 udělat před G-14, výjevy používají stejné barvy.

## 7. Co zůstalo neověřené

- Skutečný Chromebook, telefon ani projektor. Výkon je z jednoho počítače se zpomaleným procesorem.
- Návrhy pohromadě: na počítači v komnatách I-4, II-6, IV-5 a V-9, na telefonu v pěti komnatách. Na tabletu a na telefonu na šířku vůbec.
- Angličtina jen na titulu, mapě a v Přehledu třídy. Ostatní návrhy text nemění, ale delší slova v deskách patra IV ověřená nejsou.
- Druhá část V-5 a V-6, police ve V-4, oznámení o nové verzi a tisk na papír.
- Jestli barvy pater a pilíře neruší při delší hře: to ukáže až hraní.

## 8. Co se rozhodlo při stavbě

- **G-02 Zadání:** podklad má text do 52rem, ne 46rem, aby se delší anglická zadání na počítači zbytečně nelámala. Pár dlouhých
  zadání patra III má přesto o řádek víc než dřív (na 1366 px česky 4, anglicky 8), nic kvůli tomu nezajelo pod trám. Zadání na dva
  řádky se nevyvažuje na stejně dlouhé řádky, podklad by zůstal po stranách prázdný. Na nízkém okně má menší okraje.
- **G-03 Popisky strojů:** čísla kamenů stojí v samém rohu a jména run o 2 px blíž ke kameni, takže se nikde nedotýkají sousedů.
  Stejné pravidlo mají i desky Brány. Vyšší deska (rezerva 268 px) platí až od 1180 px, kde stojí panel vedle ní. Na užším displeji je
  panel pod deskou a odsunula by ho pod trám.
- **G-04 Tekoucí světlo:** jedna vrstva trvá nejvýš 120 ms a další začne, až předchozí skončí (návrh počítal s překryvem). Hluboké stroje
  mají vrstvy kratší, celá cesta k lampě trvá nejvýš 520 ms. Pořadí počítá `src/ui/gate/lightFlow.ts`.
- **G-06 Nápověda:** společná třída `.hl` v `app.css` nahradila místní styly v Bráně, Dílně, Přílivu, patře V a ve Finále.
  Když na stejném prvku stojí i klávesnice, má uvnitř zeleného prstence ještě zlatý.
- **G-09 Záře krystalu:** kontrolní měření po stavbě (procesor zpomalený 6×): I-13 ze 68 na 24 %, II-11 ze 64 na 27 %.
- **G-11 Patra:** mapa a schody mají zeď patra, které ukazují. Titul a Přehled třídy mají Předsíň. Zeď se mění naráz, plynulý přechod
  barvy by překresloval celou obrazovku.
- **G-12 Mapa:** razítko Vstoupit stojí v Hlubších síních vedle kódu komnaty, u pravého kraje zakrývalo konec názvu. na monitoru od 1600 px jsou medailony i písmo větší, na dotykovém tabletu záložky pater zůstaly vysoké 44 px.
- **G-14 Výjevy:** Předsíň výjev nemá, protože do ní žádné schody nevedou. Co ve výjevu svítí, počítají funkce hry: v mísách je
  zastavený součet 15 + 7, runy v bránách pouštějí světlo podle svých zákonů a krystaly v Archivu měří nakreslenou vlnu. Srdce po
  dohraném Finále svítí a karta schodů má pro tu chvíli jedinou novou větu („… a zase zpívá. Píseň je tvoje.“).
- **G-13 Patro V na desce:** popisky na kameni mají světlejší písmo (`--label`). Na telefonu má deska užší okraje, aby předloha a záznam
  ve V-4 zůstaly vedle sebe a na šířku se tlačítko Potvrdit vešlo nad trám.
- **G-24 Přehled třídy:** 1280 px samo nestačilo, dlouhá jména a vyplněné výsledky Strážce tabulku pořád roztáhly. Proto se smějí zalomit.
- **G-25 Fajfka** je i u Strážce schodů. Sedí na rohu dlaždice jako odznak, uvnitř lezla do delších odpovědí.
- **G-20 Perokresby:** třináct hesel místo dvanácti. Číslice 1 a 0 jsou až u hesla Světlo a stín, protože u Krystalu je hráč ještě nezná.
  Krystal má vpravo sepnutý a rozepnutý vypínač.
- **G-21 Echo:** v proužku mají prstence jen krátký dosah, dál by je uřízl okraj.
- **G-23 Barvy:** pojmenované jsou výstraha, hlas, adresa, políčko bitu, lampa, medaile a hrany mosazi. Barvy, které patří jediné kresbě
  (čip v epilogu, Srdce), zůstaly u ní.
