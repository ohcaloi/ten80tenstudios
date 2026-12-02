/* Extra motion graphics. The site works fully without this file. */
(() => {
const root = document.documentElement;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap || !window.SplitText) { root.classList.remove('intro-on'); return; }
gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);
const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.append(e); return e; };
/* Runs a looping animation only while its section is on screen */
const whileSeen = (el, anim) => { anim.pause(); new IntersectionObserver(([e]) => e.isIntersecting ? anim.play() : anim.pause()).observe(el); };

/* 1. Opening: the hourglass draws itself, the sand runs, it tumbles in 3D, then a 10 / 80 / 10 curtain lifts.
   About five seconds, once per visit. A click, key press or scroll fast-forwards it. */
function heroIn(tl, at) {
  tl.from('.hero h1', { yPercent: 18, autoAlpha: 0, duration: .9, ease: 'power4.out' }, at)
    .from('.hero mark', { backgroundSize: '0% 100%', duration: .7, stagger: .12, ease: 'power3.inOut' }, at + .3)
    .from('.h-quote, .h-act > *', { y: 24, autoAlpha: 0, stagger: .07, duration: .6, ease: 'power3.out', clearProps: 'all' }, at + .25)
    .fromTo('.h-slides', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.1, ease: 'power4.inOut', clearProps: 'clipPath' }, at)
    .from('.h-card', { xPercent: -101, duration: .8, ease: 'power4.out', clearProps: 'all' }, at + .5);
}
let seen = false; try { seen = sessionStorage.getItem('t80-intro'); sessionStorage.setItem('t80-intro', 1); } catch (e) {}
if (seen || scrollY > 50 || location.hash) { root.classList.remove('intro-on'); }
else {
  const o = document.createElement('div'); o.className = 'loader'; o.setAttribute('aria-hidden', 'true');
  const word = [...'Ten80Ten Design'].map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  const grains = Array.from({ length: 26 }, (_, i) => `<circle class="grain" cx="${966 + (i * 37 % 34)}" cy="820" r="${9 + i % 3 * 3}"/>`).join('');
  o.innerHTML = `<div class="l-cols l-back"><i></i><i></i><i></i></div>
  <div class="l-cols l-front"><i><p><b>10</b><span>You start it</span></p></i><i><p><b>80</b><span>We build it</span></p></i><i><p><b>10</b><span>You approve it</span></p></i></div>
  <div class="l-glow"></div><u class="l-ring"></u><u class="l-ring"></u><u class="l-ring"></u><canvas class="l-gl"></canvas>
  <svg viewBox="0 0 1982 1876"><defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#ff6a26"/><stop offset="1" stop-color="#c7c179"/></linearGradient><clipPath id="lc"><rect class="drain" x="500" y="380" width="1000" height="520"/></clipPath></defs>
  <path class="ghost" d="M864 802 500 275H1480L485 1600H1495L1116 1103"/><g clip-path="url(#lc)"><path class="sand" d="M670 380H1300L962 845z"/></g>${grains}<path class="pile" d="M1008 1262 1176 1461H840z"/>
  <path class="z" d="M864 802 500 275H1480L485 1600H1495L1116 1103" fill="none" stroke="url(#lg)" stroke-width="122" stroke-miterlimit="10"/><circle class="spark s2" r="90"/><circle class="spark" r="34"/></svg>
  <div class="l-word">${word}</div><div class="l-num"><b>0</b>%</div><div class="l-skip">Click to skip</div>`;
  document.body.append(o); root.classList.remove('intro-on');
  const z = o.querySelector('.z'), len = z.getTotalLength(), sparks = o.querySelectorAll('.spark'), num = o.querySelector('.l-num b'), q = { v: 0, n: 0 };
  const draw = () => { const p = z.getPointAtLength(q.v * len); gsap.set(sparks, { attr: { cx: p.x, cy: p.y } }); };
  const count = () => { num.textContent = Math.round(q.n); }; draw();
  gsap.set('.loader svg,.l-ring,.l-glow', { xPercent: -50, yPercent: -50 });
  /* 3D hourglass. Without WebGL the flat drawing above shows. */
  const g = window.load3d && load3d(o.querySelector('.l-gl')), tick = t => { g.s.draw = q.v; g.render(t); };
  if (g) { o.classList.add('is-3d'); gsap.ticker.add(tick); }
  const tl = gsap.timeline({ onComplete: () => { if (g) { gsap.ticker.remove(tick); g.end(); } o.remove(); off(); } });
  tl.from('.l-front i', { '--line': 0, duration: 1.1, stagger: .14, ease: 'power3.inOut' }, 0)
    .from('.l-front p', { yPercent: 130, autoAlpha: 0, duration: .8, stagger: .14, ease: 'power4.out' }, .35)
    .from('.l-num,.l-skip', { autoAlpha: 0, duration: .5 }, .3)
    .fromTo('.l-glow', { scale: .3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 2.4, ease: 'power2.out' }, .2)
    .from('.ghost', { autoAlpha: 0, duration: .7 }, .15)
    .fromTo('.loader svg', { scale: .86 }, { scale: 1, duration: 3.2, ease: 'power1.out' }, 0)
    /* draw, with a spark leading the line */
    .from(sparks, { autoAlpha: 0, duration: .25 }, .25)
    .from('.z', { drawSVG: 0, duration: 1.6, ease: 'power2.inOut' }, .35)
    .to(q, { v: 1, duration: 1.6, ease: 'power2.inOut', onUpdate: draw }, .35)
    .to(sparks, { attr: { r: 190 }, autoAlpha: 0, duration: .45, ease: 'power2.out' }, 1.95)
    /* count in three steps: 10, 80, 10 */
    .to(q, { n: 10, duration: .8, ease: 'power2.inOut', onUpdate: count }, .4)
    .to(q, { n: 90, duration: 1.5, ease: 'power1.inOut', onUpdate: count }, 1.35)
    .to(q, { n: 100, duration: .55, ease: 'power2.out', onUpdate: count }, 3)
    .to('.l-front i:nth-child(1)', { '--fill': 1, duration: .8, ease: 'power2.inOut' }, .4)
    .to('.l-front i:nth-child(2)', { '--fill': 1, duration: 1.5, ease: 'power1.inOut' }, 1.35)
    .to('.l-front i:nth-child(3)', { '--fill': 1, duration: .55, ease: 'power2.out' }, 3)
    /* sand */
    .from('.sand', { autoAlpha: 0, y: -60, duration: .5, ease: 'power2.out' }, 1.35)
    .to('.drain', { attr: { y: 850 }, duration: 1.45, ease: 'power1.in' }, 1.8)
    .fromTo('.grain', { opacity: 0 }, { opacity: 1, duration: .05, stagger: .055 }, 1.75)
    .to('.grain', { y: 610, x: i => i * 53 % 90 - 11, duration: .55, stagger: .055, ease: 'power2.in' }, 1.75)
    .to('.grain', { opacity: 0, duration: .05, stagger: .055 }, 2.28)
    .from('.pile', { scale: 0, transformOrigin: '50% 100%', duration: 1.4, ease: 'power1.out' }, 2.2)
    /* name */
    .from('.l-word span', { yPercent: 60, z: -260, rotationX: -110, transformPerspective: 600, transformOrigin: '50% 50% -30px', autoAlpha: 0, duration: .8, stagger: .03, ease: 'back.out(1.6)' }, 2.5)
    /* turn over, with rings */
    .to('.loader svg', { rotation: 360, duration: 1.05, ease: 'back.inOut(1.3)' }, 3.5)
    .fromTo('.l-ring', { scale: .25, autoAlpha: .9 }, { scale: 2.6, autoAlpha: 0, duration: 1.3, stagger: .16, ease: 'power2.out', immediateRender: false }, 3.95)
    .to('.l-glow', { scale: 1.5, duration: .5, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 3.8)
    /* fly through it */
    .to('.l-word span', { yPercent: -120, autoAlpha: 0, duration: .45, stagger: .018, ease: 'power3.in' }, 4.55)
    .to('.l-num,.l-skip', { autoAlpha: 0, duration: .3 }, 4.6)
    .to('.loader svg', { scale: 7, autoAlpha: 0, duration: .8, ease: 'power3.in' }, 4.65)
    .to('.l-glow', { autoAlpha: 0, duration: .5 }, 5)
    /* the columns swing up like shutters */
    .to('.l-front i', { rotationX: -94, transformOrigin: '50% 0%', duration: 1.05, stagger: .1, ease: 'power3.inOut' }, 4.95)
    .to('.l-back i', { rotationX: -94, transformOrigin: '50% 0%', duration: 1.05, stagger: .1, ease: 'power3.inOut' }, 5.15);
  if (g) tl
    .to(g.s, { spark: 1, duration: .25 }, .25).to(g.s, { spark: 0, duration: .45 }, 1.95)
    .to(g.s, { rx: .16, ry: .42, duration: 2.3, ease: 'power2.inOut' }, 0)
    .to(g.s, { cam: 4.7, duration: 3.4, ease: 'sine.inOut' }, 0)
    .fromTo(g.s, { top: 0 }, { top: 1, duration: .55, ease: 'back.out(1.4)' }, 1.4)
    .to(g.s, { top: 0, duration: 1.4, ease: 'power1.in', immediateRender: false }, 1.8)
    .fromTo(g.s, { sand: 0 }, { sand: 2.2, duration: 1.55, ease: 'none', immediateRender: false }, 1.75)
    .to(g.s, { pile: 1, duration: 1.2, ease: 'power1.out' }, 2.05)
    .to(g.s, { ry: -.38, duration: 1.5, ease: 'sine.inOut' }, 2.3)
    .to(g.s, { ringIn: 1, duration: 1.3, ease: 'power3.out' }, 2.3)
    /* tumble head over heels */
    .to(g.s, { rx: '+=' + Math.PI * 2, ry: Math.PI * 2, duration: 1.15, ease: 'back.inOut(1.1)' }, 3.2)
    .to(g.s, { ringOut: 1, duration: .8, ease: "power2.in" }, 3.95)
    /* the camera flies through the middle */
    .to(g.s, { cam: .15, duration: 1.05, ease: "power2.in" }, 4.3).to(g.s, { rush: 1, duration: 1.05, ease: "power2.in" }, 4.3)
    .to(g.s, { rz: .5, duration: 1.05, ease: "power2.in" }, 4.3).to(g.s, { alpha: 0, duration: .3 }, 5.1);
  heroIn(tl, 5.35);
  const skip = () => { if (tl.time() < 4.6) tl.timeScale(5); }, ev = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
  ev.forEach(e => addEventListener(e, skip, { passive: true }));
  function off() { ev.forEach(e => removeEventListener(e, skip)); }
  tl.call(() => tl.timeScale(1), null, 4.95);
  setTimeout(() => tl.progress(1), 10000); /* never hold the page on a slow device */
}

/* 2. Tool logos: CSS moves them, and only while they are on screen */
new IntersectionObserver(([e]) => $('.tools').classList.toggle('go', e.isIntersecting)).observe($('.tools'));

/* 3. Big headings rise line by line */
document.fonts.ready.then(() => {
  $$('.big').forEach(h => SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: s => gsap.from(s.lines, { yPercent: 115, rotation: 2, transformOrigin: '0 100%', duration: 1, stagger: .12, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 86%', once: true } }) }));
  ScrollTrigger.refresh();
});

/* 4. Service art */
const brand = $('.p-brand svg'), guides = $('g', brand);
whileSeen(brand, gsap.timeline({ repeat: -1, repeatDelay: 1.5 }).fromTo($$('*', guides), { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.4, stagger: .15, ease: 'power2.inOut' }).to($$('*', guides), { drawSVG: '100% 100%', duration: 1, stagger: .1, ease: 'power2.in' }, '+=3'));

const ux = $('.p-ux svg'), uxBtn = $$('rect', ux).pop();
const ring = svg('circle', { cx: 300, cy: 493, r: 30, fill: 'none', stroke: '#000', 'stroke-width': 5, opacity: 0 }, ux);
whileSeen(ux, gsap.timeline({ repeat: -1, repeatDelay: 1.4 }).to(uxBtn, { scale: .88, transformOrigin: '50% 50%', duration: .14, yoyo: true, repeat: 1 }, 1).fromTo(ring, { attr: { r: 24 }, opacity: 1 }, { attr: { r: 130 }, opacity: 0, duration: .9, ease: 'power2.out' }, 1.1));

const web = $('.p-web svg'), wr = $$(':scope > rect', web);
whileSeen(web, gsap.timeline({ repeat: -1, repeatDelay: 2.6, defaults: { ease: 'power3.inOut' } })
  .from(wr[1], { scaleY: 0, transformOrigin: '50% 0%', duration: .7 }).from(wr[2], { scaleX: 0, transformOrigin: '0% 50%', duration: .9 }, '<.15').from(wr[3], { scaleY: 0, transformOrigin: '50% 100%', duration: .7 }, '<.2')
  .from([wr[4], wr[5]], { scaleX: 0, transformOrigin: '0% 50%', duration: .6, stagger: .12 }, '-=.2'));

const gr = $('.p-graphic svg');
whileSeen(gr, gsap.timeline({ repeat: -1, repeatDelay: .6 }).to($('path', gr), { rotation: 180, svgOrigin: '210 250', duration: 1.2, ease: 'back.inOut(1.6)' }).to($('path', gr), { rotation: 360, svgOrigin: '210 250', duration: 1.2, ease: 'back.inOut(1.6)' }, '+=.8'));

const dev = $('.p-dev svg'), caret = svg('rect', { x: 168, y: 472, width: 16, height: 36, fill: '#fff' }, dev);
whileSeen(dev, gsap.to(caret, { opacity: 0, duration: .01, repeat: -1, repeatDelay: .5, yoyo: true }));

const mo = $('.p-motion svg'), curve = $('#curve'), L = curve.getTotalLength(), ease = gsap.parseEase('power3.inOut');
const dots = Array.from({ length: 15 }, (_, i) => { const p = curve.getPointAtLength(ease((i + 1) / 16) * L); return svg('circle', { cx: p.x, cy: p.y, r: 10, fill: '#ff6a00' }, mo); });
mo.append($('.rider', mo));
whileSeen(mo, gsap.fromTo(dots, { scale: .3, transformOrigin: '50% 50%' }, { scale: 1.2, duration: .5, stagger: { each: .1, repeat: -1, yoyo: true }, ease: 'sine.inOut' }));


/* 5. Service list opens with a wipe */
$$('.acc:not(.small) details').forEach(d => d.addEventListener('toggle', () => {
  if (!d.open) return;
  gsap.fromTo($('div', d), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .7, ease: 'power4.inOut', clearProps: 'clipPath', overwrite: true });
  gsap.fromTo($$('p, li', d), { x: -26, autoAlpha: 0 }, { x: 0, autoAlpha: 1, stagger: .06, delay: .25, duration: .5, ease: 'power3.out', overwrite: true });
}));

/* 6. Numbers count up as the bars grow */
$$('.bar b').forEach(b => { const n = +b.textContent, o = { v: 0 }; gsap.to(o, { v: n, ease: 'none', onUpdate: () => b.textContent = Math.round(o.v), scrollTrigger: { trigger: '.bars', start: 'top 95%', end: 'top 30%', scrub: .5 } }); });

/* 7. A line sweeps across the timeline */
const gantt = $('.gantt'), holder = document.createElement('div'), head = document.createElement('div');
holder.className = 'g-holder'; head.className = 'playhead'; head.setAttribute('aria-hidden', 'true'); gantt.replaceWith(holder); holder.append(gantt, head);
const laneBox = () => { const l = $('.lane', gantt).getBoundingClientRect(), h = holder.getBoundingClientRect(); return [l.left - h.left, l.width]; };
gsap.fromTo(head, { x: () => laneBox()[0] }, { x: () => laneBox()[0] + laneBox()[1], ease: 'none', scrollTrigger: { trigger: holder, start: 'top 80%', end: 'bottom 45%', scrub: .6, invalidateOnRefresh: true } });

/* 8. Menu links slide in */
$('.menu-btn').addEventListener('click', () => { if (!$('#menu').classList.contains('open')) return;
  gsap.fromTo('.menu-links a', { x: -60, autoAlpha: 0 }, { x: 0, autoAlpha: 1, stagger: .06, duration: .7, delay: .15, ease: 'power4.out', overwrite: true });
  gsap.fromTo('.menu-logo', { rotation: -12, scale: .8, autoAlpha: 0 }, { rotation: 0, scale: 1, autoAlpha: 1, duration: 1, delay: .25, ease: 'back.out(1.5)', overwrite: true }); });

/* 9. Buttons lean toward the cursor */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) $$('.btn').forEach(b => {
  const x = gsap.quickTo(b, 'x', { duration: .4, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .4, ease: 'power3' });
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .18); y((e.clientY - r.top - r.height / 2) * .3); });
  b.addEventListener('pointerleave', () => { x(0); y(0); });
});

/* 10. Sand falls through the logo at the bottom of the page */
const fl = $('.foot-logo'), img = $('img', fl), wrap = document.createElement('div'), cv = document.createElement('canvas');
wrap.className = 'sand'; cv.width = 930; cv.height = 635; cv.setAttribute('aria-hidden', 'true'); img.replaceWith(wrap); wrap.append(cv, img);
const c = cv.getContext('2d'), spawn = g => Object.assign(g, { x0: 225 + Math.random() * 120, y: 85 + Math.random() * 40, v: .6 + Math.random(), s: 2 + Math.random() * 2.5 });
const grains = Array.from({ length: 90 }, () => { const g = spawn({}); g.y = 85 + Math.random() * 350; return g; });
const fall = () => { c.clearRect(0, 0, 930, 635);
  for (const g of grains) { g.v += g.y > 255 ? .07 : .012; g.y += g.v;
    const k = Math.min(Math.max((g.y - 85) / 190, 0), 1), x = g.x0 + (294 - g.x0) * k + Math.sin(g.y * .04 + g.x0) * 3;
    c.fillStyle = g.y < 270 ? '#ff8a3c' : '#e8d9a0'; c.fillRect(x, g.y, g.s, g.s);
    if (g.y > 452) spawn(g); } };
new IntersectionObserver(([e]) => { gsap.ticker.remove(fall); if (e.isIntersecting) gsap.ticker.add(fall); }).observe(fl);
})();
