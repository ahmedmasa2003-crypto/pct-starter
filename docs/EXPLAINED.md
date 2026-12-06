# Explained (simple English)

(Claude Code adds a section after every phase.)

## Phase 1 — Project setup

We created two separate programs that live in one folder:

1. **`app`** — this is the actual application people will use. It is built with a tool called
   Expo, which lets us write the app once and it works on Android phones, iPhones, and in a
   web browser, all from the same code.
2. **`server`** — this is the "brain" that will store data (users, certifications, progress)
   and answer questions from the app. It is not connected to a real database yet — that is
   the next phase.

Right now the server only knows how to say "I'm alive" when you ask it (a "health check"). We
also set up:
- A safety check that stops the server from starting if important settings (like the database
  password) are missing — so mistakes are caught immediately instead of causing confusing bugs
  later.
- A first automated test, so we can prove the server works without a person having to click
  around and check by hand.
- Basic security tools (`helmet`, `cors`) that every web server should have from day one.

Nothing here talks to certifications, roadmaps, or logins yet. Phase 2 adds the database and
the ability to create an account and log in.

## Demo Mode — a working app with fake data

Ahmed asked for something he can show his supervisor right away, before the database is
finished. So instead of finishing Phase 2 first, we built **every screen the app needs**, but
made them work with realistic pretend data instead of a real server. Think of it like a movie
set: the building fronts look completely real, but there's nothing behind the walls yet.

What "fake" means here:
- **Login is not checking a password.** Type any email and any password and it lets you in.
  There are also 3 quick buttons — "Continue as Student", "Continue as Admin", "Continue as
  Client" — so anyone can jump straight into any of the app's three experiences.
- **All the certifications, roadmaps, success stories, and student names are made up**, but
  written to look like the real thing — real certification providers (AWS, Microsoft, Cisco...),
  real official links, plausible progress numbers.
- All of this fake data lives in one place: `app/src/mock/`. It's organized so that later,
  swapping in the real server just means changing the functions inside that folder — none of the
  screens themselves need to change.

What's real:
- The navigation, the design (green and white, matching the spec), the Arabic/English switch
  with right-to-left layout, and every button and screen actually work and respond.
- The `server/` folder from Phase 2 (the real database and login) still exists and is untouched
  — it's just not connected to the app yet. That connection happens when we come back to finish
  Phase 2.

To see it: run the app, and on the login screen tap any of the 3 "Continue as..." buttons.

## From pretend to real — connecting the actual database

After the demo looked good, we finished the real version underneath it. Think back to the
"movie set" idea from the last section — this is when we actually built the rooms behind the
walls.

What changed:
- The app now talks to a real MySQL database through the server, for everything: logging in,
  tracking certifications, admin changes, client views. Nothing is pretend anymore.
- The 3 quick login buttons now sign in with real test accounts that live in the database
  (`admin@pct.test`, `student@pct.test`, `client@pct.test`), instead of faking it.
- Anything a student does — add a certification, mark it complete, save a roadmap — is saved
  for real. Close the app and reopen it, and it's still there.
- We did not have to touch a single screen to make this switch. All the pretend data lived
  behind a small set of "data functions" (in `app/src/mock/`); we only changed what's inside
  those functions — from "look in a list" to "ask the real server" — and every screen kept
  working exactly the same, because they never talked to the data directly in the first place.

(At this stage the client's CSV/PDF report export was still simulated. It was later removed from
the app completely; see "Every number on the client dashboard is real" below.)

To see it: the server now needs a real MySQL database connected (see README.md "Setting up the
database"), then log in with `student@pct.test` / `Pct12345` (see `docs/DEMO_ACCOUNTS.md` for
every seeded test account).

## Why the student can't just tap "Completed" anymore

Before this change, a student could tap a certification's badge and it would switch from
"Planned" to "In progress" to "Completed". Our supervisor pointed out the problem: anyone could
claim any certificate with one tap, so the numbers on the dashboards meant nothing.

Now the app decides the status, in three steps:

1. **A study checklist.** Every certification has a short list of topics to study, taken from the
   provider's exam areas (for example, AWS Cloud Practitioner has "Cloud concepts", "Security",
   "Core services", "Billing"), followed by "Take a full practice exam". The student ticks topics
   as they finish them.
2. **The status follows the checklist by itself.** Nothing ticked = *Planned*. Anything ticked =
   *In progress*. The student never picks a status.
3. **Sent for review automatically, checked by a person.** When the student finishes the last
   topic, the app sends the course for review by itself; the student doesn't press anything. The
   status becomes *Awaiting review* and the checklist locks. The student's institution and the
   admin see it on their **Reviews** page, with the student's progress (topics done, quiz scores).
   They click **Approve** (the status becomes *Completed*, with the date) or **Reject** with a
   reason (the status goes back to *In progress*, and the student sees why; redoing the last step
   sends it again).

If the committee asks *"why not mark it completed automatically when all topics are done?"*:
because a person should confirm it. The app does everything it can automatically (status,
progress, sending for review), and a teacher or admin gives the final approval, the same way a
course isn't "passed" until someone signs it off.

If they ask *"where is this enforced?"*: on the **server**, not just in the app. Even if someone
skipped the app and sent requests directly, the server only sends a course for review when every
topic is really done, refuses changes to the checklist while it is being reviewed, and only lets
a reviewer (the admin or the student's own institution) approve. Automated tests check each of
these rules.

In the database this added two tables. `cert_topics` holds the checklist for each
certification, and `user_cert_topics` records which topics each student ticked. It also added
a few columns to `user_certs`: the credential ID, when it was sent, who reviewed it, and the
rejection reason.

## Roadmap steps now open the certification details

A roadmap is a list of certifications in a good order (beginner → advanced). Before, each step
was only a label. You could see the name, but you couldn't tap it to learn more. Now tapping a
step opens the same certification page you get from the catalogue: the description, how many
weeks of study it takes, the link to the official exam page, and the button to add it to your
tracker.

We reuse the exact same page instead of building a second one. If we change that page later,
the catalogue and the roadmaps both get the change automatically, and they can never drift
apart. A **Back** button on the page takes you back to the roadmap you came from.

## A Back button on every detail page

Some pages are "main" pages that you reach from the menu at the bottom (or the sidebar on a big
screen): Dashboard, Roadmaps, Catalogue and so on. Others are "detail" pages that you open by
tapping something: one certification, one roadmap, one success story. Before, the detail pages
had no way back on a phone. You had to use the menu, and on Android the phone's back button
closed the whole app.

Now every detail page has a **‹ Back** button at the top. It is one shared piece of code used
by all of them, so it looks and works the same everywhere. It goes back to the page that opened
it. For example, if you opened a certification from a roadmap, Back takes you to that roadmap,
not the catalogue. On Android, the phone's own back button does the same thing. In Arabic the
arrow is flipped (›), because Arabic reads right-to-left.

## "Are you sure?" before logging out

The log out button sits in the bottom menu, right next to the other buttons, so it was easy to
tap by accident and lose your session. Now tapping it opens a small window asking "Log out?",
with **Cancel** and **Log out**. You are only logged out if you press **Log out**. Tapping
outside the window, or the phone's back button, cancels it.

There are four log out buttons in the app (bottom bar, sidebar, Profile page, Settings page).
They all use the same piece of code for this window, so they always behave the same. We built
our own window instead of using the phone's built-in pop-up, because the built-in one doesn't
show buttons on the web version.

## Less hassle, plus a percentage

We asked ourselves whether the flow was too much work for students. The answer led to the
current design: students don't fill in any form at all. They study (tick topics or pass
quizzes), and the moment they finish, the course is sent for review automatically (see "Sent for
review automatically" below).

The status now also shows **how far along you are**, for example "In progress · 50%" when 3 of 6
topics are ticked. A *Completed* certification always shows 100%, because the certificate has
been verified.

## Studying inside the app (demo: Azure AI Fundamentals)

To show what a full study experience could look like, one certification, **Microsoft Certified:
Azure AI Fundamentals**, can be studied inside PCT from start to finish:

1. **Lessons.** Each of its 4 topics has a short lesson that our team wrote, plus a link to
   Microsoft's own free course for that topic.
2. **Quizzes.** Each lesson ends with a 6-question quiz. Score 70% or more and the topic is ticked
   on your checklist automatically. You can't tick it by hand, so a ticked topic now means you
   actually passed something.
3. **A practice exam.** 15 questions mixing all topics, with a 20-minute timer, like a small
   version of the real exam. When the time runs out, your answers are sent automatically.
4. **Results with explanations.** After each quiz you see your score and, for every question,
   the right answer and *why* it's right.

We chose this certification because it is the easiest of the AI ones: no coding, short, and
Microsoft publishes exactly which skills the exam tests. Its exam code changed in 2026 (AI-900
was replaced by AI-901), and our lessons follow the new version.

**If the committee asks about copyright:** we did not copy anything from Microsoft. The exam
*topics* are public (Microsoft lists them for everyone), and we wrote our own lessons and our own
questions about those topics, the same way any study-book author does. We never use real exam
questions, because people who take the exam promise not to share them. For deeper study we
*link* to Microsoft's free official course instead of copying it. Every quiz screen says the
questions are written by PCT and are not official exam questions. Our app helps students
*prepare*. Only Microsoft can give the real certificate. Our app tracks and approves *finishing
the course*, checked by the student's institution or an admin.

**If they ask "can't a student cheat by reading the answers?":** no. The app only receives the
questions. The answers stay on the server, which marks the quiz and only then shows the
explanations.

## Who checks the certificates, and who can see progress

**Three roles, three views:**
- The **student** studies, by ticking topics or passing quizzes. When they finish, the course is
  sent for review automatically.
- The **institution** (our "client", for example the university) sees each of its students'
  progress: every certification, how far along they are and their quiz scores. It can also
  **approve or reject** its own students' finished courses on its **Reviews** page.
- The **admin** (the platform owner) can see any student's progress and review any certificate,
  including students who don't belong to an institution.

**Why let the institution approve?** With hundreds of students, one admin checking every
certificate becomes a long queue. Each university checking its own students spreads the work,
and the people checking are the ones who know and care about those students.

**Can a university see or approve another university's students?** No. The server checks every
request: a university only ever gets its own students back. If it asks for anyone else, the
server answers "not found", so it can't even tell that student exists. Automated tests check
this. Every approval also records *who* approved it.

**Why there is no "pass the official exam" checkbox anymore:** ticking a box doesn't prove you
passed anything, and the course is already checked by a person at the end (the review). So that
box was removed.

## Quizzes have to be passed in order

Like a real course, you can't skip ahead. Lesson 2's quiz only opens after you pass lesson 1's
quiz, and the final practice exam only opens after you pass all four lesson quizzes. Locked
quizzes show a 🔒, and the app tells you exactly which quiz to pass first.

You can still **read** any lesson early, for example to see what's coming. Only the quizzes are
locked.

The lock is checked by the server, not just hidden in the app, so a student can't get around it
by using a modified app or by sending requests directly.

## Sent for review automatically (no forms for the student)

Students used to finish by typing a "credential ID" into a form. That form is gone. Now:

1. The student studies: ticks topics, or passes the quizzes and the practice exam.
2. **The moment the last topic is done, the app sends the course for review by itself.** The
   student sees "Course finished — sent for review".
3. The student's **institution** and the **admin** both see it on their Reviews page, with a
   summary: "All 5 topics completed", the average quiz score, and a link to the student's full
   progress.
4. They **approve** it (it becomes *Completed*, with the date) or **reject** it with a reason. If
   it is rejected, the student sees the reason, redoes the last step, and it is sent again
   automatically.

This is simpler for students (nothing to fill in) and fits our supervisor's point: the app
decides the status, the student never claims it.

## Every number on the client dashboard is real

The client (university) dashboard shows four numbers: enrolled students, certifications completed
this month, the most popular domain, and the completion rate. Every one of them is calculated
from real data in the database:

- **Completed this month** = certifications that a reviewer approved during the current month.
- **Completion rate** = completed certifications ÷ all certifications the institution's students
  are tracking.

We removed a "completions over time" chart and a "Reports" page with CSV/PDF export buttons. The
chart was only a made-up trend (we don't store a monthly history), and the export buttons didn't
produce real files. We'd rather show less than show something that isn't real.

## Certificates and how anyone can verify them

When the institution or the admin approves a finished course, the student receives a
**PCT Certificate of Completion**. It shows the student's name, the course, the date, and a
**verification code** such as `PCT-3TYWW-SWKWF`. The student can view it in the app and open it as
an image file to save, print or attach to a CV.

**How verification works:** the **admin** and the **institution** have a **Verify certificate**
page in their menu, and anyone else (for example an employer) can use the public **"Verify a
certificate"** link on the login page, with no account needed. They type the code. If it's real, the app shows
"This certificate is valid" with the name, course and date it was issued for. If someone edits a
certificate image or makes one up, the code won't match, and the page says "No certificate found
with this code". The proof lives in our database, not in the picture.

**Questions the committee might ask:**
- *"Can someone guess a code?"* Practically no. Codes are created with a secure random generator
  (about 800 trillion possibilities), and the verify page only allows a limited number of tries
  per minute.
- *"Doesn't this pretend to be a Microsoft (or AWS) certificate?"* No, on purpose. It is PCT's own
  design with our own logo, it says "Certificate of Completion … PCT study track", and it states
  clearly: "This is not an official Microsoft certification; official certifications are
  awarded only by Microsoft after passing its exam." Copying a provider's certificate would be
  impersonation.
- *"What does the verify page reveal?"* Only what is already printed on the certificate (name,
  course, provider, date). Never the student's email or anything else.
- *"Could a student put code into their name to break the certificate?"* No. Every value is
  cleaned (escaped) before it goes into the image, and an automated test checks this.

## The Azure AI Fundamentals course

The course is split into **chapters**, and each chapter has **lessons** in a fixed order:
a video, a short slide deck and a quiz. A lesson is locked until the one before it is finished, and
a chapter is locked until the chapter before it is finished.

- **Video:** you press "I finished this video". On the web the player counts how much you really
  watched, and the button only works after 90%.
- **Slides:** you must reach the last slide, then press "Done".
- **Quiz:** you need 70%. You can try again as often as you like, and we keep your best score.

The rules are checked **on the server**, not only in the app. If someone tries to call the API
directly to skip a lesson, the server answers "403 – complete the previous lesson first".

When every chapter is finished the course is sent for review automatically, and after approval the
student gets the PCT certificate.

**Copyright:** we never copy Microsoft's content. Videos are only links to Microsoft's own YouTube
channel. The slides and the practice questions were written by our team, and each lesson links to the
Microsoft Learn page it summarises.

Questions the committee may ask:
- *"Can a student skip ahead?"* No. The server refuses locked lessons, and an automated test proves it.
- *"Where do the questions come from?"* We wrote them. They are not real exam questions.
