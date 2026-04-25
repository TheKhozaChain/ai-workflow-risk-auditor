# Demo Script - AI Workflow Risk Auditor

Use this for a short 3–5 minute walkthrough.

## 30-second opening
"This is a deterministic AI workflow risk screening tool for enterprise rollout decisions. The point is not to pretend we already have a full governance platform. The point is to show how workflow controls, approval paths, auditability, reversibility, and deployment gates can be turned into a concrete applied AI product artifact."

## Suggested walkthrough order
1. Default medium-risk scenario
2. Low-risk scenario
3. High-risk hard-stop scenario
4. Vague-input low-confidence scenario

## Walkthrough script

### 1. Start on the default scenario
What to do:
- Open the app
- Point to the summary panel
- Point to confidence and evidence

What to say:
- "The app takes a workflow description plus a small number of structured control inputs."
- "It produces deterministic category scores, a recommendation, confidence, and explicit evidence for why something was flagged."
- "This keeps the logic inspectable rather than hiding behind model output."

### 2. Show the low-risk scenario
What to emphasize:
- internal use case
- no autonomous action
- human review
- full audit logging
- reversible workflow

What to say:
- "This is the kind of workflow that should remain low risk: internal, bounded, reversible, and human-reviewed."
- "The app should not invent customer-data exposure when the description explicitly says it does not access customer data."
- "That matters because false positives erode trust in governance tools."

### 3. Show the high-risk hard-stop scenario
What to emphasize:
- sensitive / regulated data
- autonomous action
- customer or financial impact
- hard-to-reverse outcome
- no approval or audit logging

What to say:
- "This is where hard-stop deployment gates matter."
- "Even if you averaged category scores differently, the control pattern itself is not rollout-ready."
- "The artifact is trying to show enterprise judgment: some workflows should be blocked, not merely scored."

### 4. Show the vague-input scenario
What to emphasize:
- short generic description
- low confidence
- provisional result

What to say:
- "Confidence here is about input quality, not risk severity."
- "If the workflow description is vague, the tool should say so explicitly rather than acting overly certain."
- "That is an important product behavior for AI governance tooling."

## Closing framing
Good closing line:

"The value of this proof-of-work is not that it solves enterprise AI governance end-to-end. It shows how to turn enterprise control thinking into a concrete, scoped product artifact that is deterministic, explainable, and demoable."

## Questions you should be ready for
- Why deterministic first instead of an LLM?
- How would you calibrate the rules with real stakeholders?
- What would need to change before this could support real deployment decisions?
- Which parts belong in product logic vs policy/configuration later?
- How would you evolve confidence and gating if this became a real internal tool?
