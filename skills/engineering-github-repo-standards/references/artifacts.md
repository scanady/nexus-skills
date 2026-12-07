# Artifacts

How to turn the files in `assets/artifacts/` into the files committed by the artifact pull request.

## Files

| Asset | Committed as | When |
|---|---|---|
| `CODEOWNERS-single` | `.github/CODEOWNERS` | Profile `standard` |
| `CODEOWNERS-routed` | `.github/CODEOWNERS` | Profile `collaborative` or `monorepo` |
| `CODEOWNERS-regulated` | `.github/CODEOWNERS` | Profile `regulated` |
| `SECURITY.md` | `SECURITY.md` | Always |
| `CONTRIBUTING.md` | `CONTRIBUTING.md` | Always |
| `bug_report.yml` | `.github/ISSUE_TEMPLATE/bug_report.yml` | Always |
| `feature_request.yml` | `.github/ISSUE_TEMPLATE/feature_request.yml` | Always |
| `issue-template-config.yml` | `.github/ISSUE_TEMPLATE/config.yml` | Always |
| `pull_request_template.md` | `.github/pull_request_template.md` | Always |
| `dependabot.yml` | `.github/dependabot.yml` | Always |
| `codeql.yml` | `.github/workflows/codeql.yml` | Only when the plan chose the advanced CodeQL workflow |

## Existing files are kept

Check the `tree` from discovery before rendering. A file that already exists is not replaced unless the user chose to replace it in the plan. An artifact counts as existing when any of these paths is present:

| Artifact | Paths |
|---|---|
| CODEOWNERS | `.github/CODEOWNERS`, `CODEOWNERS`, `docs/CODEOWNERS` |
| Security policy | `SECURITY.md`, `.github/SECURITY.md`, `docs/SECURITY.md` |
| Contributing guide | `CONTRIBUTING.md`, `.github/CONTRIBUTING.md`, `docs/CONTRIBUTING.md` |
| Issue templates | Any file under `.github/ISSUE_TEMPLATE/` |
| Pull request template | `pull_request_template.md` in the root, `.github/`, or `docs/`; any file under `.github/PULL_REQUEST_TEMPLATE/` |
| Dependabot config | `.github/dependabot.yml`, `.github/dependabot.yaml` |
| CodeQL workflow | Any workflow file that uses `github/codeql-action` |

For a kept Dependabot config that has no `github-actions` entry, add the manual step "Add the `github-actions` ecosystem to the existing Dependabot config".

## Conditional blocks

A block starts at a marker line containing `only:<condition>` and ends at the next marker line containing `end:only`. When the condition holds, delete the two marker lines and keep what is between them. Otherwise delete the markers and everything between them.

| Condition | Holds when |
|---|---|
| `public` | The repo is public |
| `regulated` | The profile is `regulated` |
| `team-review` | Solo-maintainer mode is off |
| `secret-scanning` | Secret scanning is on for this repo after the run |
| `code-scanning` | Code scanning is on for this repo after the run |
| `ecosystem` | Repeat the block once per detected Dependabot ecosystem. Delete it when there is none |
| `language` | Repeat the block once per CodeQL language |

## Tokens

Replace every `REPLACE_WITH_*` token. A committed file contains no `REPLACE_WITH_` text and no `only:` marker.

| Token | Value |
|---|---|
| `REPLACE_WITH_ORG`, `REPLACE_WITH_REPO` | Target owner and repo name |
| `REPLACE_WITH_DEFAULT_BRANCH` | The repo's default branch |
| `REPLACE_WITH_PROTECTED_BRANCHES` | The default branch, plus `develop` when that branch exists, comma-separated |
| `REPLACE_WITH_SECURITY_EMAIL` | The full `security_email` address |
| `REPLACE_WITH_REQUIRED_APPROVALS` | The approval count in the applied ruleset |
| `REPLACE_WITH_SETUP_COMMANDS`, `REPLACE_WITH_TEST_COMMANDS` | The repo's real install and test commands, read from its manifest or README. Ask when they cannot be found |
| `REPLACE_WITH_OWNER`, `REPLACE_WITH_DEFAULT_OWNER`, `REPLACE_WITH_OWNING_TEAM` | `@org/owning-team` for internal context; `@username` for external |
| `REPLACE_WITH_SECURITY_TEAM` | `@org/security-team` |
| `REPLACE_WITH_REGULATION` | The `regulations` input, joined with "and". Delete the line when none was given |
| `REPLACE_WITH_PATH`, `REPLACE_WITH_PATH_OWNER` | One line per directory the user assigns to a different owner. Delete the line when there is none |
| `REPLACE_WITH_SENSITIVE_PATH` | One line per existing infrastructure, deployment, or configuration directory (for example `/infra/`, `/terraform/`, `/config/`). Delete the line when there is none |
| `REPLACE_WITH_ECOSYSTEM`, `REPLACE_WITH_DIRECTORY` | Dependabot ecosystem and the directory that holds its manifest |
| `REPLACE_WITH_LANGUAGE`, `REPLACE_WITH_BUILD_MODE` | CodeQL language and build mode |
| `REPLACE_WITH_*_SHA`, `REPLACE_WITH_*_TAG` | Commit SHA and release tag resolved at run time. See "Commit-SHA pinning" in `api-calls.md` |

## CODEOWNERS rules

- Use only paths that exist in the `tree` from discovery.
- Use only teams whose lookup succeeded in discovery, and people who are collaborators. GitHub ignores a line that names an unknown owner or one without write access, which leaves the path unowned.
- When a line lists several owners, approval from any one of them is enough. To make one team's sign-off mandatory for a path, list that team alone.
- Ask the user for the path-to-owner mapping for the routed and regulated variants. Do not guess team names.

## Dependabot ecosystems

Detect from the manifests in the `tree`:

| Manifest | Ecosystem |
|---|---|
| `package.json` | `npm` |
| `requirements.txt`, `pyproject.toml`, `Pipfile` | `pip` |
| `go.mod` | `gomod` |
| `pom.xml` | `maven` |
| `build.gradle`, `build.gradle.kts` | `gradle` |
| `Gemfile` | `bundler` |
| `Cargo.toml` | `cargo` |
| `composer.json` | `composer` |
| `*.csproj`, `packages.config` | `nuget` |
| `Dockerfile` | `docker` |

## CodeQL languages and build modes

Needed only for the advanced workflow. Map the `languages` response from discovery to CodeQL languages: `actions` (when the repo has workflow files), `c-cpp`, `csharp`, `go`, `java-kotlin`, `javascript-typescript`, `python`, `ruby`, `rust`, `swift`.

| Build mode | Languages |
|---|---|
| `none` | `actions`, `javascript-typescript`, `python`, `ruby`, `rust`; also `c-cpp`, `csharp`, and Java-only `java-kotlin` |
| `autobuild` | `go`, `swift`, and `java-kotlin` when the repo contains Kotlin |

## Shared community files

When the files go to the org's `.github` repo (see "Organization level" in `api-calls.md`), they serve every repo, so render them without repo-specific values:

- `CONTRIBUTING.md`: delete the "Development Setup", "Testing", and "Questions?" sections. Replace `REPLACE_WITH_DEFAULT_BRANCH` with "the default branch".
- `issue-template-config.yml`: delete `contact_links` and its entry.
- Treat the `public`, `team-review`, `secret-scanning`, and `code-scanning` conditions as not holding.
