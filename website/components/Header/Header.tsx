import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";
import { ChromeStoreCtaButton } from "@/components/ChromeStoreCtaButton";
import { HeaderShell } from "./HeaderShell";
import { NavLinks } from "./NavLinks";
import "./Header.css";

export function Header(): ReactElement {
  return (
    <HeaderShell>
      <div className="header__inner">
        <Link href="/" className="header__logo" aria-label="Element Armory home">
          <Image src="/logo.png" alt="" width={30} height={30} />
          Element Armory
        </Link>
        <nav className="header__nav" aria-label="Main">
          <NavLinks />
        </nav>
        <div className="header__actions">
          <Link href="/sign-in" className="header__login">
            Log in
          </Link>
          <ChromeStoreCtaButton size="sm" pill />
        </div>
        <details className="header__menu">
          <summary aria-label="Menu">
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </summary>
          <nav className="header__panel" aria-label="Mobile">
            <NavLinks />
            <Link href="/sign-in">Log in</Link>
            <ChromeStoreCtaButton arrow={false} />
          </nav>
        </details>
      </div>
    </HeaderShell>
  );
}
