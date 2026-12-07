---
name: engineering-dev-git-start-branch
disable-model-invocation: true
description: Start a new GitHub Flow branch from an up-to-date base — infers branch type, derives a kebab-case name, pulls the latest default branch, creates the branch, and sets up upstream tracking. Use when "start a branch", "create a feature branch", "new fix branch", "begin work on", "checkout a new branch", "spin up a branch", or "start working on a new task".
license: MIT
metadata:
  version: "1.0.1"
  domain: engineering
  triggers: start a branch, create a branch, new feature branch, new fix branch, begin work, spin up branch, start working on, checkout new branch, create branch from main, start github flow, new branch
  anti-triggers: commit changes, push work, merge branch, open PR, finish branch, rebase, conflict resolution, branching strategy
  role: developer
  scope: workflow
  output-format: commands
  priority: specific
  related-skills: engineering-dev-git-commit, engineering-dev-git-finish-branch, engineering-dev-git-workflow-design
---

# Start a Development Branch

## Overview

Start a properly named GitHub Flow branch from an up-to-date base.

**Core principle:** Name it → Update base → Create → Confirm.

**Announce at start:** "I'm using the engineering-dev-git-start-branch skill to set up your branch."

## The Process

### Step 1: Identify Work Type

If not clear from context, ask: "What are you working on — is it a feature, fix, chore, docs, or test?"

Map to prefix:

| Prefix | Use for |
|--------|---------|
| `feature/` | New capability |
| `fix/` | Bug fix |
| `chore/` | Maintenance, deps, config |
| `docs/` | Documentation only |
| `test/` | Test-only changes |
| `perf/` | Performance improvement |
| `refactor/` | Restructuring, no behavior change |

### Step 2: Derive Branch Name

Generate a name from the description:
- Lowercase kebab-case, except a ticket ID, which keeps its original case
- Max 50 chars total (including prefix)
- Drop articles, prepositions, filler words
- Prepend ticket/issue number if provided

Examples:
- "Add user authentication" → `feature/add-user-auth`
- "Fix null pointer on login" → `fix/null-pointer-login`
- "Update dependencies" → `chore/update-deps`
- "JIRA-123 Payment flow" → `feature/JIRA-123-payment-flow`

**Propose before executing:**

```
Branch: feature/add-user-auth
Base:   <base>

Proceed?
```

### Step 3: Update Base Branch

Detect the base branch:

```bash
git remote show origin | grep 'HEAD branch' | awk '{print $NF}'
```

Make sure the working tree is clean (uncommitted changes would block or follow the checkout):

```bash
git status --porcelain
```

If it prints anything, stop and ask the user whether to commit, stash, or carry the changes over. Then pull the base fast-forward only (`<base>` is the detected branch):

```bash
git checkout <base>
git pull --ff-only
```

**If fast-forward fails (base has diverged):** Stop and report:

```
<base> has diverged from origin/<base>.
Run: git pull --rebase origin <base>
Then retry.
```

Do not proceed past this step until the base is clean.

### Step 4: Create and Checkout

```bash
git checkout -b <branch-name>
```

### Step 5: Push and Set Upstream (optional)

Ask the user whether to push now. Pushing an empty branch creates a remote branch that may be abandoned, so the default is to wait: the upstream is set on the first push, `git push -u origin <branch-name>`. If the user wants it now, run that command.

### Step 6: Confirm

Report state and next steps:

```
Branch ready: feature/add-user-auth
Base: <base> (up to date)
Tracking: origin/feature/add-user-auth (after first push)

Next:
- Make changes, then commit: /engineering-dev-git-commit
- When work is complete:   /engineering-dev-git-finish-branch
```

## Constraints

### MUST DO
- Always pull the base before creating the branch
- Always propose the branch name before executing
- Use `--ff-only` to detect a diverged base rather than silently creating a merge commit

### MUST NOT DO
- Don't create from a stale local base
- Don't skip the name proposal step
- Don't use spaces or special characters in branch names, or uppercase outside a ticket ID
- Don't `--force` push at branch creation
- Don't push the empty branch unless the user asked
