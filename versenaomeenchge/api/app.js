import { neon } from '@neondatabase/serverless';
import crypto from 'crypto';
const sql = neon(process.env.DATABASE_URL);
let ready;
const init = () => ready ||= (async () => {
  await sql`create table if not exists days(day date not null, arena text not null, primary key(day,arena))`;
  await sql`create table if not exists bookings(id serial primary key, arena text not null, day date not null, data jsonb not null, created timestamptz default now(), unique(arena,day))`;
})();
const ARENAS = ['stadium', 'arena', 'festival', 'hall'];
const SECRET = process.env.SESSION_SECRET || process.env.BLOXTER_SECRET || 'beat-dev';
const mac = b => crypto.createHmac('sha256', SECRET).update(b).digest('base64url');
const sign = p => { const b = Buffer.from(JSON.stringify(p)).toString('base64url'); return b + '.' + mac(b); };
const verify = t => { try { const [b, s] = String(t).split('.'); if (mac(b) !== s) return; const p = JSON.parse(Buffer.from(b, 'base64url')); return p.exp > Date.now() ? p : undefined; } catch {} };

export default async function handler(req, res) {
  const out = (c, o) => res.status(c).json(o);
  try {
    await init();
    const a = req.query.a, b = req.body || {};
    if (a === 'days') {
      const ar = req.query.arena;
      const open = await sql`select distinct day::text d from days where (arena='all' or arena=${ar}) and day>=current_date order by d`;
      const bk = (await sql`select day::text d from bookings where arena=${ar}`).map(r => r.d);
      return out(200, { open: open.map(r => r.d).filter(d => !bk.includes(d)), booked: bk });
    }
    if (a === 'login') {
      const base = process.env.BLOXTER_API || 'https://bloxter.sbs/api';
      const h = { 'Content-Type': 'application/json' };
      if (process.env.BLOXTER_SECRET) h['X-Api-Key'] = process.env.BLOXTER_SECRET;
      const r = await fetch(base + (process.env.BLOXTER_LOGIN_PATH || '/auth/login'), { method: 'POST', headers: h, body: JSON.stringify({ email: b.email, password: b.password }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return out(401, { error: 'E-mail ou senha incorretos.' });
      const u = j.user || j;
      const username = u.username || b.email;
      return out(200, { token: sign({ u: username, exp: Date.now() + 36e5 }), username });
    }
    if (a === 'book') {
      const p = verify(b.token);
      if (!p) return out(401, { error: 'Sessão expirada. Entre de novo.' });
      const { arena, day, data } = b;
      const ok = ARENAS.includes(arena) ? await sql`select 1 from days where day=${day} and (arena='all' or arena=${arena})` : [];
      if (!ok.length) return out(400, { error: 'Dia indisponível.' });
      try {
        const r = await sql`insert into bookings(arena,day,data) values(${arena},${day},${JSON.stringify({ ...data, bloxter: p.u })}::jsonb) returning id`;
        return out(200, { id: r[0].id });
      } catch { return out(409, { error: 'Esse dia acabou de ser reservado nesta arena.' }); }
    }
    if (a === 'admin') {
      if (req.headers['x-admin-pass'] !== (process.env.ADMIN_PASS || '2015')) return out(401, { error: 'Senha incorreta.' });
      if (b.op === 'set') {
        if (b.add) await sql`insert into days(day,arena) values(${b.add},${b.arena}) on conflict do nothing`;
        if (b.remove) await sql`delete from days where day=${b.remove} and arena=${b.arena}`;
      }
      if (b.op === 'cancel') await sql`delete from bookings where id=${b.id}`;
      const days = await sql`select day::text d, arena from days order by d`;
      const bookings = await sql`select id, arena, day::text d, data, created from bookings order by day`;
      return out(200, { days, bookings });
    }
    out(404, { error: 'Não encontrado' });
  } catch (e) { out(500, { error: 'Erro no servidor.' }); }
}
