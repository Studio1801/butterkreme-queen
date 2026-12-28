// GET /owner   the dashboard page (api/_owner.html), only for an approved device. Everyone else gets the same "Page not found" as any wrong address.
const fs = require('node:fs');
const path = require('node:path');
const db = require('./_db.js');
const device = require('./_device.js');
const file = f => fs.readFileSync(path.join(process.cwd(), f), 'utf8');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'same-origin');
  const no = () => res.status(404).send(file('404.html'));
  // on our own computer without a database: the practice version, with nobody's details in it. Never on Vercel
  if (!db.isOn()) return process.env.VERCEL ? no() : res.status(200).send(file('api/_owner.html'));
  try {
    if (!(await device.ok(req))) return no();
    device.renew(req, res);
    return res.status(200).send(file('api/_owner.html').replace('window.BKQ_DASH=1', 'window.BKQ_DASH=1;window.BKQ_GATED=1'));
  } catch (err) {
    console.error('owner', err.message);
    // the database didn't answer. Someone with a device cookie hears that, anyone else learns nothing
    return device.has(req) ? res.status(503).send('<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>One moment</title><body style="font:18px/1.5 system-ui,sans-serif;padding:15vh 24px;text-align:center;color:#24161a;background:#fbf7f2"><h1>One moment</h1><p>This page can’t load right now. Try again in a minute.</p></body></html>') : no();
  }
};
