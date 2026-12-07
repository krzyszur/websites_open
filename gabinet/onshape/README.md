# Gabinet – opcja 6 w Onshape (biurko + półki)

Skrypt [`gabinet_opcja6.fs`](gabinet_opcja6.fs) (FeatureScript) buduje w Onshape bryły do przygotowania rysunków dla wykonawców biurka i półek. Układ to **opcja 6** z planera (wersja 5): łóżko stałe 140×200 przy ścianie zachodniej, wezgłowie na południu, biurko z dwóch części (blat ścienny przy ścianie E i biurko dostawiane pod oknem), półki w narożniku NE.

**Zmiana względem planera (2026-12-07):** półki to **proste deski na kątownikach**, nie deski w kształcie litery L. Na każdym poziomie są dwie deski: krótka na ścianie N wchodzi w narożnik, długa na ścianie E zaczyna się za nią (szczelina 2 mm).

**Zmiana biurka (2026-12-07):** zamiast jednego blatu L biurko składa się z dwóch niezależnych części:
1. **Blat ścienny przy ścianie E** (1550 × 700 × 38), montowany jak półka: bez nóg, na 4 wspornikach stalowych na ścianie E, a północny koniec opiera się na listwie nośnej we wnęce okna (tam jest mur). Pod nim zostaje wolne miejsce na kontener z szufladami na kółkach.
2. **Biurko dostawiane** pod oknem, prostopadle do blatu ściennego (domyślnie 2000 × 700, wys. 740). Stoi na własnych bokach, dosunięte do zachodniej krawędzi blatu ściennego ze szczeliną ok. 3 mm. Może być na wymiar od stolarza albo gotowe ze sklepu (1800–2000 × 700).

Dzięki temu pod oknem nie trzeba nic wieszać ani podpierać profilami: tam, gdzie nie ma ściany, stoi zwykłe biurko. Blat ścienny wisi tylko tam, gdzie jest mur.

## Jak uruchomić
1. W dokumencie Onshape: **+ → Create Feature Studio**.
2. Zostaw dwie pierwsze linie, które Onshape wstawi sam (`FeatureScript …;` i `import(…)`). Wklej resztę pliku od komentarza „Gabinet Leśmiana” w dół i kliknij **Commit**.
3. Przejdź do Part Studio. Na pasku narzędzi kliknij ikonę **Custom features** i wybierz **Gabinet – opcja 6 (biurko + półki)**.
4. Ustaw parametry i zatwierdź. Każda bryła to osobna część z nazwą. Z nich zrobisz rysunki (Drawing) i listę części (BOM).

Skryptu nie uruchamiałem w Onshape, bo w tej sesji nie miałem do niego dostępu. Jeśli pojawi się błąd, wklej komunikat w nowej rozmowie.

## Nazwy części
| Prefiks | Co to jest |
|---|---|
| `BIU-` | biurko, do wykonania (blat ścienny, listwa nośna, blat i boki biurka dostawianego) |
| `WSP-` | wsporniki blatu ściennego, do kupienia lub u ślusarza (model: płaskownik 40×6, ramię 300 × głębokość−60) |
| `POL-` | półki, do wykonania (deski) |
| `KAT-` | kątowniki półek, do kupienia (model: płaskownik 30×4, ramię 200 × głębokość−30) |
| `REF-` | pokój i pozostałe meble, tylko jako odniesienie |

Układ współrzędnych części (mm): początek w narożniku SW na poziomie podłogi, X na wschód, Y na północ (okno przy Y = 3580), Z w górę.

## Parametry (domyślne)
| Parametr | Domyślnie | Uwagi |
|---|---|---|
| Biurko dostawiane | na wymiar (blat + 2 boki + trawers) | albo ze sklepu: wtedy tylko obrys `REF-` |
| Długość biurka dostawianego | 2000 mm | od x = 737 do blatu ściennego (x = 2737) |
| Blat ścienny: długość / głębokość | 1550 / 700 mm | wzdłuż ściany E od ściany N |
| Maks. rozstaw wsporników blatu | 500 mm | wychodzą 4 wsporniki (80 / 543 / 1007 / 1470 mm od ściany N), poza pionem gniazdka G3 |
| Grubość blatu | 38 mm | typowy blat; w planerze było 35 mm |
| Grubość boku biurka | 30 mm | jak w planerze |
| Poziomy półek | 4 | spód najniższej na 1100 mm, rozstaw 350 mm → 1100 / 1450 / 1800 / 2150 |
| Grubość / głębokość półki | 25 / 320 mm | |
| Długość półki N | 440 mm | w wersji 5 skrócona, żeby zostawić miejsce na obrazek przy oknie |
| Maks. rozstaw kątowników | 450 mm | wychodzą 2 kątowniki pod deską N i 4 pod deską E (co ok. 356 mm) |

## Lista formatek (wartości domyślne)
Plik [`lista-formatek.csv`](lista-formatek.csv). Skrót:

| Element | Wymiar [mm] | Szt. | Obrzeże |
|---|---|---|---|
| Półka N | 440 × 320 × 25 | 4 | front + bok widoczny (od strony okna) |
| Półka E | 1228 × 320 × 25 | 4 | front + koniec południowy |
| Blat ścienny | 1550 × 700 × 38 | 1 | front (zachodni) + koniec S |
| Listwa nośna N (wnęka) | 680 × 40 × 20 | 1 | – |
| Blat biurka dostawianego | 2000 × 700 × 38 | 1 | front + bok W |
| Boki W i E biurka dostawianego | 660 × 702 × 30 | 2 | widoczne krawędzie |
| Trawers tylny | 1940 × 150 × 18 | 1 | – |
| Wspornik blatu 300 × 640, płaskownik 40×6 | – | 4 | stal malowana proszkowo |

Wymiary „na styk do ściany” (1550, 1228 itd.) przed zamówieniem trzeba potwierdzić pomiarem na miejscu. Ściany rzadko są proste i pod kątem prostym: zmierz w 2–3 miejscach i odejmij 3–5 mm luzu albo zamów z naddatkiem do dopasowania.

## Półki: zamówić gotowe czy stolarz?
Proste deski można **zamówić online jako formatki na wymiar z okleiną**, bez stolarza. Wpisujesz wymiary, wybierasz dekor i krawędzie do oklejenia, termin to zwykle kilka dni.
- [WoodConnect (e-Rozrys)](https://www.woodconnect.eu/blog/ciecie-plyt-meblowych-na-wymiar-jak-zamowic-przez-e-rozrys): płyty EGGER 8–28 mm, obrzeże ABS, 1–3 dni robocze, bez minimum zamówienia.
- [meble.pl – cięcie płyt](https://www.meble.pl/ciecie-plyt): formatki z oklejaniem, cena liczona w koszyku.
- Podobnie: [PB Kompleks e-Rozkrój](https://www.pbkompleks.eu/erozrys-rozkroj_plyt), [WIP Rumia](https://wiprumia.pl/aktualnosci/rozkroj-plyt-online-zamow-formatki-meblowe-przez-internet/).
- Markety (Leroy Merlin, OBI, Castorama) tną płyty kupione na miejscu, ale zwykle ich nie oklejają.
- Gotowe półki nie pasują. IKEA LACK ma 110×26 cm i nośność 10 kg. Marketowe 120×20 cm są za płytkie. Lity dąb 120×30 trzeba zamawiać na wymiar, a kosztuje kilkaset zł za sztukę.

**Stolarz** ma sens przy blacie ściennym (dopasowanie do ścian E i N) i ewentualnie biurku dostawianym na wymiar. Półki może zamówić razem z nim. Biurko dostawiane można też kupić gotowe.

**Materiał półek:** płyta laminowana 25 mm (albo sklejka lub MDF 18 mm) z obrzeżem ABS 2 mm na froncie. Szacunek ugięcia dla płyty wiórowej 18 mm, rozpiętości 42 cm i 25 kg/m segregatorów daje ok. 0,3 mm (z pełzaniem ok. 0,6 mm), więc przy tym rozstawie kątowników deska się nie ugnie. 25 mm daje zapas i lepiej trzyma wkręty od spodu.

## Montaż, żeby wyglądało estetycznie
- **Kątowniki z płaskownika stalowego 4–5 mm** (styl „loft”), malowane proszkowo na biało (znikają na białej ścianie) albo na czarno (świadomy akcent). Ramię poziome 280–300 mm przy półce 320 mm. Przykłady: [Leroy Merlin 4 mm, 290 mm](https://www.leroymerlin.pl/produkty/zestaw-2-wspornikow-polkowych-290-mm-wytrzymale-wsporniki-polkowe-wsporniki-polkowe-montowane-na-scianie-wytrzymale-wsporniki-polkowe-ze-srubami-98359626.html), [OBI 30 cm](https://www.obi.pl/p/7245905/wspornik-do-polki-30-cm-czarny-garderoba-metalowa). Nośności na sztukę producenci zwykle nie podają, więc zapytaj sprzedawcę.
- Wszystkie kątowniki **w tych samych pionach na 4 poziomach**. Linie wyznacz raz laserem albo poziomicą, a skrypt już je wyrównuje.
- Deskę przykręć **od spodu** wkrętami 3,5×16–20 (krótszymi niż grubość deski), po 2 na kątownik. Z góry nie widać żadnych łbów.
- **Kołki:** Fischer DuoPower 8×40 z wkrętem 5×50, po 2 na kątownik. Przy grubym tynku weź 8×65. W ścianie z dziurawej cegły lepsza jest kotwa chemiczna. Najpierw zrób próbny otwór, żeby poznać materiał ściany.
- Przed wierceniem sprawdź detektorem przewody i rury. Uważaj szczególnie nad gniazdkami G2 (ściana N) i G3 (ściana E), które są w tym narożniku.
- Na styku desek w narożniku zostaw szczelinę 2–3 mm. Poziomuj każdy poziom osobno, od najniższego.
- Kątowniki ukryte (półka „wisząca”) odradzam przy głębokości 32 cm z segregatorami i drukarką. Wymagają deski ok. 40 mm, a lekkie wsporniki z marketów nie podają nośności.
- Ciągły kątownik aluminiowy pod półką ([np. 40×40×4](https://www.leroymerlin.pl/produkty/katownik-aluminiowy-szczotkowany-40x40x4mm-40cm-alu-ciecie-na-wymiar-98704988.html)) to rezerwowy wariant: daje czystą linię, ale wygląda jak listwa.

Ceny i nośności podane wyżej trzeba potwierdzić u sprzedawcy, bo w źródłach często ich brakowało.

## Blat ścienny: montaż
- Blat wisi na wspornikach jak półka, ale jest dużo głębszy (700 mm) i ludzie się o niego opierają. Dlatego wsporniki są mocniejsze niż pod półkami: **płaskownik 40×6** (albo gotowe wsporniki do blatów 600 mm), ramię pionowe 300 mm, ramię poziome ok. 640 mm. Wsporniki ze spawanym zastrzałem (trójkąt) są sztywniejsze, ale bardziej widać je pod blatem.
- 4 wsporniki co ok. 460 mm, każdy na **3 kołkach** (np. DuoPower 10×50 z wkrętem 6×70). W ścianie z dziurawej cegły kotwa chemiczna. Najpierw próbny otwór.
- Wsporniki ustawione tak, żeby nie wiercić nad gniazdkiem G3 (ściana E, 348–433 mm od ściany N): przewód zwykle biegnie pionowo nad gniazdkiem. Sprawdź detektorem.
- Północny koniec blatu leży na listwie nośnej przykręconej do ściany N we wnęce okna (mur od x = 2553 do narożnika). Blat przykręcony do listwy i wsporników od spodu.
- Biurko dostawiane **nie jest** przykręcone do blatu ściennego. Wypoziomuj je stopkami na tę samą wysokość (740 mm) i dosuń ze szczeliną ok. 3 mm. Jeśli ma się nie przesuwać, wystarczą 2 łączniki pod blatem (np. płytki stalowe na wkręty), które da się odkręcić.
- Nośności wsporników na sztukę trzeba potwierdzić u sprzedawcy lub ślusarza. Przyjmij zapas na oparcie się o przedni róg (ok. 100 kg punktowo).
