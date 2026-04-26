import { assessWorkflowRisk } from "@/lib/scoring";
import { cloneWorkflowInput, getWorkflowScenario } from "@/lib/scenarios";

export const defaultWorkflowInput = cloneWorkflowInput(getWorkflowScenario("medium").input);

export const defaultAssessment = assessWorkflowRisk(defaultWorkflowInput);
