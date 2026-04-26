import assert from "node:assert/strict";
import test from "node:test";
import { assessWorkflowRisk } from "../lib/scoring";
import { getWorkflowScenario } from "../lib/scenarios";

test("low-risk scenario produces a Go recommendation without hard-stop gates", () => {
  const assessment = assessWorkflowRisk(getWorkflowScenario("low").input);

  assert.equal(assessment.recommendation, "Go");
  assert.equal(assessment.overallLevel, "low");
  assert.equal(assessment.gatingFlags.length, 0);
  assert.equal(assessment.confidence.level, "high");
});

test("medium-risk scenario produces a Revise recommendation with medium confidence", () => {
  const assessment = assessWorkflowRisk(getWorkflowScenario("medium").input);

  assert.equal(assessment.recommendation, "Revise");
  assert.equal(assessment.overallLevel, "medium");
  assert.equal(assessment.gatingFlags.length, 0);
  assert.equal(assessment.confidence.level, "medium");
});

test("high-risk scenario produces Do Not Deploy with hard-stop gates", () => {
  const assessment = assessWorkflowRisk(getWorkflowScenario("high").input);

  assert.equal(assessment.recommendation, "Do Not Deploy");
  assert.equal(assessment.overallLevel, "high");
  assert.ok(assessment.gatingFlags.length >= 3);
  assert.ok(assessment.gatingFlags.some((flag) => flag.code === "autonomous-high-impact-no-approval"));
  assert.ok(assessment.gatingFlags.some((flag) => flag.code === "regulated-data-no-audit-log"));
});

test("vague scenario produces low confidence", () => {
  const assessment = assessWorkflowRisk(getWorkflowScenario("vague").input);

  assert.equal(assessment.confidence.level, "low");
  assert.ok(assessment.confidence.warnings.length >= 2);
  assert.ok(
    assessment.confidence.warnings.some((warning) =>
      warning.includes("very short or generic"),
    ),
  );
});
