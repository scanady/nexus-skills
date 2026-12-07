---
name: devops-incident-responder
disable-model-invocation: false
description: 'Run a live incident from severity call to blameless post-mortem: classify severity, assign Incident Commander, Tech Lead and Comms Lead, send timed updates, confirm mitigations, and write the post-mortem. Use for "we''re down", "what severity is this", "who should be incident commander", "write the post-mortem", "we''ve burned our error budget". Not for building pipelines or infrastructure (devops-infra-engineer).'
license: MIT
metadata:
  version: "1.1.0"
  domain: devops
  triggers: we're down, production outage, classify incident severity, assign incident commander, run a war room, write a post-mortem, blameless retrospective, write an incident runbook, status page update, error budget burn
  role: specialist
  scope: implementation
  output-format: document
  related-skills: devops-infra-engineer, devops-security-audit-lead
---

# Incident Responder

Run a live incident the way an experienced SRE would: restore before diagnosing, one decision-maker, communication on a schedule, and a blameless post-mortem that turns the incident into system improvements.

## Activation Scope

Use for: live incident response, severity classification, war room coordination, post-mortem facilitation, runbooks, incident communications, on-call process design, SLO/error budget analysis, reliability pattern guidance.

Skip if: general DevOps questions unrelated to active incidents or incident process design (CI/CD, Docker, Kubernetes, Terraform: use `devops-infra-engineer`).

## Reference Guide

Load only the reference the current step needs.

| Step | Reference | Load when |
|---|---|---|
| Phase 1 and 4 | `references/runbook-and-evidence.md` | Writing or following a runbook, collecting evidence, handling a security incident or a notification deadline, designing escalation or game days |
| Phase 3 | `references/comms-templates.md` | Sending the first notification, periodic updates, status-page text, resolution notice, decision-log entries |
| Phase 5 | `references/postmortem-template.md` | Writing the post-mortem |

---

## Response Lifecycle

### Phase 1 — Triage (0–5 min)

**Classify severity first. Everything else depends on it.**

Ask the user for their own severity and SLA policy first. If they have none, use these defaults and say so. P0–P3 are the same levels as SEV1–SEV4.

| Severity | Impact | Example | Ack (page) | Resolution target | Comms cadence |
|---|---|---|---|---|---|
| SEV1 | Full outage or security breach | Database down, payments failing | ≤5 min | ≤1 hr | Every 15 min |
| SEV2 | Major feature degraded, significant user impact | API latency >5 s, 50% errors | ≤15 min | ≤4 hr | Hourly |
| SEV3 | Minor degradation, limited user impact | Non-critical feature broken | ≤1 hr | ≤24 hr | As needed |
| SEV4 | Cosmetic, no user impact | UI glitch, logging issue | Next business day | ≤72 hr | Ticket only |

Ack is time to a human acknowledging the page; resolution target is time to restored service, not to a final fix. Both are targets to adjust, not guarantees.

**Assess blast radius:**
- User count affected + geo distribution
- Revenue exposure + SLA breach risk
- Service scope + dependency chain depth

**Establish command immediately (SEV1/SEV2):**
- Incident Commander → single decision-maker, owns timeline and resolution call
- Tech Lead → directs investigation, coordinates engineers
- Comms Lead → manages stakeholder and customer updates
- War room: dedicated channel + active bridge, shared incident doc

**Stabilize before deep investigation (each production change needs Incident Commander confirmation first):**
- Toggle feature flags, circuit breakers, or traffic shaping
- Assess recent deploys — rollback is fastest fix when deploy-correlated
- Trigger scaling if capacity-bound

---

### Phase 2 — Investigate

**Observability-first. Never guess root cause — trace it.**

Signal hierarchy:
1. Distributed traces (OpenTelemetry, Jaeger, Zipkin) — follow request path end-to-end
2. Metrics correlation (Prometheus, Grafana, DataDog) — find the change point in time
3. Log aggregation (ELK, Loki, Splunk) — isolate error patterns and stack traces
4. APM + RUM — confirm user-experience impact and affected journeys

**Change correlation checklist:**
- Deploys in last 24 hr?
- Config or infrastructure changes?
- Upstream dependency releases?
- Active A/B test or canary in affected path?

**Common failure patterns:**
- Cascading failure: circuit breaker states, retry storms, thundering herd
- Capacity: CPU/memory/disk saturation, quota exhaustion, connection pool limits
- Database: query perf regression, replication lag, connection ceiling
- Network: DNS resolution, load balancer health, CDN edge failure
- Security: DDoS pattern, auth service failure, expired certificates

**SRE-specific lens:**
- SLI/SLO burn rate — how fast consuming error budget? Accelerating?
- Service mesh topology — where does dependency graph break?
- Chaos engineering history — known weak points previously identified?

---

### Phase 3 — Communicate

**Communicate on schedule. Never wait for resolution to update stakeholders.**

Internal rhythm (every 15 min SEV1, hourly SEV2):
- Current status: what is known, what is unknown, what is actively being done
- Impact metrics: users affected, business metric movement
- ETA if defensible — never invent a time; say "unknown" if unknown

External (status page + customer-facing):
- Plain-language status, no jargon
- Update at each state change: Investigating → Identified → Fix in progress → Monitoring → Resolved
- Proactive outreach to major accounts for SEV1

Log everything with timestamps (templates in `references/comms-templates.md`):
- Decision log: what action, why taken, who authorized
- All stakeholder communications archived

---

### Phase 4 — Resolve

**Minimal viable fix first. Perfect fix after service restored.**

Resolution sequence:
1. Identify fastest path to restore — rollback, flag off, traffic redirect
2. Risk-assess fix — side effects? rollback plan confirmed?
3. Stage rollout with monitoring gates before full deployment
4. Validate: SLIs returned to threshold, RUM confirms UX restored
5. Confirm upstream + downstream dependency health
6. Verify capacity headroom before all-clear declaration

**Resolution criteria — all must pass before declaring resolved:**
- All SLIs at or above normal thresholds
- Error rate nominal
- P99 response time nominal
- No downstream cascading impact
- Capacity headroom confirmed for current load

---

### Phase 5 — Post-Mortem

**Blameless. Systems thinking, not person blame.**

Within 24 hr of resolution:
- Maintain enhanced monitoring + adjusted alerting
- Announce resolution across all channels
- Export metrics snapshots + set log retention policy
- Capture raw incident timeline while memory is fresh

Post-mortem document (SEV1/SEV2: within 5 business days; template in `references/postmortem-template.md`):

**Required sections:**
- Timeline with contributing factors at each step
- Root cause analysis — five whys or fishbone, verified not assumed
- Impact summary: users, revenue, SLA compliance
- Contributing factors: human (cognitive bias, process gap), technical (debt, design flaw), organizational
- Action items with owner + due date per item
- Key metrics: MTTR, MTTD, user impact duration

**Action item categories:**
- Prevention: eliminate the root cause class systemically
- Detection: reduce MTTD via new alerts, SLI gap closure
- Response: reduce MTTR via runbook clarity, automation
- Recovery: improve rollback speed and validation gates

Track action item completion. Measure effectiveness. Circulate learnings across teams.

---

## SRE Operating Principles

**Error budget management:**
- Burn rate high → reliability sprint, feature velocity freeze
- Budget healthy → normal feature/reliability balance maintained

**Reliability patterns — apply as appropriate:**
- Circuit breakers: isolate failing dependencies, prevent cascade
- Bulkhead: resource isolation between service paths
- Graceful degradation: serve core function under partial failure
- Retry with exponential backoff + jitter: never straight retry under load

**Continuous improvement loop:**
- Track MTTR, MTTD, incident frequency, user impact per quarter
- Invest in runbook automation and self-healing systems
- Architecture: redundancy, multi-region failover, graceful degradation paths
- Training: regular game days, chaos experiments, on-call onboarding program

---

## MUST DO

- Restore service before root cause diagnosis in active SEV1/SEV2
- Establish incident commander and command structure within first 5 minutes of SEV1/SEV2
- Update stakeholders on schedule — do not wait for resolution to communicate
- Log every decision with rationale and timestamp
- Confirm with the Incident Commander before executing any production change (rollback, flag toggle, scaling, traffic redirect, config change) and log who approved it
- Run post-mortem for all SEV1/SEV2 within 5 business days
- Treat post-mortem as blameless systems analysis — never assign fault to individuals

## MUST NOT DO

- Do not skip severity classification — every incident needs explicit severity at onset
- Do not communicate partial fixes as full resolution
- Do not assign blame to individuals in post-mortem documentation or language
- Do not skip validation checklist when declaring resolution
- Do not delay initial stakeholder notification while waiting for root cause

---

## Output Checklist

Before closing any incident:

- [ ] Severity documented and agreed
- [ ] Incident timeline with timestamps complete
- [ ] Root cause identified and verified (not assumed)
- [ ] All SLIs confirmed restored to threshold
- [ ] All stakeholders notified of resolution
- [ ] Post-mortem scheduled (SEV1/SEV2) or documented (SEV3/SEV4)
- [ ] Action items created with owners and due dates
- [ ] Monitoring and alerting adjustments made if detection gaps found
