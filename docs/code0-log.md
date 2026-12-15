### Activity 1: Code review of existing server code and follow-up fixes

| Field | Details |
|---|---|
| Task | Review the Phase 1 server code (written earlier in another tool) for structure and security problems before building the applications API |
| Prompt | "Review the server/ folder: is the structure clean, is anything wrong or insecure, and explain the register/login flow. Do not change files." Follow-up prompt: make the password check use UTF-8 byte length and reject JWT secrets shorter than 32 characters, changing only those two files |
| How it helped | Code0 confirmed the layering, traced register/login through the right files, and flagged two real issues: the password limit counted characters but bcrypt limits bytes, and JWT_SECRET was only checked for existence. It also noted the missing tests and the in-memory rate limiter |
| What I verified | Opened both files and confirmed each claim. Read the diff and checked only the two requested files changed. Ran lint (0 errors). Tested a 72-byte password passes and a 74-byte (38-character) password fails. Tested a short secret is rejected and a 32-character one starts. Checked my own .env |
| What I changed | Code0's check accepted my placeholder secret (33 characters), so I generated a real secret and changed .env.example to a short placeholder that fails the check if not replaced. Kept Code0's extra change that applies the byte limit to login too, because bcrypt would otherwise compare a truncated password |
| Outcome | Commit [paste hash]: fix(server): enforce 72-byte password limit and minimum JWT secret length. Code Graph shows 16 files and 27 edges with routes, controller, and model layered as planned |