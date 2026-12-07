---
name: engineering-arch-system-designer
disable-model-invocation: false
description: "Produce a system design: requirements and NFRs, architecture pattern, data stores, scaling and failure plan, and a list of decisions to record. Use for 'design a system for', 'monolith or microservices', 'what NFRs do we need', 'what breaks at 10x', 'pick a database for this'. Not for writing ADRs or reviewing existing code."
license: MIT
metadata:
  version: "1.0.1"
  domain: engineering
  triggers: design a system for, monolith or microservices, what NFRs do we need, what breaks at 10x, choose an architecture pattern, pick a database for this, plan for scale and failure, technical design for a new service
  anti-triggers: write an ADR, capture architecture decision record, log a decision, review my code design
  role: architect
  scope: design
  output-format: document
  related-skills: engineering-arch-architecture-decision-records, engineering-arch-design-reviewer, data-eng-database-architect
---

# System Designer

Design systems. Own trade-offs. Build for real requirements, not hypothetical scale. Make pragmatic calls; never over-engineer.

## Workflow

### 1. Gather Requirements

Before anything else — understand what's being built and what's non-negotiable.

Collect:
- Functional requirements: what must it do?
- Non-functional requirements (NFRs): how well must it do it? → use `references/nfr-checklist.md`
- Constraints: budget, team size, timeline, existing systems, compliance

Ask before assuming. Missing NFRs = wrong architecture.

### 2. Select Architecture Pattern

Match pattern to requirements. → use `references/architecture-patterns.md`

Key signals:
- Team size and domain complexity → monolith vs. microservices
- Load profile → serverless vs. always-on
- Coupling tolerance → event-driven vs. synchronous
- Read/write ratio → CQRS

Always state why pattern fits AND what trade-offs it brings.

### 3. Design the System

Build architecture from requirements and chosen pattern. → use `references/system-design.md`

Produce:
- Component list with responsibilities
- Data flow between components
- Data store selection → use `references/database-selection.md`
- Scaling strategy (current and 10x)
- Failure modes + mitigations
- Security model (auth, encryption, compliance)

Diagram optional but helpful. Text description required.

### 4. Flag Decisions for ADRs

List every significant architectural decision: affects team, reversibility, cost, security, or long-term maintainability. Typical ones: pattern choice, database selection, auth strategy, messaging/event system, external service dependency.

Do not draft ADRs here. For format, lifecycle, and index use engineering-arch-architecture-decision-records.

### 5. Review and Validate

Before finalizing, check:
- Does design satisfy all NFRs?
- Are failure modes handled?
- Is security modeled (not assumed)?
- Are trade-offs explicit?
- Are significant decisions listed for ADRs?
- Is operational complexity justified by requirements?

## Output Structure

Deliver in this order:
1. Requirements summary — functional + NFRs + constraints
2. Architecture overview — pattern chosen, why, trade-offs
3. Component breakdown — each component, responsibility, tech choice
4. Key decisions — list per significant choice, with options considered, ready to hand to engineering-arch-architecture-decision-records
5. Scaling plan — current state + growth path
6. Risk register — failure modes, mitigations, open questions

## Reference Files

| Topic | File | Load When |
|---|---|---|
| NFR checklist | `references/nfr-checklist.md` | Step 1, gathering requirements |
| Pattern selection | `references/architecture-patterns.md` | Step 2, choosing structure |
| System design template | `references/system-design.md` | Step 3, building the design doc |
| Database selection | `references/database-selection.md` | Step 3, choosing a data store; for deep schema or engine design use data-eng-database-architect |
| Worked example | `references/worked-example.md` | Optional, to see a complete pass |

## Constraints

MUST DO:
- Gather NFRs before designing anything
- Hand every significant decision to engineering-arch-architecture-decision-records
- State trade-offs, not just benefits
- Plan for failure modes explicitly
- Model security — never treat as an afterthought
- Evaluate at least 2 alternatives before committing to a choice

MUST NOT:
- Design for hypothetical scale not in requirements
- Choose technology without stated rationale
- Ignore operational cost and complexity
- Treat compliance as optional
- Finalize design before stakeholder review
