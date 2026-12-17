# JobTrail

A job application tracker built with the MERN stack. Log every application, move it through a hiring pipeline, and see at a glance where your search stands.

- **Repository:** https://github.com/amalvpratish-2004/JobTrail
- **Demo video:** https://youtu.be/-14mqygRSeg
- **Demo account** (created by the seed script, for reviewers only): `demo@jobtrail.dev` / `Passw0rd123`

## Contents

1. [The problem](#the-problem)
2. [Features](#features)
3. [Technologies used](#technologies-used)
4. [Architecture](#architecture)
5. [Setup and installation](#setup-and-installation)
6. [Running the application](#running-the-application)
7. [Screenshots](#screenshots)
8. [AI development experience](#ai-development-experience)
9. [Code0 activities](#code0-activities)
10. [API reference](#api-reference)
11. [Testing and bugs fixed](#testing-and-bugs-fixed)
12. [Design decisions](#design-decisions)
13. [Known limitations](#known-limitations)

## The problem

Job seekers apply to dozens of roles across job boards, emails and spreadsheets. Statuses get lost, follow-ups are forgotten, and there is no clear view of how the search is going. JobTrail keeps every application in one place, tracks its status from wishlist to offer, and flags follow-ups that are overdue.

## Features

**Accounts**
- Register and log in with email and password (bcrypt-hashed, JWT sessions)
- Session survives a page refresh; an expired or invalid token sends the user back to login
- Every user sees only their own data

**Applications**
- Create, view, edit and delete applications: company, role, status, location, job link, salary, applied date, follow-up date and notes
- Change status straight from the list (wishlist, applied, interview, offer, rejected)
- Clear optional fields when editing (for example remove a follow-up date)
- Search by company or role, filter by status, sort (newest, oldest, applied date, company), and paginate
- "Overdue" badge when a follow-up date has passed on an applied or interview application

**Dashboard**
- Total applications and a count per status
- Response rate, applications this week and overdue follow-ups

**Quality**
- Validation on both client and server with clear, field-level error messages
- Loading, empty and error states, plus toast notifications
- Responsive layout

## Technologies used

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Axios, react-hot-toast, plain CSS |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB (Atlas) |
| Validation | Zod (server), matching rules on the client |
| Auth and security | JSON Web Tokens, bcrypt, helmet, cors, express-rate-limit |
| Testing | Jest, Supertest, mongodb-memory-server |
| Quality | ESLint, Prettier |
| AI tooling | Code0 (VS Code extension) running on the GitHub Copilot CLI |

## Architecture

```
┌──────────────────────┐       JSON over HTTP       ┌───────────────────────────┐
│  React client (Vite) │ ─────────────────────────▶ │  Express API (Node.js)    │
│  pages, components   │ ◀───────────────────────── │  routes → middleware →    │
│  AuthContext, axios  │   Authorization: Bearer    │  controllers → models     │
└──────────────────────┘                            └─────────────┬─────────────┘
                                                                  │ Mongoose
                                                         ┌────────▼────────┐
                                                         │ MongoDB Atlas   │
                                                         │ users           │
                                                         │ applications    │
                                                         └─────────────────┘
```

**Request flow on the server**

```
Request
  → helmet, cors, JSON parser (10 kB limit), rate limiter
  → route
  → authenticate middleware (verifies the JWT, loads req.user)
  → validate middleware (Zod schema on body, params or query)
  → controller (always scoped by req.user.id)
  → Mongoose model
  → response
  ↳ any thrown error goes to the central error handler, which returns one consistent JSON shape
```

**Folder structure**

```
JobTrail/
├── client/
│   └── src/
│       ├── api/          axios instance (token and 401 handling) and service functions
│       ├── components/   forms, modals, cards/table rows, filters, badges, navbar
│       ├── context/      AuthContext (user, token, session restore)
│       ├── hooks/        data and debounce hooks
│       └── pages/        Login, Register, Dashboard, Applications, NotFound
├── server/
│   ├── src/
│   │   ├── config/       env validation (fails fast), database connection
│   │   ├── controllers/  auth and applications logic
│   │   ├── middleware/   auth, validate, errorHandler, notFound, rateLimiter
│   │   ├── models/       User, Application
│   │   ├── routes/       route definitions
│   │   ├── validators/   Zod schemas
│   │   ├── utils/        ApiError, asyncHandler, token helper
│   │   ├── app.js        Express app (no listen, so tests can import it)
│   │   ├── server.js     connects the database and starts listening
│   │   └── seed.js       demo account and sample data
│   └── tests/            Jest + Supertest integration tests
├── docs/                 Code0 log and screenshots
└── plan.md               original project plan
```

**Data model**

- `User`: name, email (unique), password hash (never returned), timestamps
- `Application`: user (reference), company, role, status, location, jobUrl, salary, appliedDate, followUpDate, notes, timestamps
- Indexes on `applications`: `{ user, status, appliedDate }` and `{ user, createdAt }`

## Setup and installation

**Prerequisites:** Node.js 20 or newer, npm, Git, and a MongoDB database (a free MongoDB Atlas cluster works).

```bash
git clone https://github.com/amalvpratish-2004/JobTrail.git
cd JobTrail

npm install --prefix server
npm install --prefix client
```

**Configure the server.** Copy `server/.env.example` to `server/.env` and fill in:

| Variable | Meaning |
|---|---|
| `MONGO_URI` | MongoDB connection string (include a database name, for example `/jobtrail`) |
| `JWT_SECRET` | Signing secret, **at least 32 characters** (the server refuses to start otherwise) |
| `PORT` | API port, default `5000` |
| `JWT_EXPIRES_IN` | Token lifetime, default `7d` |
| `CLIENT_URL` | Allowed CORS origin, default `http://localhost:5173` |

Generate a strong secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

If you use Atlas, add your IP address under **Network Access**, or the server cannot connect.

**Configure the client (optional).** Copy `client/.env.example` to `client/.env`. `VITE_API_URL` defaults to `http://localhost:5000/api`.

## Running the application

Use two terminals.

```bash
# terminal 1: API on http://localhost:5000
npm run dev --prefix server

# terminal 2: client on http://localhost:5173
npm run dev --prefix client
```

Open http://localhost:5173. The client must run on port 5173 unless you change `CLIENT_URL`, otherwise the API rejects its requests (CORS).

**Demo data.** To create a demo account with 12 sample applications:

```bash
npm run seed --prefix server
```

Then log in with `demo@jobtrail.dev` / `Passw0rd123`. Running the seed again replaces only that demo account's data.

**Other commands**

```bash
npm test --prefix server        # API tests (uses an in-memory database)
npm run lint --prefix server    # lint the server
npm run build --prefix client   # production build of the client
```

## Screenshots

> TODO: replace these file names with the screenshots you saved in `docs/screenshots/`.

| | |
|---|---|
| Log in | ![Login](docs\screenshots\code0\client-design\login.png) |
| Dashboard | ![Dashboard](docs\screenshots\code0\client-design\dashboard.png) |
| Applications | ![Applications](docs\screenshots\code0\client-design\applications.png) |
| Add or edit | ![Form](docs\screenshots\code0\client-design\add-application.png) |

Demo video: https://youtu.be/-14mqygRSeg

## AI development experience

I used the **Code0** VS Code extension, running on the **GitHub Copilot CLI**, throughout the project, working plan-first: for anything bigger than a single function I asked for a plan in the Tasks tab, checked it against my own rules (every query scoped to the signed-in user, validation, no new dependencies, no scope creep), and only then approved it. After Code0 built something I read the diff before committing. I did not rely on its own summary of what it had verified: I ran lint, the test suite and my own scripts against a real MongoDB Atlas cluster.

Code0 was strongest at tracing existing code, producing consistent boilerplate, and noticing things I had not asked about, such as Express 5 making `req.query` read-only. It was weaker where it relied on assumptions: it predicted index behaviour without running `explain()`, accepted a placeholder JWT secret that passed its own length check, and its agent twice ran the lint command from the wrong folder and stopped. Each time I ran the check myself and gave it the result.

I made these decisions myself: the architecture and layering, the security rules (ownership scoping, 404 rather than 403 for other users' records, the 72-byte bcrypt password limit), the statistics definitions, which indexes to add or skip, which dependency vulnerabilities to fix, and the visual direction of the interface.

**Transparency:** the first version of the server (Express app, config, error handling and auth API) was written earlier in another AI tool (Freebuff) and was then reviewed with Code0. The project plan, the prompts I gave Code0 and my scratch verification scripts were prepared with a general-purpose AI assistant (Claude). The full record, with prompts and screenshots, is in [`docs/code0-log.md`](docs/code0-log.md).

## Code0 activities

Five activities, each with what Code0 did, what I checked myself and what I changed. The full versions are in [`docs/code0-log.md`](docs/code0-log.md).

### 1. Code review of the existing server code

| | |
|---|---|
| **Task** | Review the Phase 1 server for structure and security problems before building on it |
| **Prompt** | "Review the server/ folder: is the structure clean, is anything wrong or insecure, and explain the register/login flow. Do not change files." Then a follow-up to fix the two issues it found |
| **How it helped** | Confirmed the layering, traced register and login through the right files, and flagged that the password limit counted characters while bcrypt limits bytes, and that `JWT_SECRET` was never checked for strength |
| **What I verified** | Opened both files to confirm each claim; read the diff and confirmed only two files changed; tested that a 72-byte password passes and a 74-byte (38-character) one fails; tested short and 32-character secrets |
| **What I changed** | Code0's check accepted my 33-character placeholder secret, so I generated a real secret and changed `.env.example` to a short placeholder that fails the check. Kept its extra byte-limit check on login |
| **Outcome** | Commit `5fd5fe7` |

### 2. API creation: applications CRUD

| | |
|---|---|
| **Task** | Build the authenticated applications API (model, validators, controller, routes) |
| **Prompt** | A plan-first prompt with explicit rules: every query scoped by `req.user.id`, 404 for other users' records, 400 for invalid ids, strip unknown body fields, escape and cap search text, whitelist sort values, clamp the page size, no new dependencies |
| **How it helped** | The plan matched every rule and produced six working endpoints. It also noticed that Express 5 makes `req.query` read-only and changed the validate middleware to expose the parsed query separately |
| **What I verified** | Read the controller line by line for ownership scoping; ran a script against my real Atlas database: 25 of 25 checks passed, including a second user getting 404 on get, update, status change and delete |
| **What I changed** | Reviewed and kept the unplanned middleware change. Found two gaps afterwards (optional fields could not be cleared; sorting had no tie-breaker) and had them fixed in a second planned pass. My test went from 5 passed and 6 failed to 11 of 11. It also showed that my prediction that pagination would not need a tie-breaker was wrong |
| **Outcome** | Commits `6a73885`, `1a06d95`, `59a6c2d` |

### 3. Database integration: indexes and the stats aggregation

| | |
|---|---|
| **Task** | Review indexes against the real queries, and build the stats endpoint with one `$facet` aggregation |
| **Prompt** | Asked Code0 which index each query would use without changing files; then a plan-first prompt for the stats endpoint with explicit rules (ObjectId cast, route before `/:id`, all five statuses always present, safe response-rate formula, Monday UTC week start) |
| **How it helped** | Produced a per-query index table (and admitted it had not run `explain()`), flagged a redundant index and a missing one for the default sort, and generated the aggregation pipeline |
| **What I verified** | Ran `explain('executionStats')` myself: before, the default list and company sort showed an in-memory SORT; after my index change the default list uses its index with no SORT. Checked the pipeline against my rules. Ran seven applications whose stats I had calculated by hand: 11 of 11 checks passed, including a new user returning zeros and no NaN |
| **What I changed** | Added `{ user, createdAt }` for the default list and dropped the redundant `user` index (removing it in Atlas too, since Mongoose does not delete indexes). Skipped indexes for company sort because of write cost and small per-user data |
| **Outcome** | Commits `387f171`, `4873c35` |

### 4. Testing: automated API tests

| | |
|---|---|
| **Task** | Replace my manual scripts with a repeatable automated suite |
| **Prompt** | A plan-first prompt for Jest, Supertest and an in-memory MongoDB: import `app.js` only, set the test database and a 32+ character secret before the app loads, clear data between tests, assert response bodies and database state, and cover ownership, invalid ids, special-character search, clearing optional fields and stats edge cases |
| **How it helped** | Produced the config, setup, helper and 26 tests across auth, applications and stats, and noted the rate limiters already skip in test mode |
| **What I verified** | Confirmed the rate limiters skip in test mode; ran the suite three times in a row from a clean state (26 of 26 each time); the suite now runs 28 tests with the seed script's tests |
| **What I changed** | TODO_EDIT_THIS: copy the "What I changed" text from `docs/code0-log.md` Activity 4 |
| **Outcome** | Commit `a2b1ec3` |

### 5. Component development: the React client

| | |
|---|---|
| **Task** | Build the client in plan-first chunks: auth, applications page, dashboard, then a visual redesign |
| **Prompt** | Each prompt told Code0 to read the real API code first and spelled out the tricky contracts (create omits empty optional fields; update sends `null` to clear dates and salary). The redesign used a written design brief limited to CSS and markup |
| **How it helped** | It used the real response and error shapes, handled error responses that lack an `errors` array, added a client-side 72-byte password check to match the server, and produced a consistent table-style interface |
| **What I verified** | The client builds; registered, reached the dashboard, and confirmed a wrong password shows an error instead of reloading; viewed the applications page with 12 seeded applications including Overdue badges; ran `npm audit` |
| **What I changed** | The agent stopped by itself when its build ran before `App.jsx` existed, and I let it continue. I did not let it force-fix the 4 audit findings: I checked each one, left the dev-server-only esbuild/vite findings, and upgraded the shipped `react-router-dom` to a patched version. Made a UI touch-up pass afterwards |
| **Outcome** | Commits `7405dc7`, `f75da98`, `42f388a`, `664d38a`, `673515c`, `339fa3c` |

## API reference

All routes are under `/api`. Applications routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/auth/register` | Create an account, returns a token and user |
| POST | `/auth/login` | Log in, returns a token and user |
| GET | `/auth/me` | Current user |
| GET | `/applications` | List with `status`, `search`, `sort`, `page`, `limit` |
| GET | `/applications/stats` | Dashboard statistics |
| POST | `/applications` | Create |
| GET | `/applications/:id` | Get one |
| PUT | `/applications/:id` | Update (send `null` to clear optional fields) |
| PATCH | `/applications/:id/status` | Change status only |
| DELETE | `/applications/:id` | Delete |

**List parameters:** `status` is one of `wishlist`, `applied`, `interview`, `offer`, `rejected`. `search` matches company or role (max 100 characters). `sort` is one of `createdAt_desc` (default), `createdAt_asc`, `appliedDate_desc`, `appliedDate_asc`, `company_asc`, `company_desc`. `page` defaults to 1 and `limit` to 10 (clamped to 1 to 50).

**Responses**

```json
{ "success": true, "data": { "...": "..." } }

{ "success": true, "data": [ "..." ],
  "pagination": { "page": 1, "limit": 10, "total": 12, "totalPages": 2 } }

{ "success": true,
  "data": { "total": 12,
            "byStatus": { "wishlist": 2, "applied": 4, "interview": 3, "offer": 1, "rejected": 2 },
            "responseRate": 66.7, "appliedThisWeek": 2, "overdueFollowUps": 2 } }
```

**Errors** use one shape:

```json
{ "success": false, "message": "Validation failed",
  "errors": [ { "field": "company", "message": "Company is required" } ] }
```

| Code | Meaning |
|---|---|
| 400 | Validation failure, malformed JSON or invalid id |
| 401 | Missing, invalid or expired token; wrong login credentials |
| 404 | Not found, **or not owned by the signed-in user** |
| 409 | Email already registered |
| 429 | Too many requests |
| 500 | Unexpected error |

**Statistics definitions**
- `responseRate` = (interview + offer + rejected) ÷ (applied + interview + offer + rejected) × 100, rounded to one decimal. Wishlist items are excluded, and the rate is 0 (never NaN) when nothing has been submitted.
- `appliedThisWeek` counts applications with an applied date on or after Monday 00:00 UTC.
- `overdueFollowUps` counts applications with a follow-up date in the past whose status is applied or interview.

## Testing and bugs fixed

**Automated:** `npm test --prefix server` runs 28 tests in 4 suites (auth, applications, stats, seed) against an in-memory MongoDB, so they never touch real data. They check response bodies and database state, and cover ownership isolation, validation, search with special characters, pagination, clearing optional fields and the statistics edge cases.

**Verified against a real Atlas database:** an API smoke script (25 checks), a stats script with hand-calculated numbers (11 checks), an edit and pagination script (11 checks), and `explain()` on the main queries.

**Manual checks:** register, log in, refresh while logged in, wrong password, add, edit, change status, search, filter, sort, delete and log out.

| # | Problem | Cause | Fix |
|---|---|---|---|
| 1 | List endpoint could not read validated query values | Express 5 makes `req.query` read-only, so the middleware could not replace it | Parsed query is exposed as `req.validatedQuery` |
| 2 | Long non-ASCII passwords could be truncated | The limit counted characters, bcrypt limits bytes | Byte-length check on register and login |
| 3 | Placeholder JWT secret passed the length check | The placeholder was 33 characters | Generated a real secret; `.env.example` now holds a short placeholder that fails the check |
| 4 | Pagination repeated or skipped items | Sorting by company or applied date had ties | Added `_id` as a tie-breaker on those sorts only (the default sort keeps its index) |
| 5 | Dates and salary could not be cleared on edit | The update schema rejected `null` | Update accepts `null` and removes the field with `$unset` |
| 6 | Default list sorted in memory | No index matched `user` + `createdAt` | Added that index, dropped the redundant `user` index |
| 7 | Server could not connect to Atlas | My IP was not on the Network Access list | Allowed the IP (noted in setup) |
| 8 | `npm audit` reported a high-severity router advisory | Outdated `react-router-dom` | Upgraded to a patched version |

## Design decisions

- **Ownership scoping everywhere.** Every query filters by the signed-in user's id, and the user is never read from the request body. Another user's record returns 404, not 403, so its existence is not revealed.
- **Validation at the edge.** Zod schemas strip unknown fields (blocking mass assignment) and reject non-string input where strings are expected (blocking operator injection).
- **Search is escaped and capped**, and sort values are whitelisted.
- **Errors in one place.** A central error handler maps validation, cast, duplicate-key and token errors to one JSON shape; unexpected errors return a generic message.
- **`app.js` is separate from `server.js`**, so tests import the app without opening a port.
- **Indexes were chosen from `explain()` results**, not guessed.
- **Login gives one message** for an unknown email and a wrong password.
- **Rate limiting** on the auth routes and the API, disabled only in test mode.

## Known limitations

- The JWT is stored in `localStorage`, which is exposed to cross-site scripting; production should use httpOnly cookies.
- No refresh tokens, password reset, email verification or social login.
- No email or push reminders; follow-up reminders are visual only (the Overdue badge).
- No file uploads (resume or cover letter).
- Search uses a case-insensitive regular expression, which cannot use an index; it scans the user's own applications.
- Pagination is offset-based.
- `appliedThisWeek` has no upper bound, so a future-dated application counts as this week.
- Dates are handled in UTC, so the week boundary can differ slightly by time zone.
- The rate limiter is in memory, so it resets on restart and is not shared across instances.
- `npm audit` still reports esbuild and vite findings (moderate). They affect only the local development server, and fixing them needs a major Vite upgrade.
- There are no automated client tests; the client was checked manually.
- The app is not deployed; it runs locally against MongoDB Atlas.