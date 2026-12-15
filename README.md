# PCT — Professional Certification Tracker

Helps Computer Science students plan and track professional certifications (AWS, Cisco,
CompTIA, Microsoft, Google...). See `docs/PROJECT_SPEC.md` for the full specification and
`docs/PROGRESS.md` for what is built so far.

> **Received this project as a ZIP file?** Start with **`SETUP.md`**. It explains, step by step,
> how to install and run the project on a Windows computer with MySQL.

## Project layout

```
app/      Expo (React Native) app — Android, iOS and Web, one codebase
server/   Node.js + Express + TypeScript REST API
docs/     Specification, progress, decisions, plain-English explanations
```

## Requirements

- Node.js 20 or newer (tested with Node 24)
- MySQL 8 — the app needs the API server running against a real database (see below)
- Git

## For teammates: quick start

The repository is private. When `git clone` asks you to sign in, use the team's GitHub account.

**First time on your computer** (Windows PowerShell):

1. Install Node.js (LTS), MySQL 8 (with MySQL Workbench) and Git.
2. Download the project:
   ```powershell
   git clone https://github.com/ahmedmasa2003-crypto/pct-starter.git
   cd pct-starter
   ```
3. Create the database and its user: follow **"Setting up the database"** below (steps 1–8).
4. Set up and start the server:
   ```powershell
   cd server
   npm install
   copy .env.example .env
   ```
   Open `server\.env` in Notepad. Set `DB_PASSWORD` to the `pct_app` password from step 3, and
   set `JWT_SECRET` to any long random text. Then:
   ```powershell
   npm run migrate
   npm run seed
   npm run dev
   ```
5. In a **second** PowerShell window, start the app:
   ```powershell
   cd pct-starter\app
   npm install
   npm run web
   ```
6. Log in with `student@pct.test` / `Pct12345` (or `admin@pct.test` / `client@pct.test`).

**Every time you pull new changes** (`git pull`), run this once before starting:
```powershell
cd server
npm install
npm run migrate
npm run seed
cd ..\app
npm install
```
`npm run migrate` adds any new database tables or columns. `npm run seed` refreshes the
catalogue and resets the 12 demo students' progress, so everyone sees the same demo data.

Each person has their **own** database, so data you add (and certificate verification codes)
exists only on your computer. To find a real code to test **Verify certificate**, log in as
`admin@pct.test` → **Users** → **View progress** on a demo student with a completed course.

## Setting up the database (one-time, do this yourself)

The server needs its own MySQL user — not `root` — so open **MySQL Workbench** (installed
alongside MySQL Server) and do this once:

1. Open MySQL Workbench and connect to your local MySQL instance (enter the root password you
   set when you installed MySQL).
2. In the **SCHEMAS** panel on the left, right-click the empty area → **Create Schema...** →
   name it `pct` → **Apply** → **Apply** → **Finish**.
3. In the top menu: **Server → Users and Privileges**.
4. Click **Add Account** at the bottom.
5. **Login Name:** `pct_app`. **Limit to Hosts Matching:** `localhost`.
6. Type a password for this new user (twice) — pick something you'll remember, or save it in a
   password manager. This is not your MySQL root password.
7. Click the **Schema Privileges** tab → **Add Entry...** → select the `pct` schema → check
   **Select ALL** → **Apply**.
8. Click **Apply** again at the bottom to save the new user.
9. Open `server/.env` in Notepad (create it from `.env.example` first if it doesn't exist yet)
   and set `DB_PASSWORD` to the password you just chose. Leave everything else as it is.

Then load the database structure and demo data:

```powershell
cd server
npm run migrate
npm run seed
```

`npm run seed` prints 3 demo accounts you can log in with (`admin@pct.test`, `student@pct.test`,
`client@pct.test`) and their shared password.

## Running the API server

```powershell
cd server
npm install
copy .env.example .env
npm run dev
```

The API starts at `http://localhost:4000`. Check it works by opening
`http://localhost:4000/api/health` in a browser — it should show `{"status":"ok"}`.

Try logging in as a demo user:

```powershell
curl -X POST http://localhost:4000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"student@pct.test\",\"password\":\"Pct12345\"}"
```

Run the server's automated tests (these need neither MySQL nor a `.env` file — they use fakes
for the database and fixed test settings from `server/jest.env.js`):

```powershell
cd server
npm test
```

## Running the app

With the API server already running (see above):

```powershell
cd app
npm install
npm run web
```

This opens the app in your browser. Log in with `student@pct.test` / `Pct12345` (swap in
`admin@pct.test` or `client@pct.test` for the other roles — same password). See
`docs/DEMO_ACCOUNTS.md` for the full list of seeded test accounts.

### Running on a real phone (Expo Go)

1. Make sure your phone and your computer are on the **same Wi-Fi network**.
2. Run `npm run start` (plain, **not** `--tunnel` — tunnel mode would not reach the API server
   on your computer).
3. Open the **Expo Go** app on your phone (install it from the Play Store / App Store first)
   and scan the QR code that appears in the terminal.
4. The app finds the API automatically — no setup needed. If it still shows "Network request
   failed", check:
   - Your phone and computer are really on the same Wi-Fi (not phone on mobile data).
   - Windows Firewall is not blocking Node — the first time the server runs, Windows may show
     a popup asking to allow network access; choose **Allow**. If you missed it, open
     **Windows Defender Firewall → Allow an app through firewall** and make sure "Node.js" is
     checked for **Private** networks.

## Documentation

- `SETUP.md` — install and run the project on a new Windows computer (from the submission ZIP)
- `docs/TECH_STACK.md` — every framework, library and tool, with versions
- `docs/SECURITY.md` — security measures, where they live, the tests that prove them, and known gaps
- `docs/PROJECT_SPEC.md` — what the app must do (source of truth)
- `docs/PROGRESS.md` — which phases are done, and how to run each part
- `docs/DECISIONS.md` — technical decisions made along the way, and why
- `docs/EXPLAINED.md` — what was built, explained in simple English for the team
- `docs/DEMO_ACCOUNTS.md` — every demo login (all use the password `Pct12345`)

**For the discussion (English + Arabic, Markdown + PDF):**

- `docs/PROJECT_SUMMARY_EN/AR` — the project, the tools we used, and why
- `docs/SCREENS_GUIDE_EN/AR` — every main screen with a screenshot and a short explanation
  (images in `docs/screenshots/`)
- `docs/PCT_Presentation.pptx` — the defence slides

**Team-only rehearsal notes** (kept in the repository, left out of the submission ZIP by
`.gitattributes`): `docs/DISCUSSION_QA_EN/AR` and `docs/DEFENSE_PREP`.
