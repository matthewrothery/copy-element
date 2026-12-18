import type { ReactElement } from "react";
import "./PauseButton.css";

type PauseButtonProps = {
  paused: boolean;
  onToggle: () => void;
  /** What moves, for the accessible name: "Pause logo animation". */
  label: string;
};

/**
 * Stops anything that moves for more than five seconds (WCAG 2.2.2). An icon in the corner of its
 * parent, which needs `position: relative` and the `has-pause` class. Shown on hover and keyboard
 * focus, always on touch screens, and hidden under reduced motion, where nothing moves.
 */
export function PauseButton({ paused, onToggle, label }: PauseButtonProps): ReactElement {
  const name = `${paused ? "Play" : "Pause"} ${label}`;
  return (
    <button type="button" className="pause-button" onClick={onToggle} aria-label={name} title={name}>
      <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true">
        <path d={paused ? "M4 2l10 6-10 6z" : "M3 2h3.5v12H3zM9.5 2H13v12H9.5z"} />
      </svg>
    </button>
  );
}
