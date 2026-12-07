# Getting Started

Prerequisites and usage notes for `engineering-github-repo-standards`.

This skill applies GitHub repository standards **directly** to your target repo through the `gh` CLI. The agent runs the API calls. File artifacts (CODEOWNERS, SECURITY.md, and others) arrive in one pull request from the branch `chore/apply-github-standards`. You do not run a script: you confirm the plan and the agent applies it.

---

## Prerequisites

### 1. gh CLI 2.28 or later

Install the [GitHub CLI](https://cli.github.com), then verify:

```bash
gh --version
```

### 2. Authenticate with the right scopes

```bash
gh auth login
gh auth status
```

| Context | Required scopes | Add with |
|---------|-----------------|----------|
| `external` (personal repos) | `repo`, `workflow` | `gh auth refresh -s workflow` |
| `internal` (org repos) | `repo`, `workflow`, `admin:org` | `gh auth refresh -s workflow,admin:org` |

### 3. Admin permission on every target repo

Rulesets and security settings need the **Admin** role. Write access is not enough.

### 4. A plan that supports rulesets

Rulesets work on public repos on any plan, and on private repos with GitHub Pro, Team, or Enterprise. On a private repo on GitHub Free the skill skips them and tells you.

---

## What You Provide

| Input | Required | Notes |
|-------|----------|-------|
| `org` | Yes | GitHub org or personal account |
| `repo` | Yes | Single name, comma-separated list, or glob (e.g. `service-*`) |
| `context` | No (default `internal`) | `internal` for org repos, `external` for personal repos |
| `profile` | No (default `standard`) | `standard` \| `collaborative` \| `monorepo` \| `regulated` |
| `cla` | No (default `false`) | Requires the `DCO` check. The DCO app must already be installed |
| `dry-run` | No (default `false`) | Audit only: reports drift and the intended calls, changes nothing |
| `emit-script` | No (default `false`) | Also saves the executed commands as an audit-trail script |
| `output-dir` | No (default: current directory) | Where the settings snapshot and audit script are written |
| `security_email` | Yes | Full address, shown in `SECURITY.md` |
| `owning_team` | If `internal` | Team slug only, no `@org/` prefix |
| `security_team` | If `regulated` | Team slug only |
| `regulations` | If `regulated` | Regulation(s) or framework(s) in scope, for example NYDFS 23 NYCRR 500, PCI DSS, SOC 2 |
| `maintainers` | If `external` with several maintainers | GitHub usernames |

The agent detects the rest from the repo and confirms it with you in the plan: default branch, status checks to require, third-party actions to allow, Dependabot ecosystems, and existing files to keep.

---

## What the Skill Does

1. **Checks prerequisites**, then **reads the current settings** and saves them to `repo-standards-snapshot/<repo>/` in your output directory. Keep this folder: it is your record for rolling a setting back.
2. **Shows a plan**: every setting with its current value and its target, plus the choices only you can make. Nothing is written until you confirm.
3. **Applies settings** through the API:
   - Repo defaults (squash merge, auto-merge, branch cleanup)
   - A branch ruleset on the default branch, and on `develop` when it exists
   - A tag ruleset for `vX.Y.Z` release tags, and immutable releases
   - Security features (Dependabot, secret scanning, push protection, CodeQL), limited to what the repo's visibility and licences allow
   - Actions permissions (read-only token, allowlisted actions, commit-SHA pinning)
   - Access (owning team for internal, maintainers for external)
4. **Opens a pull request** with the files the repo is missing:
   - `.github/CODEOWNERS`
   - `SECURITY.md`
   - `CONTRIBUTING.md`
   - `.github/ISSUE_TEMPLATE/bug_report.yml`, `feature_request.yml`, `config.yml`
   - `.github/pull_request_template.md`
   - `.github/dependabot.yml`
   - `.github/workflows/codeql.yml`, only when CodeQL default setup cannot be used
5. **Verifies** each setting and reports succeeded, skipped, and failed counts, the pull request URL, and any manual steps.

Files that already exist are kept. Existing rulesets and classic branch protection are kept too; the new ruleset adds to them.

The artifact pull request is reviewed and merged like any other. The rules just applied gate it. That is intended.

---

## Things That Cost Money

On a **private** repo, secret scanning needs GitHub Secret Protection and CodeQL needs GitHub Code Security. Both bill per active committer. The skill asks before enabling either. If you decline, it skips them and everything that depends on them.

---

## Multi-Repo Application

```
repo = api-service, worker-service, admin-ui
repo = service-*
```

The skill handles each repo in turn and opens one pull request per repo. For an org, it also offers an organization-level setup: one org ruleset instead of a ruleset per repo, an existing org security configuration, and community files shared from the org's `.github` repo.

---

## Solo-Maintainer Mode

GitHub does not let you approve your own pull request. If nobody else has write access, the skill offers to set required approvals to 0 and turn off code owner review. Pull requests, required checks, and every other rule still apply. Raise the count once a second maintainer joins.

---

## Troubleshooting

**"Resource not accessible" or 403 on an org call:** the token lacks `admin:org`. Run `gh auth refresh -s admin:org`.

**Rulesets skipped:** the repo is private on GitHub Free. Upgrade the plan or make the repo public.

**A security feature is skipped:** it is not available for the repo's visibility or licence. The summary names the manual step.

**An Actions setting is skipped with a 409:** an organization policy owns that setting.

**Workflows fail after commit-SHA pinning is turned on:** a workflow still references an action by tag. Pin it as `owner/repo@<sha> # <tag>`.

**A release workflow fails after the run:** immutable releases are on. Upload assets to a draft release, then publish.

**Merge queue not applied:** it needs an org-owned public repo or GitHub Enterprise Cloud.

**Glob matches no repos:** check with `gh repo list YOUR_ORG --limit 500 --json name --jq '.[].name'`.

**Pull request already exists:** the skill updates the open one instead of creating a duplicate.
