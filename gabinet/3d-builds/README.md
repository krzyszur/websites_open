# Biurko i półki – model Claude 3D Builds (opcja 6)

Parametryczny model blatu ściennego, biurka dostawianego, półek i wsporników. To **źródło prawdy dla kształtu wsporników i kątowników**. Skrypt Onshape pokazuje je w uproszczeniu.

| Plik | Do czego |
|---|---|
| `biurko-i-polki.step` | całość (import do Onshape, Fusion, FreeCAD) |
| `wspornik-blatu.step` | wspornik blatu ściennego, 4 szt., dla ślusarza |
| `katownik-polki.step` | kątownik półki, 16 szt., dla ślusarza |
| `katownik-biurka.step` | kątownik trawers–bok biurka, 2 szt. (blat–bok: ten sam profil, 500 mm) |
| `src/` | źródła modelu (Partdown), testy i scena „Try it” |

## Co jest w modelu
- Półki: **jedna prosta deska 1550 × 320 × 25 na poziom, tylko na ścianie E** (4 poziomy, spód 1100 / 1450 / 1800 / 2150). Bez półki na ścianie N.
- Kątownik półki: płaskownik 60 × 5 gięty w L (200 × 290) z żebrem 5 mm na sztorc, 110 mm przy ścianie. Cztery na półkę, 80 / 490 / 980 / 1470 mm od ściany N, poza pionem gniazdka G3.
- Wspornik blatu: płyta ścienna 100 × 10 × 400, ramię z profilu 40 × 40 × 4 (640 mm), zastrzał 40 × 30 (w modelu pręt pełny). Cztery sztuki.

## Dlaczego nie płaskowniki 40 × 6 i 30 × 4
Test wytrzymałości (stal S235, granica plastyczności 235 MPa, wymagany współczynnik 2):

| Element | Obciążenie | Stary kształt | Nowy kształt |
|---|---|---|---|
| Wspornik blatu | 1000 N przy przedniej krawędzi, cały na jednym wsporniku | **0,05** – trwale się gnie | 2,47, ugięcie 0,8 mm |
| Kątownik półki | segregatory + 200 N na krawędzi | **0,19** – trwale się gnie (przy 10 kg) | 8,5, ugięcie 0,05 mm (przy 15 kg) |

To szacunki dla pojedynczej części pod stałym obciążeniem. **Nie obejmują kotew, spawów ani ściany.** Przed wykonaniem projekt powinna sprawdzić osoba z uprawnieniami.

## Zmiany po przeglądzie bezpieczeństwa (2026-12-27)
1. **Otwory wsporników blatu** przeniesione z 327 na 487 mm nad podłogą, powyżej typowej strefy poziomych przewodów. Nadal trzeba użyć detektora i wyłączyć obwód przed wierceniem.
2. **Kotwy blatu:** otwory Ø12 pod kotwy chemiczne M10 z podkładkami (ok. 0,9–1,0 kN wyrywania na górną kotwę). System dobrać po próbnym otworze: w pustaku z tuleją siatkową, w betonie komórkowym z odpowiednim dopuszczeniem.
3. **Kotwy półek:** otwory Ø9 pod kotwy M8 z podkładkami, nie pod wkręty 5×50.
4. **Biurko dostawiane:** trawers wyższy (260 zamiast 150 mm) i cztery stalowe kątowniki 40×40×5 na śruby M6 przelotowe. Test pchnięcia bokiem 300 N: współczynnik kątownika 2,13 przy wymaganym 2.

Nadal ważne: najwyższa półka (2150) tylko na lekkie rzeczy, sięgać ze stołka, nie z blatu. Kotew, spawów, śrub ani ściany nie sprawdza żaden test.
