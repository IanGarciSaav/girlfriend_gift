"""Smoke test: pipenv run python tests/smoke.py [screens|gameplay|updates]"""
import functools
import http.server
import pathlib
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
SCREENSHOTS = ROOT / 'tests' / 'screenshots'
PREFIX = '/girlfriend_gift'  # mimics the GitHub Pages path


class Handler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        if not path.startswith(PREFIX + '/'):
            return str(ROOT / 'missing-file')
        return super().translate_path(path[len(PREFIX):])

    def log_message(self, *args):
        pass


def open_page(browser, url, width, height, mobile, debug=False, sw=False):
    # Service workers stay off so page routes (the DEBUG rewrite) reach every request.
    ctx = browser.new_context(viewport={'width': width, 'height': height}, has_touch=mobile, is_mobile=mobile,
                              service_workers='allow' if sw else 'block')
    page = ctx.new_page()
    errors = []
    page.on('console', lambda m: m.type in ('error', 'warning') and 'GL Driver' not in m.text
                and 'Service Worker registration blocked by Playwright' not in m.text and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda r: errors.append(r.url))
    page.on('response', lambda r: r.status >= 400 and errors.append(f'{r.status} {r.url}'))
    if debug:
        def enable_debug(route):
            body = route.fetch().text().replace('DEBUG = false', 'DEBUG = true')
            route.fulfill(body=body, content_type='text/javascript')
        page.route('**/js/config.js', enable_debug)
    page.goto(url)
    page.wait_for_selector('canvas')
    page.wait_for_timeout(800)
    return ctx, page, errors


def wait_scene(page, key, timeout=5000):
    page.wait_for_function(f"window.__game.scene.isActive('{key}')", timeout=timeout)


def tap(page, x, y):
    """Click at game coordinates: 360 wide, height from 640 (short screens) to 840 (tall phones)."""
    c = page.locator('canvas').bounding_box()
    lh = 360 * c['height'] / c['width']
    page.mouse.click(c['x'] + x * c['width'] / 360, c['y'] + y * c['height'] / lh)


GAME = "window.__game.scene.getScene('Game')"


def screens(browser, url):
    for width, height, mobile in [(360, 640, True), (390, 844, True), (768, 1024, True), (1920, 1080, False)]:
        ctx, p, errors = open_page(browser, url, width, height, mobile, debug=True)
        if width == 360:
            # Opening scenes: wait for a full sentence, then for the flowers in bloom.
            p.wait_for_function("() => { const s = window.__game.scene.getScene('Intro');"
                                " return !!(s.full && s.text && s.text.text === s.full); }", timeout=20000)
            p.screenshot(path=SCREENSHOTS / 'intro.png')
            p.wait_for_function("() => !!window.__game.scene.getScene('Intro').flowers", timeout=20000)
            p.wait_for_timeout(1900)
            p.screenshot(path=SCREENSHOTS / 'intro-flowers.png')
        wait_scene(p, 'Menu', 20000)  # the opening plays first
        p.screenshot(path=SCREENSHOTS / f'menu-{width}x{height}.png')
        overflow = p.evaluate('() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]')
        assert overflow == [0, 0], f'scrollbars at {width}x{height}: {overflow}'
        c = p.locator('canvas').bounding_box()
        assert c['width'] <= width + 1 and c['height'] <= height + 1, c
        lh = min(840, max(640, int(360 * height / width + 0.5)))
        assert p.evaluate("() => { const c = document.querySelector('canvas'); return [c.width, c.height]; }") == [1080, lh * 3]
        if 640 <= 360 * height / width <= 840:  # tall phone: the game fills the whole screen
            assert abs(c['width'] - width) <= 1 and abs(c['height'] - height) <= 1, c
        assert not errors, errors
        if width == 360:
            weight = p.evaluate("() => performance.getEntries().reduce((t, e) => t + (e.transferSize || 0), 0)")
            print(f'first load: {weight / 1024:.0f} KB')
            assert weight <= 2 * 1024 * 1024
        ctx.close()


def updates(browser, url):
    """The service worker takes control, so every load revalidates files with the server."""
    ctx, p, errors = open_page(browser, url, 360, 640, True, sw=True)
    p.wait_for_function("() => navigator.serviceWorker.ready.then((r) => !!r.active)", timeout=15000)
    p.reload()
    p.wait_for_selector('canvas')
    p.wait_for_function('() => !!navigator.serviceWorker.controller', timeout=15000)
    assert not errors, errors
    ctx.close()


def gameplay(browser, url):
    ctx, p, errors = open_page(browser, url, 390, 844, True, debug=True)
    wait_scene(p, 'Menu', 20000)  # the opening plays first
    lh = p.evaluate("() => document.querySelector('canvas').height / 3")
    assert lh == 779, lh  # 390x844: the game height follows the tall screen
    # The menu arrows change and save the movement sensitivity.
    tap(p, 306, lh - 148)
    assert p.evaluate("window.__game.registry.get('sensitivity')") == 1.25
    assert p.evaluate("JSON.parse(localStorage.getItem('regaloMariana.v1')).sensitivity") == 1.25
    tap(p, 54, lh - 148)
    assert p.evaluate("window.__game.registry.get('sensitivity')") == 1
    tap(p, 180, lh - 300)
    wait_scene(p, 'HowTo')  # first time
    p.screenshot(path=SCREENSHOTS / 'how-to.png')
    tap(p, 180, lh - 80)
    wait_scene(p, 'Game')

    assert p.evaluate("window.__game.registry.get('formulas').length") >= 10

    # Keyboard and touch move the player.
    x0 = p.evaluate(f'{GAME}.player.x')
    p.keyboard.down('ArrowLeft'); p.wait_for_timeout(200); p.keyboard.up('ArrowLeft')
    x1 = p.evaluate(f'{GAME}.player.x')
    p.keyboard.down('d'); p.wait_for_timeout(200); p.keyboard.up('d')
    x2 = p.evaluate(f'{GAME}.player.x')
    assert x1 < x0 and x2 > x1, (x0, x1, x2)
    # Finger: follow the touch only while it is held, stop when released.
    c = p.locator('canvas').bounding_box()
    game_y = c['y'] + c['height'] * 0.9
    p.mouse.move(c['x'] + 180 * c['width'] / 360, game_y)
    p.mouse.down()
    p.mouse.move(c['x'] + 60 * c['width'] / 360, game_y)
    p.wait_for_timeout(900)
    held = p.evaluate(f'{GAME}.player.x')
    assert abs(held - 60) < 8, held
    p.mouse.up()
    p.wait_for_timeout(500)
    assert p.evaluate(f'{GAME}.player.x') == held, 'player keeps moving after release'
    p.wait_for_timeout(1000)
    p.screenshot(path=SCREENSHOTS / 'gameplay.png')

    # Stop the spawning to test the rules deterministically.
    p.evaluate(f'() => {{ const g = {GAME}; g.spawnTimer.paused = true; g.atoms.clear(true, true); g.lives = 3; g.manager.newRound(g.round); g.refresh(); }}')
    state = f'(() => {{ const g = {GAME}; return [g.round, g.lives, g.score]; }})()'
    round_no, _, points = p.evaluate(state)
    p.evaluate(f'() => {{ const g = {GAME}; g.manager.catchAtom(g.manager.missing()[0]); }}')
    assert p.evaluate(f'Object.values({GAME}.manager.progress).reduce((a, b) => a + b)') == 1
    p.evaluate(f'() => {{ const g = {GAME}; while (g.round === {round_no}) g.manager.catchAtom(g.manager.missing()[0]); }}')
    r2, lives, p2 = p.evaluate(state)
    assert r2 == round_no + 1 and lives == 3 and p2 > points

    v = p.evaluate(f'[1, 2, 50].map((r) => {GAME}.spawner.speed(r))')
    assert v[0] < v[1] < v[2] == 360, v

    # Round 50 is still playable.
    assert p.evaluate(f'() => {{ const g = {GAME}; g.round = 50; g.manager.newRound(50); g.dropAtom(); g.refresh(); return g.atoms.getLength(); }}') == 1

    # Hiding the tab pauses without taking lives.
    p.evaluate("window.__game.events.emit('hidden')")
    y = p.evaluate(f'{GAME}.atoms.getChildren()[0].y')
    p.wait_for_timeout(500)
    assert p.evaluate(f'{GAME}.atoms.getChildren()[0].y') == y
    assert p.evaluate(state)[1] == 3
    p.screenshot(path=SCREENSHOTS / 'pause.png')
    tap(p, 180, lh - 320)
    p.wait_for_timeout(200)
    assert p.evaluate(f'{GAME}.atoms.getChildren()[0].y') > y

    # A useless atom takes a life (real collision); three end the game.
    p.evaluate(f'() => {{ const g = {GAME}; g.atoms.clear(true, true); }}')
    p.evaluate(f'''() => {{
        const g = {GAME};
        const bad = ['H','O','C','N','Na','Cl','Ca'].find((s) => !g.manager.missing().includes(s));
        g.spawner.next = () => bad;
        g.dropAtom();
        const a = g.atoms.getChildren()[0];
        a.body.reset(g.player.x, g.player.y);
    }}''')
    p.wait_for_function(f'{GAME}.lives === 2')
    # An atom passing by without touching the drawing does not count.
    p.evaluate(f"() => {{ const g = {GAME}; g.atoms.clear(true, true); g.dropAtom(); g.atoms.getChildren()[0].body.reset(g.player.x + 45, g.player.y); }}")
    p.wait_for_timeout(100)
    assert p.evaluate(state)[1] == 2
    final_score = p.evaluate(state)[2]
    p.evaluate(f"() => {{ const g = {GAME}; g.events.emit('lifeLost'); g.events.emit('lifeLost'); }}")
    wait_scene(p, 'GameOver')
    p.screenshot(path=SCREENSHOTS / 'game-over.png')

    # The record survives a reload.
    p.reload(); p.wait_for_selector('canvas'); wait_scene(p, 'Menu', 20000)
    assert p.evaluate("JSON.parse(localStorage.getItem('regaloMariana.v1')).record") == final_score > 0
    p.screenshot(path=SCREENSHOTS / 'menu-with-record.png')

    # Ten games in a row with no errors and no piled-up listeners.
    tap(p, 180, lh - 300)
    counts, cities = [], []
    for _ in range(10):
        wait_scene(p, 'Game')
        cities.append(p.evaluate("window.__game.registry.get('background').key"))
        counts.append(p.evaluate(f"['hidden', 'blur'].map((e) => window.__game.events.listenerCount(e)).concat({GAME}.events.listenerCount('lifeLost'))"))
        p.evaluate(f"() => {{ const g = {GAME}; for (let i = 0; i < 3; i++) g.events.emit('lifeLost'); }}")
        wait_scene(p, 'GameOver')
        p.wait_for_timeout(100)
        tap(p, 180, lh - 210)
    assert counts[0] == counts[-1], counts
    assert all(a != b for a, b in zip(cities, cities[1:])), cities
    assert not errors, errors
    ctx.close()


def main():
    SCREENSHOTS.mkdir(exist_ok=True)
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}{PREFIX}/'
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for part in (sys.argv[1:] or ['screens', 'gameplay', 'updates']):
            {'screens': screens, 'gameplay': gameplay, 'updates': updates}[part](browser, url)
        browser.close()
    server.shutdown()
    print('OK')


if __name__ == '__main__':
    main()
