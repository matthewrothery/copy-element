"use client";

import { useEffect, useRef, useState } from "react";
import { FormDone, FormMessage, SubmitButton } from "@/components/Form";
import { findFormError, type FormError } from "@/lib/formError";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

const TOPICS = [
  "Bug report",
  "Billing question",
  "Feature request",
  "Account issue",
  "Other",
] as const;

const MAX_MESSAGE = 2000;

type FormState = "idle" | "submitting" | "success";

export function SupportForm(): React.ReactElement {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<FormState>("idle");
  const [error, setError] = useState<FormError | null>(null);
  const [attempt, setAttempt] = useState(0);
  const loadedAtRef = useRef<number>(0);
  const [honeypot, setHoneypot] = useState("");

  useEffect(() => {
    loadedAtRef.current = Date.now();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (state === "submitting") return;
    setAttempt((n) => n + 1);
    const problem = findFormError(e.currentTarget);
    setError(problem);
    if (problem) return;

    setState("submitting");

    try {
      const res = await fetch(`${API_BASE}/api/support/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), topic, message: message.trim(), _loadedAt: loadedAtRef.current, website: honeypot }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({})) as { error?: string };
        setError({ field: "", message: body.error ?? "Something went wrong. Please try again." });
        setState("idle");
        return;
      }
      setState("success");
    } catch {
      setError({ field: "", message: "Something went wrong. Please try again." });
      setState("idle");
    }
  }

  if (state === "success") {
    return (
      <FormDone title="Message sent.">
        We&apos;ll get back to you at {email}. You can also reach us directly at{" "}
        <a className="text-link" href="mailto:support@elementarmory.com">
          support@elementarmory.com
        </a>
        .
      </FormDone>
    );
  }

  /** What every control needs to report its own problem. */
  function errorProps(id: string): { id: string; "aria-invalid"?: true; "aria-describedby"?: string } {
    return error?.field === id ? { id, "aria-invalid": true, "aria-describedby": "sf-error" } : { id };
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="form__field">
        <label htmlFor="sf-name">Name</label>
        <input
          {...errorProps("sf-name")}
          type="text"
          className="form__input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
          pattern=".*\S.*"
          required
          data-error="Enter your name."
          autoComplete="name"
        />
      </div>

      <div className="form__field">
        <label htmlFor="sf-email">Email</label>
        <input
          {...errorProps("sf-email")}
          type="email"
          className="form__input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
          data-error="Enter an email address we can reply to."
          autoComplete="email"
        />
      </div>

      <div className="form__field">
        <label htmlFor="sf-topic">Topic</label>
        <select
          {...errorProps("sf-topic")}
          className="form__input"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          required
          data-error="Pick a topic."
        >
          <option value="" disabled>
            Select a topic
          </option>
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="form__field">
        <label htmlFor="sf-message">Message</label>
        <textarea
          {...errorProps("sf-message")}
          className="form__input"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={MAX_MESSAGE}
          placeholder="Describe your issue or question in detail..."
          rows={6}
          required
          data-error="Write a message so we know how to help."
        />
        <span className="form__count">
          {message.length}/{MAX_MESSAGE}
        </span>
      </div>

      <div className="form__trap" aria-hidden="true">
        <input
          type="text"
          name="website"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {error && (
        <FormMessage key={attempt} id="sf-error" tone="error">
          {error.message}
        </FormMessage>
      )}
      <SubmitButton busy={state === "submitting"}>Send Message</SubmitButton>
    </form>
  );
}
