# Low-Risk Workflow Example

## Scenario summary
An internal policy drafting assistant used by an enablement team to summarise internal documentation and prepare draft edits for human review.

## Workflow name
Internal policy drafting assistant

## Business function
Internal enablement

## Description
Summarises internal policy updates and drafts suggested knowledge-base edits for an internal enablement team. The workflow does not publish content automatically, does not trigger downstream systems, retains full audit logs, and always routes final changes to a human reviewer before publication.

## Why this is low risk
- Internal-facing use case
- No autonomous production action
- Mandatory human review before use
- Full audit logging
- Reversible outcome if a draft is wrong

## Inputs
- Internal process notes
- Existing internal wiki content
- Policy change summaries

## Tools
- Internal wiki search

## Autonomous actions
No

## Human approval
Yes

## Production impact
Internal only

## Decision reversibility
Reversible

## Regulated data
None

## Audit logging
Full

## Fallback available
Yes

## Expected risk posture
Low. The workflow stays internal, actions are reversible, review is mandatory, and logging is strong.
