import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('a sales manager cannot see or change Accounts leads', async () => {
  const t = await startTestServer();
  addUser(t.db, { id: 1, role: 'manager', team: 'sales' });
  const insert = t.db.prepare('INSERT INTO leads (name, email, message, team) VALUES (?, ?, ?, ?)');
  insert.run('Sales lead', 'a@mail.example', 'Hi', 'sales');
  const accountsId = Number(insert.run('Accounts lead', 'b@mail.example', 'Hi', 'accounts').lastInsertRowid);

  const list = await t.request('/api/leads', { userId: 1 });
  const detail = await t.request(`/api/leads/${accountsId}`, { userId: 1 });
  const note = await t.request(`/api/leads/${accountsId}/notes`, {
    method: 'POST',
    userId: 1,
    body: { text: 'Hello' },
  });
  await t.close();

  assert.deepEqual(list.body.map((l) => l.name), ['Sales lead']);
  assert.equal(detail.status, 404);
  assert.equal(note.status, 404);
});