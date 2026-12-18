"use client";

import type { ReactElement, ReactNode } from "react";
import { WindowFrame } from "@/components/WindowFrame";
import { cx, TerminalLine } from "./parts";
import { useDemoTimeline } from "./useDemoTimeline";
import "./LibraryDemo.css";

const STEPS = [600, 1400, 2200, 2600] as const;

const SLOTS: { name: string; art: ReactNode }[] = [
  { name: "Signup button", art: <span className="library-demo__button">Get started</span> },
  {
    name: "Pricing card",
    art: (
      <div className="library-demo__price">
        Team <strong>$24</strong>
        <i className="demo-bar" />
        <span>Start trial</span>
      </div>
    ),
  },
  {
    name: "Navbar",
    art: (
      <div className="library-demo__navbar">
        <i />
        <i className="demo-bar" />
        <i className="demo-bar" />
        <span />
      </div>
    ),
  },
];

export function LibraryDemo(): ReactElement {
  const { ref, step, replay } = useDemoTimeline(STEPS);
  const captured = Math.min(step, SLOTS.length);
  return (
    <div className="library-demo" ref={ref} onPointerEnter={replay}>
      <p className="visually-hidden">
        Demo: a signup button, a pricing card and a navbar are captured one after another, then an AI tool is asked to
        build a pricing page from them.
      </p>
      <WindowFrame title="Element Armory · Library" aside={`${captured} / 3 captured`} aria-hidden="true">
        <div className="library-demo__body">
          <div className="library-demo__slots">
            {SLOTS.map(({ name, art }, index) => (
              <div key={name} className={cx("library-demo__slot", captured > index && "is-filled")}>
                <span className="library-demo__number">{index + 1}</span>
                <div className="library-demo__art">{art}</div>
                <span className="library-demo__name">{name}</span>
              </div>
            ))}
          </div>
          <div className={cx("library-demo__done demo-fade", step >= 4 && "is-on")}>
            <span className="library-demo__note">now your AI can use them</span>
            <div className="demo-terminal library-demo__prompt">
              <TerminalLine>&gt; build a pricing page from my captures</TerminalLine>
            </div>
          </div>
        </div>
      </WindowFrame>
    </div>
  );
}
