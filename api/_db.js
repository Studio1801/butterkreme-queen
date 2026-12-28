// The database (Neon Postgres, added in Vercel under Storage). Four documents:
//   shop    menu, prices, stock, pick-up days, sold out          site    words, hours, FAQ, pop-ups, catering, counter menu
//   notes   Jackie's own notes and screen settings (private)     orders  what she changed about an order: day, name, note, canceled (private)
// Payments are never here: who paid and how much always comes from Square. What is left is never saved either, it is worked out each time.
// Every save keeps the version before it in bkq_history, so a mistake can be undone.
const { Pool } = require('pg');
const { apply } = require('../assets/sync.js');

const KEYS = ['shop', 'site', 'notes', 'orders'];
const url = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
const isOn = () => !!url();

let pool, ready;
const db = () => {
  if (!pool) {
    pool = new Pool({ connectionString: url(), max: 3, idleTimeoutMillis: 10000, connectionTimeoutMillis: 8000, statement_timeout: 8000 });
    pool.on('error', err => console.error('db', err.message));
  }
  return pool;
};
// makes the tables the first time
const setup = () => (ready = ready || (async () => {
  // two servers starting at once would both make the tables, so they take turns
  const c = await db().connect();
  try {
  await c.query('begin');
  await c.query('select pg_advisory_xact_lock(180104)');
  await c.query(`
    create table if not exists bkq_docs (k text primary key, ver integer not null default 0, data json not null default '{}', at timestamptz not null default now());
    create table if not exists bkq_history (id bigserial primary key, k text not null, ver integer not null, data json not null, at timestamptz not null default now());
    create index if not exists bkq_history_k on bkq_history (k, id desc);
    create table if not exists bkq_login (who text primary key, name text not null, pass text not null, at timestamptz not null default now());
    create table if not exists bkq_tries (ip text not null, at timestamptz not null default now());
    create table if not exists bkq_devices (id bigserial primary key, code text not null unique, name text not null, at timestamptz not null default now(), seen timestamptz not null default now());
    create table if not exists bkq_invites (id bigserial primary key, code text not null unique, name text not null, at timestamptz not null default now());`);
  await c.query(`insert into bkq_docs (k) select unnest($1::text[]) on conflict (k) do nothing`, [KEYS]);
  // whatever the site starts with and the database doesn't have yet goes in. What Jackie saved is never touched
  for (const [k, start] of Object.entries(require('./_shop.js').start())) {
    const { rows: [r] } = await c.query('select ver, data from bkq_docs where k = $1', [k]);
    if (Object.keys(start).every(x => x in r.data)) continue;
    await c.query('insert into bkq_history (k, ver, data) values ($1, $2, $3)', [k, r.ver, JSON.stringify(r.data)]);
    await c.query('update bkq_docs set data = $2, ver = ver + 1, at = now() where k = $1', [k, JSON.stringify({ ...start, ...r.data })]);
  }
  await c.query('commit');
  } catch (err) { await c.query('rollback').catch(() => {}); throw err; } finally { c.release(); }
})().catch(err => { ready = null; throw err; }));

async function read(keys = KEYS) {
  await setup();
  const { rows } = await db().query('select k, ver, data from bkq_docs where k = any($1)', [keys]);
  const out = { data: {}, ver: {} };
  keys.forEach(k => { const r = rows.find(x => x.k === k); out.data[k] = r ? r.data : {}; out.ver[k] = r ? r.ver : 0; });
  return out;
}

// puts a list of changes onto the newest version, one save at a time
async function change(k, ops) {
  if (!KEYS.includes(k)) throw new Error('unknown document');
  await setup();
  const c = await db().connect();
  try {
    await c.query('begin');
    const { rows: [r] } = await c.query('select ver, data from bkq_docs where k = $1 for update', [k]);
    const data = apply(r.data, ops);
    await c.query('insert into bkq_history (k, ver, data) values ($1, $2, $3)', [k, r.ver, JSON.stringify(r.data)]);
    const { rows: [n] } = await c.query('update bkq_docs set data = $2, ver = ver + 1, at = now() where k = $1 returning ver', [k, JSON.stringify(data)]);
    await c.query('delete from bkq_history where k = $1 and id < (select coalesce(min(id), 0) from (select id from bkq_history where k = $1 order by id desc limit 300) x)', [k]);
    await c.query('commit');
    return { data, ver: n.ver };
  } catch (err) { await c.query('rollback').catch(() => {}); throw err; } finally { c.release(); }
}

// wrong passwords in the last 15 minutes: from this address, and from everywhere.
// what: '' for passwords, 'dev' for invites, 'mail' for emails sent. Each is counted by itself, so one can't use up another
const tag = (ip, what) => (what ? `${what} ${ip}` : ip);
async function tries(ip, what = '') {
  await setup();
  await db().query(`delete from bkq_tries where at < now() - interval '15 minutes'`);
  const { rows: [r] } = await db().query(`select count(*)::int as "all", count(*) filter (where ip = $1)::int as mine from bkq_tries where case when $2 = '' then position(' ' in ip) = 0 else ip like $2 || ' %' end`, [tag(ip, what), what]);
  return r;
}
const missed = (ip, what = '') => db().query('insert into bkq_tries (ip) values ($1)', [tag(ip, what)]);
const forgive = ip => db().query('delete from bkq_tries where ip = $1', [ip]);

// the login Jackie chose for herself, or nothing when she still has the one we gave her
async function owner() { await setup(); return (await db().query(`select name, pass from bkq_login where who = 'owner'`)).rows[0] || null; }
// only: she is choosing for the first time, so it must not replace one that is there already
async function ownerSet({ name, pass }, only) {
  await setup();
  const r = await db().query(only ? `insert into bkq_login (who, name, pass) values ('owner', $1, $2) on conflict (who) do nothing` : `update bkq_login set name = $1, pass = $2, at = now() where who = 'owner'`, [name, pass]);
  return r.rowCount === 1;
}
const ownerClear = () => db().query(`delete from bkq_login where who = 'owner'`);

// approved devices and invites (_device.js). Only scrambled codes are kept
async function device(code) {
  await setup();
  const { rows: [d] } = await db().query('select id::text, name, seen < now() - interval \'1 hour\' as old from bkq_devices where code = $1', [code]);
  if (d && d.old) await db().query('update bkq_devices set seen = now() where id = $1', [d.id]);
  return d ? { id: d.id, name: d.name } : null;
}
const addDevice = (code, name) => db().query('insert into bkq_devices (code, name) values ($1, $2)', [code, name]);
// one step in the database, so two people opening the same invite at once can't both get in
async function useInvite(invite, code, days) {
  await setup();
  const r = await db().query(`with i as (delete from bkq_invites where code = $1 and at > now() - make_interval(days => $3) returning name) insert into bkq_devices (code, name) select $2, name from i`, [invite, code, days]);
  return r.rowCount === 1;
}
const addInvite = (code, name) => db().query('insert into bkq_invites (code, name) values ($1, $2)', [code, name]);
async function devices(days) {
  await setup();
  await db().query('delete from bkq_invites where at < now() - make_interval(days => $1)', [days]);
  const [d, i] = await Promise.all([db().query('select id::text, name, at, seen from bkq_devices order by id'), db().query('select id::text, name, at from bkq_invites order by id')]);
  return { devices: d.rows, invites: i.rows };
}
const dropDevice = id => db().query('delete from bkq_devices where id = $1', [id]);
const dropInvite = id => db().query('delete from bkq_invites where id = $1', [id]);

module.exports = { KEYS, isOn, read, change, tries, missed, forgive, owner, ownerSet, ownerClear, device, addDevice, useInvite, addInvite, devices, dropDevice, dropInvite };
