import type { Metadata } from "next";
import Link from "next/link";
import type { ReactElement } from "react";
import { CopyCommand } from "@/components/CopyCommand";
import { CTABlock } from "@/components/CTABlock";
import { CompareDemo, HeroDemo, InspectorDemo, LibraryDemo } from "@/components/Demo";
import { Doodle } from "@/components/Doodle";
import { ElementsShowcase } from "@/components/ElementsShowcase";
import { FAQ } from "@/components/FAQ";
import { DEFAULT_FAQ_ITEMS } from "@/components/FAQ/constants";
import { FeaturedContent } from "@/components/FeaturedContent";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Highlight } from "@/components/Highlight";
import { IconPoints } from "@/components/IconPoints";
import { LogoMarquee } from "@/components/LogoMarquee";
import { Section } from "@/components/Section";
import { SectionHeading } from "@/components/SectionHeading";
import { StructuredData } from "@/components/StructuredData";
import { FEATURED_CONTENT } from "@/data/featuredContent";
import { BENEFITS, HOW_STEPS, MCP_CLIENTS, MCP_COMMAND } from "@/data/homepage";
import { SITE_URL } from "@/lib/publicConfig";
import { buildPageMetadata, faqPageSchema, HOME_DESCRIPTION, HOME_TITLE, webPageSchema } from "@/lib/seo";
import "./home.css";

export const metadata: Metadata = buildPageMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: "/",
});

export default function Home(): ReactElement {
  return (
    <>
      <StructuredData
        data={[
          webPageSchema({ name: HOME_TITLE, description: HOME_DESCRIPTION, path: "/" }),
          faqPageSchema(DEFAULT_FAQ_ITEMS, SITE_URL),
        ]}
      />
      <Header />
      <main id="main">
        <Hero
          size="display"
          title={
            <>
              Capture UI from <Highlight>any site</Highlight> and rebuild it with AI.
            </>
          }
          subtitle="Clean. Clear. Powerful. Click any element, keep its HTML and CSS, and hand it to Claude Code, Cursor or ChatGPT."
          hint="No signup required for your first 10 saved captures"
          media={<HeroDemo />}
        />
        <LogoMarquee />

        <Section id="compare">
          <SectionHeading
            title={
              <>
                Give your AI the <Highlight>real thing</Highlight>, not a screenshot
              </>
            }
            subtitle="A screenshot makes your AI guess. A capture gives it the element's real HTML and CSS, so the first build starts close."
            art={
              <>
                <Doodle shape="cursor" width={90} motion="bob" />
                <Doodle shape="box" width={120} />
              </>
            }
          />
          <CompareDemo />
        </Section>

        <Section id="how">
          <SectionHeading
            title={
              <>
                From install to <Highlight>built</Highlight> in three steps
              </>
            }
            subtitle="Three captures is all it takes to see how it fits your workflow."
            art={
              <>
                <Doodle shape="star" width={40} tone="accent" motion="twinkle" />
                <Doodle shape="bot" width={104} motion="bob" />
              </>
            }
          />
          <div className="home-how">
            <ol className="home-how__steps">
              {HOW_STEPS.map(({ title, text }) => (
                <li key={title}>
                  <p>
                    <strong>{title}.</strong> {text}
                  </p>
                </li>
              ))}
            </ol>
            <LibraryDemo />
          </div>
        </Section>

        <Section id="benefits">
          <SectionHeading
            title={
              <>
                Help your AI get it <Highlight>right</Highlight> the first time
              </>
            }
            subtitle="The details that usually take three more prompts come with the capture."
            art={<Doodle shape="bubble" width={130} motion="bob" />}
          />
          <InspectorDemo />
          <div className="home-points">
            <IconPoints points={BENEFITS} />
          </div>
        </Section>

        <Section id="mcp">
          <SectionHeading
            title={
              <>
                <Highlight>Connect</Highlight> your favorite AI
              </>
            }
            subtitle="Use the same capture in your terminal, your editor or a chat window. Set it up once."
            art={
              <>
                <Doodle shape="bot" width={96} motion="bob" />
                <Doodle shape="bubble" width={110} motion="bob" style={{ animationDelay: "0.4s" }} />
              </>
            }
          />
          <IconPoints points={MCP_CLIENTS} />
          <div className="home-mcp">
            <p>Connect Claude Code with one command. MCP needs a free account, which includes 10 requests a month.</p>
            <CopyCommand command={MCP_COMMAND} label="Command to add the MCP server to Claude Code" />
          </div>
        </Section>

        <Section id="examples">
          <ElementsShowcase
            title="Built from what already works"
            subtitle="Admire a UI pattern? Capture it. Study it. Build from it."
          />
          <p className="home-more">
            <Link href="/examples" className="text-link">
              Browse all examples
            </Link>
          </p>
        </Section>

        <Section id="guides">
          <FeaturedContent items={FEATURED_CONTENT} />
          <p className="home-more">
            <Link href="/topics" className="text-link">
              Browse all guides
            </Link>
          </p>
        </Section>

        <Section id="start">
          <CTABlock />
        </Section>

        <Section id="faq">
          <FAQ />
        </Section>
      </main>
      <Footer />
    </>
  );
}
