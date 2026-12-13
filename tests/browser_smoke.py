"""Check a real subpath in Chromium, including a wide and narrow screen."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
import tempfile
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def check(browser, base, out, live=False):
    errors = []
    requests = []
    page = browser.new_page(viewport={"width": 1270, "height": 978}, ignore_https_errors=True)
    page.add_init_script("Object.defineProperty(navigator,'globalPrivacyControl',{get:()=>true})")
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda request: requests.append(request.url))
    page.set_default_timeout(45000)
    page.goto(base, wait_until='domcontentloaded')
    page.wait_for_selector('#cards article')
    assert len(page.locator('#chart button').all()) >= 8
    assert page.locator('#cards article a').first.get_attribute('href').startswith('https://')
    page.screenshot(path=str(out/'desktop.png'))
    page.select_option('#location','ca')
    page.select_option('#maker','Bally')
    page.fill('#search','eight ball')
    assert '2 listings · 1 model' in page.inner_text('#total')
    page.locator('#chart button').first.focus()
    page.keyboard.press('Enter')
    assert 'era=1980' in page.url
    page.reload(wait_until='domcontentloaded')
    page.wait_for_selector('#cards article')
    assert page.input_value('#era') == '1980'
    assert 'Alfred' in page.inner_text('#cards')
    page.click('#play')
    assert 'two model years' in page.inner_text('#answer')
    page.click('#clear')
    page.locator('#choices button').first.click()
    assert '/ 1 correct' in page.inner_text('#score')
    assert page.locator('#proof a').count() >= 2
    page.click('#next')
    page.click('#explore')
    page.set_viewport_size({"width": 360, "height": 880})
    page.evaluate("window.scrollTo(0,0)")
    page.screenshot(path=str(out/'mobile.png'))
    assert page.locator('#location').bounding_box()['y'] < 880
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.locator('#chart button').first.click()
    assert page.input_value('#era')
    page.click('#upload')
    def upload(content):
        page.set_input_files('#file',{'name':'machines.csv','mimeType':'text/csv','buffer':content.encode()})
    upload('title,manufacturer,year,location\nFirst <img src=x>,My maker,1997,Langley\nSecond,Your maker,2026,Oakville')
    page.wait_for_selector('#restore')
    assert 'First <img' in page.inner_text('#cards')
    assert page.locator('#cards img').count() == 0
    page.fill('#search','Langley')
    assert '#' not in page.url and page.locator('#share').is_hidden()
    assert page.locator('#cards article').count()==1
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.click('#upload')
    upload('x,y,z')
    page.wait_for_selector('#problem:not(:empty)')
    assert 'First <img' in page.inner_text('#cards')
    page.click('#restore')
    assert 'First <img' not in page.inner_text('#cards')
    assert not any('pinballmap.com' in url or 'Langley' in url for url in requests)
    assert not errors, errors
    page.close()

def main():
    screenshots=ROOT/'browser-checks'
    screenshots.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        shutil.copytree(ROOT/'dist', Path(tmp)/'pinballyears')
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=tmp))
        threading.Thread(target=server.serve_forever,daemon=True).start()
        try:
            with sync_playwright() as p:
                browser=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN'))
                check(browser,f'http://127.0.0.1:{server.server_port}/pinballyears/', screenshots)
                browser.close()
        finally:
            server.shutdown()
    print('Explorer, drilldown, keyboard, quiz, CSV privacy and responsive layout passed')

if __name__ == '__main__':
    main()
