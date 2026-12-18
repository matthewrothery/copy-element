"use client";

import { useEffect, useState, type ReactElement } from "react";
import "./CopyCommand.css";

type CopyState = "idle" | "copied" | "failed";

const MESSAGES: Record<CopyState, string> = {
  idle: "",
  copied: "Copied to clipboard",
  failed: "Copy failed. Select the command and copy it by hand.",
};

/** A shell command that copies itself on click, with a Copy button. */
export function CopyCommand({ command, label }: { command: string; label: string }): ReactElement {
  const [state, setState] = useState<CopyState>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(command);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  return (
    // Clicking anywhere on the block copies; the button is the keyboard and screen reader control, and its click bubbles here.
    <div className="copy-command" onClick={copy}>
      <pre className="copy-command__code" tabIndex={0} aria-label={label}>
        <code>{command}</code>
      </pre>
      <button type="button" className="copy-command__button" aria-label="Copy command">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          {state === "copied" ? (
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          ) : (
            <>
              <rect x="8" y="8" width="12" height="12" rx="2" />
              <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
            </>
          )}
        </svg>
        {state === "copied" ? "Copied" : "Copy"}
      </button>
      <p className="visually-hidden" role="status">
        {MESSAGES[state]}
      </p>
    </div>
  );
}
