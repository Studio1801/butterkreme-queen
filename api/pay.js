// GET  /api/pay                   is online payment switched on here?
// GET  /api/pay?o=BKQ-XXXX&sq=…   is this order paid?
// GET  /api/pay?booked=1          what is already bought or being paid for, for the stock on the order page. No names or numbers
// POST /api/pay                   checks the order, then makes Square's checkout page for it
const { randomInt } = require('node:crypto');
const shop = require('./_shop.js');
const square = require('./_square.js');
const ours = require('./_orders.js');
const db = require('./_db.js');
const login = require('./_login.js');
const { edited } = require('../assets/sync.js');

const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const makeId = () => 'BKQ-' + Array.from({ length: 6 }, () => CHARS[randomInt(CHARS.length)]).join('');
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

// what Jackie saved, straight from the database: menu, prices, stock, and orders she moved or canceled
const docs = async () => (db.isOn() ? db.read(['shop', 'site', 'orders']) : { data: {}, ver: {} });
const paidNow = (S, w, d) => edited(ours(S, w.paid), d.data.orders).filter(o => o.st !== 'off');
const taken = async close => { const [w, d] = await Promise.all([square.webOrders(), docs()]), S = shop([], d.data); if (close) await square.closeStale(w.stale).catch(err => console.error('close stale', err.message)); return { d, L: [...paidNow(S, w, d), ...ours(S, w.held).map(o => ({ ...o, held: 1 }))] }; };

// Two people can press pay on the last one in the same second, and both pass the first check. So once the hold is in Square we look again:
// everyone who paid, or whose hold was there first, goes ahead of this order. If it no longer fits, it is taken back before they see Square.
const wait = ms => new Promise(r => setTimeout(r, ms));
async function stillFits(sq, before, items, day, d) {
  try {
    let w, me;
    for (let i = 0; i < 4 && !me; i++) { await wait(i ? 600 : 500); w = await square.webOrders(); me = w.held.find(o => o.id === sq); }
    const t = me && Date.parse(me.created_at), first = o => !me || Date.parse(o.created_at) < t || (Date.parse(o.created_at) === t && o.id < sq);
    const plain = shop([], d.data), S = shop([...paidNow(plain, w, d), ...ours(plain, w.held.filter(o => o.id !== sq && o.reference_id !== before && first(o)))], d.data);
    return items.every(i => { const c = S.check(S.item(i.id), day); return c.ok && i.q <= c.left; });
  } catch (err) { console.error('second look', err.message); return true; } // it fitted a second ago, so Square being slow doesn't stop a sale
}

// what the order page needs to know: real, test, practice (no Square at all), or closed. Closed never turns into practice
const SHUT = 'Online ordering is closed right now. Please call us to order.';
module.exports = square.once(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  let c;
  try { c = await square.conn(); } catch (err) { console.error('which square', err.message); return res.status(req.method === 'GET' && !(req.query || {}).o && !(req.query || {}).booked ? 200 : 502).json({ on: false, down: 1, error: SHUT }); }
  if (req.method === 'GET') {
    const { o, sq } = req.query || {};
    if ((req.query || {}).booked) {
      if (!c || c.none) return res.status(200).json({ orders: [] });
      try { const { d, L } = await taken(); return res.status(200).json({ ...(db.isOn() ? { live: { ver: d.ver, shop: shop.open(d.data.shop), site: shop.changed(d.data.site) } } : {}), orders: L.map(x => ({ id: x.id, day: x.day, ...(x.held ? { held: 1 } : {}), items: x.items.map(i => ({ id: i.id, q: i.q })) })) }); }
      catch (err) { console.error('booked', err.message); return res.status(502).json({ error: 'Square didn’t answer.' }); }
    }
    if (!o) return res.status(200).json({ on: Boolean(c && !c.paused), test: !(c && c.live), ...(c && c.paused ? { down: 1, error: SHUT } : {}), menu: shop().items().filter(m => m.pre).length });
    if (!c || c.none || !/^BKQ-[A-Z0-9]{6}$/.test(o) || !/^[\w-]{6,80}$/.test(sq || '')) return res.status(404).json({ error: 'We can’t find that order.' });
    try {
      const paid = await square.isPaid(sq, o);
      return paid === null ? res.status(404).json({ error: 'We can’t find that order.' }) : res.status(200).json({ paid });
    } catch (err) { console.error('pay status', err.message); return res.status(502).json({ error: 'Square didn’t answer. Trying again.' }); }
  }
  if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'Use GET or POST.' }); }
  if (!c) return res.status(503).json({ error: 'Online payment isn’t switched on yet.' });
  if (c.paused) return res.status(503).json({ error: SHUT });

  const no = (error, code = 400) => res.status(code).json({ error });
  const b = req.body && typeof req.body === 'object' ? req.body : {}, was = b.was && typeof b.was === 'object' ? b.was : {};
  // the page they are looking at said test or real. If that changed since, they have to see it before they pay
  if (Boolean(b.test) === c.live) return no('Our checkout just changed. Refresh this page, then try again. Nothing was charged.', 409);
  let S, D;
  try {
    // their own earlier try doesn't count against them, and its page is closed
    const { d, L } = await taken(true), mine = L.find(x => x.id === was.id && x.sq === was.sq);
    // already paid and never came back: show them that order instead of charging them a second time
    if (mine) { if (await square.isPaid(was.sq, was.id)) return res.status(200).json({ paid: mine.id }); if (was.link) await square.dropLink(String(was.link), was.sq).catch(err => console.error('drop link', err.message)); }
    S = shop(L.filter(x => x !== mine), d.data); D = d;
  } catch (err) { console.error('stock check', err.message); return no('We couldn’t check what’s left. Nothing was charged. Please try again.', 502); }
  const name = clean(b.name, 60), who = clean(b.who, 60), tel = clean(b.phone, 30), day = String(b.day || '');
  if (!/^\d{4}-\d\d-\d\d$/.test(day) || isNaN(new Date(day + 'T12:00'))) return no('Choose your pickup day again.');
  if (!name) return no('Add your name so we know whose order it is.');
  if (tel.replace(/\D/g, '').length < 10) return no('Add your mobile number, with the area code.');

  const want = {};
  for (const i of Array.isArray(b.items) ? b.items.slice(0, 40) : []) {
    const q = Number(i && i.q), id = String(i && i.id);
    if (!Number.isInteger(q) || q < 1 || q > 99) return no('Check how many you’d like.');
    want[id] = (want[id] || 0) + q;
  }
  if (!Object.keys(want).length) return no('Add something to your order first.');
  const items = [];
  for (const [id, q] of Object.entries(want)) {
    const m = S.item(id);
    if (!m || id === '_all') return no(db.isOn() ? 'Something in your order isn’t on the menu anymore. Please take it out and try again.' : 'Something in your order was added in the dashboard. Test payments only know the starting menu, so take it out to try this.', 409);
    const c = S.check(m, day);
    if (!c.ok) return no(/^Sold out/.test(c.why) ? `${S.name(m, 2)} just sold out for ${S.fmt(day)}.` : `${S.name(m, 2)} can’t be ready on ${S.fmt(day)}. ${c.why}.`, 409);
    if (q > c.left) return no(`Only ${c.left} ${S.name(m, c.left)} left for ${S.fmt(day)}.`, 409);
    items.push({ id, n: S.name(m, q), q, p: m.price });
  }
  const total = items.reduce((n, i) => n + i.q * i.p, 0);
  if (!(Math.abs(total - Number(b.total)) <= 0.001)) return no(db.isOn() ? `A price just changed. The total is now ${S.money(total)}. Please check it, then try again.` : `The total here is ${S.money(total)}, not ${S.money(Number(b.total) || 0)}. A price was changed in the dashboard, and test payments only know the starting prices.`, 409);

  // an open checkout holds its treats for 15 minutes, so one person can't open so many that nobody else can order
  const ip = login.ip(req);
  try { if (db.isOn() && (await db.tries(ip, 'pay')).mine >= 15) return no('That’s a lot of orders in a row. Wait 15 minutes, then try again, or call us.', 429); } catch (err) { console.error('pay tries', err.message); }

  const h = S.PHRS(day), id = makeId();
  const note = [`Pickup any time from ${S.t12(h[0])} to ${S.t12(h[1])}`, who && `${who} is picking up`].filter(Boolean).join('. ');
  try {
    const l = await square.createLink({ id, day, name, phone: tel, who, open: h[0], note, items }, `https://${req.headers['x-forwarded-host'] || req.headers.host}`);
    if (db.isOn()) await db.missed(ip, 'pay').catch(err => console.error('pay tries', err.message));
    if (!(await stillFits(l.sq, was.id, items, day, D))) {
      if (l.link) await square.dropLink(l.link, l.sq).catch(err => console.error('drop link', err.message));
      return no('Someone else got there a second before you. Nothing was charged. Please check what’s left.', 409);
    }
    return res.status(200).json({ id, ...l, test: !c.live });
  } catch (err) {
    console.error('square link', err.message);
    return res.status(502).json({ error: 'Payment isn’t working right now. Nothing was charged. Please try again, or call the bakery.' });
  }
});
