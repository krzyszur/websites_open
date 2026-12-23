# Ławka na buty ze stacją Roborock / Shoe bench with a Roborock dock

[Otwórz stronę / Open the page](index.html) · [Menu](../index.html) · [Kod / Source](src/)

## Polski

### Co to jest
Interaktywny projekt ławki na buty do przedpokoju (ściana 1622 mm między narożnikiem wewnętrznym a zewnętrznym) z wbudowaną stacją dokującą robota **Roborock Saros 20 Flow**. Według szkicu właściciela: **(1)** komora na stację, **(2)** podnoszona klapa nad stacją do wymiany wody i worka, **(3)** ruszt ze stalowych prętów, na którym stoją buty – piasek i błoto spadają na podłogę, którą myje robot. Ławka nie zajmuje całej ściany (domyślnie 1224 mm, komora na buty 700 mm), a komora stacji i sekcja z butami są zakryte frontami ze szczeliną 160 mm u dołu, przez którą robot wyjeżdża ze stacji i wjeżdża pod ruszt. Obie komory zakrywa jeden gładki front na całą długość (usztywnia konstrukcję), a otwiera się je od góry: klapa nad stacją i klapa-siedzisko nad butami z poduchą na rzep, obie na siłownikach gazowych.

### Co robi strona
- Model 3D (three.js): ściana, drzwi w lewej ścianie, gniazdko, listwy, ławka, stacja (kształt wg zdjęcia producenta), robot, buty. Animacja obu klap z siłownikami gazowymi i przejazdu robota ze stacji pod ruszt.
- **Położenie**: stacja po lewej, ławka od narożnika wewnętrznego (jak na szkicu), albo lustrzanie – ławka od narożnika zewnętrznego, stacja przy gniazdku.
- **Długość ławki i ściany jako parametry** (ściana: 1622 mm z pomiaru, 1551 mm ze skanu) – formatki i rysunki przeliczają się same.
- Kontrole wymiarów: luzy wokół stacji, prześwit robota pod rusztem, wysokość na buty, odległość od skrzydła drzwi, kabel do gniazdka, wentylacja.
- Rysunki 2D z wymiarami: widok z przodu, przekroje przez ruszt i stację (z otwartą klapą), rzut z góry.
- Lista formatek (drewno), stali i okuć oraz kolejność montażu.

### Główne wymiary (stacja po lewej)
Ławka 1224 × 520 × 510 mm (z poduchą 560; klapy wystają 12 mm przed front jako uchwyt), 20 mm od lewej ściany, obok 378 mm wolnej ściany · jasne drewno lite (jesion / klon / buk) · komora stacji 470 × 482 mm w świetle (stacja 420 × 350 × 470 wg pomiaru, 88 mm od ściany, siłowniki po bokach) · front jednolity 1188 × 322 mm, gładki, szczelina 160 mm pod spodem · **komora na buty 700 mm w świetle** · przegroda bez nóżki, robot przejeżdża pod nią · ruszt: 15 rurek nierdzewnych Ø12×1 dł. 720 mm, góra na 200 mm, 282 mm na buty, 3 pary · **mechanika klap:** stały pas 56 mm z tyłu, wspólna oś zawiasów 57 mm od ściany, otwarcie do 88°, po 2 siłowniki (216 mm zamknięty / 354 mm otwarty; ok. 30 N klapa stacji, ok. 80 N klapa z butami, tłoczyskiem w dół) · poducha 50 mm na całą długość: sklejka 12 przykręcona do klapy z butami + pianka 38 z pokrowcem na rzep; po otwarciu ok. 7 mm od ściany; do stacji: najpierw klapa z butami, potem klapa stacji · plecy z deski od rusztu do góry, bez kotwienia do ściany.

### Jak powstała
1. **Dane wejściowe** od właściciela: szkic odręczny (JPG), 3 zdjęcia (HEIC, tylko do analizy – nie są publikowane), skan LiDAR (OBJ + tekstura), wymiary robota i stacji, długość ściany 1622 mm.
2. **Analiza skanu** (Python, NumPy, Matplotlib, Pillow): przekroje poziome siatki, dopasowanie prostych ścian, rozwinięcia ścian z teksturą. Odczytane: drzwi w lewej ścianie 620–1420 mm od narożnika (zawias przy narożniku), gniazdko ~225 mm od narożnika zewnętrznego na wys. ~290 mm, wysokość 2830 mm. Skan daje ścianę **1551 mm** wobec 1622 mm z pomiaru – rozbieżność opisana na stronie.
3. **Model parametryczny** (`src/model.js`, działa w Node i w przeglądarce): części ławki, kontrole, formatki.
4. **Widok** (`src/main.js`): three.js 0.160 + rysunki SVG; pakowanie esbuild do jednego pliku – te same narzędzia co w projekcie [gabinet](../gabinet/).
5. **Model CAD** (Claude 3D Builds): ruch klap i siłowników, kolizje, próba obciążenia klap 120 kg (szacunek, bez zawiasów, wkrętów i klejenia).
6. **Testy**: podgląd w przeglądarce (desktop i telefon), kontrola błędów konsoli, przełączanie wariantów i animacji.

### Narzędzia
Claude (Anthropic, Claude Opus 5.5) w Claude Code · three.js 0.160 · esbuild · Node.js · Python 3 (NumPy, Matplotlib, Pillow) · macOS `sips` (HEIC → JPG).

### Ograniczenia
- Pomiar ściany (1622) i skan (1551) różnią się o 71 mm – przy ławce 1224 mm zmienia to tylko wolny odcinek ściany, ale zmierz ją przed montażem.
- Pozycje drzwi i gniazdka ze skanu (±20–30 mm); kierunek otwierania drzwi nieznany (przy otwieraniu do przedpokoju zostaje ok. 88 mm luzu).
- Kształt stacji odwzorowany ze zdjęcia producenta (proporcje przybliżone); długość przewodu stacji nie sprawdzona.
- Dokowanie przy zakrytym froncie (robot wjeżdża szczeliną 160 mm) i wilgoć przy suszeniu mopów – sprawdzić z robotem przed ostatecznym montażem.
- Listwa przypodłogowa 80 × 15 mm; boki mają z tyłu u dołu podcięcie 20 × 105 mm (5 mm luzu technologicznego i 20 mm na przewód stacji).
- To koncepcja do rozmowy ze stolarzem / ślusarzem, nie dokumentacja wykonawcza; brak obliczeń wytrzymałościowych poza oszacowaniem ugięcia prętów.

### Budowanie
```bash
cd src
npm install      # three@0.160.0, esbuild
node build.mjs   # zapisuje ../index.html
```

---

## English

An interactive design of a hallway shoe bench (1622 mm wall between an inside and an outside corner) with a built-in dock for a **Roborock Saros 20 Flow** robot vacuum. Following the owner's sketch: **(1)** dock compartment, **(2)** lift-up lid above the dock for water tanks and dust bag, **(3)** a rack of steel rods for shoes, so sand and mud drop onto the floor that the robot cleans.

The bench is 1224 mm long (not the full wall); both the dock compartment and the shoe section are closed by fronts with a 160 mm gap underneath for the robot; a single one-piece front stiffens the carcass; both compartments open from the top (dock lid and a seat lid carrying one full-length cushion, both on gas struts, hinged 57 mm off the wall on a fixed rear rail so the cushion clears the wall); a back board from the rack up, side to side, closes the box so no wall anchors are needed. The page shows a 3D model (lid, door and robot animations), two variants (dock left as sketched / mirrored next to the outlet), bench and wall length as parameters, automatic clearance checks, dimensioned 2D drawings, a cut list, steel and hardware lists, and an assembly order. Inputs: hand sketch, 3 photos (used for analysis only, not published), a LiDAR scan (OBJ) analysed in Python, robot and dock dimensions. Built with Claude Opus 5.5 in Claude Code, three.js and esbuild (same tooling as the [gabinet](../gabinet/) project). **Limitations:** the owner's wall measurement (1622 mm) and the scan (1551 mm) disagree by 71 mm; door and outlet positions come from the scan (±20–30 mm); the dock shape is approximated from the maker's photo and its cord length was not verified. This is a concept, not construction documentation.
