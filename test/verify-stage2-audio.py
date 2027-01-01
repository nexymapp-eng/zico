#!/usr/bin/env python3
"""Headless Chromium verification for Stage 2: null audio keys fall back to speak() cleanly.
Run with: python3 test/verify-stage2-audio.py [--check-a2u5l3]
"""
import functools
import http.server
import os
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

DOCS_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "docs"))


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=DOCS_DIR)
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def main():
    check_real_a2u5l3 = "--check-a2u5l3" in sys.argv
    httpd, port = start_server()
    errors = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page()
            page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
            page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)

            page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="domcontentloaded")
            page.wait_for_function("() => typeof zPlayFor === 'function' && typeof zPlayXText === 'function' && window.SENT_UNITS && window.SENT_UNITS.length > 0")

            res = page.evaluate("""async () => {
              const calls = [];
              const origSpeak = window.speak;
              const origStAccent = ST.settings.accent;
              ST.settings.accent = 'AU';
              window.speak = function(text, rate, cb, lang) {
                calls.push({ text, rate, lang, stAccent: ST.settings.accent, zacc: zAcc() });
                if (typeof cb === 'function') setTimeout(cb, 0);
              };

              const l = zById('a1u1l1');
              zsOpen(l.id, 'lesson');
              await zLoadAudio(l.id);

              // Null audio slots in memory only (disk untouched)
              window.SND.us[l.id].s = null;
              window.SND.us[l.id].c[0] = null;
              window.SND.us[l.id].x[0] = null;
              window.SND.uk[l.id].s = null;

              zSetAcc('us');
              const r1 = await zPlayFor(l, -1, 1);
              const r2 = await zPlayFor(l, 0, 1);
              const r3 = await zPlayXText(l, l.layers.l2[0].t);

              zSetAcc('uk');
              const r4 = await zPlayFor(l, -1, 1);
              const stAfterAU = ST.settings.accent;

              // Also verify IN is preserved
              ST.settings.accent = 'IN';
              zSetAcc('us');
              const r5in = await zPlayFor(l, -1, 1);
              const stAfterIN = ST.settings.accent;

              // Test reading lesson null audio
              const rd = zById('b1u1l6');
              await zLoadAudio(rd.id);
              zSetAcc('us');
              window.SND.us[rd.id].s = null;
              const r5 = await zPlayFor(rd, -1, 1);

              const skipWant = !!(ZS && ZS.skipWant);
              const skipBtn = document.getElementById('zskip');
              const skipHidden = !skipBtn || skipBtn.hidden;
              zsClose();
              window.speak = origSpeak;
              ST.settings.accent = origStAccent;
              return {
                results: [r1, r2, r3, r4, r5in, r5],
                calls,
                expectedTexts: [l.s, l.ch[0][0], l.layers.l2[0].t, l.s, l.s, rd.passage],
                stAfterAU,
                stAfterIN,
                skipWant,
                skipHidden
              };
            }""")
            assert res["results"] == ["ok", "ok", "ok", "ok", "ok", "ok"], f"Unexpected results: {res['results']}"
            assert len(res["calls"]) == 6, f"Expected 6 speak calls, got {res['calls']}"
            for i, (call, exp) in enumerate(zip(res["calls"], res["expectedTexts"])):
                assert call["text"] == exp, f"Call {i} text mismatch: {call['text']!r} != {exp!r}"
            assert res["calls"][0]["lang"] == "en-US", f"Expected en-US lang: {res['calls'][0]}"
            assert res["calls"][3]["lang"] == "en-GB", f"Expected en-GB lang: {res['calls'][3]}"
            assert res["calls"][4]["lang"] == "en-US", f"Expected en-US lang for IN test: {res['calls'][4]}"
            assert res["stAfterAU"] == "AU" and res["stAfterIN"] == "IN", f"ST.settings.accent was mutated: AU->{res['stAfterAU']}, IN->{res['stAfterIN']}"
            assert not res["skipWant"] and res["skipHidden"], f"Skip button triggered unexpectedly: {res}"
            print("  a1u1l1 (us s/c[0]/x[0], uk s) & b1u1l6 (us s) null fallback + AU/IN accent preservation: OK")

            if check_real_a2u5l3:
                res2 = page.evaluate("""async () => {
                  const calls = [];
                  const origSpeak = window.speak;
                  window.speak = function(text, rate, cb) {
                    calls.push({ text, rate, zacc: zAcc() });
                    if (typeof cb === 'function') setTimeout(cb, 0);
                  };
                  const l = zById('a2u5l3');
                  zsOpen(l.id, 'lesson');
                  await zLoadAudio(l.id);
                  zSetAcc('us');
                  const wasNull = window.SND.us[l.id].s === null && window.SND.uk[l.id].s === null;
                  const r1 = await zPlayFor(l, -1, 1);
                  const r2 = await zPlayFor(l, 0, 1);
                  const r3 = await zPlayXText(l, l.layers.l2[0].t);
                  const skipWant = !!(ZS && ZS.skipWant);
                  zsClose();
                  window.speak = origSpeak;
                  return { wasNull, results: [r1, r2, r3], texts: calls.map(c => c.text), expected: [l.s, l.ch[0][0], l.layers.l2[0].t], skipWant };
                }""")
                assert res2["wasNull"], f"a2u5l3 s key not null on disk: {res2}"
                assert res2["results"] == ["ok", "ok", "ok"], f"a2u5l3 results failed: {res2}"
                assert res2["texts"] == res2["expected"], f"a2u5l3 texts mismatch: {res2}"
                assert not res2["skipWant"], f"a2u5l3 triggered skipWant: {res2}"
                print("  a2u5l3 real disk null keys fallback: OK")

            browser.close()
    finally:
        httpd.shutdown()

    if errors:
        print("ERRORS:", errors)
        sys.exit(1)
    print("PASS verify-stage2-audio.py (0 console/page errors)")


if __name__ == "__main__":
    main()
