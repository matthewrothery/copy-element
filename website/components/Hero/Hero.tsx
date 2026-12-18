import type { ReactElement, ReactNode } from "react";
import { ChromeStoreCtaButton } from "@/components/ChromeStoreCtaButton";
import { Doodle } from "@/components/Doodle";
import "./Hero.css";

type HeroProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  hint?: string;
  media?: ReactNode;
  /** "display" is the homepage size. */
  size?: "page" | "display";
};

/** Marketing hero with the install button. Place it directly in <main>, not inside a Section. */
export function Hero({
  title,
  subtitle,
  hint = "Free. No account required.",
  media,
  size = "page",
}: HeroProps): ReactElement {
  return (
    <section className={`hero hero--${size}`} aria-labelledby="hero-title">
      <Doodle className="hero__doodle" shape="bubble" width={120} motion="bob" style={{ left: "5%", top: 110 }} />
      <Doodle className="hero__doodle" shape="dash" width={50} tone="faint" style={{ left: "3%", top: 320 }} />
      <Doodle className="hero__doodle" shape="bot" width={100} motion="bob" style={{ right: "5%", top: 90 }} />
      <Doodle className="hero__doodle" shape="dash" width={44} tone="accent" style={{ right: "9%", top: 290 }} />
      <div className="hero__text">
        <h1 id="hero-title" className="hero__title">
          {title}
        </h1>
        {subtitle != null && <p className="hero__subtitle">{subtitle}</p>}
        <div className="hero__cta">
          <ChromeStoreCtaButton size="lg" />
          <p className="hero__hint">{hint}</p>
        </div>
      </div>
      {media != null && <div className="hero__media">{media}</div>}
    </section>
  );
}
