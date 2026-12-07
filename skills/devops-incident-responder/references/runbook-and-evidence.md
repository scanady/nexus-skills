# Runbooks, Evidence, and Special Incident Types

## Runbook template

A runbook is per symptom, not per system. Commands are examples; substitute the real service, namespace, and dashboards.

```markdown
# Runbook: [Symptom, e.g. High API Error Rate]

## Symptoms
- Alert: `[alert expression]`
- Dashboard: [link]

## Impact
[What users cannot do; business cost per minute if known]

## Triage
1. Check the dashboard for affected endpoints.
2. Check recent deployments: `kubectl rollout history deployment/[name] -n [ns]`
3. Check dependencies: database, cache, external APIs.

## Resolution options (each needs Incident Commander confirmation before execution)
### Option 1: Roll back
`kubectl rollout undo deployment/[name] -n [ns]`
### Option 2: Scale up
`kubectl scale deployment/[name] --replicas=[n] -n [ns]`
### Option 3: Change config
`kubectl set env deployment/[name] [KEY]=[value] -n [ns]`

## Verification
- [ ] Error rate back under [threshold]
- [ ] P95 latency under [threshold]
- [ ] Health checks passing

## Communication
- Update the status page; notify [incident channel]; post externally if user-facing.
```

Automated remediation (auto-rollback, auto-scale) is a deliberate design choice made before an incident, with its own owner and a rollback plan. During a live incident, the same approval rule applies: confirm with the Incident Commander first.

## Incident classification

| Type | Examples | Response team | Escalation |
|---|---|---|---|
| Security | Breach, data leak, unauthorized access | Security + DevOps | CISO, Legal |
| Service | Outage, degradation, errors | DevOps + SRE | Engineering leadership |
| Data | Corruption, loss, sync issues | DBA + DevOps | CTO |
| Compliance | GDPR, SOC 2, audit violations | Compliance + Legal | Executive sponsor |
| Third-party | Provider outage, API failures | DevOps + Product | Vendor account manager |

Adjust teams and escalation to the organization's own structure.

## Evidence collection

Collect before mitigation changes state, when the incident is security-related or the root cause is unclear. Read-only commands; the capture of network traffic needs separate approval.

```bash
INCIDENT_ID="$1"
EVIDENCE_DIR="incidents/${INCIDENT_ID}/evidence"
mkdir -p "$EVIDENCE_DIR"

kubectl logs -l app=[name] --all-containers --timestamps --since=2h -n [ns] > "$EVIDENCE_DIR/pod-logs.txt"
kubectl get all -n [ns] -o yaml > "$EVIDENCE_DIR/k8s-state.yaml"
kubectl describe pods -n [ns] > "$EVIDENCE_DIR/pod-details.txt"
kubectl top pods -n [ns] > "$EVIDENCE_DIR/resource-usage.txt"
git log --since="2 hours ago" --oneline > "$EVIDENCE_DIR/recent-commits.txt"
echo "$(date -u): evidence collection completed" >> "$EVIDENCE_DIR/timeline.txt"
```

Database activity snapshots (for example `SELECT * FROM pg_stat_activity`) and packet captures contain user data: confirm scope and retention with the security or privacy owner before running them.

## Security incident checklist

- [ ] Isolate affected systems (IC confirms first)
- [ ] Preserve logs and memory dumps
- [ ] Identify the attack vector
- [ ] Check for lateral movement and persistence mechanisms
- [ ] Scan for malware or backdoors
- [ ] Review access logs (30 days is a common window)
- [ ] Identify data accessed and assess exfiltration risk
- [ ] Coordinate with the security team; notify legal if personal data is involved
- [ ] Document chain of custody

## Notification deadlines (examples, verify against current regulation and contracts)

| Regime | Deadline | Authority | Notify with |
|---|---|---|---|
| GDPR | 72 h | Supervisory authority, via the Data Protection Officer | Nature of breach, data categories, number of individuals, consequences, remediation |
| SOX | Per internal control policy | Audit Committee | Financial impact, control failures, remediation plan |
| PCI DSS | Per card-brand and acquirer contract (commonly 24 h) | Card brands, acquirer | Cardholder data affected, timeline, forensic investigation |

Legal confirms which regimes apply. This table is a prompt, not legal advice.

## On-call and game days

Escalation policy shape (adapt to the paging tool):

```yaml
escalation_policy:
  - delay_minutes: 0
    target: primary on-call
  - delay_minutes: 15
    target: secondary on-call
  - delay_minutes: 30
    target: engineering manager
rotation: weekly
```

Game day: pick one failure (pod loss, database failover), announce it, run it in staging first, record time to recovery and whether alerts fired, and feed gaps into runbooks. Run chaos experiments in production only with explicit approval and an abort condition.
