# Piec do wypalania alundu / Alumina firing furnace simulator

**PL** – Interaktywny symulator procesu wypalania powłoki alundu (Al2O3) na rdzeniu katody w piecu wodorowym: nastawy pieca (temperatura, czas, przepływ i wilgotność H2/N2), przekrój próbki (rdzeń prostokątny z zaokrągleniem krawędzi, powłoka, spoiwo organiczne lub Al(NO3)3), wykres T(t), łódka z 9 próbkami oraz zakładka optymalizacji (mapa okna procesu T×t, wyszukiwanie losowe + Hooke–Jeeves). Jeden plik HTML, działa offline (czcionki Google opcjonalne, z zamiennikami systemowymi).

**EN** – An interactive simulator of firing an alumina (Al2O3) coating on a cathode core in a hydrogen furnace: furnace settings (temperature, time, H2/N2 flow and humidity), sample cross-section (rectangular core with rounded edges, coating, organic or Al(NO3)3 binder), T(t) chart, a boat with 9 samples and an optimisation tab (T×t process-window map, random search + Hooke–Jeeves). One HTML file, works offline (Google Fonts optional, system fallbacks).

## Jak powstała / How it was made

- Parametry procesu (1650±50 °C, 1–10 min, wilgotny H2) pochodzą z rozdz. 7 książki M.A. Lebiedinskiego o technologii elektropróżniowej. / Process parameters come from ch. 7 of M.A. Lebiedinski's vacuum-tube technology book.
- Model jest poglądowy (nie skalibrowany doświadczalnie); powstał w iteracjach z Claude. / The model is illustrative (not calibrated experimentally); built iteratively with Claude.

## Narzędzia / Tools

Claude (Anthropic) · HTML + CSS + JavaScript (bez bibliotek / no libraries).

## Ograniczenia / Limitations

Wyniki są orientacyjne i nie zastępują prób na piecu. / Results are indicative and do not replace furnace trials.
