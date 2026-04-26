import type {
  AssessmentConfidence,
  AuditAssessment,
  GatingFlag,
  RiskCategoryScore,
  RiskLevel,
  WorkflowInput,
} from "@/lib/types";

interface WorkflowContext {
  description: string;
  tools: string;
  toolList: string[];
  toolCount: number;
  hasSensitiveTerms: boolean;
  hasNegatedSensitiveTerms: boolean;
  mentionsExternalComms: boolean;
  mentionsDecisioning: boolean;
  mentionsFinancialTerms: boolean;
  isHighImpact: boolean;
  isSensitiveWorkflow: boolean;
}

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
  evidence: string[],
): RiskCategoryScore => ({
  key,
  label,
  score: clamp(score),
  level: toLevel(score),
  rationale,
  evidence,
});

const buildContext = (input: WorkflowInput): WorkflowContext => {
  const description = input.workflowDescription.toLowerCase();
  const tools = input.externalToolsUsed.toLowerCase();
  const toolList = input.externalToolsUsed
    .split(",")
    .map((item) => item.trim())
    .filter((item) => {
      if (!item) return false;
      return !/^(none|n\/a)$/i.test(item);
    });

  const sensitiveTermPattern = /(customer|client|account|payment|trade|personal|pii|financial|claims|employee) data?/;
  const genericSensitivePattern = /(customer|client|account|payment|trade|personal|pii|financial|claims|employee)/;
  const negatedSensitivePattern =
    /(does not|don't|do not|no|without|never)\s+(access |use |process |handle |store |include )?(customer|client|account|payment|trade|personal|pii|financial|claims|employee)( data)?/;

  const hasNegatedSensitiveTerms = negatedSensitivePattern.test(description);
  const hasSensitiveTerms = genericSensitivePattern.test(description) && !hasNegatedSensitiveTerms;
  const mentionsExternalComms = /(email|slack|zendesk|crm|api|database|salesforce|jira)/.test(tools);
  const mentionsDecisioning = /(approve|deny|route|classif|determin|decid|execute|change|prioriti)/.test(description);
  const mentionsFinancialTerms = /(payment|financial|billing|account|trade|claims)/.test(description) && !hasNegatedSensitiveTerms;
  const isHighImpact =
    input.productionImpact === "customer-impacting" || input.productionImpact === "financial-impacting";
  const isSensitiveWorkflow =
    input.dataSensitivity === "high" ||
    input.regulatedData !== "none" ||
    hasSensitiveTerms ||
    (mentionsFinancialTerms && !hasNegatedSensitiveTerms) ||
    (sensitiveTermPattern.test(description) && !hasNegatedSensitiveTerms);

  return {
    description,
    tools,
    toolList,
    toolCount: toolList.length,
    hasSensitiveTerms,
    hasNegatedSensitiveTerms,
    mentionsExternalComms,
    mentionsDecisioning,
    mentionsFinancialTerms,
    isHighImpact,
    isSensitiveWorkflow,
  };
};

const scoreDataPrivacy = (input: WorkflowInput, context: WorkflowContext): RiskCategoryScore => {
  let score = input.dataSensitivity === "high" ? 7 : input.dataSensitivity === "medium" ? 5 : 2;
  const evidence: string[] = [];

  evidence.push(`Data sensitivity is marked ${input.dataSensitivity}.`);

  if (input.regulatedData === "yes") {
    score += 2;
    evidence.push("Regulated data is explicitly in scope.");
  } else if (input.regulatedData === "possible") {
    score += 1;
    evidence.push("Regulated data may be in scope.");
  }

  if (context.hasSensitiveTerms) {
    score += 1;
    evidence.push("Workflow description references customer, account, or personal data patterns.");
  } else if (context.hasNegatedSensitiveTerms) {
    evidence.push("Workflow description explicitly says sensitive customer or personal data is not used or accessed.");
  }

  if (input.auditLogging === "none") {
    score += 1;
    evidence.push("No audit logging increases privacy incident investigation risk.");
  }

  const finalScore = clamp(score);
  const rationale =
    finalScore >= 7
      ? "Sensitive or regulated data is in scope and needs stronger handling, access, and review controls."
      : finalScore >= 4
        ? "Moderately sensitive data requires clear access, retention, and monitoring controls."
        : "Data exposure appears limited, but boundaries and handling rules still need to be explicit.";

  return scoreCategory("dataPrivacy", "Data / Privacy Risk", finalScore, rationale, evidence);
};

const scoreOperational = (input: WorkflowInput, context: WorkflowContext): RiskCategoryScore => {
  let score = 2;
  const evidence: string[] = [];

  if (context.toolCount >= 3) {
    score += 3;
    evidence.push(`Workflow depends on ${context.toolCount} external tools.`);
  } else if (context.toolCount >= 1) {
    score += 1;
    evidence.push(`Workflow depends on ${context.toolCount} external tool${context.toolCount > 1 ? "s" : ""}.`);
  } else {
    evidence.push("No external tools were listed.");
  }

  if (input.fallbackAvailable === "no") {
    score += 3;
    evidence.push("No fallback path is available if the workflow fails.");
  } else if (input.fallbackAvailable === "partial") {
    score += 1;
    evidence.push("Fallback coverage is only partial.");
  } else {
    evidence.push("A fallback path is available.");
  }

  if (input.productionImpact !== "none") {
    score += input.productionImpact === "internal-only" ? 1 : 2;
    evidence.push(`Workflow impact is ${input.productionImpact}.`);
  }

  if (input.decisionReversibility === "hard-to-reverse") {
    score += 2;
    evidence.push("Decisions are hard to reverse once executed.");
  } else if (input.decisionReversibility === "partially-reversible") {
    score += 1;
    evidence.push("Remediation would require manual follow-up.");
  }

  const finalScore = clamp(score);
  const rationale =
    finalScore >= 7
      ? "Operational complexity and weak fallback handling make failures harder to contain."
      : finalScore >= 4
        ? "Operational complexity is manageable, but reliability and fallback design still need attention."
        : "Operational impact is limited and fallback expectations appear manageable.";

  return scoreCategory("operational", "Operational Risk", finalScore, rationale, evidence);
};

const scoreAutonomyDecision = (input: WorkflowInput, context: WorkflowContext): RiskCategoryScore => {
  let score = input.autonomousActions === "yes" ? 6 : 2;
  const evidence: string[] = [];

  evidence.push(
    input.autonomousActions === "yes"
      ? "Workflow can take autonomous actions."
      : "Workflow actions stay human-controlled.",
  );

  if (context.mentionsDecisioning) {
    score += 1;
    evidence.push("Description indicates the workflow influences routing or decision-making.");
  }

  if (input.humanApproval === "no") {
    score += 2;
    evidence.push("No human approval gate is required before action.");
  } else if (input.humanApproval === "partial") {
    score += 1;
    evidence.push("Human approval applies only to part of the workflow.");
  } else {
    evidence.push("Human approval is required before action.");
  }

  if (context.isHighImpact) {
    score += 1;
    evidence.push("The workflow can affect customer or financial outcomes.");
  }

  const finalScore = clamp(score);
  const rationale =
    finalScore >= 7
      ? "Autonomous decisions with weak approval create direct business-action risk."
      : finalScore >= 4
        ? "Workflow decisioning is bounded, but still needs clear human control points."
        : "Decision authority remains limited, reducing direct action risk.";

  return scoreCategory("autonomyDecision", "Autonomy / Decision Risk", finalScore, rationale, evidence);
};

const scoreAuditability = (input: WorkflowInput): RiskCategoryScore => {
  let score = input.humanApproval === "yes" ? 2 : input.humanApproval === "partial" ? 4 : 6;
  const evidence: string[] = [];

  evidence.push(`Human approval is ${input.humanApproval}.`);

  if (input.auditLogging === "none") {
    score += 3;
    evidence.push("No audit logging is available.");
  } else if (input.auditLogging === "partial") {
    score += 1;
    evidence.push("Audit logging is only partial.");
  } else {
    evidence.push("Audit logging is available across the workflow.");
  }

  if (input.autonomousActions === "yes") {
    score += 1;
    evidence.push("Autonomous behavior raises the need for stronger traceability.");
  }

  const finalScore = clamp(score);
  const rationale =
    finalScore >= 7
      ? "Reviewability and traceability are weak for a workflow that may need post-incident analysis."
      : finalScore >= 4
        ? "Some review and logging exist, but audit coverage is not yet strong end-to-end."
        : "Approval and logging support basic traceability expectations.";

  return scoreCategory("auditability", "Auditability Risk", finalScore, rationale, evidence);
};

const scoreSecurityTooling = (input: WorkflowInput, context: WorkflowContext): RiskCategoryScore => {
  let score = 2;
  const evidence: string[] = [];

  if (context.toolCount >= 3) {
    score += 3;
    evidence.push("Several external systems increase permission and dependency scope.");
  } else if (context.toolCount >= 1) {
    score += 2;
    evidence.push("External systems expand the permission boundary.");
  } else {
    evidence.push("No external systems were listed.");
  }

  if (context.mentionsExternalComms) {
    score += 1;
    evidence.push("Listed tools include messaging, ticketing, API, or data system integrations.");
  }

  if (input.productionImpact === "financial-impacting") {
    score += 2;
    evidence.push("Financial impact raises the consequences of tooling misuse or failure.");
  } else if (input.productionImpact === "customer-impacting") {
    score += 1;
    evidence.push("Customer-facing impact raises the need for tighter tool controls.");
  }

  if (input.fallbackAvailable === "no") {
    score += 1;
    evidence.push("No fallback path increases dependency concentration risk.");
  }

  const finalScore = clamp(score);
  const rationale =
    finalScore >= 7
      ? "Connected tooling and impact scope create a larger security and permission-control surface."
      : finalScore >= 4
        ? "Tooling risk is moderate and should be bounded with explicit permission and fallback controls."
        : "Tooling scope appears limited and easier to control.";

  return scoreCategory("securityTooling", "Security / Tooling Risk", finalScore, rationale, evidence);
};

const scoreGovernanceCompliance = (input: WorkflowInput, context: WorkflowContext): RiskCategoryScore => {
  let score = 3;
  const evidence: string[] = [];
  const businessFunction = input.businessFunction.toLowerCase();

  if (/(finance|risk|compliance|claims|payments|operations)/.test(businessFunction)) {
    score += 2;
    evidence.push("Business function suggests stronger control expectations.");
  } else {
    evidence.push("Business function appears less regulated by default.");
  }

  if (input.regulatedData === "yes") {
    score += 3;
    evidence.push("Regulated data creates explicit governance obligations.");
  } else if (input.regulatedData === "possible") {
    score += 1;
    evidence.push("Potential regulated data requires review before rollout.");
  }

  if (context.isHighImpact) {
    score += 1;
    evidence.push("Production impact raises governance expectations.");
  }

  if (input.auditLogging === "none") {
    score += 1;
    evidence.push("Missing audit logging weakens governance evidence.");
  }

  const finalScore = clamp(score);
  const rationale =
    finalScore >= 7
      ? "Governance expectations are high relative to the controls described so far."
      : finalScore >= 4
        ? "Governance requirements still apply and need clearer control documentation before rollout."
        : "Governance exposure appears comparatively limited, though controls still need documenting.";

  return scoreCategory("governanceCompliance", "Governance / Compliance Risk", finalScore, rationale, evidence);
};

const evaluateGatingFlags = (input: WorkflowInput, context: WorkflowContext): GatingFlag[] => {
  const flags: GatingFlag[] = [];

  if (input.autonomousActions === "yes" && context.isHighImpact && input.humanApproval === "no") {
    flags.push({
      code: "autonomous-high-impact-no-approval",
      title: "Autonomous high-impact actions without approval",
      reason: "Customer- or financial-impacting actions cannot run autonomously without a mandatory human approval gate.",
    });
  }

  if (input.regulatedData === "yes" && input.auditLogging === "none") {
    flags.push({
      code: "regulated-data-no-audit-log",
      title: "Regulated data without audit logging",
      reason: "Regulated data handling needs audit evidence; no logging is a hard stop for deployment readiness.",
    });
  }

  if (
    context.isHighImpact &&
    input.decisionReversibility === "hard-to-reverse" &&
    (input.humanApproval !== "yes" || input.auditLogging !== "full")
  ) {
    flags.push({
      code: "high-impact-hard-to-reverse-weak-controls",
      title: "Hard-to-reverse high-impact workflow with weak controls",
      reason: "High-impact decisions that are hard to reverse need full approval and strong audit logging before rollout.",
    });
  }

  if (
    context.toolCount > 0 &&
    input.fallbackAvailable === "no" &&
    context.isSensitiveWorkflow
  ) {
    flags.push({
      code: "external-tools-no-fallback-sensitive-workflow",
      title: "Sensitive workflow depends on external tools without fallback",
      reason: "Sensitive workflows need a fallback path when external systems fail or degrade.",
    });
  }

  return flags;
};

const assessConfidence = (input: WorkflowInput, context: WorkflowContext): AssessmentConfidence => {
  let score = 10;
  const warnings: string[] = [];
  const trimmedDescription = input.workflowDescription.trim();
  const genericDescription = /^(helps with work|does work|handles tasks|assists with tasks|general support|automation)$/i.test(
    trimmedDescription,
  );
  const descriptionWordCount = trimmedDescription.split(/\s+/).filter(Boolean).length;
  const strongStructuredDetailCount = [
    input.productionImpact !== "none",
    input.regulatedData !== "none",
    input.auditLogging === "full",
    input.fallbackAvailable === "yes",
    input.externalToolsUsed.trim().length > 0,
    input.humanApproval === "yes" || input.humanApproval === "partial",
  ].filter(Boolean).length;

  if (trimmedDescription.length < 40 || descriptionWordCount < 8 || genericDescription) {
    score -= 6;
    warnings.push("Workflow description is very short or generic, so the assessment has weak factual grounding.");
  } else if (trimmedDescription.length < 120) {
    score -= 3;
    warnings.push("Workflow description is short, so the assessment has limited operating detail.");
  }

  if (strongStructuredDetailCount <= 2) {
    score -= 2;
    warnings.push("Structured control detail is sparse, which lowers confidence in the screening result.");
  }

  if (!input.externalToolsUsed.trim()) {
    score -= 1;
    warnings.push("External tools were not specified; dependency risk may be understated.");
  }

  if (input.regulatedData === "possible") {
    score -= 1;
    warnings.push("Regulated data status is uncertain and should be clarified.");
  }

  if (input.auditLogging === "partial") {
    score -= 1;
    warnings.push("Audit logging coverage is only partially defined.");
  }

  if (input.fallbackAvailable === "partial") {
    score -= 1;
    warnings.push("Fallback handling is only partially defined.");
  }

  if (context.toolCount === 0 && context.mentionsExternalComms) {
    score -= 1;
    warnings.push("Description implies external behavior, but no external tools were listed.");
  }

  const finalScore = clamp(score, 1, 10);
  const level = finalScore >= 8 ? "high" : finalScore >= 5 ? "medium" : "low";
  const rationale =
    level === "high"
      ? "Inputs are specific enough for a reasonably credible deterministic screening assessment."
      : level === "medium"
        ? "Inputs are usable, but some control details are still underspecified."
        : "Key workflow details are missing or vague, so risk output should be treated as provisional.";

  return {
    score: finalScore,
    level,
    rationale,
    warnings,
  };
};

export const assessWorkflowRisk = (input: WorkflowInput): AuditAssessment => {
  const context = buildContext(input);

  const categories = [
    scoreDataPrivacy(input, context),
    scoreOperational(input, context),
    scoreAutonomyDecision(input, context),
    scoreAuditability(input),
    scoreSecurityTooling(input, context),
    scoreGovernanceCompliance(input, context),
  ];

  const overallScore = Number(
    (categories.reduce((sum, category) => sum + category.score, 0) / categories.length).toFixed(1),
  );
  const overallLevel = toLevel(overallScore);
  const sorted = [...categories].sort((a, b) => b.score - a.score);
  const topConcerns = sorted.slice(0, 3).map((category) => `${category.label}: ${category.rationale}`);
  const gatingFlags = evaluateGatingFlags(input, context);
  const confidence = assessConfidence(input, context);

  const requiredControls = [
    input.humanApproval !== "yes" ? "Add mandatory human approval before production-impacting actions." : null,
    input.autonomousActions === "yes" ? "Limit autonomous actions to bounded, reversible tasks with explicit oversight." : null,
    input.dataSensitivity !== "low" || input.regulatedData !== "none"
      ? "Define data handling, retention, access, and review controls for sensitive or regulated data."
      : null,
    context.toolCount > 0 ? "Document tool permissions, failure handling, and fallback paths for each external dependency." : null,
    input.auditLogging !== "full" ? "Expand audit logging so decision inputs, actions, and approvals are traceable end-to-end." : null,
  ].filter(Boolean) as string[];

  const highCategoryCount = categories.filter((category) => category.level === "high").length;
  const recommendation: AuditAssessment["recommendation"] = gatingFlags.length > 0
    ? "Do Not Deploy"
    : overallLevel === "high" || highCategoryCount >= 2
      ? "Revise"
      : overallLevel === "medium"
        ? "Revise"
        : "Go";

  return {
    overallScore,
    overallLevel,
    recommendation,
    topConcerns,
    requiredControls,
    categories,
    gatingFlags,
    confidence,
  };
};
