# Location Rules

Where each path, asset type, configuration, and test belongs. `path-rules.json` holds the same paths in machine-readable form for the scripts; this file is the human-readable version with the rationale.

## Root directory

| Path | Purpose |
|---|---|
| `README.md` | Main project overview, getting started guidance, and navigation. |
| `CONTRIBUTING.md` | Contribution workflow, branch strategy, pull request expectations, and coding expectations. |
| `LICENSE` | Project license. |
| `LICENSE_EE` | Enterprise or commercial license terms, when the project uses a dual-license or enterprise-license model. |
| `LICENSE_NOTICE.md` | Human-readable summary of the repository's license structure and contact path. |
| `SECURITY.md` | Security policy, reporting process, and supported versions. |
| `CHANGELOG.md` | Notable changes by version or release. |
| `.gitignore` | Files and folders excluded from version control. |
| `AGENTS.md` | Repository-wide agent-facing instructions and system of truth. Read natively by Codex, GitHub Copilot, and — via `.claude/CLAUDE.md` — Claude Code. Carries the synced shared-principles preamble at the top (see **Shared standards** above); everything below the markers is repo-owned. |
| `{project-name}.code-workspace` | VS Code workspace file for opening the project root with shared workspace settings. |
| `.env.example` | Example environment variables. |
| Project manifests | `package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pom.xml`, etc. Live at root for single-module projects. For multi-module repos, place in the relevant module folder under `/src`. |
| Container files | `Dockerfile`, `docker-compose.yml` at root for simple single-service projects. For multi-service or complex deployments, place under `/infrastructure`. |
| `.github/` | GitHub-native workflows, supplemental Copilot instruction files, prompts, agents, skills, and templates. |
| `.agents/` | Reusable cross-project agent assets. |
| `.claude/` | Claude Code integration folder. Holds `CLAUDE.md` as a one-line `@../AGENTS.md` shim so Claude Code loads the repo-root `AGENTS.md`, plus `skills/` as a symlink to `.agents/skills/` (junction on Windows). Do not hand-author additional content here. |
| `docs/` | Documentation, standards, templates, decisions, references, and generated durable docs. |
| `src/` | Source code. |
| `bin/` | Runtime entry points, command-line tools, or executable wrappers. |
| `scripts/` | Development, build, setup, generation, and maintenance scripts. |
| `infrastructure/` | Infrastructure-as-code, container, and deployment infrastructure. |
| `output/` | Local generated output. |
| `scratchpad/` | Temporary working material. |

## Documentation (`/docs`)

| Path | Purpose |
|---|---|
| `/docs/index.md` | Documentation landing page and navigation map. |
| `/docs/glossary.md` | Shared terminology, acronyms, and definitions. |
| `/docs/design/` | Higher-level design principles and quality expectations. |
| `/docs/product/` | Product vision, roadmap, requirements, personas, use cases, and UX work. |
| `/docs/product/ux/` | UX prototypes, wireframes, and research notes. |
| `/docs/engineering/` | Architecture and technical documentation. |
| `/docs/standards/` | Canonical standards used by humans and agents. |
| `/docs/templates/` | Reusable templates for repeatable work products. |
| `/docs/decisions/` | Architecture Decision Records and other durable decision records. |
| `/docs/operations/` | Runbooks, deployment documentation, support model, and incident response. |
| `/docs/generated/` | Durable generated documentation, such as API references or schema documentation. |
| `/docs/references/` | Curated internal or upstream references for humans and agents. |

## Standards sub-folders (`/docs/standards`)

| Path | Purpose |
|---|---|
| `/docs/standards/engineering/` | Engineering standards for code, APIs, data, security, testing, and observability. |
| `/docs/standards/product/` | Product documentation, UX, and acceptance criteria standards. |
| `/docs/standards/ai/` | Agent, prompt, skill, tool-use, and context-management standards. |
| `/docs/standards/governance/` | Decision, risk, release-readiness, and governance standards. |

## GitHub assets (`/.github`)

| Path | Purpose |
|---|---|
| `/.github/CODEOWNERS` | Default ownership rules for repository paths and reviews. |
| `/.github/dependabot.yml` | Automated dependency update configuration. |
| `/.github/prompts/` | Repository-specific prompts used with GitHub Copilot or agent workflows. |
| `/.github/agents/` | Repository-specific agents. |
| `/.github/skills/` | Repository-specific skills that agents can use. |
| `/.github/instructions/` | Optional supplemental Copilot instruction files using the `.instructions.md` convention. |
| `/.github/workflows/` | GitHub Actions workflows. |
| `/.github/ISSUE_TEMPLATE/` | Issue templates. |
| `/.github/pull_request_template.md` | Pull request template. |

## Reusable agent assets (`/.agents`)

| Path | Purpose |
|---|---|
| `/.agents/.gitkeep` | Placeholder when `/.agents/` is intentionally scaffolded before it contains a reusable asset file. |
| `/.agents/agents/` | Reusable cross-project agent definitions. |
| `/.agents/agents/.gitkeep` | Placeholder when `/.agents/agents/` is intentionally scaffolded before it contains an agent file. |
| `/.agents/skills/` | Reusable cross-project agent skills. |
| `/.agents/skills/.gitkeep` | Placeholder when `/.agents/skills/` is intentionally scaffolded before it contains a skill folder. |

Do not create `/.agents/` until a reusable cross-project asset is being introduced or the user explicitly asks to scaffold reusable agent structure. Do not create `/.agents/prompts/`; repo-specific prompts belong in `/.github/prompts/`. Do not add `README.md` files to standard, well-understood folders such as `/.agents/`, `/.agents/agents/`, `/.agents/skills/`, `/.github/`, `/.github/prompts/`, `/.github/agents/`, `/.github/skills/`, `/.github/instructions/`, or `/.github/workflows/` just to explain the folder. If a standard repo-owned folder is intentionally scaffolded before it has real files, add `.gitkeep`.

## Asset type routing

| Asset type | Location |
|---|---|
| Repository-wide agent instructions (Codex, Copilot, Claude Code) | `/AGENTS.md` at the repo root; `.claude/CLAUDE.md` is a one-line `@../AGENTS.md` shim |
| Repository-specific supplemental instructions (path-scoped) | `/.github/instructions/{slug}.instructions.md` |
| Repository-specific prompts | `/.github/prompts/` |
| Repository-specific agents | `/.github/agents/` |
| Repository-specific skills | `/.github/skills/` |
| Reusable cross-project agents | `/.agents/agents/` |
| Reusable cross-project skills | `/.agents/skills/` |

## Configuration placement

Do not create a generic `/config` folder. Configuration lives where it is consumed.

| Configuration type | Correct location |
|---|---|
| Environment example | `/.env.example` at root |
| Local environment values | `/.env` at root |
| Tool-specific config (linters, formatters, test runners) | Root — for example `eslint.config.js`, `prettier.config.js`, `playwright.config.ts` |
| Application configuration | Near the consuming code in `/src` |
| Infrastructure configuration | `/infrastructure` |
| GitHub workflow configuration | `/.github/workflows` |

## Test placement

Tests are colocated with the code they validate. Do not create a top-level `/test` or `/tests` folder.

| Test type | Location |
|---|---|
| Unit tests | Next to the source file being tested. |
| Component tests | Next to the component. |
| Service tests | Next to the service. |
| API/controller tests | Next to the API/controller. |
| Contract tests | Near the provider or consumer module. |
| E2E tests | Under the relevant application area, such as `/src/frontend/e2e`. |
| Test fixtures | Near the domain or module that uses them. |
| Shared test utilities | Near the application or module that consumes them. |

## Generated and temporary work

Use these short purpose notes so AI agents understand the structure:

- `scratchpad/` is for local temporary work.
- `output/` is for local generated output.

When these folders need committed placeholders, create them with `.gitkeep` only. Do not create `output/README.md`, `scratchpad/README.md`, or other explanatory files for these folders.

```text
output/
└── .gitkeep

scratchpad/
└── .gitkeep
```

## Folder placeholders

Use `.gitkeep` for intentionally scaffolded, repo-owned folders that would otherwise be empty. Examples include `.agents/`, `.agents/agents/`, `.agents/skills/`, `.github/prompts/`, `.github/agents/`, `.github/skills/`, `.github/instructions/`, `.github/workflows/`, and optional `/docs` subtrees when the folder itself is part of the requested scaffold.

Do not use `README.md` as a folder placeholder. Do not add `.gitkeep` to folders that already contain real files unless the user explicitly wants a uniform placeholder convention.

## System-generated folders and files

System-generated folders and files are not project structure. Do not create, document, or commit placeholders for them.

Examples include:

- Virtual environments: `.venv/`, `venv/`
- Caches: `__pycache__/`, `.pytest_cache/`, `.mypy_cache/`, `.ruff_cache/`, `.cache/`
- Logs: `logs/`, `*.log`
- Build and test outputs: `dist/`, `build/`, `coverage/`, `.next/`, `out/`, `target/`, `playwright-report/`, `test-results/`, `.nyc_output/`

When these paths appear, add or keep the matching `.gitignore` pattern. Do not add `README.md`, `.gitkeep`, or explanatory notes inside them.

---

## Asset File Conventions

### Agent files

Use the `.agent.md` suffix. Example: `.github/agents/solution-architect.agent.md`

Recommended sections: `Purpose`, `Responsibilities`, `Inputs`, `Outputs`, `Required Context`, `Standards to Follow`, `Tools and Skills`, `Workflow`, `Quality Bar`, `Constraints`, `Example Tasks`.

### Prompt files

Use the `.prompt.md` suffix. Example: `.github/prompts/create-adr.prompt.md`

Recommended sections: `Goal`, `When to Use`, `Inputs Needed`, `Instructions`, `Output Format`, `Review Criteria`.

### Skill files

Use the `.skill.md` suffix (or `SKILL.md` as the index inside a named folder). Example: `.github/skills/api-design.skill.md`

Recommended sections: `Capability`, `Use Cases`, `Required Inputs`, `Process`, `Standards`, `Expected Output`, `Validation Checklist`.

---

## Placement Decision Aid

When uncertain where something belongs, apply the 7-part separation model:

| What | Where |
|---|---|
| Human-facing project documentation | `/docs` |
| Canonical standards | `/docs/standards` |
| Reusable templates | `/docs/templates` |
| GitHub-specific AI assets (prompts, agents, skills, instructions, workflows) | `/.github` |
| Reusable cross-project AI assets | `/.agents` |
| Source code and colocated tests | `/src` |
| Generated and temporary local work | `/output` and `/scratchpad` |
