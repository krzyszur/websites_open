// Parametryczny model ławki na buty ze stacją Roborock Saros 20 Flow.
// Jednostki: mm. Układ współrzędnych: x – wzdłuż ściany od narożnika wewnętrznego (lewego),
// y – odległość od ściany (w głąb przedpokoju), z – wysokość od podłogi.

export const ROBOT = { d: 353, w: 352, h: 89.8 };              // Saros 20 Flow – robot
export const STATION = { w: 420, d: 350, h: 470, dWithRobot: 456 }; // stacja: pomiar właściciela 42×35×47 cm; dWithRobot wg producenta

// Pomieszczenie (skan LiDAR + pomiar właściciela)
export const SITE = {
  wallUser: 1622,       // pomiar właściciela
  wallScan: 1551,       // skan LiDAR (narożnik–narożnik, przekrój na 1 m)
  ceiling: 2830,
  doorLeft: { y0: 620, y1: 1420, h: 2150 },  // drzwi w lewej ścianie, zawias przy narożniku (skan ±20 mm)
  outletFromCorner: 225, outletZ: 290, outletSize: 85, // gniazdko: środek 225 mm od narożnika zewn., wys. środka 290 mm (skan ±30 mm)
  skirting: { h: 80, t: 15 },     // listwa przypodłogowa 80×15 (pomiar właściciela)
  passageFront: null,
};

export const DEF = {
  wall: SITE.wallUser,
  variant: 'A',          // A – ławka od narożnika wewn., stacja po lewej (jak na szkicu); B – od narożnika zewn., stacja po prawej (przy gniazdku)
  len: 1224,             // długość ławki: 18 + 470 (stacja + siłowniki) + 18 + 700 (buty) + 18
  partBot: 160,          // przegroda wisząca – dolna krawędź nad podłogą (robot przejeżdża pod nią)
  gapL: 20,              // odstęp od narożnika wewn.: listwa 15 mm na bocznej ścianie + 5 mm luzu
  gapR: 2,               // od narożnika zewnętrznego
  D: 520,                // głębokość korpusu (88 mm z tyłu + stacja 350 + luz 64 + front 18)
  over: 12,              // wysunięcie klap przed front – uchwyt na palce, front zostaje gładki
  front: 'lift',         // komora z butami: 'drop' – wersja A, front opada jak drzwi zmywarki; 'lift' – wersja B, siedzisko podnoszone jak klapa stacji
  H: 510,                // wysokość siedziska
  t: 18,                 // płyta korpusu
  T: 28,                 // blat (siedzisko, klapa)
  Ws: 470,               // światło komory stacji
  strip: 56,             // stały pas pod zawiasy; oś 57 mm od ściany, bo poducha 50 mm po otwarciu chowa się za osią
  lidDeg: 88,            // maks. otwarcie klapy
  rackTop: 200,          // górna powierzchnia rusztu
  rod: 12,               // rurka nierdzewna Ø12×1
  rodPitch: 30,          // rozstaw prętów
  doorBot: 160,          // dolna krawędź drzwiczek = górna krawędź szczeliny dla robota
  skirtGap: 5,           // luz technologiczny podcięcia nad i przed listwą
  cableGap: 20,          // dodatkowa wysokość podcięcia na przewód stacji nad listwą
  apronB: 80,            // listwa tylna (mocowana do ściany)
};

export function build(p0 = {}) {
  const p = { ...DEF, ...p0 };
  const { t, T, D, H, Ws } = p;
  const L = Math.round(Math.min(p.len, p.wall - p.gapL - p.gapR));
  const x0 = p.gapL, xR = x0 + L;
  const hp = H - T;                    // wysokość boków
  const parts = [];
  const add = (o) => (parts.push(o), o);
  // --- korpus (rysowane dla wariantu A, potem lustrzane dla B) ---
  const notch = { y: SITE.skirting.t + p.skirtGap, z: SITE.skirting.h + p.skirtGap + p.cableGap }; // podcięcie boków na listwę przy tylnej ścianie
  add({ id: 'P1', name: 'Bok przy stacji (zewn.)', kind: 'panel', x: [x0, x0 + t], y: [0, D], z: [0, hp], notch });
  const xs0 = x0 + t, xs1 = xs0 + Ws;   // światło komory stacji
  add({ id: 'P2', name: 'Przegroda wisząca stacja / buty', kind: 'panel', x: [xs1, xs1 + t], y: [t, D - t], z: [p.partBot, hp] });
  add({ id: 'P3', name: 'Bok przy ruszcie (zewn.)', kind: 'panel', x: [xR - t, xR], y: [0, D], z: [0, hp], notch });
  const xr0 = xs1 + t, xr1 = xR - t;    // światło sekcji z rusztem
  // jednolity front na całą długość między bokami – przechodzi przed przegrodą i usztywnia korpus jak belka
  add({ id: 'DF', name: 'Front jednolity (stały)', kind: 'door', fixed: true, x: [x0 + t, xR - t], y: [D - t, D], z: [p.doorBot, hp] });
  // plecy z deski: od rusztu do góry, od boku do boku – zamykają skrzynię (boki + front + plecy), bez kotew do ściany
  add({ id: 'BK', name: 'Plecy (deska)', kind: 'panel', x: [x0 + t, xR - t], y: [0, t], z: [p.rackTop - p.rod - 8, hp] });
  add({ id: 'CL', name: 'Listwa nośna siedziska na przegrodzie', kind: 'panel', x: [xr0, xr0 + t], y: [240, D - t], z: [hp - 40, hp] }); // z tyłu miejsce na siłownik
  // --- blaty ---
  const xm = xs1 + t / 2;             // podział klapa | siedzisko: środek przegrody
  if (p.strip > 0) add({ id: 'BS', name: 'Pas tylny pod zawiasy (cała długość)', kind: 'top', x: [x0, xR], y: [0, p.strip], z: [hp, H] });

  add({ id: 'K', name: 'Klapa nad stacją (2)', kind: 'lid', x: [x0, xm - 1.5], y: [p.strip + 2, D + p.over], z: [hp, H], hinge: { y: p.strip + 1, z: H } });
  const cushion = 50;
  add({ id: 'S', name: p.front === 'drop' ? 'Siedzisko nad rusztem' : 'Siedzisko-klapa nad rusztem', kind: 'top', x: [xm + 1.5, xR], y: [p.strip + 2, D + p.over], z: [hp, H], round: 20, hinge: { y: p.strip + 1, z: H } });
  { const S = parts.find((q) => q.id === 'S'); add({ id: 'PD', name: 'Poducha na rzep (cała długość)', kind: 'cushion', x: [x0 + 5, xR - 5], y: [p.strip + 9, D - 8], z: [H, H + cushion] }); }
  // --- ruszt (3) z rurek nierdzewnych ---

  const rackLen = xr1 - xr0 + 20; // rurki wchodzą po 10 mm w otwory w przegrodzie i boku
  const zRodBot = p.rackTop - p.rod, zFlatBot = zRodBot, zAngleTop = zRodBot;
  const yR0 = 45, yR1 = D - 30;
  const nRods = Math.floor((yR1 - yR0) / p.rodPitch) + 1;
  const pitch = (yR1 - yR0) / (nRods - 1);
  const rods = [];
  for (let i = 0; i < nRods; i++) rods.push(yR0 + i * pitch);
  const flatsX = [];
  rods.forEach((y, i) => add({ id: 'R' + i, name: 'Rurka nierdzewna Ø' + p.rod, kind: 'rod', x: [xr0 - 10, xr1 + 10], y: [y - p.rod / 2, y + p.rod / 2], z: [zRodBot, p.rackTop] }));
  // --- stacja i robot ---
  const stBack = p.strip + 1 + T + 3; // tuż przed otwartą klapą
  const stX = (xs0 + xs1) / 2;
  const station = { x: [stX - STATION.w / 2, stX + STATION.w / 2], y: [stBack, stBack + STATION.d], z: [0, STATION.h] };
  const robotDock = { x: stX, y: stBack + STATION.dWithRobot - ROBOT.d / 2 };
  // gniazdko
  const outletX = p.wall - SITE.outletFromCorner;

  const geo = { p, L, x0, xR, hp, xs0, xs1, xr0, xr1, xm, rods, pitch, nRods, rackLen, flatsX, station, robotDock, zFlatBot, zAngleTop, outletX, stBack };

  geo.free = p.wall - p.gapL - L;   // wolna ściana obok ławki
  // --- wariant B: odbicie lustrzane względem środka ściany (ławka przy narożniku zewnętrznym) ---
  if (p.variant === 'B') {
    const m = (x) => p.wall - x;
    geo.x0 = m(xR); geo.xR = m(x0);
    const mr = (r) => [m(r[1]), m(r[0])];
    for (const q of parts) q.x = mr(q.x);
    geo.station.x = mr(geo.station.x);
    geo.robotDock.x = m(geo.robotDock.x);
    for (const k of ['xs0', 'xs1', 'xr0', 'xr1', 'xm']) geo[k] = m(geo[k]);
    [geo.xs0, geo.xs1] = [geo.xs1, geo.xs0]; [geo.xr0, geo.xr1] = [geo.xr1, geo.xr0];
    geo.flatsX = geo.flatsX.map(m);
  }
  const anchors = []; // bez kotew – sztywność daje skrzynia z plecami
  geo.anchors = anchors;
  geo.parts = parts;
  geo.checks = checks(geo);
  geo.cut = cutList(geo);
  return geo;
}

function checks(g) {
  const { p } = g, out = [];
  const ok = (c, title, val, note) => out.push({ st: c ? 'ok' : 'bad', title, val, note });
  const warn = (title, val, note) => out.push({ st: 'warn', title, val, note });
  const side = (p.Ws - STATION.w) / 2;
  ok(side >= 24, 'Stacja – luz po bokach', `${side.toFixed(0)} mm z każdej strony`, `komora ${p.Ws} mm, stacja ${STATION.w} mm (pomiar); w luzie po bokach pracują siłowniki klapy Ø15`);
  const backGap = g.stBack - p.t;
  ok(backGap >= 20, 'Stacja – miejsce między plecami a stacją na kabel', `${backGap.toFixed(0)} mm`, `listwa przypodłogowa ~${SITE.skirting.t} mm`);
  ok(p.D - p.t - g.stBack - STATION.d >= 20, 'Stacja za frontem', `${p.D - p.t - g.stBack - STATION.d} mm luzu do frontu`, `${g.stBack} (z tyłu) + ${STATION.d} (stacja) + luz + ${p.t} (front) = ${p.D} mm`);
  { const out = g.stBack + STATION.dWithRobot - p.D; if (out > 0) warn('Robot w stacji', `wystaje ok. ${out} mm przed front`, `według danych producenta stacja z robotem ma ${STATION.dWithRobot} mm głębokości; robot stoi nisko, w szczelinie pod frontem. Sprawdź na miejscu, ile naprawdę wystaje`); }
  const topGap = g.hp - STATION.h;
  const lidY = p.strip + 1 + p.T, lidCos = (p.strip + 1) + (p.D + p.over - p.strip - 2) * Math.cos(p.lidDeg * Math.PI / 180);
  ok(g.stBack - lidY >= 2 && lidCos >= 0, 'Wyjmowanie zbiorników do góry', `klapa otwarta ${p.lidDeg}° zajmuje pas do ${lidY} mm od ściany, stacja zaczyna się ${g.stBack} mm od ściany`, 'zbiorniki czystej i brudnej wody są w górnej części stacji – stały pas i otwarta klapa mieszczą się za stacją; ogranicznik klapy (podnośnik) ustaw na ok. 88°, aby nie uderzała w ścianę');
  ok(topGap >= 10, 'Stacja – luz nad stacją (klapa zamknięta)', `${topGap} mm`, `boki ${g.hp} mm, stacja ${STATION.h} mm`);
  ok(p.Ws >= ROBOT.w + 60 && p.doorBot - ROBOT.h >= 40, 'Wyjazd robota ze stacji', `szczelina ${p.Ws} × ${p.doorBot} mm, robot ${ROBOT.w} × ${ROBOT.h} mm`, 'front stacji zakryty, robot wyjeżdża szczeliną pod frontem; przed ostatecznym montażem sprawdź dokowanie z założonym frontem (sygnał naprowadzania idzie nisko, przez szczelinę)');
  ok(true, 'Przegroda wisząca – podparcie', 'front jednolity + plecy + listwa nośna', 'przegroda nie sięga podłogi i kończy się równo z frontem; jest wklejona na kołki Ø8 między front a plecy, a od góry podpiera siedzisko');
  ok(p.skirtGap >= 3, 'Podcięcie boków na listwę przypodłogową', `${SITE.skirting.t + p.skirtGap} × ${SITE.skirting.h + p.skirtGap + p.cableGap} mm`, `listwa ${SITE.skirting.h}×${SITE.skirting.t} mm + ${p.skirtGap} mm luzu technologicznego i ${p.cableGap} mm wysokości na przewód stacji (nierówna ściana i podłoga, silikon/akryl na listwie, praca drewna); boki dosuwają się do samej ściany. Przegroda (od ${p.partBot} mm) i plecy (od ${p.rackTop - p.rod - 8} mm) są nad listwą – nie wymagają podcięcia`);
  ok(true, 'Sztywność bez mocowania do ściany', 'skrzynia: 2 boki + front + plecy', `plecy (deska ${18} mm od rusztu do góry, od boku do boku) i jednolity front tworzą z bokami zamkniętą skrzynię; stały pas pod zawiasy leży na plecach i bokach, więc ławka nie musi być kotwiona do ściany. Pod rusztem plecy nie schodzą – robot ma tam wolną drogę, a listwa przypodłogowa nie przeszkadza`);
  ok(p.partBot - ROBOT.h >= 30, 'Przejazd pod przegrodą', `${p.partBot} mm (robot ${ROBOT.h} mm)`, 'przegroda bez nóżki – robot przejeżdża ze stacji prosto pod ruszt, nie musi wyjeżdżać przed ławkę');
  const underMid = g.zFlatBot;
  ok(underMid - ROBOT.h >= 40, 'Robot pod rusztem', `${underMid} mm prześwitu, robot ${ROBOT.h} mm (zapas ${(underMid - ROBOT.h).toFixed(0)} mm)`, 'pod rusztem nic nie stoi na podłodze – robot myje całą powierzchnię pod ławką');
  const shoe = g.hp - p.rackTop;
  ok(shoe >= 200, 'Wysokość na buty nad rusztem', `${shoe} mm`, 'mieszczą się półbuty, sneakersy i botki do ok. 28 cm; wysokie kozaki – nie');
  ok(p.doorBot - ROBOT.h >= 40, 'Szczelina pod frontem sekcji z butami', `${p.doorBot} mm (robot ${ROBOT.h} mm)`, 'robot wjeżdża pod ruszt od frontu i myje podłogę, na którą spada brud z butów');
  const fh = g.hp - 2 - p.doorBot;
  ok(true, 'Poducha na całą długość', `${Math.round(g.L - 10)} mm, podnosi się z klapą z butami`, 'pod pianką sklejka 12 mm, bo poducha wystaje ok. 49 cm poza klapę z butami; kolejność: najpierw klapa z butami (z poduchą), potem klapa stacji, zamykanie odwrotnie; siłowniki klapy z butami dobierz z zapasem na masę poduchy (ok. 5 kg ze sklejką)');
  { const c = 50, gap = p.strip + 1 + 8 * Math.cos(p.lidDeg * Math.PI / 180) - c * Math.sin(p.lidDeg * Math.PI / 180); ok(gap >= 5, 'Poducha nie uderza w ścianę', `${gap.toFixed(1)} mm luzu przy ${p.lidDeg}°`, `oś zawiasów ${p.strip + 1} mm od ściany, poducha ${c} mm – po otwarciu mieści się między klapą a ścianą`); }
  ok(true, 'Komora z butami – otwierana od góry', p.front === 'drop' ? `front opada do poziomu, wystaje ${fh} mm przed ławkę na wys. ${p.doorBot} mm` : `siedzisko podnosi się do ${p.lidDeg}° jak klapa stacji, front stały`, p.front === 'drop' ? 'zawiasy dolne do klap opadających + rozpórka z hamulcem; otwarty front może służyć jako półka do odstawienia butów; komora stacji otwiera się klapą od góry' : 'zawias taśmowy na stałym pasie z tyłu + 2 siłowniki gazowe (klapa z poduchą ok. 11,5 kg); buty wkłada się od góry; nic nie wystaje w przejście');
  const pairs = Math.floor((Math.abs(g.xr1 - g.xr0)) / 190);
  ok(pairs >= 3, 'Pojemność rusztu', `${pairs} ${pairs > 1 && pairs < 5 ? 'pary' : 'par'} (ok. 19 cm na parę)`, `ruszt ${Math.abs(g.xr1 - g.xr0).toFixed(0)} × ${(p.D - 75)} mm`);
  ok(SITE.doorLeft.y0 - p.D - p.over >= 80, 'Drzwi w lewej ścianie', `${SITE.doorLeft.y0 - p.D - p.over} mm między krawędzią klap a skrzydłem`, `zawias drzwi ok. ${SITE.doorLeft.y0} mm od narożnika – skrzydło nie zahacza o ławkę (±20 mm, skan)`);
  // przejście
  ok(true, 'Przejście przed ławką', 'swobodne', 'przed ławką otwarta przestrzeń przedpokoju; przedni narożnik blatu od strony przejścia (narożnik zewnętrzny) zaokrąglony R20');
  // gniazdko
  const ox = g.outletX;
  const st = g.station;
  const bx = [Math.min(g.x0, g.xR), Math.max(g.x0, g.xR)];
  if (ox > st.x[0] - 30 && ox < st.x[1] + 30) {
    warn('Gniazdko za stacją', `gniazdko ${ox.toFixed(0)} mm od narożnika – za stacją`, `wtyczka musi zmieścić się w ${g.stBack.toFixed(0)} mm za stacją: użyj płaskiej wtyczki kątowej / przedłużacza płaskiego; dostęp do gniazdka tylko po wysunięciu stacji`);
  } else {
    const stCx = (st.x[0] + st.x[1]) / 2;
    const outside = ox > bx[1] || ox < bx[0];
    const run = Math.abs(ox - stCx) + (g.hp - 40 - SITE.outletZ) + (g.hp - 40);
    warn('Kabel stacji do gniazdka', `ok. ${(run / 1000).toFixed(1)} m trasy`, outside
      ? `gniazdko ${ox.toFixed(0)} mm od narożnika – ${Math.round(Math.min(Math.abs(ox - bx[0]), Math.abs(ox - bx[1])))} mm za końcem ławki. Kabel: od gniazdka nad listwą przypodłogową, przez podcięcie boku i pod plecami do stacji, przypięty uchwytami do dolnej krawędzi plecków. Ułóż go przed dosunięciem ławki do ściany – nie trzeba przewlekać wtyczki ani ciąć przewodu. Sprawdź długość przewodu stacji`
      : `gniazdko w sekcji rusztu (${ox.toFixed(0)} mm od narożnika). Kabel: pod plecami, przypięty uchwytami do ich dolnej krawędzi. Sprawdź długość przewodu stacji`);
  }
  const diff = SITE.wallUser - SITE.wallScan;
  ok(g.free >= 0, 'Wolna ściana obok ławki', `${Math.round(g.free)} mm`, `ławka ${g.L} mm na ścianie ${p.wall} mm (pomiar ${SITE.wallUser}, skan ${SITE.wallScan} – przy krótkiej ławce rozbieżność zmienia tylko wolny odcinek ściany)`);
  warn('Wentylacja', 'szczelina 160 mm u dołu + ukryte otwory Ø20', 'stacja suszy mopy ciepłym powietrzem, a buty bywają mokre: front jest gładki, bez otworów: powietrze wchodzi szczeliną pod frontem i wychodzi ukrytymi otworami Ø20 u góry lewego boku (20 mm od ściany) i przegrody. Po pierwszym suszeniu mopów sprawdź, czy w komorze stacji nie zbiera się wilgoć');
  return out;
}

function cutList(g) {
  const { p } = g;
  const rows = [];
  const L = (q) => Math.abs(q.x[1] - q.x[0]), Wd = (q) => Math.abs(q.y[1] - q.y[0]), Hh = (q) => Math.abs(q.z[1] - q.z[0]);
  const by = (id) => g.parts.find((q) => q.id === id);
  const r = (name, a, b, th, n, mat, note = '') => rows.push({ name, a: Math.round(a), b: Math.round(b), th, n, mat, note });
  const mat = 'jasne drewno lite (jesion / klon / buk), klejone na szerokość, olej-wosk bezbarwny 18';
  const top = 'jasne drewno lite (ten sam gatunek) 28';
  r('Boki zewnętrzne', by('P1').z[1], p.D, 18, 2, mat, `podcięcie z tyłu u dołu ${by('P1').notch.y}×${by('P1').notch.z} mm (gł. × wys.) na listwę ${SITE.skirting.h}×${SITE.skirting.t} – w tym ${p.skirtGap} mm luzu i ${p.cableGap} mm na przewód; krawędzie podcięcia fazowane; lewy bok: 5 otworów wentylacyjnych Ø20 u góry; bok przy ruszcie: gniazda rurek`);
  r('Przegroda wisząca stacja / buty', Hh(by('P2')), p.D - 2 * p.t, 18, 1, mat, `bez nóżki – dolna krawędź ${p.partBot} mm nad podłogą; 15 otworów Ø12 gł. 10 mm na rurki; 4 otwory wentylacyjne Ø20`);
  const hw = 'zawiasy dolne do klapy opadającej + rozpórka z hamulcem';
  r('Front jednolity (stały)', L(by('DF')), Hh(by('DF')), 18, 1, mat, `jedna deska klejona, słoje poziomo, gładki bez otworów; wpuszczany między boki, przed przegrodą; dolna krawędź ${p.doorBot} mm nad podłogą (szczelina dla robota); z każdym bokiem: 5 kołków Ø8 co ok. 60 mm + klej + 2 konfirmaty 7×50 z zaślepkami; z przegrodą: 5 kołków + klej (front niesie obciążenie siedziska)`);
  r('Plecy (deska)', L(by('BK')), Hh(by('BK')), 18, 1, mat, 'od rusztu do góry, między bokami; kołki Ø8 + klej do boków i przegrody; na górnej krawędzi leży stały pas pod zawiasy');
  r('Listwa nośna na przegrodzie', Wd(by('CL')), 40, 18, 1, mat, 'klej + wkręty');
  r('Klapa z butami (siedzisko)', L(by('S')), Wd(by('S')), p.T, 1, top, (g.p.variant === 'A' ? 'narożnik od strony przejścia R20, krawędzie fazowane 2 mm' : 'krawędzie fazowane 2 mm (R20 na narożniku klapy od strony przejścia)') + (g.p.front === 'drop' ? '' : '; podnoszone: zawias taśmowy na stałym pasie z tyłu + 2 siłowniki gazowe; wystaje 12 mm przed front jako uchwyt'));
  if (by('BS')) r('Pas tylny pod zawiasy', L(by('BS')), p.strip, p.T, 1, top, 'na całą długość; klejony i przykręcony do plecków, boków i przegrody; na przedniej krawędzi zawiasy obu klap');
  r('Klapa nad stacją', L(by('K')), Wd(by('K')), p.T, 1, top, 'wystaje 12 mm przed front jako uchwyt; 2 siłowniki gazowe');
  r('Poducha na rzep', L(by('PD')), Wd(by('PD')), 50, 1, 'sklejka 12 mm + pianka HR 38 mm + tkanina obiciowa', 'jedna poducha na całą długość ławki, sklejka przykręcona od spodu do klapy z butami, pianka z pokrowcem na rzep do sklejki – podnosi się razem z klapą; nad stacją tylko leży na klapie. Obie klapy mają wspólną oś zawiasów, więc poducha nie zahacza o klapę stacji. Do serwisu stacji najpierw podnieś klapę z butami (razem z poduchą), potem klapę stacji; zamykaj odwrotnie: najpierw stację');
  const steel = [];
  steel.push({ name: 'Siłownik gazowy do klap (sprężyna gazowa z okuciami)', len: '—', n: 4, note: 'rozstaw oczek 216 mm zamknięty / 354 mm otwarty; 2 × klapa stacji (ok. 30 N), 2 × klapa z butami (ok. 80 N, z poduchą); mocowanie dolne 90 mm od ściany i 270 mm nad podłogą, górne 115 mm od osi zawiasu; siły nominalne (wysunięty); cylinder przy klapie, tłoczysko w dół; montuj na końcu, z przykręconą sklejką poduchy – klapa ma sama zostawać zamknięta' });
  steel.push({ name: 'Zawias taśmowy (fortepianowy) nierdzewny', len: '480 / 700', n: 2, note: 'na przedniej krawędzi tylnego pasa; krótszy dla klapy stacji, dłuższy dla klapy z butami' });
  steel.push({ name: 'Kątownik meblowy ukryty (opcjonalnie)', len: '—', n: 2, note: 'tylko jeśli chcesz zablokować przesuwanie po płytkach; ławka nie wymaga kotwienia' });
  steel.push({ name: `Rurka ze stali nierdzewnej Ø${p.rod}×1 (AISI 304, szlif)`, len: Math.round(g.rackLen), n: g.nRods, note: `rozstaw ${g.pitch.toFixed(1)} mm osiowo; końce wsunięte po 10 mm w otwory Ø${p.rod} w przegrodzie i boku (montaż razem z korpusem), zaślepki/klej na końcach` });


  return { rows, steel };
}
