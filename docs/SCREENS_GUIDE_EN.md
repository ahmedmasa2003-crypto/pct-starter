# PCT — App Screens Guide

*A short tour of every main screen, with a screenshot. Arabic version: [SCREENS_GUIDE_AR.md](SCREENS_GUIDE_AR.md).
Screenshots are from the web version on a wide screen (sidebar menu); on phones the same screens use a
bottom menu with a label under each icon.*

---

## Part 1 — Student

### 1. Student dashboard
![Student dashboard](screenshots/01-student-dashboard.png)

- **Four counters:** tracked, completed, in progress and awaiting review.
- **Recommended next certification:** the first unfinished step of the student's saved roadmap.
- **Each tracked certification** shows its status with a percentage (for example "In progress · 60%"),
  a progress bar and "3 of 5 topics done". Tapping it opens its details page.
- *Point to mention:* the student never chooses the status; it updates automatically from their progress.

### 2. Roadmaps
![Roadmaps](screenshots/02-student-roadmaps.png)

- One roadmap per domain, chosen with the **domain buttons** at the top (6 domains). The chosen
  domain's roadmap shows **right on this page**, with its description and **Save roadmap** ("Saved"
  once saved; saved roadmaps feed the "recommended next certification").
- Each **step** shows the certification, its provider, difficulty and study time, and where it is in the
  student's tracker ("Planned · 0%" or "Not in your tracker"). **View details** opens the certification.

### 3. Search for a certification
![Search for a certification](screenshots/03-student-search.png)

- Typing in the **search box** at the top of Roadmaps lists matching certifications from all **30**
  (AWS, Microsoft, Google, CompTIA, Cisco, ISC2, EC-Council and others), with the provider, domain,
  study time and a **difficulty badge**. Tapping a card opens its details.
- *Point to mention:* this replaced the old Catalogue tab, so finding and planning are in one place.

### 4. Certification details with a course
![Certification details with a course](screenshots/04-student-cert-course.png)

- At the top (not shown): a **Back** button, the description, difficulty, study time and a link to the
  **official exam page**.
- **Status and progress** ("In progress · 17%", 1 of 6 topics done).
- **Course box:** Cisco CCNA, Azure AI Fundamentals and Google Advanced Data Analytics have a full
  course. **Open the course** starts it.
- **Study checklist:** for a course, one item per chapter, **ticked automatically** when all its lessons
  are finished. (For the other certifications the student ticks the topics.) When every item is done,
  the course is **sent for review automatically**.

### 5. The course
![The course](screenshots/05-student-course.png)

- Progress for the whole course ("1 of 6 chapters completed").
- Each **chapter** shows its lessons with their type (**video**, **slides** or **quiz**) and minutes:
  ✓ finished, › open, 🔒 locked.
- Chapters that aren't open yet say **"Locked — finish the previous chapter first"**.
- *Point to mention:* lessons and chapters unlock in order, and the **server** enforces it (a locked
  lesson is refused, even by a direct request).

### 6. Video lesson
![Video lesson](screenshots/06-student-video.png)

- Videos come from the provider's **official YouTube channel** (here Cisco's). We only link to them;
  we never copy them.
- On the web the app counts the seconds really watched: **"Watched 0% — watch at least 90% to
  continue."** The lesson also finishes when the video reaches its end.
- On phones the video opens in the phone's in-app browser, and **"I finished this video"** appears when
  the student comes back.

### 7. Slides lesson
![Slides lesson](screenshots/07-student-slides.png)

- A short slide deck written by our team (English + Arabic) that sums up the chapter: "Slide 1 of 5",
  dots, and **Back / Next** buttons.
- The student must reach the **last slide** to finish the lesson.

### 8. Quiz lesson
![Quiz lesson](screenshots/08-student-quiz.png)

- "5 questions. Score **70%** or more to pass. You can retry as many times as you like — your best score
  is kept." Here the best score is 80%, so the quiz is **Done**.
- After submitting, the student sees the score, pass/fail and the correct answer for each question.
- *Point to mention:* our own questions, never real exam questions, and the **server marks** the
  answers (the app never gets them before submitting).

### 9. Certificate of completion
![Certificate of completion](screenshots/09-student-certificate.png)

- PCT's own certificate, always in English: the PCT badge, **"CERTIFICATE OF COMPLETION"**, the
  student's name, "has completed the **PCT study track** for" the course, the provider, the date and a
  unique **verification code** (here a demo student's CompTIA Cloud+ certificate).
- **Download PDF** gives the certificate as a PDF file to save, print or share.
- *Point to mention:* no provider logos, and anyone can check the code on the Verify page.

### 10. Success Blueprints
![Success Blueprints](screenshots/10-student-blueprints.png)

- Example career journeys: a role, an employer, and the certifications that led there.
- Each is clearly labelled **"Sample profile"**. These are fictional, so we don't invent stories about
  real people.

### 11. Profile
![Profile](screenshots/11-student-profile.png)

- Edit name and bio, **switch the language** (English ↔ العربية, which also flips the layout to
  right-to-left), and log out (with a "Log out?" confirmation).

---

## Part 2 — Admin

### 12. Admin dashboard
![Admin dashboard](screenshots/12-admin-dashboard.png)

- Platform totals: users, certifications, tracked certifications, published blueprints, and
  **courses waiting for review**.

### 13. Manage certifications
![Manage certifications](screenshots/13-admin-certifications.png)

- **Add** a certification (name and provider) and **delete** existing ones. Changes appear for
  students immediately.

### 14. Manage roadmaps
![Manage roadmaps](screenshots/14-admin-roadmaps.png)

- Each domain's roadmap with numbered steps. The admin can **reorder** steps (↑ ↓) or **delete** them.

### 15. Manage users
![Manage users](screenshots/15-admin-users.png)

- Search users; for each one: **View progress** (students), **Suspend/Activate**, **Reset password**
  and **Delete**.
- *Point to mention:* suspended accounts can't log in.

### 16. Reviews
![Reviews (admin)](screenshots/16-admin-reviews.png)

- Courses that students finished, **sent here automatically**. Each shows the student, "All 5 topics
  completed", the date sent, and **View full progress**.
- **Approve** → the course is completed and a certificate is issued. **Reject** → the admin must write a
  reason, which the student sees.
- The admin sees finished courses from **every** student.

### 17. Verify a certificate (admin)
![Verify a certificate (admin)](screenshots/17-admin-verify.png)

- Type a certificate's verification code to check that it's real. A valid code shows the student's
  name, course and date; a wrong one shows "No certificate found".

### 18. Manage Success Blueprints
![Manage blueprints](screenshots/18-admin-blueprints.png)

- **Create** a blueprint (name, role, employer), **Publish/Unpublish** it (only published ones are shown
  to students), or **Delete** it.

---

## Part 3 — Client (university)

### 19. Institution dashboard
![Institution dashboard](screenshots/19-client-dashboard.png)

- **Real numbers for this university only:** enrolled students, certifications completed this month,
  the most popular domain, and the completion rate (completed ÷ tracked).

### 20. Student progress
![Student progress list](screenshots/20-client-students.png)

- The university's **own students only**, with completed / in progress counts and a completion
  percentage, plus filters by domain. Tapping a student opens their full progress (topics, quiz scores,
  certificate codes).

### 21. Reviews (client)
![Reviews (client)](screenshots/21-client-reviews.png)

- The same review page as the admin's, but limited to **this university's students**. The university
  approves or rejects its own students' finished courses.
- *Point to mention:* a university can never see or approve another university's students; the server
  enforces this.

### 22. Verify a certificate (client)
![Verify a certificate (client)](screenshots/22-client-verify.png)

- The university can check any PCT certificate code, for example one submitted by an applicant.

### 23. Settings
![Settings](screenshots/23-client-settings.png)

- The university's name and its **join code** (`INST-6RWK1E`). Students type this code to join the
  university. **Regenerate code** creates a new one if the old code was shared too widely.
