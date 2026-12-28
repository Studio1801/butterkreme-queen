// GET /api/orders   paid website orders, read from Square, for the dashboard.
// It holds names and phone numbers. That is fine on the preview, which sits behind the Vercel login and only knows test orders.
// It is off on the live site (see isOn) and has to stay off until the dashboard has its own login.
const shop = require('./_shop.js');
const square = require('./_square.js');
const ours = require('./_orders.js');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'Use GET.' }); }
  if (!square.isOn()) return res.status(200).json({ on: false, orders: [] });
  try {
    const orders = ours(shop(), (await square.webOrders()).paid);
    return res.status(200).json({ on: true, orders });
  } catch (err) {
    console.error('orders', err.message);
    return res.status(502).json({ error: 'Square didn’t answer.', detail: err.message });
  }
};
