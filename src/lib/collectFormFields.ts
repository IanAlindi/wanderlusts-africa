export type EnquiryField = { label: string; value: string };

/**
 * Walks a form's labelled inputs/selects/textareas in DOM order and pairs
 * each with its <label for> text, so forms don't need `name` attributes
 * duplicated everywhere. Pass `extra` for values that live outside normal
 * form controls (e.g. toggle-chip selections held in React state).
 */
export function collectFormFields(
  form: HTMLFormElement,
  extra: EnquiryField[] = []
): EnquiryField[] {
  const fields: EnquiryField[] = [];
  const controls = form.querySelectorAll<
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
  >("input[id], select[id], textarea[id]");

  controls.forEach((el) => {
    const label = form.querySelector<HTMLLabelElement>(
      `label[for="${el.id}"]`
    );
    const labelText = label?.textContent?.trim() || el.id;
    fields.push({ label: labelText, value: el.value ?? "" });
  });

  return [...fields, ...extra];
}
