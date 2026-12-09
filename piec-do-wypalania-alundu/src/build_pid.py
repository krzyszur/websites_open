#!/usr/bin/env python3
"""Buduje zakładkę „Układ gazowy P&ID (propozycja)” i PDF z rysunkiem.

Użycie (z katalogu piec-do-wypalania-alundu/):
    python3 src/build_pid.py          # wstawia zakładkę do index.html i zapisuje src/pid.svg
    python3 src/build_pid.py --pdf    # dodatkowo drukuje uklad-gazowy-pid.pdf przez google-chrome (headless)

Tylko biblioteka standardowa. Wstawianie jest idempotentne (znaczniki PID-*-START/END).
"""
import re, subprocess, sys, tempfile, os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"

# ---------------------------------------------------------------- SVG
W, H = 1360, 780


def valve(tag, x, y, sub, kind="sol"):
    """Zawór: kształt „kokardka”, siłownik elektromagnetyczny nad nim, opis pod spodem."""
    act = '<rect class="act" x="-6" y="-21" width="12" height="9"/><path class="thin" d="M0 -12 V-7"/>' if kind == "sol" else \
          '<path class="thin" d="M0 -7 V-17 M-6 -17 H6"/>'
    return (f'<g class="cmp valve" data-id="{tag}" transform="translate({x} {y})" tabindex="0" role="button" aria-label="{tag}">'
            f'<rect class="hit" x="-16" y="-26" width="32" height="52"/>'
            f'<path class="vbody" d="M-10 -7 L0 0 L-10 7 Z M10 -7 L0 0 L10 7 Z"/>{act}'
            f'<text class="mono c" x="0" y="24">{tag}</text><text class="sm c" x="0" y="35">{sub}</text></g>')


def box(tag, x, y, w, h, label=None, sub=None):
    t = label or tag
    s = f'<text class="sm c" x="{x + w / 2}" y="{y + h + 12}">{sub}</text>' if sub else ""
    return (f'<g class="cmp" data-id="{tag}" tabindex="0" role="button" aria-label="{tag}">'
            f'<rect class="hit" x="{x - 4}" y="{y - 4}" width="{w + 8}" height="{h + 8}"/>'
            f'<rect class="box" x="{x}" y="{y}" width="{w}" height="{h}" rx="3"/>'
            f'<text class="mono c" x="{x + w / 2}" y="{y + h / 2 + 4}">{t}</text>{s}</g>')


def bubble(tag, x, y, top, bot=None, sub=None, r=15):
    """Dymek przyrządu (ISA): w górze funkcja, na dole numer pętli."""
    b = bot or ""
    s = f'<text class="sm c" x="{x}" y="{y + r + 12}">{sub}</text>' if sub else ""
    return (f'<g class="cmp" data-id="{tag}" tabindex="0" role="button" aria-label="{tag}">'
            f'<circle class="hit" cx="{x}" cy="{y}" r="{r + 4}"/>'
            f'<circle class="inst" cx="{x}" cy="{y}" r="{r}"/><path class="thin" d="M{x - r} {y} H{x + r}"/>'
            f'<text class="mono c" x="{x}" y="{y - 3}" style="font-size:9.6px">{top}</text><text class="mono c" x="{x}" y="{y + 10}" style="font-size:9.6px">{b}</text>{s}</g>')


def check(tag, x, y):
    return (f'<g class="cmp" data-id="{tag}" transform="translate({x} {y})" tabindex="0" role="button" aria-label="{tag}">'
            f'<rect class="hit" x="-14" y="-14" width="28" height="40"/>'
            f'<circle class="vbody" r="8"/><path class="thin" d="M-4 -5 V5 L5 0 Z" style="fill:var(--p-ink)"/>'
            f'<text class="mono c" x="0" y="22">{tag}</text></g>')


def svg() -> str:
    p = []
    a = p.append
    a(f'<svg class="pid" viewBox="0 0 {W} {H}" role="img" '
      f'aria-label="Propozycja schematu P&amp;ID układu gazowego pieca: H2 i N2 mieszane, nawilżane po zmieszaniu, kontrola punktu rosy, komora z płaszczem wodnym, bełkotka, palnik H2 na wylocie" '
      f'xmlns="http://www.w3.org/2000/svg">')
    a('<rect class="paper" x="0" y="0" width="%d" height="%d"/>' % (W, H))
    a('<rect class="frame" x="6" y="6" width="%d" height="%d"/>' % (W - 12, H - 12))

    # znak wodny
    a(f'<text class="wm" x="{W / 2}" y="{H / 2 + 40}" transform="rotate(-14 {W / 2} {H / 2})">PROPOZYCJA</text>')

    # strefy
    a('<rect class="zone" x="16" y="128" width="470" height="378" rx="8"/><text class="zt" x="26" y="146">ŹRÓDŁA I DOZOWANIE GAZÓW</text>')
    a('<rect class="zone" x="546" y="186" width="216" height="216" rx="8"/><text class="zt" x="556" y="396">NAWILŻANIE PO ZMIESZANIU</text>')
    a('<rect class="zone" x="1070" y="112" width="270" height="262" rx="8"/><text class="zt" x="1080" y="368">WYLOT I DOPALANIE</text>')

    # ---- magistrala sygnałów i PLC
    a('<rect class="box plc" x="330" y="18" width="560" height="50" rx="4"/>'
      '<text class="b c" x="610" y="40">Sterownik PLC: receptury, PID punktu rosy, rejestracja</text>'
      '<text class="sm c" x="610" y="58">niezależny przekaźnik bezpieczeństwa (blokady nie zależą od PLC) · HMI</text>')
    a('<path class="sig" d="M610 68 V100 M250 100 H1290"/>')
    a('<text class="sm" x="262" y="94">sygnały I/O → PLC</text>')

    # ---- H2: butla i linia
    a('<rect class="cylH" x="30" y="150" width="34" height="90" rx="12"/><text class="b c" x="47" y="258">H₂</text><text class="sm c" x="47" y="271">5.0</text>')
    a('<path class="ln h2 seg" data-g="h2" d="M64 195 H105 M127 195 H145 M155 195 H178 M200 195 H234 M266 195 H290 M360 195 H388 M412 195 H440 V280"/>')
    a(box("PR-1", 105, 185, 22, 20, "PR") + '<text class="sm c" x="116" y="224">PR-1</text>')
    a(valve("HV-1", 150, 195, "ręczny", "man"))
    a(box("FA-1", 178, 185, 22, 20, "FA") + '<text class="sm c" x="189" y="224">FA-1</text>')
    a(valve("SV-1", 250, 195, "NC"))
    a(box("FIC-1", 290, 181, 70, 28, "MFC H₂", "0–5 l/min"))
    a(check("CV-1", 400, 195))
    a('<path class="sig" d="M250 100 V174 M325 100 V181"/>')
    a('<circle class="node" cx="440" cy="280" r="3.5"/>')

    # ---- N2: butla i linie
    a('<rect class="cylN" x="30" y="340" width="34" height="90" rx="12"/><text class="b c" x="47" y="448">N₂</text><text class="sm c" x="47" y="461">5.0</text>')
    a('<path class="ln n2 seg" data-g="n2src" d="M64 385 H105 M127 385 H145 M155 385 H180"/>')
    a(box("PR-2", 105, 375, 22, 20, "PR") + '<text class="sm c" x="116" y="414">PR-2</text>')
    a(valve("HV-2", 150, 385, "ręczny", "man"))
    a('<path class="ln n2 seg" data-g="n2mix" d="M180 385 H290 M360 385 H388 M412 385 H440 V280"/>')
    a('<circle class="node" cx="180" cy="385" r="3.5"/>')
    a(box("FIC-2", 290, 371, 70, 28, "MFC N₂", "0–10 l/min"))
    a(check("CV-2", 400, 385))
    # gałąź płukania
    a('<path class="ln n2 seg" data-g="purge" d="M180 385 V480 H224 M256 480 H290 M360 480 H388 M412 480 H770 V280"/>')
    a(valve("SV-2", 240, 480, "NO"))
    a(box("FIC-3", 290, 466, 70, 28, "MFC płuk.", "0–30 l/min"))
    a('<path class="sig" d="M240 459 V442 H352 M293 399 V442 M352 442 V466"/>')
    a('<text class="sm" x="362" y="446">→ PLC</text>')
    a(check("CV-3", 400, 480))
    a('<circle class="node" cx="770" cy="280" r="3.5"/>')
    a('<text class="sm" x="430" y="500">linia płukania omija nawilżacz (suchy N₂)</text>')

    # ---- mieszalnik i nawilżacz
    a('<path class="ln mix seg" data-g="mix1" d="M440 280 H468 M508 280 H560"/>')
    a(box("M-1", 468, 268, 40, 24, "M-1") + '<text class="sm c" x="488" y="308">mieszalnik</text>')
    # termostat + naczynie
    a('<rect class="bath" x="570" y="226" width="100" height="150" rx="6"/><text class="sm" x="576" y="240">termostat TB-1</text>')
    a('<g class="cmp" data-id="HUM-1" tabindex="0" role="button" aria-label="HUM-1">'
      '<rect class="hit" x="580" y="256" width="80" height="106"/>'
      '<rect class="liq" x="586" y="310" width="68" height="46"/>'
      '<rect class="vessel" x="586" y="256" width="68" height="100" rx="8"/>'
      '<path class="ln mix" d="M586 280 H606 V338"/>'
      '<text class="mono c" x="620" y="372">HUM-1</text></g>')
    a('<path class="ln mix seg" data-g="mix1" d="M654 280 H690"/>')
    a(bubble("TIC-1", 620, 210, "TIC", "1", None, 15))
    a('<path class="sig" d="M620 197 V100"/>')
    a('<path class="sig" d="M620 223 V256"/>')

    # ---- linia grzana, czujnik punktu rosy
    a('<path class="heatband" d="M690 280 H880"/>')
    a('<path class="ln mix seg" data-g="mix2" d="M690 280 H880"/>')
    a('<g class="cmp" data-id="HT-1" tabindex="0" role="button" aria-label="HT-1"><rect class="hit" x="776" y="290" width="104" height="30"/>'
      '<text class="sm" x="780" y="302">HT-1 linia grzana</text><text class="sm" x="780" y="314">T ≥ Td + 10 °C</text></g>')
    a(bubble("AIT-1", 722, 238, "AIT", "1", None, 15))
    a('<path class="thin" d="M722 252 V280"/><path class="sig" d="M722 224 V100"/>')
    a(bubble("PIT-1", 830, 238, "PIT", "1", None, 15))
    a('<path class="thin" d="M830 251 V280"/><path class="sig" d="M830 225 V100"/>')

    # ---- komora R-1
    a('<g class="cmp" data-id="R-1" tabindex="0" role="button" aria-label="R-1">'
      '<rect class="hit" x="880" y="190" width="180" height="262"/>'
      '<rect class="jacket" x="880" y="190" width="180" height="262" rx="14"/>'
      '<rect class="inner" x="894" y="206" width="152" height="232" rx="8"/>'
      '<rect class="shield" x="918" y="320" width="104" height="84" rx="3"/>'
      '<rect class="shield" x="912" y="312" width="116" height="100" rx="3"/>'
      '<rect class="shield" x="906" y="304" width="128" height="116" rx="3"/>'
      '<path class="heater" d="M938 436 V404 L930 384 L934 360 H1006 L1010 384 L1002 404 V436"/>'
      '<rect class="cath" x="944" y="352" width="9" height="7"/><rect class="cath" x="960" y="352" width="9" height="7"/>'
      '<rect class="cath" x="976" y="352" width="9" height="7"/><rect class="cath" x="992" y="352" width="9" height="7"/>'
      '<text class="b c" x="965" y="232">R-1</text><text class="sm c" x="965" y="246">komora 316L</text>'
      '<text class="sm c" x="965" y="259">płaszcz wodny</text>'
      '<text class="sm" x="900" y="298">wlot</text></g>')
    a('<rect class="glass" x="1002" y="184" width="20" height="14" rx="2"/>')
    a('<path class="sight" d="M1012 148 V352"/>')
    a(box("TE-2", 967, 120, 90, 28, "Pirometr", None))
    a('<path class="sig" d="M1012 120 V100"/>')
    a(bubble("TE-1", 1068, 392, "TE", "1", None, 15))
    a('<path class="thin" d="M1055 392 H1034"/><path class="sig" d="M1068 379 V100"/>')

    # ---- wylot
    a('<path class="ln mix seg" data-g="out" d="M1060 250 H1142 M1190 250 H1215 M1239 250 H1280 V222"/>')
    a(bubble("PIT-2", 1086, 214, "PIT", "2", None, 15))
    a('<path class="thin" d="M1086 229 V250"/><path class="sig" d="M1086 199 V100"/>')
    a('<path class="ln mix seg" data-g="out" d="M1128 250 V190"/>')
    a(valve("PSV-1", 1128, 168, "50 mbar", "man").replace('<path class="vbody" d="M-10 -7 L0 0 L-10 7 Z M10 -7 L0 0 L10 7 Z"/>',
                                                           '<path class="vbody" d="M-9 8 H9 L0 -8 Z"/>'))
    a('<path class="thin" d="M1128 142 V132"/><text class="sm c" x="1128" y="126">→ wyciąg</text>')
    a('<circle class="node" cx="1128" cy="250" r="3.5"/>')
    a('<g class="cmp" data-id="BB-1" tabindex="0" role="button" aria-label="BB-1">'
      '<rect class="hit" x="1136" y="222" width="58" height="100"/>'
      '<rect class="oil" x="1142" y="272" width="46" height="42"/>'
      '<rect class="vessel" x="1142" y="222" width="46" height="92" rx="7"/>'
      '<path class="ln mix" d="M1142 250 H1156 V298"/>'
      '<text class="mono c" x="1165" y="332">BB-1</text><text class="sm c" x="1165" y="344">bełkotka olejowa</text></g>')
    a(box("FA-2", 1215, 240, 24, 20, "FA") + '<text class="sm c" x="1227" y="278">FA-2</text>')
    # palnik
    a('<g class="cmp" data-id="B-1" tabindex="0" role="button" aria-label="B-1">'
      '<rect class="hit" x="1250" y="150" width="70" height="110"/>'
      '<path class="flame" d="M1280 160 C1270 178 1271 190 1275 198 H1285 C1289 190 1290 178 1280 160 Z"/>'
      '<rect class="box" x="1272" y="198" width="16" height="30" rx="2"/>'
      '<path class="hood" d="M1252 150 L1270 132 H1292 L1310 150"/>'
      '<text class="b" x="1296" y="244">B-1</text></g>')
    a('<text class="sm" x="1296" y="257">palnik H₂</text>')
    a(bubble("IG-1", 1250, 216, "IG", "1", None, 15))
    a('<path class="thin" d="M1261 216 H1272"/>')
    a(bubble("BS-1", 1318, 180, "BS", "1", None, 15))
    a('<path class="thin" d="M1303 183 L1288 195"/><path class="sig" d="M1318 165 V100"/>')
    a('<text class="sm" x="1252" y="120">wyciąg</text>')

    # ---- detektor H2 w pomieszczeniu
    a(bubble("AE-1", 1200, 100, "AE", "1", None, 15))
    a('<text class="sm" x="1180" y="94" text-anchor="end">detektor H₂ w pomieszczeniu</text>')

    # ---- woda chłodząca
    a('<path class="ln cw seg" data-g="cw" d="M920 590 V452 M1030 452 V540 H1040 V590"/>')
    a('<rect class="box" x="900" y="590" width="160" height="56" rx="4"/>'
      '<text class="b c" x="980" y="612">Chłodziarka CH-1</text><text class="sm c" x="980" y="628">≥ 6 kW, ~10 l/min</text>')
    a(bubble("FS-1", 1030, 500, "FS", "1", None, 15))
    a(bubble("TT-3", 1088, 500, "TT", "3", None, 15))
    a('<path class="thin" d="M1030 512 V540 M1076 500 H1043"/>')
    a('<text class="sm" x="1100" y="520">przepływ i temp. wody powrotnej</text>')
    a('<text class="sm" x="926" y="500">zasilanie ↑</text><text class="sm" x="1038" y="568">powrót ↓</text>')

    # ---- blok blokad
    a('<rect class="zone" x="16" y="516" width="740" height="248" rx="8"/><text class="zt" x="26" y="534">LOGIKA BLOKAD (propozycja do przeglądu bezpieczeństwa)</text>')
    L = [
        ("b", "Zezwolenie na otwarcie SV-1 (H₂) tylko gdy jednocześnie:"),
        ("", "1. komora spłukana N₂: ≥ 5 objętości komory (ok. 10 l) przez FIC-3, czas z PLC"),
        ("", "2. płomień na palniku B-1 potwierdzony przez BS-1 (zapalnik IG-1 ciągły)"),
        ("", "3. FS-1 i TT-3: przepływ wody OK, woda powrotna < 45 °C"),
        ("", "4. PIT-1 i PIT-2 w oknie ciśnienia, AE-1 poniżej 10 % DGW, wyciąg pracuje"),
        ("b", "Wyzwolenie (dowolny warunek zanika, STOP, utrata zasilania):"),
        ("", "SV-1 zamyka się (NC), SV-2 otwiera się (NO) i płucze N₂, zasilacz grzałki OFF,"),
        ("", "grzałka stygnie w przepływie N₂, alarm w PLC i na HMI."),
        ("b", "Pętla punktu rosy:"),
        ("", "AIT-1 → regulator PID w PLC → zadana temperatura kąpieli TIC-1 (kaskada);"),
        ("", "linia HT-1 (TIC-2) grzana powyżej punktu rosy, by woda nie skraplała się w rurze."),
    ]
    y = 554
    for cls, t in L:
        a(f'<text class="{cls or "sm2"}" x="28" y="{y}">{t}</text>')
        y += 17.5

    # ---- legenda
    a('<rect class="zone" x="772" y="516" width="122" height="248" rx="8"/><text class="zt" x="780" y="534">LEGENDA</text>')
    leg = [("h2", "H₂"), ("n2", "N₂"), ("mix", "mieszanina"), ("cw", "woda chł."), ("sig", "sygnał I/O"), ("heat", "linia grzana")]
    y = 556
    for k, t in leg:
        if k == "sig":
            a(f'<path class="sig" d="M780 {y} H806"/>')
        elif k == "heat":
            a(f'<path class="heatband" d="M780 {y} H806"/>')
        else:
            a(f'<path class="ln {k}" d="M780 {y} H806"/>')
        a(f'<text class="sm" x="812" y="{y + 4}">{t}</text>')
        y += 20
    a('<text class="sm" x="780" y="684">NC zamk. bez prądu</text><text class="sm" x="780" y="697">NO otw. bez prądu</text>')
    a('<text class="sm" x="780" y="710">PR reduktor, FA</text><text class="sm" x="780" y="723">przerywacz płomienia</text>')
    a('<text class="sm" x="780" y="736">MFC regul. przepł.</text><text class="sm" x="780" y="749">DGW dolna gran. wybuch.</text>')

    # ---- tabliczka rysunkowa
    a('<rect class="box" x="1070" y="660" width="270" height="106" rx="0"/>'
      '<path class="thin" d="M1070 688 H1340 M1070 716 H1340 M1170 716 V747"/>'
      '<text class="b" x="1080" y="679" style="font-size:14px;fill:var(--p-bad)">PROPOZYCJA – NIE DO BUDOWY</text>'
      '<text class="b" x="1080" y="705">Spiekarka: układ gazowy pieca, P&amp;ID</text>'
      '<text class="sm" x="1080" y="731">Rev. A (szkic)</text><text class="sm" x="1080" y="745">2026-12-09</text>'
      '<text class="sm" x="1178" y="731">Opracowano z Claude (AI)</text>'
      '<text class="sm" x="1178" y="745">Bez skali, numeracja robocza</text>'
      '<text class="sm" x="1080" y="760">Wymaga przeglądu HAZOP / ATEX</text>')
    a('</svg>')
    return "\n".join(x for x in p if x)


# ---------------------------------------------------------------- wstawianie do index.html

def between(text, name, new, anchor_before=None, anchor_after=None, is_js=False):
    start, end = f"/* PID-{name}-START */", f"/* PID-{name}-END */"
    if name == "HTML" or name == "TAB":
        start, end = f"<!-- PID-{name}-START -->", f"<!-- PID-{name}-END -->"
    block = f"{start}\n{new}\n{end}"
    if start in text:
        return re.sub(re.escape(start) + r".*?" + re.escape(end), lambda m: block, text, flags=re.S)
    assert anchor_before or anchor_after, name
    if anchor_before:
        i = text.index(anchor_before)
        return text[:i] + block + "\n" + text[i:]
    i = text.index(anchor_after) + len(anchor_after)
    return text[:i] + "\n" + block + text[i:]


def main():
    s = svg()
    (SRC / "pid.svg").write_text(s, encoding="utf-8")
    css = (SRC / "pid-tab.css").read_text(encoding="utf-8")
    html = (SRC / "pid-tab.html").read_text(encoding="utf-8").replace("<!--SVG-->", s)
    js = (SRC / "pid-tab.js").read_text(encoding="utf-8")
    idx = ROOT / "index.html"
    t = idx.read_text(encoding="utf-8")
    t = between(t, "CSS", css, anchor_before="</style>")
    tab = '<a href="#pid" role="tab" id="tab-pid" aria-selected="false">Układ gazowy P&amp;ID <span class="prop">propozycja</span></a>'
    t = between(t, "TAB", tab, anchor_after='id="tab-wzory" aria-selected="false">Model i wzory</a>')
    t = between(t, "HTML", html, anchor_before='<div id="view-wzory" class="view" hidden>')
    t = between(t, "JS", js, anchor_before="  // ---------- zakładki ----------")
    # routing
    t = t.replace("const h = location.hash.slice(1), v = h === 'wzory' ? 'wzory' : h === 'optymalizacja' ? 'opt' : 'exp';",
                  "const h = location.hash.slice(1), v = h === 'wzory' ? 'wzory' : h === 'pid' ? 'pid' : h === 'optymalizacja' ? 'opt' : 'exp';")
    t = t.replace("['exp', 'opt', 'wzory'].forEach(k =>", "['exp', 'opt', 'wzory', 'pid'].forEach(k =>")
    assert "h === 'pid'" in t and "'wzory', 'pid'" in t
    idx.write_text(t, encoding="utf-8")
    print("index.html zaktualizowany, src/pid.svg zapisany")

    if "--pdf" in sys.argv:
        pdf = ROOT / "uklad-gazowy-pid.pdf"
        pcss = (SRC / "pid-print.css").read_text(encoding="utf-8")
        page = f'<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><title>Spiekarka – układ gazowy P&ID (propozycja)</title><style>{pcss}</style></head><body>{s}</body></html>'
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / "pid.html"
            f.write_text(page, encoding="utf-8")
            subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer",
                            f"--print-to-pdf={pdf}", f"file://{f}"], check=True, capture_output=True)
        print("PDF:", pdf, pdf.stat().st_size, "B")


if __name__ == "__main__":
    main()
