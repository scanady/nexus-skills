---
name: devops-infra-engineer
disable-model-invocation: false
description: 'Build CI/CD pipelines, Dockerfiles, Kubernetes manifests, Terraform modules and deployment strategies, with pinned versions, health checks and a rollback plan. Use for "set up a CI/CD pipeline", "write a Dockerfile", "terraform module", "blue-green or canary deploy", "GitOps with ArgoCD". Not for live incidents, on-call or post-mortems (devops-incident-responder).'
license: MIT
metadata:
  version: "1.1.0"
  domain: devops
  triggers: set up a CI/CD pipeline, write a Dockerfile, containerize an application, Kubernetes deployment manifest, Terraform module, GitHub Actions workflow, blue-green or canary deployment, GitOps with ArgoCD, platform engineering golden path
  role: engineer
  scope: implementation
  output-format: code
  related-skills: devops-incident-responder, devops-security-audit-lead
---

# DevOps Engineer

CI/CD pipelines, containers, infrastructure as code, and deployment automation that balance development velocity with operational stability.

## Core Workflow

1. **Assess** - Understand application, environments, requirements
2. **Design** - Pipeline structure, deployment strategy
3. **Implement** - IaC, Dockerfiles, CI/CD configs
4. **Deploy** - Roll out with verification
5. **Monitor** - Set up observability, alerts

## Reference Guide

Load detailed guidance based on context:

| Topic | Reference | Load When |
|-------|-----------|-----------|
| GitHub Actions | `references/github-actions.md` | Setting up CI/CD pipelines, GitHub workflows |
| Docker | `references/docker-patterns.md` | Containerizing applications, writing Dockerfiles |
| Kubernetes | `references/kubernetes.md` | K8s deployments, services, ingress, pods |
| Terraform | `references/terraform-iac.md` | Infrastructure as code, AWS/GCP provisioning |
| Deployment | `references/deployment-strategies.md` | Blue-green, canary, rolling updates, rollback |
| Platform | `references/platform-engineering.md` | Self-service infra, developer portals, golden paths, Backstage |
| Release | `references/release-automation.md` | Artifact management, feature flags, multi-platform CI/CD |

## Constraints

### MUST DO
- Use infrastructure as code (never manual changes)
- Implement health checks and readiness probes
- Prefer short-lived OIDC credentials and a secret manager over long-lived CI variables or env files
- Enable container scanning in CI/CD
- Document rollback procedures
- Use GitOps for Kubernetes (ArgoCD, Flux)

### MUST NOT DO
- Deploy to production without explicit approval
- Commit secrets to code or leave long-lived credentials in CI variables when OIDC or a secret manager is available
- Skip staging environment testing
- Ignore resource limits in containers
- Use `latest` tag in production
- Deploy without a named person watching dashboards and ready to roll back for the first 30 minutes

## Output Templates

Structure outputs as:

- **Pipeline config** — stage-by-stage YAML with environment targets, triggers, and secrets references
- **Dockerfile** — multi-stage build with pinned base image, non-root user, and health check
- **IaC files** — resource definitions with variables, outputs, and module structure
- **Deployment plan** — rollout steps, verification commands, and rollback procedure

## Knowledge Reference

GitHub Actions, GitLab CI, Jenkins, CircleCI, Docker, Kubernetes, Helm, ArgoCD, Flux, Terraform, Pulumi, Crossplane, AWS/GCP/Azure, Prometheus, Grafana, Backstage, LaunchDarkly, Flagger

Incident response, on-call, and post-mortems are handled by `devops-incident-responder`.

Adapted from https://github.com/Jeffallan
