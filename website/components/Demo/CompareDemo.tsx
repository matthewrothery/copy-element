"use client";

import type { ReactElement } from "react";
import { Code2, ImageIcon } from "lucide-react";
import { cx, SignupForm, TerminalLine } from "./parts";
import { useDemoTimeline } from "./useDemoTimeline";
import "./CompareDemo.css";

const STEPS = [400, 700, 1000, 1300, 1600, 1900, 2300] as const;

export function CompareDemo(): ReactElement {
  const { ref, step, replay } = useDemoTimeline(STEPS);
  return (
    <div className="compare-demo" ref={ref} onPointerEnter={replay}>
      <div className="compare-demo__card">
        <ImageIcon aria-hidden="true" />
        <h3>With a screenshot</h3>
        <p>Your AI estimates fonts, spacing and colors. You fix the gaps one prompt at a time.</p>
        <div className="compare-demo__stage" aria-hidden="true">
          <SignupForm small className="compare-demo__photo" />
          <SignupForm small className={cx("compare-demo__guess", step >= 1 && "is-off")} />
          <span className={cx("compare-demo__miss demo-fade", step >= 2 && "is-on")}>font ≠ Inter</span>
          <span className={cx("compare-demo__miss demo-fade", step >= 4 && "is-on")}>+6px padding</span>
          <span className={cx("compare-demo__miss demo-fade", step >= 6 && "is-on")}>radius 2px?</span>
        </div>
      </div>
      <div className="compare-demo__card compare-demo__card--ours">
        <Code2 aria-hidden="true" />
        <h3>With Element Armory</h3>
        <p>Your AI reads the HTML and the styles that apply, then maps them to your own tokens and components.</p>
        <div className="compare-demo__stage" aria-hidden="true">
          <div className="demo-terminal compare-demo__code">
            <TerminalLine on={step >= 1}>
              <em>.signup-card</em> {"{"}
            </TerminalLine>
            <TerminalLine on={step >= 2}>
              {"  padding: "}
              <b>16px</b>;
            </TerminalLine>
            <TerminalLine on={step >= 3}>
              {"  border-radius: "}
              <b>12px</b>;
            </TerminalLine>
            <TerminalLine on={step >= 4}>
              {"  background: "}
              <b>#fff</b>;
            </TerminalLine>
            <TerminalLine on={step >= 5}>{"}"}</TerminalLine>
          </div>
          <SignupForm small className={cx("demo-fade", step >= 6 && "is-on")} />
          <span className={cx("compare-demo__match demo-fade", step >= 7 && "is-on")}>✓ Same styles</span>
        </div>
      </div>
    </div>
  );
}
