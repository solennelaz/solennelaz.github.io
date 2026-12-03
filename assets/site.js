// Reading Diet sign-up. The Google Form feeds a Sheet; a daily task sends a confirmation email.
const SIGNUP_LIVE = location.hostname.endsWith('github.io');
const FORM_POST = 'https://docs.google.com/forms/d/e/1FAIpQLSdHmzU61W--HUYJiblp96pj1l8W36Uxv0exLrA72axWYc0XFQ/formResponse';
document.addEventListener('submit', async (e) => {
  const f = e.target.closest('form[data-signup]'); if (!f) return;
  e.preventDefault();
  const inp = f.querySelector('input'), btn = f.querySelector('button'), note = f.querySelector('.credit');
  const email = inp.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) { inp.focus(); note.textContent = 'That doesn’t look like an email address.'; return; }
  btn.disabled = true; btn.textContent = 'Sending…';
  try {
    if (SIGNUP_LIVE) await fetch(FORM_POST, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ 'entry.159569348': email }) });
    const done = document.createElement('p'); done.className = 'done';
    done.textContent = 'Thank you. Check your inbox: reply “yes” to the email from me and Day 1 arrives the next morning.';
    f.replaceChildren(done); f.querySelector('.done').setAttribute('role', 'status');
  } catch (_) {
    btn.disabled = false; btn.textContent = 'Start the month';
    note.textContent = 'That didn’t go through. Please try again in a moment.';
  }
});

// Deck rail: previous/next buttons and arrow keys
document.querySelectorAll('.alldecks').forEach(sec => {
  const rail = sec.querySelector('.rail'), btns = sec.querySelectorAll('[data-rail]');
  if (!rail) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step = () => (rail.querySelector('.deck')?.getBoundingClientRect().width || 230) * 2;
  const go = d => rail.scrollBy({ left: d * step(), behavior: reduce ? 'auto' : 'smooth' });
  const sync = () => { btns[0].disabled = rail.scrollLeft < 4; btns[1].disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 4; };
  btns.forEach(b => b.addEventListener('click', () => go(+b.dataset.rail)));
  rail.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
  rail.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync();
});

// Preview only (not on github.io): remember the page and scroll position, so a republish
// of the preview artifact brings me back where I was instead of the home page.
(() => {
  if (location.hostname.endsWith('github.io')) return;
  const K = 'showroom-pos', name = u => { const f = (u || '').split(/[?#]/)[0].split('/').pop(); return /\.html$/.test(f) ? f : 'index.html'; };
  const here = name(location.pathname);
  const put = (p, y) => { try { localStorage.setItem(K, JSON.stringify({ p, y, t: Date.now() })); } catch (e) {} };
  let saved = null; try { saved = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) {}
  if (saved && Date.now() - saved.t < 12 * 3600e3) {
    if (saved.p !== here && here === 'index.html') { location.replace(saved.p); return; }
    if (saved.p === here && saved.y > 0) {
      const go = () => scrollTo(0, saved.y);
      go(); addEventListener('load', go); setTimeout(go, 600);
    }
  }
  let tm; addEventListener('scroll', () => { clearTimeout(tm); tm = setTimeout(() => put(here, Math.round(scrollY)), 250); }, { passive: true });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || a.target === '_blank') return;
    const h = a.getAttribute('href'); if (/^https?:|^mailto:|^#/.test(h)) return;
    put(name(h), 0);
  });
  if (!saved || saved.p !== here) put(here, 0);
})();
