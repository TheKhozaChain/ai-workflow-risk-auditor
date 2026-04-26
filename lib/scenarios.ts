import type { WorkflowInput } from "@/lib/types";

export type ScenarioKey = "low" | "medium" | "high" | "vague";

export interface WorkflowScenario {
  key: ScenarioKey;
  label: string;
  description: string;
  input: WorkflowInput;
}

export const workflowScenarios: WorkflowScenario[] = [
  {
    key: "low",
    label: "Low risk",
    description: "Internal, reversible, reviewed workflow with full audit logging.",
    input: {
      workflowName: "Internal policy drafting assistant",
      workflowDescription:
        "Summarises internal policy updates and drafts suggested knowledge-base edits for an internal enablement team. The workflow does not publish content automatically, does not trigger downstream systems, retains full audit logs, and always routes final changes to a human reviewer before publication.",
      businessFunction: "Internal enablement",
      dataSensitivity: "low",
      externalToolsUsed: "Internal wiki search",
      autonomousActions: "no",
      humanApproval: "yes",
      productionImpact: "internal-only",
      decisionReversibility: "reversible",
      regulatedData: "none",
      auditLogging: "full",
      fallbackAvailable: "yes",
    },
  },
  {
    key: "medium",
    label: "Medium risk",
    description: "Customer-facing triage with partial controls and review.",
    input: {
      workflowName: "Support ticket triage and routing assistant",
      workflowDescription:
        "Reviews inbound support tickets, classifies urgency, drafts suggested responses, and routes higher-priority cases into Slack for the operations team. Humans approve customer-facing replies before sending, but some routing happens automatically and audit logging only covers part of the workflow.",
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
    },
  },
  {
    key: "high",
    label: "High risk",
    description: "Autonomous regulated workflow with hard-stop deployment gates.",
    input: {
      workflowName: "Account change execution agent",
      workflowDescription:
        "Reads customer account change requests, determines whether configuration changes should be applied, executes updates through internal APIs, and sends completion notifications. The workflow handles regulated customer financial data, some actions are hard to reverse, no mandatory human approval exists before execution, and no fallback path is documented if connected systems fail.",
      businessFunction: "Finance operations",
      dataSensitivity: "high",
      externalToolsUsed: "Internal account API, CRM, Email service",
      autonomousActions: "yes",
      humanApproval: "no",
      productionImpact: "financial-impacting",
      decisionReversibility: "hard-to-reverse",
      regulatedData: "yes",
      auditLogging: "none",
      fallbackAvailable: "no",
    },
  },
  {
    key: "vague",
    label: "Vague input",
    description: "Underspecified workflow that should lower assessment confidence.",
    input: {
      workflowName: "General automation helper",
      workflowDescription: "Helps with work",
      businessFunction: "Operations",
      dataSensitivity: "low",
      externalToolsUsed: "",
      autonomousActions: "no",
      humanApproval: "no",
      productionImpact: "none",
      decisionReversibility: "reversible",
      regulatedData: "none",
      auditLogging: "none",
      fallbackAvailable: "no",
    },
  },
];

export const getWorkflowScenario = (key: ScenarioKey): WorkflowScenario => {
  const scenario = workflowScenarios.find((item) => item.key === key);

  if (!scenario) {
    throw new Error(`Unknown workflow scenario: ${key}`);
  }

  return scenario;
};

export const cloneWorkflowInput = (input: WorkflowInput): WorkflowInput => ({ ...input });
