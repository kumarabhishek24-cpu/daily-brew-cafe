// Lists paid orders for the cafe: npm run orders
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync(process.env.DB_FILE || __dirname + '/data/orders.db');
console.table(db.prepare("SELECT id, created_at, total/100 AS rupees, customer, items FROM orders WHERE payment_status='paid' ORDER BY created_at DESC").all());
