// GET /api/state   the saved menu and website, as a small script the pages load before anything else, so nobody sees old prices flash by.
// It holds nothing private. Vercel keeps a copy for 10 minutes, so visitors don't wake the database, and api/dash.js throws that copy away
// the moment something is saved.
// GET /api/state?p=home   the website's pages themselves (api/_page.js). Same function, because Vercel's free plan allows 12 and we have exactly 12.
const db = require('./_db.js');
const shop = require('./_shop.js');
const page = require('./_page.js');

let last = null; // if the database doesn't answer, the last copy this server had
module.exports = async (req, res) => {
  if (req.query && req.query.p) return page(req, res);
  res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
  let d = null;
  if (db.isOn()) {
    try { const r = await db.read(['shop', 'site']); d = last = { on: 1, ver: r.ver, shop: shop.open(r.data.shop), site: shop.changed(r.data.site) }; res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600'); res.setHeader('Vercel-Cache-Tag', 'bkq-state'); }
    catch (err) { console.error('state', err.message); d = last && { ...last, down: 1 }; res.setHeader('Cache-Control', 'no-store'); }
  } else res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
  return res.status(200).send(`window.BKQ_DB=${d ? JSON.stringify(d).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029') : 'null'};`);
};
