import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { build, SITE, STATION, ROBOT, DEF } from './model.js';

// ---------- stan ----------
const LID_DEG = DEF.lidDeg; // maks. kąt otwarcia klapy (zawias przy ścianie – przy 90° klapa staje pionowo)
const state = { wall: DEF.wall, len: DEF.len, variant: 'A', front: DEF.front, lid: false, door: false, robotOut: false, shoes: true, dims: true, walls: 'full' };
let G = build(state);

// ---------- scena ----------
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.appendChild(renderer.domElement);
const labelRenderer = new CSS2DRenderer();
labelRenderer.domElement.style.cssText = 'position:absolute;inset:0;pointer-events:none';
stage.appendChild(labelRenderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe9ecf0);
const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 50);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.495;
scene.add(new THREE.HemisphereLight(0xffffff, 0xb8b0a4, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(2.5, 3.2, 3.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 0.5, far: 10 });
sun.shadow.bias = -0.0004;
scene.add(sun);

// mm (x wzdłuż ściany, y od ściany, z wysokość) -> three (x, z, y) w metrach
const V = (x, y, z) => new THREE.Vector3(x / 1000, z / 1000, y / 1000);
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o });

function woodTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = '#e8d3b0'; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 90; i++) {
    const y = Math.random() * 128; g.strokeStyle = `rgba(${110 + Math.random() * 40},${70 + Math.random() * 25},${35},${0.05 + Math.random() * 0.07})`;
    g.lineWidth = 0.6 + Math.random() * 1.6; g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x / 60 + i) * 2.5 + (Math.random() - .5) * 1.5);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function tileTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d'); g.fillStyle = '#d3d0cb'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${150 + Math.random() * 90},${150 + Math.random() * 85},${145 + Math.random() * 80},.12)`; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, 3 + Math.random() * 22, 0, 7); g.fill(); }
  g.strokeStyle = '#a9a59f'; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const M = {
  wall: mat(0xf3f3f1), wallSide: mat(0xebebe8), skirt: mat(0xffffff, { roughness: 0.5 }),
  door: mat(0xf7f7f5, { roughness: 0.5 }), doorLine: new THREE.LineBasicMaterial({ color: 0x9a9a9a }),
  floor: mat(0xffffff, { map: tileTexture(), roughness: 0.6 }),
  oak: mat(0xffffff, { map: woodTexture(), roughness: 0.6 }),
  oakEnd: mat(0xc9ab80), steel: mat(0xc9cdd2, { metalness: 0.85, roughness: 0.25 }), fabric: mat(0xc9c3b8, { roughness: 1 }), strut: mat(0x2b2d30, { metalness: 0.5, roughness: 0.4 }), chrome: mat(0xe2e5e8, { metalness: 0.95, roughness: 0.15 }), alu: mat(0xb9bec4, { metalness: 0.7, roughness: 0.35 }),
  st: mat(0xf4f4f2, { roughness: 0.4 }), st2: mat(0xe6e6e3, { roughness: 0.4 }), stDark: mat(0x1d1f22, { roughness: 0.3 }), robot: mat(0xf6f6f6, { roughness: 0.35 }),
  socket: mat(0xffffff, { roughness: 0.4 }), cable: mat(0x222222),
};
M.floor.map.repeat.set(1, 1);
M.body = M.oak; // cała szafka z jasnego, jednolitego drewna litego

const root = new THREE.Group(); scene.add(root);
function drop(grp) { if (!grp) return; grp.traverse((o) => { if (o.isCSS2DObject && o.element.parentNode) o.element.parentNode.removeChild(o.element); }); root.remove(grp); }
let struts = [];
let benchGroup, lidPivot, seatPivot, doorPivots = [], robot, shoesGroup, dimsGroup, roomGroup, cableGroup;
let lidAngle = 0, doorAngle = 0, robotT = 0;

function box(x, y, z, m, opts = {}) {
  const w = (x[1] - x[0]) / 1000, d = (y[1] - y[0]) / 1000, h = (z[1] - z[0]) / 1000;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.copy(V((x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2));
  mesh.castShadow = opts.cast !== false; mesh.receiveShadow = true; return mesh;
}
function roundedTop(x, y, z, r, cornerRight) {
  // blat z zaokrąglonym przednim narożnikiem od strony przejścia
  const w = x[1] - x[0], d = y[1] - y[0];
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(w, 0);
  if (cornerRight) { s.lineTo(w, d - r); s.quadraticCurveTo(w, d, w - r, d); s.lineTo(0, d); }
  else { s.lineTo(w, d); s.lineTo(r, d); s.quadraticCurveTo(0, d, 0, d - r); }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: z[1] - z[0], bevelEnabled: false });
  g.scale(1 / 1000, 1 / 1000, 1 / 1000); g.rotateX(Math.PI / 2); // (x, y->z depth, extrude -> -y)
  const mesh = new THREE.Mesh(g, M.oak);
  mesh.position.set(x[0] / 1000, z[1] / 1000, y[0] / 1000);
  mesh.castShadow = mesh.receiveShadow = true; return mesh;
}

// ---------- pomieszczenie ----------
function buildRoom() {
  drop(roomGroup);
  roomGroup = new THREE.Group();
  const Wl = state.wall, Hc = SITE.ceiling, low = state.walls === 'low' ? 1100 : Hc;
  // podłoga
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(Wl / 1000 + 2.2, 4.2), M.floor);
  fl.rotation.x = -Math.PI / 2; fl.position.set((Wl / 1000) / 2 + 0.5, 0, 0.5); fl.receiveShadow = true;
  M.floor.map.repeat.set((Wl / 1000 + 2.2) / 0.6, 4.2 / 0.6);
  roomGroup.add(fl);
  // ściana z ławką (y<0), lewa ściana (x<0), ściana za narożnikiem zewn. (x>Wl, y<0)
  roomGroup.add(box([-120, Wl], [-1600, 0], [0, low], M.wall));
  roomGroup.add(box([-120, 0], [0, 2300], [0, low], M.wallSide));
  // drzwi w lewej ścianie
  const d = SITE.doorLeft;
  const door = box([0, 4], [d.y0, d.y1], [0, Math.min(d.h, low)], M.door); roomGroup.add(door);
  const h1 = box([4, 60], [d.y1 - 100, d.y1 - 85], [1040, 1055], M.alu); roomGroup.add(h1);
  // listwy przypodłogowe
  const sk = SITE.skirting;
  roomGroup.add(box([0, Wl], [0, sk.t], [0, sk.h], M.skirt));
  roomGroup.add(box([0, sk.t], [sk.t, d.y0], [0, sk.h], M.skirt));
  roomGroup.add(box([0, sk.t], [d.y1, 2300], [0, sk.h], M.skirt));
  roomGroup.add(box([Wl, Wl + sk.t], [-1600, 0], [0, sk.h], M.skirt));
  // gniazdko
  const ox = state.wall - SITE.outletFromCorner, s = SITE.outletSize / 2;
  roomGroup.add(box([ox - s, ox + s], [0, 10], [SITE.outletZ - s, SITE.outletZ + s], M.socket));
  const lbl = label('gniazdko', 'olabel'); lbl.position.copy(V(ox, 10, SITE.outletZ + 70)); roomGroup.add(lbl);
  root.add(roomGroup);
}

// ---------- ławka ----------
function shoeGeometry() {
  const s = new THREE.Shape();
  const pts = [[0, 0], [265, 0], [272, 18], [262, 42], [225, 58], [150, 70], [105, 105], [10, 112], [0, 90]];
  s.moveTo(...pts[0]); pts.slice(1).forEach((p) => s.lineTo(...p)); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 92, bevelEnabled: true, bevelThickness: 6, bevelSize: 6, bevelSegments: 2 });
  g.translate(0, 0, -46); g.scale(1 / 1000, 1 / 1000, 1 / 1000);
  return g;
}
const SHOE = shoeGeometry();
const SHOE_COLORS = [0x2b2b2b, 0xe8e4dc, 0x7a4b2a, 0x3c5a80, 0x9b2f2f, 0x5c6b4f];

function stationBoxes(st) {
  const y0 = st.y[0], H = STATION.h, x = st.x;
  return [
    { x, y: [y0, y0 + STATION.d], z: [0, 12], m: 'st2' },                     // płyta z najazdem
    { x, y: [y0, y0 + 100], z: [12, H - 5], m: 'st' },                         // tylna wieża
    { x, y: [y0, y0 + 330], z: [152, 255], m: 'st' },                          // osłona nad robotem
    { x: [x[0] + 3, x[1] - 3], y: [y0 + 326, y0 + 331], z: [255, 259], m: 'st2' },  // linia podziału
    { x, y: [y0, y0 + 335], z: [259, H - 5], m: 'st' },                        // blok zbiorników
    { x: [x[0] + 6, (x[0] + x[1]) / 2 - 2], y: [y0 + 12, y0 + 320], z: [H - 5, H], m: 'st2' }, // pokrywy zbiorników
    { x: [(x[0] + x[1]) / 2 + 2, x[1] - 6], y: [y0 + 12, y0 + 320], z: [H - 5, H], m: 'st2' },
  ];
}
function buildBench() {
  drop(benchGroup);
  benchGroup = new THREE.Group(); doorPivots = []; seatPivot = null;
  const g = G;
  for (const q of g.parts) {
    if (q.kind === 'panel' && q.notch) { // bok z podcięciem na listwę przypodłogową
      benchGroup.add(box(q.x, [q.y[0], q.y[0] + q.notch.y], [q.notch.z, q.z[1]], M.body));
      benchGroup.add(box(q.x, [q.y[0] + q.notch.y, q.y[1]], q.z, M.body));
    } else if (q.kind === 'panel') benchGroup.add(box(q.x, q.y, q.z, M.body));
    else if (q.kind === 'door') {
      // wersja A: zawias u dołu (opada jak drzwi zmywarki); wersja B: zawias u góry (klapa do góry)
      const pv = new THREE.Group(), zh = q.z[0];
      pv.position.copy(V(0, q.y[1], zh));
      const cx = (q.x[0] + q.x[1]) / 2, n = Math.max(3, Math.floor((q.x[1] - q.x[0]) / 110));
      pv.add(box(q.x, [q.y[0] - q.y[1], 0], [q.z[0] - zh, q.z[1] - zh], M.body));
      const gx = cx; // uchwyt-wpust przy krawędzi otwierania
      if (!q.fixed) { const gz = q.z[1] - zh - 12; pv.add(box([gx - 60, gx + 60], [-12, 1], [gz, gz + 10], M.oakEnd, { cast: false })); doorPivots.push(pv); }
      benchGroup.add(pv);
    }
    else if (q.kind === 'top' && q.id === 'S') {
      const m = roundedTop(q.x, q.y, q.z, q.round, state.variant === 'A');
      if (!q.hinge) benchGroup.add(m);
      else { // wersja B: siedzisko-klapa z zawiasem przy ścianie
        seatPivot = new THREE.Group(); seatPivot.position.copy(V(0, q.hinge.y, q.hinge.z));
        m.position.sub(seatPivot.position); seatPivot.add(m);
        const gx = (q.x[0] + q.x[1]) / 2;
        seatPivot.add(box([gx - 60, gx + 60], [q.y[1] - q.hinge.y - 14, q.y[1] - q.hinge.y + 1], [q.z[0] - q.hinge.z - 1, q.z[0] - q.hinge.z + 12], M.oakEnd, { cast: false }));
        benchGroup.add(seatPivot);
      }
    }
    else if (q.kind === 'top') benchGroup.add(box(q.x, q.y, q.z, M.oak));
    else if (q.kind === 'lid') {
      lidPivot = new THREE.Group();
      lidPivot.position.copy(V(0, q.hinge.y, q.hinge.z));
      const m = box(q.x, [q.y[0] - q.hinge.y, q.y[1] - q.hinge.y], [q.z[0] - q.hinge.z, q.z[1] - q.hinge.z], M.oak);
      m.position.x = (q.x[0] + q.x[1]) / 2000;
      lidPivot.add(m);
      // uchwyt na palce
      const grip = box([(q.x[0] + q.x[1]) / 2 - 60, (q.x[0] + q.x[1]) / 2 + 60], [q.y[1] - q.hinge.y - 14, q.y[1] - q.hinge.y + 1], [q.z[0] - q.hinge.z - 1, q.z[0] - q.hinge.z + 12], M.oakEnd, { cast: false });
      lidPivot.add(grip);
      benchGroup.add(lidPivot);
    } else if (q.kind === 'cushion') {
      const geo = new THREE.BoxGeometry((q.x[1] - q.x[0]) / 1000, (q.z[1] - q.z[0]) / 1000, (q.y[1] - q.y[0]) / 1000, 1, 1, 1);
      const m = new THREE.Mesh(geo, M.fabric); m.castShadow = m.receiveShadow = true;
      m.position.copy(V((q.x[0] + q.x[1]) / 2, (q.y[0] + q.y[1]) / 2, (q.z[0] + q.z[1]) / 2));
      if (seatPivot) { m.position.sub(seatPivot.position); seatPivot.add(m); } else benchGroup.add(m);
    } else if (q.kind === 'rod') {
      const len = (q.x[1] - q.x[0]) / 1000;
      const c = new THREE.Mesh(new THREE.CylinderGeometry(DEF.rod / 2000, DEF.rod / 2000, len, 12), M.steel);
      c.rotation.z = Math.PI / 2; c.position.copy(V((q.x[0] + q.x[1]) / 2, (q.y[0] + q.y[1]) / 2, (q.z[0] + q.z[1]) / 2));
      c.castShadow = true; benchGroup.add(c);
    } else if (q.kind === 'flat') benchGroup.add(box(q.x, q.y, q.z, M.steel));
    else if (q.kind === 'angle') {
      // L 30×30×3: półka pozioma + ramię pionowe przy boku
      const nearLeft = Math.abs(q.x[0] - Math.min(G.xr0, G.xr1)) < 1;
      benchGroup.add(box(q.x, q.y, [q.z[1] - 3, q.z[1]], M.alu));
      const xv = nearLeft ? [q.x[0], q.x[0] + 3] : [q.x[1] - 3, q.x[1]];
      benchGroup.add(box(xv, q.y, q.z, M.alu));
    }
  }
  // siłowniki gazowe (po 2 na klapę) – punkt stały na boku/przegrodzie, punkt ruchomy pod klapą
  struts = [];
  const K = g.parts.find((q) => q.id === 'K'), S = g.parts.find((q) => q.id === 'S');
  const xs = [Math.min(g.xs0, g.xs1), Math.max(g.xs0, g.xs1)], xr = [Math.min(g.xr0, g.xr1), Math.max(g.xr0, g.xr1)];
  const mkStrut = (pivot, x, hinge) => {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.2, 12), M.strut);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 8), M.chrome);
    body.castShadow = true; benchGroup.add(body, rod);
    struts.push({ pivot, base: V(x, 70, G.hp - 190), local: new THREE.Vector3(x / 1000, (-G.p.T - 8) / 1000, 230 / 1000), body, rod });
  };
  if (lidPivot) { mkStrut(lidPivot, xs[0] + 12, K.hinge); mkStrut(lidPivot, xs[1] - 12, K.hinge); }
  if (seatPivot) { mkStrut(seatPivot, xr[0] + 14, S.hinge); mkStrut(seatPivot, xr[1] - 14, S.hinge); }
  // kotwy w listwach przy ścianie (łby wkrętów)
  for (const a of g.anchors) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.004, 12), M.chrome); c.rotation.x = Math.PI / 2; c.position.copy(V(a.x, G.p.t + 2, a.z)); benchGroup.add(c); }
  // stacja
  const st = g.station;
  const stG = new THREE.Group();
  // kształt wg zdjęcia Saros 20: płyta podłogowa z najazdem, tylna wieża, górny blok (osłona robota + zbiorniki) wysunięty nad robota
  for (const b of stationBoxes(st)) stG.add(box(b.x, b.y, b.z, M[b.m]));
  const t2 = label('stacja (1)', 'olabel st'); t2.position.copy(V((st.x[0] + st.x[1]) / 2, st.y[1], STATION.h + 40)); stG.add(t2);
  benchGroup.add(stG);
  // robot
  robot = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(ROBOT.w / 2000, ROBOT.w / 2000, (ROBOT.h - 10) / 1000, 48), M.robot);
  body.position.y = (ROBOT.h - 10) / 2000 + 0.01; body.castShadow = true; robot.add(body);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.004, 48), M.st2); lid.position.y = ROBOT.h / 1000 - 0.002; robot.add(lid);
  const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.012, 32), M.st); turret.position.y = ROBOT.h / 1000 + 0.004; robot.add(turret);
  benchGroup.add(robot);
  // buty
  shoesGroup = new THREE.Group();
  const xa = Math.min(G.xr0, G.xr1) + 25, xb = Math.max(G.xr0, G.xr1) - 25;
  const n = Math.floor((xb - xa) / 190);
  const step = (xb - xa) / n;
  for (let i = 0; i < n; i++) {
    const col = mat(SHOE_COLORS[i % SHOE_COLORS.length], { roughness: 0.55 });
    for (let k = 0; k < 2; k++) {
      const m = new THREE.Mesh(SHOE, col); m.castShadow = true;
      m.rotation.y = Math.PI / 2; // pięta od strony przejścia, czubek do ściany
      const sx = xa + i * step + step * (k ? 0.72 : 0.28);
      m.position.copy(V(sx, 70 + (i % 2) * 40 + 275, DEF.rackTop));
      shoesGroup.add(m);
    }
  }
  benchGroup.add(shoesGroup);
  // kabel stacji
  cableGroup = new THREE.Group();
  const ox = G.outletX, hp = G.hp, stc = (st.x[0] + st.x[1]) / 2;
  const behind = ox > st.x[0] - 30 && ox < st.x[1] + 30, outside = ox > G.xR || ox < G.x0;
  const xEnd = ox > G.xR ? G.xR : G.x0, xIn = ox > G.xR ? G.xR - 30 : G.x0 + 30;
  const sxp = stc + (ox > stc ? 120 : -120);
  const pts = behind ? [V(ox, 15, SITE.outletZ), V(sxp, 15, SITE.outletZ - 40), V(sxp, 15, 60)]
    : outside ? [V(ox, 20, SITE.outletZ), V(ox, 20, 90), V(xEnd + 20, 20, 90), V(xIn, 25, hp - 60), V(sxp, 25, hp - 60), V(sxp, 25, 60)]
    : [V(ox, 25, SITE.outletZ), V(ox, 25, hp - 60), V(sxp, 25, hp - 60), V(sxp, 25, 60)];
  if (outside) cableGroup.add(box([Math.min(ox, xEnd), Math.max(ox, xEnd)], [SITE.skirting.t, SITE.skirting.t + 15], [75, 105], M.skirt)); // listwa kablowa
  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05);
  cableGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.004, 6), M.cable));
  benchGroup.add(cableGroup);
  root.add(benchGroup);
  buildDims();
  applyState(true);
}

// ---------- wymiary 3D ----------
function label(text, cls = 'dlabel') { const el = document.createElement('div'); el.className = cls; el.textContent = text; return new CSS2DObject(el); }
function dimLine(a, b, text, off) {
  const grp = new THREE.Group();
  const geom = new THREE.BufferGeometry().setFromPoints([a, b]);
  grp.add(new THREE.Line(geom, new THREE.LineBasicMaterial({ color: 0xd1411f })));
  for (const p of [a, b]) { const t = new THREE.Mesh(new THREE.SphereGeometry(0.006), new THREE.MeshBasicMaterial({ color: 0xd1411f })); t.position.copy(p); grp.add(t); }
  const l = label(text); l.position.copy(a.clone().add(b).multiplyScalar(0.5)); if (off) l.position.add(off); grp.add(l);
  return grp;
}
function buildDims() {
  drop(dimsGroup);
  dimsGroup = new THREE.Group();
  const g = G, p = g.p, D = p.D, H = p.H;
  dimsGroup.add(dimLine(V(g.x0, D + 60, H + 40), V(g.xR, D + 60, H + 40), `${g.L} mm`));
  dimsGroup.add(dimLine(V(0, D + 140, 2), V(state.wall, D + 140, 2), `ściana ${state.wall}`));
  const xe = state.variant === 'A' ? g.xR + 60 : g.x0 - 60;
  dimsGroup.add(dimLine(V(xe, D, 0), V(xe, D, H), `${H}`));
  dimsGroup.add(dimLine(V(xe, 0, H + 20), V(xe, D, H + 20), `${D}`));
  const xs = [Math.min(g.xs0, g.xs1), Math.max(g.xs0, g.xs1)];
  dimsGroup.add(dimLine(V(xs[0], D + 20, 220), V(xs[1], D + 20, 220), `${p.Ws} światło`));
  const xr = (Math.min(g.xr0, g.xr1) + Math.max(g.xr0, g.xr1)) / 2;
  dimsGroup.add(dimLine(V(xr, D + 20, 0), V(xr, D + 20, p.rackTop), `ruszt ${p.rackTop}`));
  const xrr = [Math.min(g.xr0, g.xr1), Math.max(g.xr0, g.xr1)];
  dimsGroup.add(dimLine(V(xrr[0], D + 20, 420), V(xrr[1], D + 20, 420), `komora na buty ${Math.round(xrr[1] - xrr[0])}`));
  root.add(dimsGroup);
}

function applyState(instant) {
  dimsGroup.visible = state.dims;
  dimsGroup.traverse((q) => { if (q.isCSS2DObject) q.visible = state.dims; });
  shoesGroup.visible = state.shoes;
  if (instant) { lidAngle = state.lid ? 1 : 0; doorAngle = state.door ? 1 : 0; robotT = state.robotOut ? 1 : 0; }
  poseLid(); poseDoor(); poseRobot();
}
function poseStruts() {
  const up = new THREE.Vector3(0, 1, 0);
  for (const s of struts) {
    const end = s.local.clone().applyEuler(s.pivot.rotation).add(s.pivot.position);
    const dir = end.clone().sub(s.base), len = dir.length(); dir.normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(up, dir);
    s.body.quaternion.copy(q); s.body.position.copy(s.base).addScaledVector(dir, 0.1);
    s.rod.quaternion.copy(q); s.rod.scale.set(1, len, 1); s.rod.position.copy(s.base).addScaledVector(dir, len / 2);
  }
}
function poseLid() { if (lidPivot) lidPivot.rotation.x = -lidAngle * THREE.MathUtils.degToRad(LID_DEG); poseStruts(); }
function poseDoor() { for (const pv of doorPivots) pv.rotation.x = doorAngle * THREE.MathUtils.degToRad(90); if (seatPivot) seatPivot.rotation.x = -doorAngle * THREE.MathUtils.degToRad(LID_DEG); poseStruts(); }
function poseRobot() {
  if (!robot) return;
  const g = G, d = g.robotDock;
  // ścieżka: z doku do przodu, potem bokiem pod ruszt
  const t = robotT;
  const xr = (Math.min(g.xr0, g.xr1) + Math.max(g.xr0, g.xr1)) / 2;
  const yOut = g.p.D + 260, yUnder = 280;
  let x, y, rot;
  const ease = (u) => u * u * (3 - 2 * u);
  // przegroda wisząca: robot jedzie ze stacji bokiem prosto pod ruszt
  if (t < 0.15) { const u = ease(t / 0.15); x = d.x; y = d.y + 20 * u; rot = (xr > d.x ? -1 : 1) * Math.PI / 2 * u; }
  else { const u = ease((t - 0.15) / 0.85); x = d.x + (xr - d.x) * u; y = d.y + 20 + (yUnder - d.y - 20) * u; rot = (xr > d.x ? -1 : 1) * Math.PI / 2; }
  robot.position.copy(V(x, y, 0)); robot.rotation.y = rot;
}

// ---------- kamery ----------
// odległość kamery, przy której szerokość w (mm) mieści się w kadrze
const fitDist = (w) => { const hf = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * camera.aspect); return Math.max(1800, (w / 2) / Math.tan(Math.min(hf, THREE.MathUtils.degToRad(camera.fov)) / 2)); };
const bc = () => (G.x0 + G.xR) / 2;
const stc = () => (G.station.x[0] + G.station.x[1]) / 2;
const CAMS = {
  persp: () => ({ pos: V(bc() + 1500, 2500, 1500), tgt: V(bc(), 200, 280) }),
  front: () => ({ pos: V(bc(), fitDist(G.L + 900), 450), tgt: V(bc(), 250, 280) }),
  side: () => ({ pos: V(state.wall + 1800, 300, 600), tgt: V(bc(), 250, 300) }),
  top: () => ({ pos: V(state.wall / 2, 700, fitDist(state.wall + 900)), tgt: V(state.wall / 2, 450, 0) }),
  lid: () => ({ pos: V(stc() + (state.variant === 'A' ? 1100 : -1100), 1900, 1700), tgt: V(stc(), 250, 420) }),
};
function setCam(k) { const c = CAMS[k](); camera.position.copy(c.pos); controls.target.copy(c.tgt); controls.update(); }

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h); labelRenderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const lt = state.lid ? 1 : 0; if (lidAngle !== lt) { lidAngle += Math.sign(lt - lidAngle) * dt * 1.6; lidAngle = Math.max(0, Math.min(1, lidAngle)); poseLid(); }
  const dtg = state.door ? 1 : 0; if (doorAngle !== dtg) { doorAngle += Math.sign(dtg - doorAngle) * dt * 1.6; doorAngle = Math.max(0, Math.min(1, doorAngle)); poseDoor(); }
  const rt = state.robotOut ? 1 : 0; if (robotT !== rt) { robotT += Math.sign(rt - robotT) * dt * 0.35; robotT = Math.max(0, Math.min(1, robotT)); poseRobot(); }
  controls.update(); renderer.render(scene, camera); labelRenderer.render(scene, camera);
  requestAnimationFrame(loop);
}

// ---------- panel boczny: rysunki 2D, kontrole, formatki ----------
const $ = (id) => document.getElementById(id);
const fmt = (v) => Math.round(v).toLocaleString('pl-PL');

function svgFront(g) {
  const W = state.wall, p = g.p, H = p.H;
  const pad = 60, sc = 0.42, w = (W + 2 * pad + 120) * sc, h = (H + 330) * sc;
  const X = (x) => (x + pad + 40) * sc, Y = (z) => (H + 170 - z) * sc;
  let s = `<svg viewBox="0 0 ${w.toFixed(0)} ${h.toFixed(0)}" xmlns="http://www.w3.org/2000/svg" font-family="system-ui" font-size="10">`;
  s += `<rect x="${X(-40)}" y="${Y(H + 140)}" width="${40 * sc}" height="${(H + 140) * sc}" fill="#e6e6e6"/>`;
  s += `<line x1="${X(-40)}" y1="${Y(0)}" x2="${X(W + 80)}" y2="${Y(0)}" stroke="#555" stroke-width="1.5"/>`;
  s += `<line x1="${X(W)}" y1="${Y(0)}" x2="${X(W)}" y2="${Y(H + 140)}" stroke="#999" stroke-dasharray="4 3"/>`;
  const ox = g.outletX; s += `<rect x="${X(ox - 42)}" y="${Y(SITE.outletZ + 42)}" width="${85 * sc}" height="${85 * sc}" fill="#fff" stroke="#2f7ee6"/>`;
  const R = (q, cls) => `<rect class="${cls}" x="${X(Math.min(...q.x))}" y="${Y(q.z[1])}" width="${Math.abs(q.x[1] - q.x[0]) * sc}" height="${(q.z[1] - q.z[0]) * sc}"/>`;
  const st = g.station;
  s += `<rect class="stn" x="${X(st.x[0])}" y="${Y(12)}" width="${STATION.w * sc}" height="${12 * sc}"/><rect class="stn" x="${X(st.x[0])}" y="${Y(STATION.h)}" width="${STATION.w * sc}" height="${(STATION.h - 152) * sc}" rx="3"/><line x1="${X(st.x[0])}" y1="${Y(257)}" x2="${X(st.x[1])}" y2="${Y(257)}" stroke="#999"/><rect x="${X(st.x[0])}" y="${Y(152)}" width="${STATION.w * sc}" height="${140 * sc}" fill="#e4e7eb" opacity=".6"/>`;
  s += `<text x="${X((st.x[0] + st.x[1]) / 2)}" y="${Y(360)}" text-anchor="middle" fill="#555">stacja 381×451</text>`;
  const rc = g.robotDock; s += `<rect x="${X(rc.x - ROBOT.w / 2)}" y="${Y(ROBOT.h)}" width="${ROBOT.w * sc}" height="${ROBOT.h * sc}" rx="4" fill="#fafafa" stroke="#888"/>`;
  for (const q of g.parts) {
    if (q.kind === 'panel' && q.id !== 'BK' && q.id !== 'CL') s += R(q, 'pnl');
    if (q.kind === 'door') s += R(q, 'dr');
    if (q.kind === 'cushion') s += `<rect x="${X(Math.min(...q.x))}" y="${Y(q.z[1])}" width="${Math.abs(q.x[1] - q.x[0]) * sc}" height="${(q.z[1] - q.z[0]) * sc}" rx="6" fill="#c9c3b8" stroke="#8a8478"/>`;
    if (q.kind === 'top' || q.kind === 'lid') s += R(q, 'oak');
    if (q.kind === 'flat' || q.kind === 'angle') s += R({ x: q.x, z: q.z }, 'stl');
  }
  // ruszt za drzwiczkami (linia przerywana)
  s += `<line x1="${X(Math.min(g.xr0, g.xr1))}" y1="${Y(p.rackTop - 5)}" x2="${X(Math.max(g.xr0, g.xr1))}" y2="${Y(p.rackTop - 5)}" stroke="#2c2f33" stroke-width="1.5" stroke-dasharray="5 3"/>`;
  // oznaczenia 1-2-3
  const tag = (n, x, z) => `<circle cx="${X(x)}" cy="${Y(z)}" r="9" fill="#d1411f"/><text x="${X(x)}" y="${Y(z) + 3.5}" text-anchor="middle" fill="#fff" font-weight="700">${n}</text>`;
  const kx = (g.parts.find((q) => q.id === 'K').x);
  s += tag(1, (st.x[0] + st.x[1]) / 2, STATION.h - 60) + tag(2, (kx[0] + kx[1]) / 2, H + 45) + tag(3, (g.xr0 + g.xr1) / 2 + 120, p.rackTop + 60);
  // wymiary
  const dim = (x1, x2, z, t) => `<line class="dm" x1="${X(x1)}" y1="${Y(z)}" x2="${X(x2)}" y2="${Y(z)}"/><line class="dm" x1="${X(x1)}" y1="${Y(z) - 4}" x2="${X(x1)}" y2="${Y(z) + 4}"/><line class="dm" x1="${X(x2)}" y1="${Y(z) - 4}" x2="${X(x2)}" y2="${Y(z) + 4}"/><text x="${(X(x1) + X(x2)) / 2}" y="${Y(z) - 3}" text-anchor="middle" class="dt">${t}</text>`;
  const vdim = (x, z1, z2, t) => `<line class="dm" x1="${X(x)}" y1="${Y(z1)}" x2="${X(x)}" y2="${Y(z2)}"/><line class="dm" x1="${X(x) - 4}" y1="${Y(z1)}" x2="${X(x) + 4}" y2="${Y(z1)}"/><line class="dm" x1="${X(x) - 4}" y1="${Y(z2)}" x2="${X(x) + 4}" y2="${Y(z2)}"/><text x="${X(x) + 5}" y="${(Y(z1) + Y(z2)) / 2 + 3}" class="dt">${t}</text>`;
  s += dim(0, W, H + 120, `ściana ${fmt(W)}`);
  s += dim(g.x0, g.xR, H + 80, `ławka ${fmt(g.L)}`);
  const xs = [Math.min(g.xs0, g.xs1), Math.max(g.xs0, g.xs1)], xr = [Math.min(g.xr0, g.xr1), Math.max(g.xr0, g.xr1)];
  s += dim(xs[0], xs[1], -40, `${p.Ws}`); s += dim(xr[0], xr[1], -40, `komora na buty ${fmt(xr[1] - xr[0])}`);
  const xe = W + 30;
  s += vdim(xe, 0, H, `${H}`); s += vdim(xr[0] + 30, 0, p.doorBot, `${p.doorBot} szczelina`);
  s += `<text x="${X(ox)}" y="${Y(SITE.outletZ + 60)}" text-anchor="middle" fill="#2f7ee6">gniazdko</text>`;
  return s + '</svg>';
}

function sidePoly(g, X, Y, sc) {
  // bok w przekroju (w tle) z podcięciem na listwę + wymiar podcięcia
  const D = g.p.D, hp = g.hp, n = g.parts.find((q) => q.id === 'P1').notch;
  const pts = [[0, hp], [D, hp], [D, 0], [n.y, 0], [n.y, n.z], [0, n.z]];
  let s = `<polygon class="pnl" points="${pts.map(([y, z]) => `${X(y)},${Y(z)}`).join(' ')}" opacity=".25"/>`;
  s += `<text x="${X(n.y) + 3}" y="${Y(n.z / 2)}" class="dt" fill="#555">podcięcie ${n.y}×${n.z}</text>`;
  return s;
}
function svgSection(g, where) {
  // przekrój poprzeczny (y-z): przez ruszt lub przez stację
  const p = g.p, D = p.D, H = p.H, sc = 0.5;
  const w = (D + 330) * sc, h = (H + 520) * sc;
  const X = (y) => (y + 70) * sc, Y = (z) => (H + 440 - z) * sc;
  let s = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" font-family="system-ui" font-size="10">`;
  s += `<rect x="${X(-40)}" y="${Y(H + 420)}" width="${40 * sc}" height="${(H + 420) * sc}" fill="#e6e6e6"/>`;
  s += `<line x1="${X(-40)}" y1="${Y(0)}" x2="${X(D + 240)}" y2="${Y(0)}" stroke="#555" stroke-width="1.5"/>`;
  s += `<rect x="${X(0)}" y="${Y(SITE.skirting.h)}" width="${SITE.skirting.t * sc}" height="${SITE.skirting.h * sc}" fill="#fff" stroke="#999"/>`;
  const dimV = (y, z1, z2, t) => `<line class="dm" x1="${X(y)}" y1="${Y(z1)}" x2="${X(y)}" y2="${Y(z2)}"/><text x="${X(y) + 4}" y="${(Y(z1) + Y(z2)) / 2 + 3}" class="dt">${t}</text>`;
  const dimH = (y1, y2, z, t) => `<line class="dm" x1="${X(y1)}" y1="${Y(z)}" x2="${X(y2)}" y2="${Y(z)}"/><text x="${(X(y1) + X(y2)) / 2}" y="${Y(z) - 3}" text-anchor="middle" class="dt">${t}</text>`;
  if (where === 'rack') {
    s += sidePoly(g, X, Y, sc);
    if (p.front === 'drop') s += `<rect class="oak" x="${X(0)}" y="${Y(H)}" width="${D * sc}" height="${p.T * sc}"/>`;
    else {
      const ang = THREE.MathUtils.degToRad(LID_DEG), L = D - 2;
      s += `<rect class="oak" x="${X(2)}" y="${Y(H)}" width="${L * sc}" height="${p.T * sc}" opacity=".35" stroke-dasharray="3 2"/>`;
      const c = [[1, 0], [L, 0], [L, -p.T], [1, -p.T]].map(([dy, dz]) => [1 + dy * Math.cos(ang) - dz * Math.sin(ang), H + dy * Math.sin(ang) + dz * Math.cos(ang)]);
      s += `<polygon class="oak" points="${c.map(([y, z]) => `${X(y)},${Y(z)}`).join(' ')}"/>`;
    }
    s += `<rect class="dr" x="${X(D - 18)}" y="${Y(p.front === 'drop' ? g.hp - 2 : g.hp)}" width="${18 * sc}" height="${((p.front === 'drop' ? g.hp - 2 : g.hp) - p.doorBot) * sc}"/><text x="${X(D) + 3}" y="${Y(g.hp - 40)}" class="dt" fill="#555">front</text>`;
    { const bk = g.parts.find((q) => q.id === 'BK'); s += `<rect class="pnl" x="${X(0)}" y="${Y(bk.z[1])}" width="${18 * sc}" height="${(bk.z[1] - bk.z[0]) * sc}"/>`; }
    for (const y of g.rods) s += `<circle cx="${X(y)}" cy="${Y(p.rackTop - p.rod / 2)}" r="${p.rod / 2 * sc}" fill="#fff" stroke="#6b7280" stroke-width="1.5"/>`;
    s += `<rect x="${X(80)}" y="${Y(ROBOT.h)}" width="${ROBOT.d * sc}" height="${ROBOT.h * sc}" rx="4" fill="#fafafa" stroke="#888"/><text x="${X(80 + ROBOT.d / 2)}" y="${Y(ROBOT.h / 2) + 3}" text-anchor="middle" fill="#666">robot 90</text>`;
    s += `<path d="M${X(120)} ${Y(p.rackTop)} l0 ${-60 * sc} l${70 * sc} ${-10 * sc} l${190 * sc} 0 l${10 * sc} ${30 * sc} l${-5 * sc} ${40 * sc} z" fill="#7a4b2a" opacity=".6"/>`;
    for (let i = 0; i < 4; i++) s += `<line x1="${X(160 + i * 60)}" y1="${Y(p.rackTop - 15)}" x2="${X(165 + i * 60)}" y2="${Y(110)}" stroke="#a0784f" stroke-dasharray="2 4"/>`;
    s += dimV(D + 30, 0, H, `${H}`) + dimV(D + 90, 0, p.rackTop, `${p.rackTop}`) + dimV(D + 90, p.rackTop, g.hp, `${g.hp - p.rackTop}`) + dimV(D - 30, 0, p.doorBot, `${p.doorBot}`) + dimV(-25, 0, g.zFlatBot, `${g.zFlatBot}`);
    s += dimH(0, D, H + 30, `${D}`);
    s += `<text x="${X(D / 2)}" y="${Y(H + 70)}" text-anchor="middle" font-weight="600">Przekrój przez ruszt (3)</text>`;
  } else {
    const ang = THREE.MathUtils.degToRad(LID_DEG);
    const hy = p.strip + 1, hz = H;
    s += sidePoly(g, X, Y, sc);
    const b0 = g.stBack;
    s += `<path class="stn" d="M${X(b0)} ${Y(0)} L${X(b0 + STATION.d)} ${Y(0)} L${X(b0 + STATION.d)} ${Y(12)} L${X(b0 + 100)} ${Y(12)} L${X(b0 + 100)} ${Y(152)} L${X(b0 + 330)} ${Y(152)} L${X(b0 + 335)} ${Y(STATION.h)} L${X(b0)} ${Y(STATION.h)} Z"/>`;
    s += `<rect x="${X(b0 + 99)}" y="${Y(ROBOT.h + 12)}" width="${ROBOT.d * sc}" height="${ROBOT.h * sc}" rx="4" fill="#fafafa" stroke="#888"/>`;
    s += `<rect class="dr" x="${X(D - 18)}" y="${Y(g.hp - 2)}" width="${18 * sc}" height="${(g.hp - 2 - p.doorBot) * sc}"/>` + dimV(D + 50, 0, p.doorBot, `${p.doorBot}`);
    s += `<text x="${X(b0 + 200)}" y="${Y(330)}" text-anchor="middle" fill="#555">zbiorniki ↑</text><text x="${X(b0 + 280)}" y="${Y(60)}" text-anchor="middle" fill="#666">robot</text>`;
    if (p.strip > 0) s += `<rect class="oak" x="${X(0)}" y="${Y(H)}" width="${p.strip * sc}" height="${p.T * sc}"/>`;
    { const bk = g.parts.find((q) => q.id === 'BK'); s += `<rect class="pnl" x="${X(0)}" y="${Y(bk.z[1])}" width="${18 * sc}" height="${(bk.z[1] - bk.z[0]) * sc}"/>`; }
    s += `<rect class="oak" x="${X(p.strip + 2)}" y="${Y(H)}" width="${(D - p.strip - 2) * sc}" height="${p.T * sc}" opacity=".35" stroke-dasharray="3 2"/>`;
    // klapa otwarta
    const L = D - p.strip - 2;
    const c = [[1, 0], [L, 0], [L, -p.T], [1, -p.T]].map(([dy, dz]) => [hy + dy * Math.cos(ang) - dz * Math.sin(ang), hz + dy * Math.sin(ang) + dz * Math.cos(ang)]);
    s += `<polygon class="oak" points="${c.map(([y, z]) => `${X(y)},${Y(z)}`).join(' ')}"/>`;
    s += `<circle cx="${X(hy)}" cy="${Y(hz)}" r="3" fill="#d1411f"/><text x="${X(hy) + 6}" y="${Y(hz) + 12}" class="dt">zawias</text>`;
    s += `<path d="M${X(D)} ${Y(H)} A ${(D - hy) * sc} ${(D - hy) * sc} 0 0 0 ${X(c[1][0])} ${Y(c[1][1])}" fill="none" stroke="#8b8f96" stroke-dasharray="4 3"/>`;
    s += dimV(D + 30, 0, g.hp, `${g.hp}`) + dimV(D + 90, STATION.h, g.hp, `${g.hp - STATION.h}`) + dimH(0, g.stBack, 30, `${g.stBack}`) + dimH(g.stBack, g.stBack + STATION.dWithRobot, -30, `${STATION.dWithRobot}`) + dimH(0, p.strip + 1 + p.T, H + 380, `${p.strip + 1 + p.T}`);
    s += `<text x="${X(D / 2 + 40)}" y="${Y(H + 470) + 10}" text-anchor="middle" font-weight="600">Przekrój przez stację (1) i klapę (2)</text>`;
  }
  return s + '</svg>';
}

function svgPlan(g) {
  const W = state.wall, p = g.p, sc = 0.3;
  const w = (W + 400) * sc, h = (1700 + 120) * sc;
  const X = (x) => (x + 200) * sc, Y = (y) => (y + 60) * sc;
  let s = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" font-family="system-ui" font-size="10">`;
  s += `<path d="M${X(-60)} ${Y(1700)} L${X(-60)} ${Y(-60)} L${X(W)} ${Y(-60)} L${X(W)} ${Y(-200)} L${X(W + 60)} ${Y(-200)} L${X(W + 60)} ${Y(0)} L${X(0)} ${Y(0)} L${X(0)} ${Y(1700)} Z" fill="#cfcfcf"/>`;
  const d = SITE.doorLeft;
  s += `<rect x="${X(-60)}" y="${Y(d.y0)}" width="${60 * sc}" height="${(d.y1 - d.y0) * sc}" fill="#fff" stroke="#555"/>`;
  s += `<path d="M${X(0)} ${Y(d.y0)} L${X(d.y1 - d.y0)} ${Y(d.y0)} A ${(d.y1 - d.y0) * sc} ${(d.y1 - d.y0) * sc} 0 0 1 ${X(0)} ${Y(d.y1)}" fill="none" stroke="#8b8f96" stroke-dasharray="4 3"/>`;
  s += `<text x="${X(30)}" y="${Y(d.y1 + 60)}" fill="#666">drzwi – kierunek otwierania do sprawdzenia</text>`;
  s += `<rect class="oak" x="${X(g.x0)}" y="${Y(0)}" width="${g.L * sc}" height="${p.D * sc}"/>`;
  const st = g.station;
  s += `<rect class="stn" x="${X(st.x[0])}" y="${Y(st.y[0])}" width="${STATION.w * sc}" height="${STATION.d * sc}" opacity=".8"/>`;
  s += `<circle cx="${X(g.robotDock.x)}" cy="${Y(g.robotDock.y)}" r="${ROBOT.w / 2 * sc}" fill="#fafafa" stroke="#888"/>`;
  s += `<path d="M${X(g.robotDock.x)} ${Y(p.D + 40)} l0 ${200 * sc}" stroke="#2f6fed" stroke-width="2" marker-end="url(#ar)"/><defs><marker id="ar" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="#2f6fed"/></marker></defs>`;
  s += `<text x="${X(g.robotDock.x) + 6}" y="${Y(p.D + 200)}" fill="#2f6fed">wyjazd robota</text>`;
  s += `<rect x="${X(g.outletX - 42)}" y="${Y(-8)}" width="${85 * sc}" height="${8 * sc}" fill="#2f7ee6"/>`;
  for (const dq of g.parts.filter((q) => q.kind === 'door' && !q.fixed)) {
    const fh = dq.z[1] - dq.z[0], x0d = Math.min(...dq.x), wd = Math.abs(dq.x[1] - dq.x[0]);
    s += `<rect x="${X(x0d)}" y="${Y(p.D)}" width="${wd * sc}" height="${fh * sc}" fill="none" stroke="#8b8f96" stroke-dasharray="4 3"/>`;
  }
  if (p.front === 'drop') s += `<text x="${X((g.x0 + g.xR) / 2)}" y="${Y(p.D + 330) + 8}" text-anchor="middle" fill="#666">otwarty front komory z butami</text>`;
  s += `<text x="${X(W / 2 + 250)}" y="${Y(p.D + 700)}" text-anchor="middle" fill="#666">przedpokój – wolna przestrzeń</text>`;
  s += `<text x="${X(W + 70)}" y="${Y(-90)}" fill="#666">→ wejście / korytarz</text>`;
  s += `<line class="dm" x1="${X(-60)}" y1="${Y(p.D)}" x2="${X(-60)}" y2="${Y(d.y0)}"/><text x="${X(-55)}" y="${Y((p.D + d.y0) / 2) + 3}" class="dt">${d.y0 - p.D}</text>`;
  return s + '</svg>';
}

const pairsTxt = (n) => `${n} ${n === 1 ? 'para' : n < 5 ? 'pary' : 'par'}`;
function renderPanel() {
  const g = G, p = g.p;
  $('metrics').innerHTML = [
    [`${fmt(g.L)} × ${p.D} × ${p.H}`, 'ławka: długość × głębokość × wysokość siedziska (mm)'],
    [`${fmt(Math.abs(g.xr1 - g.xr0))} mm`, 'komora na buty w świetle (szerokość)'],
    [`${p.Ws} × ${g.hp} mm`, 'komora stacji w świetle (szer. × wys.)'],
    [`${p.rackTop} / ${g.zFlatBot} mm`, 'ruszt: góra prętów / prześwit dla robota'],
    [`${pairsTxt(Math.floor(Math.abs(g.xr1 - g.xr0) / 190))}`, `butów na ruszcie (${fmt(Math.abs(g.xr1 - g.xr0))} mm), za frontem`],
    [`${fmt(g.free)} mm`, 'wolnej ściany obok ławki'],
    [`${p.doorBot} mm`, 'szczelina pod frontami – wyjazd robota ze stacji i wjazd pod ruszt'],
  ].map(([b, s]) => `<div class="m"><b>${b}</b><span>${s}</span></div>`).join('');
  $('checks').innerHTML = g.checks.map((c) => `<li class="${c.st}"><b>${c.st === 'ok' ? '✓' : c.st === 'warn' ? '!' : '✗'} ${c.title}:</b> ${c.val}<br><span>${c.note}</span></li>`).join('');
  $('front').innerHTML = svgFront(g);
  $('secRack').innerHTML = svgSection(g, 'rack');
  $('secSt').innerHTML = svgSection(g, 'station');
  $('plan').innerHTML = svgPlan(g);
  $('cut').innerHTML = g.cut.rows.map((r) => `<tr><td>${r.name}<small>${r.mat}${r.note ? ' · ' + r.note : ''}</small></td><td>${r.a} × ${r.b} × ${r.th}</td><td>${r.n}</td></tr>`).join('');
  $('steel').innerHTML = g.cut.steel.map((r) => `<tr><td>${r.name}<small>${r.note}</small></td><td>${r.len}</td><td>${r.n}</td></tr>`).join('');
  $('wallv').value = state.wall; $('lenv').value = state.len;
  $('varDesc').innerHTML = state.variant === 'A'
    ? `<b>Stacja po lewej (jak na szkicu):</b> ławka od narożnika wewnętrznego, stacja w kącie przy drzwiach, sekcja z butami bliżej przejścia; przy narożniku zewnętrznym zostaje ${fmt(g.free)} mm wolnej ściany. Gniazdko jest za końcem ławki – kabel listwą kablową nad listwą przypodłogową i pod siedziskiem.`
    : `<b>Stacja po prawej (lustrzanie):</b> ławka od narożnika zewnętrznego, stacja tuż przy gniazdku (kabel kilkanaście cm, gniazdko za stacją – potrzebna płaska wtyczka kątowa). W kącie przy drzwiach zostaje ${fmt(g.free)} mm wolnej ściany.`;
}

// ---------- UI ----------
function rebuild() { G = build(state); buildRoom(); buildBench(); renderPanel(); }
document.querySelectorAll('input[name=variant]').forEach((r) => r.addEventListener('change', (e) => { state.variant = e.target.value; rebuild(); }));
$('cLid').addEventListener('change', (e) => { state.lid = e.target.checked; if (state.lid && !state.door) { state.door = true; $('cDoor').checked = true; } });
$('cDoor').addEventListener('change', (e) => { state.door = e.target.checked; if (!state.door && state.lid) { state.lid = false; $('cLid').checked = false; } }); // poducha leży też na klapie stacji
document.querySelectorAll('input[name=front]').forEach((r) => r.addEventListener('change', (e) => { state.front = e.target.value; rebuild(); }));
$('lenv').addEventListener('change', (e) => { state.len = Math.max(800, Math.min(state.wall - 7, +e.target.value || DEF.len)); rebuild(); });
$('cRobot').addEventListener('change', (e) => { state.robotOut = e.target.checked; });
$('cShoes').addEventListener('change', (e) => { state.shoes = e.target.checked; applyState(false); });
$('cDim').addEventListener('change', (e) => { state.dims = e.target.checked; applyState(false); });
$('sWall').addEventListener('change', (e) => { state.walls = e.target.value; buildRoom(); });
document.querySelectorAll('[data-cam]').forEach((b) => b.addEventListener('click', () => setCam(b.dataset.cam)));
document.querySelectorAll('[data-wall]').forEach((b) => b.addEventListener('click', () => { state.wall = +b.dataset.wall; rebuild(); }));
$('wallv').addEventListener('change', (e) => { const v = Math.max(1300, Math.min(2000, +e.target.value || DEF.wall)); state.wall = v; rebuild(); });
$('shot').addEventListener('click', () => { const a = document.createElement('a'); a.download = 'lawka-na-buty.png'; a.href = renderer.domElement.toDataURL('image/png'); a.click(); });

rebuild(); resize(); setCam('persp'); requestAnimationFrame(loop);
window.__lawka = { state, get G() { return G; } };
