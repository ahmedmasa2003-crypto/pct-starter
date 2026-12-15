# Decisions

- Expo (React Native) instead of plain React.js, so one codebase runs on Android, iOS and Web.
  It is still React, so it matches the report's technology choice.
- Node.js + Express + MySQL + JWT + bcrypt, exactly as in the report.
- Added tables `institutions`, `roadmap_steps`, `blueprint_certs` — needed for client accounts,
  ordered roadmap steps, and blueprint timelines.
- Sample Success Blueprints are fictional and labelled, to avoid publishing invented data about real people.
- Using `bcryptjs` instead of `bcrypt` for password hashing. Same algorithm and security level,
  but pure JavaScript — no native compiler (node-gyp / Visual Studio Build Tools) needed on
  Ahmed's Windows machine, so `npm install` always works without extra setup.
- Phase 2 creates the full database schema (all 10 tables from PROJECT_SPEC.md) via numbered
  migrations, but only seeds what login testing needs: the 5 domains, a demo institution, and
  the 3 demo accounts. The full certification catalogue and sample blueprints are seeded in the
  phases that build those features (4 and 6), so seed data is added alongside something that can
  actually display and verify it.
- The server never connects to MySQL as `root`. Instead the setup instructions have each developer
  create a dedicated `pct_app` MySQL user with access only to the `pct` schema, and type that
  password into their own `server/.env` — the password is never shared or committed.
- Migrations are plain numbered `.sql` files applied in order by `server/scripts/migrate.ts`,
  which tracks what has already run in a `schema_migrations` table. This avoids adding a full
  migration framework/dependency for a project this size.
- Added `app.set('trust proxy', 1)` in `server/src/app.ts` — Railway sits behind one reverse
  proxy hop, and without this `express-rate-limit` throws on every request once deployed.
- Paused further real-database work (Phase 2) to build a mock-data "demo mode" in the app first,
  so Ahmed has something to show his supervisor before the database/API are finished. The server
  code already built stays in the repo untouched and unfinished — see the follow-ups below —
  and Phase 2 resumes once the demo has been shown.
- Follow-ups to apply before the server is ever deployed for real (found by security review,
  deferred because the demo doesn't use the server yet): pin the JWT algorithm explicitly in
  `sign`/`verify`; add a global Express error handler that never leaks stack traces; make login
  take the same amount of time whether the email exists or not (compare against a dummy hash on
  the "not found" path) to fully close the timing side-channel; refuse to run `npm run seed`
  when `NODE_ENV=production`; add `.max()` length limits to the register schema.
- Mock data in `app/src/mock/types.ts` uses camelCase field names (`fullName`, `domainId`,
  `examUrl`...) that mirror what the real API already returns in JSON, not the raw snake_case
  MySQL column names from `PROJECT_SPEC.md` section 5. This is deliberate: a screen calling
  `getCertifications()` today can call a real `fetch('/api/certifications')` tomorrow with the
  same shape and zero changes to the screen — which is the actual point of "swap mock functions
  for real API calls without touching screens." Matching the literal DB columns instead would
  have meant renaming every field a second time when Phase 2 finally gets wired up.
- Demo mode has no real backend, so `app/src/mock/state.ts` and `app/src/mock/api/admin.ts`
  keep their mutable data (the student's tracker, admin's edits) in plain in-memory
  arrays/Maps. This resets on a full page reload. Accepted for a demo; real persistence is what
  Phase 2's database is for.
- Changing language to Arabic calls `I18nManager.forceRTL()`. On web this re-renders
  immediately (no native module involved). On a real Android/iOS build, a full right-to-left
  layout mirror only takes effect after the app restarts — a well-known Yoga/React Native
  limitation, not something a JS fix can work around within a single running session.
- Resumed Phase 2 and finished the full real backend: created a dedicated `pct_app` MySQL user
  (root password was used once, live, to create it, then discarded — never written anywhere).
  Built every endpoint from `PROJECT_SPEC.md` section 7 (catalogue, `/me/*`, roadmaps,
  blueprints, admin, client), each gated by `authenticate` and, for admin/client, `requireRole`.
  `seed.ts` now seeds all of section 6 (25 certifications, 5 roadmaps with steps, 5 sample
  blueprints, 15 demo accounts including 12 students with varied tracked progress) and is
  idempotent — safe to re-run without duplicating rows.
- Client endpoints scope every query by the caller's own `institution_id` (read from their user
  row, not from a client-supplied parameter) — a client can never see another institution's
  students, matching spec section 3.3's "a client only ever sees users of their own institution."
- CSV/PDF report export (`GET /client/reports/:type`) currently returns a simulated success
  result (`{ success, fileName }`) rather than generating a real file — real generation is a
  follow-up, tracked separately from this round of backend work.
- Replaced every function in `app/src/mock/api/` with a real call to the server, using a new
  `app/src/api/client.ts` (fetch wrapper + JWT) and `app/src/api/mappers.ts` (snake_case → the
  camelCase shape the screens already expect). No screen file changed — this was the whole
  point of the camelCase decision above. Deleted the now-dead `app/src/mock/data/` fixtures and
  `app/src/mock/state.ts`.
- The 3 demo login buttons now sign in with the real seeded accounts (`admin@pct.test`,
  `student@pct.test`, `client@pct.test`, password `Passw0rd!`) instead of fabricating a session.
  `register()` still signs the user in immediately afterwards (matching the old demo
  behaviour), by calling login right after a successful real register — PROJECT_SPEC.md's
  "after sign up go to login" is satisfied at the API level; the app auto-advances for
  convenience, same as it did in demo mode.
- Wiring the real API surfaced three gaps the mock layer had hidden, all fixed server-side:
  the client API never computed a student's primary domain or supported domain/status filters
  on `/client/students`; the admin "list users" endpoint didn't include each user's tracked-cert
  counts that the admin screen displays; and there was no `GET /admin/blueprints` endpoint, so
  admins had no way to see draft (unpublished) blueprints.
- The client dashboard's "most pursued domain" and 6-month completions chart are computed in
  the app (from the real `/client/students` list) rather than added as new server aggregates —
  there's no historical completions log yet, so the chart stays the same illustrative
  approximation the mock layer used, just fed with real current data.
- Fixed a bug where opening the app could call an authenticated endpoint before login and show
  a raw "Missing or invalid Authorization header" error. Root cause: the root layout only
  *conditionally included* the logged-in route group as a child of the Stack based on React
  state, which does not stop Expo Router (especially on web) from resolving a deep-linked or
  left-over browser URL straight into that group before the state settles. Switched to
  `Stack.Protected` — the officially documented pattern for exactly this — whose `guard` prop
  prevents a protected group from rendering at all (so its screens' data-fetching effects never
  run) and automatically redirects a blocked deep link to the login screen instead of erroring.
- Added a client-side JWT structural+expiry check (`isTokenValid` in `api/client.ts`) run once
  on app start. It does not verify the signature (that's the server's job on every request) —
  it only rejects anything that isn't a well-formed, unexpired token, which is what clears a
  stale session left over from the old demo mode (no real token) or a genuinely expired one,
  before the app ever tries to use it.
- Centralized error handling in `apiRequest`: any 401 now clears the session through the same
  path as a manual log out (via `setUnauthorizedHandler`), which the `Stack.Protected` guards
  then redirect away from automatically. Every `apiRequest` failure also reports a friendly
  message through a small pub-sub (`onApiError`) shown by one `<GlobalErrorBanner/>` mounted at
  the root, and a `window.unhandledrejection` listener silences the resulting promise rejection
  so it can never surface as a raw crash overlay — this meant no individual screen needed its
  own try/catch added.
- Removed the "Demo mode: any email and password works" hint from the login and register
  screens — it stopped being true once the real backend was connected. Fixed a related bug in
  `apiRequest`'s 401 handling: it treated *every* 401 as "your session expired" and logged the
  user out, including a 401 from `/auth/login` itself on a wrong password, which should instead
  show "Email or password is incorrect" and do nothing to any session. The fix only treats a
  401 as session-expiry when the failing call was authenticated (`auth: true`, i.e. had a token
  attached) — a 401 from a public call like login/register now always surfaces the server's
  real message. Login and register screens also now catch their own errors and show the
  message inline, in addition to the global banner.
- Added a sixth domain, Artificial Intelligence, via migration `011_add_artificial_intelligence_domain.sql`
  plus `seed.ts` changes (new domain, 5 certifications, 1 roadmap) — the existing generic
  domain-driven code (catalogue filters, roadmap tabs, admin screens) needed no changes, since it
  already fetches domains dynamically rather than assuming a fixed count. Verified all 7 candidate
  certification URLs from the request with WebFetch before adding any; skipped two: "Microsoft Azure
  AI Engineer Associate (AI-102)" is marked retired on its own official Microsoft Learn page, and
  "Databricks Generative AI Engineer Associate" returns a 404 on Databricks' site. The remaining 5
  are seeded (Azure AI Fundamentals, AWS AI Practitioner, NVIDIA Generative AI LLMs Associate, AWS
  Machine Learning Engineer Associate, Google Professional Machine Learning Engineer). Azure AI
  Fundamentals' own exam code changed from AI-900 to AI-901 while verifying it, which is exactly why
  certification `name` fields in this project never embed a specific exam code — only the cert name
  and official URL, matching the pattern already used for the other 25 seeded certifications.
- Fixed "Network request failed" on a real phone in Expo Go: the API client was hardcoded to
  `http://localhost:4000`, which on a phone means the phone itself, not the computer running the
  server. `app/src/api/client.ts` now only uses `localhost` on web; on a device it reads
  `Constants.expoConfig.hostUri` (the address Expo Go is already using to reach the dev server,
  e.g. `192.168.1.42:8081` over Wi-Fi) and reuses that host with the API's own port 4000. The
  server now binds `0.0.0.0` instead of the default `localhost`-only binding, and in development
  the CORS check additionally accepts any origin on a private LAN address (10.x/172.16-31.x/
  192.168.x), not just the fixed `CORS_ORIGIN` value — a phone's own browser hitting Expo web
  over Wi-Fi sends an Origin header with the computer's LAN IP, which would never match a value
  typed into `.env`. Production keeps the strict fixed-list behavior; this LAN allowance is
  development-only. This fix requires running `expo start` in plain LAN mode, not `--tunnel`
  (tunnel mode would only forward the Metro bundler, not port 4000) — documented in README.md.
- Removed the three "Continue as Student/Admin/Client" demo login buttons from the login screen,
  in both languages, now that the real backend is connected — the project is past the demo-only
  phase, so login must only succeed with a real email and password from the database. Removed
  the whole code path, not just the buttons: `logInAsDemo` from `AuthContextValue`/
  `auth-context.tsx`, `fakeLoginAsDemo` from `mock/api/auth.ts`, and the `demoAsStudent`/
  `demoAsAdmin`/`demoAsClient` i18n keys from `en.json` and `ar.json` — all were otherwise dead
  code with the buttons gone. `docs/DEMO_ACCOUNTS.md` is kept as-is; the seeded test accounts
  still work, they just have to be typed in by hand like any other login now.
- Changed the shared demo-account password from `Passw0rd!` to `Pct12345` (still 8+ characters,
  so the existing `z.string().min(8)` rule in `auth.schema.ts`/`admin.schema.ts`/`me.schema.ts`
  needed no change). Fixed a real bug while doing this: `seed.ts`'s `ON DUPLICATE KEY UPDATE`
  clause for seeded users only refreshed `full_name`, never `password_hash` — so re-running
  `npm run seed` after changing `DEMO_PASSWORD` would silently leave existing accounts on their
  old password. Now both `seedDemoAccounts` and `seedDemoStudents` also update `password_hash`
  on conflict. Re-ran the seed against the real database and confirmed all three role accounts
  log in with the new password and are rejected with the old one.
- Upgraded the app from Expo SDK 57 to SDK 58 (React Native 0.88) because the Expo Go app in the
  stores moved to SDK 58 and no longer opens SDK 57 projects. Ran `npx expo install --fix` (with
  `--legacy-peer-deps` once, to get past a temporary expo-router/expo-symbols peer conflict during
  the upgrade; a plain `npm install` works afterwards). Fixed `use-theme.ts`: RN 0.88's
  `useColorScheme` can return `null` instead of `'unspecified'`, so anything but `'dark'` now
  falls back to light. Typecheck, lint, expo-doctor and a web/Android/iOS export all pass.
- **Automatic tracker status (supervisor feedback).** Students can no longer change a tracked
  certification's status by tapping it. The supervisor said that was bad design: the app should
  decide. Each certification now has a study checklist (4 specific topics + "Take a full practice
  exam" + "Book and pass the official exam"). The status follows the checklist: no topics ticked =
  Planned, any ticked = In progress. Ticking every topic does **not** finish it. The student must
  send the credential ID from their certificate, which moves it to the new status
  `pending_review`. Only an admin can approve it (Completed, with today's date) or reject it with a
  reason (back to In progress, and the reason is shown to the student). Ahmed chose this
  "checklist + proof" option over a checklist-only or time-based one. The checklist is locked while
  proof is being reviewed and after approval. `PATCH /me/certs/:certId` was removed and replaced by
  `GET /me/certs/:certId`, `PUT /me/certs/:certId/topics/:topicId`, `POST /me/certs/:certId/proof`,
  `GET /admin/reviews` and `POST /admin/reviews/:id/approve|reject`. This replaces the spec line
  "change status: planned → in progress → completed" in PROJECT_SPEC.md 3.1.
- Migration 015 moves every old "completed" row that has no credential back to "in progress",
  because those were only ever self-reported by tapping. Admin and client stats count
  "awaiting review" as in progress, not completed.
- Certifications an admin creates get the two shared final topics automatically, so a student
  can always finish one. (Editing topics in the admin panel is a possible follow-up.)
- The seed now resets the trackers of the 12 demo students (`demo.student*@demo-uni.test`) every
  time it runs, so their ticked topics always match their status. Three of them have one proof
  waiting, so the admin Reviews page has something to show. `student@pct.test` is not touched.
- Migrations run one SQL statement per file (the connection does not enable
  `multipleStatements`, which is safer), so this change uses four separate files (012–015).
- **Roadmap steps open the certification page (supervisor feedback).** Each step on a roadmap is
  now a tappable card that opens the same certification page the catalogue uses (details, exam
  link, add to tracker, study checklist). There is one page, not a copy, so both places always
  look the same. The page now has a Back button. Screens that link to it pass `?back=<their path>`,
  so Back returns to the roadmap (or dashboard) you came from. Only `/(student)...` paths are
  accepted, and anything else falls back to the catalogue. A step that isn't tracked yet now says
  "Not in your tracker" instead of "Add to my tracker", which looked like a button but did nothing.
- **Back button on every detail page (supervisor feedback).** One shared `BackButton`
  (`app/src/components/ui/back-button.tsx`) is shown by `Screen` whenever a page passes
  `backTo`. Detail pages use it: certification, roadmap, Success Blueprint, the client's student
  view, and the sign-up page. Pages in the bottom menu / sidebar don't, because they are
  top-level. Back goes to an explicit place, not to "browser history". The app's student,
  admin and client areas use a `Slot` (no history stack), so history-based back would be
  unreliable. The target comes from `?back=` when the opening screen passed one, otherwise from
  the page's own list. It must stay inside the same area (`/(student)`, `/(client)`…). On Android
  the same component also handles the phone's own back button/gesture while the page is open.
  Without that, the phone's back button closed the app. The button is also shown on web,
  next to the browser's own back button, so the app looks the same everywhere.
- **Log out asks for confirmation.** All four log out buttons (phone bottom bar, wide-screen
  sidebar, student Profile, client Settings) use one hook, `useLogOutConfirm()` in
  `app/src/components/ui/confirm-dialog.tsx`, so they all show the same "Log out?" window. It is
  a custom `<Modal>`, not `Alert.alert`, because Alert shows no buttons on the web build.
  Tapping outside the box, or Android's back button, counts as Cancel. The bottom-bar log out
  icon also got a screen-reader label.
- **Proof can be sent at any time (changes the "Automatic tracker status" entry above).** Ahmed
  asked whether the flow was too much hassle. Requiring every topic to be ticked before sending
  proof was pointless busywork for a student who already holds the certificate, and ticking
  proves nothing anyway. So the checklist is now a study planner, not a gate. The status still
  follows it automatically (Planned ↔ In progress), but proof can be sent from any status except
  Awaiting review / Completed. The admin review stays the only real check. A rejected proof
  returns to Planned if no topics are ticked, otherwise to In progress.
- **Status shows a percentage**, e.g. "In progress · 50%", wherever a status appears: student
  dashboard, certification page, roadmap steps, and the client's student view. Percent = ticked
  topics ÷ all topics, except Completed, which is always 100% (the certificate is verified,
  even if it was sent without ticking topics). One helper, `app/src/utils/tracker-progress.ts`,
  computes it for every screen.
- **In-app study (lessons + quizzes + practice exam) for ONE certification as a demo.** Ahmed asked
  for a way to "simulate a certificate study" in the app, to show in the project defence. It is
  built for **Microsoft Certified: Azure AI Fundamentals** only. It is the easiest of the AI
  certifications (conceptual, no coding, shortest), and Microsoft publishes a clear list of exam
  skills and a free official learning path. **AI-900 was retired on 30 June 2026 and replaced by
  AI-901** (same certification name), so the content follows the AI-901 study guide. The other
  29 certifications keep the plain checklist.
  - **Copyright rule:** every lesson summary and question is original, written in our own words
    from Microsoft's *public* list of exam skills. Nothing is copied from Microsoft Learn, and
    there are no real exam questions (candidates sign an agreement not to share them). Lessons only
    *link* to Microsoft's free official modules. Every study screen says the questions are written
    by PCT and are not official. Naming the certification and linking to it is normal fair use of
    a trademark. The team should review the content before the defence.
  - **Structure:** 4 lessons (summary + official link + 6-question quiz) and a timed practice
    exam (15 questions, 20 minutes). Passing needs 70%, which mirrors Microsoft's 700/1000. The
    sixth topic, "Book and pass the official exam", stays a manual tick, and the proof/admin
    review is unchanged.
  - **Passing a quiz ticks its topic.** Topics with a quiz can no longer be ticked by hand (the
    server returns 409). This makes the checklist "earned", in line with the supervisor's feedback
    that status should not be self-reported.
  - **Grading happens on the server.** The app gets the questions without the correct answers, and
    the server grades the submission, records every attempt (`quiz_attempts`) and returns the
    explanations afterwards. The exam timer runs in the app; when it hits 0 the answers so far are
    submitted, and unanswered questions count as wrong. The server does not enforce the time limit;
    for a practice exam that is acceptable.
  - Content lives in `server/scripts/study-content/azure-ai-fundamentals.ts`. The seed updates the
    lesson fields and replaces that certification's questions on every run. Attempts are kept
    because they reference the topic, not individual questions. Adding another certification
    means adding one more content file, with no code changes.
  - Migrations 016–018: lesson columns on `cert_topics`, `quiz_questions` (options stored as a
    JSON array of `{en, ar}`), `quiz_attempts`.
- **Rule for links on web:** a `<Link asChild>` child (e.g. a `Pressable`) must get ONE style object,
  never an array like `style={[a, b]}`. On web, expo-router throws "You are passing an array of
  styles to a child of <Slot>". Use `StyleSheet.flatten([a, b])` instead. (Found when the study
  screen's Next lesson button crashed the web version.)
- **"Book and pass the official exam" removed from every checklist** (Ahmed's decision, migrations
  019–020). It was the only self-reported tick left, and it duplicated the proof step: passing the
  real exam is proven by the credential ID + review, not by a tick. Checklists now end with "Take a
  full practice exam" (5 topics for the seeded certifications). Tracked certifications whose only
  tick was that topic went back to Planned. New certifications get only the practice-exam step.
  This replaces the "sixth topic … stays a manual tick" note above.
- **The institution (client) can approve its own students' certificates.** `/client/reviews` uses the
  same handlers as `/admin/reviews` (`review.controller.ts`). A shared scope rule
  (`controllers/scope.ts`) decides what each role may see: an admin sees every student, a client
  only students of its own institution. A proof from another institution's student answers 404,
  so the client can't even tell it exists. The reviewer's own user id is stored in
  `reviewed_by`, so it is always clear who approved what. Admins keep reviewing everyone,
  including students with no institution, who can only be reviewed by an admin.
- **Admin can see each student's progress.** `/admin/users/:id/progress` and
  `/client/students/:id/progress` (same handler, same scope rule) return every tracked
  certification with status, ticked topics, best quiz scores and credential. In the app, one
  shared `StudentProgressView` is used by both the admin (Users → View progress) and the client
  (Students → a student), and one shared `ReviewListScreen` by both Reviews pages.
- **Quizzes unlock in order (Ahmed's request).** A topic's quiz, and the final practice exam, can
  only be taken once every earlier topic with a quiz has been **passed** (any passing attempt
  counts). Lessons stay readable at any time; only the quiz is locked, so students can still
  preview what comes next. The server enforces it on both loading and submitting a quiz (403 with
  `lockedByTopicId`), so it can't be bypassed by calling the API directly. The tracker detail
  returns `quiz_locked` + `locked_by_topic_id` per topic so the app can show 🔒 and point to the
  quiz to pass first.
- **Finished courses are sent for review automatically, with no proof form (Ahmed's decision).**
  This replaces the credential-ID proof flow and the "proof can be sent at any time" decision
  above. The status rule, enforced on the server after every tick or passed quiz, is now:
  nothing done → planned, some done → in progress, **every topic done → pending_review**
  (`userCertRepository.sendForReview`). It goes to the admin and the student's institution, which
  approve (→ completed) or reject with a reason (→ back to planned / in progress). After a
  rejection, finishing the last topic again re-sends it. `POST /me/certs/:certId/proof` and its
  schema were removed. The reviewers see topics done, the average best quiz score
  (`avg_quiz_percent`) and a link to the student's full progress instead of a credential ID. The
  `credential_*` columns stay in the database (old rows may have them) but are no longer filled;
  the demo seed no longer invents credential IDs. Trade-off: a student who already holds the
  certificate must still finish the checklist; Ahmed chose this for simplicity.
- **Client Reports page and the "completions over time" chart removed (Ahmed's decision).** The
  Reports page only simulated CSV/PDF exports, and the 6-month chart was an invented "believable"
  trend: there is no completion history to draw it from. Removed: the `(client)/reports` screen,
  its menu item, `GET /client/reports/:type`, the app's `exportReport` and the chart. While doing
  this, the two dashboard tiles that were also *estimated* were made real: **Completed this month**
  = certifications approved in the current calendar month (`completed_at`), and **Cohort
  completion rate** = completed ÷ all tracked certifications of the institution's students. (They
  used to be "total ÷ 6" and "total ÷ students × 20".)
- **PCT certificates of completion with a verification code.** When a reviewer approves a course,
  the server issues a certificate with a unique code `PCT-XXXXX-XXXXX`
  (`utils/verification-code.ts`). The code is made with `crypto.randomInt` from 31
  easy-to-read characters (no 0/O or 1/I/L), about 49 bits, and is `UNIQUE` in the database, with a
  retry on the very unlikely clash.
  - **It is PCT's own certificate, never the provider's.** It has PCT's own design and badge, no
    provider logos, and it says "This is not an official <provider> certification". Copying a
    provider's certificate would be impersonation. The wording is "Certificate of Completion …
    has completed the PCT study track for …".
  - **Public verification:** `GET /api/verify/:code` (no login, rate-limited to 60 per 15 min per
    IP) returns only what is printed on the certificate: name, course, provider, date and code.
    Never the email. `GET /api/verify/:code/certificate.svg` returns the image. Like a shareable
    badge link, the code itself is what grants access. The app has a public "Verify a
    certificate" page (`app/verify.tsx`, outside the role groups, so it works logged out) that is
    linked from the login page and from the student's certificate page.
  - **Image format: SVG**, generated by the server from a template (`utils/certificate-svg.ts`).
    No new library is needed, it opens in every browser, and it can be saved or printed. Every
    value is XML-escaped (a name like `<script>` can't inject anything). PNG would have needed a
    native image library.
  - Migrations 021–022 add `verification_code` and give older completed rows a code. MySQL here
    is version 26.7, which no longer has `MD5()`, so the backfill uses `RANDOM_BYTES` (a secure
    source anyway). The seed gives demo completed certificates codes too, and
    `ensureVerificationCode` fills any gap when a student opens their certificate.
  - **Dates now use the server's local day, not UTC.** `toISOString()` is UTC, 3 hours behind Saudi
    Arabia, so an approval just after midnight was dated the previous day on the certificate.
  - Note: removing a completed certification from the tracker deletes its certificate (the code
    then no longer verifies). Acceptable for the project; a real deployment might keep issued
    certificates permanently.
- **Verifying certificates is an admin/client task (Ahmed's decision).** The "Let others verify it"
  box was removed from the student's certificate page. Admin and client both get a **Verify
  certificate** menu item (`(admin)/verify-certificate`, `(client)/verify-certificate`) that shows
  the shared `VerifyCertificateScreen` inside their normal menu layout. It is named
  `verify-certificate` so its URL never clashes with the public `/verify` page, which stays (linked
  from the login page) for people without an account, such as employers.
- **Structured courses (Azure AI Fundamentals).** New tables `course_chapters`, `course_lessons`
  (type video/slides/quiz) and `user_lesson_progress`; the unlock rules live in
  `server/src/utils/course-gating.ts` and are re-checked on every API call (locked = 403). Why:
  progress must not be skippable by calling the API directly.
- **Each chapter is linked to one checklist topic.** Finishing a chapter ticks its topic, so the
  existing status / review / certificate flow is reused unchanged. Why: smallest change that keeps
  everything else working. Manual ticking of those topics is blocked (409).
- **Videos are links only** to the official Microsoft Learn YouTube channel (AI-901 series, ids checked
  with YouTube oEmbed). On the web the player counts the seconds really played (needs 90%). The phone
  player (WebView) cannot report progress, so on phones the button is not gated. Why: no extra
  native module for the YouTube API; the server cannot watch videos anyway.
- **Slides and extra questions are original**; older topic quiz questions of the same course were
  reused and regrouped (no real exam questions). Chapter 6 holds the practice exam as two quizzes.
- **Submission package (15 December 2026).** The ZIP handed in is built with
  `git archive --format=zip -o PCT-Submission.zip HEAD` from the committed project. Why: only files
  tracked by git go in, so `node_modules`, `.env` secrets, build output, caches and the `.git` folder
  are left out automatically. ZIP files are ignored by git (`*.zip`), because the package is built
  from the repository and is not part of it.
- **Personal tool-settings files are not part of the repository.** They are listed in `.gitignore`
  and stay only on each developer's own computer. Why: they are personal editor/tool preferences and
  are not needed to build or run the project.
- **`app/.env.production` stays in the repository and the ZIP.** It holds only the public address
  of the online API (`EXPO_PUBLIC_API_URL`), which is bundled into the web app anyway. It is not a
  secret, and the production web build needs it.
- **Discussion PDFs are generated from the Markdown files** (headless Edge, A4, green-and-white
  style). When a Markdown file changes, its PDF is regenerated so the two always match.
- **The server tests use fixed test settings (`server/jest.env.js`), not `server/.env`.** Why: a
  fresh copy of the project (e.g. from the submission ZIP) has no `.env`, and the start-up check in
  `config/env.ts` made 11 of the 12 test files fail before any test ran. The tests never touch a
  real database, so dummy values are enough, and a developer's real secrets are never read by Jest.
- **Submission ZIP for the supervisor: one-command database setup.** `server/scripts/create-database.sql`
  creates the `pct` database and the `pct_app` user, and `server/.env.example` uses the same
  local-only password and an example JWT secret, so `copy .env.example .env` works without editing.
  Why: fewer manual steps for someone running the project once to evaluate it. Real deployments
  set their own values (the online API has its own settings on Railway).
- **SETUP.md uses Command Prompt, not PowerShell.** Why: on many Windows computers PowerShell
  refuses to run `npm` ("running scripts is disabled on this system").
- **Team-only rehearsal notes stay out of the ZIP.** `.gitattributes` marks `DISCUSSION_QA_*` and
  `DEFENSE_PREP.*` (and the git housekeeping files) `export-ignore`, so `git archive` leaves them out.
- **Links between the summary/screens PDFs are relative.** They pointed to a path on one
  developer's computer; now they open the other-language PDF next to them.
