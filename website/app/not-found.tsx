import type { Metadata } from "next";
import Link from "next/link";
import type { ReactElement } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { buildNoIndexMetadata } from "@/lib/seo";
import "./not-found.css";

export const metadata: Metadata = buildNoIndexMetadata({
  title: "Page Not Found",
  description: "The page you are looking for does not exist.",
});

const LINKS = [
  { label: "Home", href: "/" },
  { label: "How it works", href: "/product" },
  { label: "Blog", href: "/blog" },
  { label: "Pricing", href: "/pricing" },
];

export default function NotFound(): ReactElement {
  return (
    <>
      <Header />
      <main id="main">
        <PageHero title="Page not found" subtitle="The page you are looking for does not exist or has been moved." />
        <Section>
          <ul className="not-found-links">
            {LINKS.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} className="text-link">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      </main>
      <Footer />
    </>
  );
}
