import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('leads list does not query the database once per lead', async () => {
  const t = await startTestServer();
  addUser(t.db, { id: 1, role: 'admin', team: 'sales' });
  const insert = t.db.prepare(
    'INSERT INTO leads (name, email, message, owner_id) VALUES (?, ?, ?, ?)',
  );
  for (let i = 0; i < 5; i += 1) insert.run('A', 'a@mail.example', 'Hi', 1);

  // Count the queries made while loading the list.
  let queries = 0;
  const prepare = t.db.prepare.bind(t.db);
  t.db.prepare = (sql) => {
    queries += 1;
    return prepare(sql);
  };

  const res = await t.request('/api/leads', { userId: 1 });
  await t.close();

  assert.equal(res.body.length, 5);
  assert.equal(res.body[0].owner_name, 'User 1');
  assert.equal(res.body[0].notes_count, 0);
  assert.equal(queries, 2); // one for the signed-in user, one for the list
});