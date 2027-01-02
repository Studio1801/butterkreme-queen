// A Square order turned back into one of ours.
const irmoDay = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date(t));
const phone = p => { const d = String(p || '').replace(/^\+1/, '').replace(/\D/g, ''); return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : d; };

module.exports = (S, list) => {
  const M = S.items().filter(m => m.pre);
  // orders made before item numbers were sent along are matched by name
  const idOf = i => (i.metadata && i.metadata.id) || (M.find(m => S.name(m, 1) === i.name || S.name(m, 2) === i.name) || {}).id || '';
  return list.map(o => {
    const p = ((o.fulfillments || [])[0] || {}).pickup_details || {}, r = p.recipient || {}, m = o.metadata || {};
    const items = (o.line_items || []).map(i => { const id = idOf(i), x = M.find(y => y.id === id); return { id, n: x ? S.name(x, 2) : i.name, q: Number(i.quantity), p: (i.base_price_money ? i.base_price_money.amount : 0) / 100 }; });
    return { id: o.reference_id, day: m.day || (p.pickup_at ? irmoDay(p.pickup_at) : ''), name: r.display_name || 'No name', phone: phone(r.phone_number) || m.tel || '', who: m.who || '', items, st: 'new', at: Date.parse(o.created_at), paid: 1, sq: o.id };
  }).filter(o => o.day);
};
