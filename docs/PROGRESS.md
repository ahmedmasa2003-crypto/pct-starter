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
| 8 | Client portal | Done (Reports/export page removed — see "Change: client Reports and chart removed") |
| 9 | Testing, security, polish | In progress — 116 server tests passing, security rules in place, small fixes listed below |
| 10 | Deploy + Android APK | Not started |

## Where we are (2 December 2026)

**Done since the supervisor's feedback**
- Tracker status is automatic: study checklist → "Awaiting review" when every topic is done →
  approved by the admin or the student's institution → Completed.
- Every status shows a percentage ("In progress · 60%").
- Roadmap steps open the certification details. Every detail page has a Back button. Log out
  asks for confirmation.
- In-app study for **Azure AI Fundamentals**: 4 lessons, a quiz per lesson and a timed practice
  exam, unlocking in order and graded on the server.
- Admin and client can see each student's full progress. The client approves or rejects its own
  students' courses.
- Every approved course gives a **PCT certificate** with a verification code. The admin, the
  client and the public "Verify a certificate" page can check a code.
- Client Reports page and its chart were removed; the client dashboard shows real numbers.

**Documents for the discussion** (in `docs/`, English + Arabic, Markdown + PDF; updated on
11 December 2026 for the full courses, the Roadmaps search, the PDF certificate and deployment)
- `PROJECT_SUMMARY_EN/AR`: the project, tools and why.
- `DISCUSSION_QA_EN/AR`: 83 expected questions with answers (team only; not in the submission ZIP).
- `SCREENS_GUIDE_EN/AR`: 23 screenshots, each with a short explanation.
- `PCT_Presentation.pptx` (12 December 2026): the 16 defence slides, one PowerPoint section per
  speaker (5 speakers, about 4 minutes each), with what to say in each slide's speaker notes.
  Type the team and supervisor names on slide 1.

**Known small issues (not fixed yet)**
- The student Profile page has no "change password" or "join an institution" form. The server
  already supports both (`PATCH /api/me/password`, join code in `PATCH /api/me/profile`), and the
  spec asks for them, but there is no screen yet. The discussion documents say so as a limitation.
- Course lessons always say "Source: this lesson summarises the official Microsoft Learn page" and
  "Open on Microsoft Learn" (`course.source` / `course.openSource`), even in the Cisco and Google
  courses. The link itself goes to the right page; only the words are wrong.
- The Reviews page title still says "Proof reviews" (`admin.reviewsTitle` in `en.json`/`ar.json`);
  it should say "Course reviews".
- ~~Admin → Users shows raw dates~~ — fixed on 14 December 2026: it now shows "Joined 11/4/2026"
  (and the Arabic equivalent). Not yet published to the online web version.
- Admin → Certifications: the "name" box placeholder says "Certifications" instead of
  "Certification name".

**Next**
- Fix the small issues above.
- Phase 10: the web app (Vercel) and the API + MySQL (Railway) are online; the Android APK is
  still to be built.

**For teammates:** see README.md → "For teammates: quick start". After every `git pull`, run
`npm install`, `npm run migrate` and `npm run seed` in `server/`, and `npm install` in `app/`.

## The app now talks to a real server

Every screen built earlier against fake data (see "How the demo was built" below) now calls the
real API in `server/`, which reads and writes a real MySQL database:

- Login is real: typing the actual seeded demo accounts (`admin@pct.test`, `student@pct.test`,
  `client@pct.test`, password `Pct12345`) or any other real email/password is checked against
  the real database. The old one-tap demo buttons were removed once the real backend was
  connected — see `docs/DECISIONS.md`.
- Every action a student takes (add a certification, tick study topics, send proof, save a
  roadmap, edit their profile) is saved for real and is still there after closing and reopening the app.
- Admin changes (add/edit/delete certifications, roadmap steps, users, Success Blueprints) and
  client views (student progress, scoped to their own institution) all come from the real
  database.
- `app/src/mock/api/` still holds the functions the screens call — they now call the real server
  instead of local arrays — see `docs/DECISIONS.md` for why the functions were designed this way
  from the start (so this swap needed zero changes to any screen).
- (The simulated CSV/PDF report export was later removed entirely, so nothing in the app is
  pretend anymore.)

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

## Change: tracker status is now automatic (supervisor feedback)

**Done**
- Students can no longer change a status by tapping the badge.
- Every certification has a study checklist (6 topics, English + Arabic).
- Status changes by itself: no topics ticked = Planned, some ticked = In progress.
- With every topic ticked, the student sends their credential ID, and the status becomes
  "Awaiting review".
- New admin page **Reviews**: Approve gives Completed (with the date). Reject needs a reason, puts
  the status back to In progress, and shows the reason to the student.
- Dashboard: new "Awaiting review" tile, plus a progress bar on each tracked certification.
  Tapping a row opens its checklist.
- Admin dashboard: new "Proofs to review" tile.
- 17 new server tests (82 in total, all passing).

**How to run after pulling this change** (from `server/`, once):
```powershell
npm run migrate
npm run seed
```
Then start the server and the app as usual (see "How to run" above).

**How to see it**
1. Log in as `student@pct.test` / `Pct12345` → Catalogue → pick any certification →
   "Add to tracker". The checklist appears. Tick a topic and the status becomes "In progress".
2. Tick every topic. A "Send your proof" form appears. Type any credential ID (e.g. `TEST-123`)
   and send it. The status becomes "Awaiting review" and the checklist locks.
3. Log out, log in as `admin@pct.test` → **Reviews**. Your proof is there, next to 3 demo
   proofs. Approve it, or reject it with a reason.
4. Log back in as the student. The certification shows Completed with the date, or shows the
   rejection reason so you can fix it and send again.

**Next**
- Admin screen to edit the study topics of a certification (today they come from the seed).

## Change: roadmap steps open the certification details (supervisor feedback)

**Done**
- Tapping a step on a roadmap opens the same certification page as the catalogue, with
  description, difficulty, study time, the official exam link, "Add to tracker" and the study
  checklist.
- Each step card also shows provider, difficulty and study weeks, plus a "View details" link.
- The certification page has a **Back** button that returns to wherever you came from
  (roadmap, dashboard or catalogue).

**How to see it:** log in as `student@pct.test` → Roadmaps → open any roadmap → tap a step →
press Back.

## Change: Back button on every detail page (supervisor feedback)

**Done**
- A "‹ Back" button at the top of: certification details, roadmap details, Success Blueprint
  details, the client's student details, and the sign-up page.
- On Android, the phone's own back button/gesture now goes to the same place instead of
  closing the app.
- In Arabic the arrow points the other way (›), because the layout is right-to-left.

**How to see it:** on the phone, open any roadmap, blueprint or certification and tap
**‹ Back**, or use the phone's back gesture on Android.

## Change: confirmation before logging out

**Done**
- Every log out button now opens a small "Log out?" window with **Cancel** and **Log out**
  (English + Arabic). Tapping outside the window cancels.

**How to see it:** log in with any account and tap log out (the arrow icon at the end of the
bottom bar on a phone, "Log out" in the sidebar on a big screen, or the button on Profile /
Settings).

## Change: proof at any time + percentage next to the status

**Done**
- Students can send their credential ID at any time. They no longer have to tick every topic
  first (useful when they already hold the certificate).
- Every status shows a percentage, e.g. "In progress · 50%" or "Completed · 100%", on the
  dashboard, the certification page, roadmap steps and the client's student view.
- A rejected proof goes back to Planned if no topics are ticked, otherwise to In progress.
- Server tests: 83, all passing.

**How to see it:** log in as `student@pct.test` → Catalogue → add a certification → tick 3 of 6
topics. The badge shows "In progress · 50%". The "Send your proof" form is there straight away.

## Change: in-app study for Azure AI Fundamentals (demo for the defence)

**Done**
- **Microsoft Certified: Azure AI Fundamentals** (exam AI-901) now has in-app study:
  - 4 lessons, each with a short summary written by our team (English + Arabic) and a link to
    Microsoft's free official training module.
  - A 6-question quiz per lesson. Scoring 70% or more ticks the topic automatically.
  - A timed practice exam: 15 questions in 20 minutes. Passing it ticks "Take a full practice
    exam".
  - Results show the score, pass/fail, and an explanation for every question.
  - A **Next lesson** button at the bottom of each lesson and on the results screen goes to
    the next lesson in order, then to the practice exam, then back to the checklist.
- Answers are graded on the server. The app never receives the correct answers before
  submitting.
- Topics with a quiz can't be ticked by hand anymore.
- Server tests: 90, all passing.

**How to run after pulling this change** (from `server/`, once):
```powershell
npm run migrate
npm run seed
```

**How to see it**
1. Log in as `student@pct.test` / `Pct12345` → Catalogue → **Microsoft Certified: Azure AI
   Fundamentals** → Add to my tracker.
2. In the checklist, tap the first topic, read the lesson, then tap **Start quiz**.
3. Answer and submit. Pass to see the topic ticked and the status move to "In progress".
4. Open "Take a full practice exam" to try the timed 20-minute exam.

**Next (optional)**
- Team review of the lesson text and questions before the defence.
- More certifications can get study content by adding one content file each.

## Change: no "official exam" step; student progress for admin + client; client approves

**Done**
- "Book and pass the official exam" is removed from every checklist. Passing the real exam is
  proven by the credential ID + review instead. Checklists now end with "Take a full practice
  exam".
- **Admin → Users → View progress** (students only) shows a student's certifications: status with
  percent, ticked topics, best quiz scores, credential ID and completion date.
- **Client → Students → a student** shows the same progress view (it used to show only names and
  statuses).
- **Client → Reviews** (new menu item): the institution approves or rejects certificates from its
  **own** students only. The admin can still review everyone.
- Server tests: 100, all passing, including tests that a client can't see or approve another
  institution's student.

**How to run after pulling this change** (from `server/`, once):
```powershell
npm run migrate
npm run seed
```

**How to see it**
1. Log in as `client@pct.test` / `Pct12345` → **Reviews**. 3 demo students are waiting. Approve
   one.
2. Client → **Students** → tap a student to see their full progress.
3. Log in as `admin@pct.test` → **Users** → **View progress ›** next to any student.

## Change: quizzes unlock in order

**Done**
- Lesson 2's quiz opens only after lesson 1's quiz is passed, and so on. The **final practice
  exam** opens only after all 4 lesson quizzes are passed.
- Locked quizzes show 🔒 in the checklist. On the lesson page, the "Start quiz" button is replaced
  by a message naming the quiz to pass first, with a link to that lesson.
- Lessons can still be read at any time.
- Enforced on the server too. Server tests: 105, all passing.

**How to see it:** log in as `student@pct.test` → Azure AI Fundamentals → the checklist shows
🔒 on lessons 2–4 and the practice exam. Pass lesson 1's quiz and lesson 2 unlocks.

## Change: finished courses are sent for review automatically

**Done**
- The "Send your proof" form (credential ID + link) is removed.
- When a student finishes every topic, the course is **sent for review automatically**. The
  status becomes "Awaiting review", and it appears on both the admin's and the institution's
  Reviews page.
- Reviewers see "All N topics completed", the average quiz score, and a **View full progress**
  link, instead of a credential ID.
- Rejected → the student sees the reason; redoing the last topic sends it again.
- Server tests: 105, all passing.

**How to run after pulling this change** (from `server/`, once, to refresh the demo data):
```powershell
npm run seed
```

**How to see it:** log in as `student@pct.test` → any certification → add it and tick every
topic → the status becomes "Awaiting review". Then log in as `client@pct.test` → **Reviews**,
and approve it.

## Change: client Reports and chart removed

**Done**
- The **Reports** page (Export CSV / Export PDF) is removed from the client menu, and so is its
  server endpoint.
- The **"Completed this month"** bar chart is removed from the client dashboard.
- The remaining dashboard tiles now show **real** numbers: "Completed this month" counts
  certifications approved this month, and "Cohort completion rate" is completed ÷ tracked. (Both
  used to be rough estimates.)
- Server tests: 106, all passing.

**How to see it:** log in as `client@pct.test`. There is no Reports item in the menu, and the
dashboard shows 4 tiles and no chart. Approve a review, and "Completed this month" goes up by 1.

## Change: certificates of completion with a verification code

**Done**
- When a course is approved, the student gets a **PCT Certificate of Completion** with a unique
  **verification code** (e.g. `PCT-3TYWW-SWKWF`), for every certification.
- Student: certification page → **🎓 View your certificate** shows the certificate in the app,
  plus **Open certificate image** (an image file to save, print or attach to a CV).
- **Verify a certificate** (public, no login; linked on the login page): type a code and see
  "This certificate is valid" with the name, course and date, or "No certificate found".
- Admin and client see each completed certificate's code on the student's progress page.
- The certificate clearly says it is PCT's, **not** an official certification from the provider.
- Server tests: 116, all passing. The verify page was checked in a real (headless) browser.

**How to run after pulling this change** (from `server/`, once):
```powershell
npm run migrate
npm run seed
```

**How to see it**
1. Log in as `student@pct.test` / `Pct12345` → Catalogue → **Microsoft Certified: Azure AI
   Fundamentals** (already completed during testing) → **🎓 View your certificate**.
2. Tap **Open certificate image** to see the image file.
3. Log out → on the login page tap **🎓 Verify a certificate** → type the code from the
   certificate.

## Change: admin and client verify certificates

**Done**
- Admin and client menus have a new **Verify certificate** page: type a code, and see if it's valid
  plus the name, course and date.
- The "Let others verify it" box was removed from the student's certificate page.
- The public "Verify a certificate" link on the login page is still there for employers.

**How to see it:** log in as `admin@pct.test` or `client@pct.test` → **Verify certificate** →
type `PCT-3TYWW-SWKWF`.

## Change: Azure AI Fundamentals as a full structured course
- **Done:** 6 chapters / 27 lessons (videos, original slides in English + Arabic, 43 original quiz
  questions). Lessons unlock in order, chapters unlock in order, quizzes need 70% (retries allowed,
  best score kept). Finishing every chapter sends the course for review, then the certificate.
- **Server:** migrations 023-027, `GET /api/me/certs/:id/course`, `GET .../lessons/:lessonId`,
  `POST .../lessons/:lessonId/complete`, `POST .../lessons/:lessonId/quiz`. Tests: `course.test.ts`.
- **App:** Course screen (accordion), lesson screen (video / slides / quiz), button on the
  certification page. English + Arabic.
- **How to run:** `cd server && npm run migrate && npm run seed`, then start server and app as usual.
  Log in as `student@pct.test` / `Pct12345`, add "Azure AI Fundamentals", press "Open the course".
- **Known limits:** not tested on a real phone (WebView video). The old topic-quiz screen still
  exists for certifications that get topic quizzes later; no certification uses it now.
