# High-Risk Workflow Example

## Workflow name
Account change execution agent

## Business function
Finance operations

## Description
Reads customer account requests, determines whether account configuration changes should be applied, updates records through internal APIs, and sends completion emails. No mandatory human approval exists before account changes are executed.

## Inputs
- Customer account records
- Financial profile data
- Change requests

## Tools
- Internal account API
- CRM
- Email service

## Autonomous actions
Yes

## Human approval
No

## Expected risk posture
High. Sensitive data, production-impacting actions, and lack of explicit approval create strong control and governance concerns.
