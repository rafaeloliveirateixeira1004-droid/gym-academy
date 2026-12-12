"""Teste de fumaça no build de produção: navega por todas as telas, interage e coleta erros do console."""
import sys, time, json
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
problems = []
def check(cond, msg):
    if not cond:
        problems.append(msg)
        print('  ✗', msg)
    else:
        print('  ✓', msg)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1366, 'height': 860})
    errors = []
    pg.on('pageerror', lambda e: errors.append(f'PAGEERROR {e}'))
    pg.on('console', lambda m: errors.append(f'console.{m.type}: {m.text}') if m.type == 'error' else None)
    def go(h, wait=2.5):
        pg.goto(BASE + h)
        time.sleep(wait)

    print('Início'); go('#inicio', 4)
    check(pg.locator('.hero-title').count() == 1, 'título do herói')
    check(pg.locator('canvas').count() >= 1, 'canvas 3D no herói')
    check(pg.locator('.mode-card').count() == 8, '8 modos na home')

    print('Biblioteca'); go('#biblioteca')
    check(pg.locator('.ex-card').count() == 39, '39 cards')
    pg.fill('.search input', 'isquio'); time.sleep(0.5)
    n = pg.locator('.ex-card').count(); check(0 < n < 39, f'busca filtra ({n})')
    pg.fill('.search input', ''); pg.click('.group-chips button:has-text("Tríceps")'); time.sleep(0.6)
    check(pg.locator('.ex-card').count() == 4, 'filtro de grupo tríceps = 4')

    print('Exercício'); go('#ex-rosca-scott', 4)
    check(pg.locator('canvas').count() == 1, 'canvas da demonstração')
    pg.click('button[aria-label="Pausar"]'); time.sleep(0.3)
    check(pg.locator('button[aria-label="Reproduzir"]').count() == 1, 'pausa funciona')
    t0 = pg.locator('.tl').get_attribute('aria-valuenow')
    pg.click('button[aria-label="Próxima posição"]'); time.sleep(0.3)
    t1 = pg.locator('.tl').get_attribute('aria-valuenow')
    check(t0 != t1, f'avanço por posição ({t0} → {t1})')
    pg.click('.seg-ctl button:has-text("¼×")'); pg.click('.seg-ctl button:has-text("Frente")'); pg.click('.toggle:has-text("Trajetória")'); pg.click('.toggle:has-text("Braço de momento")')
    time.sleep(0.5)
    check(pg.locator('.toggle.on').count() >= 3, 'toggles ativos')
    for tab in ['Músculos', 'Biomecânica', 'Erros', 'Dicas e variações', 'Segurança', 'Ciência']:
        pg.click(f'role=tab[name="{tab}"]'); time.sleep(0.4)
    check(pg.locator('.refs li').count() >= 2, 'referências listadas')
    pg.click('role=tab[name="Biomecânica"]'); time.sleep(0.5)
    check(pg.locator('.cchart').count() >= 1, 'gráficos de ciclo')
    pg.click('role=tab[name="Erros"]'); time.sleep(0.3)
    go('#ex-supino-reto', 4); pg.click('role=tab[name="Erros"]'); time.sleep(0.3)
    pg.click('.callout .btn-row .btn >> nth=0'); time.sleep(1)
    check(pg.locator('.fault-banner').count() == 1, 'erro em 3D exibido')
    pg.click('.toggle:has-text("Execução correta")'); time.sleep(0.5)
    pg.keyboard.press('Space'); pg.keyboard.press('ArrowRight'); pg.keyboard.press('2')

    print('Atlas'); go('#atlas-latissimo', 4)
    check('latíssimo' in pg.inner_text('.atlas-name').lower(), 'atlas abre músculo pela rota')
    pg.click('.atlas-item:has-text("Glúteo máximo")'); time.sleep(1)
    check('glúteo' in pg.inner_text('.atlas-name').lower(), 'troca de músculo')

    print('Lições'); go('#conceitos')
    check(pg.locator('.lesson-card').count() == 8, '8 lições')
    for l in ['planos', 'torque', 'curvas', 'comprimento', 'amplitude', 'variaveis', 'estabilidade', 'seguranca']:
        go('#conceito-' + l, 3)
        # responde a verificação com as alternativas corretas por tentativa
        items = pg.locator('.qc-item')
        for i in range(items.count()):
            opts = items.nth(i).locator('.qc-opt')
            for k in range(opts.count()):
                opts.nth(k).click(); time.sleep(0.15)
                if items.nth(i).locator('.qc-fb.ok').count():
                    break
        check(pg.locator('.qc-done').count() == 1, f'lição {l} concluída')
    go('#conceito-torque', 2)
    pg.locator('.slider input').first.fill('30'); time.sleep(0.3)
    check('16.0 cm' in (pg.text_content('.tl-svg') or ''), 'simulador de torque responde (30° → 16 cm)')

    print('Quiz'); go('#quiz')
    pg.click('.level-card >> nth=0'); time.sleep(0.5)
    for i in range(8):
        pg.click('.q-opt >> nth=0'); time.sleep(0.2)
        pg.click('.q-actions .btn'); time.sleep(0.3)
    check(pg.locator('.result-card').count() == 1, 'rodada do quiz termina')

    print('Identifique o erro'); go('#erro', 4)
    for i in range(6):
        pg.click('.fault-side .q-opt >> nth=0'); time.sleep(0.5)
        if i == 0:
            g = pg.locator('.toggle:has-text("Comparar com a correta")')
            if g.count(): g.click(); time.sleep(0.4)
        pg.click('.fault-side .q-explain .btn'); time.sleep(1.2)
    check(pg.locator('.result-card').count() == 1, 'rodada de erros termina')

    print('Monte a execução'); go('#montar')
    while pg.locator('.build-card').count():
        pg.click('.build-card >> nth=0'); time.sleep(0.1)
    pg.click('button:has-text("Verificar")'); time.sleep(1)
    check(pg.locator('.build-score').count() == 1, 'montagem verificada')
    check(pg.locator('.build-review canvas').count() == 1, 'demonstração após montar')

    print('Desafio'); go('#desafio', 3)
    for i in range(6):
        pg.click('.challenge .q-opt >> nth=0'); time.sleep(0.3)
        pg.click('.challenge .q-explain .btn'); time.sleep(0.8)
    check(pg.locator('.result-card').count() == 1, 'rodada de desafios termina')

    print('Academia'); go('#academia', 6)
    check(pg.locator('.gym-pin').count() == 13, '13 estações')
    pg.click('.gym-list button >> nth=0'); time.sleep(2)
    check(pg.locator('.gym-ex li').count() == 6, 'estação de supino com 6 exercícios')
    pg.click('.gym-ex-main >> nth=3'); time.sleep(1)
    check(pg.locator('.gym-ex li.on').count() == 1, 'troca de exercício na estação')
    pg.click('button[aria-label="Próxima estação"]'); time.sleep(1.5)
    pg.click('button:has-text("Visão geral")'); time.sleep(1)

    print('Jogar / Perfil'); go('#jogar'); check(pg.locator('.hub-card').count() == 4, 'hub com 4 modos')
    go('#perfil')
    xp = pg.inner_text('.ph-body')
    check('XP' in xp, 'perfil mostra XP')
    ach = pg.locator('.ach.got').count(); check(ach >= 2, f'conquistas desbloqueadas ({ach})')
    stored = pg.evaluate("localStorage.getItem('gym-academy:v1')")
    check(stored is not None and json.loads(stored)['xp'] > 0, 'progresso salvo no localStorage')
    pg.reload(); time.sleep(2)
    check(pg.locator('.ach.got').count() == ach, 'progresso persiste após recarregar')

    print('Rota desconhecida'); go('#nao-existe'); check(pg.locator('.hero-title').count() == 1, 'cai no início')
    go('#ex-nao-existe'); check('não encontrado' in pg.inner_text('main').lower(), 'exercício inexistente tratado')

    real = [e for e in errors if 'GPU stall' not in e and 'favicon' not in e]
    print('\nErros do console:', len(real))
    for e in real[:20]: print('  ', e[:300])
    if real: problems.append(f'{len(real)} erros no console')
    b.close()
print('\nRESULTADO:', 'OK' if not problems else f'{len(problems)} problema(s)')
for x in problems: print(' -', x)
