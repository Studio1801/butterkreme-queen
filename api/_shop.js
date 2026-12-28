// Jackie's menu, prices and pre-order rules, read from the same files the website uses (assets/content.js and assets/shop.js),
// so the server never trusts a price or a day sent by a browser.
// Until there is a database, this is the menu the site starts with: changes made in the dashboard live in one browser and are not seen here.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

let code;
// orders = what is already booked, so the usual checks know what is left
module.exports = (orders = []) => {
  code = code || ['content.js', 'shop.js'].map(f => new vm.Script(fs.readFileSync(path.join(process.cwd(), 'assets', f), 'utf8'), { filename: f }));
  const box = { localStorage: { getItem: k => (k === 'bkq-orders-v1' ? JSON.stringify(orders) : null), setItem() {}, removeItem() {} }, addEventListener() {}, console };
  box.window = box;
  vm.createContext(box);
  code.forEach(s => s.runInContext(box));
  return box.BKQ;
};
