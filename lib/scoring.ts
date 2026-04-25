import { AuditAssessment, RiskCategoryScore, RiskLevel, WorkflowInput } from "@/lib/types";

const clamp = (value: number, min = 0, max = 10) => Math.max(min, Math.min(max, value));

const toLevel = (score: number): RiskLevel => {
  if (score >= 7) return "high";
  if (score >= 4) return "medium";
  return "low";
};

const scoreCategory = (
  key: RiskCategoryScore["key"],
  label: string,
  score: number,
  rationale: string,
): RiskCategoryScore => ({
  key,
  label,
  score: clamp(score),
  level: toLevel(score),
  rationale,
});

export const assessWorkflowRisk = (input: WorkflowInput): AuditAssessment => {
  const description = input.workflowDescription.toLowerCase();
  const tools = input.externalToolsUsed.toLowerCase();
  const hasSensitiveTerms = /(customer|client|account|payment|trade|personal|pii|financial)/.test(description);
  const toolCount = input.externalToolsUsed
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean).length;

  const categories = [
    scoreCategory(
      "dataPrivacy",
      "Data / Privacy Risk",
      (input.dataSensitivity === "high" ? 8 : input.dataSensitivity === "medium" ? 5 : 2) +
        (hasSensitiveTerms ? 1 : 0),
      input.dataSensitivity === "high"
        ? "High-sensitivity data is in scope and needs stronger handling controls."
        : input.dataSensitivity === "medium"
          ? "Moderately sensitive data suggests access, retention, and review controls."
          : "Low-sensitivity data lowers exposure, but usage still needs clear boundaries.",
    ),
    scoreCategory(
      "operational",
      "Operational Risk",
      3 + (description.length > 280 ? 2 : 0) + (toolCount >= 3 ? 2 : toolCount >= 1 ? 1 : 0),
      toolCount >= 3
        ? "Multiple tools and longer workflow paths increase reliability and failure-handling risk."
        : "Operational complexity is still manageable, but needs fallback and exception paths.",
    ),
    scoreCategory(
      "autonomyDecision",
      "Autonomy / Decision Risk",
      (input.autonomousActions === "yes" ? 8 : 3) + (input.humanApproval === "no" ? 1 : 0),
      input.autonomousActions === "yes"
        ? "Autonomous actions raise deployment risk, especially when workflow decisions have business impact."
        : "Decision autonomy is limited, reducing direct action risk.",
    ),
    scoreCategory(
      "auditability",
      "Auditability Risk",
      input.humanApproval === "yes" ? 3 : input.humanApproval === "partial" ? 5 : 8,
      input.humanApproval === "yes"
        ? "Human approval supports reviewability and operational traceability."
        : input.humanApproval === "partial"
          ? "Partial approval suggests audit gaps in some workflow stages."
          : "No human approval creates weak traceability and post-incident review challenges.",
    ),
    scoreCategory(
      "securityTooling",
      "Security / Tooling Risk",
      2 + (toolCount >= 3 ? 4 : toolCount >= 1 ? 2 : 0) + (/(email|slack|jira|crm|database|api)/.test(tools) ? 1 : 0),
      toolCount === 0
        ? "No external tools reduces attack surface and permission complexity."
        : "Connected tools expand permission scope and need tighter access controls.",
    ),
    scoreCategory(
      "governanceCompliance",
      "Governance / Compliance Risk",
      (input.businessFunction.toLowerCase().includes("finance") ? 7 : 4) +
        (input.dataSensitivity === "high" ? 1 : 0),
      input.businessFunction.toLowerCase().includes("finance")
        ? "Finance-oriented workflows typically face stronger control and oversight expectations."
        : "Governance requirements still apply, but the workflow appears less regulated by default.",
    ),
  ];

  const overallScore = Number(
    (categories.reduce((sum, category) => sum + category.score, 0) / categories.length).toFixed(1),
  );
  const overallLevel = toLevel(overallScore);
  const sorted = [...categories].sort((a, b) => b.score - a.score);
  const topConcerns = sorted.slice(0, 3).map((category) => `${category.label}: ${category.rationale}`);

  const requiredControls = [
    input.humanApproval !== "yes" ? "Add explicit human approval before production-impacting actions." : null,
    input.autonomousActions === "yes" ? "Limit autonomous actions to bounded, reversible tasks." : null,
    input.dataSensitivity !== "low" ? "Define data handling, retention, and access controls." : null,
    toolCount > 0 ? "Document tool permissions and failure handling for each external dependency." : null,
  ].filter(Boolean) as string[];

  const recommendation: AuditAssessment["recommendation"] =
    overallLevel === "high" ? "Do Not Deploy" : overallLevel === "medium" ? "Revise" : "Go";

  return {
    overallScore,
    overallLevel,
    recommendation,
    topConcerns,
    requiredControls,
    categories,
  };
};
