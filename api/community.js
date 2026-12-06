import { neon } from '@neondatabase/serverless';
import { metric } from '@vercel/functions';
import { MAX_PAYLOAD, PAGE_SIZE, boards, listQuery, projectId, publishQuery, validateProject } from '../lib/community.js';

let sql;
const listCache = 'public, s-maxage=30, stale-while-revalidate=60';
const snapshotCache = 'public, s-maxage=3600';

export default async function handler(req, res) {
  const reply = (status, data, cache = 'no-store') => {
    res.setHeader('Cache-Control', cache);
    return res.status(status).json(data);
  };
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return reply(405, { error: 'method' });
  }
  if (!process.env.DATABASE_URL) return reply(503, { error: 'unavailable' });
  const mode = req.method === 'POST' ? 'publish' : 'read';
  const started = performance.now();
  let outcome = 'error';
  try {
    sql ??= neon(process.env.DATABASE_URL);
    if (req.method === 'POST') {
      if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] ?? '')) return reply(415, { error: 'invalid' });
      const origin = req.headers.origin;
      if (origin && origin !== `https://${req.headers.host}` && !(process.env.VERCEL !== '1' && origin === `http://${req.headers.host}`)) {
        return reply(403, { error: 'invalid' });
      }
      const raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? null);
      if (Buffer.byteLength(raw) > MAX_PAYLOAD) return reply(413, { error: 'size' });
      let project;
      try { project = validateProject(JSON.parse(raw)); } catch {}
      if (!project) return reply(400, { error: 'invalid' });
      const ip = process.env.VERCEL === '1' ? req.headers['x-vercel-forwarded-for'] : req.socket.remoteAddress;
      if (typeof ip !== 'string' || !ip) return reply(503, { error: 'unavailable' });
      const [created] = await publishQuery(sql, project, ip);
      outcome = created ? 'ok' : 'limited';
      return created ? reply(201, created) : reply(429, { error: 'limit' });
    }

    const q = new URL(req.url, 'https://learningiot.invalid').searchParams;
    if (q.has('id')) {
      const id = projectId(q.get('id'));
      if (!id) return reply(400, { error: 'invalid' });
      const [row] = await sql`SELECT id, title, author, board, notes, snapshot FROM learningiot_projects WHERE id = ${id}`;
      outcome = row ? 'ok' : 'missing';
      if (!row) return reply(404, { error: 'missing' });
      const { snapshot, ...project } = row;
      return reply(200, { ...project, ...snapshot }, snapshotCache);
    }

    const before = q.has('cursor') ? projectId(q.get('cursor')) : 2147483647;
    const board = q.get('board');
    if (!before || (board !== null && !boards.has(board))) return reply(400, { error: 'invalid' });
    const rows = await listQuery(sql, before, board);
    const projects = rows.slice(0, PAGE_SIZE);
    outcome = 'ok';
    return reply(200, { projects, next: rows.length > PAGE_SIZE ? projects.at(-1).id : null }, listCache);
  } catch (err) {
    console.error('Community database request failed', { mode, code: err.code });
    return reply(503, { error: 'unavailable' });
  } finally {
    metric('learningiot.community.duration_ms', performance.now() - started, { mode, outcome });
  }
}
