import Image from "next/image";
import type { ReactElement, ReactNode } from "react";
import { SectionHeading } from "@/components/SectionHeading";
import "./FeatureGrid.css";

type FeatureGridCard = {
  title: string;
  description: string;
  image: string;
  imageAlt?: string;
};

type FeatureGridProps = {
  title: string;
  subtitle: ReactNode;
  cards: FeatureGridCard[];
};

export function FeatureGrid({ title, subtitle, cards }: FeatureGridProps): ReactElement {
  return (
    <>
      <SectionHeading title={title} subtitle={subtitle} />
      <div className="feature-grid">
        {cards.map((card) => (
          <div key={card.title} className="feature-grid__card">
            <h3>{card.title}</h3>
            <p>{card.description}</p>
            <div className="feature-grid__media">
              <Image src={card.image} alt={card.imageAlt ?? card.title} fill sizes="(max-width: 760px) 100vw, 500px" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
