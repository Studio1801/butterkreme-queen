// GET /api/orders   paid website orders, read from Square, for the dashboard. Refunded ones come separately, so they leave what to bake.
// It holds names and phone numbers, so it needs an approved device and the dashboard login. If the database that keeps those isn't there,
// nothing is shown: closed is the only safe answer when a setting goes missing.
const shop = require('./_shop.js');
const square = require('./_square.js');
const ours = require('./_orders.js');
const db = require('./_db.js');
const login = require('./_login.js');
const device = require('./_device.js');

module.exports = square.once(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'Use GET.' }); }
  if (!db.isOn()) return process.env.VERCEL ? device.gone(res) : res.status(200).json({ on: false, orders: [] });
  try {
    if (!(await device.ok(req))) return device.gone(res);
    const me = await login.isIn(req);
    if (!me || me.first) return res.status(401).json({ error: 'Sign in first.' });
    if (!(await square.isOn())) return res.status(200).json({ on: false, orders: [] });
    const S = shop(), w = await square.webOrders();
    return res.status(200).json({ on: true, orders: ours(S, w.paid), refunded: ours(S, w.refunded).map(o => ({ ...o, st: 'off', refunded: 1 })) });
  } catch (err) {
    console.error('orders', err.message);
    return res.status(502).json({ error: 'Square didn’t answer.' });
  }
});
