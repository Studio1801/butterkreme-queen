// The private link Jackie opens to connect her Square.
//   /connect-square?k=…                     says what we ask for, with a button to Square
//   /api/square-connect?k=…&go=1            sends her to Square's own sign-in and Allow page
//   /api/square-connect?code=…&state=…      Square sends her back here. This is the redirect URL in the Square app, and it must match exactly
// The link is made in the dashboard (api/square.js). We never see her password.
const auth = require('./_square-auth.js');
const COOKIE = 'bkq_sq', PATH = '/api/square-connect';
const css = `*{box-sizing:border-box}@font-face{font-family:"Figtree";src:url(/assets/fonts/figtree.woff2) format("woff2");font-weight:300 900;font-display:swap}@font-face{font-family:"Fraunces";src:url(/assets/fonts/fraunces.woff2) format("woff2");font-weight:100 900;font-display:swap}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#f3dcdc;color:#24161a;font:17px/1.5 Figtree,system-ui,sans-serif}main{width:min(460px,100%);padding:36px 32px 32px;border-radius:26px;background:#fff}img{display:block;margin:0 auto 14px}h1{font:900 34px/1.1 Fraunces,serif;margin:0 0 14px;text-align:center}h2{font-size:17px;margin:20px 0 6px}p{margin:0 0 14px}ul{margin:0;padding-left:22px}li{margin:4px 0}.go{display:flex;align-items:center;justify-content:center;min-height:54px;margin-top:24px;padding:10px 20px;border-radius:999px;background:#24161a;color:#fff;font-weight:600;text-decoration:none}:focus-visible{outline:3px solid #9e3b4d;outline-offset:3px}`;
const page = (res, code, title, text) => { res.setHeader('Content-Type', 'text/html; charset=utf-8'); return res.status(code).send(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}, ButterKreme Queen</title><link rel="icon" href="/logo.png"><style>${css}</style></head><body><main><img src="/logo.png" alt="ButterKreme Queen" width="130"><h1>${title}</h1>${text}</main></body></html>`); };
const cookie = (v, age) => `${COOKIE}=${v}; Path=${PATH}; Max-Age=${age}; HttpOnly; SameSite=Lax${process.env.VERCEL ? '; Secure' : ''}`;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'Use GET.' }); }
  const q = req.query || {}, one = v => (typeof v === 'string' ? v : '');
  if (auth.missing()) return page(res, 503, 'Not ready yet', '<p>This link isn’t switched on yet. Please try again later, or text Kevin.</p>');

  if (q.state || q.code || q.error) {
    const c = (new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`).exec(req.headers.cookie || '') || [])[1];
    res.setHeader('Set-Cookie', cookie('', 0));
    if (!c || !auth.same(c, one(q.state)) || !auth.good('state', one(q.state))) return page(res, 400, 'Please start again', '<p>That took too long, or it opened in a different browser. Open the link in your text again.</p>');
    if (q.error || !one(q.code)) return page(res, 200, 'Not connected', '<p>You didn’t press Allow, so nothing was connected. Open the link in your text again if you change your mind.</p>');
    try {
      if (!(await auth.connect(one(q.code)))) return page(res, 409, 'A different Square account', '<p>This website is already connected to another Square account, so nothing changed. Please text Kevin.</p>');
      return page(res, 200, 'Your Square is connected', '<p>You’re all set, and you can close this page. Nothing goes live yet. Kevin will text you about the next step.</p>');
    } catch (err) { console.error('square connect', err.message); return page(res, 502, 'That didn’t work', '<p>Square didn’t finish connecting. Open the link in your text again.</p>'); }
  }

  if (!auth.good('link', one(q.k))) return page(res, 403, 'This link doesn’t work anymore', '<p>Please text Kevin for a new one.</p>');
  if (!q.go) return page(res, 200, 'Connect your Square', `<p>You’ll sign in on Square’s own page and press Allow. We never see your password.</p><h2>This lets your website</h2><ul><li>Add online orders to your Square and take payment for them</li><li>See your items, stock, orders, payments, refunds and locations</li></ul><h2>It can’t</h2><ul><li>Change your items, prices, stock or settings</li></ul><p style="margin-top:16px">You can disconnect any time in your Square Dashboard.</p><a class="go" href="${PATH}?k=${encodeURIComponent(q.k)}&amp;go=1">Continue to Square</a>`);
  const state = auth.make('state', 15 * 60000);
  res.setHeader('Set-Cookie', cookie(state, 900));
  res.setHeader('Location', auth.allow(state));
  return res.status(302).send('');
};
