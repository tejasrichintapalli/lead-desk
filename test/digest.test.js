import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

// Production (AWS Lambda) runs in UTC, not IST.
process.env.TZ = 'UTC';

test('summary includes leads received just after midnight IST', async () => {
  const t = await startTestServer({ clock: () => new Date('2026-12-26T09:00:00+05:30') });
  const insert = t.db.prepare(
    'INSERT INTO leads (name, email, message, created_at) VALUES (?, ?, ?, ?)',
  );
  const add = (name, time) => insert.run(name, 'a@mail.example', 'Hi', new Date(time).toISOString());

  add('Previous day', '2026-12-24T23:00:00+05:30');
  add('After midnight', '2026-12-25T00:30:00+05:30');

  const res = await t.request('/api/internal/digest', { method: 'POST' });

  assert.deepEqual(res.body.leads.map((l) => l.name), ['After midnight']);
  await t.close();
});