// Shared behaviour for /worlds/ and /oikoumene/. Pages read fully without it.
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Site menu, same behaviour as the other pages
  const close = () => $$('.nav-group.open').forEach(g => { g.classList.remove('open'); g.firstElementChild.setAttribute('aria-expanded', 'false'); });
  $$('.nav-group-btn').forEach(b => b.addEventListener('click', e => {
    const g = b.parentElement, open = !g.classList.contains('open');
    close(); g.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)); e.stopPropagation();
  }));
  const burger = document.querySelector('.nav-burger'), panel = document.getElementById('nav-phone');
  const phone = open => {
    if (open) { const top = Math.max(0, burger.closest('.masthead').getBoundingClientRect().bottom); panel.style.top = top + 'px'; panel.style.maxHeight = (innerHeight - top) + 'px'; }
    panel.classList.toggle('open', open); burger.setAttribute('aria-expanded', String(open));
  };
  burger.addEventListener('click', e => { phone(!panel.classList.contains('open')); e.stopPropagation(); });
  panel.addEventListener('click', e => e.stopPropagation());
  document.addEventListener('click', () => { close(); phone(false); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (panel.classList.contains('open')) { phone(false); burger.focus(); } else if (document.activeElement?.closest('.nav-group')) { close(); document.activeElement.blur(); }
  });
  matchMedia('(min-width: 1041px)').addEventListener('change', m => { if (m.matches) phone(false); });

  // Walkthrough link: warn before a download that this browser cannot show
  $$('[data-needs-webgl]').forEach(box => {
    let ok = false;
    try { const c = document.createElement('canvas').getContext('webgl2'); ok = !!c; c?.getExtension('WEBGL_lose_context')?.loseContext(); } catch {}
    box.querySelector('.fallback').hidden = ok;
  });

  // Filter over the editorial cards already on the page. This is not a Registry search.
  const form = document.querySelector('.filter');
  if (form) {
    const cards = $$('.card[data-search]'), count = document.querySelector('.count');
    const run = () => {
      const q = form.elements.q.value.trim().toLowerCase(), era = form.elements.era.value;
      let n = 0;
      cards.forEach(c => { const hit = c.dataset.search.includes(q) && (!era || c.dataset.era === era); c.hidden = !hit; n += hit; });
      count.textContent = n ? `Showing ${n} of ${cards.length} pilot projects.` : 'No pilot projects match these filters.';
    };
    form.hidden = count.hidden = false; form.addEventListener('input', run); form.addEventListener('submit', e => e.preventDefault()); run();
  }
})();
