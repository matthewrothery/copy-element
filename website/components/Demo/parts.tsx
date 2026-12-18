import type { ReactElement, ReactNode } from "react";
import "./Demo.css";

/** Joins class names, skipping the ones that are off. */
export function cx(...names: (string | false | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}

export function SignupForm({ small, className }: { small?: boolean; className?: string }): ReactElement {
  return (
    <div className={cx("demo-form", small && "demo-form--small", className)}>
      <div className="demo-form__title">Create your account</div>
      <div className="demo-form__field">you@company.com</div>
      <div className="demo-form__field">Password</div>
      <div className="demo-form__button">Sign up free</div>
    </div>
  );
}

type TerminalLineProps = {
  on?: boolean;
  tone?: "muted" | "accent" | "ok";
  children: ReactNode;
};

export function TerminalLine({ on = true, tone, children }: TerminalLineProps): ReactElement {
  return (
    <span className={cx("demo-terminal__line demo-fade", tone && `demo-terminal__line--${tone}`, on && "is-on")}>
      {children}
    </span>
  );
}
