# AI Workflow Risk Auditor

**Subtitle:** A lightweight risk review tool for enterprise AI workflows before production rollout.

## What this project is
AI Workflow Risk Auditor is a small proof-of-work app for reviewing enterprise AI workflow ideas before deployment. A user describes a workflow, selects a few operating characteristics, and receives a deterministic risk assessment across key enterprise control areas.

This is intentionally a Day 1 skeleton:
- Next.js + TypeScript
- single-page interface
- typed workflow input model
- deterministic scoring only
- no live LLM call yet
- no auth, database, or integrations

## Why this exists
This project is designed as visible proof-of-work for a transition from senior financial systems / Murex consulting into:
- applied AI systems
- AI workflow automation
- agentic systems
- enterprise AI enablement

The point is to show practical enterprise AI judgment, not generic AI enthusiasm.

## MVP scope for Day 1
The current build includes:
- a single-page UI for entering workflow details
- deterministic scoring across six risk categories
- overall recommendation output: Go / Revise / Do Not Deploy
- top concerns and required controls
- example workflow scenarios

## Risk categories
The Day 1 scoring model covers:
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
To keep the proof-of-work tight and credible, Day 1 excludes:
- live model calls
- policy engines
- auth and RBAC
- database storage
- external integrations
- remediation workflows
- production compliance claims

## Security note
This Day 1 prototype is intended for local-only use.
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
This repo includes the project files but does not assume dependencies are installed yet.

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
3. Review the category-by-category risk output
4. Compare against the examples in `/examples`
5. Explain how this could evolve later with richer controls or LLM-assisted reasoning

## Next steps after Day 1
Potential Day 2/3 extensions:
- API route for server-side scoring
- JSON/Markdown export
- richer scoring rules
- scenario presets
- LLM-assisted rationale generation with deterministic guardrails
