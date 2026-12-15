# Setup — run PCT on a new Windows computer

These steps install and run **PCT (Professional Certification Tracker)** on a Windows 10 or 11
computer that has never run it before. They take about 20–30 minutes, mostly for downloads.

You will start two programs:
- the **API server** (`server/`), which talks to a MySQL database;
- the **app** (`app/`), which opens in the web browser.

The **project folder** is the folder that contains `app`, `server`, `docs` and this `SETUP.md`.

---

## 1. Install the required software

| Software | Where to get it | Notes |
|---|---|---|
| **Node.js 20 or newer (LTS)** | https://nodejs.org → download the **LTS** Windows Installer (`.msi`) | Keep the default options. npm is included. |
| **MySQL Server 8 or newer** | https://dev.mysql.com/downloads/installer/ → **MySQL Installer for Windows** | Choose **Server only**, or **Full** if you also want MySQL Workbench. Write down the **root password** you choose during setup. |
| A web browser | Edge or Chrome | Already on most computers |
| *(optional)* Expo Go | Play Store / App Store on your phone | Only needed to open the app on a phone |

After installing, open **PowerShell** (Start menu → type `PowerShell`) and check:

```powershell
node -v      # should print v20.x or newer
npm -v
```

Make sure MySQL is running: press `Win + R`, type `services.msc`, find **MySQL80** (or a
similar name starting with `MySQL`), and check that its status is **Running**. If it is not,
right-click it and choose **Start**.

---

## 2. Unzip the project

1. Right-click `PCT-Submission.zip` → **Extract All...** → choose a simple place, e.g. `C:\`
   → **Extract**.
2. You now have the project folder `C:\PCT-Submission` (with `app`, `server`, `docs` inside).

The ZIP does not contain `node_modules` (downloaded in step 4) or any `.env` files with
passwords (you create one in step 4).

---

## 3. Create the database and its user

The server uses its own MySQL user (`pct_app`), not `root`. Do **one** of the two options.

### Option A — MySQL command line

Open PowerShell and start the MySQL client. The folder name depends on your MySQL version;
look in `C:\Program Files\MySQL\` to find it:

```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p
```

Type your **root** password. Then paste these lines. Replace `ChooseAPassword123` with a
password of your own, and remember it:

```sql
CREATE DATABASE pct CHARACTER SET utf8mb4;
CREATE USER 'pct_app'@'localhost' IDENTIFIED BY 'ChooseAPassword123';
GRANT ALL PRIVILEGES ON pct.* TO 'pct_app'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### Option B — MySQL Workbench (clicks only)

1. Open MySQL Workbench and connect to the local instance with the root password.
2. In **SCHEMAS** (left panel), right-click → **Create Schema...** → name `pct` → **Apply** →
   **Apply** → **Finish**.
3. Menu **Server → Users and Privileges** → **Add Account**.
4. **Login Name:** `pct_app`, **Limit to Hosts Matching:** `localhost`, and type a password
   twice.
5. Tab **Schema Privileges** → **Add Entry...** → select schema `pct` → **Select ALL** →
   **Apply**.

---

## 4. Set up and start the API server

In PowerShell (replace the path if you unzipped somewhere else):

```powershell
cd C:\PCT-Submission\server
npm install
copy .env.example .env
notepad .env
```

In Notepad, change two lines and save:

- `DB_PASSWORD=` → the `pct_app` password from step 3.
- `JWT_SECRET=` → a long random text. To make one, run this in PowerShell and paste the result:
  ```powershell
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```

Leave the other lines as they are. Then create the tables, load the demo data and start the
server:

```powershell
npm run migrate   # creates the 17 tables (27 migration files)
npm run seed      # loads certifications, roadmaps, courses and the demo accounts
npm run dev       # starts the API on http://localhost:4000
```

**Check it works:** open http://localhost:4000/api/health in the browser. It must show
`{"status":"ok"}`.

Leave this PowerShell window open. The server stops when you close it (or press `Ctrl + C`).

---

## 5. Start the app

Open a **second** PowerShell window:

```powershell
cd C:\PCT-Submission\app
npm install
npm run web
```

The app opens at http://localhost:8081. Log in with a demo account:

| Role | Email | Password |
|---|---|---|
| Student | `student@pct.test` | `Pct12345` |
| Admin | `admin@pct.test` | `Pct12345` |
| Client (university) | `client@pct.test` | `Pct12345` |

All demo accounts are listed in `docs/DEMO_ACCOUNTS.md`.

### On a phone (optional)

1. The phone and the computer must be on the **same Wi-Fi**.
2. In the `app` folder run `npm run start` (not `--tunnel`).
3. Open **Expo Go** on the phone and scan the QR code shown in PowerShell.
4. The first time the server runs, Windows may ask whether to allow Node.js on the network:
   choose **Allow** (Private networks).

---

## 6. Run the checks (optional)

```powershell
cd C:\PCT-Submission\server
npm test            # 143 automated API tests; they need neither MySQL nor a .env file
npm run typecheck   # TypeScript check of the server

cd C:\PCT-Submission\app
npx tsc --noEmit    # TypeScript check of the app
npx expo lint       # code style check
```

---

## 7. Problems and fixes

| What you see | What to do |
|---|---|
| `Invalid environment variables` when starting the server | `server\.env` is missing or incomplete. Repeat step 4. `JWT_SECRET` must be at least 16 characters. |
| `Access denied for user 'pct_app'@'localhost'` | The password in `server\.env` is not the one you gave `pct_app` in step 3. |
| `ECONNREFUSED ... 3306` | MySQL is not running. Start it in `services.msc` (step 1). |
| `Unknown database 'pct'` | The database was not created. Repeat step 3. |
| `npm` "running scripts is disabled on this system" | Use **Command Prompt** (`cmd`) instead of PowerShell for the npm commands. |
| The app says "Network request failed" when logging in | The server is not running (step 4). Or the app was opened at an address other than `http://localhost:8081`: add that address to `CORS_ORIGIN` in `server\.env` and restart the server. |
| Port 4000 is already in use | Set another `PORT` in `server\.env`. Then create `app\.env` containing `EXPO_PUBLIC_API_URL=http://localhost:<your port>/api`, and restart both. |
| "Too many attempts. Please try again later." | The login limit (10 tries in 15 minutes) was reached. Wait, or restart the server. |
| `mysql: Unknown OS character set 'cp720'` | Only a warning from the MySQL command line on Arabic Windows. It can be ignored. |

---

## 8. What is in the package

| Folder / file | Contents |
|---|---|
| `app/` | The Expo (React Native) app for web, Android and iOS |
| `server/` | The Node.js + Express API, database migrations (`migrations/`), seed data (`scripts/`) and tests (`src/__tests__/`) |
| `docs/` | Specification, progress, decisions, tech stack, security, demo accounts, discussion guides and screenshots |
| `README.md` | Project overview |
| `package.json` (root) | Used only by the online host (Railway) to build and start the API |

**Not included on purpose:**
- `node_modules` (`npm install` recreates it);
- `.env` files with real passwords (create them from `.env.example`);
- build output and caches;
- the git history.
