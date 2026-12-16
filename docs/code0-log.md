### Activity 1: Code review of existing server code and follow-up fixes

| Field | Details |
|---|---|
| Task | Review the Phase 1 server code (written earlier in another tool) for structure and security problems before building the applications API |
| Prompt | "Review the server/ folder: is the structure clean, is anything wrong or insecure, and explain the register/login flow. Do not change files." Follow-up prompt: make the password check use UTF-8 byte length and reject JWT secrets shorter than 32 characters, changing only those two files |
| How it helped | Code0 confirmed the layering, traced register/login through the right files, and flagged two real issues: the password limit counted characters but bcrypt limits bytes, and JWT_SECRET was only checked for existence. It also noted the missing tests and the in-memory rate limiter |
| What I verified | Opened both files and confirmed each claim. Read the diff and checked only the two requested files changed. Ran lint (0 errors). Tested a 72-byte password passes and a 74-byte (38-character) password fails. Tested a short secret is rejected and a 32-character one starts. Checked my own .env |
| What I changed | Code0's check accepted my placeholder secret (33 characters), so I generated a real secret and changed .env.example to a short placeholder that fails the check if not replaced. Kept Code0's extra change that applies the byte limit to login too, because bcrypt would otherwise compare a truncated password |
| Outcome | Commit 5fd5fe7: fix(server): enforce 72-byte password limit and minimum JWT secret length. Code Graph shows 16 files and 27 edges with routes, controller, and model layered as planned |


### Activity 2: API creation, applications CRUD (plan first, then build)

| Field | Details |
|---|---|
| Task | Build the authenticated applications API (model, Zod validators, controller, routes) using Code0's Tasks tab |
| Prompt | Asked Code0 to produce a plan before writing code, for a Mongoose model plus validators, controller and routes at /api/applications. Rules in the prompt: every query scoped by req.user.id, 404 for other users' records, 400 for invalid ids, strip unknown body fields, escape and cap search, whitelist sort, clamp limit to 1-50, reuse the existing middleware, add no dependencies, no tests or stats yet |
| How it helped | The plan matched all the rules. It produced the model with the compound index, five validators, six endpoints and the route mounting. It also noticed that Express 5 makes req.query read-only and changed validate.js to store parsed query data on req.validatedQuery, which I hadn't expected |
| What I verified | Read the controller line by line and checked every query includes the user, and that search sits alongside the user filter rather than replacing it. Ran lint. Wrote a smoke script against my real Atlas database: 25 of 25 checks passed, including a second user getting 404 on get, update, status change and delete, the body "user" field being ignored, invalid ids returning 400, special characters in search not crashing, and limit clamping |
| What I changed | [I added three things the plan left out: runValidators on updates, rejecting empty PUT bodies, and the response shape. Edit or delete this to match what you did.] I also reviewed the unplanned change to validate.js and kept it. Found two gaps for follow-up: dates and salary can't be cleared on edit, and sorting needs an _id tie-breaker so pagination is stable |
| Outcome | Commit 6a73885 and 1a06d95. Six endpoints working; ownership isolation confirmed against a real database |


### Activity 3: Database integration (index review and stats aggregation)

| Field | Details |
|---|---|
| Task | (a) Review the Application indexes against the real query patterns. (b) Build the GET /api/applications/stats endpoint with a single $facet aggregation |
| Prompt | (a) Asked Code0 (Chat) to review the model and controller, without changing files, and say which index each query shape would use, whether any index was redundant or missing, and what explain('executionStats') should show. (b) Asked Code0 (Tasks) to plan the stats endpoint first, with rules: ObjectId cast in $match, route registered before /:id, all five statuses always present, response rate formula excluding wishlist with a zero-denominator guard, Monday 00:00 UTC week boundary, overdue = past follow-up date and status applied or interview, everything scoped to the user |
| How it helped | The index review gave a table of likely plans per query. It said honestly that it had not run explain(), so the plans were predictions. It also flagged that user_1 is redundant, that the default createdAt sort had no index, and that an unanchored case-insensitive regex search cannot use a normal index. The stats plan covered every rule, and the generated pipeline matched it |
| What I verified | Ran explain('executionStats') myself. Before: the default list and the company sort both showed a SORT stage on user_1, matching Code0's prediction. After the change: the default list uses user_1_createdAt_-1 with no SORT. For stats: read the pipeline against the plan (ObjectId cast, user $match first, Monday calculation handles Sunday via (getUTCDay() + 6) % 7, overdue conditions, zero-denominator guard, route placed before /:id). Wrote a script with seven applications whose stats I calculated by hand: all 11 checks passed against Atlas, including a new account returning zeros and no NaN, and a missing token returning 401 |
| What I changed | Decided which index suggestions to take: added { user: 1, createdAt: -1 } for the default list and dropped user_1 as redundant (Mongoose does not delete indexes, so I removed it in Atlas as well). Skipped indexes for company sort and for appliedDate without status, because of the write cost and the small per-user data. [Edit: whether you edited the stats plan before approving.] The agent's lint step stopped because it ran from the repo root, where no lint script exists; I ran npm run lint --prefix server myself instead of letting it retry |
| Outcome | Commits 4873c35. Indexes: _id_, user+status+appliedDate, user+createdAt. Stats endpoint working and verified. Known limitation: regex search cannot use an index, and appliedThisWeek has no upper bound, so future-dated applications count |