import type { ReactElement } from "react";
import { SectionHeading } from "@/components/SectionHeading";
import type { WorkflowStep } from "@/data/comparisons/types";
import "./WorkflowComparison.css";

type WorkflowSide = { tool: string; steps: WorkflowStep[] };

type WorkflowComparisonProps = {
  title: string;
  subtitle?: string;
  ours: WorkflowSide;
  theirs: WorkflowSide;
};

function Steps({ side, ours }: { side: WorkflowSide; ours?: boolean }): ReactElement {
  return (
    <div className={ours ? "workflow__side workflow__side--ours" : "workflow__side"}>
      <h3>{side.tool}</h3>
      <ol>
        {side.steps.map((step) => (
          <li key={step.label}>
            <strong>{step.label}</strong>
            {step.description != null && <p>{step.description}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function WorkflowComparison({ title, subtitle, ours, theirs }: WorkflowComparisonProps): ReactElement {
  return (
    <>
      <SectionHeading title={title} subtitle={subtitle} />
      <div className="workflow">
        <Steps side={ours} ours />
        <Steps side={theirs} />
      </div>
    </>
  );
}
