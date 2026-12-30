# Dokumentace

Přehled všech dokumentů hry Světlo & Stín. Začněte [README v kořeni](../README.md), pro přispěvatele
je [CONTRIBUTING.md](../CONTRIBUTING.md).

## Pro přispěvatele

| Dokument | Co v něm je |
|---|---|
| [../CONTRIBUTING.md](../CONTRIBUTING.md) | spuštění, konvence, pravidla textů a přístupnosti, pravidlo ukázky kroku, jak poslat změnu, licence příspěvků |
| [ARCHITEKTURA.md](ARCHITEKTURA.md) | vrstvy a složky, cesta jednoho tahu, archetypy, nápovědy, pečetě, postup, losování, build, jak přidat komnatu a archetyp |
| [TESTY.md](TESTY.md) | co testy hlídají, jak spustit jeden soubor, tabulka všech testů i s dřívějšími jmény |
| [PREKLAD.md](PREKLAD.md) | anglická verze: jak překlad funguje, pravidla anglických textů, slovníček pojmů a jména komnat |
| [../CHANGELOG.md](../CHANGELOG.md) | změny po verzích, nejnovější nahoře |
| [TYPOGRAFIE.md](TYPOGRAFIE.md) | pravidla sazby a písma, kontrola rozložení na šesti rozlišeních |

## Design a plán

| Dokument | Co v něm je |
|---|---|
| [PLAN.md](PLAN.md) | herní design a plán vývoje: cíle, osnova pater a komnat, didaktický rámec, slovníček pojmů a značek (kap. 2.3), původní technický plán (kap. 11), historie vývoje (kap. 17) |
| [PLAN-OPRAV.md](PLAN-OPRAV.md) | etapa oprav 0.4.4 až 0.4.8: balíky A až F a rozhodnutí autora R1 až R7 |
| [PATRO-V.md](PATRO-V.md) | patro V, Archiv Hlasů: koncept z 29. 11. 2026 a rozhodnutí ze stavby (kap. 9): 16 komnat, co je na základní cestě a co v Hlubších síních, rozpočet police, archetypy, podklady pro učitele a otevřené otázky |
| [FINALE.md](FINALE.md) | Finále, Srdce Observatoře: návrh z 29. 12. 2026, rozkazy Srdce, čtyři komnaty F-0 až F-3, epilog a co se při stavbě rozhodlo (kap. 7) |
| [GRAFIKA.md](GRAFIKA.md) | Grafická revize z 30. 12. 2026: 25 nálezů a návrhů ke vzhledu, barvám, pozadí a animacím; zkušební styly a výjevy pater jsou ve složce [grafika](grafika). Postavené je všechno kromě G-19, rozhodnutí ze stavby jsou v kapitole 8 |

## Ověřování se hráči a odborníky

| Dokument | Co v něm je |
|---|---|
| [PLAYTEST.md](PLAYTEST.md) | playtesty tří modelových žáků (patra I až IV) a playtest se třídou 24. 11. 2026 (kap. 11) |
| [RECENZE.md](RECENZE.md) | souhrn recenze verze 0.4.2: didaktik, kurikulista a herní kritik ve všech 64 komnatách |
| [RECENZE-CELA-HRA.md](RECENZE-CELA-HRA.md) | recenze celé hry s Finále z 29. 12. 2026, česky i anglicky: didaktik, herní designér a kodérský specialista, ověřené vysoké nálezy, balíky oprav, stav oprav (kap. 7: 75 ze 76 opravených) a odpovědi na otázky k rozhodnutí |
| [recenze/](recenze/) | podrobné recenze po recenzentech a patrech (`didaktik-I.md` až `kurikulista-IV.md`) a k recenzi celé hry (`cela-hra-*.md`) |

## Kódy v komentářích

Komentáře v kódu, hlavičky testů, commity a dokumenty odkazují na rozhodnutí a nálezy krátkými kódy.
Tady je, odkud jsou a kde je najít.

| Kód | Co znamená | Kde ho najít |
|---|---|---|
| R1 až R7 (třeba R2, R7) | rozhodnutí autora z 20. 11. 2026, třeba R2 jeden krok na stisk ve všech archetypech, R5 nejmenší zařízení, R7 značky pro násobení a dělení | [PLAN-OPRAV.md](PLAN-OPRAV.md), kap. 3.1 (tabulka a pod ní otázky s možnostmi) |
| A0 až F5 (třeba A0, C7, E4, F2) | položky balíků práce etapy oprav 0.4.4 až 0.4.8: A ukázka kroku a nápovědy, B odezva na chybu, opory a generátory, C kvízy, Kodex a slovník, D učitel, tok hry a konec, E čtečka, dotyk a telefon, F mechaniky komnat | [PLAN-OPRAV.md](PLAN-OPRAV.md), kap. 2, položka začíná tučně svým kódem; ve které verzi je hotová, říká [../CHANGELOG.md](../CHANGELOG.md) |
| D-, K-, H- s patrem a číslem (třeba D-I-23, K-I-07, H-III-21, H-IV-14) | nálezy recenze verze 0.4.2: D didaktik, K kurikulista, H herní kritik, pak patro I až IV a pořadové číslo | podrobně v [recenze/](recenze/) v souboru `<recenzent>-<patro>.md` (`didaktik-I.md`, `kurikulista-I.md`, `kritik-III.md`…) pod nadpisem s kódem, který uvádí i místo, oblast, závažnost a jistotu; souhrn a ověřené chyby v [RECENZE.md](RECENZE.md), kap. 2; které možnosti plán převzal, ukazuje [PLAN-OPRAV.md](PLAN-OPRAV.md), kap. 3.2 |
| PLAYTEST 8.3.6, PLAYTEST.md kap. 11 | kapitola zprávy o playtestech: 1 až 7 modeloví žáci v patrech I až III, 8 patro IV, 9 patro III v prohlížeči, 10 dokončený backlog, 11 playtest se třídou 24. 11. 2026 | [PLAYTEST.md](PLAYTEST.md) |
| PLAN 1.1, PLAN.md kap. 2.3, PLAN 3.5 | kapitola herního designu, třeba 1.1 vzdělávací cíle, 2.3 slovníček pojmů a značek, 3.5 opakování a prolínání, 11.6 ukládání postupu | [PLAN.md](PLAN.md) |
| RECENZE kap. 2, RECENZE 4.16 | kapitola souhrnné recenze: 2 ověřené chyby, 3 poznámky po patrech, 4 témata napříč hrou, 5 co funguje, 6 priority | [RECENZE.md](RECENZE.md) |
| Převzato | plán počítá s doporučenou možností z inventury nálezů, dokud autor neřekne jinak | [PLAN-OPRAV.md](PLAN-OPRAV.md), kap. 3.2 |
| (V) za položkou | položku převezme patro V nebo na ní stojí | [PLAN-OPRAV.md](PLAN-OPRAV.md), značky na začátku |
| S01 až S18 | anonymní označení žáků v rozboru playtestu se třídou | [PLAYTEST.md](PLAYTEST.md), kap. 11 |

## Historické dokumenty

PLAN-OPRAV.md, RECENZE.md, RECENZE-CELA-HRA.md (kap. 1 až 6), složka recenze/ a PLAYTEST.md zachycují stav hry ve chvíli, kdy vznikly.
Cesty k souborům a čísla řádků v nich platí pro tehdejší verzi. Od té doby se soubory přesunuly
a přejmenovaly: testy podle verze mají nová jména (převod je v [TESTY.md](TESTY.md)), herní třídy,
hlášky a postup jsou v podsložkách `src/game/` a generátory po patrech (sekce 0.4.9 alpha
v [../CHANGELOG.md](../CHANGELOG.md)). Dokumenty v kořeni repozitáře (`PLAN.md`, `RECENZE.md`…)
jsou teď ve složce `docs/`.
