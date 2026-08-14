# Cyber Crime Investigation Lab — Command Center Edition

A redesigned, event-ready digital forensics investigation platform. All 10
original cases, 50 evidence items, 40 questions, the scoring formula, and
the 5-minute timer are preserved exactly from the original build — only the
UI/UX, architecture, and feature set were upgraded.

## What was preserved (unchanged)

- **All 10 cases**, their exact titles, 5 evidence items each (50 total),
  4 questions each (40 total), every answer key, and every investigation
  note — extracted programmatically from your original `index.html` and
  verified byte-for-byte identical against the source before anything was
  built on top of it. See `src/data/cases.js`.
- **Scoring**: 25 points per correct answer, time bonus of
  `floor((300 - elapsedSeconds) / 15)`, capped at 100 total. Same formula,
  same numbers, as the original.
- **Timer**: 5:00 (300s) countdown, auto-submits at zero. Now with visible
  warning (≤2:00) and critical (≤1:00) states — no flashing.
- **Player/investigator name system**: still a simple name field, now paired
  with an optional participant/roll number and a generated display-only
  Investigator ID.
- **Note found during inspection, not changed**: a few evidence entries
  (e.g. `01-C`, `02-B`, `09-C`, `10-A`) contain a literal `\n` (backslash +
  letter n) as text rather than an actual line break — this is how the
  original displayed them, and it's carried over unchanged. Flagging it in
  case your printed evidence cards use a real line break there instead; say
  the word and I'll turn it into a real newline (a one-line, additive-only
  change with zero effect on any answer or score).

## What's new

- Dark forensic command-center redesign (landing, registration, case
  roster, investigation dashboard, evidence viewer, board, leaderboard,
  admin panel) — see the file/folder structure below.
- Generated Investigator ID + identity verification screen.
- Case cards with difficulty tags (Easy/Medium/Hard, assigned per case —
  cosmetic only, does not touch any answer) and status (Available/Solved).
- Full forensic evidence modal viewer: metadata, classification tag,
  visual (non-cryptographic) hash, copy-text, download-as-file.
- Investigation Board: click-to-link evidence nodes + a hypothesis field,
  saved per case.
- Score breakdown (correct-answer points + time bonus = final score) with
  the same underlying numbers as before.
- Case completion screen with rank, accuracy, time, and the investigation
  note.
- Leaderboard with live stats (investigators, cases solved, average score).
- `StorageService` abstraction — see "Switching to a real backend" below.
- Demo Admin Panel (PIN-gated, clearly labeled DEMO ADMIN MODE): search,
  filter by case, sort, CSV export, reset leaderboard, event stats.
- Optional sound effects, off by default (browser autoplay rules respected;
  toggle in the top bar).
- Hidden easter egg: type `sudo` anywhere, or click the "SYSTEM ONLINE"
  status dot 5 times.
- `EVENT_MODE` flag in `src/app.js` (hides the admin nav button when true —
  extend as needed for fullscreen/lockdown behavior at the actual event).
- Accessibility: visible focus states, `aria-live` toast, `aria-modal`
  evidence viewer, `prefers-reduced-motion` respected, semantic buttons
  throughout.
- Fully responsive: single-column case grid and stacked dashboard below
  980px/600px breakpoints.
- Anti-cheat demo touches: `beforeunload` warning while a case is active,
  disabled option buttons after answering (no changing an answer), timer
  auto-submit.

## File / folder structure

```
/
├── index.html                 entry point — loads styles + app.js
├── README.md                  this file
└── src/
    ├── app.js                 main controller: screens, timer, scoring, sound, easter egg
    ├── data/
    │   └── cases.js           ALL CASE CONTENT — the single source of truth
    ├── services/
    │   └── storage.js         StorageService — swap this to change backends
    ├── components/
    │   ├── investigationBoard.js   node-linking evidence board
    │   └── adminPanel.js           demo admin dashboard
    ├── utils/
    │   └── helpers.js         formatting, sanitization, ID/hash generation
    └── styles/
        └── main.css           the full command-center theme
```

## How to run locally

No build step, no npm install required — it's plain HTML/CSS/JS with ES
modules. Because ES modules require `http://`, not `file://`, serve the
folder with any static server, for example:

```bash
cd project-folder
python3 -m http.server 8080
# then open http://localhost:8080
```

or with Node:

```bash
npx serve .
```

## How to deploy

Any static host works — this is a static site with no server-side code:

- **Netlify / Vercel**: drag-and-drop the folder, or connect a git repo.
  No build command needed (or set it to a no-op).
- **GitHub Pages**: push to a repo, enable Pages on the branch/folder.
- **Any web server** (nginx, Apache, S3 + CloudFront): just serve the
  folder as static files.

## Switching from localStorage to Firebase/Supabase/a Node backend

Everything in the app calls `StorageService` (`src/services/storage.js`) —
nothing else touches `localStorage` directly. To go live with a real
backend, rewrite only the methods inside that one file to call your API
instead:

```js
export const StorageService = {
  async saveResult(result) { /* POST to your backend */ },
  async getResults() { /* GET from your backend */ },
  async clearResults() { /* DELETE / admin endpoint */ },
  async saveSession(session) { /* optional */ },
  async getSession() { /* optional */ },
  async clearSession() { /* optional */ },
};
```

Keep the same method names and return shapes and the rest of the UI
(dashboard, completion screen, leaderboard, admin panel) needs no changes.

## Newly added features (summary list)

Investigator ID generation · identity verification screen · difficulty
tags · case status pills · forensic evidence modal (metadata, hash, copy,
download) · Investigation Board with hypothesis capture · score breakdown
display · timer warning/critical states · rank on completion screen ·
live leaderboard stats · StorageService abstraction · Demo Admin Panel
(search/filter/sort/export CSV/reset) · optional sound effects · hidden
easter egg · EVENT_MODE flag · accessibility pass (focus states, ARIA,
reduced motion) · responsive layout for tablet/mobile · anti-cheat demo
protections (leave-page warning, locked answers, single submission).

## Dependencies

None at runtime — vanilla HTML/CSS/JS (ES modules), zero npm packages,
zero build tooling. One external font stylesheet is loaded from Google
Fonts (Inter + JetBrains Mono) via a `<link>` in `index.html`; remove that
tag and add a fallback stack in `main.css` if you need a fully offline
build for the event venue.

## Testing performed before delivery

Before handing this off, the full user flow was run end-to-end in a real
DOM environment (registration → case selection → evidence viewer →
investigation board → all 4 questions → completion screen → leaderboard →
admin panel), plus a dedicated all-correct-answers run to confirm the
scoring math lands exactly on 100/100 with 100% accuracy — matching the
original formula bit for bit.
