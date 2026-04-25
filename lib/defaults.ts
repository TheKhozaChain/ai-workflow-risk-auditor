import { assessWorkflowRisk } from "@/lib/scoring";
import { WorkflowInput } from "@/lib/types";

export const defaultWorkflowInput: WorkflowInput = {
  workflowName: "Ticket triage assistant",
  workflowDescription:
    "Reviews inbound support tickets, classifies urgency, drafts suggested responses, and routes higher-priority items to the operations team through Zendesk and Slack. Human reviewers approve customer-facing responses before they are sent, audit logs are retained, and manual fallback routing exists when automation is unavailable.",
  businessFunction: "Operations",
  dataSensitivity: "medium",
  externalToolsUsed: "Zendesk, Slack",
  autonomousActions: "no",
  humanApproval: "partial",
  productionImpact: "customer-impacting",
  decisionReversibility: "partially-reversible",
  regulatedData: "possible",
  auditLogging: "partial",
  fallbackAvailable: "partial",
};

export const defaultAssessment = assessWorkflowRisk(defaultWorkflowInput);
