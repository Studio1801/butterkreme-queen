// The dashboard login: one password, kept in Vercel as OWNER_PASSWORD. Signing in leaves a signed cookie for 30 days.
// The signature is made from the password, so changing the password signs everyone out.
const { createHmac, scryptSync, timingSafeEqual, createHash } = require('node:crypto');
const NAME = 'bkq_in', DAYS = 30;
const pass = () => process.env.OWNER_PASSWORD || '';
let made = {};
const key = () => (made.p === pass() ? made.k : (made = { p: pass(), k: scryptSync(pass(), 'butterkreme-queen-dashboard', 32) }).k);
const sign = t => createHmac('sha256', key()).update(String(t)).digest('base64url');
const eq = (a, b) => { const h = x => createHash('sha256').update(String(x)).digest(); return timingSafeEqual(h(a), h(b)); };
const isSet = () => pass().length >= 8;
const right = p => isSet() && typeof p === 'string' && eq(p, pass());
const isIn = req => {
  if (!isSet()) return false;
  const m = new RegExp(`(?:^|;\\s*)${NAME}=(\\d+)\\.([\\w-]+)`).exec(req.headers.cookie || '');
  return !!m && Number(m[1]) > Date.now() && eq(m[2], sign(m[1]));
};
const cookie = (v, age) => `${NAME}=${v}; Path=/api; Max-Age=${age}; HttpOnly; SameSite=Strict${process.env.VERCEL ? '; Secure' : ''}`;
const enter = res => { const t = Date.now() + DAYS * 864e5; res.setHeader('Set-Cookie', cookie(`${t}.${sign(t)}`, DAYS * 86400)); };
const leave = res => res.setHeader('Set-Cookie', cookie('', 0));
module.exports = { isSet, right, isIn, enter, leave };
