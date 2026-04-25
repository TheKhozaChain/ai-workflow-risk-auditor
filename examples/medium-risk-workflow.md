# Medium-Risk Workflow Example

## Workflow name
Support ticket triage and routing assistant

## Business function
Operations

## Description
Reviews inbound support tickets, classifies urgency, drafts suggested responses, and routes higher-priority cases into Slack for the operations team. Humans approve customer-facing replies before sending, but some routing happens automatically and audit logging only covers part of the workflow.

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
Medium. Customer data, partial approval, incomplete logging, and partial fallback paths create a believable enterprise review case.
