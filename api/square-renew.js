// GET /api/square-renew   Vercel opens this once a day (crons in vercel.json). It renews Jackie's Square access when it is a week old, also when
// nobody ordered anything. It says nothing about the connection, and does nothing when it isn't time, so it doesn't matter who opens it.
const auth = require('./_square-auth.js');
const db = require('./_db.js');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (!auth.missing()) {
      const a = await auth.get();
      if (a && auth.age(a) > 6.5 * auth.DAY && !(Date.now() - Date.parse(a.triedAt || 0) < 3600000)) { await db.squareSet(auth.room(), { triedAt: new Date().toISOString() }); await auth.renew(a); console.log('square renewed'); }
    }
  } catch (err) { console.error('square renew', err.message); }
  // also once a day: photos and videos nothing uses anymore
  try { if (db.isOn()) { const n = await db.mediaSweep(); if (n) console.log('photos removed', n); } } catch (err) { console.error('photos', err.message); }
  return res.status(200).json({ ok: true });
};
