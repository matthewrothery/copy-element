"use client";

import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent, type ReactElement, type ReactNode } from "react";

const SCROLL_THRESHOLD_PX = 8;

/** The header's client part: the line that appears on scroll, and closing the mobile menu. */
export function HeaderShell({ children }: { children: ReactNode }): ReactElement {
  const ref = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = (): void => setScrolled(window.scrollY > SCROLL_THRESHOLD_PX);
    const onPointerDown = (event: PointerEvent): void => {
      const menu = ref.current?.querySelector("details");
      if (menu?.open && !menu.contains(event.target as Node)) menu.open = false;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  function closeOnEscape(event: KeyboardEvent): void {
    const menu = ref.current?.querySelector("details");
    if (event.key !== "Escape" || !menu?.open) return;
    menu.open = false;
    menu.querySelector("summary")?.focus();
  }

  function closeOnFocusOut(event: FocusEvent): void {
    const menu = ref.current?.querySelector("details");
    if (menu?.open && !menu.contains(event.relatedTarget as Node | null)) menu.open = false;
  }

  function closeOnLink(event: MouseEvent): void {
    if ((event.target as Element).closest("a")) ref.current?.querySelector("details")?.removeAttribute("open");
  }

  return (
    <header
      ref={ref}
      className={scrolled ? "header header--scrolled" : "header"}
      onKeyDown={closeOnEscape}
      onClick={closeOnLink}
      onBlur={closeOnFocusOut}
    >
      {children}
    </header>
  );
}
