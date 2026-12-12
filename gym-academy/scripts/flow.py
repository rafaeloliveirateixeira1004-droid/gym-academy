"""Roteiro de navegação: python3 scripts/flow.py WxH 'goto:#ex-supino-reto' 'wait:5' 'click:text=Músculos' 'shot:nome' ...
Comandos: goto:<hash>, wait:<s>, click:<seletor>, shot:<nome>[:full], eval:<js>, key:<tecla>"""
import sys, time
from playwright.sync_api import sync_playwright

w, h = (int(x) for x in sys.argv[1].split('x'))
steps = sys.argv[2:]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, has_touch=w < 700, is_mobile=w < 700)
    pg = ctx.new_page()
    logs = []
    pg.on('console', lambda m: logs.append(f'{m.type}: {m.text}'))
    pg.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}'))
    for st in steps:
        cmd, _, arg = st.partition(':')
        try:
            if cmd == 'goto':
                pg.goto(f'http://localhost:5173/{arg}')
            elif cmd == 'wait':
                time.sleep(float(arg))
            elif cmd == 'click':
                pg.locator(arg).first.click(timeout=8000)
            elif cmd == 'shot':
                name, _, mode = arg.partition(':')
                pg.screenshot(path=f'/tmp/shots/{name}.png', full_page=(mode == 'full'))
                print(f'/tmp/shots/{name}.png')
            elif cmd == 'eval':
                print('eval →', pg.evaluate(arg))
            elif cmd == 'key':
                pg.keyboard.press(arg)
        except Exception as e:
            print(f'FALHOU {st}: {str(e)[:300]}')
    for l in logs:
        if ('error' in l.lower() or 'warn' in l.lower()) and 'GPU stall' not in l and 'THREE.Clock' not in l and 'PCFSoft' not in l:
            print(l[:400])
    b.close()
