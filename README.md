# AI Workflow Risk Auditor

**Subtitle:** A lightweight risk review tool for enterprise AI workflows before production rollout.

## What this project is
AI Workflow Risk Auditor is a proof-of-work app for screening enterprise AI workflow ideas before deployment. A user describes a workflow, selects key operating characteristics, and receives a deterministic risk assessment across enterprise control areas.

The app is intentionally constrained:
- Next.js + TypeScript
- single-page interface
- typed workflow input model
- deterministic scoring only
- no live LLM calls
- no auth, database, or integrations

## Why this exists
This project is designed as visible proof-of-work for a transition from senior financial systems / Murex consulting into:
- applied AI systems
- AI workflow automation
- agentic systems
- enterprise AI enablement

The point is to show practical enterprise AI judgment, not generic AI enthusiasm.

## Day 2 focus
Day 2 makes the scoring framework more credible for enterprise proof-of-work demos by adding:
- richer workflow control inputs
- per-category deterministic scoring functions
- hard-stop deployment gates
- assessment confidence based on input quality
- clearer evidence for why risks were flagged
- more realistic low / medium / high workflow examples

This is still a prototype, not a production governance engine.

## Current scope
The current build includes:
- a single-page UI for entering workflow details
- deterministic scoring across six risk categories
- hard-stop gating conditions for clearly unsafe deployment patterns
- confidence scoring with rationale and warnings
- evidence bullets for each category
- top concerns and required controls
- example workflow scenarios

## Risk categories
The current scoring model covers:
- Data / Privacy Risk
- Operational Risk
- Autonomy / Decision Risk
- Auditability Risk
- Security / Tooling Risk
- Governance / Compliance Risk

## Product framing for interviews
This project is useful in interviews because it demonstrates:
- enterprise systems thinking
- control-oriented AI design
- workflow risk analysis
- ability to scope a focused applied AI tool
- practical judgment about what should be excluded from an MVP

## What is deliberately excluded
To keep the proof-of-work tight and credible, the current build excludes:
- live model calls
- policy engines
- auth and RBAC
- database storage
- external integrations
- remediation workflows
- production compliance claims

## Security note
This prototype is intended for local-only use.
Current `npm audit` warnings are known dependency advisories in the framework/tooling chain.
Do not treat this build as ready for public deployment until dependencies are reviewed and upgraded appropriately.

## Repo structure
```text
app/                  Next.js app router pages and global styles
components/           UI components
lib/                  typed models, defaults, and deterministic scoring
examples/             sample workflows for low/medium/high risk cases
README.md             project explanation and demo framing
```

## Local development
When you want to run it locally:
```bash
cd ~/dev/ai-workflow-risk-auditor
npm install
npm run dev
```

Then open:
```text
http://localhost:3000
```

## Suggested demo flow
1. Open the app with the default workflow loaded
2. Run the deterministic audit
3. Review the hard-stop gates, confidence, and evidence per category
4. Compare against the examples in `/examples`
5. Explain how the deterministic rule set could later evolve without pretending it is already a policy engine

## Possible next steps later
Potential future extensions:
- API route for server-side scoring
- JSON/Markdown export
- richer rule libraries or policy packs
- scenario presets
- LLM-assisted rationale generation with deterministic guardrails

Not yet:
- live decisioning
- workflow execution
- auth
- data persistence
- external system integration
