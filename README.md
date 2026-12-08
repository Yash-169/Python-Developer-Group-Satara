# Python Developer Group Satara (PDG Satara)

Static community landing page for **Python Developer Group Satara** — free, local, developer-led Python meetups in Satara, Maharashtra, India.

## Structure

- `frontend/index.html` — Semantic HTML baseline (readable even with JavaScript disabled)
- `frontend/styles.css` — Light minimalist design tokens and responsive layout
- `frontend/data/community.js` — Single source of truth for links, next meetup, organizers, and FAQ
- `frontend/app.js` — Safe URL validation (`https:` / `mailto:`) and DOM hydration
- `frontend/favicon.svg` — Original geometric SVG mark
- `vercel.json` — Vercel static hosting configuration (`outputDirectory: "frontend"`)
- `tests/smoke.test.mjs` — Dependency-free Node smoke tests

## Updating Content

Edit `frontend/data/community.js` only:

- Set `links.join`, `links.submitTalk`, `links.hostVenue`, `links.codeOfConduct`, `links.github`, and `links.email` as `https://...` or `mailto:...` URLs. Empty links automatically render in a disabled `(soon)` state.
- To publish a scheduled meetup, change `nextMeetup.status` from `"tba"` to `"scheduled"` and fill `title`, `dateIso`, `venue`, `summary`, and `rsvpUrl`.

## Local Commands

Preview locally:

```bash
python3 -m http.server 4173 --directory frontend
```

Run smoke tests (Node 20+):

```bash
node --test tests/smoke.test.mjs
```

## Deployment (Vercel)

- Root Directory: `.`
- Build Command: none
- Output Directory: `frontend` (configured in `vercel.json`)
- Environment Variables: none
