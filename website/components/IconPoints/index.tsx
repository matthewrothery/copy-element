import type { ReactElement, ReactNode } from "react";
import "./IconPoints.css";

export type IconPoint = { icon: ReactNode; title: string; text: string };

/** Grid of short points: an icon, a bold lead and a sentence. */
export function IconPoints({ points }: { points: readonly IconPoint[] }): ReactElement {
  return (
    <ul className="icon-points">
      {points.map(({ icon, title, text }) => (
        <li key={title}>
          <span aria-hidden="true">{icon}</span>
          <p>
            <strong>{title}.</strong> {text}
          </p>
        </li>
      ))}
    </ul>
  );
}
