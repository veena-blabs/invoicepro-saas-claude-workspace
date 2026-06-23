<<<<<<< HEAD
# InvoicePro — Claude Code Workspace

A fully configured Claude Code developer workspace demonstrating all six configuration
layers for a SaaS codebase. This is the reference implementation for the
"Code Generation with Claude Code" assignment.

---

## What's in this repo

```
invoicepro-saas/
├── CLAUDE.md                          ← Root: universal standards + @imports
├── .mcp.json                          ← Shared MCP servers (committed to git)
│
├── .claude/
│   ├── rules/
│   │   ├── api-conventions.md         ← @imported into CLAUDE.md
│   │   ├── ui-conventions.md          ← @imported into CLAUDE.md
│   │   ├── db-conventions.md          ← @imported into CLAUDE.md
│   │   ├── test-conventions.md        ← Path-specific: globs *.test.ts
│   │   └── migration-conventions.md  ← Path-specific: globs src/db/migrations/**
│   │
│   ├── skills/
│   │   ├── scaffold-resource.md       ← /skill scaffold-resource [name]
│   │   └── pre-pr-check.md            ← /skill pre-pr-check
│   │
│   ├── personal-mcp-example.json      ← Template for ~/.claude.json (personal Stripe MCP)
│   └── SESSION-MANAGEMENT.md          ← Guide: resume, fork, plan mode
│
└── src/
    ├── api/routes/subscriptions.ts    ← Example: existing route (no cancel endpoint yet)
    ├── db/models/User.ts              ← Example: model to rename → Account
    └── shared/errors.ts               ← AppError class used across conventions
```

---

## The six configuration layers

| Layer | What it does | File(s) |
|-------|-------------|---------|
| **1. CLAUDE.md hierarchy** | Universal standards + modular @imports | `CLAUDE.md` + `.claude/rules/*.md` |
| **2. Path-specific rules** | YAML glob frontmatter auto-loads rules per file type | `test-conventions.md`, `migration-conventions.md` |
| **3. Custom skills** | Reusable multi-step workflows, run in isolation | `.claude/skills/scaffold-resource.md` |
| **4. MCP servers** | Extra tools via Model Context Protocol | `.mcp.json` (shared), `~/.claude.json` (personal) |
| **5. Plan vs direct** | Choosing the right execution mode | See `SESSION-MANAGEMENT.md` |
| **6. Session management** | Resume and fork across days | `claude --resume`, `claude --fork` |

---

## Demo prompts (walkthrough video)

### Prompt 1 — New endpoint following API conventions
```
Scaffold a new 'cancel subscription' endpoint following our API conventions.
```
**Expected:** Claude reads CLAUDE.md + api-conventions.md, generates a route with
`CancelSubscriptionSchema`, `authMiddleware`, `billingMiddleware`, response envelope,
and `AppError` usage — all without being told these requirements explicitly.

---

### Prompt 2 — Test file with auto-loaded test conventions
```
Open this test file and add tests for the new endpoint.
```
*(First open or reference `src/api/routes/subscriptions.test.ts`)*

**Expected:** Because the file matches `**/*.test.ts`, Claude auto-loads
`test-conventions.md` and writes tests using `withTestTransaction()`, factory
functions, and the `it('should ...')` naming pattern.

---

### Prompt 3 — Large refactor in plan mode
```
Plan a refactor to rename the User model to Account across the codebase.
```
**Expected:** Claude enters plan mode, lists every file it would touch
(`User.ts`, `users` table, all service/route files that import `User`),
flags the migration risk, and waits for approval before touching any file.

---

## Getting started (for new developers)

```bash
git clone git@github.com:your-org/invoicepro.git
cd invoicepro

# Install dependencies
pnpm install

# Copy env vars
cp .env.example .env

# Start Claude Code — workspace rules load automatically
claude --session my-first-feature
```

Claude already knows your team's standards. No onboarding doc needed.

---

## MCP server setup

### Shared (in .mcp.json — already in the repo)
Set these env vars in your shell:
```bash
export DATABASE_URL="postgresql://localhost:5432/invoicepro_dev"
export GITHUB_TOKEN="ghp_your_token_here"
```

### Personal (in ~/.claude.json — not committed)
Copy `.claude/personal-mcp-example.json` to `~/.claude.json` and set:
```bash
export STRIPE_SECRET_KEY="sk_test_your_key_here"
```
=======
# invoicepro-saas-claude-workspace
>>>>>>> f0a29d75d732856f56916faa5b03c95939a9fd81
