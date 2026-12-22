{
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sections fade in as they arrive.
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach(el => seen.observe(el));

  // Drifting sand behind the page heads. It pauses when off screen.
  document.querySelectorAll('canvas.sand').forEach(cv => {
    const cx = cv.getContext('2d');
    const tones = ['255,255,255', '255,255,255', '0,202,224'];
    let w, h, grains = [], t = 0, on = true;
    const grain = any => ({ x: any ? Math.random() * w : -10, y: Math.random() * h, v: .4 + Math.random() * 1.6, s: Math.random() * 1.6 + .3, a: Math.random() * .55 + .12, c: tones[Math.random() * 3 | 0], p: Math.random() * 6.28 });
    const size = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      w = r.width; h = r.height; cv.width = w * d; cv.height = h * d;
      cx.setTransform(d, 0, 0, d, 0, 0);
      grains = Array.from({ length: Math.min(800, w * h / 1100 | 0) }, () => grain(true));
    };
    const draw = () => {
      t += .006; cx.clearRect(0, 0, w, h);
      for (const g of grains) {
        g.x += g.v * (1 + .6 * Math.sin(t + g.p));
        g.y += (Math.sin(g.y * .012 + t * 3 + g.p) * .8 + Math.cos(g.x * .006 - t * 2) * .6) * .6;
        if (g.x > w + 10 || g.y < -10 || g.y > h + 10) Object.assign(g, grain(false));
        cx.fillStyle = `rgba(${g.c},${g.a})`; cx.fillRect(g.x, g.y, g.s * 2.2, g.s);
      }
      if (!still && on) requestAnimationFrame(draw);
    };
    size(); draw();
    addEventListener('resize', () => { size(); if (still) draw(); });
    if (!still) new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) draw(); }).observe(cv);
  });

  // The paragraph that blows away as you scroll.
  const text = document.getElementById('sandtext');
  if (text && !still) {
    const strip = document.getElementById('strip'), after = document.getElementById('stripAfter');
    const words = text.textContent.split(' ');
    text.setAttribute('role', 'text'); text.setAttribute('aria-label', text.textContent);
    text.innerHTML = words.map(w => '<span class="w" aria-hidden="true">' + [...w].map(c => `<span class="ch">${c}</span>`).join('') + '</span>').join(' ');
    const chars = [...text.querySelectorAll('.ch')]; let path;
    const measure = () => { const r = text.getBoundingClientRect(); path = chars.map(c => ({ t: c.offsetLeft / r.width * .4 + (c.offsetTop - text.offsetTop) / r.height * .2 + Math.random() * .12, x: 260 + Math.random() * 700, y: -140 + Math.random() * 120, r: (Math.random() - .5) * 160 })); };
    const move = () => {
      const r = strip.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      chars.forEach((c, i) => {
        const m = path[i], l = Math.min(1, Math.max(0, (p * 1.25 - m.t) / .3)), e = l * l;
        c.style.transform = l ? `translate(${m.x * e}px,${m.y * e}px) rotate(${m.r * e}deg) scale(${1 - .6 * e})` : '';
        c.style.opacity = 1 - l; c.style.color = l > .15 ? '#00CAE0' : '';
      });
      after.classList.toggle('show', p > .66);
    };
    measure(); move();
    addEventListener('resize', () => { measure(); move(); });
    addEventListener('scroll', () => requestAnimationFrame(move), { passive: true });
  } else document.getElementById('stripAfter')?.classList.add('show');

  // The rotating word.
  const blank = document.getElementById('blank');
  if (blank && !still) {
    const list = blank.dataset.words.split(','); let i = 0;
    setInterval(() => { blank.style.opacity = 0; setTimeout(() => { blank.textContent = list[i = (i + 1) % list.length]; blank.style.opacity = 1; }, 250); }, 2400);
  }

  // The hero panel steps through the three businesses, and stops while you point at it.
  const panel = document.getElementById('console');
  if (panel && !still) {
    const rows = [...panel.querySelectorAll('.crow')]; let i = 0, hold = false;
    const light = () => rows.forEach((r, n) => r.classList.toggle('lit', n === i));
    ['pointerenter', 'focusin'].forEach(e => panel.addEventListener(e, () => hold = true));
    ['pointerleave', 'focusout'].forEach(e => panel.addEventListener(e, () => hold = false));
    light();
    setInterval(() => { if (!hold) { i = (i + 1) % rows.length; light(); } }, 2700);
  }

  // A runner goes round the rollout loop and lights each step as it arrives.
  const loop = document.getElementById('loop');
  if (loop && !still) {
    const run = document.getElementById('runner'), nodes = [...loop.querySelectorAll('.node')];
    const list = loop.parentNode.querySelector('.osteps'), steps = [...list.children];
    let a = 0, on = false, last = 0, at = -1, wait = 0;
    list.classList.add('synced');
    const spin = now => {
      const dt = Math.min(50, now - last); last = now;
      if (wait > 0) wait -= dt; else a = (a + dt * .045) % 360;
      const n = Math.floor(a / 90) % 4;
      if (n !== at) { at = n; a = n * 90; wait = 1300; nodes.forEach((e, k) => e.classList.toggle('lit', k === n)); steps.forEach((e, k) => e.classList.toggle('lit', k === n)); }
      const r = a * Math.PI / 180;
      run.setAttribute('cx', 260 + 186 * Math.sin(r)); run.setAttribute('cy', 260 - 186 * Math.cos(r));
      if (on) requestAnimationFrame(spin);
    };
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(spin); } }).observe(loop);
  }

  const btn = document.querySelector('.nav-toggle'), nav = document.getElementById('nav');
  const setMenu = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
  btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
}

{
  // Where contact messages go. Empty until the live inbox is connected, and
  // while it is empty the form says plainly that nothing was sent.
  // GoHighLevel workflow "Sandstorm Technologies website - contact form webhook"
  const ENDPOINT = 'https://services.leadconnectorhq.com/hooks/UANpPsfW18GNBhzpsAMJ/webhook-trigger/X27xxvsc6ATBjdwscxIm';
  const form = document.getElementById('contact');
  if (form) {
    const note = form.querySelector('.note'), btn = form.querySelector('button');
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
      const name = data.name.trim(), [first, ...rest] = name.split(/\s+/);
      const body = { first_name: first, last_name: rest.join(' '), full_name: name, email: data.email, phone: data.phone, company: data.company, topic: data.topic, notes: data.message, source: 'sandstorm-technologies.com', page: location.pathname };
      btn.disabled = true;
      note.textContent = 'Sending…';
      try {
        const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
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
