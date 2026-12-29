// The photos and videos added in the dashboard. They are kept in the database, so every customer sees them on every device.
// GET  /api/media?id=…   the picture or video, for anyone. It never changes, so Vercel and the browser keep their copy
// POST /api/media        add one. The file itself is the body. Only for someone who is signed in, on an approved device
const { randomBytes } = require('node:crypto');
const db = require('./_db.js');
const login = require('./_login.js');
const device = require('./_device.js');

const MOST = 4.2e6, ROOM = 200e6; // one file, and all of them together. Orders use the same database, so pictures can't fill it up
// what a file really is, from how it starts. Anything else is refused, whatever it calls itself
const kind = b => {
  const s = (a, z) => b.toString('latin1', a, z);
  if (b.length < 64) return '';
  if (s(0, 4) === 'RIFF' && s(8, 12) === 'WEBP') return 'image/webp';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (s(0, 8) === '\x89PNG\r\n\x1a\n') return 'image/png';
  if (s(4, 8) === 'ftyp') return 'video/mp4';
  return '';
};

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  try {
    if (req.method === 'GET' || req.method === 'HEAD') {
      const id = String((req.query && req.query.id) || ''), m = /^[\w-]{22}$/.test(id) && db.isOn() ? await db.media(id) : null;
      if (!m) return res.status(404).json({ error: 'Not found.' });
      res.setHeader('Content-Type', m.type);
      res.setHeader('Accept-Ranges', 'bytes');
      // iPhones ask for a video piece by piece
      const r = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || ''), all = m.data.length;
      if (r && (r[1] || r[2])) {
        const from = r[1] ? +r[1] : Math.max(0, all - +r[2]), to = r[1] && r[2] ? Math.min(+r[2], all - 1) : all - 1;
        if (from > to) { res.setHeader('Content-Range', `bytes */${all}`); return res.status(416).send(''); }
        res.setHeader('Content-Range', `bytes ${from}-${to}/${all}`);
        res.setHeader('Cache-Control', 'private, max-age=31536000, immutable');
        return res.status(206).send(m.data.subarray(from, to + 1));
      }
      res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
      return res.status(200).send(m.data);
    }
    if (req.method === 'POST') {
      if (!db.isOn() || !(await device.ok(req))) return device.gone(res);
      const me = await login.isIn(req);
      if (!me || me.first) return res.status(401).json({ error: 'You’re signed out. Open the dashboard again and sign in.' });
      const b = Buffer.isBuffer(req.body) ? req.body : null, type = b ? kind(b) : '';
      if (!type) return res.status(400).json({ error: 'That file isn’t a photo or a video we can use.' });
      if (b.length > MOST) return res.status(413).json({ error: 'That file is too big.' });
      if (await db.mediaSize() + b.length > ROOM) {
        await db.mediaSweep();
        if (await db.mediaSize() + b.length > ROOM) return res.status(507).json({ error: 'There’s no room for more photos and videos. Text Kevin at Studio 1801.' });
      }
      const id = randomBytes(16).toString('base64url');
      await db.mediaAdd(id, type, b);
      return res.status(200).json({ ref: `/api/media?id=${id}` });
    }
  } catch (err) { console.error('media', err.message); res.setHeader('Cache-Control', 'no-store'); return res.status(502).json({ error: 'It didn’t upload. Try again in a minute.' }); }
  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Use GET or POST.' });
};
