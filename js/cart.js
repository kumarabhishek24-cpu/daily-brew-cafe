const PRICES = Object.fromEntries([...Object.values(menu).flat(), ...specials].map(s => { const [n, , p] = s.split('|'); return [n, +p]; }));
const load = () => { try { return Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem('cart')) || {}).filter(([n, q]) => PRICES[n] && q > 0)); } catch { return {}; } };
let cart = load();
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const subtotal = () => Object.entries(cart).reduce((t, [n, q]) => t + PRICES[n] * q, 0);
const rows = () => Object.entries(cart).map(([n, q]) => `<li><span>${esc(n)}<br><small>₹${PRICES[n]} each</small></span>
 <span><button data-qty="-1" data-name="${esc(n)}" aria-label="Decrease">−</button> ${q} <button data-qty="1" data-name="${esc(n)}" aria-label="Increase">+</button>
 <button data-qty="0" data-name="${esc(n)}">Remove</button></span><b>₹${PRICES[n] * q}</b></li>`).join('');
function draw() {
 const count = Object.values(cart).reduce((a, b) => a + b, 0);
 document.querySelectorAll('.cart-count').forEach(e => e.textContent = count);
 const box = document.getElementById('cart');
 if (box) box.innerHTML = `<h3>Your cart</h3>${count ? `<ul class="lines">${rows()}</ul><p>Subtotal: <b>₹${subtotal()}</b></p>
  <a class="btn" href="checkout.html">Checkout</a> <button data-clear>Clear cart</button>` : '<p>Your cart is empty.</p>'} <button data-close>Close</button>`;
 document.dispatchEvent(new Event('cart'));
}
function save() { try { localStorage.setItem('cart', JSON.stringify(cart)); } catch {} draw(); }
document.addEventListener('click', e => {
 const t = e.target.closest('button'); if (!t) return;
 const { add, qty, name } = t.dataset, box = document.getElementById('cart');
 if (add) { cart[add] = Math.min((cart[add] || 0) + 1, 20); save(); t.textContent = 'Added ✓'; setTimeout(() => t.textContent = 'Add to cart', 900); }
 if (qty !== undefined) { const q = +qty ? Math.min(cart[name] + +qty, 20) : 0; if (q > 0) cart[name] = q; else delete cart[name]; save(); }
 if ('clear' in t.dataset) { cart = {}; save(); }
 if ('close' in t.dataset) box.close();
 if (t.classList.contains('cart-open')) box.showModal();
});
addEventListener('storage', () => { cart = load(); draw(); });
draw();
if (location.hash === '#cart') document.getElementById('cart')?.showModal();
