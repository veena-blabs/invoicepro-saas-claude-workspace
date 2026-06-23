---
name: pre-pr-check
description: |
  Runs a pre-PR review checklist in isolated scratch space: checks for convention
  violations, missing tests, exposed secrets, and TODO comments in changed files.
  Use before every pull request.
context: fork
allowed-tools:
  - Read
  - Bash
arguments:
  - name: base-branch
    description: "The base branch to diff against (default: main)"
    required: false
    default: "main"
---

# Skill: pre-pr-check

You are performing a pre-PR checklist on the InvoicePro codebase.
Base branch for diff: **{{ base-branch }}**

Do NOT make any changes. This is a read-only audit.

## Steps

### 1. Get changed files
```bash
git diff --name-only {{ base-branch }}...HEAD
```

### 2. For each changed TypeScript file, check:

**Convention violations:**
- [ ] No `console.log` or `console.error` (should use logger)
- [ ] No raw `throw new Error(string)` (should use `AppError`)
- [ ] No `any` type annotations
- [ ] No relative imports going more than one level up (`../../`)
- [ ] No `SELECT *` in DB queries

**Security:**
- [ ] No hardcoded secrets, API keys, or passwords
- [ ] No `organizationId` taken from request body for scoping (must use `req.user.organizationId`)
- [ ] No routes missing `authMiddleware`

**Test coverage:**
- [ ] Every new route file in `src/api/routes/` has a corresponding `.test.ts`
- [ ] Every new service function is referenced in at least one test

**Code hygiene:**
- [ ] No leftover `TODO` or `FIXME` comments (note them but don't fail for them)
- [ ] No commented-out code blocks

### 3. Output a report
Print a markdown report:

```
## Pre-PR Check Report
**Branch:** feature/... → {{ base-branch }}
**Files changed:** N

### ❌ Violations (must fix before merge)
- `src/api/routes/invoices.ts` line 42: `console.log` found

### ⚠️  Warnings (should address)
- `src/api/services/invoice-service.ts` line 18: TODO comment

### ✅ Passed checks
- No hardcoded secrets found
- All new routes have corresponding test files
- ...
```

If there are zero violations, print: "✅ All checks passed — ready for PR."
