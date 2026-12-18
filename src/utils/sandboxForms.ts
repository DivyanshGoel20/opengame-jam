/**
 * OpenGame runs the game in a sandboxed iframe without `allow-forms`. There the
 * browser drops every form submission before its `submit` event fires, so no
 * onSubmit handler would ever run. Cancel the native submission and dispatch the
 * event ourselves: it behaves the same inside and outside the sandbox.
 */
const submit = (form: HTMLFormElement, submitter: HTMLElement | null) => {
  if (!form.reportValidity()) return;
  form.dispatchEvent(
    new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter })
  );
};

export const installSandboxForms = () => {
  // Pressing Enter in a form with a submit button also arrives here as a click.
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || !(e.target instanceof Element)) return;
    const button = e.target.closest<HTMLButtonElement>('button[type="submit"]');
    if (!button?.form || button.disabled) return;
    e.preventDefault();
    submit(button.form, button);
  });

  // A form with no submit button, such as the address bar, only has Enter.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing || e.defaultPrevented) return;
    const input = e.target;
    if (!(input instanceof HTMLInputElement) || !input.form) return;
    if (input.form.querySelector('[type="submit"]')) return;
    e.preventDefault();
    submit(input.form, null);
  });
};
