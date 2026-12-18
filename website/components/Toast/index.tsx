import type { ReactElement } from "react";
import "./Toast.css";

/** Short confirmation at the bottom of the screen. Keep it mounted so screen readers notice the change. */
export function Toast({ message }: { message: string | null }): ReactElement {
  return (
    <div className="toast" role="status" data-visible={message !== null || undefined}>
      {message}
    </div>
  );
}
