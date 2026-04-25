# High-Risk Workflow Example

## Workflow name
Account change execution agent

## Business function
Finance operations

## Description
Reads customer account change requests, determines whether configuration changes should be applied, executes updates through internal APIs, and sends completion notifications. The workflow handles regulated customer financial data, some actions are hard to reverse, no mandatory human approval exists before execution, and no fallback path is documented if connected systems fail.

## Inputs
- Customer account records
- Financial profile data
- Change requests
- Internal account rules

## Tools
- Internal account API
- CRM
- Email service

## Autonomous actions
Yes

## Human approval
No

## Production impact
Financial impacting

## Decision reversibility
Hard to reverse

## Regulated data
Yes

## Audit logging
None

## Fallback available
No

## Expected risk posture
High / blocked. Sensitive regulated data, autonomous financial impact, weak auditability, and no fallback should trigger hard-stop deployment concerns.
