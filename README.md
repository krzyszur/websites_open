# websites_open

**EN** – Public pages and small tools built with the help of Claude (Anthropic). Every project lives in its own folder, is described on the menu page (`index.html`) in Polish and English, and has its own `README.md` explaining how it was made and which tools were used.

**PL** – Publiczne strony i małe narzędzia tworzone z pomocą Claude (Anthropic). Każdy projekt ma własny katalog, jest opisany po polsku i angielsku na stronie menu (`index.html`) oraz ma własny `README.md` z opisem, jak powstał i z jakich narzędzi korzystano.

## Projects / Projekty

| Project | Description (EN) | Opis (PL) |
|---|---|---|
| [`buty-narciarskie-oli/`](buty-narciarskie-oli/) | Women's ski boot fitting notes: three boots rated with photos, foot diagram, models to try, size 24.5 stock at Ski Fanatic, map of ski shops in Poland. | Notatki z doboru damskich butów narciarskich: oceny trzech modeli ze zdjęciami, schemat stopy, modele do przymierzenia, dostępność 24,5 w Ski Fanatic, mapa sklepów. |
| [`gabinet/`](gabinet/) | 3D layout planner for a small study + guest room: 15 layouts, day/night mode, collision and passage checks. | Planer 3D małego gabinetu z pokojem gościnnym: 15 układów, tryb dzień/noc, kontrola kolizji i przejść. |
| [`lawka-na-buty/`](lawka-na-buty/) | Hallway shoe bench with a built-in Roborock Saros 20 Flow dock, lift-up lid and steel-rod rack: 3D model, clearance checks, drawings, cut list. | Ławka na buty ze stacją Roborock Saros 20 Flow, podnoszoną klapą i rusztem z prętów: model 3D, kontrole wymiarów, rysunki, formatki. |
| [`mikroperforacja-laser/`](mikroperforacja-laser/) | Laser micro-perforation calculator for SS 304, Cu and Al sheet: wavelength, pulse duration and energy, drilling method, time and machine class. | Kalkulator mikroperforacji laserowej blach SS 304, Cu i Al: długość fali, czas i energia impulsu, metoda wiercenia, czas i klasa maszyny. |
| [`obrazy-nad-pianinem/`](obrazy-nad-pianinem/) | Planner for hanging three framed pictures above a piano on a true-scale wall photo (LiDAR-measured). | Planer zawieszenia trzech obrazów nad pianinem na zdjęciu ściany w skali 1:1 (wymiary z LiDAR). |
| [`piec-do-wypalania-alundu/`](piec-do-wypalania-alundu/) | Alumina (Al2O3) firing furnace simulator: H2/N2 atmosphere, sample cross-section, T(t) chart, process-window optimiser. | Symulator pieca do wypalania alundu (Al2O3): atmosfera H2/N2, przekrój próbki, wykres T(t), optymalizacja okna procesu. |
| [`stek-z-poledwicy/`](stek-z-poledwicy/) | Beef tenderloin steak recipe (PL/EN): prep, searing, oven finish at 180°C, doneness temperature table, resting. | Przepis na stek z polędwicy wołowej (PL/EN): przygotowanie, smażenie, dokończenie w piekarniku 180°C, tabela temperatur, odpoczynek. |

## Structure / Struktura

```
index.html        menu page (PL/EN) / strona menu
README.md         this file / ten plik
.nojekyll         serve files as-is on GitHub Pages
<project>/
  index.html      the page itself / sama strona
  README.md       how it was made, tools, limitations / jak powstała, narzędzia, ograniczenia
  src/            source code (if any) / kod źródłowy (jeśli jest)
```

## Publishing / Publikacja

GitHub Pages: *Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`*. The site is then served at `https://krzyszur.github.io/websites_open/`.

## Adding a project / Dodawanie projektu

1. Create `<project>/index.html` (a single self-contained file is ideal) and `<project>/README.md`.
2. Add a card to `index.html` (copy the `<article class="card">` block) with a PL + EN description, a short “how it was made” and a “tools used” list.
3. Add a row to the table above.

## Note on AI / Uwaga o AI

**EN** – The pages are produced with an AI assistant (Claude Sonnet 5.5 running in Claude Code); the owner provides requirements, measurements and reviews each iteration. Each project README states what was verified and what is only an estimate.

**PL** – Strony powstają z pomocą asystenta AI (Claude Sonnet 5.5 w Claude Code); właściciel dostarcza wymagania i pomiary oraz ocenia każdą iterację. README każdego projektu mówi, co zostało zweryfikowane, a co jest tylko oszacowaniem.

## License / Licencja

No license has been chosen yet – all rights reserved by default. / Licencja nie została jeszcze wybrana – domyślnie wszelkie prawa zastrzeżone.
