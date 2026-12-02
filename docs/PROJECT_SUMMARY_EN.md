# PCT — Certification Tracker: Project Summary

*Revision guide for the project discussion. Arabic version: [PROJECT_SUMMARY_AR.md](PROJECT_SUMMARY_AR.md).*

---

## 1. The project in one minute

**The problem.** Computer Science students hear they "need certifications" (AWS, Cisco, CompTIA,
Microsoft, Google…), but there are hundreds of them. Students don't know which to take first, in
what order, or how to keep track. Universities have no simple way to see how their students are
progressing.

**Our solution.** **PCT — Certification Tracker** is one app that runs on **Android, iOS and the
web**. It helps students:
- **discover** certifications (a searchable catalogue of 30, in 6 domains),
- **plan** them (step-by-step career roadmaps),
- **study and track** them (a checklist per certification, with in-app lessons and quizzes for
  one certification),
- **get approved** by their university or the platform admin,
- and **receive a PCT certificate of completion** with a code anyone can verify.

It also gives **universities ("clients")** a view of their own students' progress, and gives
**admins** full control of the content.

PCT does **not** register people for official exams or take payments. It links to each provider's
official exam page.

---

## 2. The three users (roles)

| Role | Who | What they can do |
|---|---|---|
| **Student** | CS students / early-career people | Browse the catalogue, add certifications to their tracker, study (checklist, lessons, quizzes), follow roadmaps, read Success Blueprints, see their dashboard, get certificates. |
| **Client** | A university, college or company | See *its own* students only: their progress, topics and quiz scores; **approve or reject** their finished courses; **verify certificates**; manage its join code. |
| **Admin** | The platform owner | Manage certifications, roadmaps, users and Success Blueprints; see any student's progress; approve or reject any finished course; verify certificates. |

A student joins a university by typing the university's **join code** at sign-up or in their
profile.

---

## 3. The student journey (the core of the app)

```
 Catalogue ──► Add to tracker ──► Study (tick topics / pass quizzes)
                                         │
                       every topic done  ▼
                      Sent for review AUTOMATICALLY
                                         │
            ┌────────────────────────────┴───────────────────────────┐
            ▼ Client or Admin approves                ▼ Rejects with a reason
   Completed + PCT certificate                Back to "In progress"; the student
   with a verification code                   fixes it and it is sent again
            │
            ▼
   Anyone can verify the code
```

**The status is never chosen by the student.** The app decides it:

| Status | When |
|---|---|
| **Planned** | Added to the tracker, nothing done yet |
| **In progress** | At least one topic done |
| **Awaiting review** | Every topic done, so it is sent to the reviewers automatically |
| **Completed** | A reviewer (the university or the admin) approved it |

Each status is shown with a **percentage**, for example "In progress · 60%".

### In-app study (demo for one certification)
For **Microsoft Certified: Azure AI Fundamentals** (exam **AI-901**, which replaced AI-900 in
June 2026), the student can study inside the app:
- **4 lessons**: a short summary written by our team (English + Arabic) and a link to
  Microsoft's free official course for that topic.
- **4 quizzes** (6 questions each) and a **timed final practice exam** (15 questions, 20 minutes).
- Pass with **70%** or more, and the topic is ticked automatically.
- **Quizzes unlock in order**: you can't take quiz 2 before passing quiz 1, and the final exam
  opens only after all four are passed. Lessons can always be read.
- **The server marks the answers.** The app never receives the correct answers before you submit.

The other 29 certifications use a simple checklist of study topics (based on each provider's
public exam topics).

---

## 4. All features, by area

**Student**
- Sign up / log in (email + password), optional university join code.
- Dashboard: tracked, completed, in progress and awaiting review counts; the "recommended next
  certification" from saved roadmaps; each tracked certification with status, percentage and a
  progress bar.
- Catalogue: search, filter by domain / provider / difficulty; certification details page with
  description, difficulty, study weeks and a link to the official exam page.
- Roadmaps: 6 domains, step by step from beginner to advanced; tap a step to open its details;
  "Save roadmap".
- Success Blueprints: example career journeys (clearly marked as **fictional sample profiles**).
- Profile: name, bio, language (English/Arabic), join code, change password, log out.
- Certificate page: the PCT certificate, and an image of it to save or print.

**Admin**
- Dashboard numbers (users, certifications, tracked certifications, published blueprints,
  courses to review).
- Manage certifications, roadmap steps, users (suspend, activate, reset password, delete) and
  Success Blueprints (create, publish, delete).
- **Users → View progress**: any student's full progress.
- **Reviews**: approve or reject finished courses from every student.
- **Verify certificate**.

**Client (university)**
- Dashboard with **real** numbers: enrolled students, certificates completed this month, most
  popular domain, completion rate.
- **Students**: list, filter, and open any of *its own* students' progress.
- **Reviews**: approve or reject *its own* students' finished courses.
- **Verify certificate**. **Settings**: see and regenerate the join code.

**Everyone**
- Full **English and Arabic**, including right-to-left layout in Arabic.
- A **Back** button on every detail page (and the Android back button works).
- **"Log out?" confirmation** before logging out.
- A public **"Verify a certificate"** page (linked on the login page) for people without an
  account, such as employers.

---

## 5. How it is built (architecture)

```
┌──────────────────────────┐    HTTPS / JSON    ┌───────────────────────────┐    SQL    ┌──────────┐
│  App (one code base)     │ ─────────────────► │  API server               │ ────────► │  MySQL   │
│  Expo + React Native     │ ◄───────────────── │  Node.js + Express        │ ◄──────── │ database │
│  Android · iOS · Web     │   JWT in header    │  routes → controllers →   │           │          │
└──────────────────────────┘                    │  repositories             │           └──────────┘
                                                └───────────────────────────┘
```

- **App** (`app/` folder): screens in `src/app/` (Expo Router: every file is a screen), shared
  components in `src/components/`, and the functions that call the server in `src/mock/api/`.
  *Why the name "mock"? These functions started with fake data so the design could be shown
  early. Later they were switched to the real server without changing any screen.*
- **Server** (`server/` folder), in three layers:
  - **routes**: which web address does what, and who is allowed (login, role).
  - **controllers**: the rules, for example "a quiz is locked until the previous one is passed".
  - **repositories**: the only place that talks to the database.
- **Database**: 14 tables, created by **22 numbered migration files** (each one changes the
  database one step, so every computer ends up with the same structure). A **seed** script fills
  in the demo data.

---

## 6. Tools we used, and why

| Tool | What it does | Why we chose it |
|---|---|---|
| **Expo (SDK 58) + React Native 0.88** | Builds the app | **One code base for Android, iOS and the web**, instead of three apps. Testing on a real phone is instant with **Expo Go** (scan a QR code). |
| **Expo Router** | Navigation between screens | Each file in `src/app/` is a screen, so the folder structure *is* the app's map. Routes are type-checked. |
| **TypeScript** | JavaScript with types | Catches mistakes before running, for example a wrong field name. Used in both the app and the server. |
| **i18next + react-i18next** | English/Arabic text | All text lives in `en.json` and `ar.json` (198 texts each), with no hard-coded text, and Arabic switches the layout to right-to-left. |
| **Node.js + Express 5** | The API server | Same language as the app (TypeScript), simple, very widely used and documented. |
| **MySQL** (with **mysql2**) | The database | Relational data (users, certifications, tracker rows) fits tables well. MySQL was required by the project report. mysql2 supports **parameterised queries** (protection against SQL injection). |
| **bcryptjs** | Hashes passwords | Passwords are never stored, only a slow, salted hash. We chose bcrypt*js* (pure JavaScript, same algorithm) so installation works on Windows without extra compilers. |
| **JSON Web Tokens (jsonwebtoken)** | Login sessions | After login the server gives a signed token, valid for **24 hours**, and the app sends it with each request. |
| **zod** | Checks every input | Every request body is validated (types, lengths, formats) before it is used. |
| **helmet** | Secure HTTP headers | Adds standard browser-security headers in one line. |
| **express-rate-limit** | Limits repeated requests | Stops password guessing on login/sign-up, and code guessing on certificate verification. |
| **cors** | Controls which websites may call the API | Only our app's web address is allowed (plus local Wi-Fi addresses during development). |
| **AsyncStorage** | Remembers the login on the device | The user stays logged in for up to 24 hours. |
| **Jest + Supertest** | Automated tests | Supertest sends real HTTP requests to the server in tests, without opening a network port. |
| **ESLint** | Code style checker | Finds common React mistakes. |
| **Git + GitHub** | Version history | Every change is a small, described commit, so we can see and undo any step. |
| **Planned:** Vercel, Railway, EAS Build | Hosting | Web app on Vercel, API + MySQL on Railway, Android APK through EAS Build. *(Not deployed yet — see §12.)* |

---

## 7. The database (14 tables)

| Table | Stores |
|---|---|
| `users` | Everyone who can log in: name, email, **password hash**, role, language, institution, active/suspended |
| `institutions` | Universities/companies and their **join code** |
| `domains` | The 6 career domains (English + Arabic names) |
| `certifications` | The 30 certifications: provider, domain, difficulty, study weeks, official link, descriptions |
| `user_certs` | **The tracker**: which student tracks which certification, the status, dates, reviewer, rejection reason and **certificate verification code** |
| `cert_topics` | The study checklist for each certification, plus lesson text and links |
| `user_cert_topics` | Which topics each student has completed |
| `quiz_questions` | Our original practice questions (options in English + Arabic, correct answer, explanation) |
| `quiz_attempts` | Every quiz attempt: score and pass/fail |
| `roadmaps`, `roadmap_steps` | One roadmap per domain and its ordered steps |
| `saved_roadmaps` | Roadmaps a student saved |
| `blueprints`, `blueprint_certs` | Success Blueprints and their certification timelines |

---

## 8. Security (what we did and why)

1. **Passwords are hashed with bcrypt**, never stored or logged as plain text.
2. **Login tokens expire after 24 hours.** An expired token sends the user back to the login page.
3. **Role checks on every protected route.** A student can't call admin or client addresses (the
   server answers 403 "forbidden").
4. **A client only sees its own students.** Asking for another university's student returns
   "not found", so the client can't even tell that student exists.
5. **Every input is validated** with zod, and **every SQL query is parameterised** (no SQL
   injection).
6. **Rate limits** on login, sign-up and certificate verification.
7. **The rules are enforced on the server, not only in the app.** Locked quizzes, automatic
   status, "only reviewers can approve": a modified app or a direct request can't bypass them.
8. **Quiz answers never leave the server** before the student submits.
9. **The certificate image is safe**: every name is escaped, so typing code into a name can't
   inject anything.
10. **Secrets live only in `.env`** (never uploaded to GitHub). Only `.env.example` is shared.
11. A wrong login always shows one general message ("Email or password is incorrect"), so it
    never reveals which part was wrong.
12. **Suspended accounts can't log in** (the admin can suspend or reactivate any user).

---

## 9. Testing and quality

- **116 automated server tests** (Jest + Supertest) in 11 test files. They cover login and
  sign-up, roles, the tracker and automatic status, quizzes and their order, reviews and the
  client's limits, student progress, and certificates and verification. **All pass.**
- **TypeScript type checking** and **ESLint** for the app (0 errors).
- After each feature we also ran the **real flow against the real database**, for example:
  finish a course → it's sent for review → the client approves → the certificate is issued → the
  code verifies.
- Some screens were also checked visually in a real browser (for example the certificate and
  the Verify page).
- Every change was saved as a separate **git commit** with a clear message.

---

## 10. Changes we made after feedback (and why)

| Feedback / problem | What we changed |
|---|---|
| Supervisor: "the student shouldn't change the status by tapping" | The status is now **automatic** (checklist → review → approval). Tapping the badge does nothing. |
| Roadmap steps could only be added, not opened | Tapping a step opens the same **certification details** page as the catalogue. |
| No back button on phones | A **Back** button on every detail page, and the Android back button works. |
| Logging out by accident | A **"Log out?" confirmation** window. |
| Too much hassle (typing a credential ID) | Removed. **Finishing the last topic sends the course for review automatically.** |
| One admin can't check everyone | The **university (client) can approve its own students**; the admin can still review all. |
| The "Book and pass the official exam" checkbox proved nothing | **Removed**; the review step does that job. |
| Students could skip ahead | **Quizzes unlock in order.** |
| A study experience was wanted | **In-app lessons, quizzes and a timed exam** for Azure AI Fundamentals. |
| The client's reports and chart were simulated | **Removed**, and the dashboard numbers are now **real**. |
| A certificate was wanted | **PCT certificate with a verification code**, plus a Verify page for the admin, client and public. |

---

## 11. Honesty and copyright

- **Study content is original.** Lessons and questions were written in our own words from
  Microsoft's *public* list of exam skills. Nothing was copied from Microsoft's courses, and we
  **never use real exam questions** (candidates sign an agreement not to share them). We only
  *link* to the free official training. Every quiz says: *"written by the PCT team, not official
  exam questions"*.
- **The certificate is PCT's own**, with our own design and no provider logos, and it states
  *"This is not an official Microsoft certification; official certifications are awarded only by
  Microsoft"*. Copying a provider's certificate would be impersonation.
- **Success Blueprints are fictional samples**, clearly labelled, so we don't invent stories about
  real people.
- **Every number in the app is real** (the simulated chart and reports were removed).

---

## 12. Limitations and future work (be ready to say these honestly)

- **Not deployed yet.** It runs on our computer (web + Expo Go on the phone). The plan: Vercel
  (web), Railway (API + MySQL), EAS Build (Android APK).
- **In-app lessons and quizzes exist for one certification only** (a demonstration); the other 29
  use checklists. Adding another means adding one content file, with no code changes.
- **Admins can't edit study topics or quiz questions from the app yet**; they come from the seed
  files.
- The practice-exam **timer runs in the app**; the server records the result but doesn't enforce
  the time.
- The certificate image is **SVG** (opens in any browser, can be saved or printed), not PNG or PDF.
- Removing a completed certification from the tracker also removes its certificate.
- On phones the login token is kept in AsyncStorage; a production version should use the phone's
  secure storage (expo-secure-store).
- From the report's "out of scope" list: live provider APIs, Google/GitHub login, exam
  registration, payments.

---

## 13. Numbers at a glance

| | |
|---|---|
| Platforms | Android, iOS, Web (one code base) |
| Languages | English + Arabic (198 texts each, right-to-left support) |
| Roles | 3 (student, client, admin) |
| Certifications / domains / roadmaps | 30 / 6 / 6 |
| In-app study | 1 certification: 4 lessons, 24 quiz questions + 15-question timed exam |
| App screens | 27 |
| API routes | ~60 |
| Database tables / migrations | 14 / 22 |
| Automated tests | 116 (all passing) |
| Demo accounts | 3 role accounts + 12 demo students (password `Pct12345`) |

---

## 14. Likely committee questions — short answers

**Why one Expo app instead of separate Android/iOS/web apps?**
One code base means one team writes and tests it once and it runs everywhere. Expo Go let us test
on real phones instantly.

**Why MySQL and not a NoSQL database?**
Our data is clearly relational (users ↔ certifications ↔ topics ↔ reviews), and we need joins and
unique constraints, for example "a student tracks a certification only once" and "a
verification code is unique". MySQL was also part of the project report.

**How do you store passwords?**
Only a bcrypt hash (slow and salted). We never store or log the real password.

**How do you know a student really finished a course?**
The app records exactly what they completed (topics and quiz scores, graded by the server). Then a
person, the university or the admin, reviews it and approves it. Only then is a certificate
issued.

**Can a student cheat on the quizzes?**
The correct answers stay on the server until the student submits, the server does the grading,
and quizzes must be passed in order. Every attempt is recorded.

**Can someone fake a certificate?**
They can edit a picture, but the **verification code** will not match our database, so "Verify a
certificate" will say it doesn't exist. Codes are random (about 800 trillion possibilities)
and guessing is rate-limited.

**Is the certificate an official Microsoft/AWS certificate?**
No, and it says so on the certificate. It's a PCT certificate of *completing study on PCT*. Only
the provider awards its own certification.

**Did you copy Microsoft's course material?**
No. We wrote our own summaries and questions from the public list of exam skills, and we link to
Microsoft's free training.

**Can one university see another university's students?**
No. The server checks every request and answers "not found" for other institutions' students.
Automated tests check this.

**Why do the quizzes unlock in order?**
Like a real course, each lesson builds on the previous one. It also stops students from jumping
straight to the final exam.

**What happens if a reviewer rejects a course?**
The student sees the reason, the course goes back to "In progress", and when they redo the last
step it is sent for review again automatically.

**How did you test it?**
116 automated tests, type checking and linting, plus running the full flow against the real
database after every feature.

**What would you do next?**
Deploy it (Vercel, Railway, EAS), let admins edit lessons and questions in the app, add study
content for more certifications, and use secure storage for tokens on phones.

---

## 15. Running the demo

1. Terminal 1: `cd server` then `npm run dev` (MySQL must be running).
2. Terminal 2: `cd app` then `npx expo start`. Press `w` for the browser, or scan the QR code with
   **Expo Go** (same Wi-Fi).
3. Log in (password for all: **`Pct12345`**):
   - Student: `student@pct.test` (its Azure AI Fundamentals is completed, with certificate
     `PCT-3TYWW-SWKWF`)
   - Client: `client@pct.test` (3 courses waiting in **Reviews**)
   - Admin: `admin@pct.test`
   - Demo students: `demo.student1@demo-uni.test` … `demo.student12@demo-uni.test`

**A good 5-minute demo path:** student adds a certification → studies a lesson and passes a quiz
→ (show the quiz lock) → client opens **Reviews** and approves → student opens the
**certificate** → client uses **Verify certificate** with the code.

More detail: `docs/EXPLAINED.md` (simple explanations of each part), `docs/DECISIONS.md` (every
technical decision and why), `docs/PROJECT_SPEC.md` (the requirements).
