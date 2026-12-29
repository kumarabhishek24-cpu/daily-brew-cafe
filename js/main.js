const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const catPhotos = {All:'1495474472287-4d71bcdd2085',Coffee:'1509042239860-f550ce710b93','Iced Coffee':'1461023058943-07fcbe16d735',Tea:'1501339847302-ac426a4a7cbb',Refreshers:'1453614512568-c4024d13c247',Breakfast:'1533089860892-a7c6f0a88666',Sandwiches:'1554118811-1e0d58224f24',Desserts:'1551024601-bec78aea704b'};
const show = cat => {
 $('#items').innerHTML = Object.entries(menu).filter(([c]) => cat === 'All' || c === cat)
  .flatMap(([, list]) => list.map(s => s.split('|')).map(([n, d, p]) => `<li><h3><span>${n}</span><span>₹${p}</span></h3><p>${d}</p><button class="add" data-add="${n}">Add to cart</button></li>`)).join('');
 Object.assign($('#cat-photo'), { src: `https://images.unsplash.com/photo-${catPhotos[cat]}?w=1200&q=75`, alt: cat === 'All' ? 'Coffee at The Daily Brew' : 'The Daily Brew: ' + cat });
 $$('#filters button').forEach(b => b.setAttribute('aria-pressed', b.textContent === cat));
};
['All', ...Object.keys(menu)].forEach(c => {
 const b = document.createElement('button'); b.textContent = c; b.onclick = () => show(c); $('#filters').append(b);
});
show('All');

const photos = [['1501339847302-ac426a4a7cbb','Inside a cafe'],['1509042239860-f550ce710b93','A freshly poured coffee'],['1453614512568-c4024d13c247','Cafe seating'],['1461023058943-07fcbe16d735','Iced coffee'],['1551024601-bec78aea704b','Sweet treats'],['1533089860892-a7c6f0a88666','Breakfast plates'],['1554118811-1e0d58224f24','Cafe interior'],['1495474472287-4d71bcdd2085','Coffee with friends']];
const src = (id, w) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75`;
let current = 0;
const box = $('#box');
const view = i => {
 current = (i + photos.length) % photos.length;
 const [id, alt] = photos[current];
 Object.assign(box.querySelector('img'), { src: src(id, 1400), alt });
 box.querySelector('p').textContent = alt;
};
photos.forEach(([id, alt], i) => {
 const b = document.createElement('button');
 b.innerHTML = `<img loading="lazy" src="${src(id, 600)}" alt="${alt}">`;
 b.onclick = () => { view(i); box.showModal(); };
 $('#grid').append(b);
});
box.onclick = e => {
 const step = e.target.dataset.step;
 if (e.target === box || step === '0') box.close(); else if (step) view(current + +step);
};
box.onkeydown = e => { if (e.key === 'ArrowRight') view(current + 1); if (e.key === 'ArrowLeft') view(current - 1); };

const toggle = $('#toggle'), nav = $('#nav');
const setNav = open => { nav.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open); toggle.textContent = open ? 'Close' : 'Menu'; };
toggle.onclick = () => setNav(!nav.classList.contains('open'));
nav.onclick = e => { if (e.target.closest('a')) setNav(false); };
addEventListener('keydown', e => { if (e.key === 'Escape') setNav(false); });

const form = $('#form'), status = form.querySelector('.status');
const pad = n => String(n).padStart(2, '0');
const now = new Date();
form.elements.date.min = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const problem = f => {
 const v = f.value.trim();
 if (f.required && !v) return 'This field is required.';
 if (f.name === 'name' && v.length < 2) return 'Enter at least 2 characters.';
 if (f.name === 'phone' && !/^(\+91)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, ''))) return 'Enter a 10-digit Indian mobile number.';
 if (f.name === 'email' && !/^\S+@\S+\.\S+$/.test(v)) return 'Enter a valid email address.';
 if (f.name === 'date' && v < f.min) return 'Choose today or a later date.';
 if (f.name === 'time' && (v < '08:00' || v > '22:00')) return 'Choose between 8 am and 10 pm.';
 if (f.name === 'time' && new Date(`${form.elements.date.value}T${v}`) < new Date()) return 'That time has passed.';
 if (f.name === 'guests' && !(Number.isInteger(+v) && v >= 1 && v <= 12)) return 'Choose 1 to 12 guests.';
 return '';
};
form.onsubmit = e => {
 e.preventDefault();
 const bad = [...form.querySelectorAll('[required]')].filter(f => {
  const msg = problem(f);
  f.setAttribute('aria-invalid', !!msg); f.nextElementSibling.textContent = msg;
  return msg;
 });
 status.className = 'wide status ' + (bad.length ? 'bad' : 'good');
 if (bad.length) { status.textContent = 'Please correct the highlighted fields.'; bad[0].focus(); return; }
 const { name, guests, date, time } = form.elements;
 status.textContent = `Thank you, ${name.value.trim()}. Demo request for ${guests.value} on ${date.value} at ${time.value} received. This is not a confirmed booking.`;
 form.reset();
};
const cf = $('#contact-form'), note = cf.querySelector('.status');
cf.onsubmit = e => {
 e.preventDefault();
 const bad = [...cf.querySelectorAll('[required]')].filter(f => {
  const msg = problem(f); f.setAttribute('aria-invalid', !!msg); f.nextElementSibling.textContent = msg; return msg;
 });
 note.className = 'wide status ' + (bad.length ? 'bad' : 'good');
 note.textContent = bad.length ? 'Please correct the highlighted fields.' : 'Thank you. This is a demo, so your message was not sent.';
 if (bad.length) bad[0].focus(); else cf.reset();
};

addEventListener('scroll', () => $('#up').classList.toggle('on', scrollY > 600), { passive: true });
if ('IntersectionObserver' in window) {
 const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('seen'); io.unobserve(x.target); } }));
 $$('main h2, .three > *, .split > img').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}
$('#year').textContent = now.getFullYear();
