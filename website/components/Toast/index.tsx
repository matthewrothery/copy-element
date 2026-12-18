"use client";

import { useEffect, useRef, useState, type ReactElement } from "react";
import "./Toast.css";

const SHOW_MS = 2500;

/** Short confirmation at the bottom of the screen. Stays mounted so screen readers notice the change. */
export function Toast({ message, visible }: { message: string; visible: boolean }): ReactElement {
  return (
    <div className="toast" role="status" data-visible={visible || undefined}>
      {message}
    </div>
  );
}

/** A new message restarts the timer; the text stays put while the toast fades out. */
export function useToast(): { toast: ReactElement; showToast: (message: string) => void } {
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function showToast(next: string): void {
    clearTimeout(timer.current);
    setMessage(next);
    setVisible(true);
    timer.current = setTimeout(() => setVisible(false), SHOW_MS);
  }

  return { toast: <Toast message={message} visible={visible} />, showToast };
}
