import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb, migrate } from '../server/db.js';

test('notes written before the content column keep their text', () => {
  // Build the database as it was before migration 003.
  const dir = mkdtempSync(join(tmpdir(), 'lead-desk-'));
  for (const file of ['001_init.sql', '002_notes.sql']) {
    copyFileSync(join('server/migrations', file), join(dir, file));
  }
  const db = openDb(':memory:');
  migrate(db, dir);
  rmSync(dir, { recursive: true });

  db.exec(`
    INSERT INTO users (id, name, email, role, team) VALUES (1, 'U', 'u@test.example', 'admin', 'sales');
    INSERT INTO leads (id, name, email, message) VALUES (1, 'A', 'a@mail.example', 'Hi');
    INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, 'Called them');
  `);

  migrate(db);

  assert.equal(db.prepare('SELECT content FROM notes').get().content, 'Called them');
});