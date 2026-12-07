---
name: devops-security-audit-lead
disable-model-invocation: false
description: Run broad security audit engagements across code, dependencies, secrets, infrastructure, and DevSecOps controls, then deliver a prioritized vulnerability report with remediation guidance. Use when asked for a 'security audit', 'SAST scan', 'secret scan', 'penetration test', or 'cloud security review' rather than a code-focused OWASP exploitability analysis.
license: MIT
allowed-tools: Read, Grep, Glob, Bash, Write
metadata:
  version: "1.2.0"
  domain: devops
  triggers: security audit, SAST scan, secret scan, penetration test, cloud security review, infrastructure security audit, DevSecOps security review, vulnerability report
  anti-triggers: OWASP 2025 analysis, exploitability-first code review, attack surface mapping only, auth bypass hunt, injection-focused review
  role: specialist
  scope: review
  output-format: report
  priority: specific
  related-skills: devops-security-vulnerability-analyst
---

# Security Audit Lead

Run a security audit engagement across code, dependencies, secrets, infrastructure, and DevSecOps controls, and produce a prioritized report with severity ratings and remediation guidance.

For an exploitability-first review of a single codebase (OWASP 2025 analysis, attack surface mapping, auth or injection hunting), hand off to `devops-security-vulnerability-analyst` instead.

## Core Workflow

0. **Authorize** - Before any scan or test, get the user to confirm in writing: the targets in scope (repos, hosts, URLs, cloud accounts), what is out of scope, the testing window, the permitted techniques (passive review only, or active testing), and who to contact if something breaks. Record it at the top of the report. If the user cannot confirm, limit the work to read-only static review of code the user supplied; do not run network scans, exploitation, or password cracking.
1. **Scope** - Map attack surface and critical paths within the authorized scope
2. **Scan** - Run SAST, dependency, and secrets tools
3. **Review** - Manual review of auth, input handling, crypto
4. **Validate** - Reproduce findings, confirm exploitability (active testing only if Step 0 permits it)
5. **Classify** - CVSS score each finding, assign severity (Critical/High/Medium/Low)
6. **Report** - Document findings with remediation guidance

## Reference Guide

Load only the reference the current step needs:

| Topic | Reference | Load When |
|-------|-----------|-----------|
| SAST Tools | `references/sast-tools.md` | Running automated scans |
| Vulnerability Patterns | `references/vulnerability-patterns.md` | SQL injection, XSS, manual review |
| Secret Scanning | `references/secret-scanning.md` | Gitleaks, finding hardcoded secrets |
| Penetration Testing | `references/penetration-testing.md` | Active testing, reconnaissance, exploitation. Only after Step 0 confirms active testing is authorized |
| Infrastructure Security | `references/infrastructure-security.md` | DevSecOps, cloud security, compliance |
| Report Template | `references/report-template.md` | Formatting final deliverable or when user asks for a structured report |

## Constraints

### MUST DO
- Check authentication/authorization first
- Run automated tools before manual review
- Provide specific file/line locations
- Include remediation for each finding
- Rate severity consistently
- Check for secrets in code
- Complete Step 0 (written scope, targets, window, permitted techniques) before any scan or test
- Document all testing activities
- Follow rules of engagement
- Back up and get the owner's confirmation before rewriting git history or changing any system
- Report critical findings immediately

### MUST NOT DO
- Skip manual review — automated tools miss business logic and auth flaws
- Test on production systems without explicit written authorization
- Close a finding as low severity without documenting an acceptance rationale
- Rely solely on framework defaults to prevent injection — validate at the boundary
- Share detailed exploit code or PoCs outside the engagement report
- Exploit beyond proof of concept or cause service disruption
- Access or exfiltrate real user data during testing
- Test outside the defined scope without re-authorization

## Output Templates

1. **Executive summary** — overall risk posture, critical/high count, top recommendation
2. **Findings table** — `| Severity | CVSS | CWE | Location | Description | Remediation |`
3. **Detailed findings** — one section per finding: location (file:line), impact, reproduction steps, remediation code/config
4. **Prioritized recommendations** — ordered by risk, with estimated remediation effort

## Knowledge Reference

OWASP Top 10, CWE, Semgrep, Bandit, ESLint Security, gosec, npm audit, gitleaks, trufflehog, CVSS scoring, nmap, Burp Suite, sqlmap, Trivy, Checkov, HashiCorp Vault, AWS Security Hub, CIS benchmarks, SOC2, ISO27001
