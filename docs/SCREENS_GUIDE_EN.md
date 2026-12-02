# PCT — App Screens Guide

*A short tour of every main screen, with a screenshot. Arabic version: [SCREENS_GUIDE_AR.md](SCREENS_GUIDE_AR.md).
Screenshots are from the web version on a wide screen (sidebar menu); on phones the same screens use a
bottom menu.*

---

## Part 1 — Student

### 1. Student dashboard
![Student dashboard](screenshots/01-student-dashboard.png)

- **Four counters:** tracked, completed, in progress and awaiting review.
- **Recommended next certification:** the first unfinished step of the student's saved roadmap.
- **Each tracked certification** shows its status with a percentage (for example "In progress · 60%"),
  a progress bar and "3 of 5 topics done". Tapping it opens its checklist.
- *Point to mention:* the student never chooses the status; it updates automatically from their progress.

### 2. Roadmaps
![Roadmaps](screenshots/02-student-roadmaps.png)

- One roadmap per domain, chosen with the **domain tabs** at the top (6 domains).
- The **"Saved"** badge means the student saved this roadmap; saved roadmaps feed the
  "recommended next certification".
- Opening a roadmap shows its steps from beginner to advanced; each step opens the certification details.

### 3. Certification catalogue
![Certification catalogue](screenshots/03-student-catalogue.png)

- **Search** by name and **filter** by domain.
- Each card shows the provider, domain, study time and a **difficulty badge** (Beginner,
  Intermediate, Advanced).

### 4. Catalogue (more certifications)
![Catalogue, more certifications](screenshots/04-student-catalogue-more.png)

- The catalogue has **30 certifications** from AWS, Microsoft, Google, CompTIA, Cisco, ISC2,
  EC-Council and others, across 6 domains. Tapping a card opens its details.

### 5. Success Blueprints
![Success Blueprints](screenshots/05-student-blueprints.png)

- Example career journeys: a role, an employer, and the certifications that led there.
- Each is clearly labelled **"Sample profile"**. These are fictional, so we don't invent stories about
  real people.

### 6. Profile
![Profile](screenshots/06-student-profile.png)

- Edit name and bio, **switch the language** (English ↔ العربية, which also flips the layout to
  right-to-left), and log out (with a "Log out?" confirmation).

### 7. Certification details with study checklist
![Certification details and checklist](screenshots/07-student-checklist.png)

- The description, difficulty, study time, and a link to the **official exam page**.
- **Status and progress** ("In progress · 60%", 3 of 5 topics).
- **Study checklist:** the student ticks topics as they finish them. When every topic is done, the
  course is **sent for review automatically**.

### 8. In-app study (Azure AI Fundamentals), completed
![In-app study completed](screenshots/08-student-study-completed.png)

- **"Study in the app":** this certification has lessons and quizzes inside PCT, with a note that the
  questions are written by PCT, not official exam questions.
- **Each topic is a lesson + quiz** (6 questions), and the last one is a **timed practice exam** (15
  questions, 20 minutes). Each shows the best score; passing a quiz ticks the topic.
- **"Verified and completed"** with the date, and a link to **View your certificate**.
- *Point to mention:* quizzes unlock in order, and the server grades the answers.

### 9. Certificate of completion
![Certificate of completion](screenshots/09-student-certificate.png)

- PCT's own certificate: student name, course, provider, date and a unique **verification code**
  (`PCT-3TYWW-SWKWF`).
- It states clearly that it is **not an official Microsoft certification**.
- **Open certificate image** opens it as an image file to save, print or attach to a CV.

---

## Part 2 — Admin

### 10. Admin dashboard
![Admin dashboard](screenshots/10-admin-dashboard.png)

- Platform totals: users, certifications, tracked certifications, published blueprints, and
  **courses waiting for review**.

### 11. Manage certifications
![Manage certifications](screenshots/11-admin-certifications.png)

- **Add** a certification (name and provider) and **delete** existing ones. Changes appear in the
  catalogue immediately.

### 12. Manage roadmaps
![Manage roadmaps](screenshots/12-admin-roadmaps.png)

- Each domain's roadmap with numbered steps. The admin can **reorder** steps (↑ ↓) or **delete** them.

### 13. Manage users
![Manage users](screenshots/13-admin-users.png)

- Search users; for each one: **View progress** (students), **Suspend/Activate**, **Reset password**
  and **Delete**.
- *Point to mention:* suspended accounts can't log in.

### 14. Reviews
![Reviews (admin)](screenshots/14-admin-reviews.png)

- Courses that students finished, **sent here automatically**. Each shows the student, "All 5 topics
  completed", the date sent, and **View full progress**.
- **Approve** → the course is completed and a certificate is issued. **Reject** → the admin must write a
  reason, which the student sees.
- The admin sees finished courses from **every** student.

### 15. Verify a certificate (admin)
![Verify a certificate (admin)](screenshots/15-admin-verify.png)

- Type a certificate's verification code to check that it's real. A valid code shows the student's
  name, course and date; a wrong one shows "No certificate found".

### 16. Manage Success Blueprints
![Manage blueprints](screenshots/16-admin-blueprints.png)

- **Create** a blueprint (name, role, employer), **Publish/Unpublish** it (only published ones are shown
  to students), or **Delete** it.

---

## Part 3 — Client (university)

### 17. Institution dashboard
![Institution dashboard](screenshots/17-client-dashboard.png)

- **Real numbers for this university only:** enrolled students, certifications completed this month,
  the most popular domain, and the completion rate (completed ÷ tracked).

### 18. Student progress
![Student progress list](screenshots/18-client-students.png)

- The university's **own students only**, with completed / in progress counts and a completion
  percentage, plus filters by domain. Tapping a student opens their full progress (topics, quiz scores,
  certificate codes).

### 19. Reviews (client)
![Reviews (client)](screenshots/19-client-reviews.png)

- The same review page as the admin's, but limited to **this university's students**. The university
  approves or rejects its own students' finished courses.
- *Point to mention:* a university can never see or approve another university's students; the server
  enforces this.

### 20. Verify a certificate (client)
![Verify a certificate (client)](screenshots/20-client-verify.png)

- The university can check any PCT certificate code, for example one submitted by an applicant.

### 21. Settings
![Settings](screenshots/21-client-settings.png)

- The university's name and its **join code** (`INST-6RWK1E`). Students type this code to join the
  university. **Regenerate code** creates a new one if the old code was shared too widely.
