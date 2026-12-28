// GET /api/orders   paid website orders, read from Square, for the dashboard. Refunded ones come separately, so they leave what to bake.
// It holds names and phone numbers. That is fine on the preview, which sits behind the Vercel login and only knows test orders.
// It is off on the live site (see isOn) and has to stay off until the dashboard has its own login.
const shop = require('./_shop.js');
const square = require('./_square.js');
const ours = require('./_orders.js');
const db = require('./_db.js');
const login = require('./_login.js');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'Use GET.' }); }
  if (db.isOn() && !login.isIn(req)) return res.status(401).json({ error: 'Sign in first.' }); // with a database the dashboard uses /api/dash
  if (!square.isOn()) return res.status(200).json({ on: false, orders: [] });
  try {
    const S = shop(), w = await square.webOrders();
    return res.status(200).json({ on: true, orders: ours(S, w.paid), refunded: ours(S, w.refunded).map(o => ({ ...o, st: 'off', refunded: 1 })) });
  } catch (err) {
    console.error('orders', err.message);
    return res.status(502).json({ error: 'Square didn’t answer.', detail: err.message });
  }
};
