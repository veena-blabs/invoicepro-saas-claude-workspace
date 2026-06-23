# InvoicePro — Claude Code Workspace

> This file is the single source of truth for how Claude should behave in this codebase.
> It is automatically read by Claude Code on every session start.

## What this product is
InvoicePro is a SaaS invoicing platform. Businesses use it to create, send, and track invoices,
manage subscriptions, and receive payments. Stack: Node.js + TypeScript (API), React + Tailwind (UI),
PostgreSQL (database), Vitest (tests).

---

## Universal standards (apply everywhere)

### Language & typing
- TypeScript everywhere. No `any` — use `unknown` and narrow it.
- Prefer `type` aliases for shapes, `interface` only when extending is needed.
- All public functions must have explicit return types.

### Error handling
- Never `throw` raw strings. Always throw typed `AppError` instances.
- Every async function must have `try/catch` or be wrapped in `asyncHandler`.
- Log errors with `logger.error()`, never `console.error()`.

### Naming
- Files: `kebab-case.ts`
- Classes: `PascalCase`
- Functions/variables: `camelCase`
- Constants: `SCREAMING_SNAKE_CASE`
- Database columns: `snake_case`

### Imports
- Use path aliases: `@api/`, `@ui/`, `@db/`, `@shared/`
- Never use relative `../../` imports beyond one level up.
- Group imports: 1) Node built-ins, 2) npm packages, 3) internal aliases.

### Git hygiene
- Commit messages follow Conventional Commits: `feat:`, `fix:`, `chore:`, `test:`, `refactor:`
- Never commit `.env` files.
- Every PR must have a corresponding test change.

---

## Imported rule sets
<!-- Claude Code will inline these files at read time -->

@import .claude/rules/api-conventions.md
@import .claude/rules/ui-conventions.md
@import .claude/rules/db-conventions.md

---

## Key files to know
- `src/api/router.ts` — all Express route registrations
- `src/db/schema.ts` — Drizzle ORM table definitions
- `src/shared/errors.ts` — `AppError` class and error codes
- `src/shared/logger.ts` — Winston logger instance
- `.env.example` — required environment variables

---

## Things Claude should NEVER do
- Never delete migrations. Mark them deprecated with a comment instead.
- Never bypass the `authMiddleware` on routes that touch billing data.
- Never add `console.log` to production code — use the logger.
- Never use `SELECT *` in database queries — always name columns.
