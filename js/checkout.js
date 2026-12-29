const form = document.getElementById('pay'), msg = form.querySelector('.status'), btn = form.querySelector('.btn');
const payView = document.getElementById('pay-view'), result = document.getElementById('result');
const fee = () => form.elements.type.value === 'Delivery' && subtotal() < 800 ? 50 : 0;
function summary() {
 document.getElementById('lines').innerHTML = rows();
 document.getElementById('totals').innerHTML = `<p>Subtotal: ₹${subtotal()}<br>Delivery fee: ₹${fee()}<br><b>To pay: ₹${subtotal() + fee()}</b></p>`;
 btn.disabled = !subtotal();
}
document.addEventListener('cart', summary);
form.elements.type.onchange = () => {
 const d = form.elements.type.value === 'Delivery';
 document.getElementById('addr').hidden = !d; form.elements.address.required = d; summary();
};
summary();

async function api(url, body) {
 const r = await fetch(url, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
 const data = await r.json().catch(() => ({ error: 'The payment server is not running.' }));
 if (!r.ok) throw new Error(data.error || 'Something went wrong.');
 return data;
}
const busy = text => { btn.disabled = !!text; btn.textContent = text || 'Pay Now'; };
function view(html) { payView.hidden = true; result.hidden = false; result.innerHTML = html; scrollTo(0, 0); }
function failed(reason) {
 view(`<h2>Payment failed</h2><p>${esc(reason)}</p><p>If money left your account, do not pay again until you have checked with us.</p>
  <button class="btn" id="retry">Retry payment</button> <a class="btn line" href="index.html#cart">Return to cart</a>`);
 document.getElementById('retry').onclick = () => { result.hidden = true; payView.hidden = false; busy(); form.requestSubmit(); };
}
async function confirmation(id, token) {
 view('<p>Checking your payment…</p>');
 try {
  const o = await api(`/api/orders/${encodeURIComponent(id)}?token=${encodeURIComponent(token)}`);
  if (o.paymentStatus !== 'paid') return view(`<h2>Payment not confirmed yet</h2><p>Order ${esc(o.id)}. Please do not pay again. Refresh this page in a minute.</p>`);
  view(`<h2>Order confirmed</h2><p>Your order has been placed successfully. Thank you for choosing The Daily Brew!</p>
  <p>Order ID: <b>${esc(o.id)}</b><br>Name: ${esc(o.name)}<br>Order type: ${esc(o.type)}<br>Placed: ${esc(new Date(o.createdAt).toLocaleString('en-IN'))}<br>Payment status: Paid<br>Total paid: ₹${o.total / 100}</p>
  <ul>${o.items.map(i => `<li>${i.qty} × ${esc(i.name)}: ₹${i.qty * i.price}</li>`).join('')}</ul><a class="btn" href="index.html">Back to the cafe</a>`);
 } catch (e) { view(`<h2>We could not load your order</h2><p>${esc(e.message)} Please do not pay again. Refresh to retry.</p>`); }
}

let pending; // reused on retry, so one basket maps to one Razorpay order
form.onsubmit = async e => {
 e.preventDefault(); msg.textContent = '';
 if (!form.reportValidity()) return;
 if (!window.Razorpay) { msg.textContent = 'Razorpay could not load. Check your connection.'; return; }
 const customer = Object.fromEntries(new FormData(form));
 const body = { customer, items: Object.entries(cart).map(([name, qty]) => ({ name, qty })), expectedTotal: (subtotal() + fee()) * 100 };
 const key = JSON.stringify(body);
 busy('Preparing payment…');
 try {
  if (pending?.key !== key) pending = { key, ...(await api('/api/orders', body)) };
  const { id, token, keyId, rzpOrderId, amount } = pending;
  let done = false;
  const rz = new Razorpay({
   key: keyId, order_id: rzpOrderId, amount, currency: 'INR', name: 'The Daily Brew', description: `Order ${id}`,
   prefill: { name: customer.name, email: customer.email, contact: customer.phone }, theme: { color: '#49352B' }, retry: { enabled: false },
   handler: async response => {
    done = true; view('<p>Verifying your payment…</p>');
    try { await api('/api/verify', response); } catch { /* the order lookup below is authoritative */ }
    history.replaceState(null, '', `?order=${id}&token=${token}`);
    cart = {}; save(); confirmation(id, token);
   },
   modal: { ondismiss: () => { if (done) return; busy(); msg.textContent = 'Payment cancelled. Your cart is saved.'; } }
  });
  rz.on('payment.failed', r => { done = true; rz.close(); failed(r.error?.description || 'The payment did not go through.'); });
  busy('Waiting for payment…'); rz.open();
 } catch (err) { busy(); msg.textContent = err.message; }
};
const q = new URLSearchParams(location.search);
if (q.get('order')) confirmation(q.get('order'), q.get('token'));
