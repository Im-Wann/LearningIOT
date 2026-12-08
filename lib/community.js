import { createHmac } from 'node:crypto';

export const MAX_PAYLOAD = 32 * 1024;
export const PAGE_SIZE = 12;
export const boards = new Set(['ESP32', 'ESP32-S2', 'ESP32-S3', 'ESP32-C3', 'ESP32-C6', 'ESP32-H2', 'Arduino Uno']);
const kinds = new Set(['led', 'rgb-led', 'buzzer', 'servo', 'oled', 'relay', 'resistor', 'button', 'switch', 'pot', 'hc-sr04', 'dht22', 'pir', 'ldr', 'breadboard', 'breadboard-medium', 'breadboard-large']);
const colors = new Set(['standard', 'red', 'amber', 'green', 'blue', 'white', 'yellow']);
const wireColors = new Set(['signal', 'ground', 'power', 'input']);
const partId = /^[a-zA-Z][a-zA-Z0-9_-]{0,39}$/;
const pin = /^[a-zA-Z][a-zA-Z0-9_-]{0,39}:[a-zA-Z0-9_+.-]{1,32}$/;
const within = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const text = (value, max) => typeof value === 'string' && value.length <= max && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value);
const position = p => p && within(p.x, -20000, 20000) && within(p.y, -20000, 20000) && (p.rotate === undefined || (within(p.rotate, 0, 270) && p.rotate % 90 === 0));
const coords = p => ({ x: p.x, y: p.y, rotate: p.rotate ?? 0 });

export function projectId(value) {
  return typeof value === 'string' && /^[1-9]\d{0,9}$/.test(value) && Number(value) <= 2147483647 ? Number(value) : null;
}

export function validateProject(p) {
  if (!p || !text(p.title, 80) || !p.title.trim() || !text(p.author, 32) ||
      !/^[\p{L}\p{N}][\p{L}\p{N}_.-]{1,31}$/u.test(p.author.trim()) ||
      !text(p.notes, 200) || !text(p.code, 16000) || !boards.has(p.board) ||
      !Array.isArray(p.parts) || p.parts.length > 100 || !Array.isArray(p.wires) || p.wires.length > 200 ||
      (p.boardPos !== undefined && !position(p.boardPos))) return null;

  const ids = new Set();
  const parts = [];
  for (const part of p.parts) {
    if (!part || typeof part.id !== 'string' || !partId.test(part.id) || ids.has(part.id) ||
        !kinds.has(part.kind) || !colors.has(part.color) || !text(part.label, 80) || !position(part)) return null;
    ids.add(part.id);
    parts.push({ id: part.id, kind: part.kind, label: part.label, color: part.color, ...coords(part) });
  }
  const wires = [];
  for (const w of p.wires) {
    if (!w || typeof w.from_pin !== 'string' || typeof w.to_pin !== 'string' ||
        !pin.test(w.from_pin) || !pin.test(w.to_pin) || !wireColors.has(w.color)) return null;
    wires.push({ from_pin: w.from_pin, to_pin: w.to_pin, color: w.color });
  }
  return {
    title: p.title.trim(), author: p.author.trim(), notes: p.notes.trim(), board: p.board,
    snapshot: { code: p.code, parts, wires, ...(p.boardPos ? { boardPos: coords(p.boardPos) } : {}) }
  };
}

export function listQuery(sql, before, board) {
  return sql`SELECT id, title, author, board, notes, part_count, wire_count
    FROM learningiot_projects WHERE id < ${before} ${board ? sql`AND board = ${board}` : sql``}
    ORDER BY id DESC LIMIT ${PAGE_SIZE + 1}`;
}

export function publishQuery(sql, p, ip) {
  const day = new Date().toISOString().slice(0, 10);
  const peer = createHmac('sha256', process.env.DATABASE_URL).update(`community:${day}:${ip}`).digest('hex');
  return sql`
    WITH permitted AS (
      INSERT INTO learningiot_publish_quota (day, total, peers)
      VALUES (${day}, 1, jsonb_build_object(${peer}::text, 1))
      ON CONFLICT (day) DO UPDATE SET
        total = learningiot_publish_quota.total + 1,
        peers = jsonb_set(learningiot_publish_quota.peers, ARRAY[${peer}::text],
          to_jsonb(COALESCE((learningiot_publish_quota.peers ->> ${peer}::text)::integer, 0) + 1))
      WHERE learningiot_publish_quota.total < 40
        AND COALESCE((learningiot_publish_quota.peers ->> ${peer}::text)::integer, 0) < 5
      RETURNING day
    )
    INSERT INTO learningiot_projects (title, author, board, notes, part_count, wire_count, snapshot)
    SELECT ${p.title}, ${p.author}, ${p.board}, ${p.notes}, ${p.snapshot.parts.length},
      ${p.snapshot.wires.length}, ${JSON.stringify(p.snapshot)}::jsonb FROM permitted
    RETURNING id, title, author, board, notes, part_count, wire_count
  `;
}
