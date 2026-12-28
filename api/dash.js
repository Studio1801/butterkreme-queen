// The dashboard's data. Only for someone who is signed in, on an approved device (_device.js).
// GET  /api/dash                     everything it shows: menu, website, notes, and the orders from Square with her changes on top
// POST /api/dash { k, ops }          save what changed (see assets/sync.js)
const { dangerouslyDeleteByTag } = require('@vercel/functions');
const db = require('./_db.js');
const login = require('./_login.js');
const device = require('./_device.js');
const shop = require('./_shop.js');
const square = require('./_square.js');
const ours = require('./_orders.js');

module.exports = square.once(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  // no database: the practice version on our own computer, and closed on Vercel
  if (!db.isOn()) return process.env.VERCEL ? device.gone(res) : res.status(200).json({ on: false });
  try {
    if (!(await device.ok(req))) return device.gone(res);
    if (!login.isSet()) return res.status(503).json({ on: true, need: 'setup', error: 'Add OWNER_PASSWORD in Vercel (8 letters or more), then deploy again.' });
    const me = await login.isIn(req);
    if (!me) return res.status(401).json({ on: true, need: 'password' });
    if (me.first) return res.status(403).json({ on: true, need: 'choose' });
    if (req.method === 'GET') {
      const [d, w] = await Promise.all([db.read(), square.isOn().then(on => (on ? square.webOrders() : { paid: [], refunded: [] })).catch(err => { console.error('dash square', err.message); return null; })]);
      const S = shop([], d.data);
      return res.status(200).json({ on: true, me, ...d, square: w && { orders: [...ours(S, w.paid), ...ours(S, w.refunded).map(o => ({ ...o, st: 'off', refunded: 1 }))] } });
    }
    if (req.method === 'POST') {
      const { k, ops } = req.body || {};
      if (!db.KEYS.includes(k) || !Array.isArray(ops) || !ops.length || ops.length > 5000 || !ops.every(o => Array.isArray(o) && o.length < 3 && Array.isArray(o[0]) && o[0].length < 12)) return res.status(400).json({ error: 'That can’t be saved.' });
      const r = await db.change(k, ops);
      if (k === 'shop' || k === 'site') await dangerouslyDeleteByTag('bkq-state').catch(err => console.error('purge', err.message));
      return res.status(200).json({ on: true, k, ...r });
    }
  } catch (err) { console.error('dash', err.message); return res.status(502).json({ error: 'The database didn’t answer.' }); }
  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Use GET or POST.' });
});
