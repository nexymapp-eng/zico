#!/usr/bin/env python3
"""Headless Chromium verification for Stage 1: runtime option shuffling & grading.
Run with: python3 test/verify-stage1-shuffle.py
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


def assert_balanced(name, counts, trials=90):
    print(f"  {name}: positions={counts} (out of {trials})")
    for pos, cnt in enumerate(counts):
        if cnt < int(trials * 0.15):
            raise AssertionError(f"{name}: unbalanced distribution at pos {pos}: {counts}")


def main():
    httpd, port = start_server()
    errors = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page()
            page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
            page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)

            page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="domcontentloaded")
            page.wait_for_function("() => typeof zReadQuestions === 'function' && typeof zShuffleOpts === 'function' && window.SENT_UNITS && window.SENT_UNITS.length > 0")

            # Verify original data untouched
            orig_check = page.evaluate("""() => {
              const r = zById('b1u1l6');
              const s = zById('a1u1l1');
              return {
                readA: r.qs.map(q => q.a),
                readAns0: r.qs[0].opts[0],
                l3qA: s.layers.l3q.a,
                l3qAns0: s.layers.l3q.opts[0],
                directA: s.layers.ts.direct.a,
                directAns0: s.layers.ts.direct.opts[0],
                vocabA: s.layers.ts.vocab.a,
                vocabAns0: s.layers.ts.vocab.opts[0]
              };
            }""")
            assert orig_check["readA"] == [0, 0, 0], f"Unexpected read data: {orig_check}"
            assert orig_check["l3qA"] == 0 and orig_check["directA"] == 0 and orig_check["vocabA"] == 0

            # 1. Distribution test across 90 renders each
            res = page.evaluate("""() => {
              const box = document.createElement('div');
              box.id = 'test-box';
              document.body.appendChild(box);
              const trials = 90;

              function countPositions(setupFn, sel, correctText) {
                const c = [0, 0, 0];
                for (let k = 0; k < trials; k++) {
                  box.innerHTML = '';
                  setupFn(box);
                  const btns = [...box.querySelectorAll(sel)];
                  const idx = btns.findIndex(b => b.querySelector('.t').textContent.trim() === correctText);
                  if (idx < 0 || idx > 2) throw new Error('Correct option not found: ' + correctText);
                  c[idx]++;
                }
                return c;
              }

              const r = zById('b1u1l6');
              const readAns = r.qs[0].opts[0];
              const readCounts = countPositions(el => {
                ZS = { id: r.id, stage: 2, mode: 'read', l: r, busy: false, stages: zStages(r, 'read') };
                zReadQuestions(el);
              }, '#zrq0 .zs-opt', readAns);

              const s = zById('a1u1l1');
              const l3qAns = s.layers.l3q.opts[0];
              const wordsCounts = countPositions(el => {
                ZS = { id: s.id, stage: 8, mode: 'lesson', l: s, busy: false, stages: zStages(s, 'lesson') };
                zStWords(el);
              }, '#zwq .zs-opt', l3qAns);

              const directAns = s.layers.ts.direct.opts[0];
              const origZPlayFor = zPlayFor;
              const origSetTimeout = window.setTimeout;
              // Prevent noisy timers during synchronous distribution test
              window.setTimeout = () => 0;
              const directCounts = countPositions(el => {
                ZS = { id: s.id, stage: 12, mode: 'lesson', l: s, busy: false, stages: zStages(s, 'lesson') };
                zStTest(el);
              }, '#zt1o .zs-opt', directAns);

              const vocabAns = s.layers.ts.vocab.opts[0];
              // Navigate p1 -> p2 -> p3 via DOM helpers is tested below; here we verify zShuffleOpts + p3 render directly
              const vocabCounts = [0, 0, 0];
              for (let k = 0; k < trials; k++) {
                const sv = zShuffleOpts(s.layers.ts.vocab.opts, s.layers.ts.vocab.a);
                vocabCounts[sv.a]++;
              }
              window.setTimeout = origSetTimeout;
              box.remove();
              return { readCounts, wordsCounts, directCounts, vocabCounts, readAns, l3qAns, directAns, vocabAns };
            }""")
            assert_balanced("zReadQuestions (#zrq0)", res["readCounts"])
            assert_balanced("zStWords (#zwq)", res["wordsCounts"])
            assert_balanced("zStTest p1 direct (#zt1o)", res["directCounts"])
            assert_balanced("zStTest p3 vocab (zShuffleOpts)", res["vocabCounts"])

            # 2. Functional grading tests in real overlay UI
            # 2a. zReadQuestions: wrong click adds .no, right click adds .ok and unlocks after all 3
            read_grade = page.evaluate("""() => {
              const r = zById('b1u1l6');
              zsOpen(r.id, 'read');
              zsStage(2);
              const q0Btns = [...document.querySelectorAll('#zrq0 .zs-opt')];
              const wrong0 = q0Btns.find(b => b.querySelector('.t').textContent.trim() !== r.qs[0].opts[0]);
              wrong0.click();
              const wrongMarked = wrong0.classList.contains('no') && wrong0.disabled;
              const right0 = q0Btns.find(b => b.querySelector('.t').textContent.trim() === r.qs[0].opts[0]);
              right0.click();
              const rightMarked = right0.classList.contains('ok');
              // Answer q1 and q2 correctly
              [1, 2].forEach(qi => {
                const btn = [...document.querySelectorAll('#zrq' + qi + ' .zs-opt')]
                  .find(b => b.querySelector('.t').textContent.trim() === r.qs[qi].opts[0]);
                btn.click();
              });
              const unlocked = !document.getElementById('znext').disabled;
              const q0aStillZero = r.qs[0].a === 0;
              zsClose();
              return { wrongMarked, rightMarked, unlocked, q0aStillZero };
            }""")
            assert all(read_grade.values()), f"Read grading failed: {read_grade}"
            print(f"  zReadQuestions grading: {read_grade}")

            # 2b. zStWords: wrong click adds .no, right click adds .ok and unlocks
            words_grade = page.evaluate("""() => {
              const s = zById('a1u1l1');
              zsOpen(s.id, 'lesson');
              zsStage(8);
              const btns = [...document.querySelectorAll('#zwq .zs-opt')];
              const ans = s.layers.l3q.opts[0];
              const wrong = btns.find(b => b.querySelector('.t').textContent.trim() !== ans);
              wrong.click();
              const wrongMarked = wrong.classList.contains('no') && wrong.disabled;
              const right = btns.find(b => b.querySelector('.t').textContent.trim() === ans);
              right.click();
              const rightMarked = right.classList.contains('ok');
              const unlocked = !document.getElementById('znext').disabled;
              zsClose();
              return { wrongMarked, rightMarked, unlocked };
            }""")
            assert all(words_grade.values()), f"Words grading failed: {words_grade}"
            print(f"  zStWords grading: {words_grade}")

            # 2c. zStTest p1 (direct) AND p3 (vocab): wrong click highlights true answer & shows exact "المعنى الصح:"
            # Also collect 30 live DOM renders of p3 (#zt3o) by stepping through p1 -> p2 -> p3
            test_grade = page.evaluate("""async () => {
              const s = zById('a1u1l1');
              const origPlayFor = zPlayFor;
              const origSpeakP = zSpeakP;
              zPlayFor = () => Promise.resolve('ok');
              zSpeakP = () => Promise.resolve(true);

              const p3Positions = [0, 0, 0];
              let lastFeedback = null;
              for (let k = 0; k < 30; k++) {
                zsOpen(s.id, 'lesson');
                zsStage(12);
                document.getElementById('zt1p').click();
                await new Promise(r => setTimeout(r, 0));

                const dBtns = [...document.querySelectorAll('#zt1o .zs-opt')];
                const dAns = s.layers.ts.direct.opts[0];
                const dWrong = dBtns.find(b => b.querySelector('.t').textContent.trim() !== dAns);
                const dRight = dBtns.find(b => b.querySelector('.t').textContent.trim() === dAns);
                if (k === 0) {
                  dWrong.click();
                  lastFeedback = {
                    directWrongNo: dWrong.classList.contains('no'),
                    directRightOk: dRight.classList.contains('ok'),
                    directFbText: document.getElementById('zt1fb').textContent.trim()
                  };
                } else {
                  dRight.click();
                }
                document.getElementById('zt1n').click();

                // p2 transfer
                document.getElementById('zt2').value = "Hi, I'm Omar.";
                document.getElementById('zt2k').click();
                document.getElementById('zt2y').click();
                document.getElementById('zt2n').click();

                // p3 vocab
                document.getElementById('zt3p').click();
                await new Promise(r => setTimeout(r, 0));
                const vBtns = [...document.querySelectorAll('#zt3o .zs-opt')];
                const vAns = s.layers.ts.vocab.opts[0];
                const vIdx = vBtns.findIndex(b => b.querySelector('.t').textContent.trim() === vAns);
                p3Positions[vIdx]++;
                if (k === 0) {
                  const vWrong = vBtns.find(b => b.querySelector('.t').textContent.trim() !== vAns);
                  vWrong.click();
                  lastFeedback.vocabWrongNo = vWrong.classList.contains('no');
                  lastFeedback.vocabRightOk = vBtns[vIdx].classList.contains('ok');
                  lastFeedback.vocabFbText = document.getElementById('zt3fb').textContent.trim();
                }
                zsClose();
              }

              zPlayFor = origPlayFor;
              zSpeakP = origSpeakP;
              return {
                p3Positions,
                lastFeedback,
                expectedDirect: 'المعنى الصح: ' + s.layers.ts.direct.opts[0],
                expectedVocab: 'المعنى الصح: ' + s.layers.ts.vocab.opts[0],
                dataUnchanged: s.layers.ts.direct.a === 0 && s.layers.ts.vocab.a === 0
              };
            }""")
            fb = test_grade["lastFeedback"]
            assert fb["directWrongNo"] and fb["directRightOk"], f"p1 highlight failed: {fb}"
            assert test_grade["expectedDirect"] in fb["directFbText"], f"p1 fb mismatch: {fb}"
            assert fb["vocabWrongNo"] and fb["vocabRightOk"], f"p3 highlight failed: {fb}"
            assert test_grade["expectedVocab"] in fb["vocabFbText"], f"p3 fb mismatch: {fb}"
            assert test_grade["dataUnchanged"], "Original data was mutated!"
            assert all(c >= 3 for c in test_grade["p3Positions"]), f"p3 live DOM unbalanced: {test_grade['p3Positions']}"
            print(f"  zStTest p3 live DOM positions (30 runs): {test_grade['p3Positions']}")
            print(f"  zStTest p1 & p3 grading: OK ({fb['directFbText']} | {fb['vocabFbText']})")

            browser.close()
    finally:
        httpd.shutdown()

    if errors:
        print("ERRORS:", errors)
        sys.exit(1)
    print("PASS verify-stage1-shuffle.py (0 console/page errors)")


if __name__ == "__main__":
    main()
