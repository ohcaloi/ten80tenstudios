/* Hero: slider, kickoff dates, and the bar across the left column */
(() => {
const $ = s => document.querySelector(s);
const next = () => { if (window.stripGo) stripGo(Math.min(6, stripNow() + 1)); else $('.p-brand').scrollIntoView({ inline: 'start' }); };
$('.h-card').addEventListener('click', next);
/* Four blocks for this month, four for next. The current week is bright. */
const d = new Date(), name = x => x.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
$('.m-now').textContent = name(d); $('.m-next').textContent = name(new Date(d.getFullYear(), d.getMonth() + 1, 1));
const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), now = Math.floor((d.getDate() - 1) / days * 4);
document.querySelectorAll('.h-weeks i').forEach((e, i) => e.className = i < now ? 'past' : i === now ? 'now' : '');
new IntersectionObserver(([e]) => $('.nav').classList.toggle('over', e.isIntersecting), { rootMargin: '-64px 0px 0px' }).observe($('.strip'));
/* The Services link lands on the first service panel, past the hero */
document.querySelectorAll('a[href="#services"]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  if (window.stripGo) stripGo(1); else $('.p-brand').scrollIntoView({ inline: 'start' });
}));
})();
