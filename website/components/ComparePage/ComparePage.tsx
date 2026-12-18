import type { ReactElement } from "react";
import { ComparisonTable } from "@/components/ComparisonTable";
import { CTABlock } from "@/components/CTABlock";
import { FAQ } from "@/components/FAQ";
import { FaqSchema } from "@/components/FaqSchema";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Section } from "@/components/Section";
import { SectionHeading } from "@/components/SectionHeading";
import { StructuredData } from "@/components/StructuredData";
import { UseCaseComparison } from "@/components/UseCaseComparison";
import { VerdictSummary } from "@/components/VerdictSummary";
import { WorkflowComparison } from "@/components/WorkflowComparison";
import type { ComparisonData } from "@/data/comparisons/types";
import { SITE_URL } from "@/lib/publicConfig";
import { webPageSchema } from "@/lib/seo";
import "./ComparePage.css";

/** Every "Element Armory vs X" page. The words come from data/comparisons. */
export function ComparePage({ data }: { data: ComparisonData }): ReactElement {
  const { title: name, description, canonicalPath: path } = data.meta;
  const { ours, theirs } = data.tools;

  return (
    <>
      <StructuredData data={webPageSchema({ name, description, path })} />
      {data.faq != null && data.faq.length > 0 && <FaqSchema items={data.faq} pageUrl={`${SITE_URL}${path}`} />}
      <Header />
      <main id="main">
        <Hero title={data.hero.title} subtitle={data.hero.subtitle} />

        {data.verdict != null && (
          <Section>
            <VerdictSummary {...data.verdict} />
          </Section>
        )}

        {data.table != null && (
          <Section>
            <SectionHeading title={`${ours.name} vs ${theirs.name}`} subtitle="Feature-by-feature breakdown." />
            <ComparisonTable ours={ours} theirs={theirs} rows={data.table.rows} />
          </Section>
        )}

        {data.workflow != null && (
          <Section>
            <WorkflowComparison {...data.workflow} />
          </Section>
        )}

        {data.useCases != null && (
          <Section>
            <UseCaseComparison {...data.useCases} ourTool={ours.name} theirTool={theirs.name} />
          </Section>
        )}

        {data.limitations != null && (
          <Section>
            <SectionHeading title={data.limitations.title ?? "Limitations"} subtitle={data.limitations.subtitle} />
            <ul className="compare-limitations">
              {data.limitations.items.map((item) => (
                <li key={item.heading}>
                  <h3>{item.heading}</h3>
                  <p>{item.description}</p>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section id="faq">
          <FAQ title={data.faq != null ? "Common questions" : undefined} items={data.faq} />
        </Section>

        <Section id="cta">
          <CTABlock />
        </Section>
      </main>
      <Footer />
    </>
  );
}
