# PROJECT_SPEC.md — Python Developer Group Satara (PDG Satara)

> Single source of truth for **Google Antigravity** when building the **Python Developer Group Satara** repo. Save this as `PROJECT_SPEC.md` in that repository's root.

## 1. Antigravity Handoff Instructions

Execute in this exact order:

1. Inspect the workspace first. List existing files and note any conflict with Section 10.
2. Present a short implementation plan before editing or overwriting existing files.
3. Create **only** the files listed in Section 10. Do not add empty folders, build tools, CSS frameworks, or `.env.example`.
4. Implement the MVP cleanly: semantic HTML fallback first, CSS tokens second, `frontend/data/community.js` third, `frontend/app.js` fourth, `vercel.json` fifth, `tests/smoke.test.mjs` sixth, `README.md` last.
5. Never invent invite links, CFP forms, sponsors, member counts, past meetups, photos, or official Python Software Foundation (PSF) affiliation.
6. Run `node --test tests/smoke.test.mjs` and verify the served site in a browser if available.
7. Report: completed vs. pending items, exact test output, integration status (configured vs. unconfigured links), limitations, required environment variable names (`none`), and exact run/test commands.
8. Do not silently change scope, stack, or folder structure.

## 2. Project Overview

| Field | Value |
| --- | --- |
| Community name | Python Developer Group Satara |
| Short label | PDG Satara |
| Location | Satara, Maharashtra, India |
| Format | Free, local, developer-led meetups (talks, live code, Q&A) |
| Hosting | GitHub repository + Vercel static deployment |
| Runtime dependencies | `0` |
| Build step | None |
| Environment variables | None |

## 3. Exact Folder Tree

```text
.
├── .editorconfig
├── .gitignore
├── PROJECT_SPEC.md
├── README.md
├── vercel.json
├── frontend/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── favicon.svg
│   └── data/
│       └── community.js
└── tests/
    └── smoke.test.mjs
```
