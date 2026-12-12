"""Várias folhas de contato numa sessão: python3 scripts/shots.py views cols id1 id2 ..."""
import sys, time
from playwright.sync_api import sync_playwright
views, cols, ids = sys.argv[1], sys.argv[2], sys.argv[3:]
nrows = len(views.split(','))
W, H = 1600, 380 * nrows
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for exid in ids:
        fault = None
        if ':' in exid:
            exid, fault = exid.split(':')
        pg = b.new_page(viewport={'width': W, 'height': H})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        url = f'http://localhost:5173/?lab={exid}&views={views}&cols={cols}&w={W}&h={H}' + (f'&fault={fault}' if fault else '')
        pg.goto(url)
        try:
            pg.wait_for_function('window.__ready === true', timeout=60000)
        except Exception as e:
            print('timeout', exid)
        out = f'/tmp/shots/{exid}{"-"+fault if fault else ""}.png'
        pg.screenshot(path=out)
        print(out, errs[:2])
        pg.close()
    b.close()
