// Online payment through Square's own checkout page. Same method as Grandma Vera's (Studio1801/grandma-veras).
// - Our site checks every rule and uses our own menu and prices. Square only gets the finished order.
// - It adds orders and takes payments. It never reads or changes the client's items, stock or settings.
//
// Vercel settings (never in code):
//   SQUARE_ACCESS_TOKEN   sandbox access token (secret)
//   SQUARE_LOCATION_ID    sandbox location the orders belong to
//   SQUARE_MOCK=1         local testing only: a pretend Square that is always paid
// Sandbox only on purpose. For the real thing, Jackie connects her own Square with the private link (OAuth), and that token is used here.
const VERSION = '2025-10-16';
const BASE = 'https://connect.squareupsandbox.com';
const MOCK = () => process.env.SQUARE_MOCK === '1' && !process.env.VERCEL;

// On wherever the two Square settings are. BASE is Square's test side, so this can't take real money, on the live site either.
const isOn = () => MOCK() || Boolean(process.env.SQUARE_ACCESS_TOKEN && process.env.SQUARE_LOCATION_ID);

async function call(method, url, body) {
  const r = await fetch(BASE + url, {
    method,
    headers: { Authorization: `Bearer ${process.env.SQUARE_ACCESS_TOKEN}`, 'Square-Version': VERSION, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Square ${method} ${url.split('?')[0]}: ${(data.errors || []).map(e => `${e.code} ${e.detail || ''}`).join('; ') || r.status}`);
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
  const { payment_link: l } = await call('POST', '/v2/online-checkout/payment-links', {
    idempotency_key: o.id,
    order: {
      location_id: process.env.SQUARE_LOCATION_ID,
      reference_id: o.id,
      metadata: { day: o.day, ...(o.who ? { who: o.who } : {}) },
      line_items: o.items.map(i => ({ metadata: { id: i.id }, name: i.n, quantity: String(i.q), base_price_money: { amount: Math.round(i.p * 100), currency: 'USD' } })),
      fulfillments: [{
        type: 'PICKUP', state: 'PROPOSED',
        pickup_details: { recipient: { display_name: o.name, ...(phone(o.phone) ? { phone_number: phone(o.phone) } : {}) }, schedule_type: 'SCHEDULED', pickup_at: irmoTime(o.day, o.open), note: o.note }
      }]
    },
    checkout_options: { redirect_url: back, ask_for_shipping_address: false },
    payment_note: `Website pre-order ${o.id}`
  });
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
  const sum = {};
  let cursor;
  for (let page = 0; page < 10; page++) {
    const r = await call('GET', `/v2/refunds?limit=100&location_id=${encodeURIComponent(process.env.SQUARE_LOCATION_ID)}&begin_time=${encodeURIComponent(since)}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`);
    for (const x of r.refunds || []) if (!/FAILED|REJECTED/.test(x.status)) sum[x.payment_id] = (sum[x.payment_id] || 0) + money(x.amount_money);
    cursor = r.cursor;
    if (!cursor) break;
  }
  return sum;
}

// Website orders from the last four months, straight from Square: paid = the money is in, held = someone is paying right now
// (for 15 minutes, so two people can't both buy the last cake). This is how an order reaches the dashboard when the customer
// pays and never comes back to the site. Sales made in the shop have no BKQ number and are left alone.
const HOLD = 15 * 60000;
async function webOrders() {
  if (MOCK()) return { paid: [], refunded: [], held: [], stale: [] };
  const out = [], since = new Date(Date.now() - 120 * 86400000).toISOString();
  let cursor;
  for (let page = 0; page < 10; page++) {
    const r = await call('POST', '/v2/orders/search', {
      location_ids: [process.env.SQUARE_LOCATION_ID], limit: 200, ...(cursor ? { cursor } : {}),
      query: { filter: { state_filter: { states: ['OPEN', 'COMPLETED', 'DRAFT'] }, date_time_filter: { created_at: { start_at: since } } }, sort: { sort_field: 'CREATED_AT', sort_order: 'DESC' } }
    });
    out.push(...(r.orders || []));
    cursor = r.cursor;
    if (!cursor) break;
  }
  const back = await refunded(since), whole = o => {
    const inOrder = (o.refunds || []).filter(r => !/FAILED|REJECTED/.test(r.status)).reduce((n, r) => n + money(r.amount_money), 0);
    return Math.max(inOrder, (o.tenders || []).reduce((n, t) => n + (back[t.payment_id || t.id] || 0), 0)) >= money(o.total_money);
  };
  const ours = out.filter(o => /^BKQ-[A-Z0-9]{6}$/.test(o.reference_id || ''));
  const open = ours.filter(o => !paidUp(o) && o.state === 'DRAFT'), fresh = o => Date.now() - Date.parse(o.created_at) < HOLD;
  return {
    paid: ours.filter(o => paidUp(o) && !whole(o)),
    refunded: ours.filter(o => paidUp(o) && whole(o)),
    held: open.filter(fresh),
    stale: open.filter(o => !fresh(o))
  };
}

// Checkout pages left open past their 15 minutes. They are closed before the next person buys, because their treats are free to sell again.
async function closeStale(stale) {
  if (MOCK() || !stale.length) return;
  const { payment_links: links = [] } = await call('GET', '/v2/online-checkout/payment-links?limit=1000');
  for (const o of stale.slice(0, 20)) {
    const l = links.find(x => x.order_id === o.id);
    if (l && !(await isPaid(o.id, o.reference_id))) await call('DELETE', `/v2/online-checkout/payment-links/${encodeURIComponent(l.id)}`);
  }
}

// Is this order paid? Square is always asked, so nobody can say "paid" from their own browser.
async function isPaid(sq, id) {
  if (MOCK()) return sq === 'mock-' + id;
  const { order: o } = await call('GET', `/v2/orders/${encodeURIComponent(sq)}`);
  if (!o || o.reference_id !== id) return null;
  return paidUp(o);
}

module.exports = { isOn, createLink, isPaid, webOrders, dropLink, closeStale, irmoTime };
