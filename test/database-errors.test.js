import { test } from 'node:test';
import assert from 'node:assert/strict';
import { databaseErrorHint, validateDatabaseUrl } from '../database-errors.js';

test('database diagnostics never echo driver messages or unknown codes', () => {
  const secret = 'postgresql://user:secret@host/db';
  for (const code of ['28P01', 'ENOTFOUND', '42501', secret, undefined]) {
    const hint = databaseErrorHint({ code, message: secret });
    assert.doesNotMatch(hint, /secret/);
  }
  assert.match(databaseErrorHint({ code: '28P01' }), /authentication/);
  assert.match(databaseErrorHint({ code: '42501' }), /permission/);
});
test('database URL must be a bare PostgreSQL URL', () => {
  const url = 'postgresql://user:password@host/db?sslmode=verify-full';
  assert.doesNotThrow(() => validateDatabaseUrl(url));
  for (const value of [`psql '${url}'`, `DATABASE_URL=${url}`, `'${url}'`, 'https://host/db', 'postgresql://host', ` ${url}`]) {
    assert.throws(() => validateDatabaseUrl(value), { code: 'ERR_INVALID_URL' });
  }
});
