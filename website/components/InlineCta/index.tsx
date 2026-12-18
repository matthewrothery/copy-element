import type { ReactElement } from "react";
import { ChromeStoreCtaButton } from "@/components/ChromeStoreCtaButton";
import { Doodle } from "@/components/Doodle";
import "./InlineCta.css";

type InlineCtaProps = {
  headline?: string;
  body?: string;
};

/** Call to action inside reading columns (articles, guides, lists). */
export function InlineCta({
  headline = "Capture any UI element. Get clean code instantly.",
  body = "Click any element on any site and copy clean HTML and CSS. Free Chrome extension, no sign-up required.",
}: InlineCtaProps): ReactElement {
  return (
    <aside className="inline-cta" aria-label="Try Element Armory">
      <Doodle className="inline-cta__star" shape="star" width={40} tone="accent" />
      <div className="inline-cta__text">
        <p className="inline-cta__headline">{headline}</p>
        <p>{body}</p>
      </div>
      <ChromeStoreCtaButton arrow={false} />
    </aside>
  );
}
