"use client";

import { useMemo, useState } from "react";
import { assessWorkflowRisk } from "@/lib/scoring";
import { cloneWorkflowInput, workflowScenarios } from "@/lib/scenarios";
import {
  AuditAssessment,
  AuditLogging,
  DataSensitivity,
  DecisionReversibility,
  FallbackAvailable,
  HumanApproval,
  ProductionImpact,
  RegulatedData,
  RiskLevel,
  WorkflowInput,
  YesNo,
} from "@/lib/types";

interface RiskAuditorPageProps {
  initialInput: WorkflowInput;
  initialAssessment: AuditAssessment;
}

const levelClasses: Record<RiskLevel, string> = {
  low: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/20",
  medium: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/20",
  high: "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/20",
};

const confidenceClasses = levelClasses;

const requiredFieldLabels: Record<keyof Pick<WorkflowInput, "workflowName" | "workflowDescription" | "businessFunction">, string> = {
  workflowName: "workflow name",
  workflowDescription: "workflow description",
  businessFunction: "business function",
};

const inputsMatch = (left: WorkflowInput, right: WorkflowInput) => JSON.stringify(left) === JSON.stringify(right);

export function RiskAuditorPage({ initialInput, initialAssessment }: RiskAuditorPageProps) {
  const [input, setInput] = useState<WorkflowInput>(initialInput);
  const [auditedInput, setAuditedInput] = useState<WorkflowInput>(initialInput);
  const [assessment, setAssessment] = useState<AuditAssessment>(initialAssessment);
  const [lastRunAt, setLastRunAt] = useState<string | null>(null);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);

  const summaryLabel = useMemo(
    () => `${assessment.overallLevel.toUpperCase()} RISK · ${assessment.recommendation}`,
    [assessment],
  );

  const isOutOfDate = !inputsMatch(input, auditedInput);

  const updateField = <K extends keyof WorkflowInput>(key: K, value: WorkflowInput[K]) => {
    setInput((current) => ({ ...current, [key]: value }));
    setValidationMessage(null);
  };

  const loadScenario = (scenarioInput: WorkflowInput) => {
    setInput(cloneWorkflowInput(scenarioInput));
    setValidationMessage(null);
  };

  const runAssessment = () => {
    const missingFields = (Object.entries(requiredFieldLabels) as Array<
      [keyof typeof requiredFieldLabels, string]
    >)
      .filter(([key]) => !input[key].trim())
      .map(([, label]) => label);

    if (missingFields.length > 0) {
      setValidationMessage(`Complete the required fields before running the audit: ${missingFields.join(", ")}.`);
      return;
    }

    setAssessment(assessWorkflowRisk(input));
    setAuditedInput(cloneWorkflowInput(input));
    setLastRunAt(
      new Date().toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      }),
    );
    setValidationMessage(null);
  };

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1.02fr_0.98fr]">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl shadow-slate-950/30">
          <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">AI Workflow Risk Auditor</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">A deterministic enterprise risk screen for AI workflow rollout decisions.</h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300">
            Rule-based scoring, deployment gates, confidence scoring, and evidence-driven rationale. No live model calls.
            No persistence. No integrations.
          </p>

          <section className="mt-8 rounded-xl border border-slate-800 bg-slate-950/50 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-400">Scenario presets</h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  Load a deterministic demo case, then run the audit to update the result.
                </p>
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {workflowScenarios.map((scenario) => (
                <button
                  key={scenario.key}
                  type="button"
                  onClick={() => loadScenario(scenario.input)}
                  className="rounded-lg border border-slate-700 bg-slate-900 p-3 text-left transition hover:border-cyan-400/70 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500/30"
                >
                  <span className="block text-sm font-semibold text-slate-100">{scenario.label}</span>
                  <span className="mt-1 block text-xs leading-5 text-slate-400">{scenario.description}</span>
                </button>
              ))}
            </div>
          </section>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <Field label="Workflow name" required>
              <input
                value={input.workflowName}
                onChange={(event) => updateField("workflowName", event.target.value)}
                placeholder="Internal case routing assistant"
              />
            </Field>

            <Field label="Business function" required>
              <input
                value={input.businessFunction}
                onChange={(event) => updateField("businessFunction", event.target.value)}
                placeholder="Operations"
              />
            </Field>

            <Field label="Data sensitivity">
              <select
                value={input.dataSensitivity}
                onChange={(event) => updateField("dataSensitivity", event.target.value as DataSensitivity)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </Field>

            <Field label="Regulated data">
              <select
                value={input.regulatedData}
                onChange={(event) => updateField("regulatedData", event.target.value as RegulatedData)}
              >
                <option value="none">None</option>
                <option value="possible">Possible</option>
                <option value="yes">Yes</option>
              </select>
            </Field>

            <Field label="Production impact">
              <select
                value={input.productionImpact}
                onChange={(event) => updateField("productionImpact", event.target.value as ProductionImpact)}
              >
                <option value="none">None</option>
                <option value="internal-only">Internal only</option>
                <option value="customer-impacting">Customer impacting</option>
                <option value="financial-impacting">Financial impacting</option>
              </select>
            </Field>

            <Field label="Decision reversibility">
              <select
                value={input.decisionReversibility}
                onChange={(event) => updateField("decisionReversibility", event.target.value as DecisionReversibility)}
              >
                <option value="reversible">Reversible</option>
                <option value="partially-reversible">Partially reversible</option>
                <option value="hard-to-reverse">Hard to reverse</option>
              </select>
            </Field>

            <Field label="Autonomous actions?">
              <select
                value={input.autonomousActions}
                onChange={(event) => updateField("autonomousActions", event.target.value as YesNo)}
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </Field>

            <Field label="Human approval?">
              <select
                value={input.humanApproval}
                onChange={(event) => updateField("humanApproval", event.target.value as HumanApproval)}
              >
                <option value="yes">Yes</option>
                <option value="partial">Partial</option>
                <option value="no">No</option>
              </select>
            </Field>

            <Field label="Audit logging">
              <select
                value={input.auditLogging}
                onChange={(event) => updateField("auditLogging", event.target.value as AuditLogging)}
              >
                <option value="full">Full</option>
                <option value="partial">Partial</option>
                <option value="none">None</option>
              </select>
            </Field>

            <Field label="Fallback available">
              <select
                value={input.fallbackAvailable}
                onChange={(event) => updateField("fallbackAvailable", event.target.value as FallbackAvailable)}
              >
                <option value="yes">Yes</option>
                <option value="partial">Partial</option>
                <option value="no">No</option>
              </select>
            </Field>

            <Field label="External tools used" className="md:col-span-2">
              <input
                value={input.externalToolsUsed}
                onChange={(event) => updateField("externalToolsUsed", event.target.value)}
                placeholder="Slack, Jira, CRM"
              />
            </Field>

            <Field label="Workflow description" className="md:col-span-2" required>
              <textarea
                rows={7}
                value={input.workflowDescription}
                onChange={(event) => updateField("workflowDescription", event.target.value)}
                placeholder="Describe the workflow, decisions, tools, controls, and production-facing actions."
              />
            </Field>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={runAssessment}
              className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
            >
              Run deterministic audit
            </button>
            <span className="text-xs text-slate-400">No live model calls. No auth. No database. No external integrations.</span>
          </div>

          <div className="mt-4 space-y-2 text-sm">
            {validationMessage ? <p className="text-rose-300">{validationMessage}</p> : null}
            {isOutOfDate ? <p className="text-amber-300">Assessment out of date — rerun audit.</p> : null}
            {lastRunAt ? <p className="text-slate-400">Last run: {lastRunAt}</p> : null}
            <p className="text-xs text-slate-500">Deterministic assessment. Useful for proof-of-work demos, not a compliance approval tool.</p>
          </div>
        </section>

        <section className="space-y-8">
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl shadow-slate-950/30">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Audit summary</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">{auditedInput.workflowName || "Untitled workflow"}</h2>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${levelClasses[assessment.overallLevel]}`}>
                {summaryLabel}
              </span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <StatCard label="Overall score" value={`${assessment.overallScore}/10`} />
              <StatCard label="Recommendation" value={assessment.recommendation} />
              <StatCard label="Confidence" value={`${assessment.confidence.level.toUpperCase()} · ${assessment.confidence.score}/10`} />
            </div>

            <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-400">Assessment confidence</h3>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${confidenceClasses[assessment.confidence.level]}`}>
                  {assessment.confidence.level.toUpperCase()}
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-300">{assessment.confidence.rationale}</p>
              {assessment.confidence.warnings.length > 0 ? (
                <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-300">
                  {assessment.confidence.warnings.map((warning) => (
                    <li key={warning} className="flex gap-2">
                      <span className="mt-1 text-amber-300">•</span>
                      <span>{warning}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            {assessment.gatingFlags.length > 0 ? (
              <div className="mt-6 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4">
                <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-rose-200">Hard-stop deployment gates</h3>
                <div className="mt-3 space-y-3">
                  {assessment.gatingFlags.map((flag) => (
                    <div key={flag.code} className="rounded-lg border border-rose-500/20 bg-slate-950/40 p-3">
                      <p className="font-medium text-rose-100">{flag.title}</p>
                      <p className="mt-1 text-sm leading-6 text-rose-50/85">{flag.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl shadow-slate-950/30">
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Risk breakdown</h3>
            <div className="mt-4 space-y-4">
              {assessment.categories.map((category) => (
                <div key={category.key} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium text-slate-100">{category.label}</p>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${levelClasses[category.level]}`}>
                      {category.level.toUpperCase()} · {category.score}/10
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{category.rationale}</p>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-400">
                    {category.evidence.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="mt-1 text-cyan-300">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-6 md:grid-cols-2">
            <ListPanel title="Top concerns" items={assessment.topConcerns} />
            <ListPanel title="Required controls" items={assessment.requiredControls} />
          </section>
        </section>
      </div>
    </main>
  );
}

function Field({
  label,
  children,
  className,
  required = false,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
  required?: boolean;
}) {
  return (
    <div className={className}>
      <label>
        {label}
        {required ? <span className="ml-1 text-rose-300">*</span> : null}
      </label>
      {children}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
      <p className="text-xs uppercase tracking-[0.16em] text-slate-400">{label}</p>
      <p className="mt-2 text-xl font-semibold text-slate-100">{value}</p>
    </div>
  );
}

function ListPanel({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 shadow-2xl shadow-slate-950/30">
      <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-400">{title}</h3>
      <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-300">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span className="mt-1 text-cyan-300">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
