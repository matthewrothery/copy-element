import type { ReactElement, ReactNode } from "react";
import "./Highlight.css";

/** The one underline style for title words: a hand-drawn accent stroke. Keep it to a word or two, it never wraps. */
export function Highlight({ children }: { children: ReactNode }): ReactElement {
  return <span className="highlight">{children}</span>;
}
