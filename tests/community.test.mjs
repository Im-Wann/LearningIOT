import assert from 'node:assert/strict';
import { test } from 'node:test';
import { neon } from '@neondatabase/serverless';
import { listQuery, projectId, publishQuery, validateProject } from '../lib/community.js';

const sample = {
  board: 'ESP32',
  author: 'iot-learner',
  title: 'LED Blink',
  notes: '',
  code: 'void loop() {}',
  parts: [{ id: 'led1', label: 'LED', kind: 'led', color: 'red', x: 100, y: 80, rotate: 90 }],
  wires: [{ from_pin: 'esp:D2', to_pin: 'led1:A', color: 'signal' }]
};

test('validates only the fields the simulator needs', () => {
  const canonical = validateProject({ ...sample, id: 123, userId: 'ignored' });
  assert.equal(canonical.id, undefined);
  assert.equal(canonical.snapshot.parts[0].rotate, 90);
  assert.equal(validateProject({ ...sample, author: '' }), null);
  assert.equal(validateProject({ ...sample, parts: [sample.parts[0], sample.parts[0]] }), null);
  assert.equal(validateProject({ ...sample, wires: [{ ...sample.wires[0], from_pin: 'unknown' }] }), null);
  assert.equal(projectId('2147483648'), null);
});

test('database keeps immutable copies and enforces the write quota', { skip: !process.env.DATABASE_URL }, async () => {
  const sql = neon(process.env.DATABASE_URL);
  const project = validateProject(sample);
  // A single connection's temp tables shadow the live tables and vanish after this transaction.
  const [,, ...results] = await sql.transaction([
    sql`CREATE TEMP TABLE learningiot_projects (LIKE public.learningiot_projects INCLUDING ALL) ON COMMIT DROP`,
    sql`CREATE TEMP TABLE learningiot_publish_quota (LIKE public.learningiot_publish_quota INCLUDING ALL) ON COMMIT DROP`,
    ...Array.from({ length: 5 }, () => publishQuery(sql, project, 'test-a')),
    publishQuery(sql, { ...project, author: 'different-name' }, 'test-a'),
    publishQuery(sql, { ...project, snapshot: { ...project.snapshot, code: 'changed' } }, 'test-b'),
    sql`SELECT snapshot->>'code' AS code FROM learningiot_projects ORDER BY id`,
    listQuery(sql, 3, 'ESP32'),
    listQuery(sql, 3, 'Arduino Uno')
  ]);
  assert.equal(new Set(results.slice(0, 5).map(rows => rows[0].id)).size, 5);
  assert.deepEqual(results[5], []);
  assert.equal(results[6][0].author, sample.author);
  assert.equal(results[7][0].code, sample.code);
  assert.equal(results[7].at(-1).code, 'changed');
  assert.deepEqual(results[8].map(row => row.id), [2, 1]);
  assert.equal(results[8][0].snapshot, undefined);
  assert.deepEqual(results[9], []);
});
