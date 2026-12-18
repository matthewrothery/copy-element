import Link from "next/link";
import type { ButtonHTMLAttributes, ReactElement, ReactNode } from "react";
import "./Button.css";

export type ButtonStyle = {
  variant?: "primary" | "secondary";
  size?: "sm" | "md" | "lg";
  pill?: boolean;
  className?: string;
};

type ButtonProps = ButtonStyle & { children: ReactNode } & (
    | { href: string; onClick?: () => void }
    | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)
  );

export function buttonClass({ variant = "primary", size = "md", pill, className }: ButtonStyle): string {
  return ["btn", `btn--${variant}`, `btn--${size}`, pill && "btn--pill", className].filter(Boolean).join(" ");
}

export function ArrowIcon(): ReactElement {
  return (
    <svg className="btn__arrow" width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M4 10h11m-4-5 5 5-5 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A link when `href` is set (external links open a new tab), otherwise a button. */
export function Button({ variant, size, pill, className, children, ...rest }: ButtonProps): ReactElement {
  const classes = buttonClass({ variant, size, pill, className });

  if (rest.href === undefined) {
    return (
      <button type="button" {...rest} className={classes}>
        {children}
      </button>
    );
  }
  const { href, onClick } = rest;
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} onClick={onClick} className={classes}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} onClick={onClick} className={classes} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}
