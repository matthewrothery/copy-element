export type FormError = { field: string; message: string };

/**
 * First control the browser considers invalid: moves focus to it and returns its message.
 * The message comes from the control's `data-error`, so wording stays next to the field.
 */
export function findFormError(form: HTMLFormElement): FormError | null {
  const control = form.querySelector<HTMLElement>("input:invalid, select:invalid, textarea:invalid");
  if (!control) return null;
  control.focus();
  return { field: control.id || (control.getAttribute("name") ?? ""), message: control.dataset.error ?? "Check this field." };
}
