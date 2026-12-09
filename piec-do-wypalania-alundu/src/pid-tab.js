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
      'SV-2': ['Zawór płukania N₂, NO', 'Otwiera linię płukania N₂ do komory. Otwarty bez prądu.', 'Zawór normalnie otwarty, nierdzewny.', 'Przy awarii zasilania komora jest płukana N₂ automatycznie, a wodór nie wpływa.'],
      'FIC-1': ['Regulator przepływu H₂ (MFC)', 'Dozuje wodór do mieszaniny.', 'Termiczny MFC, 0–5 l/min, kalibrowany na H₂, dokładność ok. ±1 % zakresu.', 'Robocze 3 l/min H₂ (ok. 180 l/h) z koncepcji pieca v0.1 mieści się w środku zakresu.'],
      'FIC-2': ['Regulator przepływu N₂ (MFC)', 'Dozuje N₂ do mieszaniny H₂/N₂ (gaz formujący).', 'Termiczny MFC, 0–10 l/min.', 'Pozwala pracować w czystym H₂ (N₂ = 0) albo w mieszaninie, tak jak w symulatorze (suwaki H₂ i N₂).'],
      'FIC-3': ['Regulator przepływu płukania (MFC)', 'Płucze komorę N₂ przed i po procesie oraz w awarii.', 'MFC lub rotametr z zaworem, 0–30 l/min, kalibrowany na N₂.', 'Przy komorze ok. 10 l pięć objętości to 50 l, czyli ok. 1,7 min przy 30 l/min.'],
      'CV-1': ['Zawór zwrotny H₂', 'Zapobiega cofaniu się gazu z mieszalnika do linii H₂.', 'Zawór zwrotny, mały opór otwarcia.', 'Chroni MFC i butlę przed zanieczyszczeniem N₂ lub wilgocią.'],
      'CV-2': ['Zawór zwrotny N₂', 'Zapobiega cofaniu H₂ do linii N₂.', 'Zawór zwrotny.', 'Obie linie wchodzą do wspólnego węzła, więc każda ma własną zaporę.'],
      'CV-3': ['Zawór zwrotny linii płukania', 'Zapobiega wpływaniu mieszaniny do linii płukania.', 'Zawór zwrotny.', 'Linia płukania łączy się z wlotem komory za nawilżaczem.'],
      'M-1': ['Mieszalnik gazów', 'Miesza H₂ i N₂ przed nawilżaniem.', 'Prosty trójnik z wkładką mieszającą (kilka cm).', 'Nawilżanie po zmieszaniu daje jednakowe H₂O/H₂ niezależnie od składu, a pomiar punktu rosy dotyczy gotowego gazu.'],
      'HUM-1': ['Nawilżacz (saturator)', 'Nasyca mieszaninę parą wodną w temperaturze kąpieli.', 'Naczynie nierdzewne lub szklane z rurką zanurzoną w wodzie demineralizowanej, w termostacie TB-1.', 'Gaz po przejściu przez wodę jest nasycony, więc jego punkt rosy równa się temperaturze kąpieli. Zakres 0–40 °C wymaga kąpieli z chłodzeniem i grzaniem. Niższe punkty rosy wymagałyby innej metody (suszarka lub mieszanie z suchym gazem).'],
      'TIC-1': ['Regulacja temperatury kąpieli', 'Utrzymuje temperaturę wody w nawilżaczu równą zadanemu punktowi rosy.', 'Termostat z grzaniem i chłodzeniem, czujnik Pt100, regulator PID w PLC.', 'Regulator jest w kaskadzie: nadrzędny AIC (z AIT-1) ustawia zadaną temperaturę kąpieli.'],
      'AIT-1': ['Czujnik punktu rosy', 'Mierzy rzeczywisty punkt rosy gazu wchodzącego do komory.', 'Pojemnościowy lub z lustrem schładzanym, odporny na H₂, zakres −20…+40 °C.', 'Zamyka pętlę punktu rosy: nie polegamy tylko na temperaturze kąpieli. Czujnik stoi za linią grzaną, żeby mierzyć gaz, nie skropliny.'],
      'HT-1': ['Linia grzana', 'Utrzymuje rurę od nawilżacza do komory powyżej punktu rosy.', 'Taśma grzejna z czujnikiem TIC-2, temperatura ≥ Td + 10 °C.', 'Bez tego para skrapla się w rurze, a woda trafia do komory kroplami i zaburza atmosferę.'],
      'PIT-1': ['Ciśnienie na wlocie komory', 'Kontroluje ciśnienie gazu przed komorą.', 'Przetwornik 0–2 bar abs.', 'Wzrost ciśnienia oznacza zatkany wylot; spadek oznacza nieszczelność.'],
      'R-1': ['Komora reaktora z płaszczem wodnym', 'Miejsce wypalania: grzałka z blachy Mo, ekrany, katody z alundem.', 'Stal 316L, płaszcz wodny, ok. 10 l, przepusty prądowe 1000 A chłodzone wodą, wziernik pirometru.', 'Parametry z koncepcji pieca v0.1 i z modelu grzałki (ok. 700 A, 3,7 V, 2,6 kW przy 3 ekranach w H₂).'],
      'TE-1': ['Termopara typu C', 'Pomiar temperatury w komorze i zabezpieczenie nadtemperaturowe.', 'W–Re (typ C) do 2300 °C w H₂.', 'Niezależna od pirometru, służy do kalibracji i zabezpieczenia.'],
      'TE-2': ['Pirometr dwubarwny', 'Pomiar temperatury próbek przez wziernik.', 'Pirometr dwubarwny z zakresem 800–2000 °C.', 'Książka Lebiedińskiego opisuje sterowanie pirometrem i stoperem; okno procesu jest wąskie (±50 K).'],
      'PIT-2': ['Ciśnienie na wylocie', 'Mierzy nadciśnienie w komorze po stronie wylotu.', 'Przetwornik 0–200 mbar (g).', 'Pozwala wykryć zatkanie bełkotki lub palnika.'],
      'PSV-1': ['Zawór nadmiarowy', 'Odpuszcza gaz do wyciągu, gdy ciśnienie przekroczy zadany próg.', 'Ok. 50 mbar (g), wylot do wyciągu.', 'Chroni komorę i szklany wziernik przed nadciśnieniem, gdyby wylot zatkał się.'],
      'BB-1': ['Bełkotka olejowa', 'Zamknięcie hydrauliczne na wylocie, zatrzymuje cofanie się powietrza.', 'Naczynie z olejem lub wodą, słup ok. 5–20 mbar.', 'Utrzymuje niewielkie nadciśnienie w komorze i nie dopuszcza do wsysania powietrza.'],
      'B-1': ['Palnik wylotowy H₂', 'Spala wodór opuszczający komorę, zanim trafi do pomieszczenia.', 'Dysza z zapalnikiem ciągłym pod okapem wyciągu. Moc ok. 0,18 kW na każdy l/min H₂.', 'Dla 3 l/min to ok. 0,5 kW, jak w koncepcji v0.1. Mieszanina z dużą ilością N₂ i pary może wymagać zapalnika stałego i podtrzymania płomienia.'],
      'IG-1': ['Zapalnik', 'Zapala i podtrzymuje płomień pilotowy.', 'Iskrownik z płomieniem pilotowym lub grzałka zapłonowa; do uzgodnienia.', 'Płomień na palniku jest warunkiem otwarcia SV-1.'],
      'BS-1': ['Czujnik płomienia', 'Potwierdza, że wylot jest zapalony.', 'Czujnik UV lub jonizacyjny.', 'Brak płomienia zamyka SV-1 i uruchamia płukanie N₂.'],
      'AE-1': ['Detektor H₂ w pomieszczeniu', 'Wykrywa wyciek wodoru do pomieszczenia.', 'Czujnik H₂ pod sufitem: alarm 10 % DGW, odcięcie 25 % DGW (DGW wodoru: 4 %).', 'Ostatnia bariera, gdyby wodór wyciekł poza układ.'],
      'FS-1': ['Czujnik przepływu wody', 'Pilnuje, że płaszcz wodny jest chłodzony.', 'Przepływomierz lub przełącznik przepływu.', 'Brak chłodzenia przy 1600 °C grozi uszkodzeniem uszczelek i przepustów. Wyzwala STOP.'],
      'TT-3': ['Temperatura wody powrotnej', 'Alarm przy przegrzaniu płaszcza.', 'Pt100, alarm > 45 °C.', 'Wczesne ostrzeżenie przed utratą chłodzenia.']
    };
    const MODES = {
      idle: { open: [], closed: ['SV-1', 'SV-2'], seg: [], flame: false, text: 'Postój: butle zamknięte zaworami ręcznymi, zawory SV-1 i SV-2 zamknięte, brak przepływu.' },
      purge: { open: ['SV-2'], closed: ['SV-1'], seg: ['n2src', 'purge', 'mix2', 'out', 'cw'], flame: true, text: 'Płukanie N₂: SV-2 otwarty, SV-1 zamknięty. Suchy N₂ idzie linią płukania (z pominięciem nawilżacza) przez komorę do palnika. Zapalnik pilotowy pali się.' },
      run: { open: ['SV-1'], closed: ['SV-2'], seg: ['h2', 'mix1', 'mix2', 'out', 'cw'], flame: true, text: 'Praca: SV-1 otwarty, SV-2 zamknięty. H₂ (i N₂, jeśli ustawiono) mieszają się, nasycają w HUM-1, idą linią grzaną przez AIT-1 do komory, a wylot spala B-1.' },
      stop: { open: ['SV-2'], closed: ['SV-1'], seg: ['n2src', 'purge', 'mix2', 'out', 'cw'], flame: true, alarm: true, text: 'AWARIA / STOP: SV-1 zamknięty (NC), SV-2 otwarty (NO), zasilacz grzałki wyłączony. Komora stygnie w przepływie N₂, alarm w PLC. To samo dzieje się przy utracie zasilania.' }
    };
    let mode = 'idle';
    svg.classList.add('live');
    const inp = { h2: document.getElementById('pid-h2'), n2: document.getElementById('pid-n2'), td: document.getElementById('pid-td') };
    const f1 = (x, d = 1) => x.toLocaleString('pl-PL', { minimumFractionDigits: d, maximumFractionDigits: d });
    function calc() {
      const h = +inp.h2.value, n = +inp.n2.value, td = +inp.td.value;
      document.getElementById('pid-h2o').textContent = f1(h) + ' l/min';
      document.getElementById('pid-n2o').textContent = f1(n) + ' l/min';
      document.getElementById('pid-tdo').textContent = td + ' °C';
      const ps = 6.112 * Math.exp(17.62 * td / (243.12 + td)), xw = ps / 1013.25;
      const xh = (1 - xw) * h / (h + n), total = (h + n) / (1 - xw);
      const fl = h / (h + n) * 100;
      const rows = [
        ['Przepływ mokrego gazu', f1(total) + ' l/min'],
        ['H₂ w gazie suchym', f1(fl, 0) + ' %' + (fl > 4 ? '' : '')],
        ['Para wodna w gazie', f1(xw * 100) + ' %'],
        ['Stosunek pH₂O/pH₂', f1(xw / xh, 3)],
        ['Temperatura kąpieli TB-1', td + ' °C'],
        ['Linia HT-1 co najmniej', (td + 10) + ' °C'],
        ['Moc palnika B-1 (z H₂)', f1(h * 0.18, 2) + ' kW']
      ];
      document.getElementById('pid-rd').innerHTML = rows.map(r => '<span>' + r[0] + '</span><b>' + r[1] + '</b>').join('')
        + '<span class="' + (fl > 4 ? 'bad' : 'ok') + '">' + (fl > 4 ? 'Gaz suchy jest palny (H₂ > 4 %)' : 'H₂ poniżej 4 %: poza zakresem palności') + '</span><b></b>'
        + (td < 5 ? '<span class="bad">Td poniżej 5 °C: kąpiel musi być chłodzona</span><b></b>' : '');
      return { h, n, td };
    }
    function apply() {
      const m = MODES[mode], { n } = calc();
      svg.querySelectorAll('.valve').forEach(v => { const id = v.dataset.id; v.classList.toggle('open', m.open.includes(id)); v.classList.toggle('closed', m.closed.includes(id)); });
      const act = new Set(m.seg);
      if (mode === 'run') { if (+inp.h2.value > 0) act.add('h2'); if (n > 0) { act.add('n2src'); act.add('n2mix'); } }
      svg.querySelectorAll('.seg').forEach(s => s.classList.toggle('on', act.has(s.dataset.g)));
      svg.classList.toggle('flame-on', m.flame);
      st.textContent = m.text; st.classList.toggle('alarm', !!m.alarm);
      document.querySelectorAll('.pid-modes button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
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
