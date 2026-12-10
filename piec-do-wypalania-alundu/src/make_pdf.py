#!/usr/bin/env python3
"""Drukuje uklad-gazowy-pid.pdf: strona 1 = rysunek P&ID (A3, stan neutralny, z przepływami),
strona 2 = tabela doboru rurek i założenia dla bieżących nastaw suwaków (domyślnych).

Użycie (z katalogu piec-do-wypalania-alundu/):
    python3 -m venv .venv && .venv/bin/pip install -r src/requirements.txt
    .venv/bin/python src/make_pdf.py            # używa google-chrome z PATH lub PID_CHROME
Wcześniej uruchom: python3 src/build_pid.py
"""
import os, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
chrome = os.environ.get("PID_CHROME") or shutil.which("google-chrome") or shutil.which("chromium")

JS = """() => {
  const svg = document.querySelector('svg.pid').cloneNode(true);
  svg.classList.remove('live', 'flame-on');
  svg.querySelectorAll('.on,.open,.closed,.sel').forEach(e => e.classList.remove('on', 'open', 'closed', 'sel'));
  const rd = [...document.querySelectorAll('#pid-size-rd span')].map((s, i) => '<div>' + s.textContent + ': <b>' + s.nextElementSibling.textContent + '</b></div>').join('');
  const val = id => document.getElementById(id).textContent;
  const inputs = ['pid-vo','pid-nno','pid-tno','pid-nao','pid-tao','pid-qemo','pid-qwo','pid-leno','pid-vmaxo','pid-dpmaxo','pid-tbo','pid-tdo','pid-tgo','pid-epso','pid-h2o','pid-n2o'];
  const lab = ['V komory','wymian N₂','czas N₂','wymian powietrza','czas powietrza','przepływ awaryjny N₂','woda chłodząca','L odcinka','v maks.','Δp maks.','T kąpieli','Td','gaz z komory','ε HX-1','H₂','N₂'];
  const inp = inputs.map((id, i) => lab[i] + ' = ' + val(id)).join(' · ');
  return { svg: svg.outerHTML, rd, inp, table: document.getElementById('pid-size-table').outerHTML, assump: document.getElementById('pid-size-assump').outerHTML };
}"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=chrome, args=["--no-sandbox"]) if chrome else p.chromium.launch()
    pg = b.new_page(viewport={"width": 1500, "height": 1000})
    pg.goto((ROOT / "index.html").as_uri() + "#pid")
    pg.wait_for_timeout(800)
    d = pg.evaluate(JS)
    css = (SRC / "pid-print.css").read_text(encoding="utf-8")
    html = f"""<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><title>Spiekarka – układ gazowy P&ID (propozycja)</title><style>{css}</style></head><body>
{d['svg']}
<div class="page2"><h1>Dobór rurek: PROPOZYCJA, nie do budowy</h1>
<div>Nastawy: {d['inp']}</div>
<h2>Płukanie i przepływy</h2><div class="rd">{d['rd']}</div>
<h2>Tabela linii</h2>{d['table']}
<h2>Założenia</h2>{d['assump']}</div></body></html>"""
    pg2 = b.new_page()
    pg2.set_content(html)
    pg2.wait_for_timeout(300)
    out = ROOT / "uklad-gazowy-pid.pdf"
    pg2.pdf(path=str(out), width="420mm", height="297mm", print_background=True, margin={"top": "8mm", "bottom": "8mm", "left": "8mm", "right": "8mm"})
    b.close()
print("PDF:", out, out.stat().st_size, "B")
