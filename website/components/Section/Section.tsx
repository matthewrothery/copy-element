import type { ReactElement, ReactNode } from "react";
import "./Section.css";

type SectionProps = {
  children: ReactNode;
  className?: string;
  id?: string;
  /** Reading-width column, for forms, FAQs and lists. */
  narrow?: boolean;
};

/** Page section: centred column plus the vertical rhythm between sections. */
export function Section({ children, className, id, narrow }: SectionProps): ReactElement {
  const classes = ["section", narrow && "section--narrow", className].filter(Boolean).join(" ");
  return (
    <section className={classes} id={id}>
      {children}
    </section>
  );
}
