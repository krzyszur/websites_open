// Parametryczny model ławki na buty ze stacją Roborock Saros 20 Flow.
// Jednostki: mm. Układ współrzędnych: x – wzdłuż ściany od narożnika wewnętrznego (lewego),
// y – odległość od ściany (w głąb przedpokoju), z – wysokość od podłogi.

export const ROBOT = { d: 353, w: 352, h: 89.8 };              // Saros 20 Flow – robot
export const STATION = { w: 381, d: 454, h: 451, dWithRobot: 456 }; // stacja dokująca

// Pomieszczenie (skan LiDAR + pomiar właściciela)
export const SITE = {
  wallUser: 1622,       // pomiar właściciela
  wallScan: 1551,       // skan LiDAR (narożnik–narożnik, przekrój na 1 m)
  ceiling: 2830,
  doorLeft: { y0: 620, y1: 1420, h: 2150 },  // drzwi w lewej ścianie, zawias przy narożniku (skan ±20 mm)
  outletFromCorner: 225, outletZ: 290, outletSize: 85, // gniazdko: środek 225 mm od narożnika zewn., wys. środka 290 mm (skan ±30 mm)
  skirting: { h: 70, t: 15 },     // listwa przypodłogowa (przyjęte, sprawdzić)
  passageFront: null,
};

export const DEF = {
  wall: SITE.wallUser,
  variant: 'A',          // A – ławka od narożnika wewn., stacja po lewej (jak na szkicu); B – od narożnika zewn., stacja po prawej (przy gniazdku)
  len: 1100,             // długość ławki (nie na całą ścianę)
  gapL: 5,               // szczelina przy narożniku wewn. (docięcie/scribe)
  gapR: 2,               // od narożnika zewnętrznego
  D: 520,                // głębokość (stacja 40 mm od ściany + 456 + szczelina + front 18)
  front: 'drop',         // komora z butami: 'drop' – wersja A, front opada jak drzwi zmywarki; 'lift' – wersja B, siedzisko podnoszone jak klapa stacji
  H: 500,                // wysokość siedziska
  t: 18,                 // płyta korpusu
  T: 28,                 // blat (siedzisko, klapa)
  Ws: 440,               // światło komory stacji
  strip: 0,              // stały pas blatu przy ścianie nad stacją (0 = klapa na całą głębokość, zawias na listwie przyściennej)
  lidDeg: 88,            // maks. otwarcie klapy
  rackTop: 170,          // górna powierzchnia rusztu
  rod: 10,               // pręt Ø
  rodPitch: 30,          // rozstaw prętów
  doorBot: 160,          // dolna krawędź drzwiczek = górna krawędź szczeliny dla robota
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
  add({ id: 'P1', name: 'Bok przy stacji (zewn.)', kind: 'panel', x: [x0, x0 + t], y: [0, D], z: [0, hp] });
  const xs0 = x0 + t, xs1 = xs0 + Ws;   // światło komory stacji
  add({ id: 'P2', name: 'Przegroda stacja / ruszt', kind: 'panel', x: [xs1, xs1 + t], y: [0, D], z: [0, hp] });
  add({ id: 'P3', name: 'Bok przy ruszcie (zewn.)', kind: 'panel', x: [xR - t, xR], y: [0, D], z: [0, hp] });
  const xr0 = xs1 + t, xr1 = xR - t;    // światło sekcji z rusztem
  add({ id: 'DS', name: 'Front komory stacji (stały)', kind: 'door', fixed: true, x: [xs0 + 2, xs1 - 2], y: [D - t, D], z: [p.doorBot, hp - 2] });
  add({ id: 'DR', name: 'Front komory z butami', kind: 'door', fixed: p.front !== 'drop', x: [xr0 + 2, xr1 - 2], y: [D - t, D], z: [p.doorBot, p.front === 'drop' ? hp - 2 : hp] });
  add({ id: 'AB', name: 'Listwa tylna (kotwiona do ściany)', kind: 'panel', x: [xr0, xr1], y: [0, t], z: [hp - p.apronB, hp] });
  add({ id: 'CL', name: 'Listwa nośna siedziska na przegrodzie', kind: 'panel', x: [xr0, xr0 + t], y: [t, D - t], z: [hp - 40, hp] });
  // --- blaty ---
  const xm = xs1 + t / 2;             // podział klapa | siedzisko: środek przegrody
  if (p.strip > 0) add({ id: 'BS', name: 'Pas stały nad stacją (pod zawiasy)', kind: 'top', x: [x0, xm - 1.5], y: [0, p.strip], z: [hp, H] });
  add({ id: 'LW', name: 'Listwa przyścienna pod zawias klapy', kind: 'panel', x: [xs0, xs1], y: [0, t], z: [hp - 20, hp] });
  add({ id: 'K', name: 'Klapa nad stacją (2)', kind: 'lid', x: [x0, xm - 1.5], y: [p.strip + 2, D], z: [hp, H], hinge: { y: p.strip + 1, z: H } });
  add({ id: 'S', name: p.front === 'drop' ? 'Siedzisko nad rusztem' : 'Siedzisko-klapa nad rusztem', kind: 'top', x: [xm + 1.5, xR], y: p.front === 'drop' ? [0, D] : [2, D], z: [hp, H], round: 20, hinge: p.front === 'drop' ? null : { y: 1, z: H } });
  // --- ruszt stalowy (3), wyjmowany ---
  const angle = 30, at = 3, flatH = 4;
  const rackLen = xr1 - xr0 - 4;
  const zRodBot = p.rackTop - p.rod, zFlatTop = zRodBot, zFlatBot = zFlatTop - flatH, zAngleTop = zFlatBot;
  add({ id: 'KA1', name: 'Kątownik aluminiowy 30×30×3 (podparcie rusztu)', kind: 'angle', x: [xr0, xr0 + angle], y: [20, D - 20], z: [zAngleTop - angle, zAngleTop] });
  add({ id: 'KA2', name: 'Kątownik aluminiowy 30×30×3 (podparcie rusztu)', kind: 'angle', x: [xr1 - angle, xr1], y: [20, D - 20], z: [zAngleTop - angle, zAngleTop] });
  const yR0 = 45, yR1 = D - 30;
  const nRods = Math.floor((yR1 - yR0) / p.rodPitch) + 1;
  const pitch = (yR1 - yR0) / (nRods - 1);
  const rods = [];
  for (let i = 0; i < nRods; i++) rods.push(yR0 + i * pitch);
  const flatsX = [xr0 + 2 + 15, (xr0 + xr1) / 2, xr1 - 2 - 15];
  flatsX.forEach((cx, i) => add({ id: 'PL' + (i + 1), name: 'Płaskownik stalowy 30×4 (poprzeczka rusztu)', kind: 'flat', x: [cx - 15, cx + 15], y: [yR0 - 15, yR1 + 15], z: [zFlatBot, zFlatTop] }));
  rods.forEach((y, i) => add({ id: 'R' + i, name: 'Pręt stalowy Ø' + p.rod, kind: 'rod', x: [xr0 + 2, xr1 - 2], y: [y - p.rod / 2, y + p.rod / 2], z: [zRodBot, p.rackTop] }));
  // --- stacja i robot ---
  const stFront = D - t - 6, stBack = stFront - STATION.dWithRobot;
  const stX = (xs0 + xs1) / 2;
  const station = { x: [stX - STATION.w / 2, stX + STATION.w / 2], y: [stBack, stBack + STATION.d], z: [0, STATION.h] };
  const robotDock = { x: stX, y: stFront - ROBOT.d / 2 - 2 };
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
  ok(side >= 20, 'Stacja – luz po bokach', `${side.toFixed(0)} mm z każdej strony`, `komora ${p.Ws} mm, stacja ${STATION.w} mm`);
  const backGap = g.stBack;
  ok(backGap >= 25, 'Stacja – miejsce z tyłu na kabel i listwę', `${backGap.toFixed(0)} mm`, `listwa przypodłogowa ~${SITE.skirting.t} mm`);
ok(p.D - p.t - (g.stBack + STATION.dWithRobot) >= 4, 'Stacja + robot za frontem', `${(p.D - p.t - g.stBack - STATION.dWithRobot).toFixed(0)} mm luzu do frontu`, `głębokość ${p.D} mm = ${g.stBack} (za stacją) + ${STATION.dWithRobot} (stacja z robotem) + luz + ${p.t} (front)`);
  const topGap = g.hp - STATION.h;
  const lidY = p.strip + 1 + p.T, lidCos = (p.strip + 1) + (p.D - p.strip - 2) * Math.cos(p.lidDeg * Math.PI / 180);
  ok(g.stBack - lidY >= 5 && lidCos >= 0, 'Wyjmowanie zbiorników do góry', `klapa otwarta ${p.lidDeg}° zajmuje pas do ${lidY} mm od ściany, stacja zaczyna się ${g.stBack} mm od ściany`, 'zbiorniki czystej i brudnej wody są w górnej części stacji – nad całą stacją nie ma stałego blatu; ogranicznik klapy (podnośnik) ustaw na ok. 88°, aby nie uderzała w ścianę');
  ok(topGap >= 15, 'Stacja – luz nad stacją (klapa zamknięta)', `${topGap} mm`, `boki ${g.hp} mm, stacja ${STATION.h} mm`);
  ok(p.Ws >= ROBOT.w + 60 && p.doorBot - ROBOT.h >= 40, 'Wyjazd robota ze stacji', `szczelina ${p.Ws} × ${p.doorBot} mm, robot ${ROBOT.w} × ${ROBOT.h} mm`, 'front stacji zakryty, robot wyjeżdża szczeliną pod frontem; przed ostatecznym montażem sprawdź dokowanie z założonym frontem (sygnał naprowadzania idzie nisko, przez szczelinę)');
  const under = g.zAngleTop - 0;
  const underMid = g.zFlatBot;
  ok(underMid - ROBOT.h >= 40, 'Robot pod rusztem', `${underMid} mm prześwitu, robot ${ROBOT.h} mm (zapas ${(underMid - ROBOT.h).toFixed(0)} mm)`, 'pod rusztem nic nie stoi na podłodze – robot myje całą powierzchnię pod ławką');
  const shoe = g.hp - p.rackTop;
  ok(shoe >= 200, 'Wysokość na buty nad rusztem', `${shoe} mm`, 'mieszczą się półbuty, sneakersy i botki do ok. 28 cm; wysokie kozaki – nie');
  ok(p.doorBot - ROBOT.h >= 40, 'Szczelina pod frontem sekcji z butami', `${p.doorBot} mm (robot ${ROBOT.h} mm)`, 'robot wjeżdża pod ruszt od frontu i myje podłogę, na którą spada brud z butów');
  const fh = g.hp - 2 - p.doorBot;
  ok(true, p.front === 'drop' ? 'Komora z butami – wersja A (front jak zmywarka)' : 'Komora z butami – wersja B (siedzisko do góry)', p.front === 'drop' ? `front opada do poziomu, wystaje ${fh} mm przed ławkę na wys. ${p.doorBot} mm` : `siedzisko podnosi się do ${p.lidDeg}° jak klapa stacji, front stały`, p.front === 'drop' ? 'zawiasy dolne do klap opadających + rozpórka z hamulcem; otwarty front może służyć jako półka do odstawienia butów; komora stacji otwiera się klapą od góry' : 'zawias fortepianowy na listwie tylnej + 2 podnośniki z hamulcem (klapa ok. 6–7 kg); buty wkłada się od góry; nic nie wystaje w przejście');
  const pairs = Math.floor((Math.abs(g.xr1 - g.xr0)) / 190);
  ok(pairs >= 3, 'Pojemność rusztu', `${pairs} ${pairs > 1 && pairs < 5 ? 'pary' : 'par'} (ok. 19 cm na parę)`, `ruszt ${Math.abs(g.xr1 - g.xr0).toFixed(0)} × ${(p.D - 75)} mm`);
  ok(SITE.doorLeft.y0 - p.D >= 80, 'Drzwi w lewej ścianie', `${SITE.doorLeft.y0 - p.D} mm między frontem ławki a skrzydłem`, `zawias drzwi ok. ${SITE.doorLeft.y0} mm od narożnika – skrzydło nie zahacza o ławkę (±20 mm, skan)`);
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
      ? `gniazdko ${ox.toFixed(0)} mm od narożnika – ${Math.round(Math.min(Math.abs(ox - bx[0]), Math.abs(ox - bx[1])))} mm za końcem ławki. Kabel: białą listwą kablową nad listwą przypodłogową do ławki, otwór Ø30 w boku z tyłu u góry, uchwytami pod siedziskiem, otwór Ø30 w przegrodzie, w dół za stację. Sprawdź długość przewodu stacji`
      : `gniazdko w sekcji rusztu (${ox.toFixed(0)} mm od narożnika). Kabel: z gniazdka w górę do listwy tylnej, uchwytami pod siedziskiem, otwór Ø30 w przegrodzie, w dół za stację. Sprawdź długość przewodu stacji`);
  }
  const diff = SITE.wallUser - SITE.wallScan;
  ok(g.free >= 0, 'Wolna ściana obok ławki', `${Math.round(g.free)} mm`, `ławka ${g.L} mm na ścianie ${p.wall} mm (pomiar ${SITE.wallUser}, skan ${SITE.wallScan} – przy krótkiej ławce rozbieżność zmienia tylko wolny odcinek ściany)`);
  warn('Wentylacja', 'szczelina u dołu + otwory u góry obu frontów', 'stacja suszy mopy ciepłym powietrzem, a buty bywają mokre: powietrze wchodzi szczeliną pod frontem i wychodzi otworami w górnej części frontów (np. 5 × 8×120 mm). Po pierwszym suszeniu mopów sprawdź, czy w komorze stacji nie zbiera się wilgoć');
  return out;
}

function cutList(g) {
  const { p } = g;
  const rows = [];
  const L = (q) => Math.abs(q.x[1] - q.x[0]), Wd = (q) => Math.abs(q.y[1] - q.y[0]), Hh = (q) => Math.abs(q.z[1] - q.z[0]);
  const by = (id) => g.parts.find((q) => q.id === id);
  const r = (name, a, b, th, n, mat, note = '') => rows.push({ name, a: Math.round(a), b: Math.round(b), th, n, mat, note });
  const mat = 'sklejka brzozowa / MDF lakier. 18';
  r('Boki zewnętrzne', by('P1').z[1], p.D, 18, 2, mat, `wycięcie ${SITE.skirting.t + 5}×${SITE.skirting.h + 5} z tyłu u dołu na listwę`);
  r('Przegroda stacja / ruszt', by('P2').z[1], p.D, 18, 1, mat, 'wycięcie na listwę; w wariancie A otwór Ø30 na kabel z tyłu u góry');
  const hw = 'zawiasy dolne do klapy opadającej + rozpórka z hamulcem';
  r('Front komory stacji (stały)', L(by('DS')), Hh(by('DS')), 18, 1, 'MDF lakier. / dąb 18', `wpuszczany, przykręcony od środka do boków, dolna krawędź ${p.doorBot} mm nad podłogą (szczelina dla robota), otwory wentylacyjne u góry`);
  r(p.front === 'drop' ? 'Front komory z butami (opadający)' : 'Front komory z butami (stały)', L(by('DR')), Hh(by('DR')), 18, 1, 'MDF lakier. / dąb 18', p.front === 'drop' ? `${hw}, uchwyt-wpust u góry, otwory wentylacyjne` : 'przykręcony do boków, podpiera przednią krawędź siedziska-klapy; otwory wentylacyjne u góry');
  r('Listwa tylna (do ściany)', L(by('AB')), p.apronB, 18, 1, mat, '3 kołki/wkręty w ścianę');
  r('Listwa nośna na przegrodzie', Wd(by('CL')), 40, 18, 1, mat, 'klej + wkręty');
  r('Siedzisko', L(by('S')), p.D, p.T, 1, 'blat dąb lity 28', (g.p.variant === 'A' ? 'narożnik od strony przejścia R20, krawędzie fazowane 2 mm' : 'krawędzie fazowane 2 mm (R20 na narożniku klapy od strony przejścia)') + (g.p.front === 'drop' ? '' : '; podnoszone: zawias fortepianowy na listwie tylnej + 2 podnośniki z hamulcem, uchwyt-wpust z przodu'));
  if (by('BS')) r('Pas stały nad stacją', L(by('BS')), p.strip, p.T, 1, 'blat dąb lity 28', 'tu przykręcone zawiasy klapy');
  r('Listwa przyścienna pod zawias klapy', L(by('LW')), 20, 18, 1, mat, 'przykręcona do ściany i boków; na niej zawias fortepianowy klapy');
  r('Klapa nad stacją', L(by('K')), Wd(by('K')), p.T, 1, 'blat dąb lity 28', 'wyfrezowany uchwyt na palce w krawędzi przedniej');
  const steel = [];
  steel.push({ name: `Pręt stalowy Ø${p.rod} (gładki, nierdzewny A2 lub czarny malowany proszkowo)`, len: Math.round(g.rackLen), n: g.nRods, note: `rozstaw ${g.pitch.toFixed(1)} mm osiowo` });
  steel.push({ name: 'Płaskownik stalowy 30×4 (poprzeczki, pod prętami)', len: Math.round(p.D - 75 + 30), n: 3, note: 'pręty przyspawane od góry' });
  steel.push({ name: 'Kątownik aluminiowy 30×30×3 (półki pod ruszt)', len: p.D - 40, n: 2, note: `na wewn. powierzchni boków, górna półka na wys. ${g.zAngleTop} mm` });
  return { rows, steel };
}
