#!/usr/bin/env python3
"""Headless Chromium verification for Stage 7:
- blind listening using l.fn (distinct from final test L.ts.direct)
- audio filter modes (normal, fast 1.1x, phone 300-3400Hz, noise 1800Hz)
- preservesPitch=true via MediaElementAudioSourceNode at 0.72x (spy + real AudioContext)
- mode reset to "normal" when navigating stages or closing lesson (no sticky noise/phone/fast)
- rapid navigation cleanup (nodes=0, el=null, blobUrl=null)
- fallback when Web Audio is unavailable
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
            browser = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
            page = browser.new_page()
            page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
            page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)

            page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="domcontentloaded")
            page.wait_for_function("() => typeof zStListen === 'function' && typeof zPlayFX === 'function' && typeof zBlindListenQ === 'function' && window.SENT_UNITS && window.SENT_UNITS.length > 0")

            # 1. Blind listening UI + Bug 3 fix (distinct l.fn question, no overlap with L.ts.direct)
            blind_res = page.evaluate("""async () => {
              const checked = [];
              for (const id of ['a1u1l1', 'b1u4l3', 'b2u8l1']) {
                const l = zById(id);
                zsOpen(l.id, 'lesson');
                const opts = [...document.querySelectorAll('#zlqo .zs-opt')].map(b => b.querySelector('.t').textContent.trim());
                const directOpts = (l.layers && l.layers.ts && l.layers.ts.direct && l.layers.ts.direct.opts) || [];
                const overlap = opts.filter(o => directOpts.includes(o));
                const hasFn = opts.includes(String(l.fn || '').trim());
                const hasEnSpoiler = opts.some(o => /[A-Za-z]{3,}/.test(o));
                const promptText = document.getElementById('zlqbox').textContent;
                checked.push({ id, optCount: opts.length, hasFn, overlap, hasEnSpoiler, hasGoalPrompt: promptText.includes('بيحاول يعمل إيه') });
                zsClose();
              }

              const l = zById('a1u1l1');
              await zLoadAudio(l.id);
              zsOpen(l.id, 'lesson');

              const defaultMode = ZSND.mode;
              const activeChip = document.querySelector('#zlmodes .zs-chip.on')?.dataset.m;
              const allChips = [...document.querySelectorAll('#zlmodes .zs-chip')].map(c => c.dataset.m);
              const revealBefore = document.getElementById('zreveal').innerHTML;
              const textHiddenBefore = !revealBefore.includes(l.s) && !document.getElementById('zs-in').textContent.includes(l.s);
              const hasCantHear = !!document.getElementById('zcanthear');

              // Test "مش سامع" immediately reveals text & meaning
              document.getElementById('zcanthear').click();
              const revealAfterCantHear = document.getElementById('zreveal').textContent;
              const cantHearRevealed = revealAfterCantHear.includes(l.s) && revealAfterCantHear.includes(l.tr);
              const cantHearRemoved = !document.getElementById('zcanthear');
              const nextStillLockedWithoutAudio = document.getElementById('znext').disabled;
              zsClose();

              // Reopen and test wrong feedback text ("الهدف الصح:") & right answer unlock
              zsOpen(l.id, 'lesson');
              const origPlayBasic = zPlayBasic;
              zPlayBasic = () => Promise.resolve('ok');
              document.getElementById('zsp').click();
              await new Promise(r => setTimeout(r, 0));
              const opts = [...document.querySelectorAll('#zlqo .zs-opt')];
              const wrongOpt = opts.find(b => b.querySelector('.t').textContent.trim() !== String(l.fn).trim());
              wrongOpt.click();
              const wrongFb = document.getElementById('zlqfb').textContent.trim();
              const revealedAfterAnswer = document.getElementById('zreveal').textContent.includes(l.s);
              const unlockedAfterHeardAndAnswer = !document.getElementById('znext').disabled;
              zPlayBasic = origPlayBasic;
              zsClose();

              return {
                checked, defaultMode, activeChip, allChips, textHiddenBefore,
                hasCantHear, cantHearRevealed, cantHearRemoved,
                nextStillLockedWithoutAudio, wrongFb, expectedWrongFb: 'الهدف الصح: ' + l.fn.trim(),
                revealedAfterAnswer, unlockedAfterHeardAndAnswer
              };
            }""")
            for c in blind_res["checked"]:
                assert c["optCount"] == 3 and c["hasFn"] and c["overlap"] == [] and not c["hasEnSpoiler"] and c["hasGoalPrompt"], c
            assert blind_res["defaultMode"] == "normal" and blind_res["activeChip"] == "normal", blind_res
            assert blind_res["allChips"] == ["normal", "fast", "phone", "noise"], blind_res
            assert blind_res["textHiddenBefore"], f"Sentence leaked before reveal: {blind_res}"
            assert blind_res["hasCantHear"] and blind_res["cantHearRevealed"] and blind_res["cantHearRemoved"], blind_res
            assert blind_res["nextStillLockedWithoutAudio"], blind_res
            assert blind_res["wrongFb"] == blind_res["expectedWrongFb"], blind_res
            assert blind_res["revealedAfterAnswer"] and blind_res["unlockedAfterHeardAndAnswer"], blind_res
            print("  blind listening UI (distinct l.fn Q on a1u1l1/b1u4l3/b2u8l1), cant-hear & feedback: OK")

            # 2. Bug 2 fix: mode resets to "normal" when moving to other stages or closing
            reset_res = page.evaluate("""() => {
              zsOpen('a1u1l1', 'lesson');
              document.querySelector('#zlmodes .zs-chip[data-m="noise"]').click();
              const modeNoiseSet = ZSND.mode;
              zsStage(1);
              const afterStage1 = { mode: ZSND.mode, nodes: ZSND.nodes.length, elNull: ZSND.el === null, blobNull: ZSND.blobUrl === null };

              zsStage(0);
              document.querySelector('#zlmodes .zs-chip[data-m="phone"]').click();
              const modePhoneSet = ZSND.mode;
              zsStage(2);
              const afterStage2 = { mode: ZSND.mode, nodes: ZSND.nodes.length, elNull: ZSND.el === null, blobNull: ZSND.blobUrl === null };

              zsStage(0);
              document.querySelector('#zlmodes .zs-chip[data-m="fast"]').click();
              const modeFastSet = ZSND.mode;
              zsClose();
              const afterClose = { mode: ZSND.mode, nodes: ZSND.nodes.length, elNull: ZSND.el === null, blobNull: ZSND.blobUrl === null };

              return { modeNoiseSet, afterStage1, modePhoneSet, afterStage2, modeFastSet, afterClose };
            }""")
            assert reset_res["modeNoiseSet"] == "noise" and reset_res["afterStage1"] == {"mode": "normal", "nodes": 0, "elNull": True, "blobNull": True}, reset_res
            assert reset_res["modePhoneSet"] == "phone" and reset_res["afterStage2"] == {"mode": "normal", "nodes": 0, "elNull": True, "blobNull": True}, reset_res
            assert reset_res["modeFastSet"] == "fast" and reset_res["afterClose"] == {"mode": "normal", "nodes": 0, "elNull": True, "blobNull": True}, reset_res
            print("  mode reset across zsStage & zsClose (noise/phone/fast -> normal): OK")

            # 3. Bug 1 fix (spy Web Audio): MediaElementAudioSourceNode + preservesPitch=true at 0.72x + Blob URL revocation + fallback
            fx_res = page.evaluate("""async () => {
              const l = zById('a1u1l1');
              await zLoadAudio(l.id);
              const src = window.SND.us[l.id].s;

              const OrigAudio = window.Audio;
              const OrigCreateObj = URL.createObjectURL;
              const OrigRevokeObj = URL.revokeObjectURL;
              const createdAudios = [];
              let blobsCreated = 0, blobsRevoked = 0;

              URL.createObjectURL = function(b) { blobsCreated++; return OrigCreateObj.call(URL, b); };
              URL.revokeObjectURL = function(u) { blobsRevoked++; return OrigRevokeObj.call(URL, u); };

              window.Audio = function(u) {
                const obj = {
                  src: u, _rate: 1, preservesPitch: false, mozPreservesPitch: false, webkitPreservesPitch: false,
                  set playbackRate(v) { this._rate = v; },
                  get playbackRate() { return this._rate; },
                  pause() {}, set currentTime(_) {},
                  play() {
                    if (this.ontimeupdate) this.ontimeupdate();
                    setTimeout(() => { if (this.onended) this.onended(); }, 15);
                    return Promise.resolve();
                  }
                };
                createdAudios.push(obj);
                return obj;
              };

              ZSND.mode = 'normal';
              const rNorm = await zPlay(src, 1);
              ZSND.mode = 'fast';
              const rFast = await zPlay(src, 1);

              // Spy Web Audio nodes
              const createdFilters = [];
              const createdBufSources = [];
              let mediaElemSourceCalls = 0;
              let stoppedCount = 0;
              let disconnectedCount = 0;
              const OrigAC = window.AudioContext || window.webkitAudioContext;

              function MockAC() {
                this.sampleRate = 24000;
                this.state = 'running';
                this.destination = { id: 'dest' };
                this.resume = () => Promise.resolve();
                this.createMediaElementSource = () => {
                  mediaElemSourceCalls++;
                  return { connect() {}, disconnect() { disconnectedCount++; } };
                };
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
                    start() {},
                    stop() { stoppedCount++; },
                    disconnect() { disconnectedCount++; }
                  };
                  createdBufSources.push(sn);
                  return sn;
                };
              }
              window.AudioContext = MockAC;
              ZSND.ctx = null; ZSND.noiseBuf = null;

              zsOpen(l.id, 'lesson');
              ZSND.mode = 'phone';
              const rPhoneSlow = await zPlay(src, 0.72);
              const phoneAudio = createdAudios[createdAudios.length - 1];
              const phoneFilters = createdFilters.map(f => ({ type: f.type, freq: f.frequency.value }));
              const phoneBufSources = createdBufSources.length;

              createdFilters.length = 0;
              ZSND.mode = 'noise';
              const rNoiseSlow = await zPlay(src, 0.72);
              const noiseAudio = createdAudios[createdAudios.length - 1];
              const noiseFilters = createdFilters.map(f => ({ type: f.type, freq: f.frequency.value }));
              const noiseBufCreated = !!ZSND.noiseBuf && ZSND.noiseBuf.length === 24000 * 3;
              const noiseBufSources = createdBufSources.length;

              // Rapid navigation cleanup
              ZSND.mode = 'noise';
              const pNoise = zPlay(src, 0.72);
              zsStage(1);
              const afterStage1 = { mode: ZSND.mode, nodes: ZSND.nodes.length, elNull: ZSND.el === null, blobNull: ZSND.blobUrl === null };
              await pNoise;

              // Fallback when AudioContext is unavailable
              window.AudioContext = undefined;
              window.webkitAudioContext = undefined;
              ZSND.ctx = null;
              ZSND.mode = 'phone';
              const rPhoneFb = await zPlay(src, 0.72);
              ZSND.mode = 'noise';
              const rNoiseFb = await zPlay(src, 0.72);

              // Also check zSpeakFallback keeps ST.settings.accent and applies fast 1.1x
              const speakCalls = [];
              const origSpeak = window.speak;
              const origStAcc = ST.settings.accent;
              ST.settings.accent = 'AU';
              window.speak = (t, r, cb, lang) => { speakCalls.push({ t, r, lang, st: ST.settings.accent }); if (cb) setTimeout(cb, 0); };
              ZSND.mode = 'fast';
              await zSpeakFallback('hello world', 1);
              window.speak = origSpeak;
              const stAfterSpeak = ST.settings.accent;
              ST.settings.accent = origStAcc;

              window.Audio = OrigAudio;
              window.AudioContext = OrigAC;
              URL.createObjectURL = OrigCreateObj;
              URL.revokeObjectURL = OrigRevokeObj;
              ZSND.ctx = null;
              ZSND.mode = 'normal';
              zsClose();

              return {
                rNorm, rFast, normRate: createdAudios[0].playbackRate, fastRate: createdAudios[1].playbackRate,
                rPhoneSlow, phoneRate: phoneAudio.playbackRate, phonePitch: phoneAudio.preservesPitch, phoneFilters, phoneBufSources,
                rNoiseSlow, noiseRate: noiseAudio.playbackRate, noisePitch: noiseAudio.preservesPitch, noiseFilters, noiseBufCreated, noiseBufSources,
                mediaElemSourceCalls, blobsCreated, blobsRevoked, stoppedCount, disconnectedCount,
                afterStage1, rPhoneFb, rNoiseFb, speakCalls, stAfterSpeak
              };
            }""")
            assert fx_res["rNorm"] == "ok" and fx_res["normRate"] == 1, fx_res
            assert fx_res["rFast"] == "ok" and fx_res["fastRate"] == 1.1, fx_res
            assert fx_res["rPhoneSlow"] == "ok" and fx_res["phoneRate"] == 0.72 and fx_res["phonePitch"] is True, fx_res
            assert fx_res["phoneBufSources"] == 0, f"Voice must NOT use AudioBufferSourceNode: {fx_res}"
            assert {"type": "highpass", "freq": 300} in fx_res["phoneFilters"], fx_res["phoneFilters"]
            assert {"type": "lowpass", "freq": 3400} in fx_res["phoneFilters"], fx_res["phoneFilters"]
            assert fx_res["rNoiseSlow"] == "ok" and fx_res["noiseRate"] == 0.72 and fx_res["noisePitch"] is True, fx_res
            assert fx_res["noiseBufCreated"] and fx_res["noiseBufSources"] == 1, fx_res
            assert {"type": "lowpass", "freq": 1800} in fx_res["noiseFilters"], fx_res["noiseFilters"]
            assert fx_res["mediaElemSourceCalls"] == 3, fx_res
            assert fx_res["blobsCreated"] == fx_res["blobsRevoked"] == 3, fx_res
            assert fx_res["afterStage1"] == {"mode": "normal", "nodes": 0, "elNull": True, "blobNull": True}, fx_res
            assert fx_res["rPhoneFb"] == "ok" and fx_res["rNoiseFb"] == "ok", fx_res
            assert fx_res["stAfterSpeak"] == "AU" and abs(fx_res["speakCalls"][0]["r"] - 1.1) < 1e-6 and fx_res["speakCalls"][0]["lang"] in ("en-US", "en-GB"), fx_res
            print(f"  spy Web Audio (MediaElementSource, preservesPitch=true, 0.72x, blobs={fx_res['blobsCreated']}/{fx_res['blobsRevoked']}, fallback, AU kept): OK")

            # 4. Real Chromium AudioContext test playing actual base64 MP3 in phone & noise modes at 0.72x
            real_res = page.evaluate("""async () => {
              const l = zById('a1u1l1');
              await zLoadAudio(l.id);
              const src = window.SND.us[l.id].s;
              zsOpen(l.id, 'lesson');
              ZSND.mode = 'phone';
              const rPhone = await zPlay(src, 0.72);
              const stateAfterPhone = { nodes: ZSND.nodes.length, elNull: ZSND.el === null, blobNull: ZSND.blobUrl === null };

              ZSND.mode = 'noise';
              const rNoise = await zPlay(src, 0.72);
              const stateAfterNoise = { nodes: ZSND.nodes.length, elNull: ZSND.el === null, blobNull: ZSND.blobUrl === null };
              zsClose();
              return { rPhone, stateAfterPhone, rNoise, stateAfterNoise };
            }""")
            assert real_res["rPhone"] == "ok" and real_res["stateAfterPhone"] == {"nodes": 0, "elNull": True, "blobNull": True}, real_res
            assert real_res["rNoise"] == "ok" and real_res["stateAfterNoise"] == {"nodes": 0, "elNull": True, "blobNull": True}, real_res
            print("  real Chromium AudioContext playback (phone 0.72x & noise 0.72x): OK")

            browser.close()
    finally:
        httpd.shutdown()

    if errors:
        print("ERRORS:", errors)
        sys.exit(1)
    print("PASS verify-stage7-listening.py (0 console/page errors)")


if __name__ == "__main__":
    main()
