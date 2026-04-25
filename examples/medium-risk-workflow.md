# Medium-Risk Workflow Example

## Workflow name
Support ticket response assistant

## Business function
Operations

## Description
Reviews inbound support tickets, drafts a suggested response, classifies urgency, and routes high-priority tickets into Slack for the operations team. Humans review before sending final responses.

## Inputs
- Customer issue summaries
- Ticket metadata

## Tools
- Zendesk
- Slack

## Autonomous actions
No

## Human approval
Partial

## Expected risk posture
Medium. Customer data, routing logic, and partial human review create operational and auditability concerns.
