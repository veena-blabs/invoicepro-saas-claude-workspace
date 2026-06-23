# Claude Code Session Management — InvoicePro

This document explains how to use Claude Code sessions effectively across multi-day
development work. Keep this in `.claude/` so it's close to your configuration.

---

## Why sessions matter

Claude Code has no memory between terminal sessions by default. Without session management,
you'd need to re-explain context every day. Named sessions persist your conversation
history, file edits, and Claude's understanding of where you left off.

---

## Starting a named session

Always name your sessions after the feature/issue you're working on:

```bash
# Start a new named session
claude --session cancel-subscription-feature

# Or with a ticket reference
claude --session ip-312-rename-user-to-account
```

> **Rule of thumb:** one session per GitHub issue or PR branch.

---

## Resuming a session the next day

```bash
# Resume by exact name
claude --resume cancel-subscription-feature

# List all saved sessions
claude --list-sessions

# Resume the most recent session
claude --resume
```

When you resume, Claude re-reads the conversation history.
**Good first message to re-orient Claude:**

> "Let's continue. Briefly summarise where we left off and what the next step is."

---

## Forking a session — try two approaches

Forking creates a copy of a session at a point in time, so you can explore two
different implementations without losing either:

```bash
# You're in session 'ip-312-rename-user-to-account'
# You want to try approach A (migration-first) vs approach B (alias-first)

claude --fork ip-312-approach-a
# ... explore migration-first approach ...

# In a second terminal:
claude --resume ip-312-rename-user-to-account
claude --fork ip-312-approach-b
# ... explore alias-first approach ...
```

After comparing, pick the better branch and continue there.
Abandon the other session with `claude --delete-session ip-312-approach-a`.

---

## Practical example: the User → Account rename

This rename touches many files. Here's how to manage it safely with sessions:

```bash
# Day 1: explore the scope
claude --session ip-312-rename-user-to-account
# Prompt: "Plan a refactor to rename the User model to Account across the codebase."
# → Claude writes a plan. Review it. End session.

# Day 2: start the work, fork to test two migration strategies
claude --resume ip-312-rename-user-to-account
# Prompt: "Let's begin. Start with the DB schema and migration."
# After schema work, fork to compare migration approaches:
claude --fork ip-312-migration-additive    # additive migration (safe, two-step)
claude --fork ip-312-migration-direct      # direct rename (risky, one-step)

# Compare both forks. Pick the safer one. Continue there.
```

---

## Session hygiene
- Delete sessions older than 2 weeks if the work is merged: `claude --delete-session <name>`
- Prefix sessions with your ticket number so the team can see active work
- Don't share session files — they may contain secrets typed during debugging

---

## Plan mode vs direct execution (quick reference)

| Situation | Mode | How |
|-----------|------|-----|
| Single-file bug fix (<5 lines) | Direct | Just describe the fix |
| New endpoint (1–3 files) | Direct | Clear requirements → let Claude go |
| Rename across >10 files | **Plan first** | Start with: "Plan a refactor to..." |
| New feature touching API + DB + UI | **Plan first** | "Before you write code, plan..." |
| Unclear requirements | **Plan first** | Plan surfaces ambiguities cheaply |

**To force plan mode:**
```
Before writing any code, explore the codebase and write a detailed plan.
List every file you'll touch, what you'll change in each, and flag any risks.
Wait for my approval before making changes.
```
