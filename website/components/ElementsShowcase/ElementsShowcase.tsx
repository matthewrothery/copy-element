import type { ReactElement } from "react";
import { Carousel } from "@/components/Carousel";
import { ExampleCard } from "@/components/ExampleCard";
import { SectionHeading } from "@/components/SectionHeading";
import { EXAMPLES } from "@/data/examples";
import "./ElementsShowcase.css";

type ElementsShowcaseProps = {
  title: string;
  subtitle?: string;
};

/** Every example as a live preview. */
export function ElementsShowcase({ title, subtitle }: ElementsShowcaseProps): ReactElement {
  return (
    <div className="elements-showcase">
      <SectionHeading title={title} subtitle={subtitle} />
      <Carousel ariaLabel="Example components" snap>
        {EXAMPLES.map((example) => (
          <ExampleCard key={example.id} example={example} href={`/examples/${example.id}`} />
        ))}
      </Carousel>
    </div>
  );
}
