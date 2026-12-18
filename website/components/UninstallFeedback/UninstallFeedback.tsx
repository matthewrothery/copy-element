"use client";

import { useState } from "react";
import { FormDone, FormMessage, SubmitButton } from "@/components/Form";
import { findFormError } from "@/lib/formError";
import "./UninstallFeedback.css";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

const REASONS: { value: string; label: string }[] = [
  { value: "not-using", label: "I don't use it enough" },
  { value: "not-working", label: "It didn't work as expected" },
  { value: "better-tool", label: "I found a better tool" },
  { value: "privacy", label: "Privacy or security concerns" },
  { value: "too-complex", label: "Too complex / too many features" },
  { value: "just-testing", label: "Just testing, don't need it" },
  { value: "other", label: "Other" },
];

type FormState = "idle" | "submitting" | "success";

export function UninstallFeedback(): React.ReactElement {
  const [reason, setReason] = useState<string>("");
  const [comment, setComment] = useState<string>("");
  const [state, setState] = useState<FormState>("idle");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (state === "submitting") return;
    setAttempt((n) => n + 1);
    const problem = findFormError(e.currentTarget);
    setError(problem?.message ?? "");
    if (problem) return;

    setState("submitting");
    try {
      const res = await fetch(`${API_BASE}/api/feedback/uninstall`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason, comment: comment.trim() || undefined }),
      });
      if (!res.ok) throw new Error("Request failed");
      setState("success");
    } catch {
      setError("Something went wrong. Please try again.");
      setState("idle");
    }
  }

  if (state === "success") {
    return (
      <FormDone title="Thanks for the feedback.">
        We read every response. It helps us make Element Armory better for the developers who stay.
      </FormDone>
    );
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <fieldset
        className="reasons"
        aria-describedby={error ? "uf-error" : undefined}
        aria-invalid={error !== "" && reason === "" ? true : undefined}
      >
        <legend>Why did you uninstall?</legend>
        {REASONS.map(({ value, label }) => (
          <label key={value} className="reasons__option">
            <input
              type="radio"
              name="reason"
              value={value}
              checked={reason === value}
              onChange={() => setReason(value)}
              required
              data-error="Pick the reason that fits best."
            />
            {label}
          </label>
        ))}
      </fieldset>

      <div className="form__field">
        <label htmlFor="uf-comment">Anything else? (optional)</label>
        <textarea
          id="uf-comment"
          className="form__input"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
          placeholder="Tell us more..."
          rows={4}
        />
      </div>

      {error && (
        <FormMessage key={attempt} id="uf-error" tone="error">
          {error}
        </FormMessage>
      )}
      <SubmitButton busy={state === "submitting"}>Send Feedback</SubmitButton>
    </form>
  );
}
