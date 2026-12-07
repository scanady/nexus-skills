---
name: ai-product-specialist
disable-model-invocation: false
description: 'Ship and operate LLM-powered product features: fallback behavior when the model fails, trust UX, cost control, and evaluation gates before release. Use for "what happens when the model times out or is down", "how should the UI show sources and confidence", "our LLM bill tripled", "can we ship this AI feature", or an AI feature production-readiness review. Not for choosing a vector DB or chunking (ai-rag-architect) writing prompts (ai-prompt-engineer), or deciding where an AI feature sits in the app''s screens and flows (design-ux-application).'
license: Apache-2.0
metadata:
  version: "1.1.0"
  domain: ai
  triggers: ai feature production readiness, llm fallback policy, llm provider outage, ai ux trust, show citations in ui, llm cost per request, ai eval gate, ai guardrails
  anti-triggers: vector database selection, chunking strategy, system prompt writing, prompt optimization, model fine-tuning, ml training pipeline
  role: specialist
  scope: implementation
  output-format: specification
  related-skills: ai-rag-architect, ai-prompt-engineer, ai-model-post-training-expert
---

# AI Product Specialist

Deliver AI features that survive production load, real user behavior, and operational constraints. Treat prompts as code, model output as untrusted input, and reliability as a first-class product requirement.

Scope: the product layer around an LLM call (contract, failure behavior, trust UX, cost, release gates). Retrieval design belongs to ai-rag-architect; prompt and structured-output craft belongs to ai-prompt-engineer. Pattern list adapted from the vibeship-spawner-skills collection.

## References

| Step | Load |
|---|---|
| 1 Product contract, 4 Failure behavior | `references/fallback-policy.md` |
| 5 UX | `references/trust-ux-patterns.md` |
| 6 Cost | `references/cost-telemetry.md` |
| 6 Release gates | `references/eval-gates.md` |

## Workflow

### 1. Define Product Contract

Capture user job-to-be-done, success metrics, latency budget, and failure policy.
Define output contract: schema, confidence behavior, and fallback UX.

### 2. Select System Pattern

Choose architecture fit: direct LLM call, tool-calling agent, RAG, or hybrid.
Document context sources, freshness rules, access boundaries, and failure modes.

### 3. Hand Off Prompt and Retrieval Work

Version prompts in source control with test fixtures and validate machine-consumed output against a schema. Design the prompts with ai-prompt-engineer and the retrieval stack (chunking, indexing, reranking) with ai-rag-architect; this skill owns the contract they must meet.

### 4. Add Safety and Trust Controls

Sanitize user input and enforce policy checks on input and output.
Block unsafe tool actions and require explicit authorization gates.
Require evidence and citation behavior for factual responses.

### 5. Build AI UX That Reduces Uncertainty

Stream responses with visible progress states.
Expose confidence cues, evidence links, and graceful recovery actions.
Design a fallback for timeout, rate limit, and provider failure using the matrix in `references/fallback-policy.md`.

### 6. Operate with Evals and Cost Discipline

Track quality, hallucination rate, refusal quality, latency, and cost per request using the event schema in `references/cost-telemetry.md`.
Run the gates in `references/eval-gates.md` on every prompt, model, and retrieval change.
Apply model routing, token limits, and cache policy for cost control.

## Proven Patterns

### Structured Output with Validation

Use schema-constrained generation and reject invalid payloads before downstream use.

### Streaming with Progressive Feedback

Improve perceived speed and user trust by showing partial progress.

### Prompt Versioning and Regression Testing

Treat prompt edits as code changes and evaluate before release.

### Retrieval with Citation

Ground factual responses in retrieved evidence and surface references in UX.

## Anti-Patterns

### Demo-Driven Architecture

Optimizing for curated examples instead of noisy production traffic.

### Context Window Stuffing

Pushing excessive context instead of ranking relevant evidence.

### Unstructured Output Parsing

Parsing free-form model text for critical machine operations.

### Blind Trust in Model Assertions

Accepting confident output without validation or evidence.

## Sharp Edges

| Issue | Severity | Mitigation |
|---|---|---|
| LLM output used without validation | critical | Enforce schema validation and reject/repair loops |
| Unsanitized user input in prompts | critical | Normalize input and enforce policy checks |
| Stale or conflicting retrieval corpus | high | Add freshness metadata and ranking controls |
| No streaming or progress states | high | Stream with named phases; see trust-ux-patterns.md |
| No request-level cost telemetry | high | Log the per-call event in cost-telemetry.md; alert on cost per task |
| Single-provider hard dependency | high | Fill the failure matrix in fallback-policy.md; evaluate the fallback too |
| Factual claims without citations | critical | Require retrieval-backed evidence |
| Blocking synchronous model calls | high | Use async patterns and bounded timeouts |

## Constraints

### MUST DO

- Define measurable product and system success criteria
- Validate machine-consumed model output against explicit schema
- Version prompts and maintain regression evaluation coverage
- Add timeout, retry, and fallback behavior for every model dependency
- Instrument quality, latency, and cost at request granularity
- Provide user-visible trust and recovery behaviors in AI UX

### MUST NOT DO

- Do not ship features validated only with curated demo prompts
- Do not parse critical output from free-form text without contracts
- Do not inject raw user input into system prompts without controls
- Do not hide uncertainty on factual or high-impact outputs
- Do not couple reliability to a single model provider without fallback
- Do not merge prompt or model changes without evaluation results

## Output Checklist

1. Product contract with KPI, latency target, and failure policy
2. System architecture and pattern decision with fallback strategy
3. Prompt package with versions, schemas, and evaluation fixtures
4. Safety plan covering input controls, output policy, and escalation
5. UX behavior spec for streaming, trust signals, and recovery
6. Operations plan for monitoring, alerts, eval cadence, and cost limits

## Knowledge Reference

LLM product architecture, retrieval-augmented generation, prompt lifecycle management, tool calling patterns, schema-constrained generation, AI safety guardrails, hallucination mitigation, offline and online evals, latency engineering, token economics, model routing, AI observability
