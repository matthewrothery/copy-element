"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactElement } from "react";

/** Real pages only, so the menu passes link equity to pages that can rank. */
const NAV = [
  { label: "Product", href: "/product" },
  { label: "Examples", href: "/examples" },
  { label: "Pricing", href: "/pricing" },
  { label: "Guides", href: "/topics" },
];

export function NavLinks(): ReactElement {
  const pathname = usePathname();

  function current(href: string): "page" | "true" | undefined {
    if (href === pathname) return "page";
    if (pathname.startsWith(`${href}/`)) return "true";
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
