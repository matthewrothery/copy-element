import type { CSSProperties, ReactElement } from "react";
import { DOODLE_SHAPES, type DoodleShape } from "./shapes";
import "./Doodle.css";

type DoodleProps = {
  shape: DoodleShape;
  width: number;
  /** Plays each time it scrolls into view (see DoodleMotion), then rests. Static under reduced motion. */
  motion?: "bob" | "twinkle";
  tone?: "ink" | "accent" | "faint";
  className?: string;
  style?: CSSProperties;
};

/** Hand-drawn decoration, always hidden from assistive technology. */
export function Doodle({ shape, width, motion, tone = "ink", className, style }: DoodleProps): ReactElement {
  const { viewBox, art } = DOODLE_SHAPES[shape];
  const [, , w, h] = viewBox.split(" ").map(Number);
  const classes = ["doodle", `doodle--${tone}`, motion && `doodle--${motion}`, className].filter(Boolean).join(" ");
  return (
    <svg
      className={classes}
      style={style}
      viewBox={viewBox}
      width={width}
      height={Math.round((width * h) / w)}
      aria-hidden="true"
    >
      {art}
    </svg>
  );
}
