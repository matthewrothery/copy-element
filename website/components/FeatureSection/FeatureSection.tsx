"use client";

import { useId, useState, type ReactElement, type ReactNode } from "react";
import Image from "next/image";
import { SectionHeading } from "@/components/SectionHeading";
import { WindowFrame } from "@/components/WindowFrame";
import "./FeatureSection.css";

type FeatureTab = {
  title: string;
  description: string;
  image: string;
};

type FeatureSectionProps = {
  title: string;
  subtitle: ReactNode;
  tabs: FeatureTab[];
};

/** Feature list with one picture that follows the chosen feature. Every description stays readable. */
export function FeatureSection({ title, subtitle, tabs }: FeatureSectionProps): ReactElement {
  const [activeIndex, setActiveIndex] = useState(0);
  const pictureId = useId();
  const active = tabs[activeIndex];

  return (
    <>
      <SectionHeading title={title} subtitle={subtitle} />
      <div className="feature-section">
        <div className="feature-section__tabs">
          {tabs.map((tab, index) => (
            <div key={tab.title} className="feature-tab" data-active={index === activeIndex || undefined}>
              <h3>
                <button
                  type="button"
                  aria-pressed={index === activeIndex}
                  aria-controls={pictureId}
                  onClick={() => setActiveIndex(index)}
                >
                  {tab.title}
                </button>
              </h3>
              <p>{tab.description}</p>
            </div>
          ))}
        </div>
        <WindowFrame title={active.title} id={pictureId} className="feature-section__media">
          <div className="feature-section__picture">
            <Image key={active.image} src={active.image} alt="" fill sizes="(max-width: 900px) 100vw, 580px" />
          </div>
        </WindowFrame>
      </div>
    </>
  );
}
