"""Prueba de humo: pipenv run python tests/smoke.py [pantallas|partida]"""
import functools
import http.server
import pathlib
import sys
import threading

from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
CAPTURAS = RAIZ / 'tests' / 'capturas'
PREFIJO = '/girlfriend_gift'  # imita la ruta de GitHub Pages


class Manejador(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        if not path.startswith(PREFIJO + '/'):
            return str(RAIZ / 'no-existe')
        return super().translate_path(path[len(PREFIJO):])

    def log_message(self, *args):
        pass


def abrir(navegador, url, ancho, alto, movil, depurar=False):
    ctx = navegador.new_context(viewport={'width': ancho, 'height': alto}, has_touch=movil, is_mobile=movil)
    pagina = ctx.new_page()
    errores = []
    pagina.on('console', lambda m: m.type in ('error', 'warning') and 'GL Driver' not in m.text and errores.append(m.text))
    pagina.on('pageerror', lambda e: errores.append(str(e)))
    pagina.on('requestfailed', lambda r: errores.append(r.url))
    pagina.on('response', lambda r: r.status >= 400 and errores.append(f'{r.status} {r.url}'))
    if depurar:
        def activar(ruta):
            cuerpo = ruta.fetch().text().replace('DEBUG = false', 'DEBUG = true')
            ruta.fulfill(body=cuerpo, content_type='text/javascript')
        pagina.route('**/js/config.js', activar)
    pagina.goto(url)
    pagina.wait_for_selector('canvas')
    pagina.wait_for_timeout(800)
    return ctx, pagina, errores


def escena(pagina, clave):
    pagina.wait_for_function(f"window.__juego.scene.isActive('{clave}')", timeout=5000)


def tocar(pagina, x, y):
    """Clic en coordenadas lógicas del juego (360×640)."""
    c = pagina.locator('canvas').bounding_box()
    pagina.mouse.click(c['x'] + x * c['width'] / 360, c['y'] + y * c['height'] / 640)


JUEGO = "window.__juego.scene.getScene('Game')"


def pantallas(navegador, url):
    for ancho, alto, movil in [(360, 640, True), (390, 844, True), (768, 1024, True), (1920, 1080, False)]:
        ctx, p, errores = abrir(navegador, url, ancho, alto, movil)
        p.screenshot(path=CAPTURAS / f'menu-{ancho}x{alto}.png')
        sobra = p.evaluate('() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]')
        assert sobra == [0, 0], f'barras de desplazamiento en {ancho}x{alto}: {sobra}'
        c = p.locator('canvas').bounding_box()
        assert c['width'] <= ancho + 1 and c['height'] <= alto + 1, c
        assert not errores, errores
        if ancho == 360:
            peso = p.evaluate("() => performance.getEntries().reduce((t, e) => t + (e.transferSize || 0), 0)")
            print(f'primera carga: {peso / 1024:.0f} KB')
            assert peso <= 2 * 1024 * 1024
        ctx.close()


def partida(navegador, url):
    ctx, p, errores = abrir(navegador, url, 390, 844, True, depurar=True)
    escena(p, 'Menu')
    tocar(p, 180, 340)
    escena(p, 'HowTo')  # primera vez
    p.screenshot(path=CAPTURAS / 'como-jugar.png')
    tocar(p, 180, 560)
    escena(p, 'Game')

    assert p.evaluate("window.__juego.registry.get('formulas').length") >= 10

    # Teclado y toque mueven al personaje.
    x0 = p.evaluate(f'{JUEGO}.player.x')
    p.keyboard.down('ArrowLeft'); p.wait_for_timeout(200); p.keyboard.up('ArrowLeft')
    x1 = p.evaluate(f'{JUEGO}.player.x')
    p.keyboard.down('d'); p.wait_for_timeout(200); p.keyboard.up('d')
    x2 = p.evaluate(f'{JUEGO}.player.x')
    assert x1 < x0 and x2 > x1, (x0, x1, x2)
    c = p.locator('canvas').bounding_box()
    p.touchscreen.tap(c['x'] + 50 * c['width'] / 360, c['y'] + c['height'] * 0.9)
    p.wait_for_timeout(500)
    assert abs(p.evaluate(f'{JUEGO}.player.x') - 50) < 6
    p.wait_for_timeout(1500)
    p.screenshot(path=CAPTURAS / 'partida.png')

    # Se detiene la caída para probar las reglas de forma determinista.
    p.evaluate(f'() => {{ const g = {JUEGO}; g.reloj.paused = true; g.atomos.clear(true, true); g.vidas = 3; g.refrescar(); }}')
    estado = f'(() => {{ const g = {JUEGO}; return [g.ronda, g.vidas, g.puntaje]; }})()'
    ronda, _, puntos = p.evaluate(estado)
    p.evaluate(f'() => {{ const g = {JUEGO}; g.gestor.atrapar(g.gestor.faltantes()[0]); }}')
    assert p.evaluate(f'Object.values({JUEGO}.gestor.progreso).reduce((a, b) => a + b)') == 1
    p.evaluate(f'() => {{ const g = {JUEGO}; while (g.ronda === {ronda}) g.gestor.atrapar(g.gestor.faltantes()[0]); }}')
    r2, vidas, p2 = p.evaluate(estado)
    assert r2 == ronda + 1 and vidas == 3 and p2 > puntos

    v = p.evaluate(f'[1, 2, 50].map((r) => {JUEGO}.spawner.velocidad(r))')
    assert v[0] < v[1] < v[2] == 360, v

    # Ronda 50 sigue siendo jugable.
    assert p.evaluate(f'() => {{ const g = {JUEGO}; g.ronda = 50; g.gestor.nuevaRonda(50); g.soltar(); g.refrescar(); return g.atomos.getLength(); }}') == 1

    # Ocultar la pestaña pausa sin quitar vidas.
    p.evaluate("window.__juego.events.emit('hidden')")
    y = p.evaluate(f'{JUEGO}.atomos.getChildren()[0].y')
    p.wait_for_timeout(500)
    assert p.evaluate(f'{JUEGO}.atomos.getChildren()[0].y') == y
    assert p.evaluate(estado)[1] == 3
    p.screenshot(path=CAPTURAS / 'pausa.png')
    tocar(p, 180, 320)
    p.wait_for_timeout(200)
    assert p.evaluate(f'{JUEGO}.atomos.getChildren()[0].y') > y

    # Un átomo que no sirve quita una vida (colisión real); tres terminan la partida.
    p.evaluate(f'() => {{ const g = {JUEGO}; g.atomos.clear(true, true); }}')
    p.evaluate(f'''() => {{
        const g = {JUEGO};
        const malo = ['H','O','C','N','Na','Cl','Ca'].find((s) => !g.gestor.faltantes().includes(s));
        g.spawner.siguiente = () => malo;
        g.soltar();
        const a = g.atomos.getChildren()[0];
        a.body.reset(g.player.x, g.player.y);
    }}''')
    p.wait_for_function(f'{JUEGO}.vidas === 2')
    # Un átomo que pasa al lado, sin tocar el dibujo, no cuenta.
    p.evaluate(f"() => {{ const g = {JUEGO}; g.atomos.clear(true, true); g.soltar(); g.atomos.getChildren()[0].body.reset(g.player.x + 45, g.player.y); }}")
    p.wait_for_timeout(100)
    assert p.evaluate(estado)[1] == 2
    final = p.evaluate(estado)[2]
    p.evaluate(f"() => {{ const g = {JUEGO}; g.events.emit('vidaPerdida'); g.events.emit('vidaPerdida'); }}")
    escena(p, 'GameOver')
    p.screenshot(path=CAPTURAS / 'fin.png')

    # El récord sobrevive a recargar.
    p.reload(); p.wait_for_selector('canvas'); escena(p, 'Menu')
    assert p.evaluate("JSON.parse(localStorage.getItem('regaloMariana.v1')).record") == final > 0
    p.screenshot(path=CAPTURAS / 'menu-con-record.png')

    # Diez partidas seguidas sin errores ni oyentes acumulados.
    tocar(p, 180, 340)
    cuentas = []
    for _ in range(10):
        escena(p, 'Game')
        cuentas.append(p.evaluate(f"['hidden', 'blur'].map((e) => window.__juego.events.listenerCount(e)).concat({JUEGO}.events.listenerCount('vidaPerdida'))"))
        p.evaluate(f"() => {{ const g = {JUEGO}; for (let i = 0; i < 3; i++) g.events.emit('vidaPerdida'); }}")
        escena(p, 'GameOver')
        p.wait_for_timeout(100)
        tocar(p, 180, 430)
    assert cuentas[0] == cuentas[-1], cuentas
    assert not errores, errores
    ctx.close()


def main():
    CAPTURAS.mkdir(exist_ok=True)
    servidor = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Manejador, directory=str(RAIZ)))
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{servidor.server_port}{PREFIJO}/'
    with sync_playwright() as pw:
        navegador = pw.chromium.launch()
        for parte in (sys.argv[1:] or ['pantallas', 'partida']):
            {'pantallas': pantallas, 'partida': partida}[parte](navegador, url)
        navegador.close()
    servidor.shutdown()
    print('OK')


if __name__ == '__main__':
    main()
