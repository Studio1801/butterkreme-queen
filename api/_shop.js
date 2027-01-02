// Jackie's menu, prices and pre-order rules, worked out by the same files the website uses (assets/reviews.js, assets/content.js and assets/shop.js),
// so the server never trusts a price or a day sent by a browser. docs = what is saved in the database: { shop, site }.
// Without a database it is the menu the site starts with.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const { same } = require('../assets/sync.js');

let code, words, parts;
// orders = what is already booked, so the usual checks know what is left
const make = (orders = [], docs = {}, saved = {}) => {
  code = code || ['reviews.js', 'content.js', 'shop.js'].map(f => new vm.Script(fs.readFileSync(path.join(process.cwd(), 'assets', f), 'utf8'), { filename: f }));
  const keep = { 'bkq-orders-v1': JSON.stringify(orders), ...(docs.shop ? { 'bkq-shop-v1': JSON.stringify(docs.shop) } : {}), ...(docs.site ? { 'bkq-site-v1': JSON.stringify(docs.site) } : {}) };
  const box = { localStorage: { getItem: k => (k in keep ? keep[k] : null), setItem(k, v) { saved[k] = v; }, removeItem() {} }, addEventListener() {}, console };
  box.window = box;
  vm.createContext(box);
  code.forEach(s => s.runInContext(box));
  words = words || box.BKQC.DEF;
  make.box = box;
  return box.BKQ;
};
module.exports = make;
// the same, with the code that draws the parts of the page (api/page.js)
make.site = docs => {
  make([], docs); const box = make.box;
  parts = parts || new vm.Script(fs.readFileSync(path.join(process.cwd(), 'assets/parts.js'), 'utf8'), { filename: 'parts.js' });
  parts.runInContext(box);
  return box;
};
// everything the site starts with, so the database holds all of it and not only what she changed. The copy in the code is the backup.
let first;
make.start = () => {
  if (first) return first;
  const s = {}, S = make([], {}, s);
  S.saveItems(S.items());
  return (first = { shop: { ...JSON.parse(s['bkq-shop-v1']), lead: S.lead(), far: S.far(), slots: S.slots(), week: [...S.week()] }, site: JSON.parse(JSON.stringify(words)) });
};
// the words that are different from the code. The pages already have the rest, so this is all we send
make.changed = site => { const d = make.start().site; return Object.fromEntries(Object.entries(site || {}).filter(([k, v]) => !same(v, d[k]))); };
// what customers may see: her private note on an item stays private
make.open = s => ({ ...s, ...(Array.isArray(s.items) ? { items: s.items.map(({ nt, ...m }) => m) } : {}) });
