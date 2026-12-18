import type { ReactElement, ReactNode } from "react";
import "./PageHero.css";

type PageHeroProps = {
  title: string;
  subtitle?: ReactNode;
};

/** Heading block for content and utility pages. Place it directly in <main>, not inside a Section. */
export function PageHero({ title, subtitle }: PageHeroProps): ReactElement {
  return (
    <div className="page-hero">
      <h1 className="page-title">{title}</h1>
      {subtitle != null && <p className="page-subtitle">{subtitle}</p>}
    </div>
  );
}
