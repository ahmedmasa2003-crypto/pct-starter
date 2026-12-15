# Security

This document lists the security measures that are actually in PCT. For each one it gives the
file where it lives and the automated tests that prove it. The last section lists what is
**not** implemented yet.

Server paths are relative to `server/src/`. App paths are relative to `app/src/`.
Run the tests with `npm test` in `server/`.

---

## 1. Passwords

| Measure | Where | Proven by |
|---|---|---|
| Passwords are hashed with **bcrypt** (10 salt rounds), never stored in plain text | `utils/password.ts` | `utils/__tests__/password.test.ts`: all 3 tests (hash verifies, wrong password rejected, plain password not inside the hash) |
| The password hash is never sent back by the API (`toPublicUser`) | `controllers/auth.controller.ts`, `controllers/me.controller.ts` | `auth.test.ts` "creates a new user and never returns the password hash"; `me.test.ts` "updates the profile and never returns the password hash" |
| Minimum length of 8 characters | `schemas/auth.schema.ts`, `schemas/me.schema.ts` | `auth.test.ts` "rejects a password shorter than 8 characters" |
| Changing a password requires the current password | `controllers/me.controller.ts` (`PATCH /api/me/password`) | `me.test.ts` "rejects the wrong current password", "changes the password when the current one is correct" |

## 2. Login and tokens (authentication)

| Measure | Where | Proven by |
|---|---|---|
| After login the server issues a signed **JWT** that expires after **24 hours** | `utils/jwt.ts`, `config/env.ts` (`JWT_EXPIRES_IN=24h`) | `utils/__tests__/jwt.test.ts` "round-trips a payload through sign and verify"; `auth.test.ts` "returns a token for correct credentials" |
| A changed (tampered) token is rejected | `utils/jwt.ts`, `middleware/auth.ts` (`authenticate`) | `jwt.test.ts` "throws when verifying a tampered token" |
| Every API route needs a valid token, except health, login, register and public certificate verification | `middleware/auth.ts`, applied in each file in `routes/` | `auth.test.ts` "rejects requests without a token"; "requires authentication" tests in `catalogue.test.ts`, `roadmap.test.ts`, `blueprint.test.ts`, `me.test.ts`, `course.test.ts`, `certificate.test.ts`; `admin.test.ts` "rejects an unauthenticated request" |
| The same error for a wrong password and an unknown email ("Email or password is incorrect") | `controllers/auth.controller.ts` | `auth.test.ts` "gives the same generic error for a wrong password as for an unknown email" |
| Suspended accounts cannot log in | `controllers/auth.controller.ts` | `auth.test.ts` "rejects a suspended account even with the correct password" |
| The JWT secret must be at least 16 characters, or the server refuses to start | `config/env.ts` | Checked at every start-up (no separate test) |
| The app clears the stored session when the server answers 401 to a logged-in request | `app/src/api/client.ts`, `app/src/context/auth-context.tsx` | Manual testing (the app has no automated tests) |

## 3. Roles and data access (authorisation)

| Measure | Where | Proven by |
|---|---|---|
| Admin routes accept only the `admin` role | `middleware/auth.ts` (`requireRole`), `routes/admin.ts` | `admin.test.ts` "blocks a student from any /api/admin route", "blocks a student" |
| Client routes accept only the `client` role | `routes/client.ts` | `client.test.ts` "blocks a student from any /api/client route", "blocks a student from the client reviews" |
| A client sees **only its own institution's** students; other students answer 404 (not revealed) | `controllers/scope.ts` | `client.test.ts` "only returns students belonging to the caller's own institution", "returns 404 for a student from a different institution", "returns 404 for another institution's student", "rejects a client account with no institution" |
| A client cannot approve or reject another institution's course | `controllers/review.controller.ts` + `controllers/scope.ts` | `client.test.ts` "cannot approve a proof from another institution's student", "cannot reject a proof from another institution's student" |
| A student cannot approve their own course | `routes/admin.ts` (admin only) | `admin.test.ts` "blocks a student from approving their own proof" |
| Students cannot set a certification's status by hand; *Completed* only comes from an approval | `controllers/me.controller.ts`, `controllers/progress.controller.ts` | `me.test.ts` "no longer exists, so students cannot set a status by hand", "never marks a cert completed by itself", "a quiz topic cannot be ticked by hand", "locks the checklist while proof is being reviewed" |
| Each approval records who approved it | `controllers/review.controller.ts` | `admin.test.ts` "approves a pending proof and records the reviewer"; `client.test.ts` "approves a proof from its own student, recording the client as reviewer" |
| Students see only **published** Success Blueprints | `controllers/blueprint.controller.ts` | `blueprint.test.ts` "only requests published blueprints" |

## 4. Input validation

| Measure | Where | Proven by |
|---|---|---|
| Every request body is checked with **zod** schemas before use; bad input gets `400` | `schemas/*.ts`, `safeParse` in the controllers | `auth.test.ts` (short password, invalid join code); `admin.test.ts` "rejects an invalid exam URL", "requires a reason to reject", "rejects reordering past the first step"; `me.test.ts` "rejects a body without a boolean", "rejects a malformed submission", "rejects an invalid institution join code" |
| Duplicate emails are refused | `controllers/auth.controller.ts`, `controllers/admin.controller.ts` | `auth.test.ts` "rejects an email that is already registered"; `admin.test.ts` "rejects creating a user with an email already in use" |
| All settings in `.env` are validated at start-up | `config/env.ts` | Checked at every start-up |

## 5. Database (SQL injection)

| Measure | Where | Proven by |
|---|---|---|
| Every query uses `?` placeholders (parameterised queries with `mysql2`). User input is never pasted into SQL text. Dynamic `WHERE` parts are built only from fixed strings in the code. | `repositories/*.ts` | Code review. The automated tests replace the database with fakes, so no test runs real SQL. |
| The server uses its own MySQL user (`pct_app`) with rights only on the `pct` database, not `root` (local setup) | `server/scripts/create-database.sql`, `SETUP.md` | Setup instructions |

## 6. Abuse protection

| Measure | Where | Proven by |
|---|---|---|
| Login and register: at most **10 attempts per 15 minutes** per IP address | `routes/auth.ts` (`express-rate-limit`) | No automated test (checked by hand) |
| Public certificate verification: at most **60 requests per 15 minutes** per IP | `routes/verify.ts` | No automated test |
| Correct client IP behind the hosting proxy (`trust proxy`), so the limits count real users | `app.ts` | No automated test |

## 7. HTTP security

| Measure | Where | Proven by |
|---|---|---|
| **helmet** adds security headers: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options`, `Content-Security-Policy`, `Referrer-Policy` and others | `app.ts` | Seen in the live API's responses; no automated test |
| **CORS** allows only the web addresses listed in `CORS_ORIGIN`. Private Wi-Fi addresses are also allowed, but only in development | `app.ts` (`buildCorsOriginCheck`) | No automated test |
| HTTPS for the online version | Provided by Railway (API) and Vercel (web) | Hosting configuration |

## 8. Course and certificate integrity

| Measure | Where | Proven by |
|---|---|---|
| Lessons and chapters unlock in order, checked on the **server** (calling the API directly cannot skip ahead) | `utils/course-gating.ts`, `controllers/course.controller.ts` | `course.test.ts` "refuses a locked lesson (403)...", "refuses a lesson of a locked chapter", "refuses to complete a locked lesson (cannot skip ahead)", and the 5 gating rule tests |
| Quizzes are graded on the server; the correct answers are never sent before submission | `controllers/me.controller.ts`, `controllers/course.controller.ts` | `me.test.ts` "GET quiz never sends the correct answers", "refuses to grade a locked quiz (even if the app is bypassed)"; `course.test.ts` "never sends quiz answers", the 70% pass-mark tests |
| A video lesson completes only at 90% watched; slides only when the last slide is reached | `controllers/course.controller.ts` | `course.test.ts` "refuses a video reported below 90% watched", "requires the last slide to be reached" |
| Certificate codes (`PCT-XXXXX-XXXXX`) come from a secure random source (`crypto.randomInt`, about 49 bits) | `utils/verification-code.ts` | `certificate.test.ts` "look like PCT-XXXXX-XXXXX and are different every time" |
| A certificate exists only after the course is approved | `controllers/certificate.controller.ts` | `certificate.test.ts` "has no certificate before the course is approved" |
| Public verification shows the name and certification but **never the email**; malformed codes are refused before any database call | `controllers/certificate.controller.ts` | `certificate.test.ts` "confirms a valid code without login, and never reveals the email", "rejects a badly formed code without touching the database" |
| Names are escaped before they go into the SVG certificate image | `utils/certificate-svg.ts` (`escapeXml`) | `certificate.test.ts` "escapes names so they cannot inject code into the image" |

## 9. Secrets and logging

| Measure | Where | Proven by |
|---|---|---|
| Secrets (database password, JWT secret) live only in `server/.env`, which git ignores. A template without real values is committed as `server/.env.example` | `.gitignore`, `server/.env.example` | `git check-ignore server/.env` |
| The server logs no passwords or request bodies. It only logs the start-up line, and the names of missing settings when `.env` is invalid | `index.ts`, `config/env.ts` | Code review |
| The app's `EXPO_PUBLIC_API_URL` is the only setting bundled into the app; it is a public address, not a secret | `app/.env.example`, `app/.env.production` | Code review |
| XSS: React escapes all text it shows, and the app never renders raw HTML (`dangerouslySetInnerHTML` is not used) | `app/src/` | Code review |

---

## Not implemented yet (known weaknesses)

1. **Token storage on the web.** The login token is kept in AsyncStorage, which on the web is
   the browser's `localStorage`. Any script running on the page could read it. A safer design
   is an `httpOnly` cookie on the web, and `expo-secure-store` on phones.
2. **No token revocation.** Logging out only deletes the token on the device. Suspending,
   deleting or changing the role of a user does not cancel a token they already hold. It stays
   valid until it expires, at most 24 hours later. This is because `middleware/auth.ts` checks
   only the token's signature and does not look the user up.
3. **JWT algorithm not pinned.** `utils/jwt.ts` relies on the library's default (HS256) and
   does not pass `algorithms: ['HS256']` to `verify`.
4. **No global error handler.** Unexpected errors go to Express's built-in handler. It hides
   error details only when `NODE_ENV=production`. The live API currently returns a plain
   "Internal Server Error".
5. **Email enumeration.** Register answers "An account with this email already exists". Login
   is also slightly faster for unknown emails, because no bcrypt comparison runs. Either one
   can reveal whether an email is registered.
6. **Register has no maximum lengths.** `schemas/auth.schema.ts` has no `.max()` on name,
   email or password. Only the change-password schema limits the password to 72 characters
   (bcrypt reads only the first 72 bytes).
7. **Simple password policy.** The only rule is a minimum of 8 characters. There are no
   complexity or leaked-password checks.
8. **Rate limits are kept in memory.** They reset when the server restarts, and they are not
   shared between several server copies. Accounts are not locked after failed logins.
9. **Admin password reset.** The temporary password is made with `Math.random()` (not a
   cryptographic source), is shown to the admin, and the user is not forced to change it.
10. **Video progress is reported by the app.** A modified app could claim a video was watched.
    Quizzes, which are graded on the server, remain the real check.
11. **The seed script has no production guard.** Running `npm run seed` against the online
    database resets the demo accounts' passwords and progress. The online server runs it only
    when `SEED_ON_START=1` is set.
12. **No email verification, no "forgot password" by email, and no two-factor login.**
13. **No audit log** of admin actions, apart from the reviewer saved on each approval.
14. **Test gaps.** There are no automated tests for the rate limits, CORS, the helmet headers,
    or real SQL against a test database. The app has no UI tests.
15. **Dependency advisories** (`npm audit`, 15 December 2026):
    - **Server, runtime libraries:** 0. The 4 earlier advisories (`zod`, `body-parser`, `qs`,
      `ip-address`) were fixed with `npm audit fix`.
    - **Server, test tools only:** 18 moderate advisories in the Jest tool chain. They are not part
      of the running server, and fixing them needs breaking major upgrades.
    - **App:** 11 advisories, mostly in Expo's build and development tools (`cross-spawn`,
      `shell-quote`, `ws`, `node-forge`, `terser`, `glob`, `minimatch`) and in `zod`.
16. **Local example settings are public.** `server/.env.example` and
    `server/scripts/create-database.sql` share a known local database password and an example
    JWT secret, so a test copy runs without editing. They are for a local computer only; the
    online server uses its own values set on the host.
17. **Demo accounts on the live database** share a public password (`Pct12345`). This is
    intended for the demonstration, but they must be removed before real use.
