// The Square button in the dashboard. Admin only, on an approved device.
// GET  /api/square                       is she connected, to which shop, which location, and are real payments on?
// POST /api/square { op: 'link' }        a private link for her, good for 7 days
//                  { op: 'location', id } where online orders go
//                  { op: 'on' }          real payments. Only the live site can do this
//                  { op: 'pause' }       stop taking orders. The ones already paid stay in the dashboard
//                  { op: 'disconnect' }  forget her Square. Only while real payments are not on
// Her access itself is never sent to the browser.
const db = require('./_db.js');
const login = require('./_login.js');
const device = require('./_device.js');
const auth = require('./_square-auth.js');
const spots = async a => ((await auth.ask('GET', '/v2/locations', { token: await auth.access(a) })).locations || []).filter(l => l.status === 'ACTIVE').map(l => ({ id: l.id, name: l.name || 'No name', where: [l.address && l.address.address_line_1, l.address && l.address.locality].filter(Boolean).join(', '), cards: (l.capabilities || []).includes('CREDIT_CARD_PROCESSING') }));

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!db.isOn()) return device.gone(res);
  const no = (code, error) => res.status(code).json({ error });
  try {
    const me = (await device.ok(req)) && await login.isIn(req);
    if (!me || me.who !== 'a') return device.gone(res);
    const why = auth.missing(), a = why ? null : await auth.get();
    if (req.method === 'GET') {
      if (why) return res.status(200).json({ state: 'setup', why });
      if (!a) return res.status(200).json({ state: 'none' });
      const out = { state: 'ok', real: auth.real(), shop: a.shop || 'No name', mode: a.mode || 'test', location: a.location || '', connectedAt: a.connectedAt, renewedAt: a.renewedAt, locations: [] };
      try { out.locations = await spots(a); } catch (err) { console.error('square locations', err.message); out.trouble = 'Square refused the connection. Jackie may have disconnected it. Make a new link for her.'; }
      return res.status(200).json(out);
    }
    if (req.method !== 'POST') return device.gone(res);
    if (why) return no(409, why);
    const { op, id } = req.body || {};
    if (op === 'link') return res.status(200).json({ code: auth.make('link', auth.LINK_DAYS * auth.DAY), days: auth.LINK_DAYS });
    if (!a) return no(409, 'Her Square isn’t connected yet.');
    if (op === 'location') {
      if (a.mode === 'on') return no(409, 'Pause online orders before you change the location.');
      const l = (await spots(a)).find(x => x.id === id);
      if (!l) return no(400, 'Choose a location.');
      if (!l.cards) return no(409, 'Square says this location can’t take cards yet. Jackie needs to finish setting up payments in Square.');
      await db.squareSet(auth.room(), { location: l.id, place: l.name });
      return res.status(200).json({ ok: true });
    }
    if (op === 'on') {
      if (!a.location) return no(409, 'Choose a location first.');
      if (!(await spots(a)).some(l => l.id === a.location && l.cards)) return no(409, 'Square says this location can’t take cards right now.');
      // everything the checkout and the dashboard read, tried once before a customer needs it
      const token = await auth.access(a);
      await auth.ask('GET', `/v2/refunds?limit=1&location_id=${encodeURIComponent(a.location)}`, { token });
      await auth.ask('POST', '/v2/orders/search', { token, body: { location_ids: [a.location], limit: 1 } });
      await db.squareSet(auth.room(), { mode: 'on' });
      return res.status(200).json({ ok: true });
    }
    if (op === 'pause') { await db.squareSet(auth.room(), { mode: 'paused' }); return res.status(200).json({ ok: true }); }
    if (op === 'disconnect') { if (a.mode === 'on') return no(409, 'Pause online orders first.'); await auth.drop(a); return res.status(200).json({ ok: true }); }
    return no(400, 'Unknown.');
  } catch (err) { console.error('square', err.message); return no(502, 'Square didn’t answer the way we expected. Nothing changed. Try again in a minute.'); }
};
