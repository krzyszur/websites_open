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
          ('<path class="act" d="M-8 -14 A8 8 0 0 1 8 -14 Z"/><path class="thin" d="M0 -14 V-7"/>' if kind == "ctl" else '<path class="thin" d="M0 -7 V-17 M-6 -17 H6"/>')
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
    a('<rect class="zone" x="16" y="128" width="480" height="406" rx="8"/><text class="zt" x="26" y="146">ŹRÓDŁA I DOZOWANIE GAZÓW</text>')
    a('<rect class="zone" x="518" y="186" width="198" height="286" rx="8"/><text class="zt" x="526" y="466">NAWILŻANIE I BYPASS</text>')
    a('<rect class="zone" x="1070" y="112" width="270" height="262" rx="8"/><text class="zt" x="1080" y="368">WYLOT I DOPALANIE</text>')

    # ---- magistrala sygnałów i PLC
    a('<rect class="box plc" x="330" y="18" width="560" height="50" rx="4"/>'
      '<text class="b c" x="610" y="40">Sterownik PLC: receptury, PID punktu rosy, rejestracja</text>'
      '<text class="sm c" x="610" y="58">niezależny przekaźnik bezpieczeństwa (blokady nie zależą od PLC) · HMI</text>')
    a('<path class="sig" d="M610 68 V100 M250 100 H1290"/>')
    a('<text class="sm" x="262" y="94">sygnały I/O → PLC</text>')

    # ---- H2
    a('<rect class="cylH" x="30" y="150" width="34" height="90" rx="12"/><text class="b c" x="47" y="258">H₂</text><text class="sm c" x="47" y="271">5.0</text>')
    a('<path class="ln h2 seg" data-g="h2" d="M64 195 H105 M127 195 H145 M155 195 H178 M200 195 H234 M266 195 H290 M360 195 H388 M412 195 H440 V280"/>')
    a(box("PR-1", 105, 185, 22, 20, "PR") + '<text class="sm c" x="116" y="224">PR-1</text>')
    a(valve("HV-1", 150, 195, "ręczny", "man"))
    a(box("FA-1", 178, 185, 22, 20, "FA") + '<text class="sm c" x="189" y="224">FA-1</text>')
    a(valve("SV-1", 250, 195, "NC"))
    a(box("FIC-1", 290, 181, 70, 28, "MFC H₂", "0–5 l/min"))
    a(check("CV-1", 400, 195))
    a('<path class="sig" d="M250 100 V174 M325 100 V181"/>')

    # ---- N2: jedno MFC (dozowanie i płukanie), równoległa gałąź awaryjna
    a('<rect class="cylN" x="30" y="340" width="34" height="90" rx="12"/><text class="b c" x="47" y="448">N₂</text><text class="sm c" x="47" y="461">5.0</text>')
    a('<path class="ln n2 seg" data-g="n2src" d="M64 385 H105 M127 385 H145 M155 385 H215"/>')
    a(box("PR-2", 105, 375, 22, 20, "PR") + '<text class="sm c" x="116" y="414">PR-2</text>')
    a(valve("HV-2", 150, 385, "ręczny", "man"))
    a('<path class="ln n2 seg" data-g="n2mfc" d="M215 385 H290 M360 385 H380"/>')
    a('<path class="ln n2 seg" data-g="n2out" d="M380 385 H388 M412 385 H440 V280"/>')
    a(box("FIC-2", 290, 371, 70, 28, "MFC N₂", "0–30 l/min"))
    a(check("CV-2", 400, 385))
    a('<circle class="node" cx="215" cy="385" r="3.5"/><circle class="node" cx="380" cy="385" r="3.5"/>')
    a('<path class="ln n2 seg" data-g="n2fs" d="M215 385 V430 H240 M260 430 H300 M340 430 H380 V385"/>')
    a(valve("SV-2", 250, 430, "NO"))
    a(box("RO-1", 300, 420, 40, 20, "RO-1"))
    a('<text class="sm" x="228" y="414" style="display:none"></text><text class="sm c" x="250" y="404">↑ PLC</text>')
    a('<text class="sm" x="296" y="456">awaryjne płukanie (brak prądu)</text>')

    # ---- powietrze serwisowe
    a('<rect class="box" x="24" y="470" width="68" height="28" rx="3"/><text class="mono c" x="58" y="488" style="font-size:9.6px">POWIETRZE</text>')
    a('<path class="ln air seg" data-g="air" d="M92 484 H105 M127 484 H138 M162 484 H178 M202 484 H224 M256 484 H280 M320 484 H346 M374 484 H760 V280"/>')
    a(box("PR-3", 105, 474, 22, 20, "PR") + '<text class="sm c" x="116" y="510">PR-3</text>')
    a(box("FL-1", 138, 474, 24, 20, "FL") + '<text class="sm c" x="150" y="510">FL-1</text>')
    a(valve("HV-3", 190, 484, "ręczny", "man"))
    a(valve("SV-3", 240, 484, "NC"))
    a(box("FI-1", 280, 474, 40, 20, "FI-1") + '<text class="sm c" x="300" y="510">0–60 l/min</text>')
    a(check("CV-5", 360, 484))
    a('<path class="sig" d="M240 463 V454" style="display:none"/>')
    a('<text class="sm" x="400" y="506">powietrze serwisowe omija nawilżacz; tylko po płukaniu N₂ i przy T &lt; 200 °C</text>')
    a('<circle class="node" cx="760" cy="280" r="3.5"/>')

    # ---- mieszalnik, bypass i nawilżacz
    a('<path class="ln mix seg" data-g="mix0" d="M440 280 H468 M508 280 H528"/>')
    a(box("M-1", 468, 268, 40, 24, "M-1") + '<text class="sm c" x="488" y="308">mieszalnik</text>')
    a('<circle class="node" cx="528" cy="280" r="3.5"/>')
    # gałąź mokra
    a('<path class="ln mix seg" data-g="wet" d="M528 280 H540 M564 280 H586 M654 280 H700"/>')
    a(valve("XV-1", 552, 280, "NC"))
    a('<path class="sig" d="M552 100 V259"/>')
    a('<rect class="bath" x="572" y="226" width="96" height="150" rx="6"/><text class="sm" x="578" y="240">termostat TB-1</text>')
    a('<g class="cmp" data-id="HUM-1" tabindex="0" role="button" aria-label="HUM-1">'
      '<rect class="hit" x="580" y="256" width="80" height="106"/>'
      '<rect class="liq" x="586" y="310" width="68" height="46"/>'
      '<rect class="vessel" x="586" y="256" width="68" height="100" rx="8"/>'
      '<path class="ln mix" d="M586 280 H606 V338"/>'
      '<text class="mono c" x="620" y="372">HUM-1</text></g>')
    a(bubble("TIC-1", 620, 210, "TIC", "1", None, 15))
    a('<path class="sig" d="M620 195 V100"/><path class="sig" d="M620 225 V256"/>')
    # gałąź sucha (bypass)
    a('<path class="ln mix seg" data-g="dry" d="M528 280 V420 H590 M630 420 H700 V280"/>')
    a(valve("FCV-1", 610, 420, "regul.", "ctl"))
    a('<text class="sm c" x="610" y="392">↑ PLC</text>')
    a('<text class="sm" x="534" y="438" style="display:none"></text>')
    a('<circle class="node" cx="700" cy="280" r="3.5"/>')

    # ---- linia grzana, czujniki, wymiennik HX-1
    a('<path class="heatband" d="M654 280 H800"/>')
    a('<path class="ln mix seg" data-g="mix2a" d="M700 280 H760"/>')
    a('<path class="ln mix seg" data-g="mix3" d="M760 280 H800"/>')
    a('<g class="cmp" data-id="HT-1" tabindex="0" role="button" aria-label="HT-1"><rect class="hit" x="660" y="270" width="138" height="20"/>'
      '<text class="mono" x="724" y="302">HT-1</text></g>')
    a(bubble("AIT-1", 730, 238, "AIT", "1", None, 15))
    a('<path class="thin" d="M730 253 V280"/><path class="sig" d="M730 223 V100"/>')
    a(bubble("PIT-1", 775, 238, "PIT", "1", None, 15))
    a('<path class="thin" d="M775 253 V280"/><path class="sig" d="M775 223 V100"/>')
    a('<g class="cmp" data-id="HX-1" tabindex="0" role="button" aria-label="HX-1">'
      '<rect class="hit" x="796" y="218" width="78" height="80"/>'
      '<rect class="box hx" x="800" y="222" width="70" height="72" rx="3"/>'
      '<text class="mono c" x="835" y="262">HX-1</text>'
      '<text class="sm c" x="835" y="310">wymiennik</text><text class="sm c" x="835" y="322">przeciwprąd</text></g>')
    a('<path class="ln mix seg" data-g="mix3" d="M800 280 H880"/>')
    a('<path class="ln mix seg" data-g="out" d="M880 236 H806 V176 H1064 V250"/>')
    a(bubble("TT-4", 850, 176, "TT", "4", None, 15))
    a('<path class="sig" d="M850 161 V100"/>')
    a('<text class="sm" x="884" y="196" style="display:none"></text>')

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
    a(bubble("TE-1", 1082, 392, "TE", "1", None, 15))
    a('<path class="thin" d="M1067 392 H1034"/><text class="sm c" x="1082" y="418">→ PLC</text>')

    # ---- wylot
    a('<path class="ln mix seg" data-g="out" d="M1064 250 H1142 M1190 250 H1215 M1239 250 H1280 V222"/>')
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

    a(bubble("AIT-2", 1086, 292, "AIT", "2", None, 15))
    a('<path class="thin" d="M1086 250 V277"/><text class="sm c" x="1086" y="321">→ PLC</text>')
    a(box("DL-1", 880, 148, 44, 20, "DL-1") + '<text class="sm" x="930" y="162">zamek pokrywy</text><path class="sig" d="M902 148 V100"/><path class="thin" d="M902 168 V190"/>')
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
    a('<rect class="zone" x="16" y="542" width="740" height="228" rx="8"/><text class="zt" x="26" y="558">LOGIKA BLOKAD (propozycja do przeglądu bezpieczeństwa)</text>')
    L = [
        ("b", "Otwarcie SV-1 (H₂) tylko gdy jednocześnie:"),
        ("", "1. komora spłukana N₂ (≥ 5 objętości, ok. 50 l, przez FIC-2 przy otwartym bypassie FCV-1), XV-1 zamknięty"),
        ("", "2. płomień na B-1 (BS-1, zapalnik IG-1), woda chłodząca OK (FS-1, TT-3 < 45 °C)"),
        ("", "3. PIT-1 i PIT-2 w oknie ciśnienia, AE-1 < 10 % DGW, wyciąg pracuje, SV-3 (powietrze) zamknięty"),
        ("b", "Wyzwolenie (warunek zanika, STOP lub brak zasilania):"),
        ("", "SV-1 zamyka się (NC), SV-2 otwiera się (NO) i płucze N₂ przez RO-1, FCV-1 otwiera się (sucho),"),
        ("", "XV-1 zamyka się, zasilacz grzałki OFF, komora stygnie w N₂, alarm w PLC i na HMI."),
        ("b", "Płukanie powietrzem przed otwarciem komory (serwis):"),
        ("", "SV-3 wolno otworzyć tylko przy zamkniętym SV-1, T w komorze (TE-1) < 200 °C i po płukaniu N₂;"),
        ("", "SV-1 jest zablokowany, dopóki SV-3 jest otwarty (wzajemne wykluczenie w przekaźniku bezpieczeństwa)."),
        ("", "Zamek pokrywy DL-1 zwalnia się dopiero, gdy AIT-2 pokazuje O₂ ≥ 19,5 % przez zadany czas,"),
        ("", "żeby technik nie otwierał komory pełnej azotu."),
        ("", "TT-4 (gaz za HX-1) > 150 °C: alarm, > 200 °C: STOP (ochrona bełkotki olejowej i FA-2)."),
        ("b", "Punkt rosy: AIT-1 → PID w PLC → FCV-1 (udział gazu mokrego); kąpiel TB-1 ma stałą temperaturę."),
    ]
    y = 574
    for cls, t in L:
        a(f'<text class="{cls or "sm2"}" x="28" y="{y}">{t}</text>')
        y += 14.2

    # ---- legenda
    a('<rect class="zone" x="772" y="542" width="122" height="228" rx="8"/><text class="zt" x="780" y="558">LEGENDA</text>')
    leg = [("h2", "H₂"), ("n2", "N₂"), ("air", "powietrze"), ("mix", "mieszanina"), ("cw", "woda chł."), ("sig", "sygnał I/O"), ("heat", "linia grzana")]
    y = 574
    for k, t in leg:
        if k == "sig":
            a(f'<path class="sig" d="M780 {y} H806"/>')
        elif k == "heat":
            a(f'<path class="heatband" d="M780 {y} H806"/>')
        else:
            a(f'<path class="ln {k}" d="M780 {y} H806"/>')
        a(f'<text class="sm" x="812" y="{y + 4}">{t}</text>')
        y += 17
    a('<text class="sm" x="780" y="698">NC zamk. bez prądu</text><text class="sm" x="780" y="711">NO otw. bez prądu</text>')
    a('<text class="sm" x="780" y="724">PR reduktor, FA</text><text class="sm" x="780" y="737">przerywacz płomienia</text>')
    a('<text class="sm" x="780" y="750">MFC regul. przepł.</text><text class="sm" x="780" y="763">DGW dolna gran. wybuch.</text>')

    # ---- tabliczka rysunkowa
    a('<rect class="box" x="1070" y="660" width="270" height="106" rx="0"/>'
      '<path class="thin" d="M1070 688 H1340 M1070 716 H1340 M1170 716 V747"/>'
      '<text class="b" x="1080" y="679" style="font-size:14px;fill:var(--p-bad)">PROPOZYCJA – NIE DO BUDOWY</text>'
      '<text class="b" x="1080" y="705">Spiekarka: układ gazowy pieca, P&amp;ID</text>'
      '<text class="sm" x="1080" y="731">Rev. C (szkic)</text><text class="sm" x="1080" y="745">2026-12-10</text>'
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
