# Gabinet – opcja 6 w Onshape (biurko + półki)

Skrypt [`gabinet_opcja6.fs`](gabinet_opcja6.fs) (FeatureScript) buduje w Onshape bryły do przygotowania rysunków dla wykonawców biurka i półek. Układ to **opcja 6** z planera (wersja 5): łóżko stałe 140×200 przy ścianie zachodniej, wezgłowie na południu, biurko L pod oknem i przedłużenie przy ścianie E, półki w narożniku NE.

**Zmiana względem planera (2026-12-07):** półki to **proste deski na kątownikach**, nie deski w kształcie litery L. Na każdym poziomie są dwie deski: krótka na ścianie N wchodzi w narożnik, długa na ścianie E zaczyna się za nią (szczelina 2 mm).

## Jak uruchomić
1. W dokumencie Onshape: **+ → Create Feature Studio**.
2. Zostaw dwie pierwsze linie, które Onshape wstawi sam (`FeatureScript …;` i `import(…)`). Wklej resztę pliku od komentarza „Gabinet Leśmiana” w dół i kliknij **Commit**.
3. Przejdź do Part Studio. Na pasku narzędzi kliknij ikonę **Custom features** i wybierz **Gabinet – opcja 6 (biurko + półki)**.
4. Ustaw parametry i zatwierdź. Każda bryła to osobna część z nazwą. Z nich zrobisz rysunki (Drawing) i listę części (BOM).

Skryptu nie uruchamiałem w Onshape, bo w tej sesji nie miałem do niego dostępu. Jeśli pojawi się błąd, wklej komunikat w nowej rozmowie.

## Nazwy części
| Prefiks | Co to jest |
|---|---|
| `BIU-` | biurko, do wykonania (blaty, boki, kontenery szuflad) |
| `POL-` | półki, do wykonania (deski) |
| `KAT-` | kątowniki, do kupienia (model: płaskownik 30×4, ramię 200 × głębokość−30) |
| `PROP-` | propozycja podkonstrukcji biurka (listwy nośne, profile pod oknem), do potwierdzenia przez wykonawcę |
| `REF-` | pokój i pozostałe meble, tylko jako odniesienie |

Układ współrzędnych części (mm): początek w narożniku SW na poziomie podłogi, X na wschód, Y na północ (okno przy Y = 3580), Z w górę.

## Parametry (domyślne)
| Parametr | Domyślnie | Uwagi |
|---|---|---|
| Wariant biurka | blat ciągły 2720×700 | albo biurko ze sklepu 1800×700 + blat we wnęce 887×700 |
| Grubość blatu | 38 mm | typowy blat; w planerze było 35 mm |
| Grubość boku biurka | 30 mm | jak w planerze |
| Podkonstrukcja (propozycja) | tak | nad oknem blat nie ma ściany z tyłu, dlatego są dwa profile stalowe od boku W |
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
| Blat A (wariant ciągły) | 2720 × 700 × 38 | 1 | front + bok W |
| Blat B (przedłużenie) | 700 × 850 × 38 | 1 | front (zachodni) + koniec S |
| Bok W biurka | 660 × 702 × 30 | 1 | widoczne krawędzie |
| Bok S przedłużenia | 660 × 702 × 30 | 1 | widoczne krawędzie |

Wymiary „na styk do ściany” (2720, 1228, 850 itd.) przed zamówieniem trzeba potwierdzić pomiarem na miejscu. Ściany rzadko są proste i pod kątem prostym: zmierz w 2–3 miejscach i odejmij 3–5 mm luzu albo zamów z naddatkiem do dopasowania.

## Półki: zamówić gotowe czy stolarz?
Proste deski można **zamówić online jako formatki na wymiar z okleiną**, bez stolarza. Wpisujesz wymiary, wybierasz dekor i krawędzie do oklejenia, termin to zwykle kilka dni.
- [WoodConnect (e-Rozrys)](https://www.woodconnect.eu/blog/ciecie-plyt-meblowych-na-wymiar-jak-zamowic-przez-e-rozrys): płyty EGGER 8–28 mm, obrzeże ABS, 1–3 dni robocze, bez minimum zamówienia.
- [meble.pl – cięcie płyt](https://www.meble.pl/ciecie-plyt): formatki z oklejaniem, cena liczona w koszyku.
- Podobnie: [PB Kompleks e-Rozkrój](https://www.pbkompleks.eu/erozrys-rozkroj_plyt), [WIP Rumia](https://wiprumia.pl/aktualnosci/rozkroj-plyt-online-zamow-formatki-meblowe-przez-internet/).
- Markety (Leroy Merlin, OBI, Castorama) tną płyty kupione na miejscu, ale zwykle ich nie oklejają.
- Gotowe półki nie pasują. IKEA LACK ma 110×26 cm i nośność 10 kg. Marketowe 120×20 cm są za płytkie. Lity dąb 120×30 trzeba zamawiać na wymiar, a kosztuje kilkaset zł za sztukę.

**Stolarz** ma sens przy blacie biurka (2720 mm, dopasowanie do ścian, profile pod oknem, szuflady), a półki może zamówić razem z nim.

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
