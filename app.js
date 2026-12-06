// ===== Config: fill in the gym's real WhatsApp number (with 91) to send trial requests on WhatsApp =====
const CONFIG = { whatsapp: '', instagram: 'thevaultgym.hardoi' };

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// mobile menu
const burger = $('#burger'), links = $('#links');
burger.addEventListener('click', () => {
  const o = links.classList.toggle('open');
  burger.setAttribute('aria-expanded', o);
});
$$('#links a').forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));

// reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
$$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 80 + 'ms'; io.observe(el); });

// open now badge (IST)
const HOURS = { 0: [6, 12], 1: [5.5, 22], 2: [5.5, 22], 3: [5.5, 22], 4: [5.5, 22], 5: [5.5, 22], 6: [5.5, 22] };
(function openNow() {
  const ist = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const d = ist.getDay(), h = ist.getHours() + ist.getMinutes() / 60;
  const [a, b] = HOURS[d];
  const open = h >= a && h < b;
  $('#openBadge').textContent = open ? 'Open now · Singh Tower, Hardoi' : 'Closed now · opens ' + (h < a ? 'today' : 'tomorrow') + ' early morning';
  $('.kicker .dot').classList.toggle('open', open);
  $$('#hours tr').forEach(tr => { const r = tr.dataset.d; if ((r === '0' && d === 0) || (r === '1-6' && d > 0)) tr.classList.add('today'); });
})();

// phone hero slideshow
(function () {
  const imgs = $$('.hero-slides img'), dots = $$('.hs-dots i');
  if (!imgs.length) return;
  let i = 0;
  setInterval(() => {
    if (getComputedStyle($('.hero-slides')).display === 'none') return;
    imgs[i].classList.remove('on'); dots[i].classList.remove('on');
    i = (i + 1) % imgs.length;
    imgs[i].classList.add('on'); dots[i].classList.add('on');
  }, 3200);
})();

// zones
const ZONES = [
  { t: 'Strength floor', img: 'img/g-floor.webp', p: 'A long rubber-floored hall lit by hexagon lights and blue-edged mirrors, with plate-loaded machines, racks and benches.', l: ['Plate-loaded leg press and hack machines', 'Power racks, Smith machine, flat and incline benches', 'Pro Ultimate bumper plates', 'Mirrors the full length of the floor'] },
  { t: 'Cardio studio', img: 'img/g-cardio.webp', p: 'A separate glass-walled zone under a sky-panel ceiling. Treadmills face the window, so your run comes with a view of the city.', l: ['Commercial treadmills and cross trainers', 'Sky-panel LED ceiling', 'Glass partition from the weights floor', 'Ideal for warm-ups and fat-loss blocks'] },
  { t: 'Machines & cables', img: 'img/g-machines.webp', p: 'Selectorised Pro Ultimate machines for every muscle group, with smooth pulleys and ergonomic seats that suit beginners and seniors too.', l: ['Leg extension, curl and abductor', 'Cable crossover and functional trainer', 'Chest, back and shoulder stations', 'Back extension and core benches'] },
  { t: 'Amenities', img: 'img/g-lockers.webp', p: 'Everything around the workout is taken care of, so you can just train.', l: ['Personal lockers', 'Air-conditioned floor', 'Reception and help desk', 'Easy to find on Lucknow Road'] },
];
const zImg = $('#zImg');
function setZone(i) {
  const z = ZONES[i];
  $$('.zone-tabs button').forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i); });
  zImg.classList.add('fade');
  setTimeout(() => { zImg.src = z.img; zImg.alt = z.t + ' at The Vault Gym'; zImg.onload = () => zImg.classList.remove('fade'); }, 220);
  $('#zNum').textContent = String(i + 1).padStart(2, '0');
  $('#zTitle').textContent = z.t;
  $('#zText').textContent = z.p;
  $('#zList').innerHTML = z.l.map(x => `<li>${x}</li>`).join('');
}
$$('.zone-tabs button').forEach(b => b.addEventListener('click', () => setZone(+b.dataset.z)));
setZone(0); zImg.classList.remove('fade');

// tour video: play only when visible
const vid = $('.phone video');
new IntersectionObserver(([e]) => { if (e.isIntersecting) { vid.preload = 'auto'; vid.play().catch(() => {}); } else vid.pause(); }, { threshold: .3 }).observe(vid);

// lightbox
const lb = $('#lb'), lbImg = $('#lb img');
$$('#gallery button').forEach(b => b.addEventListener('click', () => { const i = $('img', b); lbImg.src = i.src; lbImg.alt = i.alt; lb.hidden = false; }));
lb.addEventListener('click', e => { if (e.target !== lbImg) lb.hidden = true; });
addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });

// plan buttons preselect plan in trial form
$$('[data-plan]').forEach(a => a.addEventListener('click', () => { $('#fPlan').value = a.dataset.plan; }));

// BMI + calories (Mifflin-St Jeor, light activity)
function calc() {
  const h = +$('#cH').value, w = +$('#cW').value, a = +$('#cA').value, g = $('#cG').value, goal = +$('#cGoal').value;
  if (!h || !w || !a) return;
  const bmi = w / ((h / 100) ** 2);
  const cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Healthy range' : bmi < 30 ? 'Overweight' : 'Obese range';
  const bmr = 10 * w + 6.25 * h - 5 * a + (g === 'm' ? 5 : -161);
  const cal = Math.round((bmr * 1.45 + goal) / 10) * 10;
  $('#rBmi').textContent = bmi.toFixed(1);
  $('#rCat').textContent = cat;
  $('#rCal').textContent = cal.toLocaleString('en-IN');
  const pct = Math.min(100, Math.max(0, (bmi - 14) / (36 - 14) * 100));
  $('#rPin').style.left = `calc(${pct}% - 2px)`;
}
$('#calc').addEventListener('input', calc);
$('#calc').addEventListener('submit', e => e.preventDefault());
calc();

// trial form -> WhatsApp (if number set) or Instagram DM
$('#trialForm').addEventListener('submit', e => {
  e.preventDefault();
  const msg = `Hi The Vault Gym! I'd like to book a FREE TRIAL.\nName: ${$('#fName').value}\nPhone: ${$('#fPhone').value}\nGoal: ${$('#fGoal').value}\nPreferred time: ${$('#fTime').value}\nPlan interest: ${$('#fPlan').value}`;
  if (CONFIG.whatsapp) {
    open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
  } else {
    navigator.clipboard?.writeText(msg).catch(() => {});
    alert('Your trial request is copied. Instagram will open now: just paste it in the chat and send.');
    open(`https://ig.me/m/${CONFIG.instagram}`, '_blank');
  }
});
if (CONFIG.whatsapp) $('#dmBtn').href = `https://wa.me/${CONFIG.whatsapp}`;
