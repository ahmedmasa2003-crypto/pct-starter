# Progress

| Phase | Name | Status |
|---|---|---|
| 1 | Project setup | Done |
| 2 | Database + login API | **Done** — real MySQL database, migrations, full register/login/me |
| 3 | App shell, design, languages, login screens | Done |
| 4 | Catalogue + personal tracker | Done |
| 5 | Dashboard + roadmaps | Done |
| 6 | Success Blueprints + profile | Done |
| 7 | Admin panel | Done |
| 8 | Client portal + reports | Done (CSV/PDF export is currently simulated — see note below) |
| 9 | Testing, security, polish | Not started |
| 10 | Deploy + Android APK | Not started |

## The app now talks to a real server

Every screen built earlier against fake data (see "How the demo was built" below) now calls the
real API in `server/`, which reads and writes a real MySQL database:

- Login is real: typing the actual seeded demo accounts (`admin@pct.test`, `student@pct.test`,
  `client@pct.test`, password `Pct12345`) or any other real email/password is checked against
  the real database. The old one-tap demo buttons were removed once the real backend was
  connected — see `docs/DECISIONS.md`.
- Every action a student takes (add a certification, change its status, save a roadmap, edit
  their profile) is saved for real and is still there after closing and reopening the app.
- Admin changes (add/edit/delete certifications, roadmap steps, users, Success Blueprints) and
  client views (student progress, scoped to their own institution) all come from the real
  database.
- `app/src/mock/api/` still holds the functions the screens call — they now call the real server
  instead of local arrays — see `docs/DECISIONS.md` for why the functions were designed this way
  from the start (so this swap needed zero changes to any screen).
- Not yet real: `GET /client/reports/:type` returns a simulated success response instead of a
  real CSV/PDF file. Real file generation is a follow-up.

## How the demo was built (Phases 3–8, mock-data stage)

Before the real database was ready, every screen in `PROJECT_SPEC.md` was built and verified
against realistic fake data first, so Ahmed had something to show his supervisor immediately:

- Fake login: any email + password combination logged in, plus 3 one-tap demo buttons.
- All fake data lived in `app/src/mock/`, behind functions already shaped like the real API
  (same field names the real API returns) — so screens never needed to change when the real
  server was connected.
- Arabic + English with right-to-left layout, green/white design — unchanged, still in place.

## How to run

**API server** (from `server/`) — needs MySQL running and `server/.env` set up once, see
README.md "Setting up the database":
```powershell
npm install
npm run migrate
npm run seed
npm run dev
```
Open `http://localhost:4000/api/health` in a browser — it should show `{"status":"ok"}`.

**App** (from `app/`), with the server above already running:
```powershell
npm install
npm run web
```
Opens the app in a browser. Log in by typing `student@pct.test` / `Pct12345` (or
`admin@pct.test` / `client@pct.test`, same password). For a phone, run `npm run start` and
scan the QR code with the **Expo Go** app.

## Phase 1 notes

- Git repository initialised.
- `app/` — Expo Router + TypeScript app scaffold (SDK 57, upgraded to SDK 58 later), default template, renamed to
  "PCT — Certification Tracker". Typecheck and lint are clean; a static web build was verified.
- `server/` — Express + TypeScript API with: environment variable validation (`zod`), `helmet`,
  `cors`, and a first route `GET /api/health` with a passing Jest + Supertest test.
- No database or auth logic yet — that starts in Phase 2.
