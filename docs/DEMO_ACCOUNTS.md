# Demo Accounts

Created by `server/scripts/seed.ts` (run `npm run seed` from `server/`). All demo accounts —
the 3 role accounts and the 12 demo students — share the same password and are `active`.

**Password for every account below:** `Passw0rd!`

> Demo data only. Change these passwords (or delete the accounts) before any real deployment —
> see `server/.env.example` and `README.md`.

## Role accounts

| Full name | Email | Role |
|---|---|---|
| Demo Admin | admin@pct.test | admin |
| Demo Student | student@pct.test | student |
| Demo Client | client@pct.test | client |

## Demo students (Demo University, join code `DEMO-UNI-01`)

| Full name | Email | Role |
|---|---|---|
| Ahmed Al-Qahtani | demo.student1@demo-uni.test | student |
| Fatimah Al-Zahrani | demo.student2@demo-uni.test | student |
| Khalid Al-Otaibi | demo.student3@demo-uni.test | student |
| Reem Al-Shehri | demo.student4@demo-uni.test | student |
| Turki Al-Ghamdi | demo.student5@demo-uni.test | student |
| Hessa Al-Dosari | demo.student6@demo-uni.test | student |
| Faisal Al-Harbi | demo.student7@demo-uni.test | student |
| Amal Al-Malki | demo.student8@demo-uni.test | student |
| Saad Al-Subaie | demo.student9@demo-uni.test | student |
| Nawal Al-Rashidi | demo.student10@demo-uni.test | student |
| Bandar Al-Mutairi | demo.student11@demo-uni.test | student |
| Lama Al-Anazi | demo.student12@demo-uni.test | student |

These 12 are linked to the demo institution with varied tracked-certification progress
(a mix of completed/in-progress/planned certs each), so the admin and client screens have
real-looking data to show.

## Quick use

- **In the app:** on the login screen, tap "Continue as Student / Admin / Client" to sign in
  as one of the 3 role accounts directly — no typing needed.
- **Manually:** type any email above and `Passw0rd!` into the login form.
- **Via curl:**
  ```powershell
  curl -X POST http://localhost:4000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"student@pct.test\",\"password\":\"Passw0rd!\"}"
  ```
