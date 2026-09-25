# PCT — Professional Certification Tracker

Helps Computer Science students plan and track professional certifications (AWS, Cisco,
CompTIA, Microsoft, Google...). See `docs/PROJECT_SPEC.md` for the full specification and
`docs/PROGRESS.md` for what is built so far.

## Project layout

```
app/      Expo (React Native) app — Android, iOS and Web, one codebase
server/   Node.js + Express + TypeScript REST API
docs/     Specification, progress, decisions, plain-English explanations
```

## Requirements

- Node.js 20 or newer (tested with Node 24)
- MySQL 8 (only needed starting Phase 2 — the database)

## Running the API server

```powershell
cd server
npm install
copy .env.example .env
npm run dev
```

The API starts at `http://localhost:4000`. Check it works by opening
`http://localhost:4000/api/health` in a browser — it should show `{"status":"ok"}`.

Run the server's automated tests:

```powershell
cd server
npm test
```

## Running the app

```powershell
cd app
npm install
npm run web
```

This opens the app in your browser. To run on a phone, install the **Expo Go** app from the
Play Store / App Store, run `npm run start` instead, and scan the QR code that appears.

## Documentation

- `docs/PROJECT_SPEC.md` — what the app must do (source of truth)
- `docs/PROGRESS.md` — which phases are done, and how to run each part
- `docs/DECISIONS.md` — technical decisions made along the way, and why
- `docs/EXPLAINED.md` — what was built, explained in simple English for the team
