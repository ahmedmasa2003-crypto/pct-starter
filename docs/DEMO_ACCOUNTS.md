# Demo Accounts

These are all the login accounts in the PCT databases.

- **Online database:** read from the live database (Railway, through the admin **Users** list) on
  15 December 2026. Login on the live API was confirmed for `admin@pct.test`, `student@pct.test`,
  `client@pct.test` and `demo.student1@demo-uni.test`.
- **Local database:** read from the local MySQL database (`pct`) on the same day.

All of these accounts are created by `server/scripts/seed.ts` (`npm run seed` in `server/`). They
all share one password and are all **active**.

**Password for every account below:** `Pct12345`

> These are demo accounts with a public password. Delete them, or change their passwords, before
> any real use.

---

## Role accounts (use these in the demonstration)

| Full name | Email | Password | Role | Institution |
|---|---|---|---|---|
| Demo Admin | admin@pct.test | Pct12345 | admin | — |
| Demo Student | student@pct.test | Pct12345 | student | Demo University |
| Demo Client | client@pct.test | Pct12345 | client | Demo University |

## Demo students (all in Demo University)

| Full name | Email | Password | Role |
|---|---|---|---|
| Ahmed Al-Qahtani | demo.student1@demo-uni.test | Pct12345 | student |
| Fatimah Al-Zahrani | demo.student2@demo-uni.test | Pct12345 | student |
| Khalid Al-Otaibi | demo.student3@demo-uni.test | Pct12345 | student |
| Reem Al-Shehri | demo.student4@demo-uni.test | Pct12345 | student |
| Turki Al-Ghamdi | demo.student5@demo-uni.test | Pct12345 | student |
| Hessa Al-Dosari | demo.student6@demo-uni.test | Pct12345 | student |
| Faisal Al-Harbi | demo.student7@demo-uni.test | Pct12345 | student |
| Amal Al-Malki | demo.student8@demo-uni.test | Pct12345 | student |
| Saad Al-Subaie | demo.student9@demo-uni.test | Pct12345 | student |
| Nawal Al-Rashidi | demo.student10@demo-uni.test | Pct12345 | student |
| Bandar Al-Mutairi | demo.student11@demo-uni.test | Pct12345 | student |
| Lama Al-Anazi | demo.student12@demo-uni.test | Pct12345 | student |

The 12 demo students have a mix of completed, in-progress and planned certifications, so the
admin and client screens have realistic data to show. The first three each have one course
waiting for review.

**Best student account to show progress:** `demo.student4@demo-uni.test` (Reem Al-Shehri) has 3
completed certifications with PCT certificates, 1 in progress and 1 planned. On a new installation,
`student@pct.test` starts with an empty tracker.

**Totals:**
- **Online:** 15 accounts (1 admin, 1 client, 13 students).
- **Local:** the same 15, plus one extra student, `ahmed@pct.test`. It was created by hand
  during testing, and its password was not recorded. The database stores only a bcrypt hash,
  so the password cannot be read back. If needed, reset it as admin: **Users → Reset
  password**.

## Institution join code

Students join an institution by typing its join code when they sign up. (The API also accepts
a join code later through `PATCH /api/me/profile`, but the Profile screen has no field for it yet.)

| Database | Demo University join code |
|---|---|
| Online | `DEMO-UNI-01` |
| Local | `INST-6RWK1E` (it was changed with **Settings → Regenerate code** during testing) |

**Warning:** In the local database there is also a second, empty "Demo University" with
`DEMO-UNI-01`. `npm run seed` created it after the code was changed. Do not press
**Regenerate code** during the live demonstration: the online code would change, and the docs
would no longer match.

---

## What each role can do

### Student

- Register (optionally with an institution join code) and log in.
- Browse the **30 certifications** in **6 domains**, search them, and open their details and
  official exam links.
- Add certifications to a personal **tracker**, and study with each one's topic checklist.
  The status (Planned → In progress → Awaiting review → Completed) changes automatically.
- Take the **full in-app courses** (videos, slides, quizzes) for three certifications:
  Microsoft Azure AI Fundamentals, Cisco CCNA and the Google Advanced Data Analytics
  Certificate. Lessons unlock in order. A finished course is sent for review automatically.
- Receive a **PCT completion certificate** (image + PDF) with a verification code after the
  course is approved.
- Follow and save **career roadmaps**, and read **Success Blueprints**.
- See a **dashboard** with totals and the recommended next certification.
- Edit their profile (name, bio, language) and switch between **English and Arabic**.

### Admin

- See platform-wide statistics on the dashboard.
- **Certifications:** add, edit and delete.
- **Roadmaps:** add, reorder and remove steps.
- **Users:**
  - search the user list;
  - suspend and reactivate accounts;
  - reset passwords and delete accounts;
  - view any student's full progress.

  The API can also create and edit users of any role (`POST` and `PATCH /api/admin/users`),
  but there is no screen for that yet.
- **Success Blueprints:** create, edit, publish/unpublish and delete.
- **Reviews:** approve, or reject with a reason, the finished courses of **all** students.
- **Verify** certificate codes.

### Client (university, college or company)

- See a dashboard for **its own institution only** (students, tracked and completed
  certifications).
- **Students:** list its students with a domain filter, and open a read-only report of each
  student's certifications, topics and quiz scores.
- **Reviews:** approve, or reject with a reason, the finished courses of **its own** students
  only.
- **Verify** certificate codes.
- **Settings:** see and regenerate the institution's join code.

### Without logging in

- Anyone can **verify a certificate** by its code on the public "Verify a certificate" page.
  It shows the student's name and the certification, never the email.

---

## Quick use

- **In the app:** type any email above and `Pct12345` into the login form.
- **From PowerShell (local server):**
  ```powershell
  curl.exe -X POST http://localhost:4000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"student@pct.test\",\"password\":\"Pct12345\"}"
  ```
