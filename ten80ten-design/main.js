(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Menu */
const btn = $('.menu-btn'), menu = $('#menu');
const setMenu = o => { btn.setAttribute('aria-expanded', o); menu.classList.toggle('open', o); menu.inert = !o; $('span', btn).textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; };
btn.onclick = () => setMenu(btn.getAttribute('aria-expanded') !== 'true');
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); btn.focus(); } });
$$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));

/* Timeline: [step, note, start week, length, label, main?] */
const plans = {
  brand: [6, ['Brief', 'You set the goal and the limits.', 0, 1, 'Week 1'], ['Explore', 'Directions to react to.', 1, 1.5, 'Weeks 2 to 3'], ['Design', 'The full system takes shape.', 2.5, 2.5, 'Weeks 3 to 5', 1], ['Sign-off', 'You review, we hand over.', 5, 1, 'Week 6']],
  site: [8, ['Brief', 'You set the goal and the limits.', 0, 1, 'Week 1'], ['Design', 'Page plans, then layouts.', 1, 3, 'Weeks 2 to 4', 1], ['Build', 'Development and testing.', 4, 3, 'Weeks 5 to 7', 1], ['Sign-off', 'You review, we launch.', 7, 1, 'Week 8']],
  video: [5, ['Brief', 'You set the goal and the limits.', 0, 1, 'Week 1'], ['Storyboard', 'Script and frames.', 1, 1, 'Week 2'], ['Animate', 'Motion, sound and edits.', 2, 2, 'Weeks 3 to 4', 1], ['Sign-off', 'You review, we export.', 4, 1, 'Week 5']]
};
function draw(k) {
  const [w, ...rows] = plans[k];
  $('.gantt').innerHTML = rows.map(([t, n, s, l, lab, m]) => `<div class="g-row"><div><h3>${t}</h3><p>${n}</p></div><div class="lane" style="--w:${w}"><i class="${m ? 'main' : ''}" style="left:${s / w * 100}%;width:${l / w * 100}%">${lab}</i></div></div>`).join('');
  if (!calm && window.gsap) gsap.from('.lane i', { scaleX: 0, duration: .7, stagger: .1, ease: 'power3.out' });
}
$$('.tabs button').forEach(b => b.onclick = () => { $$('.tabs button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(b.dataset.t); if (window.ScrollTrigger) ScrollTrigger.refresh(); });
draw('brand');

/* Form: opens an email draft, nothing is stored */
$('form').onsubmit = e => {
  e.preventDefault(); const d = new FormData(e.target);
  location.href = `mailto:hello@ten80ten.com?subject=${encodeURIComponent('Design project: ' + d.get('service'))}&body=${encodeURIComponent(`${d.get('msg')}\n\n${d.get('name')}\n${d.get('email')}`)}`;
  $('.form-note').textContent = 'Check your email app for the draft. If nothing opened, write to hello@ten80ten.com.';
};

const tick = () => $('.clock').textContent = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }).format(new Date());
tick(); setInterval(tick, 20000);

/* Particles that form an hourglass, then 10, 80, 10 */
const cv = $('.reel .dots'), cx = cv.getContext('2d'), COL = ['#ff6a00', '#ffffff', '#ff6a00', '#ffffff'];
const logo = new Image(); logo.src = 'assets/logo-icon.webp';
let W, H, shapes = [], pts = [], prog = 0, seen = false, mouse = { x: -999, y: -999 };
function sample(paint, N) {
  const o = document.createElement('canvas'); o.width = W; o.height = H; const c = o.getContext('2d', { willReadFrequently: true });
  c.fillStyle = '#fff'; paint(c); const d = c.getImageData(0, 0, W, H).data, hit = [];
  for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) if (d[(y * W + x) * 4 + 3] > 128) hit.push([x, y]);
  return Array.from({ length: N }, () => hit.length ? hit[Math.random() * hit.length | 0] : [W / 2, H / 2]);
}
function setup() {
  const r = cv.getBoundingClientRect(); W = Math.round(r.width); H = Math.round(r.height); if (!W || !H) return;
  const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const N = W < 700 ? 1500 : 3600, mx = W / 2, my = H * .44, s = Math.min(W * .3, H * .32);
  const txt = t => c => { c.font = `700 ${Math.min(W * .48, H * .72)}px Inter, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, mx, my); };
  shapes = [c => { if (logo.naturalWidth) c.drawImage(logo, mx - s * .866, my - s, s * 1.732, s * 2); }, txt('10'), txt('80'), txt('10')].map(p => sample(p, N));
  pts = shapes[0].map(([x, y], i) => ({ x, y, c: COL[i % 4], k: Math.random() }));
  paint();
}
function paint() {
  if (!pts.length) return;
  const f = prog * (shapes.length - 1), a = Math.min(Math.floor(f), shapes.length - 2), t0 = f - a;
  cx.clearRect(0, 0, W, H);
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]; let t = Math.max(0, Math.min(1, (t0 - .25 - p.k * .2) / .4)); t = t * t * (3 - 2 * t);
    const A = shapes[a][i], B = shapes[a + 1][i];
    let x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t + Math.sin(t * Math.PI) * (p.k - .5) * H * .5;
    const dx = x - mouse.x, dy = y - mouse.y, d2 = dx * dx + dy * dy;
    if (d2 < 12000) { const d = Math.sqrt(d2) || 1, push = (110 - d) * .7; x += dx / d * push; y += dy / d * push; }
    p.x += (x - p.x) * (calm ? 1 : .16); p.y += (y - p.y) * (calm ? 1 : .16);
    cx.fillStyle = p.c; cx.fillRect(p.x, p.y, 3, 3);
  }
}
(function loop() { if (seen && !calm) paint(); requestAnimationFrame(loop); })();
new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(cv);
$('.reel').addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
$('.reel').addEventListener('pointerleave', () => mouse = { x: -999, y: -999 });
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(setup, 200); });
Promise.all([document.fonts.load('500 80px Inter'), document.fonts.ready, logo.decode().catch(() => {})]).finally(() => { setup(); if (window.ScrollTrigger) ScrollTrigger.refresh(); });

if (calm || !window.gsap) return;

/* Motion */
gsap.registerPlugin(ScrollTrigger);
const mm = gsap.matchMedia();
mm.add('(min-width:861px)', () => {
  const strip = $('.strip'), track = $('.track'), pics = [$('.h-slides'), ...$$('.panel')], end = $('.end'), nav = $('.nav');
  strip.classList.add('fall');
  const tags = pics.map((p, i) => {
    if (!i) return null;
    const t = document.createElement('span'), n = document.createElement('b');
    t.className = 'f-tag'; n.className = 'f-num'; t.textContent = $('h2', p).textContent; n.textContent = i;
    t.setAttribute('aria-hidden', 'true'); n.setAttribute('aria-hidden', 'true'); track.append(t, n); return [t, n];
  });
  /* d = how many columns away from the left edge. Returns x in screen widths, height from 0 to 1. */
  const X = d => d <= 1 ? d * .71 : .71 + (d - 1) * .177;
  const Y = d => d <= .5 ? 1 : d <= 1 ? 1 - Math.pow((d - .5) * 2, 1.6) * .76 : d <= 2 ? .24 - (d - 1) * .11 : Math.max(0, .13 - (d - 2) * .13);
  const HERO = .403, STEP = .72, N = pics.length - 1, o = { d: 0 }, total = HERO + STEP * N;
  const card = [0, ...pics.slice(1).map(p => [$('h2', p).textContent, $('.cap p', p).textContent])]; card[0] = [$('.h-title').textContent, $('.h-cap').textContent];
  let now = 0;
  function label(k) {
    if (k === now) return; const dir = k > now ? 1 : -1; now = k;
    $('.h-count b').textContent = k; $('.h-count i').style.setProperty('--p', k / N * 100 + '%');
    $('.h-title').textContent = card[k][0]; $('.h-cap').textContent = card[k][1];
    gsap.fromTo('.h-title,.h-cap', { yPercent: 60 * dir, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .45, stagger: .06, ease: 'power3.out', overwrite: true });
  }
  function render() {
    const W = document.documentElement.clientWidth, H = strip.clientHeight, s = Math.max(0, HERO - o.d), t = Math.max(0, (o.d - HERO) / STEP);
    strip.style.setProperty('--s', s * W + 'px'); nav.style.setProperty('--nav', Math.max(400, (.21 + .193 * s / HERO) * W) + 'px');
    pics.forEach((p, i) => {
      const d = i - t, x = (X(d) + s) * W, w = (X(d + 1) - X(d)) * W, y = Y(d) * H, off = x > W || x + w < 0;
      p.style.visibility = off ? 'hidden' : ''; if (!off) { p.style.translate = x + 'px 0'; p.style.width = w + 1 + 'px'; p.style.height = y + 'px'; }
      if (tags[i]) { const gone = off || d <= .02; tags[i].forEach(e => e.style.visibility = gone ? 'hidden' : ''); if (!gone) { tags[i][0].style.translate = x + 'px ' + y + 'px'; tags[i][1].style.translate = x + 'px 0'; } }
    });
    end.style.translate = (X(N + 1 - t) + s) * W + 'px 0';
    label(Math.min(N, Math.round(t + .05)));
  }
  const tw = gsap.to(o, { d: total, ease: 'none', onUpdate: render, scrollTrigger: { trigger: strip, pin: true, scrub: .6, start: 'top top', end: () => '+=' + total * innerWidth, invalidateOnRefresh: true, onRefresh: render } });
  /* leave a short pause on the last picture */
  tw.duration(total);
  window.stripGo = k => scrollTo({ top: tw.scrollTrigger.start + (tw.scrollTrigger.end - tw.scrollTrigger.start) * Math.min(1, (HERO + STEP * k) / total) });
  window.stripNow = () => now; render();
  return () => { strip.classList.remove('fall'); tags.flat().forEach(e => e && e.remove()); [...pics, end].forEach(e => ['translate', 'width', 'height', 'visibility'].forEach(k => e.style[k] = '')); window.stripGo = null; $('.h-title').textContent = card[0][0]; $('.h-cap').textContent = card[0][1]; gsap.set('.h-title,.h-cap', { clearProps: 'all' }); };
});
ScrollTrigger.create({ trigger: '.reel', pin: true, start: 'top top', end: '+=260%', onUpdate: s => window.reelProg = prog = s.progress });
gsap.from('.bar', { scaleY: .15, transformOrigin: 'bottom', stagger: .08, ease: 'none', scrollTrigger: { trigger: '.bars', start: 'top 95%', end: 'top 35%', scrub: .5 } });

const lines = $$('.say p'); gsap.set(lines.slice(1), { autoAlpha: 0, yPercent: 40 });
const tl = gsap.timeline({ scrollTrigger: { trigger: '.say', pin: true, start: 'top top', end: '+=240%', scrub: .5 } });
tl.to('.wipe', { scaleX: .1, duration: 1, ease: 'none' })
  .to(lines[0], { autoAlpha: 0, yPercent: -40, duration: .5 }).to(lines[1], { autoAlpha: 1, yPercent: 0, duration: .5 })
  .to('.wipe', { scaleX: .9, duration: 1.2, ease: 'none' })
  .to(lines[1], { autoAlpha: 0, yPercent: -40, duration: .5 }).to(lines[2], { autoAlpha: 1, yPercent: 0, duration: .5 })
  .to('.wipe', { scaleX: 1, duration: .8, ease: 'none' });
$$('.acc details').forEach(d => d.addEventListener('toggle', () => ScrollTrigger.refresh()));

/* Art loops */
gsap.to('.spin', { svgOrigin: '300 300', rotation: 360, duration: 1.6, ease: 'power3.inOut', repeat: -1, repeatDelay: 1.6 });
gsap.to('.bob', { y: -22, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
gsap.to('.nudge', { x: -34, y: -24, duration: 1.4, ease: 'power2.inOut', yoyo: true, repeat: -1, repeatDelay: .5 });
gsap.from('.codes path', { scaleX: 0, transformOrigin: 'left', duration: .5, stagger: .14, repeat: -1, repeatDelay: 2.5, ease: 'power2.out' });
const curve = $('#curve'), rider = $('.rider'), len = curve.getTotalLength(), o = { t: 0 };
gsap.to(o, { t: 1, duration: 2.2, ease: 'power3.inOut', yoyo: true, repeat: -1, repeatDelay: .4, onUpdate() { const p = curve.getPointAtLength(o.t * len); rider.setAttribute('transform', `translate(${p.x} ${p.y})`); } });
})();
