/* 2D Ethan: the illustrated cutout (ethan-cutout.png) with painted-on blink lids and mouth shapes, plus head motion.
   Mouths are g.m[data-m=closed|small|wide|round]; "wide" is the bare image.
   Usage: const av = Avatars.mount(hostEl, cutoutUrl); av.say(ch); av.done(); av.happy(ms, tilt); av.bounce(). */
(() => {
'use strict';
/* The real cutout (ethan-cutout.png, 512x546) is the whole character; only lids and
   mouth shapes are painted on top, in the image's own pixel space (shifted down 22 so the shirt meets the
   viewBox bottom). Colours sampled from the cutout: skin around the mouth
   #f8ac80, skin around the eyes #f4a87c, line art #140c08, teeth #fcf0e4, upper-lip shade #d48064.
   "wide" is the image itself, so it has no overlay. */
const ILL = { skin: '#f8ac80', lidSkin: '#f4a87c', line: '#140c08', teeth: '#fcf0e4', lip: '#d48064', mouth: '#5e2a22' };
/* bottom edge of the smile's upper line, left corner to right corner (measured per column) */
const UPPER = 'M215,336.2 L228,336 L236,335.2 L244,334.3 L252,333.3 L260,332.4 L268,331.6 L276,330.8 L284,329.8 L292,328.5 L300,327.4 L306,326 L311,323.8';
/* everything under that line: the teeth and the lower outline, down into flat skin */
/* the whole mouth incl. corner dimples and the upper-lip shade, for the round "o" */
const COVER_ALL = 'M205,327 L230,327 L250,324.5 L270,322 L290,320.5 L304,315.5 L312,311.5 L321,312 L327,318 L327,326 L319,335 L301,345 L281,353 L256,355 L232,352 L214,346 L205,338Z';
/* round "o": flatter on top like the upper lip, fuller below, tilted with the smile's slope */
const O = 'M242,334 C242,327 251.5,324.5 263,324.5 C274.5,324.5 284,327 284,334 C284,344.5 274.5,351.5 263,351.5 C251.5,351.5 242,344.5 242,334Z';
const COVER = `${UPPER} L314,325 L308,331.5 L300,339.5 L292,344.5 L284,348 L276,350.5 L268,352 L256,352.5 L244,351.5 L236,349.5 L228,346.5 L220,342 L215,339Z`;
/* whole eyes incl. their outline, traced from the cutout; the clip is grown 5% so the lid also hides the outline's soft edge */
const EYE_L = 'M205,217.5 L198,218.5 L195,219.5 L192,220.5 L189,222.5 L186,224.5 L184,226.5 L182,228.5 L181,231 L180,233.5 L179,235.5 L178.5,238 L177.5,240 L177.5,243 L178,246 L179,249 L180,251.5 L182,254.5 L184,256.5 L186,258 L189,259.5 L193,261 L197,262.5 L204,263.5 L212,263.5 L218,262.5 L222,261.5 L224.5,260 L228,256 L229.5,253 L230.5,249 L231.5,245 L231.5,241 L231,238.5 L230.5,236 L229.5,234 L228.5,232 L227.5,230 L226,228 L224.5,226 L222.5,224 L220,222 L217.5,220.5 L213,219Z';
const EYE_R = 'M305,216.5 L301,217.5 L298,218.5 L295.5,220.5 L293,222.5 L291,224.5 L289.5,226.5 L288.5,229 L287,231.5 L286,234 L285,236.5 L284.5,239 L284,242 L283.5,245 L284,248 L285,251 L287,254 L289,256.5 L291,258 L294.5,260 L300,261.5 L315,261.5 L320,260.5 L323,259.5 L326.5,258 L329,256 L331.5,254 L333.5,252 L336.5,249 L337.5,245 L338.5,241 L338.5,238 L337.5,235 L336.5,232 L335,229.5 L333.5,227 L331.5,225 L329.5,223 L327,221 L324,219 L320,217.5 L317,216.5Z';
function buildIll(id, src) {
  const c = ILL;
  const mouths = {
    closed: `<path d="${COVER}" fill="${c.skin}"/>`,
    small: `<path d="${COVER}" fill="${c.skin}"/>
      <path d="M229,336 L236,335.2 L244,334.3 L252,333.3 L260,332.4 L268,331.6 L276,330.8 L284,329.8 L292,328.5 L297,327.8 C291,336 278,342 260,342.5 C246,342.8 235,340 229,336Z" fill="${c.teeth}"/>
      <path d="M229,336 C235,340 246,342.8 260,342.5 C278,342 291,336 297,327.8" fill="none" stroke="${c.line}" stroke-width="2.6" stroke-linecap="round"/>`,
    wide: '',
    round: `<path d="${COVER_ALL}" fill="${c.skin}"/>
      <path d="M232,330 Q229,334 231.5,338 M295,324.5 Q298.5,328 296.5,332.5" fill="none" stroke="${c.line}" stroke-opacity=".3" stroke-width="2.2" stroke-linecap="round"/>
      <g transform="rotate(-4 263 337)"><clipPath id="${id}-o"><path d="${O}"/></clipPath>
      <path d="${O}" fill="${c.mouth}"/>
      <g clip-path="url(#${id}-o)"><path d="M238,322 L288,322 L288,330.5 Q263,334.5 238,330.5Z" fill="${c.teeth}"/><ellipse cx="263" cy="352" rx="14.5" ry="8" fill="${c.lip}" opacity=".85"/></g>
      <path d="${O}" fill="none" stroke="${c.line}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M243,331 C245,326 253.5,324.5 263,324.5 C272.5,324.5 281,326 283,331" fill="none" stroke="${c.line}" stroke-width="3.2" stroke-linecap="round"/></g>`,
  };
  /* blink: a skin lid clipped to the whole eye, outline included, so shut it is plain skin with one tapered lash
     arc near the eye's bottom, the way this artist draws a closed eye. The engine slides it down by data-drop px
     (shut at 1); the lash is its leading edge, and its skin reaches a little past the lash to hide the corners */
  const lid = (clip, x0, x1, y) => `<g clip-path="url(#${id}-${clip})"><g class="lid" data-drop="58">
     <path d="M${x0 - 12},185 L${x1 + 12},185 L${x1 + 12},${y + 6} L${x1},${y + 6} C${x1},${y + 32} ${x0},${y + 32} ${x0},${y + 6} L${x0 - 12},${y + 6}Z" fill="${c.lidSkin}"/>
     <path d="M${x0},${y} C${x0 + 3},${y + 22} ${x1 - 3},${y + 22} ${x1},${y} C${x1 - 3},${y + 26.5} ${x0 + 3},${y + 26.5} ${x0},${y}Z" fill="${c.line}"/></g></g>`;
  const img = `href="${src}" width="512" height="546"`;
  return `<svg class="av" viewBox="0 0 512 568" role="img" aria-label="Illustrated Ethan">
<defs><clipPath id="${id}-el"><path d="${EYE_L}" transform="translate(205 240.5) scale(1.05) translate(-205 -240.5)"/></clipPath><clipPath id="${id}-er"><path d="${EYE_R}" transform="translate(311 239) scale(1.05) translate(-311 -239)"/></clipPath>
 <linearGradient id="${id}-fg" gradientUnits="userSpaceOnUse" x1="0" y1="462" x2="0" y2="568"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#fff" stop-opacity=".88"/><stop offset=".75" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <mask id="${id}-fade" maskUnits="userSpaceOnUse" x="-60" y="-80" width="632" height="648"><rect x="-60" y="-80" width="632" height="648" fill="url(#${id}-fg)"/></mask></defs>
<circle cx="256" cy="287" r="235" style="fill:var(--av-disc, var(--bg-active, #ddd))"/>
<g mask="url(#${id}-fade)">
 <g class="char"><g class="head"><g transform="translate(0,22)">
  <image ${img}/>
  <svg x="0" y="543" width="512" height="80" viewBox="0 543.2 512 .6" preserveAspectRatio="none"><image ${img}/></svg>
  <g class="feat">
   ${lid('el', 178, 231.5, 241)}${lid('er', 284, 338, 240)}
   <g class="mw"><rect x="205" y="311" width="122" height="44" fill="none"/>${Object.entries(mouths).map(([k, v]) => `<g class="m" data-m="${k}"${k === 'closed' ? '' : ' style="display:none"'}>${v}</g>`).join('')}</g>
  </g>
 </g></g></g>
</g></svg>`;
}
/* motion: K scales translations, R scales rotation about the pivot (PX,PY); the whole cutout moves as one. The frame
   mask is fixed in viewBox space and fades the bottom ~20% (below the collar) to nothing, so the shirt never ends in
   a line; the last solid shirt row, stretched down, keeps the faded band filled when the figure tilts or lifts */
const K = 1.25, R = .5, PX = 256, PY = 520, BREATH = .005, BLINK = 14;

/* ---------- engine ---------- */
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const ptr = { x: null, y: null };
addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; }, { passive: true });
addEventListener('touchstart', e => { ptr.x = e.touches[0].clientX; ptr.y = e.touches[0].clientY; }, { passive: true });
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const shapeFor = ch => { ch = (ch || '').toLowerCase(); return 'ae'.includes(ch) && ch ? 'wide' : 'ou'.includes(ch) && ch ? 'round' : /[a-z]/.test(ch) ? 'small' : 'closed'; };
let uid = 0;

function mount(host, src) {
  const S = { talking: false, ch: '', happyUntil: 0, tilt: false, bounceAt: -1e9, nodAt: -1e9, blinkT: 0, nextBlink: 2 + Math.random() * 4,
    lx: 0, ly: 0, roll: 0, mouth: '' };
  host.insertAdjacentHTML('beforeend', buildIll('av' + (uid++), src));
  const svg = host.querySelector('svg.av'), $$ = s => [...svg.querySelectorAll(s)];
  const q = { svg, char: svg.querySelector('.char'), head: svg.querySelector('.head'), lids: $$('.lid'),
    mouths: Object.fromEntries($$('.m').map(m => [m.dataset.m, m])), mouthWrap: svg.querySelector('.mw') };
  const t0 = performance.now();
  function frame(now) {
    if (!q.svg.isConnected) return;
    const red = reduced.matches, t = (now - t0) / 1000, ez = (a, b, k) => a + (b - a) * k;
    const happy = now < S.happyUntil;
    // mouth; happy shows the image's own smile
    const m = S.talking ? shapeFor(S.ch) : happy ? 'wide' : 'closed';
    if (m !== S.mouth) { for (const k in q.mouths) q.mouths[k].style.display = k === m ? '' : 'none'; S.mouth = m; q.svg.dataset.mouth = m; }
    // blink: lids slide down by data-drop px, shut at 1
    S.nextBlink -= 1 / 60;
    if (S.nextBlink < 0) { S.blinkT = BLINK; S.nextBlink = 2 + Math.random() * 4; }
    const bl = S.blinkT > 0 ? Math.sin(Math.PI * (S.blinkT-- / BLINK)) : 0;
    q.lids.forEach(l => l.setAttribute('transform', `translate(0,${((bl - 1) * +l.dataset.drop).toFixed(2)})`));
    // look at pointer (clamped, eased)
    let tx = 0, ty = 0;
    if (ptr.x !== null) { const r = host.getBoundingClientRect(); tx = clamp((ptr.x - (r.left + r.width / 2)) / (innerWidth * .4), -1, 1); ty = clamp((ptr.y - (r.top + r.height * .4)) / (innerHeight * .4), -1, 1); }
    S.lx = ez(S.lx, tx, .08); S.ly = ez(S.ly, ty, .08);
    // head: turn, tilt, talk bob, nod, breath
    S.roll = ez(S.roll, (S.tilt && happy ? -7 : 0) + S.lx * 2, .08);
    const bob = S.talking && !red ? Math.abs(Math.sin(t * 11)) * -1.4 : 0;
    const nt = (now - S.nodAt) / 600, nod = nt < 1 ? Math.sin(nt * Math.PI) * (red ? 1.5 : 3.5) : 0;
    const breath = red ? 0 : Math.sin(t * 1.7);
    q.head.setAttribute('transform', `translate(${(S.lx * 3 * K).toFixed(2)},${((S.ly * 2 + bob + nod) * K).toFixed(2)}) rotate(${(S.roll * R).toFixed(2)} ${PX} ${PY}) translate(${PX} ${PY}) scale(${(1 + breath * BREATH).toFixed(4)}) translate(${-PX} ${-PY})`);
    // bounce on topic pick
    const bt = (now - S.bounceAt) / 700, bounce = !red && bt < 1 ? -Math.abs(Math.sin(bt * Math.PI * 2)) * 9 * K * (1 - bt) : 0;
    q.char.setAttribute('transform', `translate(0,${bounce.toFixed(2)})`);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return {
    say(ch) { S.talking = true; S.ch = ch; },
    done() { if (S.talking) S.nodAt = performance.now(); S.talking = false; S.ch = ''; },
    happy(ms, tilt) { S.happyUntil = performance.now() + ms; S.tilt = !!tilt; },
    bounce() { S.bounceAt = performance.now(); },
    mouthRect() { return q.mouthWrap.getBoundingClientRect(); },
  };
}

window.Avatars = { mount, shapeFor };
})();
