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
- **discover** certifications (30, in 6 domains, searchable from the Roadmaps page),
- **plan** them (step-by-step career roadmaps),
- **study and track** them (a checklist per certification, and **full in-app courses** with
  videos, slides and quizzes for three certifications),
- **get approved** by their university or the platform admin,
- and **receive a PCT certificate of completion** (also as a PDF) with a code anyone can verify.

It also gives **universities ("clients")** a view of their own students' progress, and gives
**admins** full control of the content.

PCT does **not** register people for official exams or take payments. It links to each provider's
official exam page.

---

## 2. The three users (roles)

| Role | Who | What they can do |
|---|---|---|
| **Student** | CS students / early-career people | Find certifications, add them to their tracker, study (checklist, or a full course), follow roadmaps, read Success Blueprints, see their dashboard, get certificates. |
| **Client** | A university, college or company | See *its own* students only: their progress, topics and quiz scores; **approve or reject** their finished courses; **verify certificates**; manage its join code. |
| **Admin** | The platform owner | Manage certifications, roadmaps, users and Success Blueprints; see any student's progress; approve or reject any finished course; verify certificates. |

A student joins a university by typing the university's **join code** when signing up.

---

## 3. The student journey (the core of the app)

```
 Roadmaps / search ──► Add to tracker ──► Study (tick topics, or finish course chapters)
                                                       │
                                     every topic done  ▼
                                   Sent for review AUTOMATICALLY
                                                       │
                 ┌─────────────────────────────────────┴─────────────────────┐
                 ▼ Client or Admin approves                ▼ Rejects with a reason
        Completed + PCT certificate                Back to "In progress"; the student
        with a verification code (+ PDF)           fixes it and it is sent again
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

### Full in-app courses (three certifications)
Three certifications have a complete course inside the app:
- **Microsoft Certified: Azure AI Fundamentals** (exam **AI-901**, which replaced AI-900 in June
  2026): 6 chapters, 29 lessons, 43 questions.
- **Google Advanced Data Analytics Certificate**: 6 chapters, 22 lessons, 30 questions.
- **Cisco Certified Network Associate (CCNA)**: 6 chapters, 24 lessons, 30 questions.

How a course works:
- Each **chapter** has lessons in a fixed order: **videos**, a short **slide deck** and a **quiz**.
- **Videos** are played from the providers' **official YouTube channels** (only linked, never
  copied). On the web the player counts the seconds really watched (90% needed), and the lesson
  also finishes when the video reaches its end. On phones the video opens in the phone's in-app
  browser, and an "I finished this video" button appears when the student comes back.
- **Slides** are written by our team in English and Arabic. The student must reach the last slide.
- **Quizzes** need **70%**. Retries are allowed, and the best score is kept. **The server marks the
  answers**; the app never receives the correct answers before submitting.
- **Everything unlocks in order:** a lesson opens only after the previous one, and a chapter only
  after the previous chapter. The server enforces this (a locked lesson answers "403").
- Each chapter is one topic in the checklist, and it is **ticked automatically** when its lessons
  are finished. Finishing every chapter sends the course for review.

The other 27 certifications use a simple checklist of study topics (based on each provider's
public exam topics) that the student ticks.

---

## 4. All features, by area

**Student**
- Sign up / log in (email + password), optional university join code at sign-up.
- Dashboard: tracked, completed, in progress and awaiting review counts; the "recommended next
  certification" from saved roadmaps; each tracked certification with status, percentage and a
  progress bar.
- **Roadmaps page:** 6 domain tabs; the chosen domain's roadmap shows right away, step by step
  from beginner to advanced, with "Save roadmap". A **search box** at the top finds any of the 30
  certifications (this replaced the old Catalogue tab).
- Certification details page: description, difficulty, study weeks, a link to the official exam
  page, status and progress, the checklist, and **"Open the course"** for the three course
  certifications.
- **Course page:** chapters with lock / done marks, and video, slides and quiz lessons.
- Success Blueprints: example career journeys (clearly marked as **fictional sample profiles**).
- Profile: name, bio, language (English/Arabic), log out.
- Certificate page: the PCT certificate (always in English) and a **PDF** to download, print or
  share.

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
- On phones, the bottom menu shows a **label under each icon**, and the keyboard never covers a
  text field.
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
  - **controllers**: the rules, for example "a lesson is locked until the previous one is done".
  - **repositories**: the only place that talks to the database.
- **Database**: 17 tables, created by **27 numbered migration files** (each one changes the
  database one step, so every computer ends up with the same structure). A **seed** script fills
  in the demo data and the three courses.
- **Online:** the API and its MySQL database run on **Railway**, and the web version on
  **Vercel**. Each time the server starts online, it runs any new migrations by itself.

---

## 6. Tools we used, and why

| Tool | What it does | Why we chose it |
|---|---|---|
| **Expo (SDK 58) + React Native 0.88** | Builds the app | **One code base for Android, iOS and the web**, instead of three apps. Testing on a real phone is instant with **Expo Go** (scan a QR code). |
| **Expo Router** | Navigation between screens | Each file in `src/app/` is a screen, so the folder structure *is* the app's map. Routes are type-checked. |
| **TypeScript** | JavaScript with types | Catches mistakes before running, for example a wrong field name. Used in both the app and the server. |
| **i18next + react-i18next** | English/Arabic text | All text lives in `en.json` and `ar.json` (235 texts each), with no hard-coded text, and Arabic switches the layout to right-to-left. |
| **Node.js + Express 5** | The API server | Same language as the app (TypeScript), simple, very widely used and documented. |
| **MySQL** (with **mysql2**) | The database | Relational data (users, certifications, tracker rows, courses) fits tables well. MySQL was required by the project report. mysql2 supports **parameterised queries** (protection against SQL injection). |
| **bcryptjs** | Hashes passwords | Passwords are never stored, only a slow, salted hash. We chose bcrypt*js* (pure JavaScript, same algorithm) so installation works on Windows without extra compilers. |
| **JSON Web Tokens (jsonwebtoken)** | Login sessions | After login the server gives a signed token, valid for **24 hours**, and the app sends it with each request. |
| **zod** | Checks every input | Every request body is validated (types, lengths, formats) before it is used. |
| **helmet** | Secure HTTP headers | Adds standard browser-security headers in one line. |
| **express-rate-limit** | Limits repeated requests | Stops password guessing on login/sign-up, and code guessing on certificate verification. |
| **cors** | Controls which websites may call the API | Only our app's web address is allowed (plus local Wi-Fi addresses during development). |
| **pdfkit** | Creates the certificate PDF | A small JavaScript library that draws the PDF on the server, so it looks the same on every device. |
| **YouTube player** (web) and **expo-web-browser** (phones) | Plays the course videos | The official YouTube player can tell us how many seconds were really watched. On phones YouTube blocks its player inside apps, so the video opens in the phone's in-app browser instead. |
| **AsyncStorage** | Remembers the login on the device | The user stays logged in for up to 24 hours. |
| **Jest + Supertest** | Automated tests | Supertest sends real HTTP requests to the server in tests, without opening a network port. |
| **ESLint** | Code style checker | Finds common React mistakes. |
| **Git + GitHub** | Version history | Every change is a small, described commit, so we can see and undo any step. |
| **Railway** | Hosts the API + MySQL online | Builds and runs the server from our repository, with a managed MySQL database. |
| **Vercel** | Hosts the web version | Simple hosting for the exported web app. |
| **Planned:** EAS Build | Android APK | Builds the Android installation file in the cloud. *(Not built yet — see §12.)* |

---

## 7. The database (17 tables)

| Table | Stores |
|---|---|
| `users` | Everyone who can log in: name, email, **password hash**, role, language, institution, active/suspended |
| `institutions` | Universities/companies and their **join code** |
| `domains` | The 6 career domains (English + Arabic names) |
| `certifications` | The 30 certifications: provider, domain, difficulty, study weeks, official link, descriptions |
| `user_certs` | **The tracker**: which student tracks which certification, the status, dates, reviewer, rejection reason and **certificate verification code** |
| `cert_topics` | The study checklist for each certification (for a course, one topic per chapter) |
| `user_cert_topics` | Which topics each student has completed |
| `course_chapters` | The chapters of each course, each linked to one checklist topic |
| `course_lessons` | The lessons: type (video / slides / quiz), order, minutes, video link, slide text, source link |
| `user_lesson_progress` | Which lessons each student has finished, and their best quiz score |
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
7. **The rules are enforced on the server, not only in the app.** Locked lessons and chapters,
   automatic status, "only reviewers can approve": a modified app or a direct request can't bypass
   them.
8. **Quiz answers never leave the server** before the student submits.
9. **The certificate is safe**: names are escaped in the certificate image and drawn as plain text
   in the PDF, so typing code into a name can't inject anything.
10. **Secrets live only in `.env`** (never uploaded to GitHub). Only `.env.example` is shared.
11. A wrong login always shows one general message ("Email or password is incorrect"), so it
    never reveals which part was wrong.
12. **Suspended accounts can't log in** (the admin can suspend or reactivate any user).
13. **The online version uses HTTPS** (provided by Railway and Vercel).

---

## 9. Testing and quality

- **143 automated server tests** (Jest + Supertest) in 12 test files. They cover login and
  sign-up, roles, the tracker and automatic status, quizzes, **courses** (unlock order, the 90%
  video rule, slides, quizzes, finishing a course), reviews and the client's limits, student
  progress, and certificates and verification. **All pass.**
- **TypeScript type checking** and **ESLint** for the app (0 errors).
- After each feature we also ran the **real flow against the real database**, for example:
  finish a course → it's sent for review → the client approves → the certificate is issued → the
  code verifies.
- Screens were also checked in a real browser and on a real phone.
- Every change was saved as a separate **git commit** with a clear message.

---

## 10. Changes we made after feedback (and why)

| Feedback / problem | What we changed |
|---|---|
| Supervisor: "the student shouldn't change the status by tapping" | The status is now **automatic** (checklist → review → approval). Tapping the badge does nothing. |
| Roadmap steps could only be added, not opened | Tapping a step opens the **certification details** page. |
| No back button on phones | A **Back** button on every detail page (now a clearer button), and the Android back button works. |
| Logging out by accident | A **"Log out?" confirmation** window. |
| Too much hassle (typing a credential ID) | Removed. **Finishing the last topic sends the course for review automatically.** |
| One admin can't check everyone | The **university (client) can approve its own students**; the admin can still review all. |
| The "Book and pass the official exam" checkbox proved nothing | **Removed**; the review step does that job. |
| Students could skip ahead | **Lessons and chapters unlock in order.** |
| A real study experience was wanted | **Full courses** (videos, slides, quizzes) for three certifications. |
| The client's reports and chart were simulated | **Removed**, and the dashboard numbers are now **real**. |
| A certificate was wanted | **PCT certificate with a verification code**, a **PDF** to download, and a Verify page for the admin, client and public. |
| Two places to find certifications (Catalogue and Roadmaps) | The Catalogue tab was removed; **search now lives on the Roadmaps page**, and the chosen domain's roadmap shows right away. |
| Phone menu icons had no names | A **label under each icon** in the bottom menu. |

---

## 11. Honesty and copyright

- **Study content is original or linked, never copied.** Slides and questions were written in our
  own words from each provider's *public* list of exam skills. Videos are only **played from the
  providers' official YouTube channels**; we never download or re-upload them. Each lesson links to
  the official page it is based on. We **never use real exam questions** (candidates sign an
  agreement not to share them).
- **The certificate is PCT's own**: our own design, the PCT name, no provider logos, and it says the
  student "has completed the **PCT study track** for" the course. It does not claim to be the
  provider's certification. *Note:* an earlier version also printed "This is not an official …
  certification"; that line is no longer on the certificate, so be ready to explain that the PCT
  name and "PCT study track" make clear it is not the provider's certification.
- **Success Blueprints are fictional samples**, clearly labelled, so we don't invent stories about
  real people.
- **Every number in the app is real** (the simulated chart and reports were removed).

---

## 12. Limitations and future work (be ready to say these honestly)

- **No Android APK yet.** The web version and the API are online; on phones we use Expo Go. The
  plan is EAS Build for the APK.
- **Full courses exist for three certifications only**; the other 27 use checklists. Adding another
  course means adding one content file, with no code changes.
- **Admins can't edit courses, topics or questions from the app yet**; they come from the seed
  files.
- **Video watching is reported by the app.** The server can't see the video, so it trusts what the
  app reports (90% on the web; on phones only "opened and came back"). On the web, skipping to the
  end also finishes a video (kept for the demo). The quizzes, marked on the server, are the real
  check.
- **Change password and join code** are supported by the server but not on the Profile screen yet
  (a student can join a university with the code at sign-up).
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
| Languages | English + Arabic (235 texts each, right-to-left support) |
| Roles | 3 (student, client, admin) |
| Certifications / domains / roadmaps | 30 / 6 / 6 |
| Full courses | 3 certifications: 18 chapters, 75 lessons, 103 original quiz questions |
| App screens | 28 |
| API routes | ~65 |
| Database tables / migrations | 17 / 27 |
| Automated tests | 143 (all passing) |
| Online | API + MySQL on Railway, web on Vercel |
| Demo accounts | 3 role accounts + 12 demo students (password `Pct12345`) |

---

## 14. Likely committee questions — short answers

**Why one Expo app instead of separate Android/iOS/web apps?**
One code base means one team writes and tests it once and it runs everywhere. Expo Go let us test
on real phones instantly.

**Why MySQL and not a NoSQL database?**
Our data is clearly relational (users ↔ certifications ↔ chapters ↔ lessons ↔ reviews), and we need
joins and unique constraints, for example "a student tracks a certification only once" and "a
verification code is unique". MySQL was also part of the project report.

**How do you store passwords?**
Only a bcrypt hash (slow and salted). We never store or log the real password.

**How do you know a student really finished a course?**
The app records exactly what they completed (lessons, topics and quiz scores marked by the server).
Then a person, the university or the admin, reviews it and approves it. Only then is a certificate
issued.

**Can a student cheat on the quizzes?**
The correct answers stay on the server until the student submits, the server does the marking,
lessons unlock in order, and every attempt is recorded.

**Can a student skip the videos?**
Partly, and we say so honestly: the server can't watch a video, so it trusts the app's report. On
the web the app counts the seconds really watched, but skipping to the end also counts (kept for
the demo). The quizzes, marked on the server, are what prove the student learned.

**Can someone fake a certificate?**
They can edit a picture or PDF, but the **verification code** will not match our database, so
"Verify a certificate" will say it doesn't exist. Codes are random (about 800 trillion
possibilities) and guessing is rate-limited.

**Is the certificate an official Microsoft/Cisco/Google certificate?**
No. It's a PCT certificate: it carries the PCT name, says the student completed the "PCT study
track" for the course, and has no provider logos. Only the provider awards its own certification.

**Did you copy the providers' course material?**
No. We wrote our own slides and questions from the public lists of exam skills. Videos are played
from the providers' official YouTube channels, not copied, and each lesson links to its official
source.

**Can one university see another university's students?**
No. The server checks every request and answers "not found" for other institutions' students.
Automated tests check this.

**Why do lessons unlock in order?**
Like a real course, each lesson builds on the previous one. It also stops students from jumping
straight to the final quiz.

**What happens if a reviewer rejects a course?**
The student sees the reason, the course goes back to "In progress", and when they redo the last
step it is sent for review again automatically.

**How did you test it?**
143 automated tests, type checking and linting, plus running the full flow against the real
database after every feature.

**What would you do next?**
Build the Android APK, let admins edit courses in the app, add courses for more certifications,
and use secure storage for tokens on phones.

---

## 15. Running the demo

1. Terminal 1: `cd server` then `npm run dev` (MySQL must be running).
2. Terminal 2: `cd app` then `npx expo start`. Press `w` for the browser, or scan the QR code with
   **Expo Go** (same Wi-Fi).
3. Log in (password for all: **`Pct12345`**):
   - Student: `student@pct.test`
   - Client: `client@pct.test` (3 courses waiting in **Reviews**)
   - Admin: `admin@pct.test`
   - Demo students: `demo.student1@demo-uni.test` … `demo.student12@demo-uni.test` (several have
     completed courses with certificates)
4. To find a certificate code for **Verify certificate**: Admin → **Users** → **View progress** on a
   demo student with a completed course. (Codes are new every time `npm run seed` runs.)

**A good 5-minute demo path:** student → **Roadmaps** → search "CCNA" → **Add to my tracker** →
**Open the course** → watch a video, go through the slides, pass a quiz (show the locks) → client
opens **Reviews** and approves one of the waiting courses → log in as that student and open the
**certificate** and its **PDF** → client uses **Verify certificate** with the code.

More detail: `docs/EXPLAINED.md` (simple explanations of each part), `docs/DECISIONS.md` (every
technical decision and why), `docs/PROJECT_SPEC.md` (the requirements).
