import type { ReactElement } from "react";
import Link from "next/link";
import type { Example } from "@/data/examples";
import { Button } from "@/components/Button";
import { ChromeStoreCtaButton } from "@/components/ChromeStoreCtaButton";
import { buildSrcDoc } from "@/lib/exampleSrcDoc";
import "./ExampleLanding.css";

const HOW_IT_WORKS = [
  {
    title: "Hover any UI element on any site",
    body: "Open Element Armory on any site. Move your cursor over any element to highlight it.",
  },
  {
    title: "Click to capture",
    body: "Click to extract clean HTML and CSS. Visual styles only - no scripts, trackers, or dependencies.",
  },
  {
    title: "Paste into your project or AI tool",
    body: "Copy clean HTML in one click. Drop it straight into your codebase or feed it to Cursor, Claude, or any AI editor.",
  },
];

export function ExampleLanding({ example }: { example: Example }): ReactElement {
  return (
    <div className="example-landing">
        <Link href="/examples" className="example-landing-back">
          ← Examples
        </Link>

        <header className="example-landing-header">
          <span className="example-landing-category">{example.category}</span>
          <h1 className="page-title">{example.name}</h1>
          <p className="example-landing-desc">{example.description}</p>
        </header>

        <div className="example-landing-preview-wrap">
          <iframe
            className="example-landing-frame"
            srcDoc={buildSrcDoc(example.html, example.css)}
            sandbox=""
            title={`${example.name} live preview`}
            tabIndex={-1}
            aria-hidden
          />
        </div>

        <section
          className="example-landing-steps"
          aria-label="How Element Armory works"
        >
          <h2 className="example-landing-steps-title">
            How Element Armory works
          </h2>
          <ol className="example-landing-steps-list">
            {HOW_IT_WORKS.map((step) => (
              <li key={step.title} className="example-landing-step">
                                <div className="example-landing-step-body">
                  <strong className="example-landing-step-heading">
                    {step.title}
                  </strong>
                  <p className="example-landing-step-text">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="example-landing-ctas">
          <Button href={`/examples/${example.id}/edit`}>Open code editor</Button>
          <ChromeStoreCtaButton variant="secondary" arrow={false} />
        </div>
    </div>
  );
}
