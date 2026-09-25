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
