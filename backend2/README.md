# Zeeko backend v2 (zero dependencies, Node 18+)
Run: `node server.js` (port 8788) | test: `./test.sh` (23 checks) | Docker: `docker build -t zeeko . && docker run -p 8788:8788 -v zdata:/data --env-file .env zeeko`

## Works now (tested)
- Accounts: signup/login (scrypt hashes), signed 30-day tokens, rate limits.
- Daily content: scheduler generates 6 topics x 2 levels at startup and every hour if missing (article, 5 words, 4-question quiz). Keeps 30 days.
- Community: friend requests/accept/remove, friends-only chat, moments feed + likes, weekly league (friends), XP and streak.
- Plans: free/pro limits enforced on the server (daily generation, AI messages, friends cap). 
- Payments: Stripe Checkout session creation, signed webhook verification, replay protection, upgrade/downgrade on events.

## Needs your accounts/keys
- LLM_API_KEY: without it daily content comes from a small built-in word bank (30 words rotating), not fresh articles.
- Stripe: STRIPE_SECRET_KEY, 2 prices (monthly/yearly), webhook endpoint /api/webhooks/stripe + STRIPE_WEBHOOK_SECRET. Untested against live Stripe.
- Hosting with a persistent disk (data is a JSON file; use Postgres beyond a few thousand users), HTTPS, email provider for password reset (not built), push/live voice rooms (not built).
- The website still uses its on-device adapter; switching it to this API is a separate step.

## POST /teacher (sentence lessons, step 9)

The dialogue step talks to Gemini through the server. The key stays in `GEMINI_API_KEY` on the
server and never reaches the page.

```
curl -s localhost:8788/api/teacher -H 'Content-Type: application/json' \
  -d '{"target":"Could I have some water, please?","situation":"في مطعم","level":"A1",
       "session":"A1-U01-L01","message":"Water, please.","history":[]}'
```

- **No key:** 503 `teacher_unavailable` with an Arabic message, and the page keeps its
  "the teacher step is coming" placeholder.
- **Caps:** per user per day, per week, and per lesson session (defaults 40 / 180 / 12). A
  refused turn is 429 `teacher_limit` with the reason and the caps.
- **Prompt:** the model stays in the situation, keeps the target sentence in play, reacts to
  what the learner said, and only corrects what breaks the meaning. Pronunciation is guidance,
  never a score or a percentage.
- **Tests:** `node backend2/test/teacher.test.js` covers the caps, the refusals, the prompt and
  a scan that no client file carries the key name.
