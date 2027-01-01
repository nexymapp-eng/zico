#!/usr/bin/env python3
"""Headless Chromium verification for Stage 7: blind listening, audio filter modes,
no overlap/accumulation on rapid navigation, and fallback when Web Audio is unavailable.
Run with: python3 test/verify-stage7-listening.py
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
    httpd, port = start_server()
    errors = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page()
            page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
            page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)

            page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="domcontentloaded")
            page.wait_for_function("() => typeof zStListen === 'function' && typeof zPlayFX === 'function' && window.SENT_UNITS && window.SENT_UNITS.length > 0")

            # 1. Blind listening UI + "مش سامع" reveal + comprehension question reveal
            blind_res = page.evaluate("""async () => {
              const l = zById('a1u1l1');
              await zLoadAudio(l.id);
              zsOpen(l.id, 'lesson');

              const defaultMode = ZSND.mode;
              const activeChip = document.querySelector('#zlmodes .zs-chip.on')?.dataset.m;
              const allChips = [...document.querySelectorAll('#zlmodes .zs-chip')].map(c => c.dataset.m);
              const revealBefore = document.getElementById('zreveal').innerHTML;
              const textHiddenBefore = !revealBefore.includes(l.s) && !document.getElementById('zs-in').textContent.includes(l.s);
              const hasCantHear = !!document.getElementById('zcanthear');
              const optCount = document.querySelectorAll('#zlqo .zs-opt').length;

              // Test "مش سامع" immediately reveals text & meaning
              document.getElementById('zcanthear').click();
              const revealAfterCantHear = document.getElementById('zreveal').textContent;
              const cantHearRevealed = revealAfterCantHear.includes(l.s) && revealAfterCantHear.includes(l.tr);
              const cantHearRemoved = !document.getElementById('zcanthear');
              const nextStillLockedWithoutAudio = document.getElementById('znext').disabled;
              zsClose();

              // Reopen and test answering comprehension question reveals text & unlocks after play
              zsOpen(l.id, 'lesson');
              const origPlayBasic = zPlayBasic;
              zPlayBasic = () => Promise.resolve('ok');
              document.getElementById('zsp').click();
              await new Promise(r => setTimeout(r, 0));
              const opts = [...document.querySelectorAll('#zlqo .zs-opt')];
              const rightOpt = opts.find(b => b.querySelector('.t').textContent.trim() === l.layers.ts.direct.opts[0]);
              rightOpt.click();
              const revealedAfterAnswer = document.getElementById('zreveal').textContent.includes(l.s);
              const unlockedAfterHeardAndAnswer = !document.getElementById('znext').disabled;
              zPlayBasic = origPlayBasic;
              zsClose();

              return {
                defaultMode, activeChip, allChips, textHiddenBefore,
                hasCantHear, optCount, cantHearRevealed, cantHearRemoved,
                nextStillLockedWithoutAudio, revealedAfterAnswer, unlockedAfterHeardAndAnswer
              };
            }""")
            assert blind_res["defaultMode"] == "normal" and blind_res["activeChip"] == "normal", blind_res
            assert blind_res["allChips"] == ["normal", "fast", "phone", "noise"], blind_res
            assert blind_res["textHiddenBefore"], f"Sentence leaked before reveal: {blind_res}"
            assert blind_res["hasCantHear"] and blind_res["optCount"] == 3, blind_res
            assert blind_res["cantHearRevealed"] and blind_res["cantHearRemoved"], blind_res
            assert blind_res["nextStillLockedWithoutAudio"], blind_res
            assert blind_res["revealedAfterAnswer"] and blind_res["unlockedAfterHeardAndAnswer"], blind_res
            print("  blind listening UI, modes, cant-hear & Q reveal: OK")

            # 2. Verify all 4 audio modes (fast 1.1x, phone 300-3400Hz filters, noise buffer) + rapid navigation cleanup
            fx_res = page.evaluate("""async () => {
              const l = zById('a1u1l1');
              await zLoadAudio(l.id);
              const src = window.SND.us[l.id].s;

              // Check fast 1.1x playbackRate
              const rates = [];
              const OrigAudio = window.Audio;
              window.Audio = function(u) {
                const obj = {
                  src: u, _rate: 1,
                  set playbackRate(v) { this._rate = v; rates.push(v); },
                  get playbackRate() { return this._rate; },
                  pause() {}, set currentTime(_) {},
                  play() {
                    if (this.ontimeupdate) this.ontimeupdate();
                    setTimeout(() => { if (this.onended) this.onended(); }, 5);
                    return Promise.resolve();
                  }
                };
                return obj;
              };
              ZSND.mode = 'normal';
              const rNorm = await zPlay(src, 1);
              ZSND.mode = 'fast';
              const rFast = await zPlay(src, 1);
              window.Audio = OrigAudio;

              // Spy Web Audio nodes for phone & noise modes
              const createdFilters = [];
              const createdSources = [];
              let stoppedCount = 0;
              let disconnectedCount = 0;
              const OrigAC = window.AudioContext || window.webkitAudioContext;
              function MockAC() {
                this.sampleRate = 24000;
                this.state = 'running';
                this.destination = { id: 'dest' };
                this.resume = () => Promise.resolve();
                this.decodeAudioData = () => Promise.resolve({ duration: 0.4, sampleRate: 24000 });
                this.createBuffer = (ch, len, sr) => {
                  const arr = new Float32Array(len);
                  return { sampleRate: sr, length: len, duration: len / sr, getChannelData: () => arr };
                };
                this.createGain = () => ({
                  gain: { value: 1 },
                  connect() {},
                  disconnect() { disconnectedCount++; }
                });
                this.createBiquadFilter = () => {
                  const f = {
                    type: '', frequency: { value: 0 }, Q: { value: 1 },
                    connect() {},
                    disconnect() { disconnectedCount++; }
                  };
                  createdFilters.push(f);
                  return f;
                };
                this.createBufferSource = () => {
                  const sn = {
                    buffer: null, loop: false, playbackRate: { value: 1 }, onended: null,
                    connect() {},
                    start() {
                      if (!this.loop) setTimeout(() => { if (this.onended) this.onended(); }, 30);
                    },
                    stop() { stoppedCount++; },
                    disconnect() { disconnectedCount++; }
                  };
                  createdSources.push(sn);
                  return sn;
                };
              }
              window.AudioContext = MockAC;
              ZSND.ctx = null; ZSND.noiseBuf = null;

              zsOpen(l.id, 'lesson');
              ZSND.mode = 'phone';
              const rPhone = await zPlay(src, 1);
              const phoneFilters = createdFilters.map(f => ({ type: f.type, freq: f.frequency.value }));
              const nodesAfterPhone = ZSND.nodes.length;

              createdFilters.length = 0;
              ZSND.mode = 'noise';
              const rNoise = await zPlay(src, 1);
              const noiseFilters = createdFilters.map(f => ({ type: f.type, freq: f.frequency.value }));
              const noiseBufCreated = !!ZSND.noiseBuf && ZSND.noiseBuf.length === 24000 * 3;
              const nodesAfterNoise = ZSND.nodes.length;

              // Rapid navigation cleanup test (no overlap/accumulation)
              ZSND.mode = 'noise';
              const pNoise = zPlay(src, 1);
              zsStage(1);
              const afterStage1 = { nodes: ZSND.nodes.length, elNull: ZSND.el === null };
              const rCanceled = await pNoise;
              ZSND.mode = 'phone';
              const pPhone = zPlay(src, 1);
              zsClose();
              const afterClose = { nodes: ZSND.nodes.length, elNull: ZSND.el === null };
              await pPhone;

              // Fallback when AudioContext is unavailable
              window.AudioContext = undefined;
              window.webkitAudioContext = undefined;
              ZSND.ctx = null;
              window.Audio = function(u) {
                return {
                  src: u, playbackRate: 1, pause() {}, set currentTime(_) {},
                  play() {
                    if (this.ontimeupdate) this.ontimeupdate();
                    setTimeout(() => { if (this.onended) this.onended(); }, 5);
                    return Promise.resolve();
                  }
                };
              };
              ZSND.mode = 'phone';
              const rPhoneFb = await zPlay(src, 1);
              ZSND.mode = 'noise';
              const rNoiseFb = await zPlay(src, 1);

              window.Audio = OrigAudio;
              window.AudioContext = OrigAC;
              ZSND.ctx = null;
              ZSND.mode = 'normal';

              return {
                rNorm, rFast, rates,
                rPhone, phoneFilters, nodesAfterPhone,
                rNoise, noiseFilters, noiseBufCreated, nodesAfterNoise,
                afterStage1, afterClose, stoppedCount, disconnectedCount,
                rPhoneFb, rNoiseFb
              };
            }""")
            assert fx_res["rNorm"] == "ok" and fx_res["rFast"] == "ok", fx_res
            assert fx_res["rates"] == [1, 1.1], f"Expected rates [1, 1.1], got {fx_res['rates']}"
            assert fx_res["rPhone"] == "ok" and fx_res["nodesAfterPhone"] == 0, fx_res
            assert {"type": "highpass", "freq": 300} in fx_res["phoneFilters"], fx_res["phoneFilters"]
            assert {"type": "lowpass", "freq": 3400} in fx_res["phoneFilters"], fx_res["phoneFilters"]
            assert fx_res["rNoise"] == "ok" and fx_res["noiseBufCreated"] and fx_res["nodesAfterNoise"] == 0, fx_res
            assert {"type": "lowpass", "freq": 1800} in fx_res["noiseFilters"], fx_res["noiseFilters"]
            assert fx_res["afterStage1"] == {"nodes": 0, "elNull": True}, fx_res["afterStage1"]
            assert fx_res["afterClose"] == {"nodes": 0, "elNull": True}, fx_res["afterClose"]
            assert fx_res["rPhoneFb"] == "ok" and fx_res["rNoiseFb"] == "ok", fx_res
            print(f"  4 audio modes + rapid cleanup + Web Audio fallback: OK (stopped={fx_res['stoppedCount']}, disconnected={fx_res['disconnectedCount']})")

            browser.close()
    finally:
        httpd.shutdown()

    if errors:
        print("ERRORS:", errors)
        sys.exit(1)
    print("PASS verify-stage7-listening.py (0 console/page errors)")


if __name__ == "__main__":
    main()
