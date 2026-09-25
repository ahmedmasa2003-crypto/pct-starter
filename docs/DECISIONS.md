# Decisions

- Expo (React Native) instead of plain React.js, so one codebase runs on Android, iOS and Web.
  It is still React, so it matches the report's technology choice.
- Node.js + Express + MySQL + JWT + bcrypt, exactly as in the report.
- Added tables `institutions`, `roadmap_steps`, `blueprint_certs` — needed for client accounts,
  ordered roadmap steps, and blueprint timelines.
- Sample Success Blueprints are fictional and labelled, to avoid publishing invented data about real people.
- Using `bcryptjs` instead of `bcrypt` for password hashing. Same algorithm and security level,
  but pure JavaScript — no native compiler (node-gyp / Visual Studio Build Tools) needed on
  Ahmed's Windows machine, so `npm install` always works without extra setup.
