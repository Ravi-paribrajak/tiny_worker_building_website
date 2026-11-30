/* =====================================================================
   Renders the project cards, sections and the "work order" detail panel.
   Runs before app.js, so the build engine finds the cards already in place.
   ===================================================================== */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const S = window.SITE, WORK = window.WORK, MORE = window.MORE;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const building = () => html.classList.contains('building');
const fmtDate = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const fmtLines = n => n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K' : String(n);
const codeUrl = p => S.codeBase ? S.codeBase + p.slug : `https://www.youtube.com/shorts/${p.yt}`;
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';

/* ---------------- project cards (the workers carry these in) ---------------- */
$('#grid').innerHTML = WORK.map((p, i) => `
  <a class="card" href="#work/${p.slug}" data-slug="${p.slug}" aria-label="${esc(p.title)}: open details">
    <div class="reel${p.media.landscape ? ' land' : ''}">
      <img src="${p.media.poster}" alt="" style="object-position:${p.media.pos || '50% 50%'}" >
      ${p.media.preview ? `<video muted loop playsinline preload="none" data-src="${p.media.preview}"></video>` : ''}
      <span class="views">${PLAY}${p.views}</span>
    </div>
    <div class="card-body">
      <span class="kind">${String(i + 1).padStart(2, '0')} · ${esc(p.kind)}</span>
      <h3>${esc(p.short || p.title)}</h3>
      <p>${esc(p.card)}</p>
      <span class="open">Open work order <b>→</b></span>
    </div>
  </a>`).join('');

// warm the cache so every card has its poster before the workers carry it in
WORK.forEach(p => { const i = new Image(); i.src = p.media.poster; });

/* ---------------- below the fold ---------------- */
$('#statsRow').innerHTML = S.stats.map(s => `
  <div class="stat"><b data-count="${s.value}" data-dec="${s.decimals || 0}" data-suffix="${s.suffix}">${s.value}${s.suffix}</b><span>${esc(s.label)}</span></div>`).join('');

$('#story').innerHTML = window.STORY.map(s => `<li><b>${s.year}</b><span>${esc(s.text)}</span></li>`).join('');

$('#stackGroups').innerHTML = Object.entries(window.STACK).map(([k, v]) => `
  <div class="stack-group"><p>${esc(k)}</p><div>${v.map(x => `<span>${esc(x)}</span>`).join('')}</div></div>`).join('');

$('#shelf').innerHTML = MORE.map(m => `
  <a class="short" href="${m.url}" target="_blank" rel="noopener">
    <div class="reel">
      <img src="${m.poster}" alt="" loading="lazy" onerror="this.closest('.reel').classList.add('noimg')">
      ${m.preview ? `<video muted loop playsinline preload="none" data-src="${m.preview}"></video>` : ''}
      <span class="views">${PLAY}${m.views}</span>
    </div>
    <span class="kind">${esc(m.kind)}</span>
    <h4>${esc(m.title)}</h4>
  </a>`).join('');

$$('[data-link]').forEach(a => { const u = S[a.dataset.link]; if (u) { a.href = u; a.target = '_blank'; a.rel = 'noopener'; } else a.remove(); });

/* ---------------- hover previews ---------------- */
function bindPreview(host) {
  const v = $('video', host); if (!v) return;
  host.addEventListener('pointerenter', () => {
    if (building()) return;
    if (!v.src) v.src = v.dataset.src;
    v.currentTime = 0; v.play().then(() => host.classList.add('playing')).catch(() => {});
  });
  host.addEventListener('pointerleave', () => { v.pause(); host.classList.remove('playing'); });
}
$$('.card, .short').forEach(bindPreview);

/* ---------------- count-up stats ---------------- */
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return; io.unobserve(e.target);
  const el = e.target, to = +el.dataset.count, dec = +el.dataset.dec, suf = el.dataset.suffix, t0 = performance.now();
  const step = now => {
    const u = Math.min(1, (now - t0) / 1400), k = 1 - Math.pow(1 - u, 3);
    el.textContent = (to * k).toFixed(dec) + suf;
    if (u < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}), { threshold: .6 });
$$('[data-count]').forEach(el => io.observe(el));

/* ---------------- work order panel ---------------- */
const modal = $('#modal'), panel = $('.m-panel', modal);
let current = -1, lastFocus = null;

function render(i) {
  const p = WORK[i], m = p.media, n = String(i + 1).padStart(2, '0');
  const canEmbed = /^https?:/.test(location.protocol);
  $('.m-body', modal).innerHTML = `
    <div class="m-media">
      <div class="device${m.landscape ? ' land' : ''}">
        ${m.preview ? `<video src="${m.preview}" poster="${m.poster}" autoplay muted loop playsinline></video>`
                    : `<img src="${m.poster}" alt="">`}
        ${canEmbed ? `<button class="m-play" type="button" aria-label="Play the Short here">${PLAY}<span>Play the Short</span></button>` : ''}
      </div>
      <a class="m-watch" href="https://www.youtube.com/shorts/${p.yt}" target="_blank" rel="noopener">${PLAY} Watch on YouTube · <b>${p.views} views</b></a>
    </div>
    <div class="m-info">
      <p class="m-order">WORK ORDER #${n} · ${esc(p.kind.toUpperCase())}</p>
      <h2 id="m-title">${esc(p.title)}</h2>
      <p class="m-tag">${esc(p.tagline)}</p>
      <dl class="m-meta">
        <div><dt>Runs on</dt><dd>${esc(p.platform)}</dd></div>
        <div><dt>Language</dt><dd>${esc(p.language)}</dd></div>
        <div><dt>Source</dt><dd>~${fmtLines(p.lines)} lines</dd></div>
        <div><dt>Shipped</dt><dd>${fmtDate(p.date)}</dd></div>
      </dl>
      <p class="m-summary">${esc(p.summary)}</p>
      <h4>What's inside</h4>
      <ul class="m-hl">${p.highlights.map(h => `<li>${esc(h)}</li>`).join('')}</ul>
      <h4>Built with</h4>
      <div class="m-stack">${p.stack.map(s => `<span>${esc(s)}</span>`).join('')}</div>
      <h4>Run it</h4>
      <pre class="m-run">${p.run.map(r => `<span>$</span> ${esc(r)}`).join('\n')}</pre>
      <div class="m-actions">
        <a class="btn btn-primary" href="https://www.youtube.com/shorts/${p.yt}" target="_blank" rel="noopener">Watch the Short</a>
        <a class="btn btn-ghost" href="${codeUrl(p)}" target="_blank" rel="noopener">Get the code →</a>
      </div>
      ${p.more ? `<div class="m-more">${p.more.map(x => `<a href="${x.url}" target="_blank" rel="noopener">${PLAY}${esc(x.label)} <b>${x.views}</b></a>`).join('')}</div>` : ''}
    </div>`;
  $('.m-count', modal).textContent = `${n} / ${String(WORK.length).padStart(2, '0')}`;
  const play = $('.m-play', modal);
  if (play) play.addEventListener('click', () => {
    const d = $('.device', modal);
    d.classList.add('embed'); d.classList.remove('land');
    d.innerHTML = `<iframe src="https://www.youtube.com/embed/${p.yt}?autoplay=1&rel=0&playsinline=1" title="${esc(p.title)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  });
  $('.m-scroll', modal).scrollTop = 0;
}
function open(i, push = true) {
  if (building()) return;
  current = (i + WORK.length) % WORK.length;
  render(current);
  if (modal.hidden) { lastFocus = document.activeElement; modal.hidden = false; requestAnimationFrame(() => modal.classList.add('show')); html.classList.add('modal-open'); }
  if (push) history.replaceState(null, '', '#work/' + WORK[current].slug);
  $('.m-close', modal).focus({ preventScroll: true });
}
function close() {
  if (modal.hidden) return;
  modal.classList.remove('show'); html.classList.remove('modal-open');
  setTimeout(() => { modal.hidden = true; $('.m-body', modal).innerHTML = ''; }, 260);
  history.replaceState(null, '', location.pathname + location.search);
  if (lastFocus) lastFocus.focus({ preventScroll: true });
}
$$('.card').forEach((el, i) => el.addEventListener('click', e => { e.preventDefault(); open(i); }));
$('.m-close', modal).addEventListener('click', close);
$('.m-backdrop', modal).addEventListener('click', close);
$('.m-prev', modal).addEventListener('click', () => open(current - 1));
$('.m-next', modal).addEventListener('click', () => open(current + 1));
addEventListener('keydown', e => {
  if (modal.hidden) return;
  if (e.key === 'Escape') { close(); e.stopImmediatePropagation(); }
  else if (e.key === 'ArrowRight') { open(current + 1); e.stopImmediatePropagation(); }
  else if (e.key === 'ArrowLeft') { open(current - 1); e.stopImmediatePropagation(); }
  else e.stopImmediatePropagation(); // keep the filming keys (R, S, H...) quiet while reading
}, true);

window.__site = { open, close, deepLink: () => { const m = location.hash.match(/^#work\/(.+)$/); if (m) { const i = WORK.findIndex(p => p.slug === m[1]); if (i >= 0) open(i, false); } } };
})();
