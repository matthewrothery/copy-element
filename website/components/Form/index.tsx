import type { ReactElement, ReactNode } from "react";
import { Button } from "@/components/Button";
import "./Form.css";

/** Announced when it appears. `id` is what invalid fields point to with aria-describedby. */
export function FormMessage({ id, tone, children }: { id?: string; tone: "error" | "success"; children: ReactNode }): ReactElement {
  return (
    <p id={id} className={`form-message form-message--${tone}`} role={tone === "error" ? "alert" : "status"}>
      {children}
    </p>
  );
}

export function SubmitButton({ busy, children }: { busy: boolean; children: ReactNode }): ReactElement {
  return (
    <Button type="submit" aria-disabled={busy}>
      {busy && <span className="spinner" aria-hidden="true" />}
      {children}
    </Button>
  );
}

export function FormDone({ title, children }: { title: string; children: ReactNode }): ReactElement {
  return (
    <div className="form-done" role="status">
      <p className="form-done__title">{title}</p>
      <p>{children}</p>
    </div>
  );
}
