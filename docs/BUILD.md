# Zico A1-B2 build (docs/)

Static site, ready to serve. `index.html` is the app; the rest is its data and media.

## Provenance

- Built by the same owner's second Instinct account and delivered 2026-12-16 as `site_full.zip`.
- Archive: 213,610,613 bytes, SHA-256 `32c8045a706ad784e64f60eed494775f6f9065d2a688f44c0c3b44da26ea12fd`, delivered as 12 numbered parts; every part was verified against its own SHA-256 and the joined archive re-verified.
- Contents here: 1,146 files, 185 MB (the delivered archive also carried 168 image packs that the app does not use; see below).

## What is inside

- `index.html` - the built app (word units, sentence-lesson layer, 52 screens).
- `core.js`, `imgs.js`, `spine.js` - shared runtime, word images, vocabulary spine. Identical to the repo root copies.
- `lessons.js` - all lesson data: 48 units (12 each A1-B2), 264 lessons (A1 60, A2 60, B1 72, B2 72; the 6th lesson of each B1/B2 unit is a reading lesson).
- `snd-<level>u<n>.js` - audio bundles, one per unit, base64. Loaded on demand.
- `img/` - 1,038 lesson pictures as `.webp`, one set per lesson slot. The app renders these.
- `fox/`, `shots/`, `icon-*.png`, `sw.js`, `manifest.webmanifest` - mascot poses, landing screenshots, PWA files.

## Notes from the review (2026-12-16)

- The delivered archive shipped 17 of the 45 fox poses its code references. The 28 missing poses were restored from this repo's `fox/` folder (the 17 shared ones were byte-identical), so the gallery and every pose reference resolve.
- The delivered archive also carried 168 `img/ip-*.js` packs holding the same pictures as base64. They were dropped here: the loader only fires for images that have no `src`, and every image is rendered with one, so the packs were never requested (94 MB of dead weight). Pictures load from the `.webp` files, as they did before the removal.
- No secrets in this tree. The Gemini key is entered by the user in settings and stays on the device. Optional features call mymemory, wiktionary and r.jina.ai; nothing else leaves the device, and the app runs offline on localStorage with no server.

## Run locally

```
cd docs && python3 -m http.server 8123
# open http://localhost:8123/index.html
```

## Deploy

GitHub Pages: Settings > Pages > deploy from branch `main`, folder `/docs`.
