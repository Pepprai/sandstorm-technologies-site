{
  const menu = document.querySelector('.menu'), nav = document.getElementById('nav');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    menu.textContent = open ? 'Close' : 'Menu';
  };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Where contact messages go. Empty until the live inbox is connected, and
  // while it is empty the form says plainly that nothing was sent.
  const ENDPOINT = '';
  const form = document.getElementById('contact');
  if (form) {
    const note = form.querySelector('.note'), btn = form.querySelector('.btn');
    const pick = () => { const r = document.getElementById('t-' + location.hash.slice(1)); if (r) r.checked = true; };
    pick();
    addEventListener('hashchange', pick);
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const bad = [...form.querySelectorAll('[required]')].filter(i => {
        const no = !i.checkValidity();
        i.setAttribute('aria-invalid', no);
        return no;
      });
      if (bad.length) {
        note.textContent = bad[0].id === 'email' ? 'Enter an email address we can reply to.' : 'Enter your name.';
        bad[0].focus();
        return;
      }
      const data = Object.fromEntries(new FormData(form));
      if (data.website) return;
      if (!ENDPOINT) { note.textContent = 'This form isn’t taking messages yet, so yours was not sent.'; return; }
      btn.disabled = true;
      note.textContent = 'Sending…';
      try {
        const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        if (!r.ok) throw new Error(r.status);
        form.reset();
        note.textContent = 'Message sent. We’ll reply by email.';
      } catch {
        note.textContent = 'Your message didn’t send. Check your connection and try again.';
      }
      btn.disabled = false;
    });
  }
}
