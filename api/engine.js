import { execFile } from 'node:child_process';
import { join } from 'node:path';
import { metric } from '@vercel/functions';

const routes = new Set(['health', 'slides', 'components', 'projects', 'simulate']);
const error = (status, message) => Response.json({ ok: false, error: message }, { status });

function run(route, payload) {
  return new Promise((resolve, reject) => {
    const root = process.cwd();
    const child = execFile(join(root, 'runtime/mora'), ['run', join(root, 'src/vercel.mr')], {
      cwd: root, env: { LANG: 'C.UTF-8' }, timeout: 5000, maxBuffer: 2 * 1024 * 1024
    }, (err, stdout) => err ? reject(err) : resolve(stdout));
    child.stdin.on('error', () => {});
    child.stdin.end(`${route}\n${payload}\n`);
  });
}

async function handle(req) {
  const route = new URL(req.url, 'http://localhost').searchParams.get('route');
  if (!routes.has(route)) return error(404, 'Halaman tidak ditemukan.');
  const simulate = route === 'simulate';
  if (req.method !== (simulate ? 'POST' : 'GET')) return error(405, 'Metode tidak didukung.');
  if (route === 'health') return Response.json({ ok: true, service: 'LearningIOT', runtime: 'Mora 0.4.1' });
  let payload = '';
  if (simulate) {
    const raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? null);
    if (Buffer.byteLength(raw) > 64 * 1024) return error(413, 'Data simulasi terlalu besar.');
    try {
      const p = JSON.parse(raw);
      if (!p || typeof p.board !== 'string' || typeof p.code !== 'string' || p.code.length > 16000 ||
          !Array.isArray(p.parts) || p.parts.length > 100 || !Array.isArray(p.wires) || p.wires.length > 200 ||
          !p.parts.every(x => x && typeof x.id === 'string' && typeof x.kind === 'string' && typeof x.label === 'string' && Number.isSafeInteger(x.value)) ||
          !p.wires.every(x => x && typeof x.from_pin === 'string' && typeof x.to_pin === 'string') ||
          !p.button_pressed || typeof p.button_pressed !== 'object' || Array.isArray(p.button_pressed) ||
          !Object.values(p.button_pressed).every(x => typeof x === 'boolean') ||
          typeof p.pir_motion !== 'boolean' ||
          !['distance_cm', 'temp_c', 'humidity_pct', 'pot_value', 'light_pct'].every(k => Number.isSafeInteger(p[k]))) {
        return error(400, 'Data simulasi tidak valid.');
      }
      payload = JSON.stringify(p);
    } catch {
      return error(400, 'Data simulasi harus berupa JSON.');
    }
  }
  const started = performance.now();
  let outcome = 'error';
  try {
    const data = JSON.parse(await run(route, payload));
    const status = simulate && !data.ok ? 422 : 200;
    outcome = status === 200 ? 'ok' : 'invalid';
    return Response.json(data, { status });
  } catch (err) {
    console.error('Mora engine failed', { route, code: err.code, signal: err.signal });
    return error(503, 'Mesin Mora belum dapat merespons.');
  } finally {
    metric('learningiot.engine.duration_ms', performance.now() - started, { route, outcome });
  }
}

export default async function handler(req, res) {
  const response = await handle(req);
  res.statusCode = response.status;
  for (const [name, value] of response.headers) res.setHeader(name, value);
  res.end(await response.text());
}
