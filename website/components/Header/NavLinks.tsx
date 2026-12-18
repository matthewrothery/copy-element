"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactElement } from "react";

const NAV = [
  { label: "How it works", href: "/#how" },
  { label: "MCP for AI", href: "/#mcp" },
  { label: "Pricing", href: "/pricing" },
  { label: "Guides", href: "/topics" },
];

/** On the homepage, the link whose section crosses a line 35% down the screen. */
function useActiveSection(enabled: boolean): string | null {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          setActive((current) => (isIntersecting ? target.id : current === target.id ? null : current));
        }
      },
      { rootMargin: "-35% 0px -65% 0px" },
    );
    for (const { href } of NAV) {
      const section = href.startsWith("/#") ? document.getElementById(href.slice(2)) : null;
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [enabled]);

  return enabled ? active : null;
}

export function NavLinks(): ReactElement {
  const pathname = usePathname();
  const section = useActiveSection(pathname === "/");

  function current(href: string): "page" | "true" | undefined {
    if (href === pathname) return "page";
    if (href === `/#${section}` || pathname.startsWith(`${href}/`)) return "true";
    return undefined;
  }

  return (
    <>
      {NAV.map(({ label, href }) => (
        <Link key={href} href={href} aria-current={current(href)}>
          {label}
        </Link>
      ))}
    </>
  );
}
