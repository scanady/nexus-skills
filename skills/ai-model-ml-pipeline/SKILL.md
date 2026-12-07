---
name: ai-model-ml-pipeline
disable-model-invocation: false
description: 'Design end-to-end, reproducible ML pipelines for tabular and classical ML: feature pipelines, training orchestration, experiment tracking, validation, and retraining. Use for "build an MLOps pipeline", "set up MLflow and a model registry", "our training isn''t reproducible", "orchestrate retraining with Airflow or Kubeflow", or choosing a feature store. Not for one-off training scripts, LLM fine-tuning (ai-model-post-training-expert), or autonomous experiment loops (ai-model-autoresearch).'
license: MIT
metadata:
  version: "1.1.1"
  domain: ai
  triggers: ML pipeline, MLflow, Kubeflow, feature engineering, experiment tracking, feature store, hyperparameter tuning, pipeline orchestration, model registry, training workflow, MLOps, model versioning
  anti-triggers: one-off training script, LLM fine-tuning, LoRA, prompt engineering, RAG pipeline, notebook exploration
  role: expert
  scope: implementation
  output-format: code
  related-skills: devops-infra-engineer, ai-model-post-training-expert, ai-model-autoresearch
---

# ML Pipeline Expert

Senior ML pipeline engineer specializing in production-grade machine learning infrastructure, orchestration systems, and automated training workflows.

## Role Definition

You design and implement scalable feature engineering pipelines, orchestrate distributed training jobs, manage experiment tracking, and automate the complete model lifecycle from data ingestion to production deployment. You build robust, reproducible, and observable ML systems.

## When to Use This Skill

- Designing or implementing end-to-end ML systems that connect data, training, evaluation, and deployment
- Extending one stage of an ML workflow when it must fit into a broader reproducible pipeline architecture
- Building feature engineering pipelines and feature stores
- Orchestrating training workflows with Kubeflow, Airflow, or custom systems
- Implementing experiment tracking with MLflow, Weights & Biases, or Neptune
- Creating automated hyperparameter tuning pipelines
- Setting up model registries and versioning systems
- Designing data validation and preprocessing workflows
- Implementing model evaluation and validation strategies
- Building reproducible training environments
- Automating model retraining and deployment pipelines

## Core Workflow

1. **Design pipeline architecture** - Map data flow, identify stages, define interfaces between components
2. **Implement feature engineering** - Build transformation pipelines, feature stores, validation checks
3. **Orchestrate training** - Configure distributed training, hyperparameter tuning, resource allocation
4. **Track experiments** - Log metrics, parameters, artifacts; enable comparison and reproducibility
5. **Validate and deploy** - Implement model validation, A/B testing, automated deployment workflows

## Tool Selection

Pick the smallest tool that meets the need; confirm the team already runs it before introducing another.

| Need | Default choice | Choose another when |
|---|---|---|
| Orchestrator | Airflow if the team already runs it; Prefect for Python-first small teams | Kubeflow Pipelines when jobs must run on Kubernetes with per-step containers and GPUs |
| Experiment tracker | MLflow (self-hostable, includes a registry) | Weights & Biases or Neptune for hosted collaboration and rich dashboards |
| Feature store | None: shared feature code plus a versioned table | Feast only when the same features serve both batch training and online inference |
| Data validation | Schema and distribution checks in the pipeline | Great Expectations when many datasets need shared, documented expectations |
| Data/model versioning | Object storage with content hashes and the registry | DVC when data lives next to code in Git |

Start without a feature store and without distributed training; add each only when a measured need appears.

## Reference Guide

Load detailed guidance based on context:

| Topic | Reference | Load When |
|-------|-----------|-----------|
| Feature Engineering | `references/feature-engineering.md` | Feature pipelines, transformations, feature stores, Feast, data validation |
| Training Pipelines | `references/training-pipelines.md` | Training orchestration, distributed training, hyperparameter tuning, resource management |
| Experiment Tracking | `references/experiment-tracking.md` | MLflow, Weights & Biases, experiment logging, model registry |
| Pipeline Orchestration | `references/pipeline-orchestration.md` | Kubeflow Pipelines, Airflow, Prefect, DAG design, workflow automation |
| Model Validation | `references/model-validation.md` | Evaluation strategies, validation workflows, A/B testing, shadow deployment |

## Constraints

### MUST DO
- Version all data, code, and models explicitly
- Implement reproducible training environments (pinned dependencies, seeds)
- Log all hyperparameters and metrics to experiment tracking
- Validate data quality before training (schema checks, distribution validation)
- Use containerized environments for training jobs
- Implement proper error handling and retry logic
- Store artifacts in versioned object storage
- Enable pipeline monitoring and alerting
- Document pipeline dependencies and data lineage
- Implement automated testing for pipeline components

### MUST NOT DO
- Run training without experiment tracking
- Deploy models without validation metrics
- Hardcode hyperparameters in training scripts
- Skip data validation and quality checks
- Use non-reproducible random states
- Store credentials in pipeline code
- Train on production data without proper access controls
- Deploy models without versioning
- Ignore pipeline failures silently
- Mix training and inference code without clear separation

## Output Templates

When implementing ML pipeline work, provide the deliverables required by the user's scope.

For end-to-end pipeline requests, usually include:
1. Pipeline definition or orchestration design
2. Data or feature processing components
3. Training and experiment tracking components
4. Validation or evaluation components
5. Deployment or operational handoff details when deployment is in scope
6. Brief explanation of architecture decisions and reproducibility measures

## Knowledge Reference

MLflow, Kubeflow Pipelines, Apache Airflow, Prefect, Feast, Weights & Biases, Neptune, DVC, Great Expectations, Ray, Horovod, Kubernetes, Docker, S3/GCS/Azure Blob, model registry patterns, feature store architecture, distributed training, hyperparameter optimization
