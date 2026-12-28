// POST /api/login { password }   sign in to the dashboard.     DELETE /api/login   sign out
const db = require('./_db.js');
const login = require('./_login.js');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'DELETE') { login.leave(res); return res.status(200).json({ ok: true }); }
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST, DELETE'); return res.status(405).json({ error: 'Use POST.' }); }
  if (!db.isOn() || !login.isSet()) return res.status(503).json({ error: 'The password isn’t set up yet.' });
  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim().slice(0, 60);
  try {
    const n = await db.tries(ip);
    if (n.mine >= 8 || n.all >= 60) return res.status(429).json({ error: 'Too many tries. Wait 15 minutes, then try again.' });
    const who = login.right((req.body || {}).password);
    if (!who) { await db.missed(ip); return res.status(401).json({ error: 'That password isn’t right. Try again.' }); }
    await db.forgive(ip);
    login.enter(res, who);
    return res.status(200).json({ ok: true });
  } catch (err) { console.error('login', err.message); return res.status(502).json({ error: 'That didn’t work. Try again in a minute.' }); }
};
