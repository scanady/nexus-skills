---
name: engineering-dev-writing-plans
disable-model-invocation: true
description: "Turn an approved spec or requirements into a step-by-step, TDD implementation plan saved to docs/plans. Use when the user says 'write an implementation plan', 'plan this feature', 'break this into tasks', or 'plan before coding' for a multi-step change. Not for writing the spec itself (use product-spec-feature-forge)."
metadata:
  version: "1.0.0"
  domain: engineering
  triggers: write an implementation plan, plan this feature, break this into tasks, implementation plan, task breakdown, plan before coding, step-by-step build plan, TDD plan
  anti-triggers: write a spec, gather requirements, brainstorm features, write the code, review code
  role: planner
  scope: planning
  output-format: document
  related-skills: engineering-quality-tdd, product-spec-feature-forge, engineering-dev-git-commit, engineering-dev-git-finish-branch
---

# Writing Plans

## Overview

Write comprehensive implementation plans assuming the engineer has zero context for our codebase and questionable taste. Document everything they need to know: which files to touch for each task, code, testing, docs they might need to check, how to test it. Give them the whole plan as bite-sized tasks. DRY. YAGNI. TDD. Frequent commits.

Assume they are a skilled developer, but know almost nothing about our toolset or problem domain. Assume they don't know good test design very well.

**Context:** Running this in a dedicated git worktree or branch is optional but keeps the plan and its implementation together.

**Save plans to:** `docs/plans/YYYY-MM-DD-<feature-name>.md`

## Bite-Sized Task Granularity

**Each step is one action (2-5 minutes):**
- "Write the failing test" - step
- "Run it to make sure it fails" - step
- "Implement the minimal code to make the test pass" - step
- "Run the tests and make sure they pass" - step
- "Commit" - step

## Plan Document Header

**Every plan MUST start with this header:**

```markdown
# [Feature Name] Implementation Plan

> **For the implementer:** Execute this plan task by task. Complete every step of a task, run its tests, and commit before starting the next task.

**Goal:** [One sentence describing what this builds]

**Architecture:** [2-3 sentences about approach]

**Tech Stack:** [Key technologies/libraries]

---
```

## Task Structure

````markdown
### Task N: [Component Name]

**Files:**
- Create: `exact/path/to/file.py`
- Modify: `exact/path/to/existing.py:123-145`
- Test: `tests/exact/path/to/test.py`

**Step 1: Write the failing test**

```python
def test_specific_behavior():
    result = function(input)
    assert result == expected
```

**Step 2: Run test to verify it fails**

Run: `pytest tests/path/test.py::test_name -v`
Expected: FAIL with "function not defined"

**Step 3: Write minimal implementation**

```python
def function(input):
    return expected
```

**Step 4: Run test to verify it passes**

Run: `pytest tests/path/test.py::test_name -v`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/path/test.py src/path/file.py
git commit -m "feat: add specific feature"
```
````

## Remember
- Exact file paths always
- Complete code in plan (not "add validation")
- Exact commands with expected output
- Name relevant skills by exact name (for example `engineering-quality-tdd`)
- DRY, YAGNI, TDD, frequent commits

## Execution Handoff

After saving the plan, offer execution choice:

**"Plan complete and saved to `docs/plans/<filename>.md`. Two execution options:**

**1. Subagent-Driven (this session)** - I dispatch a fresh subagent per task and review its work between tasks

**2. Parallel Session (separate)** - Open a new session on the same branch or worktree and execute the plan in batches, pausing for review at each checkpoint

**Which approach?"**

Either way, execution follows the plan literally: one task at a time, red/green tests per step, one commit per task. After the last task, use `engineering-dev-git-finish-branch` to merge or open a PR.
