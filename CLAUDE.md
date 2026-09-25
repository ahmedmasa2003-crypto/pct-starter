# CLAUDE.md — Rules for building "Professional Certification Tracker" (PCT)

You are building a graduation project for a team at Majmaah University. The owner (Ahmed) is a
**complete beginner**. He cannot make technical decisions and cannot debug code himself.

## How to work (autonomy rules)
1. **Read `docs/PROJECT_SPEC.md` before any work.** It is the source of truth.
2. **Do not ask Ahmed technical questions.** Pick the sensible default, write the decision in
   `docs/DECISIONS.md` (one line: what + why), and continue.
3. Only stop and ask when you truly need something only a human can do:
   creating an online account, entering a password/secret, installing software that needs admin
   rights, or scanning a QR code on his phone. Give **numbered, click-by-click** instructions.
4. Work in small steps. After every step: run the code, run the tests, fix all errors yourself,
   then `git commit` with a clear message. Never leave the project broken.
5. At the end of every phase, update `docs/PROGRESS.md` (done / next / how to run) and add a
   section to `docs/EXPLAINED.md` that explains what you built **in simple English**, so the team
   can defend the project in front of the committee.
6. When you finish a phase, tell Ahmed exactly how to see it working (which command, which URL,
   or "open Expo Go and scan the QR code").
7. Explain things to Ahmed in short, simple sentences. No jargon without a one-line explanation.

## Tech stack (do not change without writing why in DECISIONS.md)
- **App (Android + iOS + Web):** Expo (React Native) + Expo Router + TypeScript — folder `app/`
- **Backend API:** Node.js + Express + TypeScript — folder `server/`
- **Database:** MySQL 8 using `mysql2` with parameterised queries only
- **Auth:** bcrypt password hashing + JWT tokens that expire after 24 hours
- **Languages:** English + Arabic (i18next, full right-to-left layout for Arabic)
- **Deployment:** Web on Vercel, API + MySQL on Railway, Android APK via EAS Build
- Owner's computer is **Windows**. Every command you give him must work in Windows.

## Quality rules
- Security: bcrypt, JWT, input validation with `zod`, `helmet`, rate-limit on login, CORS set
  correctly, never log passwords, secrets only in `.env` (and `.env.example` committed).
- Every API route has at least one automated test (Jest + Supertest).
- Green and white design, accessible colour contrast (WCAG 2.1 AA), works on phone, tablet and
  desktop widths.
- All user-facing text goes through translation files (`en.json`, `ar.json`) — no hard-coded text.
- Keep code clean and commented where a beginner would be confused.
- Never delete the user's files outside this project. Never force-push.
