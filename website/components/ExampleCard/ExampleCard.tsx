import Link from "next/link";
import type { ReactElement } from "react";
import type { Example } from "@/data/examples";
import { buildSrcDoc } from "@/lib/exampleSrcDoc";
import "./ExampleCard.css";

type ExampleCardProps = {
  example: Example;
  href: string;
};

/** The link covers the card from outside the preview: an iframe inside a link is a control inside a control. */
export function ExampleCard({ example, href }: ExampleCardProps): ReactElement {
  return (
    <article className="example-card">
      <div className="example-card__preview">
        <iframe
          srcDoc={buildSrcDoc(example.html, example.css)}
          sandbox=""
          loading="lazy"
          title={`${example.name} preview`}
          tabIndex={-1}
          aria-hidden
        />
      </div>
      <div className="example-card__footer">
        <Link href={href} className="example-card__link">
          {example.name}
        </Link>
        <span className="example-card__category">{example.category}</span>
      </div>
    </article>
  );
}
