# AI Workflow Risk Auditor

A deterministic proof-of-work app for screening enterprise AI workflow ideas before deployment.

## Why this repo exists
This project is designed as a presentable proof-of-work artifact for applied AI systems, AI workflow automation, and enterprise AI enablement roles.

The goal is to show practical judgment about:
- where AI workflows create real operational risk
- how control gaps should block rollout
- how to scope a focused MVP without pretending it is already a production governance platform

## What the app does
A user describes an AI workflow, selects a set of enterprise-relevant operating characteristics, and receives a deterministic assessment covering:
- overall recommendation
- category-level risk scores
- hard-stop deployment gates
- confidence based on input quality
- evidence for why each category was flagged
- required controls before rollout

The app is intentionally constrained:
- Next.js + TypeScript
- single-page UI
- deterministic scoring only
- no live LLM calls
- no auth, database, or external integrations

## What this demonstrates
This repo is meant to demonstrate:
- enterprise systems thinking for AI workflow rollout decisions
- control-oriented product framing rather than generic AI enthusiasm
- deterministic rule design before adding model-based reasoning
- ability to translate governance concerns into a focused product artifact
- judgment about hard stops, confidence, auditability, and operational fallback
- disciplined scoping: building enough to be credible without overengineering

## Current feature set
The current build includes:
- a single-page interface for entering workflow details
- deterministic scoring across six risk categories
- hard-stop gating conditions for clearly unsafe rollout patterns
- confidence scoring with rationale and warnings
- evidence bullets for each category
- top concerns and required controls
- low / medium / high example scenarios

## Risk categories
The deterministic scoring model covers:
- Data / Privacy Risk
- Operational Risk
- Autonomy / Decision Risk
- Auditability Risk
- Security / Tooling Risk
- Governance / Compliance Risk

## Example scenarios
The repo includes three example workflow briefs in `examples/`:
- `examples/low-risk-workflow.md`
- `examples/medium-risk-workflow.md`
- `examples/high-risk-workflow.md`

These are written to support both product walkthroughs and interview/demo narration.

## Local development
```bash
cd ~/dev/ai-workflow-risk-auditor
npm install
npm run dev
```

Then open:

```text
http://localhost:3000
```

## Demo resources
For presentation use:
- walkthrough script: `docs/DEMO_SCRIPT.md`
- screenshot checklist: `docs/SCREENSHOTS.md`

## Why deterministic first
This project deliberately starts with deterministic scoring instead of live model calls.

That is a feature, not a missing piece.

For a proof-of-work demo, deterministic logic is useful because it is:
- inspectable
- explainable in an interview
- easy to challenge and refine
- less likely to hide weak thinking behind fluent model output

## Known limitations
This repo is intentionally not:
- a compliance approval engine
- a policy management platform
- a workflow execution system
- a production-grade governance control layer
- an integrated enterprise tool with auth, persistence, and audit backends

Current limitations:
- heuristic scoring only
- no live model calls
- no persistent storage
- no export workflow yet
- no auth or RBAC
- no external integrations
- no deployment hardening

## Deployment options
Do not treat the current build as public-deployment ready yet.

Reasonable future deployment options:
- **Local demo** — simplest and safest for interviews or portfolio walkthroughs
- **Vercel preview deployment** — good for lightweight public demos once dependency/security review is complete
- **Self-hosted internal demo** — appropriate for controlled sharing inside a private environment

Before any public deployment:
- review and upgrade dependencies
- revisit audit findings
- confirm the app framing does not overstate production readiness

## Security note
This prototype is intended for local-only use in its current form.
Current `npm audit` warnings are known dependency advisories in the framework/tooling chain.
Dependencies should be reviewed and upgraded before public deployment.

## Repo structure
```text
app/                  Next.js app router pages and global styles
components/           UI components
docs/                 Demo and screenshot guidance
examples/             Example workflow briefs for low/medium/high scenarios
lib/                  Typed models, defaults, and deterministic scoring
README.md             Main repo story and setup
```

## Suggested 3–5 minute demo flow
1. Open the app with the default scenario loaded
2. Show the risk summary, confidence, and evidence structure
3. Walk through the low-risk example to show bounded internal use
4. Walk through the high-risk example to show hard-stop gates
5. Show a vague-input example to explain confidence and why underspecified workflows should not be over-trusted
6. Close by explaining why deterministic-first is appropriate for a governance-oriented proof-of-work

## Future directions
Potential future extensions, if this project were taken further:
- JSON/Markdown export
- server-side scoring endpoint
- richer rule packs or policy templates
- scenario presets in the UI
- carefully bounded model-assisted rationale generation with deterministic guardrails

Not included today:
- live decisioning
- production workflow execution
- auth
- persistence
- external system integration
