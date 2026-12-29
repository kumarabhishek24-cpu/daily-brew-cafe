const test = require('node:test'), assert = require('node:assert');
const { createApp, hmac } = require('./server.js');
const env = { RAZORPAY_KEY_ID: 'rzp_test_fake', RAZORPAY_KEY_SECRET: 'ks', RAZORPAY_WEBHOOK_SECRET: 'ws' };
let n = 0, pay = {};
const fetchFn = async url => ({ ok: true, json: async () => url.endsWith('/v1/orders') ? { id: 'order_' + ++n } : url.includes('/orders/') ? { items: [] } : pay });
const customer = { name: 'Asha', phone: '9876543210', email: 'a@b.in', type: 'Pickup' };
const basket = { customer, items: [{ name: 'Cappuccino', qty: 2 }], expectedTotal: 44000 };

test('payment flow', async t => {
 const s = createApp({ env, fetchFn, dbFile: ':memory:' }).listen(0); t.after(() => s.close());
 const base = `http://localhost:${s.address().port}`;
 const post = (u, body, h) => fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json', ...h }, body: typeof body === 'string' ? body : JSON.stringify(body) });
 const hook = (event, p, id, secret = 'ws') => { const raw = JSON.stringify({ event, payload: { payment: { entity: p } } }); return post('/api/webhook', raw, { 'x-razorpay-signature': hmac(raw, secret), 'x-razorpay-event-id': id }); };
 const make = async () => (await post('/api/orders', basket)).json();
 const status = async o => (await (await fetch(`${base}/api/orders/${o.id}?token=${o.token}`)).json()).paymentStatus;

 assert.equal((await post('/api/orders', { ...basket, expectedTotal: 100 })).status, 409, 'tampered price');
 const a = await make(); assert.equal(a.amount, 44000);
 pay = { id: 'pay_1', order_id: a.rzpOrderId, amount: 44000, currency: 'INR', status: 'captured' };
 const good = { razorpay_order_id: a.rzpOrderId, razorpay_payment_id: 'pay_1', razorpay_signature: hmac(`${a.rzpOrderId}|pay_1`, 'ks') };
 assert.equal((await post('/api/verify', { ...good, razorpay_signature: 'bad' })).status, 400);
 assert.equal(await status(a), 'pending');
 assert.equal((await post('/api/verify', good)).status, 200);
 assert.equal((await post('/api/verify', good)).status, 200, 'repeat verify');
 assert.equal(await status(a), 'paid');

 const b = await make(), p = { id: 'pay_2', order_id: b.rzpOrderId, amount: 44000, currency: 'INR', status: 'captured' };
 assert.equal((await hook('payment.captured', p, 'e0', 'wrong')).status, 400);
 assert.equal((await hook('payment.captured', { ...p, amount: 100 }, 'e1')).status, 400, 'amount mismatch');
 await hook('payment.failed', { ...p, status: 'failed' }, 'e2'); assert.equal(await status(b), 'failed');
 await hook('order.paid', p, 'e3'); assert.equal(await status(b), 'paid');
 assert.equal((await (await hook('order.paid', p, 'e3')).json()).duplicate, true);
 await hook('payment.failed', p, 'e4'); assert.equal(await status(b), 'paid', 'late failure ignored');

 assert.equal((await fetch(`${base}/api/orders/${a.id}?token=x`)).status, 404);
 for (const f of ['/.env', '/server.js', '/data/orders.db', '/js/%2e%2e/server.js']) assert.equal((await fetch(base + f)).status, 404, f);
});
