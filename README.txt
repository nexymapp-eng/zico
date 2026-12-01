Zeeko English site: file structure and how to run

READY SITE (static, upload as is to GitHub Pages / Netlify / Vercel):
  index.html, core.js, imgs.js, sw.js, manifest.webmanifest, icon-192.png, icon-512.png, fox/ (45 poses), shots/ (landing screenshots)

SOURCE (edit these, then rebuild):
  base.html          main app (UNITS, lessons, tabs)
  extra3.js ... extra13.js   feature layers, in this order (extra13 = interactive lesson questions)
  extra7.css extra8.css extra10.css extra12.css extra13.css   styles
  imgs.js            lesson images (Twemoji, CC-BY 4.0) as one file
  build.py           python3 build.py  -> merges base.html + extras into index.html

BACKEND (optional, for real accounts/friends/leagues/content):
  backend2/          Node server: server.js, bank.js, test.sh, Dockerfile, .env.example, README.md
                     run: cd backend2 && PORT=8799 node server.js   (see its README)
  backend/           older core + OpenAPI file

RUN LOCALLY:  python3 -m http.server 8123   then open http://localhost:8123/index.html
GITHUB PAGES: push the "READY SITE" files to a repo, Settings > Pages > deploy from branch.
NOTES: payments, live calls and AI replies are mock until you connect real services. Credit: lesson pictures are Twemoji (CC-BY 4.0).
