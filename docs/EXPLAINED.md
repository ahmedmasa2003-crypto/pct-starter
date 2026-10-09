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
database"), then everything else works the same as before — log in with any of the 3 buttons,
or with `student@pct.test` / `Passw0rd!`.
