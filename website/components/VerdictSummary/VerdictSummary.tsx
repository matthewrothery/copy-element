import type { ReactElement } from "react";
import { SectionHeading } from "@/components/SectionHeading";
import type { VerdictBox } from "@/data/comparisons/types";
import "./VerdictSummary.css";

function Card({ box, ours }: { box: VerdictBox; ours?: boolean }): ReactElement {
  return (
    <div className={ours ? "verdict__card verdict__card--ours" : "verdict__card"}>
      <h3>Choose {box.tool} if…</h3>
      <ul>
        {box.reasons.map((reason) => (
          <li key={reason}>{reason}</li>
        ))}
      </ul>
    </div>
  );
}

export function VerdictSummary({ ours, theirs }: { ours: VerdictBox; theirs: VerdictBox }): ReactElement {
  return (
    <>
      <SectionHeading title="Which tool is right for you?" />
      <div className="verdict">
        <Card box={ours} ours />
        <Card box={theirs} />
      </div>
    </>
  );
}
