// One link and one code for everybody: /join asks for DEVICE_KEY from Vercel, once per browser. Neither runs out.
// POST   /api/device { code }   let this browser in, when the code is DEVICE_KEY exactly
// GET    /api/device?here=1     is this browser in already? For /join, so nobody types the code twice. Says nothing else
// GET    /api/device            admin only: the approved devices, and the link to send
// DELETE /api/device { id }     admin only: remove a device. It stops working right away
const db = require('./_db.js');
const login = require('./_login.js');
const device = require('./_device.js');

// the test site is behind Vercel's own sign-in. PREVIEW_SHARE (Vercel, this branch only) is the key of a Vercel shareable link that lets people past it
const link = req => {
  const test = process.env.VERCEL_ENV === 'preview', share = test ? process.env.PREVIEW_SHARE || '' : '';
  const host = (test && process.env.VERCEL_BRANCH_URL) || req.headers.host;
  return { link: `${process.env.VERCEL ? 'https' : 'http'}://${host}/join${share ? `?_vercel_share=${encodeURIComponent(share)}` : ''}`, test, shared: !!share };
};

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!db.isOn()) return device.gone(res);
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  try {
    const here = await device.ok(req);
    if (req.method === 'GET' && req.query && req.query.here) return res.status(200).json({ here: !!here });
    if (req.method === 'POST') {
      if (here) return res.status(200).json({ ok: true }); // already in
      const ip = login.ip(req), n = await db.tries(ip, 'dev');
      if (n.mine >= 8 || n.all >= 60) return res.status(429).json({ error: 'Too many tries. Wait 15 minutes, then try again.' });
      if (!device.isKey(typeof b.code === 'string' ? b.code.trim().slice(0, 200) : '')) { await db.missed(ip, 'dev'); return res.status(401).json({ error: 'That code isn’t right. Check the dashes and capital letters.' }); }
      const c = device.code();
      await db.addDevice(device.scramble(c), device.label(req));
      device.keep(res, c);
      return res.status(200).json({ ok: true });
    }
    const me = here && await login.isIn(req);
    if (!me || me.who !== 'a') return device.gone(res);
    if (req.method === 'GET') return res.status(200).json({ devices: (await db.devices()).map(d => ({ ...d, here: d.id === here.id })), ...link(req) });
    if (req.method === 'DELETE') {
      if (String(b.id || '') === here.id) return res.status(400).json({ error: 'You’re using this device. Remove it from another one.' });
      if (!/^\d{1,18}$/.test(String(b.id || ''))) return res.status(400).json({ error: 'Choose a device.' });
      await db.dropDevice(String(b.id));
      return res.status(200).json({ ok: true });
    }
    return device.gone(res);
  } catch (err) { console.error('device', err.message); return res.status(502).json({ error: 'That didn’t work. Try again in a minute.' }); }
};
