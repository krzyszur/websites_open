  // ---------- zakładka P&ID (propozycja) ----------
  {
    const svg = document.querySelector('svg.pid'), info = document.getElementById('pid-info'), st = document.getElementById('pid-status');
    const INFO = {
      'PR-1': ['Reduktor H₂', 'Zmniejsza ciśnienie z butli do ok. 1–2 bar (g).', 'Reduktor do wodoru, dwustopniowy, z manometrami; materiały i gwinty zgodne z H₂.', 'Stabilne ciśnienie przed MFC jest warunkiem dokładnego przepływu.'],
      'PR-2': ['Reduktor N₂', 'Zmniejsza ciśnienie z butli N₂ do ok. 1–2 bar (g) dla MFC.', 'Ten sam zakres co PR-1; można zastąpić instalacją N₂ z zakładu.', 'Wspólny reduktor dla dozowania i płukania upraszcza układ.'],
      'HV-1': ['Zawór ręczny H₂', 'Odcięcie butli ręcznie, np. po pracy lub przy serwisie.', 'Zawór kulowy lub igłowy, korpus nierdzewny.', 'Niezależne od automatyki odcięcie wodoru.'],
      'HV-2': ['Zawór ręczny N₂', 'Ręczne odcięcie N₂.', 'Zawór kulowy.', 'Pozwala odciąć cały układ N₂ przy wymianie butli.'],
      'FA-1': ['Przerywacz płomienia H₂', 'Zatrzymuje cofnięcie płomienia do butli lub reduktora.', 'Przerywacz do H₂ przy butli, certyfikowany.', 'Wodór ma bardzo szeroki zakres palności, więc przerywacz stawia się na wejściu i na wylocie.'],
      'FA-2': ['Przerywacz płomienia na wylocie', 'Chroni bełkotkę i komorę przed cofnięciem płomienia z palnika.', 'Przerywacz do H₂ na linii wylotowej.', 'Druga bariera obok bełkotki, która jest też zamknięciem hydraulicznym.'],
      'SV-1': ['Zawór elektromagnetyczny H₂, NC', 'Otwiera dopływ H₂ do układu. Zamknięty bez prądu.', 'Zawór normalnie zamknięty, nierdzewny, do H₂, zasilany z przekaźnika bezpieczeństwa.', 'Awaryjnie (utrata zasilania, STOP, brak płomienia, brak wody) zamyka H₂ sam.'],
      'SV-2': ['Zawór awaryjnego płukania N₂, NO', 'Równoległa gałąź wokół FIC-2 z dławikiem RO-1, otwarta bez prądu.', 'Zawór normalnie otwarty, nierdzewny, w szereg z dławikiem RO-1 (ok. 20 l/min).', 'Przy braku zasilania MFC zamyka się, więc bez tej gałęzi nie byłoby płukania. Dławik ogranicza przepływ do bezpiecznej wartości.'],
      'FIC-1': ['Regulator przepływu H₂ (MFC)', 'Dozuje wodór do mieszaniny.', 'Termiczny MFC, 0–5 l/min, kalibrowany na H₂, dokładność ok. ±1 % zakresu.', 'Robocze 3 l/min H₂ (ok. 180 l/h) z koncepcji pieca v0.1 mieści się w środku zakresu.'],
      'FIC-2': ['Regulator przepływu N₂ (jedyne MFC azotu)', 'Dozuje N₂ do mieszaniny H₂/N₂ i jest też źródłem N₂ do płukania komory.', 'Termiczny MFC, 0–30 l/min, kalibrowany na N₂.', 'Jedno MFC wystarcza: przy płukaniu idzie pełny przepływ przez mieszalnik i suchy bypass, przy pracy mały przepływ do mieszaniny (albo zero dla czystego H₂).'],
      'CV-1': ['Zawór zwrotny H₂', 'Zapobiega cofaniu się gazu z mieszalnika do linii H₂.', 'Zawór zwrotny, mały opór otwarcia.', 'Chroni MFC i butlę przed zanieczyszczeniem N₂ lub wilgocią.'],
      'CV-2': ['Zawór zwrotny N₂', 'Zapobiega cofaniu H₂ do linii N₂.', 'Zawór zwrotny.', 'Obie linie wchodzą do wspólnego węzła, więc każda ma własną zaporę.'],
      'M-1': ['Mieszalnik gazów', 'Miesza H₂ i N₂ przed rozdziałem na gałąź mokrą i suchą.', 'Prosty trójnik z wkładką mieszającą (kilka cm).', 'Bypass i nawilżanie są za mieszalnikiem, więc wystarcza jedno MFC azotu, a skład gazu jest taki sam w obu gałęziach.'],
      'HUM-1': ['Nawilżacz (saturator)', 'Nasyca gałąź mokrą parą wodną w temperaturze kąpieli.', 'Naczynie nierdzewne lub szklane z rurką zanurzoną w wodzie demineralizowanej, w termostacie TB-1 (np. 30 °C).', 'Gaz za nawilżaczem ma punkt rosy równy temperaturze kąpieli, a po zmieszaniu z gazem suchym spada do zadanej wartości. Punkt rosy nie może przekroczyć temperatury kąpieli.'],
      'TIC-1': ['Regulacja temperatury kąpieli', 'Utrzymuje stałą temperaturę wody w nawilżaczu.', 'Termostat z grzaniem, czujnik Pt100, np. 30 °C (20–40 °C).', 'Stała temperatura kąpieli upraszcza regulację: punkt rosy ustawia bypass FCV-1, nie termostat.'],
      'AIT-1': ['Czujnik punktu rosy', 'Mierzy punkt rosy gazu wchodzącego do komory i zamyka pętlę na FCV-1.', 'Pojemnościowy lub z lustrem schładzanym, odporny na H₂, zakres −20…+40 °C.', 'Mierzy gaz po zmieszaniu gałęzi i za linią grzaną, więc widzi gaz, nie skropliny.'],
      'HT-1': ['Linia grzana (do wlotu HX-1)', 'Utrzymuje rurę od nawilżacza do wymiennika powyżej punktu rosy.', 'Taśma grzejna z czujnikiem temperatury, nastawa ≥ T kąpieli + 10 °C.', 'Gałąź mokra wychodzi z nawilżacza z punktem rosy równym temperaturze kąpieli, więc to ona wyznacza minimum. Za HX-1 gaz jest podgrzany ciepłem wylotu, więc dalszego grzania rury do komory nie trzeba.'],
      'PIT-1': ['Ciśnienie na wlocie komory', 'Kontroluje ciśnienie gazu przed komorą.', 'Przetwornik 0–2 bar abs.', 'Wzrost ciśnienia oznacza zatkany wylot; spadek oznacza nieszczelność.'],
      'R-1': ['Komora reaktora z płaszczem wodnym', 'Miejsce wypalania: grzałka z blachy Mo, ekrany, katody z alundem.', 'Stal 316L, płaszcz wodny, Ø440 × 250 mm w świetle (ok. 38 l), przepusty prądowe 1000 A chłodzone wodą, wziernik pirometru.', 'Parametry z koncepcji pieca v0.1 i z modelu grzałki (ok. 700 A, 3,7 V, 2,6 kW przy 3 ekranach w H₂).'],
      'TE-1': ['Termopara typu C', 'Pomiar temperatury w komorze i zabezpieczenie nadtemperaturowe.', 'W–Re (typ C) do 2300 °C w H₂.', 'Niezależna od pirometru, służy do kalibracji i zabezpieczenia.'],
      'TE-2': ['Pirometr dwubarwny', 'Pomiar temperatury próbek przez wziernik.', 'Pirometr dwubarwny z zakresem 800–2000 °C.', 'Książka Lebiedińskiego opisuje sterowanie pirometrem i stoperem; okno procesu jest wąskie (±50 K).'],
      'PIT-2': ['Ciśnienie na wylocie', 'Mierzy nadciśnienie w komorze po stronie wylotu.', 'Przetwornik 0–200 mbar (g).', 'Pozwala wykryć zatkanie bełkotki lub palnika.'],
      'PSV-1': ['Zawór nadmiarowy', 'Odpuszcza gaz do wyciągu, gdy ciśnienie przekroczy zadany próg.', 'Ok. 50 mbar (g), wylot do wyciągu.', 'Chroni komorę i szklany wziernik przed nadciśnieniem, gdyby wylot zatkał się.'],
      'BB-1': ['Bełkotka olejowa', 'Zamknięcie hydrauliczne na wylocie, zatrzymuje cofanie się powietrza.', 'Naczynie z olejem lub wodą, słup ok. 5–20 mbar.', 'Utrzymuje niewielkie nadciśnienie w komorze. Gaz po HX-1 jest już chłodny, więc olej się nie przegrzewa.'],
      'B-1': ['Palnik wylotowy H₂', 'Spala wodór opuszczający komorę, zanim trafi do pomieszczenia.', 'Dysza z zapalnikiem ciągłym pod okapem wyciągu. Moc ok. 0,18 kW na każdy l/min H₂.', 'Dla 3 l/min to ok. 0,5 kW, jak w koncepcji v0.1. Mieszanina z dużą ilością N₂ i pary może wymagać zapalnika stałego i podtrzymania płomienia.'],
      'IG-1': ['Zapalnik', 'Zapala i podtrzymuje płomień pilotowy.', 'Iskrownik z płomieniem pilotowym lub grzałka zapłonowa; do uzgodnienia.', 'Płomień na palniku jest warunkiem otwarcia SV-1.'],
      'BS-1': ['Czujnik płomienia', 'Potwierdza, że wylot jest zapalony.', 'Czujnik UV lub jonizacyjny.', 'Brak płomienia zamyka SV-1 i uruchamia płukanie N₂.'],
      'AE-1': ['Detektor H₂ w pomieszczeniu', 'Wykrywa wyciek wodoru do pomieszczenia.', 'Czujnik H₂ pod sufitem: alarm 10 % DGW, odcięcie 25 % DGW (DGW wodoru: 4 %).', 'Ostatnia bariera, gdyby wodór wyciekł poza układ.'],
      'FS-1': ['Czujnik przepływu wody', 'Pilnuje, że płaszcz wodny jest chłodzony.', 'Przepływomierz lub przełącznik przepływu.', 'Brak chłodzenia przy 1600 °C grozi uszkodzeniem uszczelek i przepustów. Wyzwala STOP.'],
      'RO-1': ['Dławik przepływu awaryjnego', 'Ogranicza przepływ N₂ w gałęzi awaryjnej SV-2.', 'Kryza lub zawór igłowy ustawiony na ok. 20 l/min.', 'Pięć objętości komory (ok. 190 l) przy 20 l/min to ok. 9,5 min. Dla większej komory zwiększ dławik albo wydłuż czas.'],
      'XV-1': ['Zawór odcinający gałąź mokrą, NC', 'Włącza gazowanie przez nawilżacz HUM-1.', 'Zawór normalnie zamknięty, otwierany tylko w pracy.', 'Przy płukaniu N₂, płukaniu powietrzem i awarii gaz idzie wyłącznie suchym bypassem.'],
      'FCV-1': ['Zawór regulacyjny bypassu (suchy)', 'Reguluje, jaka część gazu omija nawilżacz, czyli ustawia punkt rosy.', 'Zawór regulacyjny z siłownikiem, otwiera się sam bez sygnału, regulator PID w PLC z AIT-1.', 'Punkt rosy zależy od udziału gazu mokrego: Td wynika z psat(Td) = f · psat(T kąpieli). Przy płukaniu zawór jest otwarty na całość.'],
      'PR-3': ['Reduktor powietrza', 'Obniża ciśnienie sprężonego powietrza do ok. 1–2 bar (g).', 'Reduktor z manometrem.', 'Powietrze serwisowe ma płynąć łagodnie i nie przekraczać ciśnienia komory.'],
      'FL-1': ['Filtr i osuszacz powietrza', 'Usuwa olej, cząstki i wilgoć z powietrza.', 'Filtr koalescencyjny i osuszacz, punkt rosy poniżej −20 °C.', 'Olej i wilgoć z instalacji powietrza zanieczyściłyby grzałkę Mo i komorę.'],
      'HV-3': ['Zawór ręczny powietrza', 'Ręczne odcięcie linii powietrza.', 'Zawór kulowy.', 'Linia powietrza jest odcięta, gdy nie trwa serwis.'],
      'SV-3': ['Zawór powietrza serwisowego, NC', 'Wpuszcza powietrze do komory po płukaniu N₂.', 'Zawór normalnie zamknięty, nierdzewny.', 'Otwiera się tylko po spełnieniu blokad: SV-1 zamknięty, T w komorze < 200 °C, komora spłukana N₂. Dopóki jest otwarty, SV-1 jest zablokowany.'],
      'FI-1': ['Wskaźnik przepływu powietrza', 'Pokazuje przepływ powietrza serwisowego i pozwala go ustawić.', 'Rotametr z zaworem, 0–60 l/min.', 'Powietrze wypiera N₂ po tej samej drodze co N₂. Cztery objętości komory (ok. 150 l) przy 30 l/min to ok. 5 min.'],
      'CV-5': ['Zawór zwrotny powietrza', 'Zapobiega cofaniu gazu procesowego do linii powietrza.', 'Zawór zwrotny.', 'Powietrze i wodór nigdy nie mogą spotkać się w linii powietrza.'],
      'AIT-2': ['Analizator tlenu na wylocie', 'Potwierdza, że komora jest wypełniona powietrzem, a nie azotem.', 'Czujnik O₂ (cyrkonowy lub elektrochemiczny), zakres 0–25 %, próg 19,5 %.', 'Azot nie ma zapachu i dusi bez ostrzeżenia. Tylko pomiar O₂ pozwala bezpiecznie zwolnić pokrywę.'],
      'DL-1': ['Zamek pokrywy komory', 'Blokuje otwarcie komory, dopóki w środku jest za mało tlenu lub jest gorąco.', 'Zamek elektromagnetyczny z sygnałem z przekaźnika bezpieczeństwa.', 'Zwalnia się, gdy AIT-2 pokazuje O₂ ≥ 19,5 % przez zadany czas i T < 60 °C. Technik nie otwiera komory pełnej azotu.'],
      'HX-1': ['Wymiennik rekuperacyjny (przeciwprąd)', 'Gaz wylotowy z komory oddaje ciepło gazowi wlotowemu: wlot jest podgrzewany, wylot chłodzony.', 'Rura w rurze lub płytowy, stal 316L lub Inconel po stronie gorącej, szczelny, ε ok. 0,7–0,9, z możliwością czyszczenia.', 'Wylot z komory jest gorący i zagrażałby bełkotce olejowej, przerywaczowi FA-2 i zaworowi PSV-1. Wlot po HX jest gorący, więc nie skrapla wody, a linia grzana HT-1 kończy się przed HX. Przy 3 l/min odzysk ciepła jest mały (rzędu 20–40 W wobec 2,6 kW grzałki), więc to głównie chłodzenie wylotu i podgrzew wlotu, nie oszczędność energii.'],
      'TT-4': ['Temperatura gazu za HX-1 (wylot)', 'Pilnuje temperatury gazu płynącego do bełkotki i palnika.', 'Termopara typ K lub Pt100: alarm > 150 °C, STOP > 200 °C.', 'Chroni olej w bełkotce, przerywacz FA-2 i zawór nadmiarowy. Rośnie przy zanieczyszczeniu lub awarii wymiennika.'],
      'TT-3': ['Temperatura wody powrotnej', 'Alarm przy przegrzaniu płaszcza.', 'Pt100, alarm > 45 °C.', 'Wczesne ostrzeżenie przed utratą chłodzenia.']
    };
    const ALL = ['SV-1', 'SV-2', 'SV-3', 'XV-1', 'FCV-1'];
    const MODES = {
      idle: { open: [], seg: [], flame: false, text: 'Postój: butle i powietrze zamknięte zaworami ręcznymi, zawory automatyczne zamknięte, brak przepływu.' },
      purge: { open: ['FCV-1'], seg: ['n2src', 'n2mfc', 'n2out', 'mix0', 'dry', 'mix2a', 'mix3', 'out', 'cw'], flame: true, text: 'Płukanie N₂: jedno MFC azotu (FIC-2) daje pełny przepływ do mieszalnika. XV-1 jest zamknięty, więc gaz idzie suchym bypassem FCV-1 z pominięciem nawilżacza, przez komorę do palnika.' },
      run: { open: ['SV-1', 'XV-1', 'FCV-1'], seg: ['h2', 'mix0', 'wet', 'mix2a', 'mix3', 'out', 'cw'], flame: true, text: 'Praca: SV-1 i XV-1 otwarte. H₂ (i N₂, jeśli ustawiono) mieszają się w M-1 i dzielą na gałąź mokrą przez HUM-1 i suchy bypass FCV-1. Po zmieszaniu gaz idzie linią grzaną przez AIT-1 do wymiennika HX-1, gdzie podgrzewa go gaz wylotowy, a potem do komory. Ochłodzony wylot spala B-1.' },
      air: { open: ['SV-3'], seg: ['air', 'mix3', 'out', 'cw'], flame: true, text: 'Płukanie powietrzem (serwis): po płukaniu N₂ i przy T < 200 °C otwiera się SV-3. SV-1 jest zablokowany, N₂ zamknięty. Zamek pokrywy DL-1 zwalnia się, gdy AIT-2 pokazuje O₂ ≥ 19,5 %. Technik nie otwiera komory pełnej azotu.' },
      stop: { open: ['SV-2', 'FCV-1'], seg: ['n2src', 'n2fs', 'n2out', 'mix0', 'dry', 'mix2a', 'mix3', 'out', 'cw'], flame: true, alarm: true, text: 'AWARIA / STOP: SV-1 zamknięty (NC), SV-2 otwarty (NO) i płucze N₂ przez dławik RO-1, FCV-1 otwarty (sucho), XV-1 zamknięty, zasilacz grzałki wyłączony. To samo dzieje się przy utracie zasilania.' }
    };
    let mode = 'idle';
    svg.classList.add('live');
    const inp = { v: document.getElementById('pid-v'), nn: document.getElementById('pid-nn'), tn: document.getElementById('pid-tn'), na: document.getElementById('pid-na'), ta: document.getElementById('pid-ta'), qem: document.getElementById('pid-qem'), qw: document.getElementById('pid-qw'), len: document.getElementById('pid-len'), vmax: document.getElementById('pid-vmax'), dpmax: document.getElementById('pid-dpmax'), tg: document.getElementById('pid-tg'), eps: document.getElementById('pid-eps'), h2: document.getElementById('pid-h2'), n2: document.getElementById('pid-n2'), tb: document.getElementById('pid-tb'), td: document.getElementById('pid-td') };
    const f1 = (x, d = 1) => x.toLocaleString('pl-PL', { minimumFractionDigits: d, maximumFractionDigits: d });
    const psat = t => 6.112 * Math.exp(17.62 * t / (243.12 + t));
    function calc() {
      const h = +inp.h2.value, n = +inp.n2.value, tb = +inp.tb.value, tg = +inp.tg.value, eps = +inp.eps.value;
      inp.td.max = tb; if (+inp.td.value > tb) inp.td.value = tb;
      const td = +inp.td.value;
      document.getElementById('pid-h2o').textContent = f1(h) + ' l/min';
      document.getElementById('pid-n2o').textContent = f1(n) + ' l/min';
      document.getElementById('pid-tbo').textContent = tb + ' °C';
      document.getElementById('pid-tdo').textContent = td + ' °C';
      document.getElementById('pid-tgo').textContent = tg + ' °C';
      document.getElementById('pid-epso').textContent = f1(eps, 2);
      const xw = psat(td) / 1013.25, fw = psat(td) / psat(tb);
      const dry = h + n, xh = (1 - xw) * h / dry, total = dry / (1 - xw);
      const fl = h / dry * 100, tci = tb + 10;
      const rows = [
        ['Przepływ gazu suchego (H₂ + N₂)', f1(dry) + ' l/min'],
        ['przez nawilżacz HUM-1 (XV-1)', f1(dry * fw) + ' l/min (' + f1(fw * 100, 0) + ' %)'],
        ['suchym bypassem (FCV-1)', f1(dry * (1 - fw)) + ' l/min'],
        ['Przepływ mokrego gazu do komory', f1(total) + ' l/min'],
        ['H₂ w gazie suchym', f1(fl, 0) + ' %'],
        ['Para wodna w gazie', f1(xw * 100) + ' %'],
        ['Stosunek pH₂O/pH₂', f1(xw / xh, 3)],
        ['Linia HT-1 (do HX-1) co najmniej', (tb + 10) + ' °C'],
        ['Gaz wlotowy za HX-1', f1(tci + eps * (tg - tci), 0) + ' °C'],
        ['Gaz wylotowy za HX-1', f1(tg - eps * (tg - tci), 0) + ' °C'],
        ['Margines wylotu nad punktem rosy', f1(tg - eps * (tg - tci) - td, 0) + ' K'],
        ['Moc odzyskana w HX-1', f1(total / 60 * 1.3 * eps * (tg - tci), 0) + ' W'],
        ['Moc palnika B-1 (z H₂)', f1(h * 0.18, 2) + ' kW']
      ];
      document.getElementById('pid-rd').innerHTML = rows.map(r => '<span>' + r[0] + '</span><b>' + r[1] + '</b>').join('')
        + '<span class="' + (fl > 4 ? 'bad' : 'ok') + '">' + (fl > 4 ? 'Gaz suchy jest palny (H₂ > 4 %)' : 'H₂ poniżej 4 %: poza zakresem palności') + '</span><b></b>'
        + (tg - eps * (tg - tci) - td < 15 ? '<span class="bad">Wylot za HX-1 blisko punktu rosy: ryzyko skroplin</span><b></b>' : '') + (fw < 0.1 ? '<span class="bad">Bypass prawie cały otwarty: regulacja punktu rosy gruba, obniż temperaturę kąpieli</span><b></b>' : '');
      return { h, n, td, fw };
    }

    // ---------- dobór rurek ----------
    const TUBES = [[3, .5], [4, .5], [6, 1], [8, 1], [10, 1], [12, 1], [16, 1.5], [20, 2], [25, 2], [32, 2], [40, 2], [50, 2]];
    const MFCS = [0.5, 1, 2, 5, 10, 20, 30, 50, 100, 200];
    const SP = { H2: { M: 2.016, mu: 8.8e-6 }, N2: { M: 28.01, mu: 17.6e-6 }, AIR: { M: 28.96, mu: 18.1e-6 }, H2O: { M: 18.02, mu: 9.7e-6 } };
    const stdMfc = x => MFCS.find(r => r >= x) || MFCS[MFCS.length - 1];
    function gasProps(g, T, p) {
      const ks = Object.keys(g).filter(k => g[k] > 0), tot = ks.reduce((a, k) => a + g[k], 0), Tk = T + 273.15;
      const x = {}; ks.forEach(k => x[k] = g[k] / tot);
      const mu = {}; ks.forEach(k => mu[k] = SP[k].mu * Math.pow(Tk / 293.15, 0.7));
      const Mm = ks.reduce((a, k) => a + x[k] * SP[k].M, 0);
      let m = 0;
      ks.forEach(i => {
        let den = 0;
        ks.forEach(k => { const ph = Math.pow(1 + Math.sqrt(mu[i] / mu[k]) * Math.pow(SP[k].M / SP[i].M, 0.25), 2) / Math.sqrt(8 * (1 + SP[i].M / SP[k].M)); den += x[k] * ph; });
        m += x[i] * mu[i] / den;
      });
      return { rho: Mm * 1e-3 * p * 1e5 / (8.314 * Tk), mu: m };
    }
    function evalTube(c, tube, p, Leq) {
      const D = (tube[0] - 2 * tube[1]) / 1000, A = Math.PI * D * D / 4;
      const Qa = c.Q / 60000 * (c.T + 273.15) / 273.15 * 1.01325 / p, v = Qa / A;
      const g = gasProps(c.gas, c.T, p), Re = g.rho * v * D / g.mu;
      const f = Re < 2300 ? 64 / Re : 0.25 / Math.pow(Math.log10(1.5e-6 / (3.7 * D) + 5.74 / Math.pow(Re, 0.9)), 2);
      return { v, dp: f * (Leq / D) * g.rho * v * v / 2 / 100, Qa: Qa * 60000 };
    }
    function pickTube(cases, p, Leq, vmax, dpmax) {
      let last;
      for (const t of TUBES) {
        const ev = cases.map(c => ({ ...evalTube(c, t, p, Leq), c }));
        const worst = ev.reduce((a, b) => (b.v > a.v ? b : a)), dpw = Math.max(...ev.map(e => e.dp));
        last = { t, v: worst.v, dp: dpw, Qa: worst.Qa, c: worst.c, ok: false };
        if (worst.v <= vmax && dpw <= dpmax) { last.ok = true; return last; }
      }
      return last;
    }
    function sizeCalc() {
      const V = +inp.v.value, Nn = +inp.nn.value, tn = +inp.tn.value, Na = +inp.na.value, ta = +inp.ta.value, Qem = +inp.qem.value, Qw = +inp.qw.value;
      const Lm = +inp.len.value, vmax = +inp.vmax.value, dpmax = +inp.dpmax.value;
      const h = +inp.h2.value, n = +inp.n2.value, tb = +inp.tb.value, td = +inp.td.value, tg = +inp.tg.value, eps = +inp.eps.value;
      const o = id => document.getElementById(id);
      o('pid-vo').textContent = V + ' l'; o('pid-nno').textContent = Nn + ' ×'; o('pid-tno').textContent = f1(tn) + ' min';
      o('pid-nao').textContent = Na + ' ×'; o('pid-tao').textContent = f1(ta) + ' min'; o('pid-qemo').textContent = Qem + ' l/min';
      o('pid-qwo').textContent = Qw + ' l/min'; o('pid-leno').textContent = f1(Lm) + ' m'; o('pid-vmaxo').textContent = vmax + ' m/s'; o('pid-dpmaxo').textContent = dpmax + ' mbar';
      const Qp = Nn * V / tn, Qa = Na * V / ta, R1 = stdMfc(1.25 * h), R2 = stdMfc(1.25 * Math.max(n, Qp));
      const fl = h / (h + n) * 100, nH1 = Math.max(0, Math.log(fl / 1)), nH04 = Math.max(0, Math.log(fl / 0.4)), nO2 = Math.log(1 / (1 - 19.5 / 20.9));
      const tem = Nn * V / Qem;
      const q = (a, b, c, d) => '<span>' + a + '</span><b class="' + (d || '') + '">' + b + '</b>';
      o('pid-size-rd').innerHTML =
        q('Płukanie N₂: przepływ (N · V / t)', f1(Qp) + ' l/min') +
        q('Proponowany zakres MFC N₂ (FIC-2), ≥ 1,25 ×', R2 + ' l/min') +
        q('Proponowany zakres MFC H₂ (FIC-1), ≥ 1,25 ×', R1 + ' l/min') +
        q('H₂ po ' + Nn + ' wymianach (idealne mieszanie)', f1(fl * Math.exp(-Nn), 2) + ' %', fl * Math.exp(-Nn) < 1 ? 'ok' : 'bad') +
        q('Wymian N₂ do H₂ < 1 % / < 0,4 % (10 % DGW)', f1(nH1) + ' / ' + f1(nH04), Nn >= nH04 ? 'ok' : 'bad') +
        q('Czas płukania N₂ w trybie awaryjnym (RO-1, ' + Qem + ' l/min)', f1(tem) + ' min', tem > 10 ? 'bad' : 'ok') +
        q('Płukanie powietrzem: przepływ (N · V / t)', f1(Qa) + ' l/min') +
        q('O₂ po ' + Na + ' wymianach powietrza', f1(20.9 * (1 - Math.exp(-Na)), 1) + ' %', 20.9 * (1 - Math.exp(-Na)) >= 19.5 ? 'ok' : 'bad') +
        q('Wymian powietrza do O₂ ≥ 19,5 %', f1(nO2), Na >= nO2 ? 'ok' : 'bad') +
        q('Czas płukania komory ' + V + ' l: N₂ + powietrze', f1(tn + ta) + ' min');
      const tci = tb + 10, Tc = tci + eps * (tg - tci), Th = tg - eps * (tg - tci), xs = psat(tb) / 1013.25, xw = psat(td) / 1013.25;
      const dry = h + n, wet = (Qd, x, T) => ({ Q: Qd / (1 - x), T, gas: { H2: h, N2: n, H2O: Qd * x / (1 - x) } });
      const mixrun = T => ({ Q: dry, T, gas: { H2: h, N2: Math.max(n, 1e-9) } });
      const prg = T => ({ Q: Qp, T, gas: { N2: 1 } }), air = T => ({ Q: Qa, T, gas: { AIR: 1 } });
      const LINES = [
        ['h2up', 'H₂: butla → FIC-1 (2,5 bar abs)', 'H₂', 2.5, [{ Q: R1, T: 20, gas: { H2: 1 } }]],
        ['h2dn', 'H₂: FIC-1 → M-1', 'H₂', 1.1, [{ Q: R1, T: 20, gas: { H2: 1 } }]],
        ['n2up', 'N₂: butla → FIC-2 (2,5 bar abs)', 'N₂', 2.5, [{ Q: R2, T: 20, gas: { N2: 1 } }]],
        ['n2dn', 'N₂: FIC-2 → M-1', 'N₂', 1.1, [{ Q: R2, T: 20, gas: { N2: 1 } }]],
        ['mix', 'Za M-1, przed rozdziałem', 'H₂/N₂ suche', 1.1, [mixrun(20), prg(20)]],
        ['wet', 'Gałąź mokra: XV-1 → HUM-1 → złączenie (f = 1)', 'H₂/N₂/H₂O', 1.1, [wet(dry, xs, tb)]],
        ['dry', 'Bypass suchy: FCV-1 (f = 0)', 'H₂/N₂ lub N₂', 1.1, [mixrun(20), prg(20)]],
        ['cold', 'Linia grzana HT-1 → HX-1', 'mokry gaz, N₂, powietrze', 1.1, [wet(dry, xw, tci), prg(20), air(20)]],
        ['hotseg', 'Komora → HX-1 (gorący wylot)', 'wylot', 1.05, [wet(dry, xw, Math.round(tg)), prg(150), air(100)]],
        ['hotin', 'HX-1 → komora (podgrzany wlot)', 'wlot', 1.1, [wet(dry, xw, Math.round(Tc)), prg(60), air(60)]],
        ['afterhx', 'HX-1 → BB-1 → FA-2 → B-1', 'ochłodzony wylot', 1.03, [wet(dry, xw, Math.round(Th)), prg(60), air(40)]],
        ['air', 'Powietrze serwisowe: SV-3 → węzeł wlotu', 'powietrze', 1.1, [air(20)]],
        ['em', 'Awaryjny N₂: SV-2 → RO-1', 'N₂', 1.1, [{ Q: Qem, T: 20, gas: { N2: 1 } }]]
      ];
      const rows = [];
      LINES.forEach(([id, name, med, p, cases]) => {
        const r = pickTube(cases, p, Lm * 1.5, vmax, dpmax);
        const lab = document.querySelector('svg.pid .flow[data-ln="' + id + '"]');
        if (lab) lab.textContent = f1(r.c.Q, r.c.Q < 10 ? 1 : 0) + '·Ø' + r.t[0];
        rows.push('<tr><td>' + name + '</td><td>' + med + '</td><td class="n">' + Math.round(r.c.T) + '</td><td class="n">' + f1(r.c.Q, r.c.Q < 10 ? 1 : 0) + '</td><td class="n">' + f1(r.Qa, r.Qa < 10 ? 1 : 0) + '</td><td class="n ' + (r.ok ? '' : 'bad') + '">' + r.t[0] + '×' + r.t[1] + (r.ok ? '' : ' !') + '</td><td class="n">' + f1(r.v) + '</td><td class="n">' + f1(r.dp, r.dp < 10 ? 2 : 1) + '</td></tr>');
      });
      const wl = document.querySelector('svg.pid .flow[data-ln="cw"]');
      const wt = TUBES.find(t => { const D = (t[0] - 2 * t[1]) / 1000; return Qw / 60000 / (Math.PI * D * D / 4) <= 1.5; }) || TUBES[TUBES.length - 1];
      const wD = (wt[0] - 2 * wt[1]) / 1000, wv = Qw / 60000 / (Math.PI * wD * wD / 4);
      if (wl) wl.textContent = f1(Qw, 0) + '·Ø' + wt[0];
      rows.push('<tr><td>Woda chłodząca: CH-1 ↔ płaszcz R-1 (v ≤ 1,5 m/s)</td><td>woda</td><td class="n">25</td><td class="n">' + f1(Qw, 0) + ' l/min</td><td class="n">' + f1(Qw, 0) + ' l/min</td><td class="n">' + wt[0] + '×' + wt[1] + '</td><td class="n">' + f1(wv) + '</td><td class="n">–</td></tr>');
      o('pid-size-tbody').innerHTML = rows.join('');
    }
    function apply() {
      const m = MODES[mode], { n, fw } = calc();
      svg.querySelectorAll('.valve').forEach(v => { const id = v.dataset.id, o = m.open.includes(id); v.classList.toggle('open', o); v.classList.toggle('closed', !o && ALL.includes(id)); });
      const act = new Set(m.seg);
      if (mode === 'run') {
        if (n > 0) ['n2src', 'n2mfc', 'n2out'].forEach(g => act.add(g)); else act.delete('n2out');
        if (fw < 0.98) act.add('dry');
      }
      svg.querySelectorAll('.seg').forEach(s => s.classList.toggle('on', act.has(s.dataset.g)));
      svg.classList.toggle('flame-on', m.flame);
      st.textContent = m.text; st.classList.toggle('alarm', !!m.alarm);
      document.querySelectorAll('.pid-modes button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      sizeCalc();
    }
    document.querySelectorAll('.pid-modes button').forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; apply(); }));
    Object.values(inp).forEach(i => i.addEventListener('input', apply));
    function show(id) {
      const d = INFO[id]; if (!d) return;
      svg.querySelectorAll('.cmp.sel').forEach(e => e.classList.remove('sel'));
      svg.querySelectorAll('.cmp').forEach(e => { if (e.dataset.id === id) e.classList.add('sel'); });
      info.innerHTML = '<h3>' + d[0] + ' <span class="tagname">' + id + '</span></h3><dl><dt>Funkcja</dt><dd>' + d[1] + '</dd><dt>Dane</dt><dd>' + d[2] + '</dd><dt>Dlaczego</dt><dd>' + d[3] + '</dd></dl>';
    }
    svg.querySelectorAll('.cmp').forEach(e => {
      e.addEventListener('click', () => show(e.dataset.id));
      e.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); show(e.dataset.id); } });
    });
    apply();
  }
