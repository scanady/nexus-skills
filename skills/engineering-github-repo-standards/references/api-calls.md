# API Calls

Every `gh` call the skill makes, in order. Do not invent endpoints or payloads.

## Conventions

- Set `$ORG`, `$REPO`, and `$DEFAULT_BRANCH` as shell variables. The `$NAME` syntax is the same in bash and PowerShell.
- Never write `{owner}`, `{repo}`, or `{branch}` in an endpoint. `gh api` replaces those with values from the current directory's repo, which may not be the target.
- `gh api` takes exactly one endpoint argument. A read is `gh api /path`. A write is `gh api --method PUT /path`. `gh api GET /path` is an error.
- `-F` sends a typed value (boolean, number). `-f` sends a string.
- Nested payloads go in a JSON file passed with `--input <file>`. Write these files as UTF-8 without a byte-order mark.
- Decide "exists or not" from the exit status of the call, never from its output text. A 404 exits non-zero.
- Each write counts as succeeded, skipped, or failed. A rejected call that the plan marked as plan-dependent is skipped, with a manual step. Any other rejection is failed, with the API error message.

## 1. Discover

All calls are reads. Save each response as `<output-dir>/repo-standards-snapshot/$REPO/<name>.json` before anything is changed. The snapshot is the rollback record.

| Name | Call | Notes |
|---|---|---|
| `repo` | `gh api /repos/$ORG/$REPO` | `default_branch`, `visibility`, `owner.type`, merge settings, `security_and_analysis`, `permissions.admin` |
| `rulesets` | `gh api "/repos/$ORG/$REPO/rulesets?includes_parents=true"` | Then `gh api /repos/$ORG/$REPO/rulesets/$ID` for each one |
| `protection-<branch>` | `gh api /repos/$ORG/$REPO/branches/$BRANCH/protection` | Classic protection. Run for `$DEFAULT_BRANCH` and `develop`. 404 means none |
| `actions-permissions` | `gh api /repos/$ORG/$REPO/actions/permissions` | Includes `sha_pinning_required` |
| `actions-selected` | `gh api /repos/$ORG/$REPO/actions/permissions/selected-actions` | Only when `allowed_actions` is `selected` |
| `actions-workflow` | `gh api /repos/$ORG/$REPO/actions/permissions/workflow` | |
| `code-scanning-default-setup` | `gh api /repos/$ORG/$REPO/code-scanning/default-setup` | `state` is `configured` or `not-configured` |
| `security-configuration` | `gh api /repos/$ORG/$REPO/code-security-configuration` | An attached org configuration with `enforcement: enforced` owns the security settings |
| `vulnerability-alerts` | `gh api /repos/$ORG/$REPO/vulnerability-alerts` | Exit 0 means enabled |
| `private-vulnerability-reporting` | `gh api /repos/$ORG/$REPO/private-vulnerability-reporting` | Public repos only |
| `immutable-releases` | `gh api /repos/$ORG/$REPO/immutable-releases` | 404 means off |
| `tree` | `gh api "/repos/$ORG/$REPO/git/trees/$DEFAULT_BRANCH?recursive=1" --jq '.tree[].path'` | Existing artifacts, workflow files, dependency manifests, top-level directories |
| `languages` | `gh api /repos/$ORG/$REPO/languages` | |
| `checks` | `gh pr list --repo $ORG/$REPO --state merged --limit 5 --json number,statusCheckRollup` | Check names that run on pull requests |
| `collaborators` | `gh api "/repos/$ORG/$REPO/collaborators?affiliation=direct"` | Direct grants, and who can approve |
| `teams` | `gh api /repos/$ORG/$REPO/teams` | Internal context |
| `environments` | `gh api /repos/$ORG/$REPO/environments` | Regulated profile |

Read each workflow file found in `tree` and list its `uses:` references:

```bash
gh api /repos/$ORG/$REPO/contents/$WORKFLOW_PATH -H "Accept: application/vnd.github.raw"
```

Org facts, internal context:

```bash
gh api /orgs/$ORG --jq .plan.name          # merge queue on a private repo needs "enterprise"
gh api /orgs/$ORG/teams/$TEAM_SLUG --jq .id # run for every team named in an input or in CODEOWNERS; a failure means the team does not exist
```

## 2. General settings

```bash
gh api --method PATCH /repos/$ORG/$REPO \
  -F allow_squash_merge=true -F allow_merge_commit=false -F allow_rebase_merge=false \
  -f squash_merge_commit_title=PR_TITLE -f squash_merge_commit_message=COMMIT_MESSAGES \
  -F delete_branch_on_merge=true -F allow_auto_merge=true -F allow_update_branch=true \
  -F has_wiki=false -F has_projects=false
```

Regulated profile only, as a second call:

```bash
gh api --method PATCH /repos/$ORG/$REPO -F web_commit_signoff_required=true -F allow_forking=false
```

`allow_forking` applies to private and internal org repos. Skip it elsewhere.

Re-read `gh api /repos/$ORG/$REPO` and compare every field sent. The API sometimes drops a field silently when many are batched (seen with `has_projects`). Re-send any field that did not take in a PATCH of its own, then re-read.

## 3. Rulesets

Rulesets need a public repo, or a private repo on GitHub Pro, Team, or Enterprise. Anywhere else the call is rejected: record it as skipped.

### Render

Copy `assets/rulesets/branches.json` and change it for the run:

| Condition | Change |
|---|---|
| Profile `collaborative`, `monorepo`, or `regulated` | `required_approving_review_count: 2`, `require_last_push_approval: true` |
| Solo-maintainer mode | `required_approving_review_count: 0`, `require_code_owner_review: false` |
| Required checks chosen in the plan | Append `required_status_checks` from `assets/rulesets/optional-rules.json`, with one `{"context": "<name>"}` entry per check |
| Code scanning is on for this repo | Append `code_scanning` from `optional-rules.json` |
| Profile `regulated` | Append `required_linear_history` and `required_signatures` from `optional-rules.json` |

`assets/rulesets/merge-queue.json` and `assets/rulesets/release-tags.json` are used unchanged.

### Upsert

Run once per ruleset. Creating a ruleset whose name already exists fails, so look the name up first.

```bash
gh api /repos/$ORG/$REPO/rulesets --jq '.[] | [.id, .name] | @tsv'
# name absent:
gh api --method POST /repos/$ORG/$REPO/rulesets --input <rendered-file>
# name present:
gh api --method PUT /repos/$ORG/$REPO/rulesets/$ID --input <rendered-file>
```

| Ruleset | Applied when |
|---|---|
| `repo-standards-branches` | Always |
| `repo-standards-release-tags` | Always |
| `repo-standards-merge-queue` | Profile `monorepo`, and the repo is org-owned, and it is public or the org plan is `enterprise` |

When the merge queue is not available, omit that ruleset and add the manual step "Merge queue needs an organization-owned public repository or GitHub Enterprise Cloud".

### Classic branch protection

A ruleset adds to classic protection; GitHub enforces the stricter of the two. Leave classic protection in place unless the user chose in the plan to remove it. Remove it only after the new ruleset is verified:

```bash
gh api --method DELETE /repos/$ORG/$REPO/branches/$BRANCH/protection
```

## 4. Security

When `security-configuration` shows an attached configuration with `enforcement: enforced`, skip this whole phase and report "security settings are owned by org configuration <name>".

```bash
gh api --method PUT /repos/$ORG/$REPO/vulnerability-alerts
gh api --method PUT /repos/$ORG/$REPO/automated-security-fixes
```

Public repos only:

```bash
gh api --method PUT /repos/$ORG/$REPO/private-vulnerability-reporting
```

Secret scanning. Run on a public repo, or on a private repo after the user confirmed the licence cost in the plan:

```bash
gh api --method PATCH /repos/$ORG/$REPO \
  -f 'security_and_analysis[secret_scanning][status]=enabled' \
  -f 'security_and_analysis[secret_scanning_push_protection][status]=enabled'
gh api --method PATCH /repos/$ORG/$REPO \
  -f 'security_and_analysis[secret_scanning_non_provider_patterns][status]=enabled' \
  -f 'security_and_analysis[secret_scanning_ai_detection][status]=enabled'
```

The second call is plan-dependent: a rejection is skipped, not failed.

Regulated profile: a bypass of push protection needs approval from the security team. Write this payload to a file and send it with `gh api --method PATCH /repos/$ORG/$REPO --input <file>`. Plan-dependent.

```json
{
  "security_and_analysis": {
    "secret_scanning_delegated_bypass": { "status": "enabled" },
    "secret_scanning_delegated_bypass_options": {
      "reviewers": [{ "reviewer_id": 0, "reviewer_type": "TEAM" }]
    }
  }
}
```

Replace `0` with the security team's id from discovery.

Code scanning. Run on a public repo, or on a private repo after the user confirmed the licence cost. On a private repo, enable the product first:

```bash
gh api --method PATCH /repos/$ORG/$REPO -f 'security_and_analysis[code_security][status]=enabled'
```

Default setup, which is the standard path. Use `query_suite=extended` for the regulated profile:

```bash
gh api --method PATCH /repos/$ORG/$REPO/code-scanning/default-setup -f state=configured -f query_suite=default
```

Use the advanced workflow (`assets/artifacts/codeql.yml`, delivered in the artifact PR) instead of default setup in two cases: the merge queue ruleset is applied, because queued merges need the `merge_group` trigger; or default setup cannot build the code. Default setup and an advanced workflow cannot both be active. When the advanced workflow is used and default setup is `configured`, turn default setup off:

```bash
gh api --method PATCH /repos/$ORG/$REPO/code-scanning/default-setup -f state=not-configured
```

When a CodeQL workflow already exists in the repo, keep it and do not configure default setup.

## 5. Actions

A 409 on any call in this phase means an org policy owns the setting: record it as skipped.

Build the allowlist first. From the `uses:` references found in discovery, take every `owner/repo` that is not under `actions/` or `github/`, is not a local path (`./`), and is not a `docker://` reference. Each becomes the pattern `owner/repo@*`. Show the list in the plan. Keep any pattern already present in `actions-selected`.

```bash
gh api --method PUT /repos/$ORG/$REPO/actions/permissions -F enabled=true -f allowed_actions=selected
gh api --method PUT /repos/$ORG/$REPO/actions/permissions/selected-actions --input <file>
gh api --method PUT /repos/$ORG/$REPO/actions/permissions/workflow \
  -f default_workflow_permissions=read -F can_approve_pull_request_reviews=false
```

Payload for `selected-actions`:

```json
{ "github_owned_allowed": true, "verified_allowed": true, "patterns_allowed": ["owner/repo@*"] }
```

Commit-SHA pinning. Turning this on makes every workflow that references an action by tag or branch fail, so it depends on what discovery found:

- Every existing `uses:` reference is a full 40-character SHA, or the repo has no workflows: add `-F sha_pinning_required=true` to the first call above.
- Otherwise: leave it off. Offer in the plan to pin the existing references in the artifact PR. Add the manual step "After the artifact PR merges, run: `gh api --method PUT /repos/$ORG/$REPO/actions/permissions -F enabled=true -f allowed_actions=selected -F sha_pinning_required=true`".

Resolve a pin for any action, at run time. Never reuse a version from memory:

```bash
gh api /repos/$ACTION_OWNER/$ACTION_REPO/git/matching-refs/tags/v --jq '.[].ref'   # choose the highest vX.Y.Z
gh api /repos/$ACTION_OWNER/$ACTION_REPO/commits/$TAG --jq .sha
```

Write a pinned reference as `owner/repo@<sha> # <tag>`. When pinning an existing reference, resolve the tag it already uses; do not upgrade it.

Public repos only. Workflows from fork pull requests wait for approval when the author is a first-time contributor:

```bash
gh api --method PUT /repos/$ORG/$REPO/actions/permissions/fork-pr-contributor-approval -f approval_policy=first_time_contributors
```

Regulated profile only:

```bash
gh api --method PUT /repos/$ORG/$REPO/actions/permissions/artifact-and-log-retention -F days=90
```

## 6. Access

Internal context:

```bash
gh api --method PUT /orgs/$ORG/teams/$OWNING_TEAM/repos/$ORG/$REPO -f permission=maintain
```

`maintain` lets the team run the repo without being able to edit or delete its rulesets. If the team currently holds `admin`, show that in the plan and lower it only if the user agrees.

List every direct collaborator from discovery as a manual step: "Review direct access outside the team model: <logins>".

External context, once per maintainer:

```bash
gh api --method PUT /repos/$ORG/$REPO/collaborators/$USERNAME -f permission=push
```

## 7. Releases

```bash
gh api --method PUT /repos/$ORG/$REPO/immutable-releases
```

A published release can then no longer have its tag moved or its assets changed. A release workflow must upload its assets to a draft release and publish last. State this in the plan.

## 8. Production environments, regulated profile

For each existing environment the user confirms is production. Do not create environments.

```bash
gh api --method PUT /repos/$ORG/$REPO/environments/$ENVIRONMENT --input <file>
```

```json
{
  "wait_timer": 0,
  "prevent_self_review": true,
  "reviewers": [{ "type": "Team", "id": 0 }],
  "deployment_branch_policy": { "protected_branches": true, "custom_branch_policies": false }
}
```

Replace the reviewer `id` with the owning team's id. Carry over the environment's existing `wait_timer`. Plan-dependent: required reviewers on a private repo need GitHub Enterprise.

## 9. Artifact pull request

```bash
gh api /repos/$ORG/$REPO/git/ref/heads/$DEFAULT_BRANCH --jq .object.sha
# branch absent:
gh api --method POST /repos/$ORG/$REPO/git/refs -f ref=refs/heads/chore/apply-github-standards -f sha=$SHA
# branch left over from an earlier run: reset it to the default branch head
gh api --method PATCH /repos/$ORG/$REPO/git/refs/heads/chore/apply-github-standards -f sha=$SHA -F force=true
```

Once per rendered file. Look up the file's SHA on the PR branch; send `sha` only when the lookup succeeds:

```bash
gh api "/repos/$ORG/$REPO/contents/$FILE_PATH?ref=chore/apply-github-standards" --jq .sha
gh api --method PUT /repos/$ORG/$REPO/contents/$FILE_PATH \
  -f branch=chore/apply-github-standards -f message="$MESSAGE" -f content="$CONTENT_BASE64" [-f sha=$FILE_SHA]
```

Base64 without line breaks:

- bash: `CONTENT_BASE64=$(base64 < "$LOCAL_FILE" | tr -d '\n')`
- PowerShell: `$CONTENT_BASE64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($LOCAL_FILE))`

After the last file, ask GitHub to validate CODEOWNERS. Every entry in `errors` is a line GitHub ignores: fix the line and commit again. An unknown team, or a team without write access, shows up here.

```bash
gh api "/repos/$ORG/$REPO/codeowners/errors?ref=chore/apply-github-standards"
```

Open the pull request, or update the open one:

```bash
gh pr list --repo $ORG/$REPO --head chore/apply-github-standards --state open --json number,url
gh pr create --repo $ORG/$REPO --base $DEFAULT_BRANCH --head chore/apply-github-standards \
  --title "chore: apply engineering-github-repo-standards ($PROFILE)" --body-file <file>
gh pr edit $NUMBER --repo $ORG/$REPO --title "..." --body-file <file>
gh pr view chore/apply-github-standards --repo $ORG/$REPO --json number,url,state
```

Always pass `--repo`. Always confirm with `gh pr view`; do not trust terminal output alone.

## 10. Organization level

Offered in the plan when the context is `internal`, more than one repo is targeted, and the caller is an org owner. Each part replaces the matching per-repo work.

**Org ruleset.** Needs GitHub Team or Enterprise. Add a `repository_name` condition to each rendered ruleset and send it to the org endpoint. Upsert by name, as in section 3.

```json
"conditions": {
  "ref_name": { "include": ["~DEFAULT_BRANCH", "refs/heads/develop"], "exclude": [] },
  "repository_name": { "include": ["<repo-or-pattern>"], "exclude": [] }
}
```

```bash
gh api /orgs/$ORG/rulesets --jq '.[] | [.id, .name] | @tsv'
gh api --method POST /orgs/$ORG/rulesets --input <file>
gh api --method PUT /orgs/$ORG/rulesets/$ID --input <file>
```

Repo admins cannot edit an org ruleset. This is the only setup with no repo-level way around the rules. Required checks and solo-maintainer mode differ per repo, so a repo that needs either keeps a repo-level ruleset.

**Org security configuration.** List the org's configurations. If the user picks one, attach it to the target repos and skip section 4 for them. Do not create a configuration; its licence choices belong to an org owner in the GitHub settings page.

```bash
gh api /orgs/$ORG/code-security/configurations --jq '.[] | [.id, .name, .enforcement] | @tsv'
gh api --method POST /orgs/$ORG/code-security/configurations/$ID/attach --input <file>
```

```json
{ "scope": "selected", "selected_repository_ids": [0] }
```

**Shared community files.** When the public repo `$ORG/.github` exists, open one artifact PR there with `SECURITY.md`, `CONTRIBUTING.md`, the issue forms, and the pull request template. GitHub then serves them for every repo in the org that has no copy of its own. The per-repo artifact PRs carry only `CODEOWNERS`, `dependabot.yml`, and the CodeQL workflow when used. When `$ORG/.github` does not exist, keep the per-repo PRs and add the manual step "Create a public `.github` repository to share community files".
