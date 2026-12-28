// Jackie's menu, prices and pre-order rules, worked out by the same files the website uses (assets/content.js and assets/shop.js),
// so the server never trusts a price or a day sent by a browser. docs = what is saved in the database: { shop, site }.
// Without a database it is the menu the site starts with.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

let code;
// orders = what is already booked, so the usual checks know what is left
const make = (orders = [], docs = {}, saved = {}) => {
  code = code || ['content.js', 'shop.js'].map(f => new vm.Script(fs.readFileSync(path.join(process.cwd(), 'assets', f), 'utf8'), { filename: f }));
  const keep = { 'bkq-orders-v1': JSON.stringify(orders), ...(docs.shop ? { 'bkq-shop-v1': JSON.stringify(docs.shop) } : {}), ...(docs.site ? { 'bkq-site-v1': JSON.stringify(docs.site) } : {}) };
  const box = { localStorage: { getItem: k => (k in keep ? keep[k] : null), setItem(k, v) { saved[k] = v; }, removeItem() {} }, addEventListener() {}, console };
  box.window = box;
  vm.createContext(box);
  code.forEach(s => s.runInContext(box));
  return box.BKQ;
};
module.exports = make;
// what a new database starts with: her pre-order menu, saved as it is
make.start = () => { const s = {}, S = make([], {}, s); S.saveItems(S.items()); return JSON.parse(s['bkq-shop-v1']); };
// what customers may see: her private note on an item stays private
make.open = s => ({ ...s, ...(Array.isArray(s.items) ? { items: s.items.map(({ nt, ...m }) => m) } : {}) });
