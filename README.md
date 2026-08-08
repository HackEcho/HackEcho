# HackEcho

Learn to code by hacking.

HackEcho is a free, open-source, gamified code learning platform for JavaScript and
Python. Instead of long lectures, you work through short, game-like challenges: you
patch glitches, crack vaults, and fizzbuzz your way forward. Write real code in a real
editor, run it in a safe sandbox, and get instant feedback. In your first ten minutes
you will write code, fix a real mistake, and solve a real level.

HackEcho is fiscally sponsored by The Hack Foundation (Hack Club) and is built by and
for the Hack Club community. It is open source under the MIT License.

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [How it works](#how-it-works)
- [API overview](#api-overview)
- [Scripts](#scripts)
- [Contributing](#contributing)
- [Support](#support)
- [License](#license)

## Features

- **Game-like challenges.** Short, themed levels with a running story. No long
  lectures and no passive videos.
- **Write real code.** A real in-browser editor (powered by Monaco, the editor behind
  VS Code) for JavaScript and Python, with plain-language explanations for every error.
- **Instant feedback.** Run your code, watch visible and hidden tests pass, and fix
  mistakes fast.
- **Rewards that stick.** XP, levels, badges, streaks, and a track map that fills in
  as you progress.
- **Safe sandbox.** Your code runs entirely in your browser, in a locked-down
  environment. No network, no files, no surprises, and never on our servers.
- **Go social.** Public profiles, friends, direct messages, leaderboards, and global
  chat rooms. Learn together.
- **Free and open source.** No paywalls, no ads, no selling your data. Fiscally
  sponsored by The Hack Foundation (Hack Club), with donations processed through Hack
  Club Bank.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, React Router, Vite, Tailwind CSS 4, Monaco editor |
| Backend | Node.js, Express, TypeScript (tsx) |
| Database | MongoDB (via the official Node driver) |
| Auth | Email/password (bcrypt) and Google OAuth, JWT in an HTTP-only cookie |
| Email | Nodemailer (SMTP) |
| AI | Google Gemini (admin-only level generation) |
| Code execution | Sandboxed iframe (JS) and Pyodide Web Worker (Python), fully client-side |
| Code quality | TypeScript strict mode, per-workspace `typecheck` scripts |

## Project structure

This is an npm monorepo with two workspaces.

```text
.
├── package.json            # Root workspace, dev/build scripts (concurrently)
├── server/                 # Express + MongoDB API
│   ├── src/
│   │   ├── index.ts        # Entry point: connect, seed, listen
│   │   ├── app.ts          # Express app and route mounting
│   │   ├── db.ts           # Mongo client and helpers
│   │   ├── levels.ts       # All 50 level specs, tracks, badges, rooms
│   │   ├── seed.ts         # Seeds tracks, levels, badges, rooms, admin
│   │   ├── middleware.ts   # JWT sign/verify, auth cookies, guards
│   │   ├── content.ts      # Types shared with level data
│   │   ├── lib/            # Domain helpers (users, progress, chat, AI)
│   │   └── routes/         # auth, progress, users, social, leaderboard, admin
│   └── scripts/            # Dev utilities (verify-levels, etc.)
└── web/                    # React + Vite frontend
    ├── src/
    │   ├── main.tsx        # Entry point
    │   ├── App.tsx         # Route table (with code splitting)
    │   ├── state.tsx       # Auth and toast contexts
    │   ├── api.ts          # Typed fetch client and shared types
    │   ├── lib/            # sandbox, explain, useProgress
    │   ├── components/     # CodeEditor, Header, Footer, LevelMap, ...
    │   └── pages/          # Landing, Learn, LevelPage, Dashboard, ...
    └── index.html
```

## Getting started

### Prerequisites

- Node.js 18 or newer (Node 20+ recommended)
- MongoDB. Either a local instance (`mongod`) or a hosted Atlas cluster
- Python 3 (only needed for the level-verification dev script)
- Optional but recommended: a Google OAuth client ID for Google Sign-In

### 1. Install dependencies

From the repository root:

```bash
# Install all workspace dependencies
npm install
```

### 2. Configure the server

The server requires environment variables. Copy the example file and fill in your own
values.

```bash
cd server
cp .env.example .env
```

At minimum, set `MONGODB_URI` and `JWT_SECRET`. See the
[Environment variables](#environment-variables) section for every option.

### 3. Run the dev servers

From the repository root, the `dev` script starts both the API and the Vite dev server
at once. Vite proxies `/api` requests to the Express server, so the frontend and
backend share one origin and no CORS setup is needed.

```bash
npm run dev
```

You should see:

- The API listening on `http://localhost:3001` (or your `PORT`)
- The Vite dev server on `http://localhost:5173`

On first startup the server connects to MongoDB, seeds the tracks, levels, badges, and
chat rooms, and promotes the user matching `ADMIN_EMAIL` to admin.

### 4. Build for production

```bash
npm run build
```

This type-checks and builds both workspaces. The frontend output lands in `web/dist`
and the API entry point is `server/src/index.ts`. To run the API against a production
build:

```bash
npm start
```

### 5. Run checks

Each workspace has a `typecheck` script. From the repository root:

```bash
npm run typecheck --workspace server
npm run typecheck --workspace web
```

To verify that every level's hidden and visible tests are consistent with its reference
solution, see [Scripts](#scripts).

## Environment variables

All server configuration lives in `server/.env`. A complete template is in
`server/.env.example`.

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string. The app refuses to start without it. |
| `JWT_SECRET` | No | Secret used to sign session tokens. Change it in production. |
| `PORT` | No | API port. Defaults to `3001`. |
| `NODE_ENV` | No | `development` or `production`. Enables secure cookies in production. |
| `ADMIN_EMAIL` | No | Email of the first admin. Seeded on startup. |
| `GOOGLE_CLIENT_ID` | No | Google OAuth client ID for Google Sign-In. |
| `GOOGLE_CLIENT_SECRET` | No | Google OAuth client secret. |
| `SMTP_HOST` | No | SMTP host for email (notifications and newsletters). |
| `SMTP_PORT` | No | SMTP port. |
| `SMTP_USER` | No | SMTP username. |
| `SMTP_PASS` | No | SMTP password (app password for Gmail). |
| `SMTP_FROM` | No | From address for outgoing email. |
| `GOOGLE_AI_API_KEY` | No | Google AI Studio key for the admin level generator. |
| `GOOGLE_AI_MODEL` | No | Gemini model to use. Defaults to `gemini-2.0-flash`. |

Everything except `MONGODB_URI` is optional; the platform runs with a smaller feature
set when the optional integrations are not configured.

## How it works

### Levels and tracks

Content lives in `server/src/levels.ts` as a single set of 50 level specs. Every spec
defines a starter code template, a reference solution, visible tests, hidden tests, and
instructions for both JavaScript and Python.

At startup the server seeds two tracks:

- **JavaScript Track** with 50 levels
- **Python Track** with 50 levels

The same 50 specs back both tracks, one version per language, so solving a concept in
JavaScript and then again in Python reinforces the same idea twice. Levels are unlocked
in order; you can solve or skip a level to reach the next one. Hidden tests are checked
only when you submit, which keeps hints out of the level list and makes submissions
exact.

Progress is gamified with XP, a level system, 12 badges, daily streaks, and a visual
track map. Solved levels, XP events, saved code, and hints used are all stored per
account and sync across devices.

### The sandbox

All user code runs in the browser, never on the server:

- **JavaScript** runs inside a hidden iframe with the `sandbox="allow-scripts"` policy.
  No network access, no access to the parent page, and a small harness that captures
  console output and simulated scene actions.
- **Python** runs in a Web Worker that loads Pyodide (Python compiled to WebAssembly)
  from a CDN. The worker is only created when you open a Python level and is cached by
  the browser afterwards.

Only code you explicitly save to a level is stored. Individual runs are not sent to the
server.

### Accounts and auth

You can sign up with an email and password, or with Google. Passwords are stored only
as one-way bcrypt hashes. On sign-in the server sets an HTTP-only cookie named
`he_token` containing a signed JWT that expires after 30 days (`sameSite=lax`, and
`secure` in production). Guests can play the first level without an account; their
saved progress lives in `localStorage` and can be synced to a new account.

### Social features

Users have public profiles, can add friends, send direct messages, post in shared chat
rooms, and appear on a leaderboard (with an option to hide). Users can also block other
users so they cannot message them.

### Moderation and safety

Reports on messages, warnings, and temporary or permanent suspensions are handled in
the admin panel. Suspended users cannot log in. Admins can review user conversations and
remove inappropriate messages. The platform is for people aged 13 and up.

### Level generation with Gemini

Admins can generate a new level draft using Google Gemini. The request sends a text
prompt with some level metadata to the Gemini API. This tool is admin-only and is not
involved in normal learning or play.

## API overview

All API routes live under `/api`.

| Area | Routes |
| --- | --- |
| Health / config | `GET /api/health`, `GET /api/config` |
| Auth | `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/google`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/sync-guest`, `POST /api/auth/change-password` |
| Progress | `GET /api/progress`, `GET /api/levels/:slug`, `POST /api/levels/:slug/save`, `POST /api/levels/:slug/solve`, `POST /api/levels/:slug/skip` |
| Users | `GET /api/users/search`, `GET /api/users/:username`, `PATCH /api/users/settings`, blocks under `/api/users/settings/blocks` |
| Social | friends, requests, DMs, rooms, message reporting, and notifications under `/api` |
| Leaderboard | `GET /api/leaderboard` |
| Admin | levels, reports, users, roles, warnings, suspensions, message removal, newsletters, and `POST /api/admin/ai/generate-level` |

## Scripts

| Script | Location | Purpose |
| --- | --- | --- |
| `npm run dev` | root | Start API and web dev servers together |
| `npm run build` | root | Build both workspaces |
| `npm start` | root | Run the API (production entry) |
| `npm run typecheck` | each workspace | Type-check the workspace |
| `npx tsx scripts/verify-levels.ts` | `server` | Runs every level's reference solution against its visible and hidden tests, in-process for JS and via a Python harness for Python. Current baseline: 428 test executions, 0 failures. |

The verify script needs `python3` and writes a temporary spec file under
`/tmp/opencode`.

## Contributing

HackEcho is a community project. Contributions of all kinds are welcome: new levels,
bug fixes, docs, design, and translations.

Before you start:

1. Read the existing code and match its conventions.
2. Run `npm run typecheck` in the workspace you changed.
3. If you change level content, run the verification script to make sure all tests
   still pass.

Please be friendly. The same community rules that apply on the platform apply here.

## Support

HackEcho is free, and the project runs on contributions. Every donation is processed
transparently through Hack Club Bank (HCB), the nonprofit fiscal sponsor that powers
hundreds of student-led projects.

Donate at https://hcb.hackclub.com/donations/start/hackecho

## License

Released under the MIT License. See the `LICENSE` file in the repository (the "Open
source under the MIT License" note in the footer points to the repository).
