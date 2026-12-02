# PCT — Expected Discussion Questions & Answers

*Practice guide for the committee discussion. Arabic version: [DISCUSSION_QA_AR.md](DISCUSSION_QA_AR.md).
Short answers first. Say them in your own words, and use the project summary for detail.*

**How to use this:** read a question, answer it out loud *before* reading our answer, then compare.
Answers marked **✎** depend on your team, so prepare your own version.

---

## A. The idea

**1. What problem does your project solve?**
Students don't know which professional certifications to take, in what order, or how to track
them, and universities can't easily see their students' progress. PCT puts discovery, planning,
studying, approval and a verifiable certificate in one bilingual app.

**2. Who are your users?**
Three roles: **students** (track and study), **clients** (universities or companies that follow
and approve their own students) and **admins** (manage the platform content and users).

**3. What is new or different compared with existing platforms (Coursera, LinkedIn Learning, Credly, Microsoft Learn)?**
Most of those are tied to one provider or to their own courses. PCT is **provider-neutral**: it
lists certifications from many providers with career roadmaps, lets a university follow and
approve its students, issues a verifiable completion certificate, and works fully in **Arabic and
English**.

**4. Why would a university use it?**
To see which certifications its students pursue, how far along they are, to approve finished
courses, and to verify certificates, all limited to its own students.

**5. Could this become a real product?** *(idea, not implemented)*
Yes. For example: free for students, with a subscription for institutions (the client role). It
would first need deployment, more study content, and a privacy/legal review.

**6. Do you register students for the official exams?**
No. That is out of scope. We link to each provider's official exam page. PCT helps students
*prepare and track*; only the provider awards its official certification.

---

## B. Requirements and process

**7. Where did your requirements come from?**
From our project report, turned into a written specification (`docs/PROJECT_SPEC.md`): roles,
functional requirements per role, non-functional requirements, the database, the API and the
design. Our supervisor's feedback then added or changed requirements during development.

**8. Give examples of functional and non-functional requirements.**
*Functional* (what it does): sign up/log in, add a certification to the tracker, take a quiz,
approve a course, verify a certificate. *Non-functional* (how well): passwords hashed, tokens
expire after 24 h, WCAG AA colour contrast, works on phone/tablet/desktop, English + Arabic with
RTL, input validation on every request.

**9. What development methodology did you follow?**
Incremental and iterative: we built the system in phases (setup → database and login → app
shell → catalogue and tracker → dashboard and roadmaps → blueprints and profile → admin → client),
then iterated on feedback (automatic status, back button, quiz order, automatic review,
certificates…). Every change was a small git commit, and we tracked progress in
`docs/PROGRESS.md`.

**10. How did you handle changing requirements?**
Each change was recorded with its reason in `docs/DECISIONS.md`, the spec was updated, tests were
updated or added, and the change was verified before moving on.

---

## C. Technology choices (general questions)

**11. Why JavaScript?**
We actually used **TypeScript**, which is JavaScript with types. JavaScript is the language of the
web, and with React Native and Node.js we use **one language for the app and the server**, so the
whole team works in one language. It has the largest library ecosystem (npm) and community. Its
weaknesses, being dynamically typed and single-threaded, are covered by TypeScript, and a
single thread is fine for an API that mostly waits on the database.

**12. Why TypeScript instead of plain JavaScript?**
Types catch many mistakes before the code runs (wrong field names, missing values, wrong
function arguments). Editors give better autocompletion, and the code documents itself.

**13. Why React Native (Expo) instead of Flutter?**
Both are good cross-platform tools. Flutter uses Dart, which would be a second language next to
our JavaScript server. React Native uses JavaScript/TypeScript and React, which also runs on the
**web** (react-native-web), so one code base covers Android, iOS and web. Expo adds instant testing
on real phones (Expo Go) and cloud builds (EAS).

**14. Why not native apps (Kotlin for Android, Swift for iOS)?**
That means two separate apps plus a separate website, so three code bases for a small team. One
React Native code base was the realistic choice. It renders real native components, not a web
page inside an app.

**15. Why Expo specifically?**
It sets up and maintains the native parts for us, gives Expo Go for instant phone testing, Expo
Router for file-based navigation, and EAS to build the Android APK in the cloud without Android
Studio.

**16. Why Node.js + Express for the server?**
Same language as the app (TypeScript), lightweight and flexible, the most widely used Node web
framework, and easy to test with Supertest. Alternatives like Django (Python) or Spring (Java)
would add a second language.

**17. Why MySQL? Why not PostgreSQL or MongoDB?**
Our data is **relational**: users, certifications, tracker rows, topics, reviews, linked by keys. We
need joins, foreign keys and unique constraints ("a student tracks a certification once", "a
verification code is unique"). MongoDB (a document database) fits less naturally. PostgreSQL would
also work well; MySQL was specified in our report, is widely taught, and is easy to host.

**18. Why a REST API and not GraphQL?**
REST is simple, standard and easy to test: each URL plus method does one thing (for example
`POST /api/me/certs`). Our screens need fixed data, so GraphQL's flexibility would add complexity
without much benefit.

**19. Why didn't you use an ORM (like Prisma or Sequelize)?**
We wrote **parameterised SQL** inside a repository layer. We can see exactly what runs on the
database, there are fewer dependencies, and it keeps SQL skills visible. The cost is more manual
code; an ORM could be adopted later without changing the controllers.

**20. Why i18next for languages?**
It is the standard translation library for JavaScript/React. All 198 texts per language live in
`en.json`/`ar.json`, and switching to Arabic also switches the layout to right-to-left.

**21. Why Jest and Supertest?**
Jest is the most common JavaScript test framework. Supertest sends real HTTP requests to our
Express app inside the tests, without starting a network server.

**22. Why bcrypt for passwords?**
bcrypt is designed for passwords: it is deliberately slow (we use cost factor 10) and adds a
random salt, so stolen hashes are very expensive to crack. We use bcrypt*js* (pure JavaScript, same
algorithm) so it installs on Windows without compilers.

---

## D. Architecture and database

**23. Describe your system architecture.**
Client–server. The Expo app (Android/iOS/web) calls a **REST API** (Node + Express) over HTTPS with
JSON, sending a JWT in the header. The API reads and writes a **MySQL** database.

**24. How is the server code organised?**
Three layers: **routes** (URL → handler, plus login and role checks), **controllers** (business
rules, like "quizzes unlock in order"), and **repositories** (the only code that runs SQL). Each
layer has one job, which makes it easier to read, test and change.

**25. What is the repository pattern and why use it?**
All database access lives in repository functions. Controllers never write SQL, so in tests we can
replace the repositories with fakes, and the database code could change without touching the
business rules.

**26. Explain your database design.**
14 tables. Core: `users`, `institutions`, `domains`, `certifications`. Many-to-many relations use
**junction tables**: `user_certs` (student ↔ certification, with status and review data),
`user_cert_topics`, `saved_roadmaps`, `blueprint_certs`. Study content lives in `cert_topics`,
`quiz_questions` and `quiz_attempts`. Foreign keys keep data consistent (`ON DELETE CASCADE` where
child rows must go with the parent), and UNIQUE keys prevent duplicates.

**27. Is your database normalised?**
Yes, roughly to third normal form: each fact is stored once (a certification's name lives only in
`certifications`; the tracker stores only its ID), and repeating groups are separate tables
(topics, questions, steps).

**28. What are migrations and why did you use them?**
Numbered SQL files (22 so far), each changing the database one step. Every computer that runs
`npm run migrate` ends up with the exact same structure, and the history of changes is in git.

**29. What is the seed script?**
It fills the database with demo data: 6 domains, 30 certifications with study topics, roadmaps,
sample blueprints, the demo accounts and 12 demo students with varied progress.

**30. How are roles enforced?**
Middleware: `authenticate` checks the JWT on every protected request, and `requireRole('admin')`
or `requireRole('client')` blocks other roles with 403. For clients, a shared **scope** check also
limits every query to their own institution's students.

**31. Explain the tracker status logic.**
It is a small state machine on the server: no topics done → *planned*; some → *in progress*; all →
*awaiting review* (sent automatically); a reviewer approves → *completed* (and a certificate code is
issued), or rejects → back to *planned* or *in progress*. The student never sets it directly.

**32. Where do secrets like the database password live?**
In a `.env` file that is never uploaded to git; only `.env.example` (no real values) is shared. The
server checks the environment with zod at startup, for example that `JWT_SECRET` has at least 16
characters.

---

## E. Security

**33. What is the difference between authentication and authorisation?**
*Authentication* is who you are: login with email and password, then a JWT. *Authorisation* is what
you may do: role checks, and "a client sees only its own students".

**34. What is a JWT and why did you use it?**
A JSON Web Token: a small signed text (header.payload.signature) holding the user's ID and role. The
server signs it with a secret, so it can't be changed without detection. It is **stateless**: the
server doesn't store sessions, which keeps it simple and scalable. Ours expire after **24 hours**.

**35. What are the weaknesses of JWT, and how did you handle them?**
A token can't easily be cancelled before it expires, so we keep the lifetime short (24 h), and logging
out deletes it from the device. Honest limitation: a suspended account can't log in again, but a token it
already has stays valid until it expires (at most 24 h). The fix is to also check the account status on
every request, or keep a list of revoked tokens.

**36. Hashing vs encryption, what's the difference?**
Encryption is reversible with a key; hashing is one-way. Passwords must be **hashed** so even we can't
read them. At login we hash the typed password and compare.

**37. What is a salt?**
A random value added to each password before hashing, so two users with the same password get
different hashes and precomputed "rainbow tables" don't work. bcrypt does this automatically.

**38. How do you prevent SQL injection?**
Every query is **parameterised** (`WHERE id = ?`): user input is sent separately from the SQL text, so
it can never become SQL code. Inputs are also validated with zod first.

**39. How do you prevent XSS (cross-site scripting)?**
React escapes all text by default, and we never insert raw HTML from users. The certificate image
escapes every value before putting it into the SVG, and an automated test checks a name like
`<script>`.

**40. What about CSRF?**
The token is sent in the `Authorization` header, not in a cookie, so a browser won't attach it
automatically to requests from other websites. Classic CSRF attacks don't apply.

**41. How do you stop password guessing (brute force)?**
Rate limiting on login and sign-up (express-rate-limit), slow bcrypt hashes, and one general error
message ("Email or password is incorrect") that never says which part was wrong.

**42. What do CORS and helmet do?**
CORS tells browsers which websites may call our API (only our app's address). helmet adds standard
security headers to every response.

**43. What happens if someone steals the database?**
They get bcrypt hashes, not passwords, which are very slow to crack. They would see names and emails,
so in production we'd also rely on the host's encryption at rest, rotate the `JWT_SECRET`, and
inform users as the law requires.

**44. How do you protect students' privacy?**
We store only what is needed. Clients see only their own students, and other institutions' students
are answered with "not found". The public verify page shows only what is printed on the certificate
(name, course, date), never the email. For a real launch we would review compliance with Saudi
Arabia's Personal Data Protection Law (PDPL).

**45. Is the app secure if someone modifies it?**
Yes. All important rules (permissions, quiz order, automatic status, who can approve) are enforced
**on the server**. The app only displays them.

---

## F. Our specific features

**46. Why can't students set their own status?**
Our supervisor pointed out that self-reported status is meaningless. The app now derives it from
real progress, and the final step is approved by a person.

**47. How do you know a student really finished a course?**
The server records exactly what they completed (topics, and quiz scores graded by the server). Then
the university or admin reviews it and approves. Only then is a certificate issued.

**48. Can a student cheat on the quizzes?**
The correct answers never reach the app before submitting, the server grades, quizzes must be passed
in order, and every attempt is stored. The practice-exam timer runs in the app; the server doesn't
enforce the time limit (an honest limitation).

**49. Can someone fake a certificate?**
They can edit an image, but the **verification code** won't exist in our database, so the verify page
says "No certificate found". Codes are random (about 800 trillion possibilities) and guessing is
rate-limited.

**50. Is your certificate an official Microsoft/AWS certificate?**
No, and it says so on the certificate. It's PCT's own design, certifying completion of study on PCT.
Copying a provider's certificate would be impersonation.

**51. Did you copy Microsoft's course material or exam questions?**
No. We wrote our own lessons and questions from Microsoft's *public* list of exam skills, link to its
free official training, and label every quiz "not official exam questions". Real exam questions are
confidential, and we never use them.

**52. Why only one certification has lessons and quizzes?**
It's a working demonstration of the feature. The content for each certification must be written and
reviewed carefully. Adding another certification means adding one content file, with no code changes.

**53. Why Azure AI Fundamentals?**
It's the most beginner-friendly of the AI certifications (conceptual, no coding, short), and Microsoft
publishes a clear skills list and free training. Its exam changed from AI-900 to **AI-901** in June
2026, and our lessons follow AI-901.

**54. Why do quizzes unlock in order?**
Like a real course, each lesson builds on the previous one, and it prevents jumping straight to the
final exam.

**55. Why does a finished course go to review automatically?**
It removes a manual step for the student (no form to fill in), and a person still gives the final
approval.

**56. Why can the university approve, and not only the admin?**
One admin can't check thousands of students. Each university reviewing its own students spreads the
work to the people who know them. The admin can still review everyone.

**57. Can one university see another university's students?**
No. Every client request is limited to its own institution on the server. Others get "not found", and
automated tests check this.

**58. What happens when a course is rejected?**
The student sees the reason, the course returns to "in progress" (or "planned"), and redoing the last
step sends it for review again automatically.

---

## G. Testing and quality

**59. How did you test the system?**
(1) **116 automated API tests** (Jest + Supertest) covering login, roles, the tracker rules, quizzes,
reviews, client limits and certificates; (2) TypeScript type checking and ESLint for the app; (3)
running the real flow against the real MySQL database after each feature; (4) visual checks of key
screens in a real browser.

**60. Do your automated tests use the real database?**
No. They replace the repository layer with fakes, so they run fast (a few seconds), need no database,
and test the HTTP layer, validation, permissions and business rules. The SQL itself was verified by
running real flows against MySQL. Automated database tests are future work.

**61. What types of testing did you do?**
Unit tests (for example the verification-code generator and the SVG escaping), API/integration tests
of routes with mocked data access, manual end-to-end tests, and usability checks on phone and web.
We don't have automated UI tests yet.

**62. Give an example of a bug you found and fixed.**
Examples: (1) the "Next lesson" button crashed the **web** version because of how a style was passed,
so we fixed it and recorded the rule; (2) certificates showed **yesterday's date** just after midnight
because the server used UTC, so we now use the local date; (3) a database step used `MD5()`, which the
newer MySQL version removed, so we switched to `RANDOM_BYTES`.

**63. How do you know it works on phones?**
We tested on a real phone with Expo Go throughout development (the phone reaches the server over the
same Wi-Fi), as well as in the browser.

---

## H. Design, usability and accessibility

**64. Why green and white?**
It was part of our design specification. It gives a clean, calm look, and the colour pairs were chosen to
meet **WCAG 2.1 AA** contrast (for example our green #15803D on white).

**65. How is the app accessible?**
Colours chosen for AA contrast, screen-reader labels on buttons and icons, main buttons at least 44 px
tall, progress bars announced to screen readers, and full right-to-left Arabic.

**66. How does it adapt to different screens?**
On phones there's a bottom navigation bar; on wide screens (768 px and up) a left sidebar. The content
column has a maximum width so it stays readable on desktops.

**67. How does Arabic (RTL) work?**
All text comes from translation files. Choosing Arabic switches the layout direction (`I18nManager` on
phones, `dir="rtl"` on the web), and arrows and alignment flip.

**68. What usability improvements did you make after feedback?**
A Back button on every detail page (and the Android back button), a "Log out?" confirmation, roadmap
steps that open their details, progress percentages, and locked-quiz messages that say exactly what to
do next.

---

## I. Performance and scalability

**69. Can it handle many users?**
The server is **stateless** (JWT), so it can run several copies behind a load balancer. It uses a
database connection pool (10 connections). Our requirement was 100 concurrent users; we haven't run a
formal load test yet (future work).

**70. Are there known performance weaknesses?**
Yes, honestly: some admin/client dashboard counts loop over students and query each one, which is fine
for demo-size data but slow for thousands of students. We'd replace them with single `GROUP BY` queries
and add indexes.

**71. How would you scale it further?**
Optimise those queries, add indexes on frequent filters, cache catalogue data, run multiple API
instances, and use a managed MySQL with backups.

---

## J. Deployment and maintenance

**72. Is it deployed?**
Not yet; it runs locally (web and Expo Go on phones). The plan: web on **Vercel**, API and MySQL on
**Railway**, Android APK built with **EAS Build**.

**73. How would you update the app after release?**
Server changes deploy to the host. App changes can ship as new builds, or as over-the-air updates (EAS
Update) for JavaScript-only changes. Database changes are new migration files.

**74. How do you add a new certification or study content?**
An admin adds certifications from the admin panel. In-app lessons and quizzes are added as one content
file plus running the seed; editing them inside the admin panel is future work.

---

## K. Limitations and future work

**75. What are the main limitations?**
Not deployed yet; in-app study for one certification only; admins can't edit topics or questions in the
app; the exam timer isn't enforced by the server; the certificate image is SVG (not PDF); tokens are
kept in AsyncStorage (production should use secure storage); no automated UI or database tests.

**76. What would you add next?**
Deployment; an admin editor for lessons and questions; study content for more certifications;
notifications (for example "your course was approved"); secure token storage; PDF certificates;
optimised dashboard queries; automated UI tests.

**77. What did the report leave out of scope?**
Live provider APIs, Google/GitHub login, exam registration and payments.

---

## L. You and your team ✎

**78. What was the hardest part?** ✎
*Suggestion:* turning the status into a trustworthy automatic flow (checklist → quizzes → review →
certificate) and enforcing every rule on the server. Add your own experience.

**79. What did you learn?** ✎
*Suggestion:* full-stack development with one language, designing a relational database, API security
(hashing, JWT, roles), bilingual RTL apps, and changing a design based on feedback.

**80. Who did what in the team?** ✎
Prepare a clear, honest split before the discussion. Each member should be able to explain at least the
parts they worked on.

**81. Did you use AI tools?** ✎
Answer **honestly**, following your university's policy. *A truthful template:* "Yes, we used an AI
coding assistant to help write and test code. We defined the requirements, made the decisions (each
recorded with its reason in DECISIONS.md), reviewed and tested the results, and we can explain how every
part works." Only say what is true for your team.

**82. If you started again, what would you do differently?** ✎
*Suggestion:* design the status and review flow from day one instead of changing it later, deploy
earlier, and add automated database and UI tests from the start.

---

## Tips for the discussion

- **Answer short first**, then add detail if they ask. A clear 2–3 sentence answer beats a long one.
- **It's fine to say "that's a limitation, and here is how we'd fix it."** Committees value honesty
  more than pretending the app is perfect.
- **Show, don't only tell:** have the app open with the demo accounts (password `Pct12345`).
- Know the **numbers**: 3 roles, 30 certifications, 6 domains, 14 tables, 22 migrations, 116 tests,
  2 languages.
- If you don't know an answer, say what you *do* know and where it is documented
  (`DECISIONS.md`, `EXPLAINED.md`).
