"""in_browser.py URL PICTURE "exact text that must be read" [admin:password at LOGIN_URL]
Presses the button on a real page in a real browser, and checks each word the voice is given and the sound it gives back."""
import pathlib
import re
import sys

from playwright.sync_api import sync_playwright

url, picture, want = sys.argv[1:4]
here = pathlib.Path(__file__).parent
with sync_playwright() as p:
    for kind in ("chromium", "firefox"):
        browser = getattr(p, kind).launch()
        page = browser.new_page(viewport={"width": 1280, "height": 760})
        page.add_init_script("""window.asked = []; window.heard = 0
          const post = Worker.prototype.postMessage; Worker.prototype.postMessage = function (m, ...a) { if (m && m.text) asked.push(m.text); return post.call(this, m, ...a) }
          const start = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { heard += this.buffer.duration; return start.apply(this, a) }""")
        wrong = []
        page.on("pageerror", lambda e: wrong.append(str(e)))
        page.on("console", lambda m: wrong.append(m.text) if m.type == "error" and "anti" in m.text else None)
        if len(sys.argv) > 4:
            who, where = sys.argv[4].split("@", 1)
            page.goto(where)
            name, word = who.split(":")
            page.fill("#username", name); page.fill("#password", word); page.press("#password", "Enter"); page.wait_for_load_state()
        page.goto(url)
        shut = page.locator(".drawer-right-toggle button")  # Moodle keeps its blocks in a drawer.
        if shut.count() and page.locator(".kanti-listen-player").count() and not page.locator(".kanti-listen-player").first.is_visible():
            shut.first.click()
        try:
            page.wait_for_selector("[data-kanti-bound]", timeout=20000)
        except Exception:
            page.screenshot(path=picture)
            print(page.title(), "|", page.inner_text("body")[:600])
            raise
        sentences = (here / "sentences.txt").read_text().splitlines()
        # Once with the file this browser picks, once with the plain one for browsers without vector instructions.
        for plain in (False, True):
            got = page.evaluate("""([lines, plain]) => new Promise((done, no) => { const d = document.querySelector('.kanti-listen-player').dataset, out = [], full = f => new URL(f, location).href
          const w = new Worker(plain ? URL.createObjectURL(new Blob([`WebAssembly.validate = () => false; importScripts(${JSON.stringify(full(d.kantiWorker))})`])) : d.kantiWorker)
          w.onerror = e => no(e.message); w.onmessage = ({ data }) => { if (!data.ok) return no(data.error); const b = new Uint8Array(data.pcm); let h = 0x811c9dc5
            for (const x of b) h = Math.imul(h ^ x, 0x01000193) >>> 0; out.push(`${data.id + 1} ${b.length / 2} ${h}`); if (out.length === lines.length) done(out) }
          lines.forEach((text, id) => w.postMessage({ id, wasmUrl: full(d.kantiWasm), text, seed: 0x5eed1234 })) })""", [sentences, plain])
            assert got == (here / "expected.txt").read_text().split("\n")[:50]
        page.evaluate("asked.length = 0")
        page.click("[data-kanti-play]")
        page.wait_for_function("heard > 2", timeout=20000)
        page.wait_for_timeout(700)
        page.locator("[data-kanti-play]").scroll_into_view_if_needed()
        page.screenshot(path=picture)
        said = page.evaluate("asked.join(' ')")
        # Some themes put the title outside the article.
        assert re.sub(r"\s+", " ", said) in (want, want.split(". ", 1)[1]), said
        page.click("[data-kanti-play]"); assert page.inner_text("[data-kanti-play]") == "Continue"
        page.click("[data-kanti-play]"); page.click("[data-kanti-stop]")
        assert page.is_hidden("[data-kanti-stop]") and not wrong, wrong
        print(kind, "50 of 50 sentences match; read:", said, "| %.1f s of sound" % page.evaluate("heard"))
        browser.close()
print("Listen button: PASS")
