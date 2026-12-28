// Jackie's own Square, connected with the "Allow" page (Square's OAuth code flow). Same method as Grandma Vera's.
// Her access is kept in the table bkq_square, encrypted with a key made from SQUARE_APP_SECRET. If that secret changes, she has to press Allow again.
//
// Vercel settings:
//   SQUARE_APP_ID, SQUARE_APP_SECRET (secret)   from the app "ButterKreme Queen - Studio 1801", its Production side. Production only
//   SQUARE_APP_ENV=sandbox                      only to try the Allow page on a preview, with the app's Sandbox ID and secret
// Real Square is only ever used by the live site. A preview without SQUARE_APP_ENV=sandbox can't connect anything.
const { createHmac, createHash, createCipheriv, createDecipheriv, randomBytes, timingSafeEqual } = require('node:crypto');
const db = require('./_db.js');
const VERSION = '2025-10-16', DAY = 86400000, LINK_DAYS = 7;
const ID = () => (process.env.SQUARE_APP_ID || '').trim(), SECRET = () => (process.env.SQUARE_APP_SECRET || '').trim();
const sandbox = () => process.env.SQUARE_APP_ENV === 'sandbox';
const real = () => process.env.VERCEL_ENV === 'production' && !sandbox();
const BASE = () => (real() ? 'https://connect.squareup.com' : 'https://connect.squareupsandbox.com');
// the live site and the previews share a database, so each keeps its own connection
const room = () => (real() ? 'live' : 'test');
// No ITEMS_WRITE or INVENTORY_WRITE: her items, stock and settings can't be changed with this. PAYMENTS_READ is how we see refunds
const SCOPES = ['ITEMS_READ', 'ORDERS_READ', 'INVENTORY_READ', 'MERCHANT_PROFILE_READ', 'PAYMENTS_READ', 'ORDERS_WRITE', 'PAYMENTS_WRITE'];

// what is missing before anyone can connect, in words. '' when it is ready
function missing() {
  if (!db.isOn()) return 'The database isn’t connected.';
  if (!real() && !sandbox()) return 'Jackie’s Square is connected on the live site, not on a preview. Previews always use test Square.';
  if (!ID() || !SECRET()) return 'Add SQUARE_APP_ID and SQUARE_APP_SECRET in Vercel, then publish again.';
  if (real() && /^sandbox-/.test(ID() + SECRET())) return 'SQUARE_APP_ID or SQUARE_APP_SECRET is from the Sandbox side. Copy the one from Production, then publish again.';
  if (sandbox() && !/^sandbox-/.test(ID())) return 'SQUARE_APP_ENV is sandbox, but SQUARE_APP_ID isn’t a Sandbox ID.';
  return '';
}

const sign = s => createHmac('sha256', SECRET()).update(s).digest('base64url');
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
// a code that says until when it is good, and that only we can make
const make = (kind, ms) => { const body = `${Date.now() + ms}-${randomBytes(18).toString('hex')}`; return `${body}.${sign(`${kind}:${room()}:${body}`)}`; };
const good = (kind, t) => { const [body, sig] = String(t || '').split('.'); return Boolean(body && sig && same(sig, sign(`${kind}:${room()}:${body}`)) && Number(body.split('-')[0]) > Date.now()); };

const key = () => createHash('sha256').update(`square-auth:${SECRET()}`).digest();
function lock(text) { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key(), iv), out = Buffer.concat([c.update(text, 'utf8'), c.final()]); return Buffer.concat([iv, c.getAuthTag(), out]).toString('base64'); }
function unlock(b64) { const b = Buffer.from(b64, 'base64'), d = createDecipheriv('aes-256-gcm', key(), b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'); }

async function ask(method, url, { token, body, client } = {}) {
  const r = await fetch(BASE() + url, { method, headers: { 'Square-Version': VERSION, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : client ? { Authorization: `Client ${SECRET()}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(`Square ${url.split('?')[0]}: ${(data.errors || []).map(e => [e.code, e.detail].filter(Boolean).join(' ')).join(', ') || data.message || data.error || r.status}`), { status: r.status });
  return data;
}
const trade = more => ask('POST', '/oauth2/token', { body: { client_id: ID(), client_secret: SECRET(), ...more } });
const record = t => ({ merchant: t.merchant_id, expiresAt: t.expires_at, renewedAt: new Date().toISOString(), access: lock(t.access_token), ...(t.refresh_token ? { refresh: lock(t.refresh_token) } : {}) });

const get = () => db.square(room());
// after Allow: the one-time code becomes her access. Another Square account can't take the place of the one that is connected
async function connect(code) {
  const t = await trade({ grant_type: 'authorization_code', code });
  const old = await get();
  if (old && old.merchant !== t.merchant_id) { await ask('POST', '/oauth2/revoke', { client: 1, body: { client_id: ID(), access_token: t.access_token } }).catch(err => console.error('square revoke', err.message)); return false; }
  const shop = await ask('GET', '/v2/merchants/me', { token: t.access_token }).then(x => (x.merchant || {}).business_name || '').catch(() => '');
  await db.squareSet(room(), { ...record(t), shop, connectedAt: new Date().toISOString() });
  return true;
}
const age = a => Date.now() - Date.parse(a.renewedAt);
async function renew(a) { const t = await trade({ grant_type: 'refresh_token', refresh_token: unlock(a.refresh) }); await db.squareSet(room(), record(t)); return t.access_token; }
// her access for one request. It lasts 30 days, and is renewed every week by the daily check (square-renew.js), or here if that didn't happen
async function access(a) {
  if (age(a) < 8 * DAY) return unlock(a.access);
  try { return await renew(a); } catch (err) { console.error('square renew', err.message); if (Date.parse(a.expiresAt) > Date.now()) return unlock(a.access); throw err; }
}
async function drop(a) {
  await ask('POST', '/oauth2/revoke', { client: 1, body: { client_id: ID(), merchant_id: a.merchant } }).catch(err => console.error('square revoke', err.message));
  await db.squareDrop(room());
}
const allow = state => `${BASE()}/oauth2/authorize?client_id=${encodeURIComponent(ID())}&scope=${SCOPES.join('+')}${real() ? '&session=false' : ''}&state=${encodeURIComponent(state)}`;
module.exports = { missing, real, BASE, room, make, good, same, get, ask, connect, access, renew, age, drop, allow, DAY, LINK_DAYS };
