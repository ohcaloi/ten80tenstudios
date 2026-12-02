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

/* 1. Opening: the hourglass draws itself, then a 10 / 80 / 10 curtain lifts */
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
  o.innerHTML = '<i></i><i></i><i></i><svg viewBox="0 0 1982 1876"><defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#ff6a26"/><stop offset="1" stop-color="#c7c179"/></linearGradient></defs><path class="z" d="M864 802 500 275H1480L485 1600H1495L1116 1103" fill="none" stroke="url(#lg)" stroke-width="122" stroke-miterlimit="10"/><path class="pile" d="M1008 1262 1176 1461H840z" fill="#b5b3b0"/></svg>';
  document.body.append(o); root.classList.remove('intro-on');
  const tl = gsap.timeline({ onComplete: () => o.remove() });
  tl.from('.loader .z', { drawSVG: 0, duration: 1.1, ease: 'power2.inOut' })
    .from('.loader .pile', { scaleY: 0, transformOrigin: '50% 100%', duration: .4, ease: 'back.out(2)' }, '-=.2')
    .to('.loader svg', { rotation: 180, scale: .6, autoAlpha: 0, duration: .5, ease: 'power3.in' }, '+=.1')
    .to('.loader i', { yPercent: -100, duration: .8, stagger: .09, ease: 'power4.inOut' }, '-=.15');
  heroIn(tl, 1.9);
  setTimeout(() => tl.progress(1), 5500); /* never hold the page on a slow device */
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
