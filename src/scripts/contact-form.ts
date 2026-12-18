// Contact form handler. Replaces the hosted form backend of the original
// design: posts to PUBLIC_FORM_ENDPOINT (Formspree, Basin, Getform, …) and
// shows the existing success / error states.

export function initContactForm() {
  // Capture phase on document: runs before (and stops) any other submit handler.
  document.addEventListener(
    'submit',
    async (event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || form.id !== 'email-form') return;
      event.preventDefault();
      event.stopPropagation();

      const block = form.closest('.w-form');
      const done = block?.querySelector<HTMLElement>('.w-form-done');
      const fail = block?.querySelector<HTMLElement>('.w-form-fail');
      const button = form.querySelector<HTMLInputElement>('input[type="submit"]');
      const label = button?.value ?? '';
      const endpoint = form.dataset.endpoint ?? '';

      if (fail) fail.style.display = 'none';
      if (button) button.value = button.dataset.wait || label;

      let ok = true;
      if (endpoint) {
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            body: new FormData(form),
            headers: { Accept: 'application/json' },
          });
          ok = res.ok;
        } catch {
          ok = false;
        }
      } else {
        console.warn('[contact] PUBLIC_FORM_ENDPOINT is not set, so the message was not sent.');
      }

      if (button) button.value = label;
      if (ok) {
        form.reset();
        form.style.display = 'none';
        if (done) done.style.display = 'block';
      } else if (fail) {
        fail.style.display = 'block';
      }
    },
    true,
  );
}
