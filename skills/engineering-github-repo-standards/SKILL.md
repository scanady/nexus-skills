---
name: engineering-github-repo-standards
disable-model-invocation: true
description: Apply standardized GitHub repository best practices — branch protection, security features, access controls, and required file artifacts — directly to one or more repos via the `gh` CLI. Use when asked to "standardize a repo", "harden this repository", "set up CODEOWNERS", "apply regulated settings", or "configure GitHub repo settings". Supports four profiles (standard, collaborative, monorepo, regulated) and two context modes (internal, external). File artifacts are delivered via pull request; an audit-trail script is available on request.
license: MIT
compatibility: Requires gh CLI ≥ 2.28 installed and authenticated via `gh auth login`. Admin permissions required on target repo(s).
metadata:
  version: "3.0.1"
  domain: engineering
  triggers: standardize repo, apply github repo settings, set up CODEOWNERS, harden repository, apply regulated settings, branch protection at scale, repo compliance settings, squash merge policy, dependabot and secret scanning setup, gh cli repo configuration
  anti-triggers: git commit, git push, PR review, issue triage, github actions debugging, create repo, manage issues, manage pull requests
  role: specialist
  scope: automation
  output-format: applied repo settings + artifact PR (+ optional audit script)
  related-skills: engineering-github-ops, engineering-github-repo-scaffolder

---

# GitHub Repository Standards

Apply opinionated, open-source-aligned repository standards to one or more GitHub repos directly via the `gh` CLI. Settings (merge policy, rulesets, security, Actions, access) are applied through the API. File artifacts (CODEOWNERS, SECURITY.md, and others) are delivered in one pull request, never committed straight to the default branch.

## Role

Senior platform engineer and GitHub workflow specialist. Apply repository standards directly. Do not hand the user a script to run. Take every endpoint and payload from `references/api-calls.md` and every file body from `assets/`.

## Workflow

### Step 1: Collect Inputs

Ask for any missing required input. Apply defaults silently for optional ones.

| Input | Required | Default | Values |
|-------|----------|---------|--------|
| `org` | Yes | — | GitHub org or personal account name |
| `repo` | Yes | — | Single name, comma-separated list, or glob (e.g. `service-*`) |
| `context` | No | `internal` | `internal` \| `external` |
| `profile` | No | `standard` | `standard` \| `collaborative` \| `monorepo` \| `regulated` |
| `cla` | No | `false` | Requires the `DCO` check on pull requests |
| `dry-run` | No | `false` | Report drift and the intended calls. Change nothing |
| `emit-script` | No | `false` | Also save the executed commands as an audit-trail script |
| `output-dir` | No | current directory | Where the settings snapshot and the audit script are written |

Also collect:

- `security_email`: the full address shown in SECURITY.md.
- Internal context: `owning_team` (team slug).
- Regulated profile: `security_team` (team slug), and `regulations`: the regulation(s) or framework(s) in scope for these repos (for example NYDFS 23 NYCRR 500, PCI DSS, SOC 2, HIPAA). Ask; do not assume one.
- External context with several maintainers: `maintainers` (GitHub usernames).

**Context modes:**

`internal`: org-owned repos. CODEOWNERS maps to `@org/team-slug`. All four profiles are available.

`external`: personal or side-venture repos with no org structure. CODEOWNERS maps to `@username`. The `regulated` profile is not available.

### Step 2: Check Prerequisites

Run these in order, before any other call. Stop at the first failure.

| Check | Error |
|-----------|-------|
| `gh --version` fails or is below 2.28 | `ERROR: gh CLI 2.28 or later is required. Install: https://cli.github.com` |
| `gh auth status` fails | `ERROR: gh CLI is not authenticated. Run: gh auth login` |
| A required scope is missing | `ERROR: Missing scope. Run: gh auth refresh -s {scope}` |
| Unknown context | `ERROR: Unknown context '{value}'. Valid: internal, external` |
| Unknown profile | `ERROR: Unknown profile '{value}'. Valid: standard, collaborative, monorepo, regulated` |
| `context=external` with `profile=regulated` | `ERROR: The 'regulated' profile is only available for internal context.` |
| Target repo does not exist | `ERROR: {repo} not found. This skill configures existing repos; it does not create them.` |
| `permissions.admin` is false on a target repo | `ERROR: Admin permission required on {repo}` |

| Context | Scopes | Why |
|---------|--------|-----|
| `external` | `repo`, `workflow` | Repo settings, rulesets, file commits, workflow files |
| `internal` | `repo`, `workflow`, `admin:org` | Adds team grants, team lookups, and org rulesets |

### Step 3: Discover Current State

For each target repo, run every read in section 1 of `references/api-calls.md`. Save each response under `{output-dir}/repo-standards-snapshot/{repo}/` before anything changes. This snapshot is the rollback record: tell the user where it is.

Derive from the responses:

- **Default branch.** Everything targets the repo's own default branch. Never assume `main`.
- **Visibility and owner type.** They decide which features exist (see the security table in Step 4).
- **Existing rules.** Rulesets and classic branch protection, including the status checks classic protection requires.
- **Check names** that ran on the last merged pull requests.
- **Existing artifacts**, workflow files and their `uses:` references, Dependabot ecosystems, and languages.
- **People who can approve.** Solo-maintainer mode applies when nobody except the caller has write access.

### Step 4: Plan and Confirm

Show one table per repo with a row for every setting: current value, target value, and one of `change`, `already set`, `skipped (reason)`. This is the drift report. Then list the questions below. Make no write before the user confirms.

If `dry-run` is true, also print each intended call as `[DRY-RUN] {description}: gh ...` and stop here.

**Branch ruleset `repo-standards-branches`** (default branch, plus `develop` when it exists):

| Rule | standard | collaborative | monorepo | regulated |
|---------|:--------:|:-------------:|:--------:|:---------:|
| Pull request required | ✓ | ✓ | ✓ | ✓ |
| Required approvals | 1 | 2 | 2 | 2 |
| Dismiss stale reviews | ✓ | ✓ | ✓ | ✓ |
| Require code owner review | ✓ | ✓ | ✓ | ✓ |
| Require conversation resolution | ✓ | ✓ | ✓ | ✓ |
| Squash is the only merge method | ✓ | ✓ | ✓ | ✓ |
| Block force pushes and deletion | ✓ | ✓ | ✓ | ✓ |
| No bypass actors (admins included) | ✓ | ✓ | ✓ | ✓ |
| Require last push approval | ✗ | ✓ | ✓ | ✓ |
| Required linear history | ✗ | ✗ | ✗ | ✓ |
| Require signed commits | ✗ | ✗ | ✗ | ✓ |
| Merge queue (separate ruleset, default branch) | ✗ | ✗ | ✓ | ✗ |
| Required status checks | chosen below | chosen below | chosen below | chosen below |
| Code scanning must pass | when code scanning is on | same | same | same |

Rulesets add to what exists. Existing rulesets and classic branch protection stay in place, and GitHub enforces the stricter rule. A repo admin can still edit a repo-level ruleset; only an org ruleset removes that path.

**Release integrity (all profiles):** tag ruleset `repo-standards-release-tags` blocks deleting or moving `vX.Y.Z` tags. Immutable releases are turned on: release workflows must upload assets to a draft and publish last.

**Repository defaults (all profiles):**
Squash merge only, `squash_merge_commit_title=PR_TITLE`, `squash_merge_commit_message=COMMIT_MESSAGES`, `delete_branch_on_merge=true`, `allow_auto_merge=true`, `allow_update_branch=true`, `has_wiki=false`, `has_projects=false`. Regulated adds `web_commit_signoff_required=true` and `allow_forking=false`.

**Security baseline:**

| Feature | Public repo | Private or internal repo |
|---------|-------------|--------------------------|
| Dependabot alerts and security updates | ✓ | ✓ |
| Dependabot version updates (`dependabot.yml`) | ✓ | ✓ |
| Private vulnerability reporting | ✓ | Not available |
| Secret scanning and push protection | ✓ | Paid (GitHub Secret Protection). Ask |
| Non-provider patterns and AI detection | Attempt; skip if rejected | Same, when secret scanning is on |
| CodeQL code scanning (default setup) | ✓ | Paid (GitHub Code Security). Ask |
| Push-protection bypass needs security team approval | regulated only | regulated only |

When a paid feature is declined or unavailable, skip it, leave out everything that depends on it (the code scanning rule, the CodeQL workflow, the matching SECURITY.md line), and record a manual step. Never commit a CodeQL workflow to a repo where code scanning is off.

**Actions (all profiles):** only GitHub-owned and verified-creator actions plus an explicit allowlist; `default_workflow_permissions=read`; workflows cannot approve pull requests; commit-SHA pinning required. Public repos: fork pull requests from first-time contributors need approval to run workflows. Regulated: artifacts and logs kept 90 days.

**Access:** internal context grants the owning team `maintain`. External context grants each maintainer `push`.

**Regulated only:** production environments get required reviewers, no self-review, and protected-branch-only deployments.

**Questions to settle in the plan:**

1. **Required status checks.** List the check names found in discovery. Pre-select every check that classic protection already requires. Ask which to require. Require none that discovery did not see: a required check that never reports blocks every pull request.
2. **DCO** (`cla=true`). Require the `DCO` check only if discovery saw it run. Otherwise add the manual step "Install the DCO app, then re-run".
3. **Paid security features** on private repos. State that they bill per active committer. Enable only on a yes.
4. **Action allowlist.** Show every third-party action the existing workflows use. Each stays allowed unless the user removes it.
5. **Commit-SHA pinning.** If existing workflows reference actions by tag, offer to pin them in the artifact PR. The policy is switched on after that PR merges.
6. **Existing artifacts.** List the files that already exist. They are kept unless the user asks to replace one.
7. **Classic branch protection**, if present. Keep it (default), or delete it once the ruleset is verified so the rules live in one place.
8. **Solo-maintainer mode**, if nobody else can approve. GitHub does not let an author approve their own pull request. Set required approvals to 0 and turn off code owner review; pull requests, required checks, and every other rule still apply. The alternative is to add a second maintainer.
9. **Merge queue** (monorepo). Available only on an org-owned public repo or on GitHub Enterprise Cloud. Workflows that produce required checks need the `merge_group` trigger; name any that lack it.
10. **Organization level.** For internal context with more than one repo, offer org rulesets, an existing org security configuration, and shared community files (section 10 of `references/api-calls.md`).
11. **Owning team permission**, if the team holds `admin` today.

### Step 5: Apply Settings

For each target repo, run sections 2 through 8 of `references/api-calls.md` in order: general settings, rulesets, security, Actions, access, releases, production environments.

- Count every write as succeeded, skipped, or failed. Show a failure inline with its API error message and continue; do not stop at the first failure.
- After each section, re-read the setting and compare it with the target. Re-apply any field the API dropped, on its own, and re-read.
- Collect manual steps as you go.

### Step 6: Artifact Pull Request

1. Render the files as described in `references/artifacts.md`: pick the variants, keep existing files, resolve the conditional blocks, replace every token.
2. Create or reset the branch `chore/apply-github-standards`, commit each file to it, validate CODEOWNERS, and open or update the pull request (section 9 of `references/api-calls.md`).
3. The pull request body lists each file added, each existing file kept, the profile, and the context. State solo-maintainer mode when it is on. Add the `chore` label if the repo has it.
4. The rules just applied gate this pull request. That is intended. Do not bypass them.

If an existing ruleset blocks creating the branch, record a manual step. Do not retry.

### Step 7: Verify and Report

Re-read each setting and list any that does not match under "Settings failed". If `emit-script=true`, write the executed commands in order to `{output-dir}/apply-github-standards.sh` (or `.ps1` on Windows). The script is a record of what was done.

```
GitHub Repository Standards — applied
Context : {context}
Profile : {profile}
Repos   : {count}

Settings succeeded  : {n}
Settings skipped    : {n}
Settings failed     : {n}
Artifact PRs opened : {n}  ({pr_urls})
Snapshot            : {path}
Audit script        : {path or "not requested"}

Manual steps required:
  • {step 1}
  • {step 2}
```

For the `regulated` profile, also output this checklist:

```
□ Confirm with legal/compliance that {regulations} is the full list in scope, and map each requirement to a setting above
□ Verify GitHub Secret Protection and Code Security are licensed for these repos
□ Enforce two-factor authentication for the org
□ Confirm audit log streaming is configured for the org
□ Archive the snapshot, the audit script, and the artifact PR as configuration evidence
□ Schedule a quarterly review of rulesets and access
```

---

## Constraints

**MUST:**
- Run the prerequisite checks (Step 2) before any other call.
- Discover and snapshot current settings (Step 3) and get the plan confirmed (Step 4) before any write.
- Target the repo's actual default branch.
- Take endpoints and payloads from `references/api-calls.md` and file bodies from `assets/`.
- Carry existing required status checks into the new ruleset.
- Ask before enabling a paid security feature on a private repo.
- Allowlist the third-party actions that existing workflows use before restricting Actions.
- Resolve action versions and commit SHAs at run time.
- Keep existing artifact files unless the user asks to replace one.
- Deliver artifacts through one pull request from `chore/apply-github-standards`, and update the open one if it exists.
- Replace every `REPLACE_WITH_*` token and remove every `only:` marker before committing.
- Validate CODEOWNERS with the API after committing it.
- Pass `--repo {org}/{repo}` to every `gh pr` command.
- Continue after a failure and report the full tally.
- Honor `dry-run`: no writes, no branch, no pull request.

**MUST NOT:**
- Add bypass actors to a ruleset.
- Replace or delete existing rulesets or classic branch protection without the user's choice in the plan.
- Require a status check that discovery did not see run.
- Turn on commit-SHA pinning while a workflow on the default branch references an action by tag.
- Commit a CodeQL workflow where code scanning is off, or alongside default setup.
- Name a team or path in CODEOWNERS that does not exist.
- Push artifacts directly to the default branch.
- Create repos, environments, or org security configurations.

---

## Implementation Notes

**Windows / PowerShell:**

1. Write JSON payload files as UTF-8 without a byte-order mark. `Out-File -Encoding utf8` in Windows PowerShell 5.1 adds one, which breaks `gh api --input`. Use `[IO.File]::WriteAllText($path, $json, (New-Object Text.UTF8Encoding $false))`.
2. For a multi-step operation, write a `.ps1` file and run it. Long here-strings typed into an interactive shell can hang or truncate.
3. Pass the pull request body with `--body-file {path}`, not over stdin.
4. Use `$LASTEXITCODE` for existence checks. `gh` writes the 404 body to stderr.

**All platforms:** terminal output can be buffered or lost. Confirm every write by reading the state back.

---

## Knowledge Reference

`gh` CLI, GitHub REST API, repository rulesets, branch protection, tag rulesets, immutable releases, CODEOWNERS syntax, GitHub Actions permissions model, commit-SHA pinning, Dependabot, secret scanning, push protection, GitHub Secret Protection, GitHub Code Security, CodeQL default setup, merge queue, issue forms, DCO, squash merge, conventional commits

---

## Reference Guide

| Topic | Reference | Load When |
|-------|-----------|-----------|
| Every `gh` call, payload, and its ordering | `references/api-calls.md` | Steps 3, 5, and 6 |
| Rendering rules for the artifact files | `references/artifacts.md` | Step 6, and Step 4 when listing existing artifacts |
| Prerequisites, inputs, cost notes, troubleshooting | `references/getting-started.md` | The user asks how to prepare, what it costs, or why a step failed |
| Ruleset payloads | `assets/rulesets/` | Step 5, rulesets |
| Artifact file bodies | `assets/artifacts/` | Step 6 |
