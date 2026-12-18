import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";
import { ChromeStoreCtaButton } from "@/components/ChromeStoreCtaButton";
import { Doodle } from "@/components/Doodle";
import "./Footer.css";

type FooterLink = { label: string; href: string };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Chrome extension", href: "/product" },
      { label: "Features", href: "/features" },
      { label: "MCP server", href: "/#mcp" },
      { label: "Pricing", href: "/pricing" },
      { label: "Roadmap", href: "/roadmap" },
      { label: "Changelog", href: "/changelog" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Guides", href: "/topics" },
      { label: "Blog", href: "/blog" },
      { label: "Examples", href: "/examples" },
      { label: "HTML to React", href: "/tools/html-to-react" },
      { label: "Help and support", href: "/support" },
    ],
  },
  {
    title: "Compare",
    links: [
      { label: "vs DivMagic", href: "/compare/element-armory-vs-divmagic" },
      { label: "vs SnipCSS", href: "/compare/element-armory-vs-snipcss" },
      { label: "vs CSS Scan", href: "/compare/element-armory-vs-css-scan" },
      { label: "vs CopyCSS", href: "/compare/element-armory-vs-copycss" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Log in", href: "/sign-in" },
      { label: "My account", href: "/account" },
    ],
  },
];

const LEGAL: FooterLink[] = [
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
  { label: "Cookies", href: "/cookies" },
  { label: "Sitemap", href: "/url-sitemap" },
];

function Horizon(): ReactElement {
  return (
    <div className="footer__horizon" aria-hidden="true">
      <svg className="footer__ground" viewBox="0 0 1200 60" preserveAspectRatio="none">
        <path d="M0 40 C120 22 220 50 340 38 S560 18 680 34 S900 52 1020 30 S1150 26 1200 36" />
      </svg>
      <Doodle shape="bubble" width={96} style={{ left: "10%", bottom: 30 }} />
      <Doodle shape="cursor" width={64} style={{ left: "31%", bottom: 22 }} />
      <span className="footer__note">see you on your next capture</span>
      <Doodle shape="star" width={30} tone="accent" style={{ left: "71%", bottom: 40 }} />
      <Doodle shape="bot" width={84} style={{ left: "80%", bottom: 24 }} />
    </div>
  );
}

export function Footer(): ReactElement {
  return (
    <footer className="footer">
      <div className="footer__top">
        <div className="footer__brand">
          <Link href="/" className="footer__logo" aria-label="Element Armory home">
            <Image src="/logo.png" alt="" width={30} height={30} />
            Element Armory
          </Link>
          <p>Capture UI from any site and rebuild it with AI.</p>
          <ChromeStoreCtaButton size="sm" arrow={false} />
        </div>
        <nav className="footer__columns" aria-label="Footer">
          {COLUMNS.map(({ title, links }) => (
            <div key={title}>
              <p className="footer__title">{title}</p>
              <ul>
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <Link href={href}>{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="footer__legal">
        <p>© {new Date().getFullYear()} Element Armory. All rights reserved.</p>
        <ul>
          {LEGAL.map(({ label, href }) => (
            <li key={href}>
              <Link href={href}>{label}</Link>
            </li>
          ))}
        </ul>
      </div>
      <Horizon />
    </footer>
  );
}
