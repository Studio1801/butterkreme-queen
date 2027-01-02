// The website's pages (api/_pages), sent with Jackie's newest menu, prices, words, reviews and hours already in them, so Google reads what customers see.
// The browser then draws the same parts again with the same code (assets/parts.js). Vercel keeps a copy and api/dash.js throws it away when something is saved.
//   /  /order  /privacy  /terms  /accessibility   the pages
//   /sitemap.xml  /robots.txt                     for Google
// The address in them is the client's own domain as soon as Vercel has one. Until then the site is on vercel.app, which vercel.json keeps out of Google.
const fs = require('node:fs');
const path = require('node:path');
const db = require('./_db.js');
const shop = require('./_shop.js');

const PAGES = { home: '/', order: '/order', accessibility: '/accessibility', privacy: '/privacy', terms: '/terms' };
const files = {};
const read = p => files[p] || (files[p] = fs.readFileSync(path.join(process.cwd(), 'api/_pages', p + '.html'), 'utf8'));
const base = req => 'https://' + (process.env.VERCEL_PROJECT_PRODUCTION_URL || req.headers.host);
const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// what Google shows about the bakery. Only things that are on the page, and never a rating
function business(S, url) {
  const { BKQC: W, BKQ } = S, get = W.get, hm = n => `${String(Math.floor(n)).padStart(2, '0')}:${String(Math.round((n % 1) * 60)).padStart(2, '0')}`;
  const [city = '', rest = ''] = get('addr.2').split(',').map(s => s.trim()), [state = '', zip = ''] = rest.split(/\s+/), today = BKQ.now().iso;
  const days = [0, 1, 2, 3, 4, 5, 6].filter(d => W.hours(d)).map(d => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: W.DN[d], opens: hm(W.hours(d)[0]), closes: hm(W.hours(d)[1]) }));
  const own = Object.entries(get('dates')).filter(([d]) => d >= today).map(([d, h]) => ({ '@type': 'OpeningHoursSpecification', validFrom: d, validThrough: d, opens: hm(h[0]), closes: hm(h[1]) }));
  const shut = Object.keys(BKQ.off()).filter(d => d >= today).map(d => ({ '@type': 'OpeningHoursSpecification', validFrom: d, validThrough: d, opens: '00:00', closes: '00:00' }));
  return { '@context': 'https://schema.org', '@type': 'Bakery', '@id': url + '/#bakery', name: 'ButterKreme Queen Bakery', url: url + '/', image: url + '/assets/img/og.jpg', logo: url + '/logo.png', telephone: W.tel(), email: get('email'),
    address: { '@type': 'PostalAddress', streetAddress: get('addr.1'), addressLocality: city, addressRegion: state, postalCode: zip, addressCountry: 'US' },
    openingHoursSpecification: [...days, ...own, ...shut], hasMenu: url + '/#menu', sameAs: ['ig', 'fb', 'tt'].map(get).filter(Boolean) };
}

function fill(page, S, url) {
  const { BKQ, BKQC: W, BKQP: P } = S, get = W.get, hide = get('hide'), M = BKQ.items().filter(BKQ.shown), sw = BKQ.today();
  let h = read(page);
  const into = (id, inner) => { h = h.replace(new RegExp(`(<(\\w+)[^>]*\\bid="${id}"[^>]*>)[\\s\\S]*?(</\\2>)`), (_, a, t, z) => a + inner + z); };
  const gone = id => { h = h.replace(new RegExp(`(<section\\b[^>]*\\bid="${id}")`), '$1 hidden').replace(new RegExp(`(<a )(href="#${id}")`, 'g'), '$1hidden $2'); };
  if (page === 'home') {
    const B = P.bakes(), list = P.fold([...M.filter(m => !BKQ.CAT(m)), ...P.caterRow(M)]), line = m => P.row(m, P.status(m, sw, false)), mini = P.minis(M), plat = M.filter(m => m.c === 'Catering'), add = M.filter(m => m.c === 'Catering add-ons'), F = P.faqs(), R = P.revs();
    into('caseGrid', B.map((p, i) => P.tile(p, i, B.length)).join(''));
    into('vTrack', P.vids().map(P.vid).join(''));
    into('rWall', P.wall(R, 3)); h = h.replace('class="rwall"', 'class="rwall shut"');
    into('mlist', P.two(list, line).map(c => `<div class="mcol">${c}</div>`).join(''));
    into('cPlat', plat.map(P.plat).join('')); into('cAdd', add.map(P.addon).join(''));
    into('faqs', F.map(P.faq).join('')); into('hours', P.hours(-1, BKQ.now().iso));
    into('miniNames', attr(mini.names)); into('miniP', mini.price);
    into('leadN', W.out('lead.n')); into('leadX', W.out('lead.x'));
    // her own photos, in the parts that have one
    h = h.replace(/<img([^>]*?) data-pic="([^"]*)"/g, (_, a, u) => `<img${/^(\/|assets|https:)/.test(u) ? ` src="${u}"` : ''}${a} data-pic="${u}"`);
    for (const [k, id, none] of [['vids', 'videos'], ['rev', 'reviews'], ['bakes', 'bakes'], ['pre', 'preorder'], ['menu', 'menu'], ['catering', 'catering'], ['faq', 'faq', !F.length], ['mini', 'mini', !mini.any]]) if (hide[k] || none) gone(id);
    if (!R.length) h = h.replace('id="rWall"', 'id="rWall" hidden');
  }
  if (page === 'order') {
    h = h.replace(/(<span data-lead>)[^<]*/g, '$1' + W.out('lead.n')).replace(/(<span data-quick>)[^<]*/g, '$1' + W.out('lead.x'));
    const L = P.fold(M.filter(m => m.pre)); // for anyone without JavaScript, who can't order here but can read and call
    h = h.replace('<!--NOSCRIPT-->', `<noscript><div class="wrap"><div class="c1"><h2>What you can pre-order</h2><ul>${L.map(m => `<li><b>${attr(m.n)}</b>, ${P.status(m, sw, false).k === 'pr' ? P.status(m, sw, false).t : BKQ.money(m.price)}. ${attr(m.d)}</li>`).join('')}</ul><p>Ordering online needs JavaScript. Turn it on, or call us at ${attr(get('phone'))}.</p></div></div></noscript>`);
  }
  const open = P.daysOpen(); h = h.replaceAll('Open Wednesday to Saturday', open ? 'Open ' + open : 'Closed for now');
  // her words, everywhere they are marked. Never inside a script
  h = h.split(/(<script[\s\S]*?<\/script>)/).map((x, i) => i % 2 ? x : x
    .replace(/<(\w+)([^>]*\sdata-c="([^"]+)"[^>]*)>[\s\S]*?<\/\1>/g, (_, t, a, k) => { const v = W.html(k); return `<${t}${a}${v || /\shidden\b/.test(a) ? '' : ' hidden'}>${v}</${t}>`; })
    .replace(/<a\b[^>]*\sdata-l="([^"]+)"[^>]*>/g, (tag, k) => { const u = W.link(k); return u ? tag.replace(/\shref="[^"]*"/, ` href="${attr(u)}"`) : tag.replace('<a', '<a hidden'); })).join('');
  const here = url + PAGES[page];
  return h.replaceAll('{{SITE}}', url).replace('</head>', `<link rel="canonical" href="${here}">\n<meta property="og:url" content="${here}">\n${page === 'home' ? `<script type="application/ld+json">${JSON.stringify(business(S, url)).replace(/</g, '\\u003c')}</script>\n` : ''}</head>`);
}

let last = null; // if the database doesn't answer, the last words this server had, or the ones the site started with
module.exports = async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.setHeader('Allow', 'GET, HEAD'); return res.status(405).send('Use GET.'); }
  const p = String((req.query && req.query.p) || ''), url = base(req);
  if (p === 'robots' || p === 'sitemap') {
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600');
    res.setHeader('Content-Type', p === 'robots' ? 'text/plain; charset=utf-8' : 'application/xml; charset=utf-8');
    return res.status(200).send(p === 'robots' ? `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n` : `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.values(PAGES).map(u => `  <url><loc>${url}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  }
  if (!Object.hasOwn(PAGES, p)) return res.status(404).setHeader('Content-Type', 'text/html; charset=utf-8').send(fs.readFileSync(path.join(process.cwd(), '404.html'), 'utf8'));
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600, stale-while-revalidate=86400');
  res.setHeader('Vercel-Cache-Tag', 'bkq-state');
  let docs = {};
  if (db.isOn()) try { const r = await db.read(['shop', 'site']); docs = last = { shop: r.data.shop, site: r.data.site }; } catch (err) { console.error('page', err.message); docs = last || {}; res.setHeader('Cache-Control', 'no-store'); }
  let html;
  try { html = fill(p, shop.site(docs), url); }
  catch (err) { console.error('page parts', p, err.stack); res.setHeader('Cache-Control', 'no-store'); html = read(p).replaceAll('{{SITE}}', url).replace('<!--NOSCRIPT-->', ''); } // never an empty page: the browser fills in the rest
  return res.status(200).send(html);
};
