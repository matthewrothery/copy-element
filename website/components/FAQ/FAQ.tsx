import type { ReactElement } from "react";
import { SectionHeading } from "@/components/SectionHeading";
import { DEFAULT_FAQ_ITEMS } from "./constants";
import type { FAQItem } from "./types";
import "./FAQ.css";

type FAQProps = {
  items?: readonly FAQItem[];
  title?: string;
  subtitle?: string;
  /** Article scale and left aligned, for use inside reading columns. */
  compact?: boolean;
};

/** Every answer is in the HTML. Structured data stays with the page, so it is never emitted twice. */
export function FAQ({
  items = DEFAULT_FAQ_ITEMS,
  title = "Questions & answers",
  subtitle,
  compact = false,
}: FAQProps): ReactElement {
  return (
    <div className={compact ? "faq faq--compact" : "faq"}>
      {compact ? (
        <h2 className="faq__heading">{title}</h2>
      ) : (
        <SectionHeading title={title} subtitle={subtitle} align="center" />
      )}
      <div className="faq__list">
        {items.map((item, index) => (
          <details key={item.question} open={index === 0}>
            <summary>
              <h3 className="faq__question">{item.question}</h3>
              <span className="faq__icon" aria-hidden="true" />
            </summary>
            <p className="faq__answer">{item.answer}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
