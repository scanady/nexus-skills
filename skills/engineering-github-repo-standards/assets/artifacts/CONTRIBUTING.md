# Contributing

Thank you for your interest in contributing.

## Getting Started

1. Fork the repository (external contributors) or clone it (members).
2. Create a branch from `REPLACE_WITH_DEFAULT_BRANCH` following the naming convention below.
3. Make your changes following the conventions in this guide.
4. Open a pull request against `REPLACE_WITH_DEFAULT_BRANCH`.

## Branch Naming

| Type | Pattern | Example |
|------|---------|---------|
| Feature | `feat/<short-description>` | `feat/add-oauth-login` |
| Bug fix | `fix/<short-description>` | `fix/null-pointer-auth` |
| Chore | `chore/<short-description>` | `chore/update-deps` |
| Docs | `docs/<short-description>` | `docs/improve-readme` |
| Hotfix | `hotfix/<short-description>` | `hotfix/cve-patch` |

Lowercase with hyphens only.

## Commit Conventions

Format: `type(scope): short description` ([Conventional Commits](https://www.conventionalcommits.org/))

| Type | Use for |
|------|---------|
| `feat` | New features |
| `fix` | Bug fixes |
| `docs` | Documentation only |
| `refactor` | Restructuring, no behavior change |
| `test` | Tests added or updated |
| `chore` | Maintenance, dependency updates |
| `ci` | CI/CD pipeline changes |
| `perf` | Performance improvements |

- Subject line: 50 characters or fewer, imperative mood, no trailing period
- Body: optional; explain why, not what; wrap at 72 characters
- Breaking changes: `!` after the type and `BREAKING CHANGE:` in the footer

## Pull Requests

- Pull requests are squash-merged. The pull request title becomes the commit subject, so write it in the commit format above.
- One concern per pull request
- Reference related issues: `Closes #123`
- Fill in the pull request template
- Every required check must pass before merge
<!-- only:team-review -->
- REPLACE_WITH_REQUIRED_APPROVALS approval(s) required, including a code owner of each changed path
<!-- end:only -->
- Resolve all review comments before merging

## Development Setup

```bash
git clone https://github.com/REPLACE_WITH_ORG/REPLACE_WITH_REPO.git
cd REPLACE_WITH_REPO
REPLACE_WITH_SETUP_COMMANDS
```

## Testing

```bash
REPLACE_WITH_TEST_COMMANDS
```

All tests must pass. New features include tests.

## Questions?

Search the [existing issues](https://github.com/REPLACE_WITH_ORG/REPLACE_WITH_REPO/issues) first, then open a new one.
