"use client";

import { useMemo, useState } from "react";
import { assessWorkflowRisk } from "@/lib/scoring";
import { AuditAssessment, DataSensitivity, HumanApproval, WorkflowInput, YesNo } from "@/lib/types";

interface RiskAuditorPageProps {
  initialInput: WorkflowInput;
  initialAssessment: AuditAssessment;
}

const levelClasses = {
  low: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/20",
  medium: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/20",
  high: "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/20",
};

const requiredFieldLabels: Record<keyof Pick<WorkflowInput, "workflowName" | "workflowDescription" | "businessFunction">, string> = {
  workflowName: "workflow name",
  workflowDescription: "workflow description",
  businessFunction: "business function",
};

const cloneWorkflowInput = (input: WorkflowInput): WorkflowInput => ({ ...input });

const inputsMatch = (left: WorkflowInput, right: WorkflowInput) =>
  left.workflowName === right.workflowName &&
  left.workflowDescription === right.workflowDescription &&
  left.businessFunction === right.businessFunction &&
  left.dataSensitivity === right.dataSensitivity &&
  left.externalToolsUsed === right.externalToolsUsed &&
  left.autonomousActions === right.autonomousActions &&
  left.humanApproval === right.humanApproval;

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
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl shadow-slate-950/30">
          <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">AI Workflow Risk Auditor</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">A lightweight risk review tool for enterprise AI workflows before production rollout.</h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300">
            Day 1 skeleton: deterministic scoring only, focused on enterprise workflow review and interview-ready proof-of-work.
          </p>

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

            <Field label="Data sensitivity" className="md:col-span-1">
              <select
                value={input.dataSensitivity}
                onChange={(event) => updateField("dataSensitivity", event.target.value as DataSensitivity)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </Field>

            <Field label="External tools used" className="md:col-span-1">
              <input
                value={input.externalToolsUsed}
                onChange={(event) => updateField("externalToolsUsed", event.target.value)}
                placeholder="Slack, Jira, CRM"
              />
            </Field>

            <Field label="Autonomous actions?" className="md:col-span-1">
              <select
                value={input.autonomousActions}
                onChange={(event) => updateField("autonomousActions", event.target.value as YesNo)}
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </Field>

            <Field label="Human approval?" className="md:col-span-1">
              <select
                value={input.humanApproval}
                onChange={(event) => updateField("humanApproval", event.target.value as HumanApproval)}
              >
                <option value="yes">Yes</option>
                <option value="partial">Partial</option>
                <option value="no">No</option>
              </select>
            </Field>

            <Field label="Workflow description" className="md:col-span-2" required>
              <textarea
                rows={7}
                value={input.workflowDescription}
                onChange={(event) => updateField("workflowDescription", event.target.value)}
                placeholder="Describe the workflow, decisions, tools, and production-facing actions."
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
            <span className="text-xs text-slate-400">No live model calls. No persistence. No integrations.</span>
          </div>

          <div className="mt-4 space-y-2 text-sm">
            {validationMessage ? <p className="text-rose-300">{validationMessage}</p> : null}
            {isOutOfDate ? <p className="text-amber-300">Assessment out of date — rerun audit.</p> : null}
            {lastRunAt ? <p className="text-slate-400">Last run: {lastRunAt}</p> : null}
            <p className="text-xs text-slate-500">Deterministic Day 1 assessment. Not a compliance approval tool.</p>
          </div>
        </section>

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
            <StatCard label="Categories scored" value={String(assessment.categories.length)} />
          </div>

          <div className="mt-8">
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Risk breakdown</h3>
            <div className="mt-4 space-y-3">
              {assessment.categories.map((category) => (
                <div key={category.key} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium text-slate-100">{category.label}</p>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${levelClasses[category.level]}`}>
                      {category.level.toUpperCase()} · {category.score}/10
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{category.rationale}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <ListPanel title="Top concerns" items={assessment.topConcerns} />
            <ListPanel title="Required controls" items={assessment.requiredControls} />
          </div>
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
    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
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
