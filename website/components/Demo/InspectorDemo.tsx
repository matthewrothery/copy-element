"use client";

import type { ReactElement } from "react";
import { WindowFrame } from "@/components/WindowFrame";
import { cx, SignupForm } from "./parts";
import { useDemoTimeline } from "./useDemoTimeline";
import "./InspectorDemo.css";

const STEPS = [300, 1300, 2300, 3300, 4300] as const;

/** Which part of the form each style belongs to. */
const STYLES = [
  { name: "padding", value: "20px", part: "card" },
  { name: "border-radius", value: "12px", part: "card" },
  { name: "font", value: "800 18px Inter", part: "title" },
  { name: "background", value: "#4f46e5", part: "button" },
  { name: "border", value: "1px solid #e5e7eb", part: "card" },
] as const;

export function InspectorDemo(): ReactElement {
  const { ref, step, replay } = useDemoTimeline(STEPS);
  const active = STYLES[step - 1];
  return (
    <div className="inspector-demo" ref={ref} onPointerEnter={replay}>
      <p className="visually-hidden">
        Demo: a captured signup form next to the padding, corner radius, font, background and border that came with it.
      </p>
      <WindowFrame title="Element Armory · Signup form" aria-hidden="true">
        <div className="inspector-demo__body">
          <div className="inspector-demo__preview" data-part={active?.part}>
            <SignupForm />
          </div>
          <div className="inspector-demo__styles">
            <p className="inspector-demo__title">Captured styles</p>
            {STYLES.map((style) => (
              <div key={style.name} className={cx("inspector-demo__row", style === active && "is-on")}>
                <span>{style.name}</span>
                <span>{style.value}</span>
              </div>
            ))}
          </div>
        </div>
      </WindowFrame>
    </div>
  );
}
