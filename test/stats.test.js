import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('leads today is counted from the database, by IST day', async () => {
  const t = await startTestServer({ clock: () => new Date('2026-12-26T09:00:00+05:30') });
  const insert = t.db.prepare(
    'INSERT INTO leads (name, email, message, created_at) VALUES (?, ?, ?, ?)',
  );
  const add = (time) => insert.run('A', 'a@mail.example', 'Hi', new Date(time).toISOString());

  // Saved directly, as if another copy of the app had received them.
  add('2026-12-25T23:00:00+05:30');
  add('2026-12-26T00:30:00+05:30');

  const res = await t.request('/api/stats');
  await t.close();

  assert.equal(res.body.leadsToday, 1);
});