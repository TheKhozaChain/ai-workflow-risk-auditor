export type DataSensitivity = "low" | "medium" | "high";
export type YesNo = "yes" | "no";
export type HumanApproval = "yes" | "no" | "partial";
export type RiskLevel = "low" | "medium" | "high";

export interface WorkflowInput {
  workflowName: string;
  workflowDescription: string;
  businessFunction: string;
  dataSensitivity: DataSensitivity;
  externalToolsUsed: string;
  autonomousActions: YesNo;
  humanApproval: HumanApproval;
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
}

export interface AuditAssessment {
  overallScore: number;
  overallLevel: RiskLevel;
  recommendation: "Go" | "Revise" | "Do Not Deploy";
  topConcerns: string[];
  requiredControls: string[];
  categories: RiskCategoryScore[];
}
