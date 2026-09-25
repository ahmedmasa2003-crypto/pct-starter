# Progress

| Phase | Name | Status |
|---|---|---|
| 1 | Project setup | Done |
| 2 | Database + login API | Code written (schema, migrations, register/login/me), **paused** — no MySQL is wired up yet, see "Demo Mode" below |
| Demo | Demo Mode — fake login + mock data for all screens | Done |
| 3 | App shell, design, languages, login screens | Superseded by Demo Mode for now |
| 4 | Catalogue + personal tracker | Superseded by Demo Mode for now |
| 5 | Dashboard + roadmaps | Superseded by Demo Mode for now |
| 6 | Success Blueprints + profile | Superseded by Demo Mode for now |
| 7 | Admin panel | Superseded by Demo Mode for now |
| 8 | Client portal + reports | Superseded by Demo Mode for now |
| 9 | Testing, security, polish | Not started |
| 10 | Deploy + Android APK | Not started |

## Demo Mode (current focus)

Ahmed needs something to show his supervisor before the real database and API are finished.
Instead of doing Phases 3–8 against a live server, we are building every screen in the app
against realistic **fake data** first:

- Fake login: any email + password combination logs in, plus 3 one-tap demo buttons
  (student / admin / client).
- All fake data lives in `app/src/mock/`, behind functions shaped like the future real API
  (same field names as `docs/PROJECT_SPEC.md`'s database section) — so screens can be pointed at
  the real server later by changing only the mock layer, not the screens.
- Arabic + English with right-to-left layout, green/white design.
- The `server/` code from Phase 2 is untouched and will be finished later — it is simply not
  connected to the app while in Demo Mode.

**Every screen in `PROJECT_SPEC.md` is built:**
- Login (any email/password, or one-tap Student/Admin/Client demo buttons) and Register.
- Student: Dashboard with a personal tracker (add/change status/remove), Catalogue with
  search/filters and a certification detail page, Roadmaps (domain tabs, steps, save), Success
  Blueprints (list + detail), Profile (edit/language/log out).
- Admin: Dashboard, certification management, roadmap step management, user management
  (search/suspend/activate/reset password/delete), blueprint management (create/publish/delete).
- Client: Dashboard with a completions chart, student progress table with a read-only detail
  view, report exports (CSV/PDF, simulated), settings (join code).

Try it: log in with any of the 3 demo buttons on the login screen.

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
