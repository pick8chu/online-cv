/* CV interactions: theme toggle (shared with the blog), print, scroll-spy,
   collapsible roles, skill-chip highlighting and reveal-on-scroll. */
(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked: keep going */ } },
};

/* ---------- theme: same key and cycle as the blog (brown -> black -> white) ---------- */
const root = document.documentElement;
const THEMES = ['black', 'white', 'brown'];
const effTheme = () => THEMES.includes(root.getAttribute('data-theme')) ? root.getAttribute('data-theme') : 'brown';
const nextTheme = () => THEMES[(THEMES.indexOf(effTheme()) + 1) % 3];
const themeBtn = $('#theme-toggle');
const syncTheme = () => themeBtn.setAttribute('aria-label', `Theme: ${effTheme()}. Switch to ${nextTheme()}`);
themeBtn.addEventListener('click', () => {
  const mode = nextTheme();
  root.setAttribute('data-theme', mode);
  store.set('p8-theme', mode);
  syncTheme();
});
syncTheme();

/* ---------- print ---------- */
$('#print-btn').addEventListener('click', () => window.print());
/* ?print (the conversation page's Download PDF link) opens the print dialog once loaded */
if (new URLSearchParams(location.search).has('print')) addEventListener('load', () => window.print());

/* ---------- scroll-spy for the section nav ---------- */
const navLinks = $$('.secnav a');
const sections = navLinks.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.setAttribute('aria-current', String(a.hash === '#' + e.target.id)));
  });
}, { rootMargin: '-30% 0px -60% 0px' });
sections.forEach(s => spy.observe(s));

/* ---------- collapsible roles: open on desktop, only the first open on phones.
   Print shows every role regardless (the collapsed rule is screen-only). ---------- */
const setRole = (btn, open) => {
  btn.setAttribute('aria-expanded', String(open));
  btn.closest('.role').classList.toggle('collapsed', !open);
};
const phone = matchMedia('(max-width: 760px)').matches;
$$('.role .toggle').forEach((btn, i) => {
  btn.hidden = false;
  setRole(btn, !phone || i === 0);
  btn.addEventListener('click', () => setRole(btn, btn.getAttribute('aria-expanded') !== 'true'));
});

/* ---------- skill chips highlight the entries whose text mentions the skill ---------- */
const entries = $$('[data-match]');
// text nodes joined with spaces: adjacent tags like <li>Java</li><li>Spring</li> must not read as "JavaSpring"
const textOf = el => {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), out = [];
  while (w.nextNode()) out.push(w.currentNode.nodeValue);
  return out.join(' ');
};
const texts = new Map(entries.map(el => [el, textOf(el)]));
const status = $('#skill-status');
const hint = status ? status.textContent : '';
// "OCI(certified)" -> "OCI"; whole word, case-insensitive, so "Java" does not match "Javascript"
const pattern = name => new RegExp('(^|[^a-z0-9+#.])' +
  name.replace(/\(.*\)/, '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![a-z0-9+#])', 'i');
const clear = () => {
  $$('.chip[aria-pressed="true"]').forEach(c => c.setAttribute('aria-pressed', 'false'));
  entries.forEach(el => el.classList.remove('is-match'));
  $$('.tag.hit').forEach(t => t.classList.remove('hit'));
};
$$('.chip').forEach(chip => chip.addEventListener('click', () => {
  const wasOn = chip.getAttribute('aria-pressed') === 'true';
  clear();
  if (wasOn) { status.textContent = hint; return; }
  chip.setAttribute('aria-pressed', 'true');
  const re = pattern(chip.dataset.skill);
  const hits = entries.filter(el => re.test(texts.get(el)));
  hits.forEach(el => {
    el.classList.add('is-match');
    const b = $('.toggle', el);
    if (b) setRole(b, true);
  });
  $$('[data-match] .tag').forEach(t => t.classList.toggle('hit', re.test(t.textContent)));
  const n = hits.length;
  status.textContent = n
    ? `${chip.dataset.skill}: ${n} ${n === 1 ? 'entry mentions' : 'entries mention'} it (highlighted). Select it again to clear.`
    : `${chip.dataset.skill}: no experience or project mentions it by name.`;
}));

/* ---------- reveal on scroll (skipped under reduced motion) ---------- */
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.main .card').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}
})();
