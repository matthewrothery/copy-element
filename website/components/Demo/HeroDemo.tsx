"use client";

import type { ReactElement } from "react";
import { PauseButton } from "@/components/PauseButton";
import { WindowFrame } from "@/components/WindowFrame";
import { cx, SignupForm, TerminalLine } from "./parts";
import { useDemoTimeline } from "./useDemoTimeline";
import "./HeroDemo.css";

/* 1 cursor moves, 2 hover, 3 click, 4 toast, 5 new row, 6 prompt types, 7-9 AI answers */
const STEPS = [500, 900, 1700, 1900, 2400, 3400, 5200, 5800, 6600] as const;
const LOOP_MS = 11000;

function SamplePage({ step }: { step: number }): ReactElement {
  return (
    <div className="hero-demo__site">
      <div className="hero-demo__nav">
        <i className="hero-demo__mark" />
        Lumen
        <i className="demo-bar" />
        <i className="demo-bar" />
      </div>
      <div className="hero-demo__page">
        <div className="hero-demo__pitch">
          <strong>Plan projects your team actually finishes</strong>
          <i className="demo-bar" style={{ width: "90%" }} />
          <i className="demo-bar" style={{ width: "70%" }} />
        </div>
        <div className={cx("hero-demo__target", step === 2 && "is-hovered", step >= 3 && "is-picked")}>
          <span className="hero-demo__tag">form.signup-card</span>
          <SignupForm />
          <svg className={cx("hero-demo__cursor", step >= 1 && "is-there", step >= 3 && "is-clicked")} viewBox="0 0 24 24">
            <path d="M4 2 L5 19 L9.5 14.5 L13 22 L16 20.6 L12.6 13.4 L19 13 Z" />
          </svg>
        </div>
      </div>
      <div className={cx("hero-demo__toast", (step === 4 || step === 5) && "is-on")}>Captured · saved to your library</div>
    </div>
  );
}

function Popup({ captured }: { captured: boolean }): ReactElement {
  return (
    <div className="hero-demo__popup">
      <div className="hero-demo__popup-bar">
        Element Armory <span>{captured ? 3 : 2} / 25</span>
      </div>
      <div className="hero-demo__popup-button">Capture Element</div>
      <div className="hero-demo__rows">
        <div className={cx("hero-demo__row hero-demo__row--new", captured && "is-on")}>
          <i /> Signup form
        </div>
        <div className="hero-demo__row">
          <i /> Navbar with search
        </div>
        <div className="hero-demo__row">
          <i /> Pricing card
        </div>
      </div>
    </div>
  );
}

export function HeroDemo(): ReactElement {
  const { ref, step, paused, togglePaused } = useDemoTimeline(STEPS, LOOP_MS);
  return (
    <div className="hero-demo has-pause" ref={ref}>
      <p className="visually-hidden">
        Demo: a signup form is clicked on a website and saved to the Element Armory library. Claude Code then loads the
        capture and creates a SignupForm component from it.
      </p>
      <WindowFrame title="lumen.example/signup" aria-hidden="true">
        <div className="hero-demo__body">
          <SamplePage step={step} />
          <div className="hero-demo__side">
            <Popup captured={step >= 5} />
            <div className="demo-terminal hero-demo__terminal">
              <TerminalLine tone="muted">claude · ~/my-app</TerminalLine>
              <TerminalLine on={step >= 6}>
                &gt; <span className={cx("hero-demo__typed", step >= 6 && "is-on")}>build the form I captured</span>
              </TerminalLine>
              <TerminalLine on={step >= 7} tone="accent">
                ● element-armory · getLatestCapture
              </TerminalLine>
              <TerminalLine on={step >= 8} tone="muted">
                {"  → HTML + CSS (2.1 kb)"}
              </TerminalLine>
              <TerminalLine on={step >= 9} tone="ok">
                ✓ Created SignupForm.tsx
              </TerminalLine>
            </div>
          </div>
        </div>
      </WindowFrame>
      <PauseButton paused={paused} onToggle={togglePaused} label="product demo" />
    </div>
  );
}
