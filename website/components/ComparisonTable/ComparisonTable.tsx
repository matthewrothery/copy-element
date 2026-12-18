import type { ReactElement } from "react";
import type { ComparisonRow, FeatureStatus } from "@/data/comparisons/types";
import "./ComparisonTable.css";

type ComparisonTableProps = {
  ours: { name: string };
  /** Leave out for a one-column feature list. */
  theirs?: { name: string };
  rows: readonly (Omit<ComparisonRow, "theirs"> & { theirs?: FeatureStatus })[];
};

const STATUS: Record<FeatureStatus, { mark: string; label: string }> = {
  yes: { mark: "✓", label: "Yes" },
  no: { mark: "✗", label: "No" },
  partial: { mark: "◐", label: "Partial" },
};

function Status({ value }: { value: FeatureStatus }): ReactElement {
  const { mark, label } = STATUS[value];
  return (
    <span className={`comparison-table__status comparison-table__status--${value}`}>
      <span aria-hidden="true">{mark}</span>
      <span className="visually-hidden">{label}</span>
    </span>
  );
}

export function ComparisonTable({ ours, theirs, rows }: ComparisonTableProps): ReactElement {
  return (
    <div className="comparison-table" tabIndex={0} role="region" aria-label="Feature table">
      <table>
        <thead>
          <tr>
            <th scope="col">Feature</th>
            <th scope="col" className="comparison-table__ours">
              {ours.name}
            </th>
            {theirs && <th scope="col">{theirs.name}</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.feature}>
              <th scope="row">
                {row.feature}
                {row.note != null && <span className="comparison-table__note">{row.note}</span>}
              </th>
              <td className="comparison-table__ours">
                <Status value={row.ours} />
              </td>
              {theirs && <td>{row.theirs && <Status value={row.theirs} />}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
