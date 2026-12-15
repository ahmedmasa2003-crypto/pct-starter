# Setup — run PCT on a Windows computer

These steps install and run **PCT (Professional Certification Tracker)** on a Windows 10 or 11
computer that has never run it before. They take about 20–30 minutes, mostly for downloads.

You will start two programs, each in its own **Command Prompt** window:
- the **API server** (`server` folder), which uses a MySQL database;
- the **app** (`app` folder), which opens in the web browser.

The **project folder** is the folder that contains `app`, `server`, `docs` and this `SETUP.md`.

> Use **Command Prompt** (Start menu → type `cmd`), not PowerShell. On many computers PowerShell
> blocks `npm` with the message "running scripts is disabled on this system".

---

## 1. Install the required software

| Software | Where to get it | Notes |
|---|---|---|
| **Node.js 24 LTS** | https://nodejs.org → **Download Node.js (LTS)** → Windows Installer (`.msi`) | Keep the default options. npm is included. The project is tested with Node.js 24 (version 20 or newer works). |
| **MySQL Server 8 or newer** | https://dev.mysql.com/downloads/installer/ → **MySQL Installer for Windows** | Choose **Server only** (or **Full** to also get MySQL Workbench). Keep the defaults (port 3306, run as a Windows service). Write down the **root password** you choose. |
| A web browser | Edge or Chrome | Already on most computers |

After installing, open a **new** Command Prompt and check:

```bat
node -v
npm -v
```

`node -v` should print `v24...` (or at least `v20...`).

---

## 2. Unzip the project

1. Right-click `PCT-Submission.zip` → **Extract All...** → choose a folder, for example `C:\`
   → **Extract**.
2. You now have the project folder `C:\PCT-Submission` (with `app`, `server`, `docs` inside).

The commands below use `C:\PCT-Submission`. If you extracted somewhere else, use that folder
instead.

The package has no `node_modules` folders (step 4 downloads them) and no `.env` file with
passwords (step 4 creates one).

---

## 3. Create the database (one command)

The script `server\scripts\create-database.sql` creates the `pct` database and a MySQL user
`pct_app` that can use only that database. The server never connects as `root`.

In Command Prompt:

```bat
cd /d C:\PCT-Submission
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < server\scripts\create-database.sql
```

Type the MySQL **root** password when asked. No message means it worked.

- The folder name `MySQL Server 8.0` depends on the MySQL version you installed. Look in
  `C:\Program Files\MySQL\` and use the folder you find there (for example
  `MySQL Server 8.4`).
- **With MySQL Workbench instead:** connect to the local server as root → **File → Open SQL
  Script...** → choose `server\scripts\create-database.sql` → click the lightning-bolt
  (**Execute**) button.

---

## 4. Start the API server

```bat
cd /d C:\PCT-Submission\server
copy .env.example .env
npm install
npm run migrate
npm run seed
npm run dev
```

What these do:
- `copy .env.example .env` creates the settings file. It already matches the database from
  step 3, so there is nothing to edit for a local test.
- `npm install` downloads the libraries (about 1 minute). It may print warnings about
  "deprecated" packages or "vulnerabilities": these come from development and test tools, and
  can be ignored. Only an `ERR!` line means something went wrong.
- `npm run migrate` creates the 17 tables.
- `npm run seed` loads the certifications, roadmaps, courses and demo accounts.
- `npm run dev` starts the server. It prints `PCT API listening on http://localhost:4000`.

If Windows asks whether Node.js may use the network, click **Allow** (or **Cancel** — the app
on this same computer works either way).

**Check:** open http://localhost:4000/api/health in the browser. It must show `{"status":"ok"}`.

Keep this window open. Closing it (or pressing `Ctrl + C`) stops the server.

---

## 5. Start the app

Open a **second** Command Prompt window:

```bat
cd /d C:\PCT-Submission\app
npm install
npm run web
```

`npm install` takes 2–5 minutes the first time and may print the same kind of warnings as in
step 4. `npm run web` then prepares the app (about
one minute the first time) and opens it in the browser at http://localhost:8081. If the browser
does not open by itself, open that address yourself.

Log in with a demo account:

| Role | Email | Password |
|---|---|---|
| Student (new, empty dashboard) | `student@pct.test` | `Pct12345` |
| Student with progress and certificates | `demo.student4@demo-uni.test` | `Pct12345` |
| Admin | `admin@pct.test` | `Pct12345` |
| Client (university) | `client@pct.test` | `Pct12345` |

All demo accounts, and what each role can do, are in `docs\DEMO_ACCOUNTS.md`.

To stop, press `Ctrl + C` in each window (or close them). To run it again later, repeat only
`npm run dev` (in `server`) and `npm run web` (in `app`).

### On a phone (optional)

1. Install **Expo Go** from the Play Store / App Store.
2. The phone and the computer must be on the **same Wi-Fi**.
3. In the `app` folder run `npm run start` (instead of `npm run web`).
4. Scan the QR code shown in the Command Prompt with Expo Go (Android) or the Camera app (iPhone).
5. When Windows asks whether Node.js may use the network, choose **Allow** for private networks.

---

## 6. Run the checks (optional)

```bat
cd /d C:\PCT-Submission\server
npm test
npm run typecheck

cd /d C:\PCT-Submission\app
npx tsc --noEmit
npx expo lint
```

`npm test` runs the 143 automated API tests. They need neither MySQL nor the `.env` file.

---

## 7. Problems and fixes

| What you see | What to do |
|---|---|
| `'node' is not recognized` or `'npm' is not recognized` | Node.js is not installed, or the Command Prompt was opened before installing it. Install it (step 1) and open a **new** Command Prompt. |
| `The system cannot find the path specified` when running `mysql.exe` | The MySQL folder name is different. Look in `C:\Program Files\MySQL\` and use the right folder (step 3). |
| `Access denied for user 'root'@'localhost'` | Wrong MySQL root password in step 3. |
| `Invalid environment variables` when starting the server | `server\.env` is missing. Run `copy .env.example .env` in the `server` folder. |
| `Access denied for user 'pct_app'@'localhost'` | Step 3 was not done, or the password in `server\.env` was changed. Run step 3 again, and keep `DB_PASSWORD` as it is in `.env.example`. |
| `ECONNREFUSED ... 3306` | MySQL is not running. Press `Win + R`, type `services.msc`, find the service whose name starts with **MySQL**, right-click → **Start**. |
| `Unknown database 'pct'` | Step 3 was not done. |
| The app says "Network request failed" when logging in | The server is not running: start it (step 4) and keep its window open. |
| Port 4000 is already in use | Set another `PORT` in `server\.env`. Then create `app\.env` containing `EXPO_PUBLIC_API_URL=http://localhost:<your port>/api`, and restart both. |
| Port 8081 is already in use (Expo asks to use another port) | Answer **Yes**. Then add the new address (for example `http://localhost:8082`) to `CORS_ORIGIN` in `server\.env`, separated by a comma, and restart the server. |
| "Too many attempts. Please try again later." | The login limit (10 tries in 15 minutes) was reached. Wait, or restart the server. |

---

## 8. What is in the package

| Folder / file | Contents |
|---|---|
| `app\` | The Expo (React Native) app for web, Android and iOS |
| `server\` | The Node.js + Express API: source code (`src\`), automated tests (`src\__tests__\`), database migrations (`migrations\`), seed data and the database script (`scripts\`) |
| `docs\` | Specification, progress, decisions, tech stack, security, demo accounts, project summary, screens guide with screenshots, and the presentation |
| `README.md` | Project overview |
| `SETUP.md` | This guide |
| `package.json` | Used only by the online host (Railway) to build and start the API |

Not included on purpose:
- `node_modules` (`npm install` recreates it);
- `.env` files with real passwords;
- build output and caches.
