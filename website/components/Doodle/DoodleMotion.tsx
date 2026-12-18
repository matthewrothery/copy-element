"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const MOVING = ".doodle--bob, .doodle--twinkle";

/** Plays each moving doodle when it scrolls into view, and again the next time it does. Rendered once in the root layout. */
export function DoodleMotion(): null {
  const pathname = usePathname();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) target.classList.toggle("is-playing", isIntersecting);
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    document.querySelectorAll(MOVING).forEach((doodle) => observer.observe(doodle));
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
