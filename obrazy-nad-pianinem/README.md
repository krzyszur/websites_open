# Obrazy nad pianinem / Pictures above the piano

**PL** – Interaktywny planer zawieszenia trzech obrazów w ramach (52×72 cm i dwa 31,4×41,4 cm) na ścianie nad pianinem. Tło to zdjęcie ściany wyprostowane do skali 1:1 w cm; obrazy można przesuwać, a strona pokazuje odstępy, wysokości i miejsca wbicia haczyków. Jeden plik HTML + obrazy w `img/`, bez bibliotek.

**EN** – An interactive planner for hanging three framed pictures (52×72 cm and two 31.4×41.4 cm) on the wall above a piano. The background is a wall photo rectified to a true cm scale; the frames can be dragged and the page shows gaps, heights and where to put the hooks. One HTML file + images in `img/`, no libraries.

## Jak powstała / How it was made

- Wymiary ściany, pianina, kinkietu, włącznika i gniazdek pochodzą ze skanu LiDAR telefonem (dokładność ok. ±2 cm); wymiary ram zmierzył właściciel.
- Wall, piano, lamp, switch and socket dimensions come from a phone LiDAR scan (about ±2 cm); the frame sizes were measured by the owner.
- Tło: zdjęcie ściany wyprostowane homografią dopasowaną do punktów ze skanu (reszty ≤2 cm). Alternatywne tło: ortogonalny render teksturowanego skanu (Blender).
- Background: a wall photo rectified with a homography fitted to points from the scan (residuals ≤2 cm). Alternative background: an orthographic render of the textured scan (Blender).
- Obrazy wycięte ze zdjęcia z korekcją perspektywy. / Picture images were cropped from a photo with perspective correction.

## Narzędzia / Tools

Claude (Anthropic, Claude Opus 5.5) w/in Claude Code · Blender · Python · HTML + CSS + JavaScript (bez bibliotek / no libraries).

## Ograniczenia / Limitations

Pozycje mają dokładność ok. ±2 cm; przed wierceniem zmierz ścianę taśmą. Typ zawieszki i „spadek” (odległość od górnej krawędzi ramy do punktu zawieszenia) są przyjęte (1 zawieszka, 2 cm) – sprawdź na swoich ramach. / Positions are accurate to about ±2 cm; measure the wall with a tape before drilling. Hook type and drop (top of frame to hanging point) are assumed (1 hook, 2 cm) – check them on your frames.
