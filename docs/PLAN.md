# JobTrail: Job Application Tracker (MERN) — Project Plan

> A full-stack MERN application that helps job seekers log applications, move them through a hiring pipeline, and see progress at a glance.
> This document is the single source of truth for scope, architecture, API, testing, AI-tool usage, timeline and submission.

---

## Table of Contents

1. [Task Requirements Checklist](#1-task-requirements-checklist)
2. [Project Overview](#2-project-overview)
3. [Features and Scope](#3-features-and-scope)
4. [User Workflows](#4-user-workflows)
5. [Tech Stack and Tooling](#5-tech-stack-and-tooling)
6. [Architecture](#6-architecture)
7. [Folder Structure](#7-folder-structure)
8. [Data Model](#8-data-model)
9. [API Design](#9-api-design)
10. [Validation Rules](#10-validation-rules)
11. [Error Handling](#11-error-handling)
12. [Security](#12-security)
13. [Frontend Design](#13-frontend-design)
14. [Stats Aggregation](#14-stats-aggregation)
15. [Testing Plan](#15-testing-plan)
16. [Code0 Usage Plan](#16-code0-usage-plan)
17. [Git Workflow](#17-git-workflow)
18. [Environment and Setup](#18-environment-and-setup)
19. [Deployment (Optional)](#19-deployment-optional)
20. [Timeline](#20-timeline)
21. [README Outline](#21-readme-outline)
22. [Known Limitations](#22-known-limitations)
23. [Risks and Mitigations](#23-risks-and-mitigations)
24. [Evaluation Mapping](#24-evaluation-mapping)
25. [Independent Understanding Prep](#25-independent-understanding-prep)
26. [Definition of Done and Submission Checklist](#26-definition-of-done-and-submission-checklist)

---

## 1. Task Requirements Checklist

Everything the assignment asks for, mapped to where this plan covers it.

| # | Requirement | Covered in |
|---|---|---|
| 1 | Identify a practical problem | §2 |
| 2 | Define core features and user workflows | §3, §4 |
| 3 | Functional React frontend | §13 |
| 4 | Node.js + Express backend APIs | §6, §9 |
| 5 | MongoDB integration for storage | §8 |
| 6 | Validations and error handling | §10, §11 |
| 7 | Functional and easy-to-use app | §4, §13 |
| 8 | Structured, maintainable architecture | §6, §7 |
| 9 | Clean, readable code and conventions | §5 (ESLint/Prettier), §17 |
| 10 | Proper API handling and DB integration | §9, §8 |
| 11 | Common errors handled | §11 |
| 12 | Test major workflows | §15 |
| 13 | Identify and fix bugs | §15.5 (bug log) |
| 14 | Validate API responses and DB operations | §15 |
| 15 | Document known limitations | §22 |
| 16 | Use the Code0 VS Code extension | §16 |
| 17 | Document 3–5 Code0 activities (how it helped, what I verified, outcome) | §16 |
| 18 | Public GitHub repo with full README (9 items) | §21, §26 |
| 19 | Share repo link and demo links | §26 |

---

## 2. Project Overview

**Name:** JobTrail

**Problem:** Job seekers apply to dozens of roles across job boards, emails and spreadsheets. Statuses get lost, follow-ups are forgotten, and there is no clear view of how the search is going.

**Solution:** One dashboard to log every application, track it through a pipeline (Wishlist → Applied → Interview → Offer → Rejected), and view stats such as response rate and weekly activity.

**Why this project:**
- Relatable and easy to demo.
- Small enough to finish and polish in about 5 days.
- Naturally covers auth, CRUD, filtering, pagination, aggregation, validation and a non-trivial UI.
- Gives clear "ownership" rules (users only see their own data), which makes for good security and testing discussion.

---

## 3. Features and Scope

### 3.1 MVP (must finish)

| Area | Feature |
|---|---|
| Auth | Register, login, logout; JWT; bcrypt-hashed passwords; session survives page refresh |
| Applications | Create, read, update, delete. Fields: company, role, location, job URL, salary, status, applied date, follow-up date, notes |
| Status | Change status quickly (dropdown on card / PATCH endpoint) |
| Discovery | Search by company or role; filter by status; sort by date or company; pagination |
| Dashboard | Total applications, count per status, response rate, applications this week, overdue follow-ups |
| Quality | Client and server validation, clear error messages, loading / empty / error states, toast notifications |

### 3.2 Stretch (only if time remains, in this priority order)

1. Follow-up reminder with an "Overdue" badge (field already in the model, so low cost)
2. Kanban board with drag and drop between status columns
3. CSV export of applications
4. Dark mode
5. Deployment with live demo link

### 3.3 Explicitly out of scope

Email reminders, refresh tokens, password reset, file uploads (resume/cover letter), OAuth login, multi-user collaboration, real-time updates. These are listed under Known Limitations (§22).

---

## 4. User Workflows

### 4.1 Onboarding
1. Visit the app → redirected to **Login** if there is no valid token.
2. Click **Register** → enter name, email, password → account created → auto-login → land on **Dashboard**.

### 4.2 Add an application
1. Click **Add Application** → modal/form opens.
2. Fill company and role (required) plus optional fields → client validation runs.
3. Submit → API validates again → saved → list refreshes → success toast.

### 4.3 Update and change status
1. On a card, change the status dropdown → `PATCH /status` → badge and stats update.
2. Click **Edit** → full form pre-filled → save → `PUT`.

### 4.4 Find applications
1. Type in the search box (debounced) and/or pick a status filter and sort order.
2. List updates with pagination; empty state shown if nothing matches.

### 4.5 Delete
1. Click **Delete** → in-app confirmation modal (no `window.confirm`) → `DELETE` → removed → toast.

### 4.6 Review progress
1. Open **Dashboard** → see totals, per-status counts, response rate, this-week count, overdue follow-ups.

### 4.7 Session handling
- Refresh the page → `GET /api/auth/me` restores the user from the stored token.
- Token expired or invalid → any 401 triggers logout and redirect to login with a message.

---

## 5. Tech Stack and Tooling

| Layer | Choice | Reason |
|---|---|---|
| Frontend | React 18 (Vite), React Router v6, Axios, Context API | Fast dev server, simple global auth state, no Redux overhead |
| Forms | react-hook-form + zod resolver (optional) | Less boilerplate, shared validation approach |
| Notifications | react-hot-toast | Lightweight toasts |
| Styling | Plain CSS modules or Tailwind (pick one on Day 1 and stick to it) | Keep UI consistent |
| Backend | Node.js 20 LTS, Express 4, Mongoose 8 | Standard, well documented |
| Database | MongoDB (Atlas free tier or local) | Required by the task |
| Server validation | Zod | Schema-based, also blocks non-string input (NoSQL injection) |
| Auth | jsonwebtoken, bcryptjs (or bcrypt) | Stateless JWT, hashed passwords |
| Security | helmet, cors, express-rate-limit | Common baseline protections |
| Logging | morgan (dev only) | Request visibility while debugging |
| Server tests | Jest, Supertest, mongodb-memory-server | Real HTTP + real Mongo behavior without touching dev DB |
| Client tests | Vitest, React Testing Library | Native to Vite |
| Quality | ESLint, Prettier, `.editorconfig`, `.env.example` | Consistent, reviewable code |
| Dev | nodemon, concurrently (root script to run both) | One command to start everything |

**Decision log (record the reasoning, useful for the "understanding" evaluation):**
- Server uses **CommonJS** to avoid Jest ESM configuration friction. Client uses ESM (Vite default).
- `app.js` is separate from `server.js` so Supertest can import the app without opening a port.
- JWT stored in `localStorage` for simplicity. Trade-off (XSS exposure) is documented in §22.
- Offset pagination (`page`/`limit`) is enough for this data size.

---

## 6. Architecture

### 6.1 High-level

```
┌──────────────────────┐        HTTPS / JSON        ┌───────────────────────────┐
│  React (Vite) Client │ ─────────────────────────▶ │  Express API (Node.js)    │
│  - Pages / Components│ ◀───────────────────────── │  - Routes                 │
│  - AuthContext       │      Authorization:        │  - Middleware             │
│  - Axios instance    │      Bearer <JWT>          │  - Controllers            │
└──────────────────────┘                            │  - Mongoose Models        │
                                                    └─────────────┬─────────────┘
                                                                  │
                                                         ┌────────▼────────┐
                                                         │    MongoDB      │
                                                         │ users           │
                                                         │ applications    │
                                                         └─────────────────┘
```

### 6.2 Backend request flow

```
Request
  → helmet / cors / json parser / rate limiter
  → Route
  → authenticate middleware (verify JWT, load req.user)
  → validate middleware (Zod schema on body/query/params)
  → controller (business logic, always scoped by req.user.id)
  → Mongoose model
  → response
  ↳ any thrown error → centralized errorHandler → consistent JSON error
```

### 6.3 Layer responsibilities

| Layer | Responsibility | Must NOT |
|---|---|---|
| Routes | Map URL + method to middleware chain and controller | Contain logic |
| Middleware | Auth, validation, errors, 404, rate limits | Talk to business rules |
| Controllers | Orchestrate request → model → response | Parse raw tokens, format errors |
| Models | Schema, indexes, hooks, instance methods | Know about HTTP |
| Validators | Zod schemas | Hit the database |
| Utils | `asyncHandler`, `ApiError`, token helpers, regex escape | Hold state |

### 6.4 Frontend data flow

```
Page → custom hook (useApplications) → api service (axios) → API
   ↑                                              │
   └────────── state update / toast ◀─────────────┘

AuthContext: holds user + token, exposes login/register/logout, runs /auth/me on load
Axios interceptors: attach token on request; on 401 → logout()
ProtectedRoute: redirects unauthenticated users to /login
```

---

## 7. Folder Structure

```
jobtrail/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example                 # VITE_API_URL
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                  # routes
│       ├── api/
│       │   ├── axios.js             # instance + interceptors
│       │   ├── authService.js
│       │   └── applicationService.js
│       ├── components/
│       │   ├── ApplicationCard.jsx
│       │   ├── ApplicationForm.jsx
│       │   ├── ConfirmModal.jsx
│       │   ├── Modal.jsx
│       │   ├── Filters.jsx          # search, status, sort
│       │   ├── Pagination.jsx
│       │   ├── StatCard.jsx
│       │   ├── StatusBadge.jsx
│       │   ├── Navbar.jsx
│       │   ├── ProtectedRoute.jsx
│       │   ├── Loader.jsx
│       │   └── EmptyState.jsx
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── hooks/
│       │   ├── useApplications.js
│       │   ├── useStats.js
│       │   └── useDebounce.js
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── Dashboard.jsx
│       │   ├── Applications.jsx
│       │   └── NotFound.jsx
│       ├── utils/
│       │   ├── constants.js         # STATUSES, labels, colors
│       │   └── formatters.js        # dates, currency
│       └── __tests__/
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── jest.config.js
│   └── src/
│       ├── app.js                   # express app (no listen)
│       ├── server.js                # connect DB + listen
│       ├── config/
│       │   ├── db.js
│       │   └── env.js               # validates required env vars on boot
│       ├── models/
│       │   ├── User.js
│       │   └── Application.js
│       ├── controllers/
│       │   ├── authController.js
│       │   └── applicationController.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   └── applicationRoutes.js
│       ├── middleware/
│       │   ├── auth.js
│       │   ├── validate.js
│       │   ├── errorHandler.js
│       │   ├── notFound.js
│       │   └── rateLimiter.js
│       ├── validators/
│       │   ├── authValidators.js
│       │   └── applicationValidators.js
│       └── utils/
│           ├── asyncHandler.js
│           ├── ApiError.js
│           ├── generateToken.js
│           └── escapeRegex.js
├── server/tests/
│   ├── setup.js                     # in-memory Mongo lifecycle
│   ├── auth.test.js
│   ├── applications.test.js
│   └── stats.test.js
├── docs/
│   ├── screenshots/
│   └── code0-log.md                 # running log of AI usage (copied into README)
├── .gitignore
├── .editorconfig
├── .prettierrc
├── package.json                     # root scripts (concurrently)
├── plan.md
└── README.md
```

---

## 8. Data Model

### 8.1 User

| Field | Type | Rules |
|---|---|---|
| `name` | String | required, trimmed, 2–50 chars |
| `email` | String | required, unique, lowercase, trimmed, valid format, **indexed** |
| `passwordHash` | String | required, `select: false` (never returned) |
| `createdAt`, `updatedAt` | Date | `timestamps: true` |

Notes:
- Hash with bcrypt (cost 10–12) in a `pre('save')` hook or in the controller. Pick one and document it.
- Add a `toJSON` transform to strip internal fields.
- Instance method: `comparePassword(plain)`.

### 8.2 Application

| Field | Type | Rules |
|---|---|---|
| `user` | ObjectId → User | required, **indexed** |
| `company` | String | required, trimmed, 1–100 |
| `role` | String | required, trimmed, 1–100 |
| `status` | String enum | `wishlist \| applied \| interview \| offer \| rejected`, default `wishlist` |
| `location` | String | optional, max 100 |
| `jobUrl` | String | optional, must be http(s) URL |
| `salary` | Number | optional, ≥ 0 |
| `appliedDate` | Date | optional; not in the far future |
| `followUpDate` | Date | optional |
| `notes` | String | optional, max 1000 |
| `createdAt`, `updatedAt` | Date | `timestamps: true` |

### 8.3 Indexes

```js
// Main list query: user's apps filtered by status, newest first
applicationSchema.index({ user: 1, status: 1, appliedDate: -1 });

// Optional: sort/search by company within a user
applicationSchema.index({ user: 1, company: 1 });

// User email uniqueness
userSchema.index({ email: 1 }, { unique: true });
```

Verify index use with `.explain('executionStats')` and note the result in the README (good evidence of DB understanding).

### 8.4 Design notes
- Single `applications` collection referencing the user (not embedded), because applications grow without bound.
- Status stored as a string enum (simple, readable in the DB). The constant list lives in one place per side and is reused in validators.
- A duplicate application (same company + role) is allowed; users may re-apply. A soft warning in the UI is a possible enhancement.

---

## 9. API Design

Base URL: `/api`. All responses are JSON. All `/applications` routes require `Authorization: Bearer <token>`.

### 9.1 Endpoint summary

| Method | Endpoint | Auth | Purpose | Success |
|---|---|---|---|---|
| POST | `/auth/register` | No | Create account, return token | 201 |
| POST | `/auth/login` | No | Authenticate, return token | 200 |
| GET | `/auth/me` | Yes | Current user | 200 |
| GET | `/applications` | Yes | List (filter, search, sort, paginate) | 200 |
| GET | `/applications/stats` | Yes | Dashboard aggregation | 200 |
| POST | `/applications` | Yes | Create | 201 |
| GET | `/applications/:id` | Yes | Get one | 200 |
| PUT | `/applications/:id` | Yes | Update fields | 200 |
| PATCH | `/applications/:id/status` | Yes | Change status only | 200 |
| DELETE | `/applications/:id` | Yes | Delete | 200 |
| GET | `/health` | No | Health check | 200 |

> **Route-order gotcha:** declare `/applications/stats` **before** `/applications/:id`, otherwise "stats" is treated as an id. This is a good "bug found and fixed" entry for the README.

### 9.2 Request and response examples

**POST `/api/auth/register`**
```json
// request
{ "name": "Asha K", "email": "asha@example.com", "password": "Passw0rd!" }

// 201
{
  "success": true,
  "token": "<jwt>",
  "user": { "id": "665f...", "name": "Asha K", "email": "asha@example.com" }
}
```

**POST `/api/auth/login`**
```json
// request
{ "email": "asha@example.com", "password": "Passw0rd!" }

// 200 (same shape as register)
// 401 on wrong credentials: generic message, does not reveal which field was wrong
{ "success": false, "message": "Invalid email or password" }
```

**GET `/api/applications?status=interview&search=goo&sort=-appliedDate&page=1&limit=10`**
```json
{
  "success": true,
  "data": [ { "_id": "...", "company": "Google", "role": "Frontend Engineer", "status": "interview" } ],
  "pagination": { "page": 1, "limit": 10, "total": 23, "totalPages": 3 }
}
```

Query params:

| Param | Values | Default |
|---|---|---|
| `status` | one of the 5 statuses | all |
| `search` | string, matches company or role (case-insensitive, regex-escaped) | none |
| `sort` | `appliedDate`, `-appliedDate`, `company`, `-company`, `createdAt`, `-createdAt` | `-createdAt` |
| `page` | integer ≥ 1 | 1 |
| `limit` | integer 1–50 | 10 |

**POST `/api/applications`**
```json
// request
{
  "company": "Acme Corp",
  "role": "Full Stack Developer",
  "status": "applied",
  "location": "Remote",
  "jobUrl": "https://acme.com/careers/123",
  "salary": 1200000,
  "appliedDate": "2026-12-10",
  "followUpDate": "2026-12-20",
  "notes": "Referred by Ravi"
}

// 201
{ "success": true, "data": { "_id": "...", "...": "..." } }
```

**PATCH `/api/applications/:id/status`**
```json
// request
{ "status": "offer" }
// 200
{ "success": true, "data": { "_id": "...", "status": "offer" } }
```

**GET `/api/applications/stats`**
```json
{
  "success": true,
  "data": {
    "total": 23,
    "byStatus": { "wishlist": 4, "applied": 10, "interview": 5, "offer": 1, "rejected": 3 },
    "responseRate": 39.1,
    "appliedThisWeek": 6,
    "overdueFollowUps": 2
  }
}
```

### 9.3 Consistent error format

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [ { "field": "company", "message": "Company is required" } ]
}
```

### 9.4 Status codes used

| Code | When |
|---|---|
| 200 / 201 | Success / created |
| 400 | Validation failure, malformed JSON, invalid ObjectId |
| 401 | Missing, invalid or expired token; bad login credentials |
| 404 | Resource not found **or not owned by the user** (avoids leaking existence) |
| 409 | Duplicate email on register |
| 429 | Rate limit exceeded |
| 500 | Unexpected server error (generic message, details only logged) |

### 9.5 Ownership rule (critical)

Every query includes `user: req.user.id`:

```js
Application.findOne({ _id: req.params.id, user: req.user.id });
Application.findOneAndUpdate({ _id: id, user: req.user.id }, body, { new: true, runValidators: true });
Application.findOneAndDelete({ _id: id, user: req.user.id });
```

Never use `findById` alone for user data. Another user's record returns **404**, not 403.

---

## 10. Validation Rules

Validation happens twice: on the client for fast feedback, and on the server as the source of truth.

### 10.1 Auth

| Field | Rule |
|---|---|
| name | required, 2–50 chars, trimmed |
| email | required, valid format, lowercased and trimmed |
| password | required, min 8 chars, at least one letter and one number |

### 10.2 Application

| Field | Rule |
|---|---|
| company | required, 1–100 chars |
| role | required, 1–100 chars |
| status | one of the 5 enum values |
| location | max 100 chars |
| jobUrl | valid `http`/`https` URL (reject `javascript:` etc.) |
| salary | number ≥ 0 |
| appliedDate | valid date, not more than 1 day in the future |
| followUpDate | valid date; should not be before `appliedDate` if both set |
| notes | max 1000 chars |

### 10.3 Query and params

| Input | Rule |
|---|---|
| `:id` | valid Mongo ObjectId, else 400 |
| `page`, `limit` | coerced to integers, clamped to bounds |
| `sort` | whitelist only |
| `search` | string only, max 100 chars, regex-escaped before use |

### 10.4 Implementation notes
- Zod schemas live in `validators/`. A generic `validate(schema, source)` middleware parses `body`, `query` or `params` and forwards a 400 with field-level errors.
- Strict string types in Zod mean `{ "email": { "$ne": null } }` is rejected, which protects against NoSQL operator injection.
- Strip unknown keys so users cannot set `user` or `_id` via the body (mass-assignment protection).

---

## 11. Error Handling

### 11.1 Server

| Case | Handling |
|---|---|
| Async errors | `asyncHandler` wrapper on every controller; no unhandled rejections |
| Zod validation | 400 with `errors[]` per field |
| Mongoose `ValidationError` | Map to 400 with readable field messages |
| Mongoose `CastError` (bad ObjectId) | 400 "Invalid id" |
| Duplicate key (code 11000) | 409 "Email already registered" |
| `JsonWebTokenError` / `TokenExpiredError` | 401 with clear message |
| Malformed JSON body | 400 |
| Unknown route | 404 via `notFound` middleware |
| Anything else | 500 with generic message; stack logged server-side only; stack included in response only when `NODE_ENV=development` |
| Process level | Handle `unhandledRejection` and `uncaughtException` with logging and graceful exit |
| Env | `config/env.js` fails fast if `MONGO_URI` or `JWT_SECRET` is missing |

Custom class: `ApiError(statusCode, message, errors?)` thrown from controllers and middleware.

### 11.2 Client

| Case | Handling |
|---|---|
| Loading | Spinner / skeleton on lists, disabled submit buttons while saving |
| Empty list | `EmptyState` with a call to action |
| Network failure | Error banner with retry button |
| Validation errors from API | Mapped onto form fields |
| 401 anywhere | Interceptor clears the token, redirects to login with a message |
| Success feedback | Toasts on create, update, delete |
| Unknown route | `NotFound` page |

---

## 12. Security

| Concern | Measure |
|---|---|
| Password storage | bcrypt hash, never stored or logged in plain text, `select: false` |
| Auth | JWT signed with `JWT_SECRET`, 7-day expiry |
| Brute force | `express-rate-limit` on `/auth/*` (e.g. 10 requests / 15 min / IP) plus a looser global limiter |
| Headers | `helmet()` |
| CORS | Allow only `CLIENT_URL` origin from env |
| Body size | `express.json({ limit: '10kb' })` |
| NoSQL injection | Zod string types, no raw user objects passed to queries |
| Regex injection / ReDoS | `escapeRegex` on search input, length cap |
| Mass assignment | Whitelist fields via Zod; `user` always taken from the token |
| Data isolation | Every query scoped by `req.user.id` |
| User enumeration | Login returns the same message for unknown email and wrong password |
| Secrets | `.env` in `.gitignore`; `.env.example` committed with placeholders only |
| Dependencies | Run `npm audit` before submission |

---

## 13. Frontend Design

### 13.1 Routes

| Path | Page | Access |
|---|---|---|
| `/login` | Login | Public (redirect to `/` if logged in) |
| `/register` | Register | Public |
| `/` | Dashboard | Protected |
| `/applications` | Applications list + filters + add/edit modal | Protected |
| `*` | NotFound | Public |

### 13.2 State management
- **AuthContext:** `user`, `token`, `loading`, `login()`, `register()`, `logout()`. On mount, if a token exists, call `/auth/me`; show a full-page loader until resolved to avoid flicker/redirect loops.
- **Server data:** custom hooks (`useApplications`, `useStats`) own `data`, `loading`, `error`, `refetch`. No global store needed.
- **Local UI state:** modals, form state, filter inputs.

### 13.3 Key components

| Component | Notes |
|---|---|
| `ApplicationForm` | Used for both create and edit; react-hook-form + zod; maps server errors to fields |
| `ApplicationCard` | Company, role, location, salary, dates, status dropdown, edit/delete buttons, Overdue badge |
| `Filters` | Debounced search (300 ms), status select, sort select |
| `StatusBadge` | Colour per status; unit-tested |
| `StatCard` | Label + number, used on Dashboard |
| `ConfirmModal` | Reusable delete confirmation |
| `Pagination` | Prev/next + page indicator |
| `ProtectedRoute` | Waits for auth loading, then renders or redirects |

### 13.4 UX details
- Mobile-responsive layout (cards stack, filters collapse).
- Keyboard accessible: labelled inputs, focus trap in modals, Escape closes, visible focus styles.
- Status colours: Wishlist (grey), Applied (blue), Interview (amber), Offer (green), Rejected (red), always paired with a text label (not colour alone).
- Dates shown in a friendly format; inputs use `type="date"`.
- Currency formatted with `Intl.NumberFormat`.
- Reset to page 1 whenever search or filters change.

### 13.5 Stretch: Kanban
- Five columns by status; drag a card to change status via `PATCH /status` with optimistic update and rollback on failure. Use `@hello-pangea/dnd` or native HTML5 drag events.

---

## 14. Stats Aggregation

Single round trip using `$facet`:

```js
const userId = new mongoose.Types.ObjectId(req.user.id); // aggregate does NOT auto-cast
const now = new Date();
const startOfWeek = /* Monday 00:00 of the current week */;

const [result] = await Application.aggregate([
  { $match: { user: userId } },
  {
    $facet: {
      total:    [{ $count: 'count' }],
      byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
      thisWeek: [
        { $match: { appliedDate: { $gte: startOfWeek } } },
        { $count: 'count' },
      ],
      overdue: [
        { $match: {
            followUpDate: { $lt: now },
            status: { $in: ['applied', 'interview'] },
        } },
        { $count: 'count' },
      ],
    },
  },
]);
```

**Definitions (state these in the README):**
- `responseRate` = (interview + offer + rejected) ÷ (applied + interview + offer + rejected) × 100. Wishlist items are excluded since they were never submitted. Returns `0` when the denominator is `0` (avoid divide-by-zero / NaN).
- `appliedThisWeek` = applications with `appliedDate` on or after Monday of the current week.
- `overdueFollowUps` = follow-up date has passed and status is still `applied` or `interview`.
- Missing statuses default to `0` in the response so the client never sees `undefined`.

**Known gotcha:** `aggregate()` does not cast string ids to ObjectId like `find()` does, so the `$match` must use an `ObjectId`. Likely a real debugging entry.

---

## 15. Testing Plan

### 15.1 Strategy
- Server: integration tests via Supertest against `app.js` with `mongodb-memory-server` (isolated, fast, no dev data touched).
- Client: a few component tests with Vitest + React Testing Library.
- Manual: end-to-end checklist before submission.
- Target: about 20 meaningful tests, not coverage for its own sake.

### 15.2 Server test cases

**Auth**
- [ ] Register succeeds, returns token, password not in response
- [ ] Register with duplicate email → 409
- [ ] Register with invalid email / short password → 400 with field errors
- [ ] Login success returns token
- [ ] Login wrong password → 401 (generic message)
- [ ] Login unknown email → 401 (same message)
- [ ] `GET /auth/me` without token → 401
- [ ] `GET /auth/me` with malformed / expired token → 401
- [ ] `GET /auth/me` with valid token → 200 and correct user

**Applications**
- [ ] Create with valid data → 201 and document exists in DB with correct `user`
- [ ] Create missing company/role → 400
- [ ] Create with invalid status or salary → 400
- [ ] Body containing `user` field cannot assign to another user
- [ ] List returns only the caller's applications
- [ ] List filter by status
- [ ] List search by company/role (case-insensitive, special characters don't crash)
- [ ] List sort and pagination metadata correct
- [ ] Get by id (own) → 200
- [ ] Get by id (other user's) → 404
- [ ] Get with invalid ObjectId → 400
- [ ] Update (PUT) changes fields and validates input
- [ ] PATCH status valid and invalid value
- [ ] Delete removes record; second delete → 404
- [ ] Another user cannot update or delete my record → 404

**Stats**
- [ ] Counts per status correct for seeded data
- [ ] Response rate calculation correct, and `0` when no submitted applications
- [ ] Applied-this-week and overdue counts correct
- [ ] Stats only include the caller's data

**Infrastructure**
- [ ] Unknown route → 404 JSON
- [ ] Malformed JSON body → 400

### 15.3 Client test cases
- [ ] `StatusBadge` renders the right label/class per status
- [ ] `ApplicationForm` shows errors for empty company/role and doesn't submit
- [ ] `ProtectedRoute` redirects when unauthenticated (optional)

### 15.4 Manual end-to-end checklist
- [ ] Register → lands on dashboard
- [ ] Logout → login → dashboard
- [ ] Add application (valid) → appears in list
- [ ] Try to add with empty required fields → errors shown
- [ ] Edit application → changes persist after refresh
- [ ] Change status via dropdown → dashboard stats update
- [ ] Search, filter, sort, paginate
- [ ] Delete with confirmation → removed
- [ ] Refresh page while logged in → still logged in
- [ ] Remove/alter token in DevTools → redirected to login on next request
- [ ] Register second user → cannot see first user's data (also try the first user's id URL directly)
- [ ] Stop the API → friendly error state on the client
- [ ] Check responsive layout at mobile width
- [ ] Inspect MongoDB documents to confirm stored data (hash not plain text, correct `user` refs)

### 15.5 Bug log (fill in as you go, copy into README)

| # | Symptom | Root cause | Fix | How verified |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

**Likely candidates to watch for:** `/stats` caught by `/:id`; aggregate needing an ObjectId; CORS preflight failing with the Authorization header; stale auth state flicker on refresh; invalid dates producing `Invalid Date`; search special characters throwing regex errors; page not resetting to 1 after filtering.

---

## 16. Code0 Usage Plan

Extension: **Code0** (VS Code) — https://marketplace.visualstudio.com/items?itemName=frigga.code0

### 16.1 Ground rules
1. Use it for real work and **document only what actually happened**.
2. Log each use immediately in `docs/code0-log.md` (don't reconstruct from memory later).
3. Never accept output blindly: read it, run it, test it, and record what you changed.
4. Keep screenshots of at least a couple of Code0 interactions as evidence.
5. The "What I changed" column carries the most weight; note where the output was wrong, insecure, or incomplete.

### 16.2 Planned activities (aim for 5, minimum 3 genuine ones)

| # | Activity | Task category | Planned use |
|---|---|---|---|
| 1 | Understanding and scaffolding | Application understanding | Ask Code0 to review the planned folder structure and layering; compare against §7 and keep what makes sense |
| 2 | API creation | API creation | Generate a first draft of `applicationController` and routes; then tighten ownership checks, validation and status codes |
| 3 | Database integration | Database | Mongoose schemas, compound index, `$facet` stats pipeline; verify against real documents and `explain()` |
| 4 | Debugging | Debugging | Paste a real error (CORS, JWT, aggregation cast, route order) and ask for diagnosis; confirm the fix reproduces and resolves it |
| 5 | Testing and refactoring | Testing / refactoring | Generate Supertest cases, then refactor duplicated try/catch into `asyncHandler` and repeated validation into middleware |

### 16.3 Log template (one per activity; goes into the README)

```markdown
### Activity N: <title>

| Field | Details |
|---|---|
| Task | What I was trying to achieve |
| Prompt | Short version of the actual prompt I used |
| How it helped | What Code0 produced / explained |
| What I verified | Ran tests, read every line, checked DB documents, tried edge cases |
| What I changed | Where the output was wrong, missing or needed adjustment |
| Outcome | Final result (file(s), commit, passing tests) |
```

### 16.4 Verification checklist for AI-generated code
- [ ] Do I understand every line well enough to explain it?
- [ ] Is every query scoped to `req.user.id`?
- [ ] Are inputs validated and whitelisted?
- [ ] Are errors passed to the central handler (no swallowed errors)?
- [ ] Are there hard-coded secrets or insecure defaults?
- [ ] Does it match the project's naming and structure conventions?
- [ ] Do tests pass and cover an edge case or two?
- [ ] Are any dependencies it suggested necessary, maintained and safe?

### 16.5 Overall AI workflow paragraph (for README §8)
Outline to flesh out at the end: how the extension was used across planning, scaffolding, implementation, debugging and testing; what it was good at (boilerplate, test cases, explanations); where it needed correction; how verification was done; and what was deliberately written or decided without it (architecture decisions, security rules, stats definitions).

---

## 17. Git Workflow

### 17.1 Setup
- Public repository named `jobtrail` (or similar), initialised with a `.gitignore` for Node.
- Default branch `main` stays working; optionally use short-lived `feature/*` branches merged via PRs to show workflow.

### 17.2 Commit convention (Conventional Commits)

```
chore: initialise repo, tooling and folder structure
feat(server): add User model and auth endpoints
feat(server): add application CRUD with ownership scoping
feat(server): add stats aggregation endpoint
fix(server): declare /stats route before /:id
test(server): add auth and application integration tests
feat(client): add auth context and protected routes
feat(client): add application list, filters and form
feat(client): add dashboard stats
refactor(server): extract asyncHandler and validate middleware
docs: add README, screenshots and Code0 log
```

### 17.3 Rules
- Small, meaningful commits (aim for 25–40 across the project), no giant "update" commits.
- Never commit `.env`, `node_modules`, or build output.
- Commit `.env.example`, lockfiles, `plan.md`, docs and screenshots.
- Before the final push, scan history for accidentally committed secrets.

---

## 18. Environment and Setup

### 18.1 Prerequisites
- Node.js 20+ and npm
- MongoDB Atlas account (free tier) or local MongoDB 6+
- VS Code with the Code0 extension

### 18.2 Environment variables

**`server/.env.example`**
```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/jobtrail
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

**`client/.env.example`**
```
VITE_API_URL=http://localhost:5000/api
```

Generate a strong secret with:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 18.3 Install and run

```bash
git clone https://github.com/<username>/jobtrail.git
cd jobtrail

# install
npm install --prefix server
npm install --prefix client
npm install            # root: concurrently

# configure
cp server/.env.example server/.env
cp client/.env.example client/.env

# run both
npm run dev            # concurrently runs server (5000) and client (5173)

# run tests
npm test --prefix server
npm test --prefix client
```

### 18.4 Scripts

| Location | Script | Purpose |
|---|---|---|
| root | `dev` | Run server and client together |
| server | `dev` | `nodemon src/server.js` |
| server | `start` | `node src/server.js` |
| server | `test` | `jest --runInBand` |
| server | `lint` | ESLint |
| server | `seed` (optional) | Create a demo user and sample applications for screenshots |
| client | `dev` | Vite dev server |
| client | `build` | Production build |
| client | `test` | Vitest |
| client | `lint` | ESLint |

A **seed script** with a demo account is helpful for reviewers and for producing good screenshots. If included, document the demo credentials in the README.

---

## 19. Deployment (Optional)

| Part | Service | Notes |
|---|---|---|
| Database | MongoDB Atlas (free) | Allow access from the host's IPs; use a dedicated DB user |
| API | Render (or Railway) | Set env vars; start command `npm start`; set `CLIENT_URL` to the deployed frontend |
| Client | Vercel (or Netlify) | Set `VITE_API_URL` to the deployed API; add SPA rewrite so deep links work |

Checklist:
- [ ] CORS allows the deployed client origin
- [ ] Free-tier API cold start noted in README (first request can be slow)
- [ ] Health endpoint (`/api/health`) responding
- [ ] Live URL tested with a fresh account
- [ ] Live links added to the top of the README

If deployment is skipped, a short screen-recorded demo (Loom/GIF) is the fallback and is still required.

---

## 20. Timeline

About **5 days**. Each day ends with a commit and a working state.

### Day 1: Foundation and Auth
- [ ] Create public repo, `.gitignore`, `.editorconfig`, Prettier, ESLint
- [ ] Initialise `server/` and `client/`; root `dev` script
- [ ] Config: `env.js` validation, `db.js` connection
- [ ] `app.js` / `server.js` split, helmet, cors, json limit, morgan
- [ ] `ApiError`, `asyncHandler`, `errorHandler`, `notFound`
- [ ] User model, register/login/me, auth middleware, Zod validators, auth rate limiter
- [ ] **Code0 #1** (structure review)
- [ ] Verify with Postman/Thunder Client; commit

### Day 2: Applications API
- [ ] Application model with indexes
- [ ] CRUD controllers and routes with ownership scoping
- [ ] Filtering, search (escaped), sort whitelist, pagination
- [ ] PATCH status endpoint
- [ ] Stats aggregation endpoint (declared before `/:id`)
- [ ] Validation middleware for params/query/body
- [ ] **Code0 #2 and #3** (controller draft, schema + aggregation)
- [ ] Verify against DB; commit

### Day 3: React App Core
- [ ] Vite setup, router, Axios instance with interceptors
- [ ] `AuthContext`, `ProtectedRoute`, Login, Register
- [ ] Applications page: list, add/edit modal form, delete confirm
- [ ] `useApplications` hook, toasts, loading/empty/error states
- [ ] Commit per feature

### Day 4: Dashboard, Filters, Polish
- [ ] Dashboard with `StatCard`s from `/stats`
- [ ] Debounced search, status filter, sort, pagination
- [ ] Status dropdown on cards (PATCH)
- [ ] Responsive styling, accessibility pass
- [ ] Stretch (pick one if time): overdue badge → Kanban → CSV export
- [ ] **Code0 #4** as real bugs appear (CORS, JWT, aggregation cast, etc.)

### Day 5: Tests, Docs, Submission
- [ ] Server tests (§15.2) and a few client tests (§15.3)
- [ ] **Code0 #5** (test generation + refactor)
- [ ] Manual checklist (§15.4); fill the bug log (§15.5)
- [ ] Screenshots, short demo video/GIF
- [ ] Optional deployment (§19)
- [ ] README complete; Code0 log copied in; limitations written
- [ ] `npm audit`, lint, secret scan, fresh-clone install test
- [ ] Final push; share links

**Time-box rule:** if behind schedule on Day 4, cut stretch items first, never tests or documentation.

---

## 21. README Outline

The assignment lists 9 required items; this outline covers all of them plus extras.

1. **Project name and description** (problem, solution, live demo link)
2. **Features and functionality** (MVP and any stretch features built)
3. **Technologies used** (table)
4. **Application architecture** (diagram from §6, folder structure from §7, request flow, data model summary)
5. **Setup and installation instructions** (prerequisites, clone, install, `.env` setup)
6. **Instructions to run the application** (dev, test, build; seed script and demo credentials)
7. **Screenshots or short demonstration** (login, dashboard, list, form, mobile view, optional GIF/Loom link)
8. **AI development experience** (overall workflow paragraph, §16.5)
9. **3–5 specific Code0 tasks** (the filled-in tables from §16.3)

Extras that help scoring:
- API reference summary (table from §9.1)
- Testing section (what's covered, how to run, results screenshot)
- Bug log (§15.5)
- Key design decisions and trade-offs (decision log in §5)
- Known limitations (§22)
- Future improvements

---

## 22. Known Limitations

Document honestly in the README:

- JWT stored in `localStorage` (vulnerable to XSS); production should use httpOnly cookies
- No refresh tokens; the session ends when the 7-day token expires
- No password reset, email verification or social login
- No email or push reminders; follow-up reminders are visual only
- No file uploads (resume, cover letter)
- Offset pagination only; not ideal for very large datasets
- Search is regex-based on company/role, not full-text with ranking
- Rate limiter is in-memory, so it resets on restart and doesn't share state across multiple instances
- Dates are handled in UTC; the "this week" boundary may differ slightly across time zones
- Test coverage focuses on major workflows, not exhaustive UI testing
- Free-tier hosting may have slow cold starts (if deployed)

---

## 23. Risks and Mitigations

| Risk | Likelihood | Mitigation |
|---|---|---|
| Scope creep | High | MVP first; stretch features only after Day 4 checkpoints |
| Code0 output is wrong or insecure | Medium | Verification checklist (§16.4); tests; log corrections |
| Not enough genuine Code0 usage to document | Medium | Plan specific uses per day; log immediately |
| Time lost on styling | Medium | Choose one styling approach on Day 1; keep the UI simple |
| Atlas / network issues | Low | Develop against local MongoDB; use Atlas only for deploy |
| Aggregation or cast bugs | Medium | Test stats with seeded data early |
| Last-minute README rush | Medium | Keep `docs/code0-log.md` and bug log updated daily |
| Secrets committed | Low | `.gitignore` first commit; scan before push |

---

## 24. Evaluation Mapping

| Criterion | Weight | How this plan covers it |
|---|---|---|
| Technical skills and implementation | 25% | JWT auth, bcrypt, `$facet` aggregation, compound indexes, Zod validation, rate limiting, pagination |
| Code quality and maintainability | 20% | Layered structure, app/server split, ESLint + Prettier, centralized error handling, small focused modules |
| Problem-solving abilities | 15% | Ownership scoping, edge cases (ObjectId, regex, div-by-zero), documented bug fixes with root causes |
| AI tool usage | 15% | 3–5 logged Code0 activities with verification and corrections; verification checklist; honest reflection |
| Functionality and testing | 10% | ~20 automated tests plus a manual checklist; all MVP workflows working |
| GitHub repo and documentation | 10% | Public repo, clean commit history, complete README, `.env.example`, screenshots, demo link |
| Independent understanding | 5% | Decision log and preparation questions in §25 |

---

## 25. Independent Understanding Prep

Be able to answer these without looking at the code.

**Auth**
- How does the login flow work end to end? What exactly is inside the JWT?
- Why bcrypt, and what does the cost factor do?
- What happens on page refresh? What happens when the token expires?
- Why return the same error for unknown email and wrong password?

**Backend**
- Why is `app.js` separate from `server.js`?
- Walk through a request to `PUT /api/applications/:id`, middleware by middleware.
- Why does a request for someone else's record return 404 rather than 403?
- How does the central error handler decide the status code?
- What does `asyncHandler` do, and what breaks without it?
- Why must `/stats` be declared before `/:id`?

**Database**
- Why a separate collection with a reference instead of embedding applications in the user?
- Why that compound index, and how can you prove it is used?
- How does `$facet` work, and why does `$match` need an `ObjectId`?
- How is response rate defined, and how is divide-by-zero handled?

**Security**
- How do you prevent NoSQL injection, mass assignment and regex injection?
- What are the trade-offs of storing the JWT in `localStorage`?

**Frontend**
- Why Context API for auth and hooks for server data instead of Redux?
- How do the Axios interceptors work?
- How does `ProtectedRoute` avoid redirect flicker on refresh?
- Why debounce the search input?

**Testing and AI**
- Why `mongodb-memory-server`? What would a flaky test look like here?
- Name one thing Code0 got wrong or incomplete and how you caught it.
- What did you deliberately decide yourself instead of delegating to Code0?

---

## 26. Definition of Done and Submission Checklist

### 26.1 Definition of Done (feature level)
A feature is done when it:
- works end to end in the UI and via the API,
- has server-side validation and handled error cases,
- has an automated test (where listed in §15) or a manual check recorded,
- is committed with a clear message,
- and you can explain it.

### 26.2 Final submission checklist

**Application**
- [ ] All MVP features work
- [ ] No console errors in normal use
- [ ] Loading, empty and error states present
- [ ] Responsive on mobile width

**Code**
- [ ] ESLint and Prettier pass
- [ ] No dead code, stray `console.log`s or commented-out blocks
- [ ] No secrets in the repo or its history
- [ ] `.env.example` files present for both apps
- [ ] `npm audit` reviewed

**Testing**
- [ ] Server and client tests pass from a clean install
- [ ] Manual checklist completed
- [ ] Bug log filled in

**Code0**
- [ ] 3–5 activities documented with Task, Prompt, How it helped, What I verified, What I changed, Outcome
- [ ] Overall AI workflow paragraph written
- [ ] Screenshots of Code0 usage saved (optional but recommended)

**Repository**
- [ ] Public GitHub repo
- [ ] README covers all 9 required items
- [ ] Screenshots committed under `docs/screenshots/`
- [ ] Demo video/GIF link (and live link, if deployed) at the top of the README
- [ ] Known limitations listed
- [ ] `plan.md` included
- [ ] Clean, descriptive commit history
- [ ] Fresh-clone test: clone to a new folder, follow the README only, and confirm the app runs

**Delivery**
- [ ] GitHub repository link ready to share
- [ ] Demo / deployment links ready to share
- [ ] Prepared to explain the implementation (§25)