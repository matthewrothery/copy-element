"use client";

import { useState, type ReactElement } from "react";
import { PauseButton } from "@/components/PauseButton";
import { AI_TOOLS } from "./logos";
import { ToolLogo } from "./ToolLogo";
import "./LogoMarquee.css";

function LogoRow({ copy = false }: { copy?: boolean }): ReactElement {
  return (
    <ul className="logo-marquee__row" aria-hidden={copy || undefined}>
      {AI_TOOLS.map(({ name }) => (
        <li key={name}>
          <ToolLogo name={name} />
          {name}
        </li>
      ))}
    </ul>
  );
}

/** Moves until paused. Under reduced motion it is a plain wrapped list and the button is hidden. */
export function LogoMarquee(): ReactElement {
  const [paused, setPaused] = useState(false);
  return (
    <div className="logo-marquee has-pause">
      <p className="logo-marquee__title">Works with the AI tools you already use</p>
      <div className="logo-marquee__window">
        <div className="logo-marquee__track" data-paused={paused || undefined}>
          <LogoRow />
          <LogoRow copy />
        </div>
      </div>
      <PauseButton paused={paused} onToggle={() => setPaused(!paused)} label="logo animation" />
    </div>
  );
}
