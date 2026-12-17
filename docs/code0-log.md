# Code0 Development Log

A running record of how Code0 was used while building JobTrail, what I checked myself, and what I changed.

**How Code0 was set up:** the CodeZero (Code0) VS Code extension, running on the **GitHub Copilot CLI** as its coding agent. Plans were requested from the **Tasks** tab (plan first, approve, then build) and questions from the **Chat** tab. Diffs were read in Code0's Git view before committing.

**What was not done with Code0:** the Phase 1 server (Express app, config, error handling, auth API) was written earlier in another AI tool (Freebuff). Code0 reviewed that code (Activity 1) but did not write it.

---

### Activity 1: Code review of existing server code and follow-up fixes

| Field | Details |
|---|---|
| Task | Review the Phase 1 server code (written earlier in another tool) for structure and security problems before building the applications API |
| Prompt | "Review the server/ folder: is the structure clean, is anything wrong or insecure, and explain the register/login flow. Do not change files." Follow-up prompt: make the password check use UTF-8 byte length and reject JWT secrets shorter than 32 characters, changing only those two files |
| How it helped | Code0 confirmed the layering, traced register/login through the right files, and flagged two real issues: the password limit counted characters but bcrypt limits bytes, and JWT_SECRET was only checked for existence. It also noted the missing tests and the in-memory rate limiter |
| What I verified | Opened both files and confirmed each claim. Read the diff and checked only the two requested files changed. Ran lint (0 errors). Tested that a 72-byte password passes and a 74-byte (38-character) password fails. Tested that a short secret is rejected and a 32-character one starts. Checked my own .env |
| What I changed | Code0's check accepted my placeholder secret (33 characters), so I generated a real secret and changed .env.example to a short placeholder that fails the check if not replaced. Kept Code0's extra change that applies the byte limit to login too, because bcrypt would otherwise compare a truncated password |
| Outcome | Commit `5fd5fe7`: fix(server): enforce 72-byte password limit and minimum JWT secret length. Code Graph showed 16 files and 27 edges with routes, controller and model layered as planned |

---

### Activity 2: API creation, applications CRUD (plan first, then build)

| Field | Details |
|---|---|
| Task | Build the authenticated applications API (model, Zod validators, controller, routes) using Code0's Tasks tab |
| Prompt | Asked Code0 to produce a plan before writing code, for a Mongoose model plus validators, controller and routes at /api/applications. Rules in the prompt: every query scoped by req.user.id, 404 for other users' records, 400 for invalid ids, strip unknown body fields, escape and cap search, whitelist sort, clamp limit to 1-50, reuse the existing middleware, add no dependencies, no tests or stats yet |
| How it helped | The plan matched all the rules. It produced the model with the compound index, five validators, six endpoints and the route mounting. It also noticed that Express 5 makes req.query read-only and changed validate.js to store parsed query data on req.validatedQuery, which I had not expected |
| What I verified | Read the controller line by line and checked every query includes the user, and that the search filter sits alongside the user filter rather than replacing it. Ran lint. Ran a smoke script against my real Atlas database: 25 of 25 checks passed, including a second user getting 404 on get, update, status change and delete, the body "user" field being ignored, invalid ids returning 400, special characters in search not crashing, and limit clamping |
| What I changed | The plan did not mention three things (runValidators on updates, rejecting empty PUT bodies, the response envelope); I checked the generated controller and validators and all three were present. I reviewed the unplanned change to validate.js and kept it. I found two gaps for follow-up: dates and salary could not be cleared on edit, and sorting needed an _id tie-breaker so pagination is stable |
| Outcome | Commits `6a73885` (validate.js fix) and `1a06d95` (applications API). Six endpoints working, ownership isolation confirmed against a real database |

**Follow-up fix (same activity).** While reviewing the API I found that optional fields (dates, salary) could not be cleared on edit, and that sorting by company or appliedDate had no tie-breaker. I asked Code0 for a plan, approved it, and reviewed the diff. Before the fix my test script showed 5 passed and 6 failed: the clear-field request was rejected with a 400, and pagination by company and by appliedDate repeated or skipped items across pages even with only six rows. I had wrongly predicted pagination would pass at that size, and the test corrected me. After the fix: 11 of 11 pass, and the smoke, stats and index checks still pass. I kept the _id tie-breaker off the createdAt sorts so the { user, createdAt } index still serves the default list with no in-memory sort. Commit `59a6c2d`.

---

### Activity 3: Database integration (index review and stats aggregation)

| Field | Details |
|---|---|
| Task | (a) Review the Application indexes against the real query patterns. (b) Build the GET /api/applications/stats endpoint with a single $facet aggregation |
| Prompt | (a) Asked Code0 (Chat) to review the model and controller, without changing files, and say which index each query shape would use, whether any index was redundant or missing, and what explain('executionStats') should show. (b) Asked Code0 (Tasks) to plan the stats endpoint first, with rules: ObjectId cast in $match, route registered before /:id, all five statuses always present, response rate formula excluding wishlist with a zero-denominator guard, Monday 00:00 UTC week boundary, overdue = past follow-up date and status applied or interview, everything scoped to the user |
| How it helped | The index review gave a table of likely plans per query. It said honestly that it had not run explain(), so the plans were predictions. It also flagged that user_1 is redundant, that the default createdAt sort had no index, and that an unanchored case-insensitive regex search cannot use a normal index. The stats plan covered every rule, and the generated pipeline matched it |
| What I verified | Ran explain('executionStats') myself. Before: the default list and the company sort both showed a SORT stage on user_1, matching Code0's prediction. After the change: the default list uses user_1_createdAt_-1 with no SORT. For stats: read the pipeline against the plan (ObjectId cast, user $match first, Monday calculation handles Sunday via (getUTCDay() + 6) % 7, overdue conditions, zero-denominator guard, route placed before /:id). Ran a script with seven applications whose stats I calculated by hand: all 11 checks passed against Atlas, including a new account returning zeros and no NaN, and a missing token returning 401 |
| What I changed | Decided which index suggestions to take: added { user: 1, createdAt: -1 } for the default list and dropped user_1 as redundant (Mongoose does not delete indexes, so I removed it in Atlas as well). Skipped indexes for company sort and for appliedDate without status, because of write cost and small per-user data. Approved the stats plan as written after checking it against my rules. The agent's lint step stopped because it ran from the repo root, where no lint script exists; I ran `npm run lint --prefix server` myself instead of letting it retry |
| Outcome | Commits `387f171` (indexes) and `4873c35` (stats). Indexes: _id_, user+status+appliedDate, user+createdAt. Stats endpoint working and verified. Known limitations: regex search cannot use an index, and appliedThisWeek has no upper bound, so future-dated applications count |

---

### Activity 4: Testing (automated API tests)

| Field | Details |
|---|---|
| Task | Replace my manual scratch scripts with an automated, repeatable API test suite |
| Prompt | Asked Code0 (Tasks) to plan Jest + Supertest + mongodb-memory-server tests for auth, applications and stats. Requirements in the prompt: import app.js and never server.js, set the in-memory MONGO_URI and a 32+ character JWT_SECRET before the app loads, clear collections after each test, assert response bodies and database state (not only status codes), cover ownership (another user's record gives 404), invalid ids, search with special characters, clearing optional fields, stats with hand-calculated values and a new user returning 0 rather than NaN, and make no application code changes except a rate-limiter bypass if needed |
| How it helped | Code0 produced the Jest config, setup file, helper and three test files (auth, applications, stats), 26 tests in total. It noted that the rate limiters already skip when NODE_ENV is "test", so no application code needed changing |
| What I verified | Checked the rate limiter myself (`rateLimiter.js` skips both limiters when NODE_ENV is "test"). Ran `npm test --prefix server` three times in a row: 26 of 26 passed each time, so the tests do not depend on leftover data. Lint passed. Later, after the seed script's tests were added, the suite was 28 of 28 across 4 suites |
| What I changed | [CONFIRM AND EDIT: write what you changed or rejected in the generated tests. If you changed nothing, write "I did not need to change the generated tests after reading them and running them."] |
| Outcome | Commit `a2b1ec3`: test(server): add auth, applications and stats integration tests. The suite runs against an in-memory database, so it never touches my Atlas data |

---

### Activity 5: Component development (React client: auth, applications page, dashboard, UI redesign)

| Field | Details |
|---|---|
| Task | Build the React client in plan-first chunks using Code0's Tasks tab: (1) Vite app, axios instance, auth context, protected routes, login and register; (2) applications page with form, filters, pagination and status changes; (3) dashboard with stats; (4) a visual redesign |
| Prompt | Each chunk asked for a plan before any code. Chunk 1 told Code0 to read authController.js and errorHandler.js first so it used the real response and error shapes. Chunk 2 told it to read the applications controller and validators first and spelled out that create must omit empty optional fields while update sends null to clear dates and salary. Chunk 3 told it to read getStats first. For the redesign I wrote a design brief (restrained palette with one accent colour, one typeface, a table layout instead of a card grid, borders instead of shadows, plain sentence-case copy, no gradients or emoji) and limited it to CSS and markup |
| How it helped | Code0 read the API contract before writing the client and handled the fact that the error handler does not always return an errors array. It added a client-side 72-byte password check to match the server. It produced the full component set and a consistent table-style layout from the design brief |
| What I verified | `npm run build --prefix client` succeeds. Registered a user, reached the dashboard, and confirmed that a wrong password shows an error instead of reloading the page. Viewed the applications page with 12 seeded demo applications, including the Overdue badges. Ran `npm audit` on the client (details below) |
| What I changed | The agent stopped by itself when its build step ran before App.jsx existed (a task-order problem, not a bug), and I let it continue with the remaining tasks. Installing the client reported 4 vulnerabilities; I did not let it run a forced fix. I checked each one: esbuild and vite are development-server only, so I left them; react-router-dom was affected and ships in the app, so I upgraded it to a patched version and rebuilt (commit `f75da98`). After the redesign I made a touch-up pass on the UI (commit `339fa3c`). [CONFIRM AND EDIT: add anything you checked or fixed by hand, for example the second-user check in the UI, or delete this bracket] |
| Outcome | Commits `7405dc7` (auth), `f75da98` (router security upgrade), `42f388a` (applications page), `664d38a` (dashboard), `673515c` (redesign), `339fa3c` (touch-up). Working client with login, applications management and a dashboard |

---

### Other Code0 uses

- **Seed script** (`efa0aa6`): asked for a plan first, with rules to refuse production, only ever delete the demo user's own data, and reuse the existing password-hashing helper. It added a few tests for the seed script. I ran the seed twice against Atlas to check it replaces the demo data instead of duplicating it.

---

## Overall AI development workflow

I worked plan-first. For anything bigger than one function I asked Code0 for a plan in the Tasks tab, read it against my own rules (ownership scoping, validation, no new dependencies, no scope creep), and only then approved it. After it built something I read the diff in Code0's Git view before committing, and I did not rely on its own summary of what it had checked: I ran lint, the tests and my own scripts against a real MongoDB Atlas cluster.

Code0 was strongest at tracing existing code (the structure review and the register/login walkthrough), at producing consistent boilerplate (the validators, controller, test suite and client components), and at noticing things I had not asked about (Express 5's read-only req.query). It was weakest where it relied on assumptions: it predicted index behaviour without running explain(), accepted a placeholder JWT secret that passed its own length check, and its agent twice ran the lint command from the wrong folder and stopped. In each case I did the check myself and gave it the result.

I made these decisions myself rather than delegating them: the architecture and layering, the security rules (every query scoped by req.user.id, 404 rather than 403 for other users' records, the 72-byte password limit), the stats definitions (response rate excludes wishlist, week starts Monday in UTC, overdue means a past follow-up date on an applied or interview application), which indexes to add or skip, which dependency vulnerabilities to fix, and the visual direction of the interface.

For transparency: the Phase 1 server was written in another AI tool, and the project plan, the prompts I gave Code0 and my scratch verification scripts were prepared with a general-purpose AI assistant (Claude). Code0 was used for the review, API, database, testing, client and seed work described above.

## Screenshot evidence

Saved under `docs/screenshots/code0/`: Code Graph of the server, the review chat, the fix diffs, the applications plan and diff, the index-review chat, `explain()` output before and after, the stats plan and test output, the before and after edit-test runs, the test plan and passing runs, and the client plans.