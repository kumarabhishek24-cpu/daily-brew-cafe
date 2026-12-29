const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const PRICES = new Map(require('./js/menu.js').map(s => { const [n, , p] = s.split('|'); return [n, +p]; }));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
const hmac = (data, secret) => crypto.createHmac('sha256', secret).update(data).digest('hex');
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const fail = (status, message) => Object.assign(new Error(message), { status });

function createApp({ env = process.env, fetchFn = fetch, dbFile = env.DB_FILE || path.join(__dirname, 'data', 'orders.db') } = {}) {
 if (dbFile !== ':memory:') fs.mkdirSync(path.dirname(dbFile), { recursive: true });
 const db = new DatabaseSync(dbFile);
 db.exec(`CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY, token TEXT, customer TEXT, items TEXT, total INTEGER, rzp_order_id TEXT UNIQUE,
  payment_id TEXT, payment_status TEXT, order_status TEXT, created_at TEXT);
  CREATE TABLE IF NOT EXISTS events(id TEXT PRIMARY KEY)`);
 const one = (col, v) => db.prepare(`SELECT * FROM orders WHERE ${col}=?`).get(String(v));

 async function razorpay(url, body) {
  const r = await fetchFn('https://api.razorpay.com/v1' + url, {
   method: body ? 'POST' : 'GET', signal: AbortSignal.timeout(15000), body: body && JSON.stringify(body),
   headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString('base64') }
  });
  if (!r.ok) throw fail(502, 'The payment gateway rejected the request. Please try again.');
  return r.json();
 }
 // Paid only for a captured payment matching our order and amount. Safe to call repeatedly.
 function settle(order, p) {
  if (p.order_id !== order.rzp_order_id || p.amount !== order.total || p.currency !== 'INR') throw fail(400, 'Payment does not match the order.');
  if (p.status !== 'captured') return false;
  db.prepare("UPDATE orders SET payment_status='paid', order_status='placed', payment_id=? WHERE id=? AND payment_status!='paid'").run(p.id, order.id);
  return true;
 }

 async function createOrder({ customer: c = {}, items, expectedTotal }) {
  const { RAZORPAY_KEY_ID: key, RAZORPAY_KEY_SECRET: secret } = env;
  if (!key || !secret) throw fail(503, 'Online payment is not set up yet (Razorpay keys missing).');
  if (key.startsWith('rzp_live_') && env.RAZORPAY_ALLOW_LIVE !== 'true') throw fail(503, 'Live payments are switched off.');
  const text = (v, max) => String(v ?? '').trim().slice(0, max);
  const who = { name: text(c.name, 80), phone: text(c.phone, 10), email: text(c.email, 120), type: c.type, address: text(c.address, 300), notes: text(c.notes, 300) };
  if (who.name.length < 2 || !/^[6-9]\d{9}$/.test(who.phone) || !/^\S+@\S+\.\S+$/.test(who.email) || !['Pickup', 'Delivery'].includes(who.type)) throw fail(400, 'Please check your details.');
  if (who.type === 'Delivery' && who.address.length < 10) throw fail(400, 'Please enter the full delivery address.');
  if (!Array.isArray(items) || !items.length || items.length > 40) throw fail(400, 'Your cart is empty or too large.');
  const lines = items.map(i => {
   const price = PRICES.get(i?.name);
   if (!price || !Number.isInteger(i.qty) || i.qty < 1 || i.qty > 20) throw fail(400, 'An item in your cart is not valid.');
   return { name: i.name, qty: i.qty, price };
  });
  const sub = lines.reduce((t, l) => t + l.qty * l.price, 0);
  const total = (sub + (who.type === 'Delivery' && sub < 800 ? 50 : 0)) * 100;
  if (expectedTotal !== total) throw fail(409, 'Prices have changed. Please refresh and review your order.');
  const id = 'DB-' + crypto.randomBytes(6).toString('hex').toUpperCase(), token = crypto.randomBytes(24).toString('hex');
  const rz = await razorpay('/orders', { amount: total, currency: 'INR', receipt: id });
  db.prepare('INSERT INTO orders VALUES(?,?,?,?,?,?,NULL,?,?,?)').run(id, token, JSON.stringify(who), JSON.stringify(lines), total, rz.id, 'pending', 'awaiting payment', new Date().toISOString());
  return { id, token, keyId: key, rzpOrderId: rz.id, amount: total };
 }

 async function verify(b) {
  const order = one('rzp_order_id', b.razorpay_order_id);
  if (!order || !env.RAZORPAY_KEY_SECRET || !same(hmac(`${order.rzp_order_id}|${b.razorpay_payment_id}`, env.RAZORPAY_KEY_SECRET), b.razorpay_signature)) throw fail(400, 'Payment verification failed.');
  const url = '/payments/' + encodeURIComponent(b.razorpay_payment_id);
  let p = await razorpay(url);
  if (p.status === 'authorized' && p.amount === order.total) p = await razorpay(url + '/capture', { amount: order.total, currency: 'INR' });
  return { paid: settle(order, p) };
 }

 function webhook(raw, headers) {
  if (!env.RAZORPAY_WEBHOOK_SECRET || !same(hmac(raw, env.RAZORPAY_WEBHOOK_SECRET), headers['x-razorpay-signature'])) throw fail(400, 'Bad webhook signature.');
  const id = String(headers['x-razorpay-event-id'] || hmac(raw, 'event'));
  if (db.prepare('SELECT 1 FROM events WHERE id=?').get(id)) return { duplicate: true };
  const { event, payload } = JSON.parse(raw);
  const p = payload?.payment?.entity, order = p && one('rzp_order_id', p.order_id);
  if (order && ['payment.captured', 'order.paid'].includes(event)) settle(order, p);
  if (order && event === 'payment.failed') db.prepare("UPDATE orders SET payment_status='failed' WHERE id=? AND payment_status!='paid'").run(order.id);
  db.prepare('INSERT INTO events VALUES(?)').run(id);
  return { ok: true };
 }

 async function getOrder(id, token) {
  let o = one('id', id);
  if (!o || !same(o.token, token)) throw fail(404, 'Order not found.');
  if (o.payment_status !== 'paid') { // covers a missed webhook or closed tab
   try { for (const p of (await razorpay(`/orders/${o.rzp_order_id}/payments`)).items) if (p.status === 'captured') settle(o, p); } catch {}
   o = one('id', id);
  }
  const c = JSON.parse(o.customer);
  return { id: o.id, name: c.name, type: c.type, items: JSON.parse(o.items), total: o.total, paymentStatus: o.payment_status, createdAt: o.created_at };
 }

 return http.createServer(async (req, res) => {
  const send = (status, data, type = 'application/json') => { res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' }); res.end(type === 'application/json' ? JSON.stringify(data) : data); };
  try {
   const url = new URL(req.url, 'http://x');
   if (req.method === 'POST') {
    const chunks = []; let size = 0;
    for await (const c of req) { if ((size += c.length) > 100000) throw fail(413, 'Request too large.'); chunks.push(c); }
    const raw = Buffer.concat(chunks);
    if (url.pathname === '/api/webhook') return send(200, webhook(raw, req.headers));
    if (!String(req.headers['content-type']).startsWith('application/json')) throw fail(415, 'JSON only.');
    let body; try { body = JSON.parse(raw); } catch { throw fail(400, 'Invalid request.'); }
    if (url.pathname === '/api/orders') return send(200, await createOrder(body || {}));
    if (url.pathname === '/api/verify') return send(200, await verify(body || {}));
    throw fail(404, 'Not found.');
   }
   const m = url.pathname.match(/^\/api\/orders\/([\w-]+)$/);
   if (m) return send(200, await getOrder(m[1], url.searchParams.get('token')));
   // Only these public files are served; .env, the database and server code never are.
   const file = url.pathname === '/' ? '/index.html' : url.pathname;
   if (!/^\/((index|checkout)\.html|(css|js|assets)\/[\w-]+\.(css|js|svg))$/.test(file) || !fs.existsSync(__dirname + file)) throw fail(404, 'Not found.');
   send(200, fs.readFileSync(__dirname + file), TYPES[path.extname(file)]);
  } catch (e) {
   if (!e.status) console.error(e.message);
   send(e.status || 500, { error: e.status ? e.message : 'Server error. Please try again.' });
  }
 });
}
module.exports = { createApp, hmac };
if (require.main === module) {
 if (fs.existsSync(__dirname + '/.env')) process.loadEnvFile(__dirname + '/.env');
 const port = process.env.PORT || 3000;
 createApp().listen(port, () => console.log(`The Daily Brew: http://localhost:${port}`));
}
