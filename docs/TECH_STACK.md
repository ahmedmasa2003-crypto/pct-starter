# Tech Stack

Every framework, library and tool used by PCT (Professional Certification Tracker).

The version numbers are the exact installed versions (`npm ls`). The ranges in
`app/package.json` and `server/package.json` (`^` / `~`) let npm install newer compatible patch
releases.

---

## 1. Frontend — `app/`

One codebase for **Android, iOS and the web**, written in TypeScript.

### Used directly in our code

| Library | Version | What it does in PCT |
|---|---|---|
| Expo (SDK 58) | 58.0.20 | Toolkit and build system around React Native; runs the app on web, Android and iOS |
| React Native | 0.88.0 | UI components (`View`, `Text`, `Pressable`...) that become native screens on phones |
| React / React DOM | 19.3.0 | Component model; React DOM renders the web version |
| React Native Web | 0.21.4 | Turns React Native components into HTML for the web build |
| Expo Router | 58.0.27 | File-based navigation: every file in `app/src/app/` is a screen; one route group per role (`(auth)`, `(student)`, `(admin)`, `(client)`) |
| i18next | 26.4.2 | Translation engine; all text lives in `app/src/i18n/locales/en.json` and `ar.json` |
| react-i18next | 17.0.15 | Connects i18next to React (`useTranslation()`), switches English / Arabic with right-to-left layout |
| @react-native-async-storage/async-storage | 2.2.0 | Keeps the login token and user on the device so the user stays logged in |
| expo-image | 58.0.17 | Fast image display (animated logo, video thumbnails) |
| expo-symbols | 58.0.4 | Icons |
| expo-web-browser | 58.0.7 | Opens outside links (official exam pages, YouTube lesson videos) in the browser |
| expo-constants | 58.0.13 | Reads the dev server address so a phone on the same Wi-Fi finds the API |
| expo-splash-screen | 58.0.11 | Start-up screen while the app loads |
| react-native-reanimated / react-native-worklets | 4.7.1 / 0.13.0 | Smooth animations |
| react-native-safe-area-context | 5.10.1 | Keeps content clear of the phone notch and home bar |

### Required by Expo or Expo Router (no direct import in our code)

| Library | Version | Why it is installed |
|---|---|---|
| react-native-screens | 4.30.0 | Native screen containers used by Expo Router |
| react-native-gesture-handler | 3.3.0 | Touch gestures used by the navigation library |
| expo-font | 58.0.10 | Loads the icon fonts (config plugin in `app.json`) |
| expo-status-bar | 58.0.4 | Status bar styling (config plugin in `app.json`) |
| expo-linking | 58.0.14 | Deep links (`pct://`), used by Expo Router |
| expo-system-ui | 58.0.6 | Applies light/dark system UI on Android (`userInterfaceStyle`) |
| expo-device, expo-glass-effect, @expo/ui | 58.0.5 / 58.0.5 / 58.0.24 | Installed by the Expo project template; not used by PCT screens |

---

## 2. Backend — `server/`

A REST API written in TypeScript.

| Library | Version | What it does in PCT |
|---|---|---|
| Node.js | 20 or newer (developed on 24.21.0) | JavaScript runtime for the server |
| Express | 5.2.1 | Web framework: routes, middleware, JSON responses |
| TypeScript | 6.0.3 | Typed JavaScript, compiled to `server/dist/` for production |
| zod | 4.6.5 | Validates every request body and the `.env` settings |
| jsonwebtoken | 9.0.3 | Creates and checks login tokens (JWT, valid 24 hours) |
| bcryptjs | 3.0.3 | Hashes passwords (bcrypt algorithm, 10 salt rounds) |
| helmet | 8.3.0 | Adds HTTP security headers |
| cors | 2.8.6 | Allows only the approved web addresses to call the API |
| express-rate-limit | 8.7.0 | Limits login/register and public certificate checks per IP |
| dotenv | 18.0.3 | Loads settings and secrets from `server/.env` |
| pdfkit | 0.15.2 | Generates the downloadable PDF completion certificate |

Code structure: `routes/` → `controllers/` → `repositories/` (all SQL lives in repositories),
with `schemas/` (zod), `middleware/auth.ts` (login and role checks) and `utils/` (JWT,
passwords, certificates, course locking rules).

---

## 3. Database

| Item | Version / detail | Notes |
|---|---|---|
| MySQL | MySQL 8 or newer (the development computer runs MySQL Community Server 26.7.0) | Relational database, InnoDB tables, `utf8mb4` text for Arabic |
| mysql2 | 3.24.4 | MySQL driver for Node.js; one shared connection pool; every query uses `?` placeholders |
| Migrations | 27 numbered `.sql` files in `server/migrations/` | Applied in order by `server/scripts/migrate.ts`; a `schema_migrations` table records which ones already ran |
| Seed script | `server/scripts/seed.ts` | Loads 6 domains, 30 certifications, roadmaps, blueprints, 3 full courses and the demo accounts |

**17 application tables:** `institutions`, `users`, `domains`, `certifications`, `user_certs`,
`roadmaps`, `roadmap_steps`, `saved_roadmaps`, `blueprints`, `blueprint_certs`, `cert_topics`,
`user_cert_topics`, `quiz_questions`, `quiz_attempts`, `course_chapters`, `course_lessons`,
`user_lesson_progress` (plus the `schema_migrations` bookkeeping table).

---

## 4. Testing

| Tool | Version | Use |
|---|---|---|
| Jest | 30.5.2 | Test runner for the server |
| ts-jest | 29.4.13 | Lets Jest run TypeScript tests directly |
| Supertest | 7.3.0 | Sends real HTTP requests to the Express app inside the tests |
| @types/jest, @types/supertest | 30.0.0 / 7.2.1 | Type definitions for the tests |

Tests live in `server/src/__tests__/` (one file per API area) and `server/src/utils/__tests__/`.
They replace the database with fakes (Jest mocks), and use fixed test settings from
`server/jest.env.js`, so they run without MySQL and without a `.env` file. Run them with
`npm test` in `server/`.

The app has no automated tests. It is checked with the TypeScript compiler (`npx tsc --noEmit`)
and ESLint (`npx expo lint`).

---

## 5. Development tools

| Tool | Version | Use |
|---|---|---|
| npm | 11.19.0 | Installs packages, runs scripts |
| tsx | 4.23.15 | Runs the server in development with automatic restart (`npm run dev`) and runs the migrate/seed scripts |
| ESLint + eslint-config-expo | 9.39.5 / 58.0.4 | Code style and error checks for the app |
| Expo CLI | bundled with `expo` | Dev server (`npx expo start`), web export (`npx expo export --platform web`) |
| Expo Go | phone app | Opens the development app on a real phone by scanning a QR code |
| Git + GitHub | — | Version control (private repository) |
| Visual Studio Code | — | Editor; `app/.vscode/extensions.json` recommends the Expo Tools extension |
| MySQL command line / MySQL Workbench | — | Creating the database and user, looking at data |
| @types/* packages | see `server/package.json` | Type definitions for Node, Express, bcryptjs, cors, jsonwebtoken, pdfkit, React |

---

## 6. Hosting and deployment

| Service | What runs there | How |
|---|---|---|
| Railway | The API and the online MySQL database | The root `package.json` builds `server/`; on start it runs the migrations, then the API |
| Vercel | The web version of the app (static files) | `npm run deploy:web` in `app/` exports the web build and uploads it (`app/vercel.json`, `app/scripts/prepare-web-deploy.js`) |
| EAS Build (Expo) | Android APK | Planned, not built yet (there is no `eas.json` in the project) |
