"""Captura telas do app: python3 scripts/page.py <hash> [WxH] [espera_s] [full] [out]
Vários hashes separados por vírgula reaproveitam o mesmo navegador."""
import sys, time
from playwright.sync_api import sync_playwright

hashes = sys.argv[1].split(',')
w, h = (int(x) for x in (sys.argv[2] if len(sys.argv) > 2 else '1440x900').split('x'))
wait = float(sys.argv[3]) if len(sys.argv) > 3 else 3
full = len(sys.argv) > 4 and sys.argv[4] == 'full'
outp = sys.argv[5] if len(sys.argv) > 5 else None
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1)
    pg = ctx.new_page()
    logs = []
    pg.on('console', lambda m: logs.append(f'{m.type}: {m.text}'))
    pg.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}'))
    for i, hs in enumerate(hashes):
        pg.goto(f'http://localhost:5173/#{hs}')
        time.sleep(wait)
        out = outp if (outp and len(hashes) == 1) else f'/tmp/shots/page-{hs or "home"}-{w}.png'
        pg.screenshot(path=out, full_page=full)
        print(out)
    for l in logs:
        if 'error' in l.lower() or 'warn' in l.lower():
            print(l[:400])
    b.close()
