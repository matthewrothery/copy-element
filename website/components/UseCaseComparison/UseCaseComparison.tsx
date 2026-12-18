import type { ReactElement } from "react";
import { SectionHeading } from "@/components/SectionHeading";
import "./UseCaseComparison.css";

type UseCaseComparisonProps = {
  title?: string;
  subtitle?: string;
  ourTool: string;
  theirTool: string;
  scenarios: { scenario: string; oursApproach: string; theirsApproach: string }[];
};

export function UseCaseComparison({
  title = "Real-world scenarios",
  subtitle,
  ourTool,
  theirTool,
  scenarios,
}: UseCaseComparisonProps): ReactElement {
  return (
    <>
      <SectionHeading title={title} subtitle={subtitle} />
      <ul className="use-cases">
        {scenarios.map((item) => (
          <li key={item.scenario}>
            <h3>{item.scenario}</h3>
            <dl>
              <div>
                <dt className="use-cases__ours">{ourTool}</dt>
                <dd>{item.oursApproach}</dd>
              </div>
              <div>
                <dt>{theirTool}</dt>
                <dd>{item.theirsApproach}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
