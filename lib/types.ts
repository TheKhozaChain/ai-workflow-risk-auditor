export type DataSensitivity = "low" | "medium" | "high";
export type YesNo = "yes" | "no";
export type HumanApproval = "yes" | "no" | "partial";
export type RiskLevel = "low" | "medium" | "high";
export type ProductionImpact = "none" | "internal-only" | "customer-impacting" | "financial-impacting";
export type DecisionReversibility = "reversible" | "partially-reversible" | "hard-to-reverse";
export type RegulatedData = "none" | "possible" | "yes";
export type AuditLogging = "full" | "partial" | "none";
export type FallbackAvailable = "yes" | "partial" | "no";
export type ConfidenceLevel = "low" | "medium" | "high";

export interface WorkflowInput {
  workflowName: string;
  workflowDescription: string;
  businessFunction: string;
  dataSensitivity: DataSensitivity;
  externalToolsUsed: string;
  autonomousActions: YesNo;
  humanApproval: HumanApproval;
  productionImpact: ProductionImpact;
  decisionReversibility: DecisionReversibility;
  regulatedData: RegulatedData;
  auditLogging: AuditLogging;
  fallbackAvailable: FallbackAvailable;
}

export interface RiskCategoryScore {
  key:
    | "dataPrivacy"
    | "operational"
    | "autonomyDecision"
    | "auditability"
    | "securityTooling"
    | "governanceCompliance";
  label: string;
  score: number;
  level: RiskLevel;
  rationale: string;
  evidence: string[];
}

export interface GatingFlag {
  code:
    | "autonomous-high-impact-no-approval"
    | "regulated-data-no-audit-log"
    | "high-impact-hard-to-reverse-weak-controls"
    | "external-tools-no-fallback-sensitive-workflow";
  title: string;
  reason: string;
}

export interface AssessmentConfidence {
  score: number;
  level: ConfidenceLevel;
  rationale: string;
  warnings: string[];
}

export interface AuditAssessment {
  overallScore: number;
  overallLevel: RiskLevel;
  recommendation: "Go" | "Revise" | "Do Not Deploy";
  topConcerns: string[];
  requiredControls: string[];
  categories: RiskCategoryScore[];
  gatingFlags: GatingFlag[];
  confidence: AssessmentConfidence;
}
