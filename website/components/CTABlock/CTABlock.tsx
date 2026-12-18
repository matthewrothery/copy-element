import Link from "next/link";
import type { ReactElement, ReactNode } from "react";
import { ChromeStoreCtaButton } from "@/components/ChromeStoreCtaButton";
import { Doodle } from "@/components/Doodle";
import { Highlight } from "@/components/Highlight";
import "./CTABlock.css";

type CTABlockProps = {
  title?: ReactNode;
  subtitle?: string;
  /** Second, quieter option under the button. */
  link?: { label: string; href: string };
};

/** The closing call to action. Same on every page; only the words change. */
export function CTABlock({
  title = (
    <>
      Capture your first component <Highlight>for free</Highlight>
    </>
  ),
  subtitle = "It takes a click. You don't even need an account for your first 10 saved captures.",
  link = { label: "see real examples", href: "/examples" },
}: CTABlockProps): ReactElement {
  return (
    <div className="cta-block">
      <Doodle className="cta-block__doodle" shape="cursor" width={90} style={{ left: "2%", top: -20 }} />
      <Doodle className="cta-block__doodle" shape="dash" width={50} tone="faint" style={{ left: "10%", bottom: 0 }} />
      <Doodle className="cta-block__doodle" shape="star" width={44} tone="accent" style={{ right: "8%", top: 0 }} />
      <Doodle className="cta-block__doodle" shape="bot" width={90} style={{ right: "1%", bottom: -40 }} />
      <h2 className="cta-block__title">{title}</h2>
      <p className="cta-block__subtitle">{subtitle}</p>
      <ChromeStoreCtaButton size="lg" />
      <p className="cta-block__hint">
        or{" "}
        <Link href={link.href} className="text-link">
          {link.label}
        </Link>
      </p>
    </div>
  );
}
