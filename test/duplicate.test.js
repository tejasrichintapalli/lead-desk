import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('tapping Send twice saves one lead and sends one email', async () => {
  const t = await startTestServer();
  const body = {
    name: 'Asha',
    email: 'asha@mail.example',
    message: 'Hi',
    submission_id: 'same-id-123',
  };
  const send = () => t.request('/api/leads', { method: 'POST', body });

  // Both requests arrive at the same moment.
  const [first, second] = await Promise.all([send(), send()]);
  await t.close();

  assert.equal(t.db.prepare('SELECT COUNT(*) AS n FROM leads').get().n, 1);
  assert.equal(t.db.prepare('SELECT COUNT(*) AS n FROM outbox').get().n, 1);
  assert.equal(first.body.id, second.body.id);
});