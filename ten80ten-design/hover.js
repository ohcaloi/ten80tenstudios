/* Service list: a picture card follows the mouse. Loads before main.js so the copied art joins its loops. */
(() => {
if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
const rows = [...document.querySelectorAll('.acc:not(.small) summary')], panels = [...document.querySelectorAll('.panel')];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap;
const box = document.createElement('div'), reel = document.createElement('div');
box.className = 'peek'; box.setAttribute('aria-hidden', 'true'); reel.className = 'peek-reel'; box.append(reel);
panels.forEach(p => {
  const card = document.createElement('div'); card.style.background = getComputedStyle(p).backgroundColor; card.style.color = getComputedStyle(p).color;
  const art = p.querySelector('.art svg').cloneNode(true);
  art.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
  art.querySelectorAll('.codes').forEach(e => e.classList.remove('codes'));
  art.querySelectorAll('.rider').forEach(e => { e.classList.remove('rider'); e.setAttribute('transform', 'translate(300 303)'); });
  card.append(art); reel.append(card);
});
document.body.append(box);

const W = 320, H = 360;
const spot = e => [Math.min(Math.max(e.clientX + 36, 12), innerWidth - W - 12), Math.min(Math.max(e.clientY - H / 2, 84), innerHeight - H - 12)];
let x, y, tilt, lastX = 0, shown = false;
if (!calm) {
  gsap.set(box, { clipPath: 'inset(50% 0% 50% 0%)', scale: .8 });
  x = gsap.quickTo(box, 'x', { duration: .55, ease: 'power3' }); y = gsap.quickTo(box, 'y', { duration: .55, ease: 'power3' }); tilt = gsap.quickTo(box, 'rotation', { duration: .6, ease: 'power3' });
}
function move(e, jump) {
  const [l, t] = spot(e);
  if (calm) { box.style.transform = `translate(${l}px,${t}px)`; return; }
  if (jump) { x(l, l); y(t, t); } else { x(l); y(t); tilt(Math.max(-9, Math.min(9, (e.clientX - lastX) * .7))); }
  lastX = e.clientX;
}
rows.forEach((r, i) => {
  r.addEventListener('pointerenter', e => {
    if (e.pointerType === 'touch') return;
    if (calm) { reel.style.transform = `translateY(${-i * H}px)`; box.style.visibility = 'visible'; move(e); return; }
    move(e, !shown);
    if (shown) gsap.to(reel, { y: -i * H, duration: .6, ease: 'power4.out', overwrite: true }); else gsap.set(reel, { y: -i * H, overwrite: true });
    shown = true;
    gsap.to(box, { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: .5, ease: 'power4.out', overwrite: 'auto' });
  });
  r.addEventListener('pointermove', e => e.pointerType !== 'touch' && move(e));
  r.addEventListener('pointerleave', e => {
    if (rows.some(o => o.contains(e.relatedTarget))) return;
    if (calm) { box.style.visibility = 'hidden'; return; }
    tilt(0);
    gsap.to(box, { autoAlpha: 0, clipPath: 'inset(50% 0% 50% 0%)', scale: .8, duration: .35, ease: 'power3.in', overwrite: 'auto', onComplete: () => shown = false });
  });
});
})();
