# Stek z polędwicy wołowej / Beef tenderloin steak

**PL** – Jednostronicowy przepis (PL + EN): plan w skrócie, przygotowanie, smażenie, dokończenie w piekarniku 180°C z czasami wg stopnia wysmażenia, tabela temperatur, odpoczynek krok po kroku, trzy ilustracje SVG (przekroje, położenie sondy, odpoczynek na kratce), odpoczynek (5–10 min, w piekarniku ok. 50–60°C) oraz warianty (reverse sear, polędwica wieprzowa). Jeden plik HTML, działa offline, bez bibliotek i bez śledzenia.

**EN** – A single-page recipe (PL + EN): prep, searing, finishing in a 180°C oven, a doneness temperature table (with a doneness picker), resting (5–10 min, in an oven at about 50–60°C) and variations (reverse sear, pork tenderloin). One HTML file, works offline, no libraries, no tracking.

## Jak powstała / How it was made

- Treść pochodzi z odpowiedzi Claude (Claude Sonnet 5.5) na pytanie „jak zrobić steka z polędwicy i w jakiej temperaturze powinien odpoczywać w piekarniku”; zamieniona na stronę HTML.
- Content comes from a Claude (Claude Sonnet 5.5) answer to “how to cook a tenderloin steak and at what oven temperature it should rest”, turned into an HTML page.
- Przełącznik PL/EN i styl menu jak w `index.html` repozytorium; tryb ciemny z `prefers-color-scheme`.
- The PL/EN switch and styling follow the repository menu page; dark mode via `prefers-color-scheme`.

## Narzędzia / Tools

Claude (Anthropic) · HTML + CSS + JavaScript (bez bibliotek / no libraries) · Playwright + headless Chromium (zrzut ekranu na szerokości telefonu i kontrola błędów konsoli / phone-width screenshot and console-error check).

## Ograniczenia / Limitations

Temperatury to wartości orientacyjne z popularnych praktyk kulinarnych, nie zweryfikowane eksperymentem; zawsze mierz temperaturę sondą. / The temperatures are indicative values from common cooking practice, not verified by experiment; always measure with a probe.
