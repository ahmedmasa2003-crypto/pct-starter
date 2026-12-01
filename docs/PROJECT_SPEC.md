# Professional Certification Tracker — Project Specification

Source: graduation report "Professional Certification Tracker", Department of Computer Science,
Majmaah University, 2026. Supervisor: Dr. Abdullah Alhussein.
Team: Ahmed Mohammed Algarni, Ahmed Khaled Albader, Osama Saleh Alhuwayrini,
Fahad Abdulrahman Albader, Sulaiman Algasoumi.

## 1. What the app is
A platform that helps Computer Science students plan and track professional certifications
(AWS, Cisco, CompTIA, Microsoft, Google...). It gives:
1. Secure sign up / login
2. A personal dashboard with progress and a "recommended next certification"
3. Career roadmaps for 6 domains: Cloud Computing, Cybersecurity, Software Engineering,
   Data Science, Networking, Artificial Intelligence
4. A searchable certification catalogue
5. "Success Blueprints": the certification journeys of industry professionals
6. A profile page

It runs as **one Expo app** on Android, iOS and Web. It does NOT register people for exams or take
payments — it links to the official provider website.

## 2. User roles
| Role | Who | Where they land after login |
|---|---|---|
| student | CS students / early-career professionals | Student dashboard |
| admin | Platform administrators | Admin dashboard |
| client | A university, college or company watching its own students/employees | Client dashboard |

Students may enter an optional **institution join code** at sign up (or later in profile) to link
their account to a client institution.

## 3. Functional requirements

### 3.1 Student
- Create account (full name, email, password) with real-time validation; after sign up go to login.
- Log in with email + password. Wrong credentials → one generic error ("Email or password is
  incorrect"), never say which field is wrong.
- Browse catalogue; search by name; filter by domain, provider, difficulty.
- Certification details page with description, difficulty, study time, and "Go to official exam
  page" button (opens provider link).
- Add certification to personal tracker. Remove from tracker. Max 2 taps from dashboard to
  add/update. The student does **not** set the status by hand (supervisor feedback, see
  DECISIONS.md "Automatic tracker status"). Each certification has a study checklist, and the
  status follows it: no topics ticked → planned, some ticked → in progress, every topic done →
  sent for review automatically (pending review), to the admin and the student's institution. A
  reviewer approves it → completed (with completed date), or rejects it with a reason → back to
  planned / in progress (depending on ticked topics); finishing the last topic again re-sends it.
- Certificate of completion: an approved course gives the student a PCT certificate (PCT's own
  design, never the provider's, clearly "not an official <provider> certification") with a unique
  verification code. Viewable in the app and as an image (SVG) to save or print. Anyone can check
  a code on the public "Verify a certificate" page (no login). The status is shown with a percentage
  (ticked topics ÷ all topics; completed = 100%).
- In-app study (demo for one certification, Azure AI Fundamentals / exam AI-901): each topic has
  an original lesson summary (EN + AR), a link to the provider's free official training and a quiz
  of original questions. A timed practice exam mixes all topics. Passing (≥ 70%) ticks the topic
  automatically; quiz topics cannot be ticked by hand. Quizzes unlock in order: each quiz (and the
  final practice exam) opens only after every earlier quiz is passed; lessons stay readable. Questions are never real exam questions and
  are labelled "written by PCT — not official".
- Roadmaps: domain tabs at the top; each roadmap is a vertical step-by-step flow of certifications
  with a short note and prerequisites; each step shows the student's own status; "Save roadmap".
- Dashboard: total tracked, completed, in progress; circular progress chart; "Recommended next
  certification" = first step in the saved roadmap(s) that is not completed.
- Success Blueprints: list + detail page (name, current role, employer, bio, timeline of
  certifications with dates).
- Profile: edit name, bio, language (EN/AR), institution join code; change password; log out.

### 3.2 Admin
- Admin dashboard: total users, certifications in catalogue, total tracked certifications across
  all users, published blueprints; quick cards to each management screen.
- Certification management: add / edit / delete (name, provider, domain, difficulty, study weeks,
  exam link, description EN + AR); filter by domain or provider. Changes show immediately.
- Roadmap management: create roadmap per domain, add/reorder/remove steps.
- User management: searchable table (name, email, registration date, certs tracked, status);
  view profile, reset password (admin sets a temporary password), suspend/activate, delete
  (with confirmation).
- Success Blueprint management: create, edit, preview, publish/unpublish, delete. Each has
  name, role, employer, bio, and a list of certifications with achieved dates.

### 3.3 Client (institution)
- Client dashboard: total enrolled users, certifications completed this month, most pursued
  domain, cohort completion rate (completed ÷ tracked). All real numbers; the "completions over
  time" chart was removed (Ahmed's decision; there was no history to draw it from).
- Student progress overview: table (name, domain, completed, in progress, completion %);
  filter by domain, status, timeframe; tap a row → read-only view of that student's tracker.
- ~~Reports with CSV/PDF export~~: removed (Ahmed's decision). The Students list and each
  student's progress page give the institution what it needs.
- Reviews: approve or reject its own students' finished courses.
- Settings: institution name, show the join code, regenerate join code.
- A client only ever sees users of their own institution.

## 4. Non-functional requirements
- **Accessibility:** responsive (phone, tablet, desktop); WCAG 2.1 AA contrast; screen-reader labels.
- **Performance:** screens load < 3 s; API responses < 1 s; supports 100 concurrent users.
- **Security:** bcrypt hashing; HTTPS in production; zod validation on every input;
  parameterised SQL only; helmet; rate limit on auth routes; JWT expires after 24 h;
  role checks on every protected route; suspended users cannot log in.
- **Usability:** a new user can register and reach the dashboard within 3 minutes.
- **Language:** English and Arabic, with correct right-to-left layout in Arabic.

## 5. Database (MySQL 8)
Based on the report (users, certifications, domains, user_certs, roadmaps, saved_roadmaps,
blueprints) plus the small extra tables needed to make the features work.

```
institutions   (id, name, type ENUM('university','college','company'), join_code UNIQUE, created_at)
users          (id, full_name, email UNIQUE, password_hash, role ENUM('student','admin','client'),
                bio, language ENUM('en','ar') DEFAULT 'en', institution_id FK NULL,
                status ENUM('active','suspended') DEFAULT 'active', created_at)
domains        (id, slug UNIQUE, name_en, name_ar, icon)
certifications (id, name, provider, domain_id FK, difficulty ENUM('beginner','intermediate','advanced'),
                study_weeks INT, exam_url, description_en, description_ar, created_at, updated_at)
user_certs     (id, user_id FK, certification_id FK,
                status ENUM('planned','in_progress','pending_review','completed'),
                started_at, completed_at, notes, credential_id, credential_url, submitted_at,
                reviewed_at, reviewed_by FK NULL, review_note, verification_code UNIQUE NULL,
                UNIQUE(user_id, certification_id))
cert_topics    (id, certification_id FK, topic_order, title_en, title_ar,
                UNIQUE(certification_id, topic_order))
user_cert_topics (user_cert_id FK, topic_id FK, completed_at, PRIMARY KEY(user_cert_id, topic_id))
                (cert_topics also has summary_en, summary_ar, learn_url, time_limit_minutes)
quiz_questions (id, topic_id FK, question_order, question_en, question_ar, options_json JSON,
                correct_index, explanation_en, explanation_ar)
quiz_attempts  (id, user_cert_id FK, topic_id FK, score, total, passed, created_at)
roadmaps       (id, domain_id FK, title_en, title_ar, description_en, description_ar)
roadmap_steps  (id, roadmap_id FK, certification_id FK, step_order INT, note_en, note_ar)
saved_roadmaps (user_id FK, roadmap_id FK, saved_at, PRIMARY KEY(user_id, roadmap_id))
blueprints     (id, full_name, current_role, employer, bio, photo_url,
                status ENUM('draft','published') DEFAULT 'draft', is_sample BOOL DEFAULT TRUE, created_at)
blueprint_certs(id, blueprint_id FK, certification_id FK, achieved_date)
```
Use migration files (numbered SQL files) and a seed script.

## 6. Seed data
- 6 domains (EN + AR names).
- ~30 certifications (about 5 per domain) from AWS, Microsoft, Google, CompTIA, Cisco, ISC2,
  NVIDIA, EC-Council, Meta, IBM, GitHub, etc. Use the provider's **official** certification page
  as `exam_url`. Do NOT store prices. Show a note in the app: "Check fees and exam details on
  the official site."
- 1 roadmap per domain, beginner → advanced, 4–5 steps.
- 5 Success Blueprints. These must be **clearly fictional sample profiles** (`is_sample = true`,
  shown with a "Sample profile" badge) — do not invent histories for real named people.
  Admins will replace them with real profiles (with permission) later.
- Demo accounts (print them in README; passwords must be changed before real use):
  `admin@pct.test`, `student@pct.test`, `client@pct.test`, plus ~15 demo students linked to a demo
  university with varied progress so the client charts look real.

## 7. API (REST, JSON, prefix `/api`)
- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- `GET /domains`, `GET /certifications?search&domain&provider&difficulty`, `GET /certifications/:id`
- `GET/POST/DELETE /me/certs`, `GET /me/certs/:certId`, `PUT /me/certs/:certId/topics/:topicId`
  — personal tracker + study checklist (finishing every topic sends it for review)
- `GET /admin/reviews`, `POST /admin/reviews/:id/approve`, `POST /admin/reviews/:id/reject` (all students)
- `GET /client/reviews`, `POST /client/reviews/:id/approve`, `POST /client/reviews/:id/reject`
  (only the institution's own students)
- `GET /admin/users/:id/progress`, `GET /client/students/:id/progress` — one student's full progress
- `GET /me/certs/:certId/certificate` — the student's own certificate (after approval)
- `GET /verify/:code`, `GET /verify/:code/certificate.svg` — public, rate-limited verification + image
- `GET/POST /me/certs/:certId/topics/:topicId/quiz` — load a quiz (no answers) / submit answers
  (graded on the server)
- `GET /roadmaps?domain`, `GET /roadmaps/:id`, `POST/DELETE /me/roadmaps/:id`
- `GET /me/dashboard`
- `GET /blueprints`, `GET /blueprints/:id`
- `PATCH /me/profile`, `PATCH /me/password`
- `/admin/*` — stats, certifications, roadmaps, users, blueprints (admin only)
- `/client/*` — dashboard, students, students/:id, students/:id/progress, reviews, settings (client only)
- `GET /health`

## 8. Design
- Colours: green primary (e.g. `#15803D`), white background, dark gray text, light green
  surfaces. Check contrast. Support light mode (dark mode optional).
- Phone: bottom tab bar (Dashboard, Roadmaps, Catalogue, Blueprints, Profile).
- Desktop/tablet web: fixed left sidebar navigation.
- Admin and client areas use their own navigation, with data-dense tables on wide screens and
  cards on phones.
- Friendly empty states, loading skeletons, clear error messages, pull-to-refresh on mobile.
- App name: "PCT — Certification Tracker". Simple original logo (a check mark inside a badge).

## 9. Out of scope (future work, from the report)
Live provider APIs, Google/GitHub login, exam registration, payments.
