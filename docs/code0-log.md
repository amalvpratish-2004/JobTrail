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