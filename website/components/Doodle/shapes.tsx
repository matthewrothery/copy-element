import type { ReactElement } from "react";

export type DoodleShape = "bubble" | "bot" | "cursor" | "star" | "box" | "dash";

const round = { strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Strokes inherit `currentColor`; `doodle__paper` and `doodle__accent` take their colours from Doodle.css. */
export const DOODLE_SHAPES: Record<DoodleShape, { viewBox: string; art: ReactElement }> = {
  bubble: {
    viewBox: "0 0 120 100",
    art: (
      <g strokeWidth="3" {...round}>
        <path
          className="doodle__paper"
          d="M18 20 C30 6 92 4 106 22 C118 38 110 62 88 68 C72 72 52 72 40 70 L22 88 L28 66 C10 60 6 34 18 20 Z"
        />
        <path d="M48 30 L36 40 L48 50 M72 30 L84 40 L72 50 M64 26 L56 54" />
      </g>
    ),
  },
  bot: {
    viewBox: "0 0 110 120",
    art: (
      <g strokeWidth="3" {...round}>
        <path d="M55 14 L55 28" />
        <circle cx="55" cy="10" r="5" />
        <path
          className="doodle__paper"
          d="M22 34 C20 28 88 26 90 34 C94 52 94 74 88 86 C70 92 38 92 22 86 C16 72 18 50 22 34 Z"
        />
        <circle className="doodle__ink" cx="42" cy="56" r="4" />
        <circle className="doodle__ink" cx="70" cy="56" r="4" />
        <path d="M42 72 Q56 82 70 72 M14 52 L8 50 M14 64 L6 66 M98 52 L104 48 M98 64 L106 66 M34 98 L30 114 M76 98 L80 114" />
      </g>
    ),
  },
  cursor: {
    viewBox: "0 0 90 90",
    art: (
      <g strokeWidth="3" {...round}>
        <path className="doodle__paper" d="M20 14 L24 66 L36 54 L48 78 L58 73 L46 50 L64 48 Z" />
        <path className="doodle__accent" d="M62 16 L70 8 M70 28 L82 26 M56 8 L56 2" />
      </g>
    ),
  },
  star: {
    viewBox: "0 0 60 60",
    art: (
      <path
        strokeWidth="3"
        strokeLinejoin="round"
        d="M30 4 C32 20 40 28 56 30 C40 32 32 40 30 56 C28 40 20 32 4 30 C20 28 28 20 30 4 Z"
      />
    ),
  },
  box: {
    viewBox: "0 0 120 100",
    art: (
      <g strokeWidth="3" {...round}>
        <path className="doodle__paper" d="M14 22 C40 18 80 18 106 22 C108 44 108 64 104 84 C78 88 42 88 16 84 C12 62 12 42 14 22 Z" />
        <path d="M14 36 C44 34 76 34 106 36" />
        <path className="doodle__accent" strokeWidth="4" d="M28 52 L60 50 M28 64 L84 62 M28 74 L48 74" />
        <circle className="doodle__ink" cx="24" cy="29" r="1" />
        <circle className="doodle__ink" cx="33" cy="29" r="1" />
      </g>
    ),
  },
  dash: {
    viewBox: "0 0 60 30",
    art: <path strokeWidth="3" strokeLinecap="round" d="M4 24 L56 6" />,
  },
};
