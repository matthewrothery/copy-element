import type { ReactElement, ReactNode } from "react";
import "./SectionHeading.css";

type SectionHeadingProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Id for the h2, for aria-labelledby. */
  titleId?: string;
  align?: "left" | "center";
  /** Doodles shown beside a left-aligned heading on wide screens. */
  art?: ReactNode;
};

export function SectionHeading({ title, subtitle, titleId, align = "left", art }: SectionHeadingProps): ReactElement {
  return (
    <div className={`section-heading section-heading--${align}`}>
      <div className="section-heading__text">
        <h2 id={titleId} className="section-heading__title">
          {title}
        </h2>
        {subtitle != null && <p className="section-heading__subtitle">{subtitle}</p>}
      </div>
      {art != null && <div className="section-heading__art">{art}</div>}
    </div>
  );
}
