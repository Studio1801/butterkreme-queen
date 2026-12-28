// The dashboard login. Two passwords, both kept in Vercel: OWNER_PASSWORD is Jackie's, ADMIN_PASSWORD is Studio 1801's and is optional.
// Either one opens the same dashboard. Signing in leaves a signed cookie for 30 days, signed with the password that was used,
// so changing one password signs out only the people who used that one.
const { createHmac, scryptSync, timingSafeEqual, createHash } = require('node:crypto');
const NAME = 'bkq_in', DAYS = 30, WHO = { o: 'OWNER_PASSWORD', a: 'ADMIN_PASSWORD' };
const pass = w => { const p = process.env[WHO[w]] || ''; return p.length >= 8 ? p : ''; };
const made = {};
const key = w => { const p = pass(w); if (!made[w] || made[w].p !== p) made[w] = { p, k: scryptSync(p, 'butterkreme-queen-dashboard', 32) }; return made[w].k; };
const sign = (w, t) => createHmac('sha256', key(w)).update(`${w}.${t}`).digest('base64url');
const eq = (a, b) => { const h = x => createHash('sha256').update(String(x)).digest(); return timingSafeEqual(h(a), h(b)); };
const isSet = () => Object.keys(WHO).some(w => pass(w));
// whose password this is: 'o', 'a', or '' when it is wrong
const right = p => (typeof p === 'string' && Object.keys(WHO).filter(w => pass(w) && eq(p, pass(w)))[0]) || '';
const isIn = req => {
  const m = new RegExp(`(?:^|;\\s*)${NAME}=([oa])\\.(\\d+)\\.([\\w-]+)`).exec(req.headers.cookie || '');
  return !!m && !!pass(m[1]) && Number(m[2]) > Date.now() && eq(m[3], sign(m[1], m[2]));
};
const cookie = (v, age) => `${NAME}=${v}; Path=/api; Max-Age=${age}; HttpOnly; SameSite=Strict${process.env.VERCEL ? '; Secure' : ''}`;
const enter = (res, w) => { const t = Date.now() + DAYS * 864e5; res.setHeader('Set-Cookie', cookie(`${w}.${t}.${sign(w, t)}`, DAYS * 86400)); };
const leave = res => res.setHeader('Set-Cookie', cookie('', 0));
module.exports = { isSet, right, isIn, enter, leave };
