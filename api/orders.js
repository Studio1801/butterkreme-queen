// GET /api/orders   paid website orders, read from Square, for the dashboard.
// It holds names and phone numbers. That is fine on the preview, which sits behind the Vercel login and only knows test orders.
// It is off on the live site (see isOn) and has to stay off until the dashboard has its own login.
const shop = require('./_shop.js');
const square = require('./_square.js');

const irmoDay = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date(t));
const phone = p => { const d = String(p || '').replace(/^\+1/, '').replace(/\D/g, ''); return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : d; };

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'Use GET.' }); }
  if (!square.isOn()) return res.status(200).json({ on: false, orders: [] });
  try {
    const S = shop(), M = S.items().filter(m => m.pre);
    // orders made before item numbers were sent along are matched by name
    const idOf = i => (i.metadata && i.metadata.id) || (M.find(m => S.name(m, 1) === i.name || S.name(m, 2) === i.name) || {}).id || '';
    const orders = (await square.paidOrders()).map(o => {
      const p = ((o.fulfillments || [])[0] || {}).pickup_details || {}, r = p.recipient || {}, m = o.metadata || {};
      const items = (o.line_items || []).map(i => { const id = idOf(i), x = M.find(y => y.id === id); return { id, n: x ? S.name(x, 2) : i.name, q: Number(i.quantity), p: (i.base_price_money ? i.base_price_money.amount : 0) / 100 }; });
      return { id: o.reference_id, day: m.day || (p.pickup_at ? irmoDay(p.pickup_at) : ''), name: r.display_name || 'No name', phone: phone(r.phone_number), who: m.who || '', items, st: 'new', at: Date.parse(o.created_at), paid: 1, sq: o.id };
    }).filter(o => o.day);
    return res.status(200).json({ on: true, orders });
  } catch (err) {
    console.error('orders', err.message);
    return res.status(502).json({ error: 'Square didn’t answer.', detail: err.message });
  }
};
