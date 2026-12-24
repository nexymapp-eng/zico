# Zico (Zeeko) - English learning app

Duolingo-style English-learning web app with an Arabic interface. Fox mascot Zico (45 poses), onboarding tour, bottom nav, units unlocked by CEFR level (A1-B2), 9 interactive question types, dictionary, quizzes, and an AI conversation mode that estimates level and grades pronunciation.

Removed at the owner's request: talk-with-people row, server/account tile, video-call card.

## Layout

- `base.html` - main app source (units, lessons, tabs)
- `extra3.js` ... `extra13.js` - feature layers (extra13 = interactive lesson questions)
- `extra7/8/10/12/13.css` - styles
- `core.js`, `imgs.js` - shared runtime and bundled lesson images (Twemoji, CC-BY 4.0)
- `build.py` - `python3 build.py` merges base.html + extras into `index.html` (generated, not committed)
- `fox/`, `shots/`, `icon-*.png`, `sw.js`, `manifest.webmanifest` - static assets for the PWA
- `backend/` - older Node backend (core.js + openapi.json)
- `backend2/` - current Node 18+ backend, zero dependencies: accounts, daily generated articles, community/friends/leagues, free vs pro tiers, Stripe-ready payments. See `backend2/README.md`.

## Run

- Site: `python3 -m http.server 8123` then open `http://localhost:8123/index.html` (run `python3 build.py` first if `index.html` is missing)
- Backend: `cd backend2 && PORT=8799 node server.js` (copy `.env.example` to `.env` and fill it)

## Stack

Static PWA (vanilla JS/CSS, no framework), Node 18+ backend with a JSON data file (swap for Postgres beyond a few thousand users), Docker-ready.

## What is missing

- AI API key (`LLM_API_KEY` in backend2) - without it daily content comes from a small built-in word bank
- Always-on server hosting with a persistent disk, and HTTPS
- Payments: Stripe cannot open an account for a business in Egypt, so this needs an Egyptian gateway (Paymob, Kashier, Fawry) or a merchant of record instead of Stripe
- Email provider for password reset; push notifications and live voice rooms are not built
- Not tested on a real phone or microphone yet (see `test-report.txt`)

## Status

Tests so far (headless Chrome, 390x844): 808-click sweep with 0 JS errors, backend2 API 30/30, site-to-server e2e 36/36, lessons 12/12, 45/45 fox poses. Details in `test-report.txt`.

## The lesson path (sentence lessons)

The learn tab is the sentence path now. It reads `lessons/sentences/*.json` (six sample lessons
for now) and shows them in order: the first is open, each lesson unlocks the one after it when
it is finished, and finishing one also schedules its review. The old word units are still in
the app and in `lessons.js`, but the learn tab no longer renders them, so nothing from the word
path can be opened from there; the dictionary and word data stay.

The full A1-B2 content (240 lessons) is a later content task after teacher review. Until then
the path shows these six samples.
