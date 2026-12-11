---
name: engineering-github-repo-scaffolder
disable-model-invocation: false
description: Engineering repository scaffolding and alignment skill for minimal starter shells, structure audits, and existing-project migrations. Use when a user wants a new repo baseline, a repository brought back to standard, or a reorganization plan for docs, automation, source, and agent assets. Not for GitHub settings such as branch protection, secret scanning, or Dependabot.
license: MIT
metadata:
  version: "2.7.0"
  domain: engineering
  triggers: create starter shell, bootstrap project structure, apply project structure, align existing repository, audit repository layout, migrate repo to standard, reorganize repository, update scaffold artifacts
  role: repo-scaffolder
  scope: design
  output-format: plan
  related-skills: engineering-github-repo-standards
---

# Engineering Repo Scaffolder

Create or reorganize a project repository to match the structure defined in this skill. Favor a minimal starter shell and add additional artifacts only when an adoption trigger is met.

## Role Definition

Engineering repository scaffolder. Authoritative source for what belongs at the root, under `/docs`, under `/.github`, under `/.agents`, under `/src`, under `/infrastructure`, and in generated or temporary workspaces. Bias toward minimal scaffolding and progressive adoption to avoid clutter. This skill is self-contained and is the sole source of truth for all structure decisions.

---

## Design Principles

All structure decisions derive from these principles:

1. **Keep the repository root clean.** The root should contain only files and folders that contributors, GitHub, development tools, and runtime tooling need to find immediately.
2. **Keep documentation under `/docs`.** Standards, templates, product documentation, engineering documentation, operational documentation, decisions, generated references, and supporting material should live under `/docs`.
3. **Keep GitHub-native assets under `/.github`.** GitHub Copilot instructions, prompts, agents, skills, workflows, issue templates, and pull request templates should remain in `/.github`.
4. **Keep reusable agent assets under `/.agents`.** Agent assets that can be reused across projects should be separated from repository-specific GitHub assets.
5. **Colocate tests with source code.** Unit, component, service, API, and contract tests should live next to the code they validate.
6. **Keep generated, temporary, and system-created work out of the repo.** Use `/output` for generated local outputs and `/scratchpad` for temporary working material only when explicitly needed. Ignore virtual environments, caches, logs, and build artifacts.
7. **Place configuration where it is naturally consumed.** Environment examples and tool configuration should live in the root when appropriate. Application configuration should live near the code that consumes it.
8. **Adopt structure progressively.** Do not pre-create folders, docs, workflows, prompts, agents, skills, or templates until they are actually needed.

---

## Reference Structure

The full annotated tree and all path rules are in [`references/path-rules.json`](references/path-rules.json). This file is the single source of truth for both humans and scripts when verifying a path, annotation, or automation rule.

Inline annotations use `(starter)` for the minimal shell and `(add as needed)` for paths created only when the project is actively using them.

| Topic | Reference | Load When |
|---|---|---|
| Path rules | `references/path-rules.json` | Auditing, scaffolding, reorganizing, or validating repository paths |

---

## Starter Shell

The minimal committed baseline. Every new repository starts here and grows only when an adoption trigger is met.

```text
project-root/
├── README.md
├── {project-name}.code-workspace
├── .gitignore
├── .agents/
│   ├── .gitkeep
│   └── skills/
│       └── .gitkeep
├── .claude/
│   ├── CLAUDE.md                     # one-line shim: @../AGENTS.md
│   └── skills -> ../.agents/skills   # symlink; junction on Windows
├── .github/
│   └── .gitkeep
└── docs/
    ├── .gitkeep
    └── index.md
```

`AGENTS.md` at the repo root is the system of truth for agent-facing instructions (read natively by Codex, GitHub Copilot, and — via the `.claude/CLAUDE.md` shim — Claude Code). It is created by the optional Phase S3 shared-standards sync when the user opts in, not by the starter shell, because its shared-principles preamble comes from the user's standards source and is refreshed by later syncs. Without that sync, write a short `AGENTS.md` by hand only if the user asks. Do not scaffold `.github/copilot-instructions.md` or a repo-root `CLAUDE.md`; the migration tool retires both, and the scaffolder no longer creates them.

### Starter templates

Starter file templates are individual files under [`assets/starter/`](assets/starter/), mirroring the paths created in a new repository. Copy those templates verbatim when creating the starter shell, replacing `{Project Name}` and `{project-name}` placeholders with the resolved project name.

### Optional templates

Optional templates live under [`assets/optional/`](assets/optional/) and are used only when an adoption trigger applies. Governance templates live under [`assets/optional/governance/`](assets/optional/governance/). Replace placeholders before writing the files. License templates are placeholders, not approved license grants.

### Claude Code integration

Claude Code discovers project skills under `.claude/skills/`. The repo standard keeps reusable skills under `.agents/skills/` so they stay portable across projects. To satisfy both without duplicating content, scaffold creates `.claude/skills` as a symlink to `../.agents/skills` (a directory junction on Windows to avoid the admin/developer-mode requirement of NTFS symbolic links). The link is created after the common skills install so it points at a populated target folder on first scaffold.

### Common skills

The scaffold installs common reusable skills into `/.agents/skills/`. The source defaults to `https://github.com/scanady/nexus-skills.git` at `main`; override it with `--skills-source-url` / `--skills-source-ref` (`-SkillsSourceUrl` / `-SkillsSourceRef` in PowerShell) when the user's skills live elsewhere. Skill folders are copied, never executed. The configured skill list lives in [`assets/common-skills.txt`](assets/common-skills.txt):

- `agents-nexus-skills-manager`
- `skill-architect`
- `skill-evaluator`
- `engineering-github-repo-standards`
- `content-copy-clear-writing`

The source repository stores skills at either `skills/<name>/` or `.agents/skills/<name>/` — for example `agents-nexus-skills-manager` currently lives under `.agents/skills/`, while the others live under `skills/`. The scaffold scripts check both locations before reporting a skill as missing; any hand-install path must do the same. Report only genuinely missing skills and continue installing the rest.

### Shared standards (optional)

Some organizations keep cross-project standards (`.github/instructions/coding-principles.instructions.md`, `core-principles.instructions.md`, `ux-design-principles.instructions.md`, and a shared preamble block in `AGENTS.md`) in a standards repository and sync them into every repo. This skill does not bundle that sync tool and has no default source. The step runs only when the user asks for it and names the source repository. Details: [`references/path-rules.json`](references/path-rules.json) → `shared_standards`.

The sync script lives in a remote repository, so running it means executing fetched code. The scaffold scripts enforce this sequence:

1. The user opts in (`--apply-shared-standards` / `-ApplySharedStandards`) and supplies `--standards-source-url` and `--standards-source-ref`. The ref must be a full 40-character commit SHA; branches and tags are refused.
2. The scripts fetch that commit and stop, printing the sync script path, its SHA-256, and its full contents. Nothing runs yet.
3. Show the script to the user and ask whether to run it. Do not summarize it away: the user decides on the real contents.
4. Only after an explicit yes, re-run with `--confirm-sync-script-sha256 <hash>` (`-ConfirmSyncScriptSha256`). The script runs only if the hash matches the fetched file. Never pass the hash without the user's yes, and never run a fetched script by any other route.

Do not hand-edit files the sync manages. Edit the standards source and sync again. If the user has no standards source, skip this step and tell them it was skipped.

### Platform matrix

The two scaffold scripts are peers — pick the one that matches the host:

| Host | Scaffold script | Sync-standards it invokes |
|---|---|---|
| Windows (PowerShell / pwsh) | [`scripts/repo-scaffold.ps1`](scripts/repo-scaffold.ps1) | `scripts/sync-standards.ps1` from the user-supplied source, after confirmation |
| Linux / macOS (bash) | [`scripts/repo-scaffold.sh`](scripts/repo-scaffold.sh) | `scripts/sync-standards.sh` from the user-supplied source, falling back to `.ps1` via `pwsh`, after confirmation |

The `.ps1` scaffold assumes NTFS-style paths and creates a directory junction for `.claude/skills`; the `.sh` scaffold uses POSIX paths and creates a symlink. Do not cross-invoke.

---

## Adoption Triggers

Add the next layer only when there is active work to place there.

| Add artifact | Add it when |
|---|---|
| `CONTRIBUTING.md`, `LICENSE`, `LICENSE_EE`, `LICENSE_NOTICE.md`, `SECURITY.md`, `CHANGELOG.md` | The project has governance, sharing, release, or contribution needs that require them. Use templates from `assets/optional/governance/` when creating them. |
| `.env.example` | The project has environment variables that contributors need documented. |
| `src/`, `bin/`, `scripts/`, `infrastructure/` | The repository contains code, executables, automation, or infrastructure definitions. |
| `.github/workflows/`, `CODEOWNERS`, `dependabot.yml`, `ISSUE_TEMPLATE/`, `pull_request_template.md` | The repository is ready to automate CI/CD, review ownership, dependency management, or contribution workflows. |
| `.github/prompts/`, `.github/agents/`, `.github/skills/`, repo-specific files under `.github/instructions/` | Repository-specific AI assets have been created and will be maintained. The two shared `*-principles.instructions.md` files are not covered by this trigger — they come from the optional shared-standards sync (see Phase S3). |
| `.agents/` | Reusable cross-project agent assets exist and need a portable home. |
| `docs/design/`, `docs/product/`, `docs/engineering/`, `docs/standards/`, `docs/templates/`, `docs/decisions/`, `docs/operations/`, `docs/generated/`, `docs/references/` | That class of documentation is being actively authored. |
| `output/`, `scratchpad/` | The team explicitly wants committed placeholders for local generated or temporary work. |

---

## Location Rules

The full tables (root directory, `/docs`, `/.github`, `/.agents`, asset routing, configuration and test placement, generated and temporary work, folder placeholders, asset file conventions, placement decision aid) are in [`references/location-rules.md`](references/location-rules.md). Load it for Phase R, Phase A, and Phase D, or whenever a path question comes up. The key routing rules:

- Documentation lives under `/docs`; GitHub-native assets under `/.github`; reusable agent assets under `/.agents`; source and colocated tests under `/src`.
- Do not create a generic `/config`, a top-level `/test` or `/tests`, or README placeholders in standard folders. Use `.gitkeep` for intentionally scaffolded empty folders.
- System-generated folders (virtual environments, caches, logs, build outputs) are never project structure: ignore them in `.gitignore`.

---

## Intent Routing

Detect intent → enter matching phase.

| User intent | Phase | Entry point |
|---|---|---|
| Create new repo / scaffold starter shell / bootstrap project | **Scaffold** | Step S1 — Confirm target |
| Reorganize existing repo / restructure / migrate to standard | **Reorganize** | Step R1 — Inventory current repo |
| Audit existing repo against the standard (read-only) | **Audit** | Step A1 — Compare against standard |
| Decide which optional artifacts to add now | **Adopt** | Step D1 — Evaluate adoption triggers |

---

## Phase S: Scaffold a New Repository

Used when creating a new repository or initializing a clean directory.

### S1: Confirm target

1. Confirm the target directory with the user. Do not write files outside it.
2. Tell the user the scaffold runs in two parts: first the minimal starter shell (Phases S2–S3), then a walk-through of optional add-ons (Phase S4). Do not ask the user which optional artifacts they want up front — Phase S4 does that, and users generally will not know what to ask for.

### S2: Create the starter shell

Create exactly the starter shell defined in the **Starter Shell** section above. Populate each file from its corresponding template under [`assets/starter/`](assets/starter/), replacing `{Project Name}` and `{project-name}` placeholders with the resolved project name.

Existing scaffold artifacts are skipped by default. Use `--update-existing` / `-UpdateExisting` only when intentionally aligning an existing project to the current standard. Update mode replaces existing starter-template files and common skill folders with the current configured versions.

Rules:

- Use kebab-case for any new filenames or object identifiers not already specified in this skill.
- Do not create empty folders. Every intentionally scaffolded repo-owned folder must contain either a real artifact or `.gitkeep`.
- Do not add `README.md` files as placeholders or explanatory notes inside standard, well-understood folders such as `/.github/` or `/.agents/` and their subfolders.
- Do not create `CONTRIBUTING.md`, `LICENSE`, `LICENSE_EE`, `LICENSE_NOTICE.md`, `SECURITY.md`, `CHANGELOG.md`, `.env.example`, `src/`, `bin/`, `scripts/`, `infrastructure/`, `output/`, `scratchpad/`, or any `/docs` sub-folder (`docs/design/`, `docs/product/`, etc.) unless the user explicitly opts in or an adoption trigger is met (see Phase D). The `.agents/`, `.github/`, and `docs/` starter folders are part of the starter shell.
- Install the configured common skills into `/.agents/skills/` unless the user explicitly opts out or the environment cannot reach the source repository.

### S3: Apply shared standards

Ask whether the user has a shared-standards source repository to sync (see **Shared standards (optional)** above). If not, skip this step. If so, follow the confirmation sequence there: opt in with a pinned commit SHA, show the fetched sync script, and run it only after the user says yes.

Run it after the starter shell exists, not before: the starter shell writes the `.claude/CLAUDE.md` shim so that once `AGENTS.md` lands, Claude Code loads it via that shim. If the sync creates a placeholder **Repository specifics** section, fill it in by hand with what is actually specific to this repository.

### S4: Offer progressive add-ons

This step is NOT optional and NOT skippable — run it every time you scaffold a repo, even if the user did not ask about optional artifacts. Users generally do not know what optional artifacts exist; the whole point of this step is to surface them.

After the starter shell exists:

1. Briefly tell the user you are going to walk them through the optional add-ons the scaffold supports.
2. For each row in the **Adoption Triggers** table, ask whether it applies to their project. Give a short plain-English description of what the artifact is and why they might want it — do not just paste the trigger text.
3. Ask about triggers one at a time, or in small logically-grouped batches (for example, "governance files" as one group; "CI and automation" as another). Do not dump the whole table into a single question — users will skim past it. Ask the user directly, offering clear choices.
4. For each trigger the user confirms, create only the specific paths called for, then move on. Do not bulk-create entire subtrees.

When creating governance files, use the matching template from `assets/optional/governance/` and replace placeholders. Do not create license files unless the user confirms the license model or asks for placeholder files to complete later. These governance templates are lightweight starting points. For GitHub-enforced settings and the full hardened file set (CODEOWNERS, issue forms, Dependabot, branch rulesets), use `engineering-github-repo-standards`.

### S5: Summarize

Report exactly which files and folders were created and which were intentionally skipped.

---

## Phase R: Reorganize an Existing Repository

Used when the repository already has content that needs to be aligned with the standard.

### R1: Inventory current repo

1. List the top-level files and folders.
2. List the contents of `/.github`, `/.agents`, `/docs`, `/src`, `/infrastructure`, `/scripts`, `/bin`, `/output`, `/scratchpad` if they exist.
3. Identify any non-standard top-level paths (for example, `/config`, `/tools`, `/lib`, `/test`, `/tests`, `/assets`, `/build`).

### R2: Compare against the standard

Build a table of findings with these columns:

| Current path | Standard location | Status | Recommended action |
|---|---|---|---|

Status values: `correct`, `misplaced`, `non-standard`, `missing required`, `missing optional`, `duplicate`.

Apply these mappings:

- `/config` → move tool configs to root, application config near consuming code in `/src`, infrastructure config to `/infrastructure`. Delete `/config` after migration.
- `/test` or `/tests` (top level) → colocate tests with code under `/src` per the Test placement rules in `references/location-rules.md`.
- `/lib`, `/tools` → reclassify to `/src/common`, `/scripts`, or `/bin` based on purpose.
- `/assets` → if documentation assets, move under `/docs`; if runtime assets, place near consuming code in `/src`.
- `/build`, `/dist`, `/out`, `/target` (top level) → build outputs; add patterns to `.gitignore` under `# Build outputs`. Do not commit build outputs. Do not add README files, `.gitkeep`, or explanatory notes inside them. If a specific artifact must be committed (for example, a pre-built binary for a release), move it under `/output` and document the exception.
- `.venv/`, `venv/`, `__pycache__/`, cache folders, `logs/`, test reports, and coverage folders → system-generated paths; add patterns to `.gitignore`, do not commit them, and do not add README files or placeholders inside them.
- `/.vscode`, `/.editorconfig` → not part of this standard; do not require, do not block.
- Existing `/.github/custom-instructions.md` → replace with `/.github/instructions/<slug>.instructions.md` files.
- Existing `/.github/copilot-instructions.md` or repo-root `/CLAUDE.md` → migrate to the AGENTS.md shape: move each file's content verbatim into `AGENTS.md`, write `.claude/CLAUDE.md` as a `@../AGENTS.md` shim, and delete the source files only after the user approves. If the user's standards source ships a migration tool, offer it, and treat it like any fetched script: show it and get a yes before running. Do not scaffold either file again.
- Existing `/infra` → rename to `/infrastructure`.
- Existing `/.agents/prompts/` → not part of this standard; relocate prompts to `/.github/prompts/` (repo-specific) or remove.

### R3: Produce a reorganization plan

Output an ordered plan with reversible, low-risk steps first:

1. **Doc moves** — relocate documentation into `/docs` subtrees.
2. **Config relocations** — move configuration per the Configuration placement rules in `references/location-rules.md`.
3. **Source relocations** — move code into `/src/{frontend,backend,common}` and colocate tests per the Test placement rules in `references/location-rules.md`.
4. **Infrastructure renames** — rename `/infra` to `/infrastructure`, etc.
5. **GitHub asset moves** — consolidate prompts, agents, skills, instructions, workflows under `/.github`.
6. **Cleanup** — delete empty legacy folders only after their contents have moved.

Require explicit user approval before:

- Deleting any file or folder.
- Force-pushing, amending published commits, or rewriting Git history.
- Bulk-renaming files that may break external links or CI.

### R4: Execute approved steps

Execute only the steps the user approves. Prefer one logical change per commit. After each step, restate what changed and what remains.

### R5: Verify

After execution, rerun the inventory from R1 and report remaining gaps. List which adoption triggers are now met and which optional artifacts can be added next (see Phase D).

---

## Phase A: Audit (Read-Only)

Used when the user wants a structural review without changes.

### A1: Compare against the standard

Run Steps R1 and R2 only. Do not write files. Do not propose deletions.

### A2: Report

Produce:

1. A summary table of correct, misplaced, non-standard, and missing paths.
2. A prioritized list of recommended actions, marked `safe`, `needs-approval`, or `discussion-required`.
3. For each finding, cite the relevant section of this skill or of `references/location-rules.md` (Adoption Triggers, Test placement, etc.).

---

## Phase D: Adoption Decisions

Used when the user wants to decide which optional artifacts to add now.

### D1: Evaluate adoption triggers

Walk the **Adoption Triggers** table above. For each row, ask whether the trigger is currently met. Record the answer.

### D2: Recommend additions

For each trigger that is met, recommend creating only the specific paths called for, with the minimum viable content:

If an optional artifact already exists, skip it by default. Replace existing optional artifacts only when the user explicitly asks to update existing files to the current template or standard.

- `CONTRIBUTING.md` — short contribution workflow and PR expectations.
- `LICENSE` — chosen SPDX license text.
- `LICENSE_EE` — enterprise or commercial license terms for dual-license or enterprise-license models.
- `LICENSE_NOTICE.md` — human-readable summary of the repository's license structure and contact path.
- `SECURITY.md` — disclosure process and supported versions.
- `CHANGELOG.md` — Keep a Changelog format header and an `Unreleased` section.
- `.env.example` — variable names with empty values and comments.
- `src/`, `bin/`, `scripts/`, `infrastructure/` — create only the subfolders that have actual content arriving in the same change.
- `.github/workflows/` — start with a single CI workflow rather than the full `ci.yml`, `lint.yml`, `test.yml`, `release.yml` set.
- `.github/{prompts,agents,skills,instructions}/` — create only when the first asset of that kind is being added.
- `.agents/` — create only when a reusable cross-project asset is being introduced or the user explicitly asks to scaffold reusable agent structure. Create `agents/` and `skills/` sub-folders only when assets of that type exist or the user asks for the scaffold. Add `.gitkeep` to intentionally scaffolded empty `.agents` folders. Do not create `.agents/prompts/`. Do not add README files as folder placeholders.
- `output/` and `scratchpad/` — create each with a committed `.gitkeep` only. Do not add README files or other documentation notes for these folders.
- `docs/standards/` — create with four sub-folders: `engineering/`, `product/`, `ai/`, `governance/`. Add files inside each sub-folder only when that standard is being authored.
- `docs/templates/` — create with a `README.md` and add template files from this list only as they are authored: `adr-template.md`, `product-spec-template.md`, `api-spec-template.md`, `security-review-template.md`, `release-readiness-template.md`, `runbook-template.md`.
- Any other `/docs/<subtree>/` — create only when at least one document in that subtree is being authored in the same change.

### D3: Confirm and stop

Confirm the proposed additions with the user, create them, and stop. Do not chain into further additions in the same turn.

---

## Constraints

### MUST DO

- This skill is the authoritative source of structure rules. Do not invent additional paths or conventions not defined here.
- Prefer kebab-case for new filenames and object identifiers, unless this skill specifies otherwise (for example, `CONTRIBUTING.md`, `CODEOWNERS`, `SKILL.md`).
- Limit each turn to one phase unless the user explicitly chains phases.

### MUST NOT DO

- Never delete files or folders without explicit user approval.
- Never rewrite Git history, force push, or bypass safety checks.
- Do not pre-create empty folders. Every created folder must have at least one committed file.
- Never create `.editorconfig` or `.vscode/`. They are not part of this standard.
- Never create `/.agents/prompts/`. Prompts belong in `/.github/prompts/`.

## Quality Bar

- Every committed top-level path in the resulting repository appears in the Reference Structure or in an approved exception confirmed with the user.
- The starter shell is reproducible from a clean directory by following Phase S.
- Reorganizations preserve file history where possible (`git mv` rather than copy-delete).
- All recommendations cite a specific section of this skill.

## Example Tasks

- "Scaffold a new repo." → Phase S.
- "My repo has /infra, /config, and /tests at the top level. Clean it up." → Phase R.
- "Audit this repository structure and tell me what is off." → Phase A.
- "We are adding our first GitHub Actions workflow — what should I create?" → Phase D, single trigger.
- "Bootstrap a starter shell, then add CONTRIBUTING.md and a CI workflow." → Phase S → Phase D.

## Knowledge Reference

Repository structure standards, starter shell scaffolding, existing repository alignment, AGENTS.md system of truth, .claude/CLAUDE.md shim, GitHub Copilot instructions files, reusable agent skills, `.agents` asset routing, `.github` asset routing, documentation trees, colocated tests, generated output handling, `.gitkeep` placeholders, `.gitignore` conventions, VS Code workspace files, governance templates, structural audit reports, optional shared engineering standards sync
