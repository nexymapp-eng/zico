# Zeeko backend
- `core.js`  all business logic, one handler per route (also used by the website offline).
- `server.js` run `node server.js` (port 8787). Data in data.json. CORS open.
- `openapi.json` full API spec (import into Postman/Swagger). 
- Website: set `localStorage.apiBase="http://localhost:8787/api"` (or `?api=URL` once) to use the server instead of the on-device adapter.
Needs external services in production: payments (Stripe), AI (LLM + speech assessment), live video/voice (LiveKit/Daily), push (FCM), email (auth reset), database (swap data.json for Postgres), real auth/JWT.
