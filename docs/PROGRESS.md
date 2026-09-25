# Progress

| Phase | Name | Status |
|---|---|---|
| 1 | Project setup | Done |
| 2 | Database + login API | Not started |
| 3 | App shell, design, languages, login screens | Not started |
| 4 | Catalogue + personal tracker | Not started |
| 5 | Dashboard + roadmaps | Not started |
| 6 | Success Blueprints + profile | Not started |
| 7 | Admin panel | Not started |
| 8 | Client portal + reports | Not started |
| 9 | Testing, security, polish | Not started |
| 10 | Deploy + Android APK | Not started |

## How to run

**API server** (from `server/`):
```powershell
npm install
copy .env.example .env
npm run dev
```
Open `http://localhost:4000/api/health` in a browser — it should show `{"status":"ok"}`.

**App** (from `app/`):
```powershell
npm install
npm run web
```
Opens the app in a browser. For a phone, run `npm run start` and scan the QR code with the
**Expo Go** app.

## Phase 1 notes

- Git repository initialised.
- `app/` — Expo Router + TypeScript app scaffold (SDK 57), default template, renamed to
  "PCT — Certification Tracker". Typecheck and lint are clean; a static web build was verified.
- `server/` — Express + TypeScript API with: environment variable validation (`zod`), `helmet`,
  `cors`, and a first route `GET /api/health` with a passing Jest + Supertest test.
- No database or auth logic yet — that starts in Phase 2.
