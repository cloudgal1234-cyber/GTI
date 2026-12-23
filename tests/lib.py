from playwright.sync_api import sync_playwright
import contextlib, pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
seen=set()
@contextlib.contextmanager
def page(w=1280,h=720,url=(ROOT/'index.html').as_uri()):
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        g=b.new_page(viewport={'width':w,'height':h})
        g.on('console',lambda m:None if 'ReadPixels' in m.text else (seen.add(m.text) or print('C',m.type,m.text[:900])) if m.text not in seen else None); g.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:500]))
        g.goto(url); g.wait_for_function('window.TALORA',timeout=90000); g.evaluate('TALORA.stop()'); g.evaluate('TALORA.ui.selfUnlock=true'); g.wait_for_timeout(300)
        yield g; b.close()
