"""Captura a folha de contato do laboratório: python3 scripts/shot.py <id> [views] [cols] [fault] [out]"""
import sys, time
from playwright.sync_api import sync_playwright

exid = sys.argv[1]
views = sys.argv[2] if len(sys.argv) > 2 else 'side,front'
cols = sys.argv[3] if len(sys.argv) > 3 else '4'
fault = sys.argv[4] if len(sys.argv) > 4 and sys.argv[4] != '-' else None
out = sys.argv[5] if len(sys.argv) > 5 else f'/tmp/shots/{exid}{"-"+fault if fault else ""}.png'
nrows = len(views.split(','))
W, H = 1600, 380 * nrows
url = f'http://localhost:5173/?lab={exid}&views={views}&cols={cols}&w={W}&h={H}' + (f'&fault={fault}' if fault else '')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': W, 'height': H})
    logs = []
    pg.on('console', lambda m: logs.append(f'{m.type}: {m.text}'))
    pg.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}'))
    pg.goto(url)
    try:
        pg.wait_for_function('window.__ready === true', timeout=60000)
    except Exception as e:
        print('timeout', e)
    time.sleep(0.3)
    pg.screenshot(path=out)
    for l in logs:
        if 'error' in l.lower() or 'warn' in l.lower():
            print(l[:300])
    b.close()
print(out)
