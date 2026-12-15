# JobTrail: Step-by-Step Implementation Guide (with Code0 Setup and Usage)

> Companion to `plan.md`. `plan.md` says **what** to build; this guide says **in what order to build it, how to verify each step, and exactly where to use Code0**.
> Follow the phases top to bottom. Every phase ends with a **Verify** list and a commit.

---

## Table of Contents

0. [How to use this guide](#0-how-to-use-this-guide)
1. [What Code0 actually is (read this first)](#1-what-code0-actually-is-read-this-first)
2. [Setting up Code0](#2-setting-up-code0)
3. [Phase 0: Machine and repo setup](#phase-0-machine-and-repo-setup)
4. [Phase 1: Server foundation](#phase-1-server-foundation)
5. [Phase 2: Authentication API](#phase-2-authentication-api)
6. [Phase 3: Applications API](#phase-3-applications-api)
7. [Phase 4: Stats endpoint](#phase-4-stats-endpoint)
8. [Phase 5: Server tests](#phase-5-server-tests)
9. [Phase 6: Client setup](#phase-6-client-setup)
10. [Phase 7: Client authentication](#phase-7-client-authentication)
11. [Phase 8: Applications UI](#phase-8-applications-ui)
12. [Phase 9: Dashboard, filters and polish](#phase-9-dashboard-filters-and-polish)
13. [Phase 10: Client tests and manual QA](#phase-10-client-tests-and-manual-qa)
14. [Phase 11: Docs, demo and submission](#phase-11-docs-demo-and-submission)
15. [Code0 usage map (where to use it)](#15-code0-usage-map-where-to-use-it)
16. [The five Code0 activities in detail](#16-the-five-code0-activities-in-detail)
17. [Logging routine and evidence](#17-logging-routine-and-evidence)
18. [Prompting tips and rules](#18-prompting-tips-and-rules)
19. [If something goes wrong](#19-if-something-goes-wrong)
20. [Daily schedule at a glance](#20-daily-schedule-at-a-glance)

---

## 0. How to use this guide

- Work in **phases**. Don't start a phase until the previous one's **Verify** list passes.
- Commit at the end of each phase (or each sub-step). Use the commit messages suggested.
- **Code0 checkpoints** are marked like this:

  > 🔶 **CODE0 CHECKPOINT #N**: what to do, when.

- Keep `docs/code0-log.md` open in a side tab all week and write in it **as you go**, not at the end.
- Time estimates assume about 5 working days. Cut stretch features first if behind, never tests or docs.

---

## 1. What Code0 actually is (read this first)

From the extension's Marketplace listing (shown as "CodeZero AI IDE", publisher Frigga Labs; check the page for the current version, as features may have changed since this guide was written):

- **It is not a standalone chatbot.** It needs a **coding agent CLI already installed and signed in** on your machine. Any one of: **Claude Code** (`claude`), **OpenAI Codex** (`codex`), **GitHub Copilot CLI** (`copilot`), or **Cursor** (`cursor-agent`).
- Every prompt runs on **your machine, through your own CLI, on your own subscription or API credentials**. Code0 does not include or proxy an agent.
- What Code0 adds on top of the agent:

| Code0 feature | What it does | Where it helps in this project |
|---|---|---|
| **Context-Aware Chat** | Chat with repository context already loaded | Understanding code, drafting, debugging |
| **Code Graph** | Visual map of how modules, directories and dependencies connect | Reviewing your structure; explaining the project in your viewing |
| **Feature Mapping** | Start from a feature and trace which files implement it | Tracing the auth flow and status-change flow (great for the "understanding" score) |
| **Plans & Tasks** | Turns a request into a structured plan with tasks and subtasks you approve before code is written | Applications API, client pages |
| **Auto Mode** | Plans large changes, skips planning for small ones | Default mode |
| **Coffee Mode** | Approve a plan once, agent continues without asking at each step | Use sparingly (see §18) |
| **Git Workspace** | Visual history, diffs, blame, branches, stash, merge/rebase | Reviewing AI-generated diffs before committing; commit hygiene; screenshots of history |
| **Multi-repo context** | Understands other indexed repos in your organisation | Not needed here |

**Consequences for you:**
1. You need a working coding-agent login **before Day 1**. This is the one hard blocker. Sort it first.
2. Code0 needs a **Frigga account**, an organisation and a **selected, indexed repository**. So **push your repo to GitHub early** (Phase 0/1), otherwise it has nothing meaningful to index.
3. Because Code0 is strongest at *understanding existing code*, the best moments to use it are after there is some code in the repo (structure review, feature tracing, debugging, test generation), plus the plan-first workflow for new features.
4. In your README, **name which agent powered Code0** (for example "Code0 running on Claude Code"). Evaluators will appreciate the transparency.

---

## 2. Setting up Code0

Do this on **Day 0** (before coding). Budget 30–60 minutes, mostly waiting on indexing.

### Step 2.1: Check prerequisites

- [ ] VS Code installed and up to date
- [ ] Node.js 20+ (`node -v`), npm (`npm -v`), Git (`git --version`)
- [ ] A GitHub account
- [ ] At least one coding agent CLI **installed, on your PATH and signed in** (see below)

### Step 2.2: Install and sign in to a coding agent

Pick whichever you already have access to (you need only one):

| Agent | Run to verify | Sign-in note |
|---|---|---|
| Claude Code | `claude` | Follow its login prompt |
| OpenAI Codex | `codex` | `codex login` |
| GitHub Copilot CLI | `copilot` | `copilot login`; needs Node 20.19+ or 22.12+ |
| Cursor | `cursor-agent` | `cursor-agent login` |

Check it works **in a terminal** (type the command, confirm it starts and doesn't ask you to sign in). If you don't have access to any of these, resolve that before anything else, as it's required for Code0's agent workflows.

> **Gotcha:** If you launch VS Code from a desktop icon, its `PATH` can differ from your terminal's. If Code0 later can't find your agent, open VS Code **from the terminal** with `code .` and retry.

### Step 2.3: Install the extension

Either:
- In VS Code press `Ctrl+P` (`Cmd+P` on Mac), paste `ext install frigga.code0`, press Enter, **or**
- Open the Extensions panel (`Ctrl+Shift+X`), search "CodeZero" / "frigga.code0", and click **Install**.

Then open **CodeZero from the Activity Bar** (left sidebar icon).

### Step 2.4: Account and repository setup

If Code0 doesn't find an associated account, it redirects you through the Frigga setup flow:

1. **Create an account or sign in** with Frigga.
2. **Verify your email** using the OTP sent to you.
3. **Select your organisation.**
4. **Select the repository** you want to work with.
5. **Wait for indexing** to finish (Code0 indexes the repo before wider context becomes available).

> Since the repo-selection step likely expects a repository connected to your organisation (typically a GitHub repo), **create and push the GitHub repo first (Phase 0)**, then do this step. If your repo isn't listed, see §19.

### Step 2.5: Confirm everything works

- [ ] Open the CodeZero chat. In the **chat header**, the agent's name is shown beside the conversation title. Click it to open the agent menu: it lists which agents were found, and which need sign-in.
- [ ] Ask a trivial question ("What files are in this repo?") and confirm you get an answer.
- [ ] Open **View → Output → CodeZero** once so you know where logs are if something breaks.
- [ ] (Optional) In VS Code settings, leave `code0.autoUpdate` at its default.

### Step 2.6: Re-index after real code exists

When the repo is nearly empty, indexing contains almost nothing. After your first scaffold is pushed (end of Phase 1) and again after the API is built (end of Phase 3), **refresh the CodeZero panel** and confirm indexing is complete before asking structural questions. (If it doesn't pick up new code automatically, restart VS Code or re-select the repo.)

---

## Phase 0: Machine and repo setup

**Time: ~1 hour**

### 0.1 Create the GitHub repo
1. GitHub → New repository → name `jobtrail` → **Public** → add a Node `.gitignore` → add a README (placeholder) → create.
2. Clone it:
   ```bash
   git clone https://github.com/<your-username>/jobtrail.git
   cd jobtrail
   ```

### 0.2 Create folders and root tooling
```bash
mkdir -p server/src server/tests docs/screenshots
npm init -y
npm install -D concurrently prettier
```
(Create the client later with Vite, in Phase 6, so don't pre-create `client/`.)

Create these files:
- `.editorconfig` (UTF-8, LF, 2 spaces)
- `.prettierrc` (`{ "singleQuote": true, "semi": true, "trailingComma": "all" }`)
- `docs/code0-log.md`: paste the log template from `plan.md` §16.3
- Copy `plan.md` and this guide into the repo root / `docs/`

Make sure `.gitignore` includes: `node_modules`, `.env`, `dist`, `coverage`.

### 0.3 First commit and push
```bash
git add .
git commit -m "chore: initialise repo, tooling and docs"
git push
```

### 0.4 Do Code0 setup (§2) now if you haven't yet

**Verify**
- [ ] Repo is public and visible on GitHub
- [ ] `.env` is ignored
- [ ] Code0 chat answers a basic question about the repo

---

## Phase 1: Server foundation

**Time: ~3 hours.** Goal: an Express app that boots, connects to MongoDB, and returns clean errors, with no features yet.

### 1.1 Install dependencies
```bash
cd server
npm init -y
npm install express@4 mongoose dotenv cors helmet express-rate-limit morgan bcryptjs jsonwebtoken zod
npm install -D nodemon jest supertest mongodb-memory-server eslint
```
Set in `server/package.json`:
```json
"scripts": {
  "dev": "nodemon src/server.js",
  "start": "node src/server.js",
  "test": "jest --runInBand",
  "lint": "eslint ."
}
```
Keep the server **CommonJS** (no `"type": "module"`) to avoid Jest ESM config friction.

### 1.2 Create the skeleton (build in this order)
1. `src/config/env.js`: load `dotenv`, **throw if `MONGO_URI` or `JWT_SECRET` is missing**, export a config object.
2. `src/config/db.js`: `connectDB()` using `mongoose.connect`, log success.
3. `src/utils/ApiError.js`: `class ApiError extends Error { constructor(statusCode, message, errors) }`.
4. `src/utils/asyncHandler.js`: wraps an async controller and forwards errors with `next`.
5. `src/middleware/notFound.js` and `src/middleware/errorHandler.js` (map Zod, Mongoose `ValidationError`, `CastError`, duplicate-key `11000`, JWT errors, malformed JSON, then fallback 500; see `plan.md` §11).
6. `src/app.js`: create the app (no `listen`): `helmet`, `cors({ origin: CLIENT_URL })`, `express.json({ limit: '10kb' })`, `morgan` in dev, `GET /api/health`, then `notFound`, then `errorHandler` **last**.
7. `src/server.js`: `connectDB()` then `app.listen(PORT)`; handle `unhandledRejection`.
8. `server/.env.example` (copy from `plan.md` §18.2), then copy to `server/.env` and fill in values.

### 1.3 Run it
```bash
# from repo root or server/
npm run dev
```
Test with a browser or Thunder Client / Postman:
- `GET http://localhost:5000/api/health` → 200 JSON
- `GET http://localhost:5000/api/nope` → 404 **JSON** (not HTML)
- `POST /api/health` with broken JSON → 400 JSON

**Verify**
- [ ] Server boots; DB connects (check the console message)
- [ ] 404 and bad-JSON responses use the standard error format
- [ ] Server refuses to start if `JWT_SECRET` is removed from `.env`

```bash
git add . && git commit -m "feat(server): add express app, config, db connection and error handling"
git push
```

> 🔶 **CODE0 CHECKPOINT #1: Understanding and structure review** (do it now, after this push)
> - Refresh the CodeZero panel so it indexes the pushed scaffold.
> - Open the **Code Graph** and screenshot it.
> - Ask the chat to review your folder structure and layering against `plan.md` §6–§7.
> - Full prompt, verification and logging steps are in §16, Activity 1.

---

## Phase 2: Authentication API

**Time: ~3–4 hours**

### 2.1 User model: `src/models/User.js`
- Fields per `plan.md` §8.1; `passwordHash` with `select: false`; `email` lowercase/trim/unique.
- Method `comparePassword(plain)`.
- Hash with `bcryptjs` (cost 10–12) in a `pre('save')` hook, **only when the password changed** (or hash in the controller; pick one and note it).

### 2.2 Validators: `src/validators/authValidators.js`
- `registerSchema`: name (2–50), email, password (min 8, at least one letter and one number).
- `loginSchema`: email, password.
- Write the generic `src/middleware/validate.js`: `validate(schema, 'body' | 'query' | 'params')` → on failure `ApiError(400, 'Validation failed', [{ field, message }])`; on success replace `req[source]` with the parsed (stripped) data.

### 2.3 Token helper and auth middleware
- `utils/generateToken.js`: `jwt.sign({ id }, JWT_SECRET, { expiresIn })`.
- `middleware/auth.js`: read `Authorization: Bearer <token>` → verify → load user → attach `req.user` → otherwise `ApiError(401)`.
- `middleware/rateLimiter.js`: `authLimiter` (e.g. 10 req / 15 min) and a looser global limiter. **Disable or raise limits when `NODE_ENV === 'test'`**, or your tests will hit 429.

### 2.4 Controller and routes
- `controllers/authController.js`: `register`, `login`, `getMe`.
  - Register: duplicate email → 409. Never return the hash.
  - Login: **same message** for unknown email and wrong password (`Invalid email or password`), 401.
- `routes/authRoutes.js`: `POST /register`, `POST /login`, `GET /me` (protected). Mount at `/api/auth` in `app.js`.

### 2.5 Manual checks (write down results; these seed your tests)
- Register → 201 with token; check the **MongoDB document** (Compass or `mongosh`): `passwordHash` is a bcrypt string, not plain text.
- Register same email → 409.
- Register with a 3-character password → 400 with field errors.
- Login right/wrong → 200 / 401 (same message).
- `GET /me` with no token, garbage token, valid token → 401 / 401 / 200.

**Verify** all of the above, then:
```bash
git commit -am "feat(server): add user model and auth endpoints"
git push
```

---

## Phase 3: Applications API

**Time: ~5–6 hours.** This is the core of the backend.

> 🔶 **CODE0 CHECKPOINT #2: API creation** (start of this phase)
> Use **Plans & Tasks** (Auto Mode) to plan the Applications CRUD **before** it writes code. Approve the plan only after you've checked it against `plan.md` §9. Full steps in §16, Activity 2.

### 3.1 Model: `src/models/Application.js`
- Fields and rules from `plan.md` §8.2.
- Index: `{ user: 1, status: 1, appliedDate: -1 }` (and optionally `{ user: 1, company: 1 }`).

> 🔶 **CODE0 CHECKPOINT #3: Database integration** (while writing this model; stats comes in Phase 4)
> Ask Code0 to review the schema and indexes for the query patterns you listed (list by status + sort by date; search by company/role). Verify with `explain()`. Full steps in §16, Activity 3.

### 3.2 Validators: `src/validators/applicationValidators.js`
- `createApplicationSchema`, `updateApplicationSchema` (all fields optional but at least one present, or use full replacement for PUT; decide and document).
- `statusSchema` (`{ status }` in the enum).
- `listQuerySchema`: coerce `page`/`limit`, clamp (`limit` 1–50), whitelist `sort`, `status` enum, `search` max 100 chars.
- `idParamSchema`: valid ObjectId (`/^[a-f\d]{24}$/i`) or `mongoose.isValidObjectId`.
- Unknown keys are **stripped** (so `user` or `_id` in the body is ignored).

### 3.3 Controller: `src/controllers/applicationController.js`
Implement, **always scoping by `req.user.id`**:

| Handler | Key points |
|---|---|
| `createApplication` | `Application.create({ ...req.body, user: req.user.id })` → 201 |
| `getApplications` | Build filter `{ user }` + optional `status`; `search` → `$or` of case-insensitive regex on `company` and `role` using **`escapeRegex(search)`**; sort whitelist; `skip/limit`; run `find` and `countDocuments` in `Promise.all`; return `pagination` |
| `getApplication` | `findOne({ _id, user })` → 404 if null |
| `updateApplication` | `findOneAndUpdate({ _id, user }, body, { new: true, runValidators: true })` → 404 if null |
| `updateStatus` | Same but only `status` |
| `deleteApplication` | `findOneAndDelete({ _id, user })` → 404 if null |

Create `utils/escapeRegex.js`: `str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')`.

### 3.4 Routes: `src/routes/applicationRoutes.js`
- `router.use(authenticate)` for everything.
- **Order matters:** `GET /stats` **must be registered before** `GET /:id`. (Stats handler comes in Phase 4; leave a placeholder or add the route now.)
- Chain per route: `validate(...)` → controller.
- Mount at `/api/applications`.

### 3.5 Manual checks
- Create valid → 201; missing `company` → 400; `status: "banana"` → 400.
- Body with `"user": "<someone else's id>"` → ignored; record belongs to you.
- List with `?status=applied`, `?search=goo`, `?sort=company`, `?page=2&limit=5`.
- Search for `(` or `.*` → **no crash**.
- Register a **second user**; try to GET / PUT / DELETE the first user's application id → **404**.
- `GET /api/applications/not-an-id` → 400, not 500.

**Verify** then:
```bash
git commit -am "feat(server): add application CRUD with ownership scoping, search, sort and pagination"
git push
```
Refresh the CodeZero index again after pushing.

---

## Phase 4: Stats endpoint

**Time: ~2 hours**

### 4.1 Implement `getStats`
Follow `plan.md` §14:
- `$match` on `new mongoose.Types.ObjectId(req.user.id)` (**`aggregate()` does not auto-cast ids**).
- One `$facet` with `total`, `byStatus`, `thisWeek` (appliedDate ≥ Monday 00:00), `overdue` (followUpDate < now and status in `applied`/`interview`).
- Post-process: fill missing statuses with `0`; compute `responseRate = (interview + offer + rejected) / (applied + interview + offer + rejected) * 100`, rounded to 1 decimal; return `0` if the denominator is `0`.

### 4.2 Verify with seeded data
Create 6–8 applications of mixed statuses/dates (use a small seed script `server/src/seed.js` if you like; it'll also help with screenshots). Calculate expected numbers **by hand** first, then compare to the API.

- [ ] Counts per status correct
- [ ] Response rate correct, and `0` (not `NaN`) with no submitted apps
- [ ] Second user's stats don't include the first user's data
- [ ] `/applications/stats` isn't intercepted by `/:id`

```bash
git commit -am "feat(server): add stats aggregation endpoint"
git push
```

> 🔶 **CODE0 CHECKPOINT #3 (continued): Stats aggregation**: if you haven't already, use Code0 for the `$facet` pipeline review now (see §16, Activity 3).

---

## Phase 5: Server tests

**Time: ~3–4 hours.** (Plan 20 meaningful tests from `plan.md` §15.2.)

### 5.1 Jest setup
`server/jest.config.js`:
```js
module.exports = {
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  testTimeout: 30000,
};
```
`tests/setup.js` (outline):
- `beforeAll`: start `MongoMemoryServer`, set `process.env.MONGO_URI` / connect mongoose, set a test `JWT_SECRET`.
- `afterEach`: clear all collections.
- `afterAll`: disconnect and stop the server.

> The first run **downloads a MongoDB binary** for `mongodb-memory-server`, so you need internet and it can take a minute.
> Import `app.js` (not `server.js`) in tests so no port is opened.

### 5.2 Write tests
Add helper `registerAndLogin(email)` returning `{ token, user }`.
Cover the cases in `plan.md` §15.2: auth (9), applications (15), stats (4), infrastructure (2).

> 🔶 **CODE0 CHECKPOINT #5: Testing and refactoring** (do it here)
> Ask Code0 to generate Supertest cases from your controller and routes; review them; then use it again to refactor repeated logic. Full steps in §16, Activity 5.

### 5.3 Make a test fail on purpose
Temporarily remove `user: req.user.id` from one query and confirm the "another user's record" test **fails**. Restore it. That proves your tests can actually catch the most important bug. (Note this in the README; it's good evidence.)

**Verify**
- [ ] `npm test` passes from a clean state, twice in a row
- [ ] Tests don't touch your dev database

```bash
git commit -am "test(server): add auth, application and stats integration tests"
git push
```

---

## Phase 6: Client setup

**Time: ~2 hours**

### 6.1 Scaffold
From the **repo root**:
```bash
npm create vite@latest client -- --template react
cd client
npm install
npm install react-router-dom axios react-hot-toast react-hook-form @hookform/resolvers zod
npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```
(Check that your `@hookform/resolvers` version supports your installed `zod` version; if the resolver complains, align versions.)

`client/.env` → `VITE_API_URL=http://localhost:5000/api` (and commit `client/.env.example`).

### 6.2 Foundation files
- `src/api/axios.js`: `axios.create({ baseURL: import.meta.env.VITE_API_URL })`.
  - **Request interceptor:** attach `Authorization: Bearer <token>` from `localStorage`.
  - **Response interceptor:** on `401`, clear the token and redirect to `/login`.
- `src/utils/constants.js`: `STATUSES` with label and colour.
- `src/utils/formatters.js`: date and currency helpers.
- Delete Vite demo content; set up `main.jsx`, `App.jsx` with `BrowserRouter`, `<Toaster />`.

### 6.3 Root dev script
Root `package.json`:
```json
"scripts": {
  "dev": "concurrently \"npm run dev --prefix server\" \"npm run dev --prefix client\""
}
```

**Verify**
- [ ] `npm run dev` at the root starts both
- [ ] Browser shows the app at `http://localhost:5173`

```bash
git commit -am "chore(client): scaffold vite react app, axios instance and root dev script"
git push
```

> 🔶 **CODE0 CHECKPOINT #4: Debugging** (keep this open during Phases 6–9)
> Don't invent a bug. The first time you hit a **real** error (CORS, 401 loops, blank page, state bug), use Code0 to diagnose it and log it. Details in §16, Activity 4.

---

## Phase 7: Client authentication

**Time: ~3 hours**

1. `src/api/authService.js`: `register`, `login`, `getMe`.
2. `src/context/AuthContext.jsx`:
   - State: `user`, `token`, `loading`.
   - On mount: if a token exists, call `getMe()`; on failure clear it. Set `loading=false` at the end.
   - `login/register`: call API → store token → set user. `logout`: clear both.
3. `src/components/ProtectedRoute.jsx`: while `loading` show a loader (prevents flicker/redirect loop); no user → `<Navigate to="/login" />`.
4. Pages: `Login.jsx`, `Register.jsx` using react-hook-form + zod (same rules as the server); show server errors (e.g. 409, 401) in the form or a toast.
5. `Navbar.jsx` with user name and logout.
6. Routes in `App.jsx`: `/login`, `/register`, `/` (protected placeholder), `*` NotFound.

**Verify**
- [ ] Register → logged in → refresh → **still logged in**
- [ ] Logout → protected route redirects to login
- [ ] Delete the token in DevTools → next request redirects to login
- [ ] Wrong password shows a friendly error
- [ ] No CORS errors in the console (if you do hit one, that's a Code0 #4 candidate)

```bash
git commit -am "feat(client): add auth context, protected routes, login and register pages"
git push
```

---

## Phase 8: Applications UI

**Time: ~5–6 hours**

1. `src/api/applicationService.js`: `list(params)`, `create`, `update`, `updateStatus`, `remove`, `getStats`.
2. `src/hooks/useApplications.js`: holds `data`, `pagination`, `loading`, `error`, `params`, `refetch`; refetches when params change.
3. Components:
   - `StatusBadge`, `Loader`, `EmptyState`
   - `Modal` (Escape to close, focus trap, click-outside) and `ConfirmModal`
   - `ApplicationForm` (create + edit; react-hook-form + zod; maps API field errors; disables submit while saving)
   - `ApplicationCard` (shows fields, status `<select>`, Edit/Delete, Overdue badge if `followUpDate` passed and status is applied/interview)
   - `Pagination`
4. `pages/Applications.jsx`: "Add Application" button → modal; list; edit; delete with confirm; toasts for outcomes; empty and error states with retry.

**Verify**
- [ ] Create / edit / delete all work, and changes persist after refresh
- [ ] Empty required fields show errors **before** any request is sent
- [ ] Server-side error (e.g. bad URL) shows in the form
- [ ] Stop the API: the page shows an error state, not a blank screen
- [ ] Status dropdown updates the card without a full reload

```bash
git commit -am "feat(client): add application list, form, edit and delete flows"
git push
```

---

## Phase 9: Dashboard, filters and polish

**Time: ~4–5 hours**

1. `hooks/useDebounce.js` (300 ms). `Filters.jsx`: search input, status select, sort select. **Reset to page 1** when any filter changes.
2. `hooks/useStats.js`; `StatCard.jsx`; `pages/Dashboard.jsx`: total, per-status counts, response rate, applied this week, overdue follow-ups. Refresh stats after status changes (call `refetch` or lift state).
3. Navigation between Dashboard and Applications.
4. Styling pass: consistent spacing/typography, responsive down to ~360px width, visible focus styles, colour + text labels for statuses.
5. **Stretch (pick in this order, only if on schedule):** Overdue badge polish → Kanban drag-and-drop → CSV export.

**Verify**
- [ ] Typing in search doesn't fire a request on every keystroke
- [ ] Dashboard numbers match what you see in the list
- [ ] Layout works at mobile width
- [ ] Tab through the whole app with the keyboard only

```bash
git commit -am "feat(client): add dashboard, filters, debounced search and responsive polish"
git push
```

---

## Phase 10: Client tests and manual QA

**Time: ~3 hours**

### 10.1 Client tests (Vitest + React Testing Library)
Configure Vitest in `vite.config.js` (`test: { environment: 'jsdom', setupFiles: './src/setupTests.js', globals: true }`) and import `@testing-library/jest-dom` in the setup file.

Write at least:
- `StatusBadge` renders the right label for each status
- `ApplicationForm` shows errors for empty company/role and does **not** call submit
- (Optional) `ProtectedRoute` redirects when logged out

### 10.2 Manual QA
Run the full checklist in `plan.md` §15.4. Include the **two-user isolation** check through the UI and the browser address bar.

### 10.3 Bug log
Fill the table in `plan.md` §15.5 with **every real bug** you hit across the week (symptom, root cause, fix, how verified). If you used Code0 on a bug, cross-reference it in the Code0 log.

```bash
git commit -am "test(client): add component tests; docs: update bug log"
git push
```

---

## Phase 11: Docs, demo and submission

**Time: ~3–4 hours**

1. **Seed/demo account:** run your seed script; note the demo credentials in the README (clearly marked as demo-only).
2. **Screenshots** in `docs/screenshots/`: login, dashboard, list, add/edit form, mobile view, test results. Also screenshots of **Code0** in use (chat, plan/tasks, graph, git diff review).
3. **Demo:** a 1–3 minute screen recording (Loom or a GIF) walking through register → add → status change → filter → dashboard → logout. Put the link at the top of the README.
4. **README:** follow `plan.md` §21. Include all 9 required sections, API table, testing section, bug log, decisions, limitations.
5. **Code0 section:** paste the 3–5 completed activity tables from `docs/code0-log.md`, plus the overall workflow paragraph (§16.5 of `plan.md`), **naming the agent that powered Code0**.
6. **Optional deployment** (`plan.md` §19): Atlas + Render + Vercel. Add live links.
7. **Hygiene:**
   - `npm audit` in both folders (review, don't blindly force-fix)
   - `npm run lint` and Prettier
   - Remove stray `console.log`s
   - Search the repo and history for secrets (`git log -p | grep -i "JWT_SECRET\|mongodb+srv"`)
8. **Fresh-clone test:** clone the repo into a new folder, follow **only** the README, confirm it runs and tests pass.
9. Final push; copy the repo link and demo link(s) for submission.

---

## 15. Code0 usage map (where to use it)

| When | Code0 feature | Purpose | Activity logged? |
|---|---|---|---|
| End of Phase 1 (scaffold pushed) | **Code Graph + Chat** | Review structure and layering | ✅ Activity 1 |
| Start of Phase 3 | **Plans & Tasks (Auto Mode)** | Plan then generate the Applications CRUD draft | ✅ Activity 2 |
| Phase 3 (model) and Phase 4 (stats) | **Chat** | Schema, indexes and `$facet` pipeline review | ✅ Activity 3 |
| First real error in Phases 6–9 | **Chat** | Diagnose a genuine bug | ✅ Activity 4 |
| Phase 5 | **Chat / Plans** | Generate Supertest cases; refactor repeated code | ✅ Activity 5 |
| Before each commit | **Git Workspace** | Read the diff of anything AI-generated before committing | Mention in the workflow paragraph |
| Phase 10–11 (understanding prep) | **Feature Mapping** | Trace "login" and "change status" through the codebase to rehearse explaining them | Optional bonus entry |
| Phase 11 | **Git Workspace** | Screenshot clean commit history for the README | Evidence only |

**Do not use Code0 for:** your architecture decisions, the security rules (ownership scoping, validation whitelist), stats definitions, or writing the README's reflective parts. Those should be yours, so you can say so honestly.

---

## 16. The five Code0 activities in detail

For each: **when**, **setup**, **prompt template**, **what you must verify**, **typical things to look for / change**, and **what to log**.
Replace the bracketed parts. Always point the agent at the plan file by path so it uses your design, not its own.

### Activity 1: Understanding and structure review

**When:** end of Phase 1, after pushing the scaffold and refreshing the index.

**Steps**
1. Open CodeZero → wait for indexing to complete.
2. Open the **Code Graph**; screenshot it.
3. In chat, send:

> *"Read `plan.md` sections 6 and 7. Then review the current `server/` structure. Does the layering (routes → middleware → controllers → models) match the plan? Point out anything missing, misplaced, or likely to cause problems when I add auth and applications. Don't change any files, just report."*

**Verify yourself**
- Compare each suggestion against `plan.md` and your own judgement; accept or reject each with a reason.
- Check any claim it makes about your code by opening the file.

**Look for / typical changes**
- It may suggest extra layers (services, repositories). Decide whether they're worth the complexity for this size and **record your decision either way**.
- It may miss that `errorHandler` must be registered last, or that the test config needs `app.js` split from `server.js`.

**Log:** the prompt, the 2–3 suggestions you took, the ones you rejected and why, and the Code Graph screenshot.
**Outcome example:** "Adopted `utils/` split and added `env.js` fail-fast check; rejected adding a service layer as unnecessary at this size."

### Activity 2: API creation (Applications CRUD)

**When:** start of Phase 3.

**Steps**
1. Use **Plans & Tasks** (Auto Mode, not Coffee Mode).
2. Prompt:

> *"Following `plan.md` sections 8, 9 and 10, plan the Applications API: model, Zod validators, controller and routes. Constraints: CommonJS; every query must be scoped by `req.user.id`; use the existing `asyncHandler`, `ApiError`, `validate` and `authenticate`; whitelist and strip body fields; `search` must be regex-escaped; `/stats` must be declared before `/:id`. Show me the plan and tasks first. Don't write code until I approve."*
3. **Read the plan.** Reject or edit tasks that violate the constraints. Approve.
4. Let it generate the code. **Open the diff in the Git Workspace** and read every changed line before committing.

**Verify yourself**
- Grep the controller for every `Application.` call: **each must include `user`**. (`findById` without user = bug.)
- Check the validators strip unknown keys, and a body containing `user` is ignored.
- Run the manual checks in Phase 3.5, including the second-user isolation test.
- Check status codes (201 create, 404 not found, 400 bad id).

**Look for / typical changes**
- Missing ownership scoping on update/delete; using `findById`.
- `findByIdAndUpdate` without `runValidators: true`.
- Unescaped regex in search; unbounded `limit`.
- Returning 403 instead of 404 for others' records.
- Over-complicated code or extra dependencies you didn't ask for.

**Log:** your prompt, the plan you approved (and what you edited in it), the bugs/gaps you fixed after reviewing the diff, and the tests/checks that now pass.

### Activity 3: Database integration (schema, indexes, stats aggregation)

**When:** while writing the Application model (Phase 3) and the stats endpoint (Phase 4).

**Prompts**

> *"Review `server/src/models/Application.js` against `plan.md` section 8. For my main list query (filter by user and status, sort by appliedDate descending) and my search query (user + company/role), are my indexes appropriate? Explain trade-offs, and tell me what I'd see in `explain()` if they work."*

> *"Write a MongoDB aggregation for `getStats` using `$facet`, per `plan.md` section 14. Remember that `aggregate()` doesn't auto-cast ids. Explain each stage."*

**Verify yourself**
- Run `db.applications.find({...}).sort({...}).explain('executionStats')` in `mongosh` or Compass; confirm it uses `IXSCAN` (not `COLLSCAN`) and note `totalDocsExamined` vs `nReturned`.
- Compute the expected stats **by hand** from seeded data and compare to the endpoint output.
- Test the empty-account case (no NaN) and the second-user isolation case.
- Inspect real documents in MongoDB to confirm stored types (dates are `Date`, not strings).

**Look for / typical changes**
- `$match` with a string id (returns zeros: classic bug).
- Response rate dividing by zero, or counting wishlist as "submitted".
- Week boundary computed incorrectly.
- Suggested indexes that don't match the actual query shape.

**Log:** prompts, the pipeline it produced vs the final one, the `explain()` output summary, and any numbers that disagreed with your hand calculation.

### Activity 4: Debugging (real error)

**When:** the first genuine error you can't solve in a few minutes (likely in Phases 6–9: CORS, JWT/401 loops, aggregate cast, route order, stale auth state).

**Do not fabricate a bug.** If you hit more than one, log the most instructive one. If you genuinely hit none by Day 5, say so honestly and instead document a debugging-style use (for example investigating a failing test).

**Steps**
1. Reproduce the error and copy the **exact** message, the request (URL/method/headers) and the relevant code.
2. Prompt:

> *"I'm getting this error: `[paste exact error]`. Context: the React client at localhost:5173 calls the Express API at localhost:5000 with an Authorization header. Here is the relevant code: `[paste or reference files]`. What is the most likely root cause? Explain why, show the minimal fix, and tell me how I can confirm the fix worked."*
3. Apply the minimal fix yourself; don't accept a large rewrite.

**Verify yourself**
- Confirm the **root cause**, not just that the error disappeared (for CORS, inspect the preflight `OPTIONS` response in the Network tab; for JWT, decode the token and check expiry/secret).
- Re-run the failing scenario and a neighbouring one.
- Add a regression test if it's testable.

**Log:** the exact error, what Code0 said, whether it was right, what you actually changed, and how you confirmed the root cause. Also add it to the bug log in the README.

### Activity 5: Testing and refactoring

**When:** Phase 5.

**Prompts**

> *"Read `server/src/routes/applicationRoutes.js`, `applicationController.js` and my `tests/setup.js`. Generate Supertest tests for the cases listed in `plan.md` section 15.2 (applications). Use a helper to register and log in two users. Include tests that another user's record returns 404 and that invalid ids return 400."*

Then, after reviewing and fixing the tests:

> *"Find repeated logic across `authController.js` and `applicationController.js` (try/catch blocks, id validation, 404 handling) and suggest a refactor into middleware or helpers. Show me the plan before changing files."*

**Verify yourself**
- Run the tests. Then **break the code on purpose** (remove `user` from a query) and confirm the relevant test fails. A test that can't fail is worthless.
- Read each generated test: does it assert the right thing (status **and** body **and** DB state), or just that it didn't crash?
- Check that tests are independent (clean DB between tests) and not order-dependent.
- After the refactor, re-run the whole suite and re-do a few manual checks.

**Look for / typical changes**
- Tests that only check status codes, not data.
- Hard-coded ids or shared state between tests.
- Missing the rate limiter bypass in test mode.
- Refactors that change behaviour (for example error messages) so the tests start failing.

**Log:** how many tests it produced, how many you rewrote or removed, what the mutation check showed, what was refactored, and the before/after test counts.

### Optional Activity 6: Feature Mapping for understanding prep

Near the end, use **Feature Mapping** to trace "user logs in" and "user changes an application's status" through the codebase. Compare its trace with what you'd explain yourself from `plan.md` §25. If it surfaces something you can't explain, study that file.

---

## 17. Logging routine and evidence

**After every Code0 session (2 minutes):**
1. Append a block to `docs/code0-log.md` using the template (Task, Prompt, How it helped, What I verified, What I changed, Outcome).
2. Save a screenshot into `docs/screenshots/code0/` (the chat, the approved plan, the diff view).
3. Note the git commit hash that resulted.

**Template (copy for each entry):**
```markdown
### Activity N: <title>  (Date, Phase X, commit <hash>)

| Field | Details |
|---|---|
| Task | |
| Prompt | |
| How it helped | |
| What I verified | |
| What I changed | |
| Outcome | |
```

**At the end:** pick the **best 3–5 entries** (the ones with real verification and real corrections) and put them in the README. Keep the full log in `docs/`. Quality and honesty beat quantity.

---

## 18. Prompting tips and rules

**Do**
- Give **context and constraints** in every prompt (file paths, `plan.md` sections, security rules).
- Ask for a **plan first** on anything bigger than one function.
- Ask it to **explain** why, not just what, then check the explanation yourself.
- Ask for the **minimal change** when fixing bugs.
- **Read every diff** in the Git Workspace before committing.
- Commit AI-assisted work in **small commits** so you can explain each one.

**Don't**
- Don't use **Coffee Mode** for auth, ownership scoping, or validation. Use it only on boilerplate (for example repetitive UI components) after you've reviewed the plan, and still read the diffs.
- Don't paste secrets (`.env`, real connection strings) into prompts.
- Don't accept new dependencies you can't justify.
- Don't log activities you didn't do, or claim verification you didn't perform.
- Don't let it make architecture decisions you can't defend in an interview.

**Self-test before each commit of AI-assisted code:** "If someone asks me to explain this file line by line, can I?" If not, ask Code0 to explain it, then re-read it until you can.

---

## 19. If something goes wrong

| Problem | What to do |
|---|---|
| Code0 can't find my coding agent | Run the agent's command in a terminal; confirm it's on `PATH`; open VS Code from the terminal (`code .`); open the agent menu in the chat header (forces a rescan); restart VS Code |
| Agent shows "sign-in required" | Run its own login command in a terminal (`codex login`, `copilot login`, `cursor-agent login`, or start `claude` and log in), then reopen the menu |
| Can't see my organisation | Check you're signed into the right Frigga account; sign out/in; restart VS Code; email `hello@frigga.cloud` |
| My repo isn't listed | Make sure the repo is pushed to GitHub and connected to your organisation; refresh the panel; restart VS Code; contact support |
| Stuck "indexing" | Wait; refresh; reopen the repo; restart VS Code; contact support if it doesn't complete |
| Sign-in loops | Check internet; sign out and back in; check **View → Output → CodeZero** for errors |
| Extension out of date | Run **`CodeZero: Check for Updates`** from the Command Palette, then reload VS Code |
| Anything else | Open **View → Output → CodeZero**, reproduce the issue, and email the output to `hello@frigga.cloud` |

**Contingency:** Don't let setup problems eat Day 1. Build with your plain editor and agent CLI if you must, but **keep trying Code0 in parallel and document honestly** what worked, what didn't, and which parts used Code0 versus the agent alone. If a support email is needed, mention it in the README; it shows initiative and transparency.

---

## 20. Daily schedule at a glance

| Day | Morning | Afternoon | Code0 |
|---|---|---|---|
| **Day 0** | Install agent CLI, sign in; Code0 setup | Repo + tooling (Phase 0) | Setup (§2) |
| **Day 1** | Phase 1: server foundation | Phase 2: auth API; push | **#1** structure review (after Phase 1 push) |
| **Day 2** | Phase 3: applications API | Phase 4: stats; manual checks | **#2** API plan + draft; **#3** schema/index + aggregation |
| **Day 3** | Phase 5: server tests | Phase 6–7: client setup + auth | **#5** tests + refactor |
| **Day 4** | Phase 8: applications UI | Phase 9: dashboard, filters, polish | **#4** first real bug |
| **Day 5** | Phase 10: client tests + manual QA | Phase 11: README, screenshots, demo, deploy, fresh-clone test, submit | Optional Feature Mapping; evidence screenshots |

---

## Final checklist before you submit

- [ ] All MVP features work (register, login, CRUD, status change, search/filter/sort/paginate, dashboard)
- [ ] Server tests pass from a clean state; client tests pass
- [ ] Manual QA checklist done; bug log filled in with real bugs
- [ ] 3–5 Code0 activities documented with prompt, verification, **what you changed**, and outcome
- [ ] README names the agent that powered Code0 and includes the overall workflow paragraph
- [ ] Screenshots (app **and** Code0) and a demo video/GIF included
- [ ] README has all 9 required sections plus API table, testing, limitations
- [ ] No secrets in repo or history; `.env.example` files present
- [ ] Fresh-clone test passed
- [ ] Repo link and demo/live links ready to share
- [ ] You can explain every file without looking (see `plan.md` §25)