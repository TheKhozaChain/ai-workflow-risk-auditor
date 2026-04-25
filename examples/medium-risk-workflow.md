# Medium-Risk Workflow Example

## Scenario summary
A support triage and routing assistant that works across customer-facing operations but still keeps a human in the loop for final responses.

## Workflow name
Support ticket triage and routing assistant

## Business function
Operations

## Description
Reviews inbound support tickets, classifies urgency, drafts suggested responses, and routes higher-priority cases into Slack for the operations team. Humans approve customer-facing replies before sending, but some routing happens automatically and audit logging only covers part of the workflow.

## Why this is medium risk
- Customer-facing workflow context
- Partial approval rather than full approval
- Partial audit logging
- Partial fallback coverage
- Operational and auditability concerns without a full hard stop

## Inputs
- Customer issue summaries
- Ticket metadata
- Internal routing rules

## Tools
- Zendesk
- Slack

## Autonomous actions
No

## Human approval
Partial

## Production impact
Customer impacting

## Decision reversibility
Partially reversible

## Regulated data
Possible

## Audit logging
Partial

## Fallback available
Partial

## Expected risk posture
Medium. Customer data exposure, partial approval, incomplete logging, and partial fallback paths create a realistic enterprise review case.
