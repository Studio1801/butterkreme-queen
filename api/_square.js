// Online payment through Square's own checkout page. Same method as Grandma Vera's (Studio1801/grandma-veras).
// - Our site checks every rule and uses our own menu and prices. Square only gets the finished order.
// - It adds orders and takes payments. It never reads or changes the client's items, stock or settings.
//
// Which Square:
//   real    Jackie's own, connected with the Allow page (_square-auth.js), once "real payments" is switched on in the dashboard. Only on the live site
//   test    Square's sandbox, with SQUARE_ACCESS_TOKEN (secret) and SQUARE_LOCATION_ID in Vercel. Everywhere else, and on the live site until the switch
//   SQUARE_MOCK=1   local testing only: a pretend Square that is always paid
// Once real payments were on, it never goes back to test by itself. If her Square can't be reached, the checkout is closed.
const { AsyncLocalStorage } = require('node:async_hooks');
const db = require('./_db.js');
const auth = require('./_square-auth.js');
const VERSION = '2025-10-16';
const MOCK = () => process.env.SQUARE_MOCK === '1' && !process.env.VERCEL;

// one answer to "which Square?" for a whole request, so it can't change halfway through somebody's order
const now = new AsyncLocalStorage();
const once = go => (req, res) => now.run({}, () => go(req, res));
const SHUT = { none: true, paused: true, live: true };
async function pick() {
  if (MOCK()) return { live: false, room: 'test' };
  if (process.env.VERCEL && !db.isOn()) return SHUT; // without the database nobody knows whether real payments were on
  const a = db.isOn() && !auth.missing() ? await auth.get() : null;
  if (a && a.location && (a.mode === 'on' || a.mode === 'paused')) return { base: auth.BASE(), token: await auth.access(a), at: a.location, live: auth.real(), paused: a.mode === 'paused', room: auth.room() };
  // the live site after real payments, with her Square disconnected or an app setting gone: closed. Real customers must never get a test checkout
  if (process.env.VERCEL_ENV === 'production' && /^(on|paused)$/.test(await db.squareMode('live'))) return SHUT;
  return process.env.SQUARE_ACCESS_TOKEN && process.env.SQUARE_LOCATION_ID ? { base: 'https://connect.squareupsandbox.com', token: process.env.SQUARE_ACCESS_TOKEN, at: process.env.SQUARE_LOCATION_ID, live: false, room: 'test' } : null;
}
const conn = () => { const s = now.getStore() || {}; return (s.c = s.c || pick()); };
const isOn = async () => { const c = await conn(); return Boolean(c && !c.none); };

async function call(method, url, body) {
  const c = await conn();
  const r = await fetch(c.base + url, {
    method,
    headers: { Authorization: `Bearer ${c.token}`, 'Square-Version': VERSION, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(`Square ${method} ${url.split('?')[0]}: ${(data.errors || []).map(e => `${e.code} ${e.detail || ''}`).join('; ') || r.status}`), { status: r.status });
  return data;
}

// An hour of a day in Irmo, the way Square wants it: 2027-01-06T11:00:00-05:00
function irmoTime(day, hour) {
  const [y, m, d] = day.split('-').map(Number), h = Math.floor(hour), min = Math.round((hour - h) * 60), two = n => String(n).padStart(2, '0');
  const tz = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', timeZoneName: 'shortOffset' }).formatToParts(new Date(Date.UTC(y, m - 1, d, 16))).find(p => p.type === 'timeZoneName').value;
  return `${day}T${two(h)}:${two(min)}:00-${two(Math.abs(Number(tz.replace('GMT', '')) || 5))}:00`;
}
const phone = p => { const d = String(p).replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); return d.length === 10 ? '+1' + d : undefined; };

// o: { id, day, name, phone, who, open, note, items: [{ n, q, p }] }. Returns { url, sq }, sq = Square's own order number.
async function createLink(o, origin) {
  const back = `${origin}/order?paid=${o.id}`;
  if (MOCK()) return { url: back, sq: 'mock-' + o.id };
  const c = await conn();
  const { payment_link: l } = await call('POST', '/v2/online-checkout/payment-links', {
    idempotency_key: o.id,
    order: {
      location_id: c.at,
      reference_id: o.id,
      metadata: { day: o.day, ...(o.who ? { who: o.who } : {}), ...(phone(o.phone) ? {} : { tel: o.phone }) }, // Square only takes plain numbers. One with an extension goes along as it was typed
      line_items: o.items.map(i => ({ metadata: { id: i.id }, name: i.n, quantity: String(i.q), base_price_money: { amount: Math.round(i.p * 100), currency: 'USD' } })),
      fulfillments: [{
        type: 'PICKUP', state: 'PROPOSED',
        pickup_details: { recipient: { display_name: o.name, ...(phone(o.phone) ? { phone_number: phone(o.phone) } : {}) }, schedule_type: 'SCHEDULED', pickup_at: irmoTime(o.day, o.open), note: o.note }
      }]
    },
    checkout_options: { redirect_url: back, ask_for_shipping_address: false },
    payment_note: `Website pre-order ${o.id}`
  });
  // an order we couldn't note down would never reach the dashboard, so then the page is closed again before anyone can pay
  if (db.isOn()) try { await db.webSave(c.room, { sq: l.order_id, id: o.id, link: l.id, day: o.day }); } catch (err) { await call('DELETE', `/v2/online-checkout/payment-links/${encodeURIComponent(l.id)}`).catch(e => console.error('drop link', e.message)); throw err; }
  return { url: l.url || l.long_url, sq: l.order_id, link: l.id };
}

// A customer who went back and started over: their first checkout page is closed, so it can't be paid as well.
async function dropLink(link, sq) {
  if (MOCK()) return;
  const { payment_link: l } = await call('GET', `/v2/online-checkout/payment-links/${encodeURIComponent(link)}`);
  if (l && l.order_id === sq) await call('DELETE', `/v2/online-checkout/payment-links/${encodeURIComponent(link)}`);
}

const money = m => (m ? m.amount : 0);
function paidUp(o) {
  const total = money(o.total_money), due = o.net_amount_due_money ? o.net_amount_due_money.amount : null;
  return total > 0 && o.state !== 'CANCELED' && (due === 0 || (o.tenders || []).reduce((n, t) => n + money(t.amount_money), 0) >= total);
}

// Money given back in Square, per payment. Square keeps a refund apart from the order it belongs to. We only read these: nothing here,
// and nothing in the dashboard, can refund anyone.
async function refunded(since) {
  const sum = {}, c = await conn();
  let cursor;
  for (let page = 0; page < 10; page++) {
    const r = await call('GET', `/v2/refunds?limit=100&location_id=${encodeURIComponent(c.at)}&begin_time=${encodeURIComponent(since)}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`);
    for (const x of r.refunds || []) if (!/FAILED|REJECTED/.test(x.status)) sum[x.payment_id] = (sum[x.payment_id] || 0) + money(x.amount_money);
    cursor = r.cursor;
    if (!cursor) break;
  }
  return sum;
}

// Website orders with a pickup day from four months ago on, straight from Square: paid = the money is in, held = someone is paying right now
// (for 15 minutes, so two people can't both buy the last cake). This is how an order reaches the dashboard when the customer
// pays and never comes back to the site. Sales made in the shop have no BKQ number and are left alone.
const HOLD = 15 * 60000;
async function webOrders() {
  if (MOCK()) return { paid: [], refunded: [], held: [], stale: [] };
  const c = await conn(), out = [], four = new Date(Date.now() - 120 * 86400000).toISOString(), links = {};
  if (db.isOn()) {
    const L = await db.webList(c.room, four.slice(0, 10)), gone = [];
    L.forEach(x => { links[x.sq] = x.link; });
    for (let i = 0; i < L.length; i += 100) {
      const ids = L.slice(i, i + 100).map(x => x.sq), { orders = [] } = await call('POST', '/v2/orders/batch-retrieve', { order_ids: ids });
      out.push(...orders);
      gone.push(...orders.filter(o => o.state === 'CANCELED' && !(o.tenders || []).length).map(o => o.id));
    }
    if (gone.length) await db.webShut(gone).catch(err => console.error('web orders', err.message));
  }
  // test orders from before we kept their numbers. Never in her real Square: that is every sale in the shop
  let cursor;
  for (let page = 0; page < 10 && !c.live; page++) {
    const r = await call('POST', '/v2/orders/search', {
      location_ids: [c.at], limit: 200, ...(cursor ? { cursor } : {}),
      query: { filter: { state_filter: { states: ['OPEN', 'COMPLETED', 'DRAFT'] }, date_time_filter: { created_at: { start_at: four } } }, sort: { sort_field: 'CREATED_AT', sort_order: 'DESC' } }
    });
    out.push(...(r.orders || []).filter(o => !out.some(x => x.id === o.id)));
    cursor = r.cursor;
    if (!cursor) break;
  }
  const paidAny = out.filter(paidUp), back = paidAny.length ? await refunded(paidAny.map(o => o.created_at).sort()[0]) : {}, whole = o => {
    const inOrder = (o.refunds || []).filter(r => !/FAILED|REJECTED/.test(r.status)).reduce((n, r) => n + money(r.amount_money), 0);
    return Math.max(inOrder, (o.tenders || []).reduce((n, t) => n + (back[t.payment_id || t.id] || 0), 0)) >= money(o.total_money);
  };
  const ours = out.filter(o => /^BKQ-[A-Z0-9]{6}$/.test(o.reference_id || ''));
  const open = ours.filter(o => !paidUp(o) && o.state === 'DRAFT'), fresh = o => Date.now() - Date.parse(o.created_at) < HOLD;
  return {
    paid: ours.filter(o => paidUp(o) && !whole(o)),
    refunded: ours.filter(o => paidUp(o) && whole(o)),
    held: open.filter(fresh),
    stale: open.filter(o => !fresh(o)).map(o => ({ ...o, link: links[o.id] || '' }))
  };
}

// Checkout pages left open past their 15 minutes. They are closed before the next person buys, because their treats are free to sell again.
async function closeStale(stale) {
  if (MOCK() || !stale.length) return;
  const { payment_links: links = [] } = stale.some(o => !o.link) ? await call('GET', '/v2/online-checkout/payment-links?limit=1000') : {};
  for (const o of stale.slice(0, 20)) {
    const l = o.link ? { id: o.link } : links.find(x => x.order_id === o.id);
    if (l && !(await isPaid(o.id, o.reference_id))) await call('DELETE', `/v2/online-checkout/payment-links/${encodeURIComponent(l.id)}`);
  }
}

// Is this order paid? Square is always asked, so nobody can say "paid" from their own browser.
async function isPaid(sq, id) {
  if (MOCK()) return sq === 'mock-' + id;
  const { order: o } = await call('GET', `/v2/orders/${encodeURIComponent(sq)}`).catch(err => { if (err.status === 404) return {}; throw err; });
  if (!o || o.reference_id !== id) return null;
  return paidUp(o);
}

module.exports = { once, conn, isOn, createLink, isPaid, webOrders, dropLink, closeStale, irmoTime };
