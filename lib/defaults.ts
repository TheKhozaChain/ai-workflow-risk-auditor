import { assessWorkflowRisk } from "@/lib/scoring";
import { WorkflowInput } from "@/lib/types";

export const defaultWorkflowInput: WorkflowInput = {
  workflowName: "Ticket triage assistant",
  workflowDescription:
    "Reviews inbound support tickets, drafts suggested responses, and routes high-priority items to the operations team.",
  businessFunction: "Operations",
  dataSensitivity: "medium",
  externalToolsUsed: "Zendesk, Slack",
  autonomousActions: "no",
  humanApproval: "partial",
};

export const defaultAssessment = assessWorkflowRisk(defaultWorkflowInput);
