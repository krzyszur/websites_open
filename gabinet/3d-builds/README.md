# Biurko i półki – model Claude 3D Builds (opcja 6)

Parametryczny model blatu ściennego, biurka dostawianego, półek i wsporników. To **źródło prawdy dla kształtu wsporników i kątowników**. Skrypt Onshape pokazuje je w uproszczeniu.

| Plik | Do czego |
|---|---|
| `biurko-i-polki.step` | całość (import do Onshape, Fusion, FreeCAD) |
| `wspornik-blatu.step` | wspornik blatu ściennego, 4 szt., dla ślusarza |
| `katownik-polki.step` | kątownik półki, 16 szt., dla ślusarza |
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

## Uwagi z przeglądu bezpieczeństwa (jeszcze niewprowadzone do modelu)
1. **Dolne otwory wsporników blatu** wypadają na 327 mm nad podłogą, w strefie, w której zwykle biegną poziome przewody między gniazdkami. Propozycja: przenieść je na ok. 480 mm lub wyżej. Wiercić po wyłączeniu obwodu i sprawdzeniu detektorem.
2. **Kotwy blatu**: ok. 0,9–1,0 kN wyrywania na każdą górną kotwę. DuoPower 10×50 to za mało. Propozycja: kotwy chemiczne M10 z podkładkami, dobrane po próbnym otworze (w pustaku z tuleją siatkową, w betonie komórkowym system z odpowiednim dopuszczeniem).
3. **Otwory a śruby**: otwory Ø11 i Ø9 pasują do kotew M10 i M8 z podkładką. Łby wkrętów 6×70 i 5×50 mogą przez nie przejść.
4. **Biurko dostawiane** może się składać na boki: połączenia boków z blatem i trawersem nie są jeszcze określone. Propozycja: stalowe kątowniki i konfirmaty albo gotowe biurko.
5. Najwyższa półka (2150) tylko na lekkie rzeczy. Sięgać ze stołka, nie z blatu.
