---
name: engineering-dev-git-finish-branch
disable-model-invocation: true
description: Finish a feature branch by verifying tests, then merging locally, opening a pull request, keeping the branch, or discarding it. Use when the user says 'finish this branch', 'open a PR', 'merge this branch', 'I'm done with this feature', 'ship this', or 'wrap up this work'. Not for starting a branch or writing a commit.
metadata:
  version: "1.0.1"
  domain: engineering
  triggers: finish branch, merge branch, open PR, create pull request, complete work, done with feature, ship this, integrate branch
  anti-triggers: start a branch, create branch, commit changes, push work, branching strategy
  role: developer
  scope: workflow
  output-format: commands
  related-skills: engineering-dev-git-start-branch, engineering-dev-git-commit, engineering-dev-git-workflow-design
---

# Finishing a Development Branch

## Overview

Guide completion of development work by presenting clear options and handling chosen workflow.

**Core principle:** Verify tests → Present options → Execute choice → Clean up.

**Announce at start:** "I'm using the engineering-dev-git-finish-branch skill to complete this work."

## The Process

### Step 1: Verify Tests

**Before presenting options, verify tests pass:**

```bash
# Run project's test suite
npm test / cargo test / pytest / go test ./...
```

**If tests fail:**
```
Tests failing (<N> failures). Must fix before completing:

[Show failures]

Cannot proceed with merge/PR until tests pass.
```

Stop. Don't proceed to Step 2.

**If tests pass:** Continue to Step 2.

### Step 2: Determine Base Branch

```bash
# Default branch name, e.g. origin/main
git symbolic-ref --short refs/remotes/origin/HEAD 2>/dev/null
```

Strip the `origin/` prefix to get `<base-branch>`. If the command prints nothing, ask: "Which branch should this merge into?"

### Step 3: Present Options

Present exactly these 4 options:

```
Implementation complete. What would you like to do?

1. Merge back to <base-branch> locally
2. Push and create a Pull Request
3. Keep the branch as-is (I'll handle it later)
4. Discard this work

Which option?
```

**Don't add explanation** - keep options concise.

### Step 4: Execute Choice

#### Option 1: Merge Locally

```bash
# Switch to base branch
git checkout <base-branch>

# Pull latest
git pull

# Merge feature branch
git merge <feature-branch>

# Verify tests on merged result
<test command>

# If tests pass
git branch -d <feature-branch>
```

Then: Cleanup worktree (Step 5)

#### Option 2: Push and Create PR

```bash
# Push branch
git push -u origin <feature-branch>
```

**Before creating the PR, fill out the description:**

1. Check for a PR template, in this order:
   ```bash
   # Single-file template (most common)
   cat .github/pull_request_template.md 2>/dev/null

   # Or root-level / docs variants
   cat pull_request_template.md 2>/dev/null
   cat docs/pull_request_template.md 2>/dev/null

   # Or a directory of templates (pick the one matching the change type)
   ls .github/PULL_REQUEST_TEMPLATE/ 2>/dev/null
   ```

   If `.github/PULL_REQUEST_TEMPLATE/` exists, choose the template whose filename best matches the change type (e.g. `bug_fix.md`, `feature.md`, `docs.md`). If unsure, ask the user which template to use.

2. Review the changes to inform the description:
   ```bash
   git log <base-branch>..HEAD --oneline
   git diff <base-branch>..HEAD --stat
   ```

3. If a template exists, **fill it out completely** — replace every placeholder, check applicable boxes, and delete irrelevant sections. Do not pass the raw template as-is.

4. If no template exists, write a clear description covering: what changed, why, and how to verify.

5. Create the PR with the fully-populated body:
   ```bash
   gh pr create --title "<title>" --body-file "$body_file"
   ```
   Create a temp file first (`body_file=$(mktemp)`; on Windows use a file under the project's temp folder), write the filled-out body to it, then pass it via `--body-file` to avoid shell escaping issues. Delete the file afterwards.

Keep the worktree: the branch is still needed until the PR merges.

#### Option 3: Keep As-Is

Report: "Keeping branch <name>. Worktree preserved at <path>."

**Don't cleanup worktree.**

#### Option 4: Discard

**Confirm first:**
```
This will permanently delete:
- Branch <name>
- All commits: <commit-list>
- Worktree at <path>

Type 'discard' to confirm.
```

Wait for exact confirmation.

If confirmed:
```bash
git checkout <base-branch>
git branch -D <feature-branch>
```

Then: Cleanup worktree (Step 5)

### Step 5: Cleanup Worktree

**For Options 1 and 4:**

Check if in worktree:
```bash
git worktree list | grep $(git branch --show-current)
```

If yes:
```bash
git worktree remove <worktree-path>
```

**For Option 3:** Keep worktree.

## Quick Reference

| Option | Merge | Push | Keep Worktree | Cleanup Branch |
|--------|-------|------|---------------|----------------|
| 1. Merge locally | ✓ | - | - | ✓ |
| 2. Create PR | - | ✓ | ✓ | - |
| 3. Keep as-is | - | - | ✓ | - |
| 4. Discard | - | - | - | ✓ (force) |

## Common Mistakes

**Skipping test verification**
- **Problem:** Merge broken code, create failing PR
- **Fix:** Always verify tests before offering options

**Open-ended questions**
- **Problem:** "What should I do next?" → ambiguous
- **Fix:** Present exactly 4 structured options

**Automatic worktree cleanup**
- **Problem:** Remove worktree when might need it (Option 2, 3)
- **Fix:** Only cleanup for Options 1 and 4

**No confirmation for discard**
- **Problem:** Accidentally delete work
- **Fix:** Require typed "discard" confirmation

## Red Flags

**Never:**
- Proceed with failing tests
- Merge without verifying tests on result
- Delete work without confirmation
- Force-push without explicit request

**Always:**
- Verify tests before offering options
- Present exactly 4 options
- Get typed confirmation for Option 4
- Clean up worktree for Options 1 & 4 only

## Related skills

- `engineering-dev-git-start-branch` creates the branch (and optional worktree) this skill finishes.
- `engineering-dev-git-commit` makes any last commit before finishing.
