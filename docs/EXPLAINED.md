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
  tracking certifications, admin changes, client reports. Nothing is pretend anymore except one
  small piece noted below.
- The 3 quick login buttons now sign in with real test accounts that live in the database
  (`admin@pct.test`, `student@pct.test`, `client@pct.test`), instead of faking it.
- Anything a student does — add a certification, mark it complete, save a roadmap — is saved
  for real. Close the app and reopen it, and it's still there.
- We did not have to touch a single screen to make this switch. All the pretend data lived
  behind a small set of "data functions" (in `app/src/mock/`); we only changed what's inside
  those functions — from "look in a list" to "ask the real server" — and every screen kept
  working exactly the same, because they never talked to the data directly in the first place.

One thing still isn't real: when a client exports a report (CSV or PDF), the app currently says
"done" without producing an actual file yet. That's a small follow-up, not a redo.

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
3. **Proof, checked by a person.** Ticking boxes proves nothing, so the checklist alone never
   makes a certification Completed. The student types the **credential ID** printed on their real
   certificate (they can do this at any time, even before ticking anything, because they may
   already hold it) (every
   major provider gives one, so employers can verify it). The status becomes *Awaiting review*,
   and the checklist locks. An admin opens the new **Reviews** page, checks the ID on the
   provider's website, and clicks **Approve** (the status becomes *Completed*, with the date) or
   **Reject** with a reason (the status goes back to *In progress*, and the student sees why).

If the committee asks *"why not mark it completed automatically when all topics are ticked?"*:
because then a student could still tick every box without passing anything. Studying is
self-reported. Passing the exam is the one thing that can be checked, so that is the step a
person checks.

If they ask *"where is this enforced?"*: on the **server**, not just in the app. Even if someone
skipped the app and sent requests directly, the server refuses to send proof before every topic
is ticked, refuses changes to the checklist while proof is being reviewed, and only lets an
admin account approve. Automated tests check each of these rules.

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

We asked ourselves whether the checklist + proof flow was too much work. One part was: a student
who already had a certificate still had to tick every topic before they were allowed to send
proof. Ticking boxes doesn't prove anything, so that step only got in the way.

Now the checklist is a **study planner**, not a gate. You can tick topics to track your
studying, and the status still updates by itself. You can also send your proof whenever you
have it. The admin's check is still what makes something *Completed*.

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
*prepare*. Only Microsoft can give the real certificate, which is why the last step is still
the credential ID from the real certificate, checked by an admin or by the student's institution.

**If they ask "can't a student cheat by reading the answers?":** no. The app only receives the
questions. The answers stay on the server, which marks the quiz and only then shows the
explanations.

## Who checks the certificates, and who can see progress

**Three roles, three views:**
- The **student** studies, ticks topics or passes quizzes, and sends the credential ID from the
  real certificate.
- The **institution** (our "client", for example the university) sees each of its students'
  progress: every certification, how far along they are, their quiz scores and their credential
  ID. It can also **approve or reject** its own students' certificates on its new **Reviews**
  page.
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
passed anything. Passing the real exam is proven by the credential ID on the certificate, which
a person checks. So that box was removed, and the proof step does its job.

## Quizzes have to be passed in order

Like a real course, you can't skip ahead. Lesson 2's quiz only opens after you pass lesson 1's
quiz, and the final practice exam only opens after you pass all four lesson quizzes. Locked
quizzes show a 🔒, and the app tells you exactly which quiz to pass first.

You can still **read** any lesson early, for example to see what's coming. Only the quizzes are
locked.

The lock is checked by the server, not just hidden in the app, so a student can't get around it
by using a modified app or by sending requests directly.
