import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../app.js';

async function fixture(t, overrides = {}) {
  const records = [];
  const store = { list: async () => records, ping: async () => {}, add: async item => {
    const row = { ...item, id: records.length + 1, created_at: new Date().toISOString() }; records.push(row); return row;
  }, ...overrides };
  const server = createApp(store).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  return { get: path => fetch(base + path), post: body => fetch(base + '/api/items', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), base };
}
const valid = { title: 'Broken projector', category: 'Technology', description: 'The projector in Room 204 will not turn on.', urgency: 'urgent' };
test('POST 201 then GET 200 returns the submitted record and server-derived priority', async t => {
  const api = await fixture(t);
  const response = await api.post({ ...valid, title: '  Broken projector  ', priority: 'standard' });
  assert.equal(response.status, 201);
  const { item } = await response.json();
  assert.equal(item.title, 'Broken projector'); assert.equal(item.priority, 'high');
  const listed = await api.get('/api/items'); assert.equal(listed.status, 200);
  assert.deepEqual((await listed.json()).items, [item]);
});
test('normal urgency receives standard priority', async t => {
  const api = await fixture(t); const response = await api.post({ ...valid, urgency: 'normal', priority: 'high' });
  assert.equal((await response.json()).item.priority, 'standard');
});
test('invalid input returns 400 and never reaches storage', async t => {
  const api = await fixture(t, { add: async () => assert.fail('Invalid input reached storage') });
  for (const body of [{}, [], null, { ...valid, title: '  ' }, { ...valid, description: 'short' }, { ...valid, category: 'Unknown' }, { ...valid, urgency: 'critical' }, { ...valid, title: 'x'.repeat(101) }, { ...valid, description: 'x'.repeat(1001) }]) {
    assert.equal((await api.post(body)).status, 400);
  }
});
test('malformed JSON returns 400 and oversized body returns 413', async t => {
  const { base } = await fixture(t);
  for (const [body, expected] of [['{', 400], [JSON.stringify({ text: 'a'.repeat(17000) }), 413]]) {
    const response = await fetch(base + '/api/items', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
    assert.equal(response.status, expected);
  }
});
test('database outages return 503 without exposing internal errors', async t => {
  const fail = async () => { throw new Error('secret database credentials'); };
  const api = await fixture(t, { list: fail, add: fail, ping: fail });
  for (const response of [await api.get('/api/items'), await api.post(valid), await api.get('/api/health')]) {
    assert.equal(response.status, 503); assert.doesNotMatch(await response.text(), /secret/);
  }
});
test('health, home page, and unknown API route', async t => {
  const api = await fixture(t);
  assert.equal((await api.get('/api/health')).status, 200);
  const home = await api.get('/'); assert.equal(home.status, 200); assert.match(await home.text(), /Campus Requests/);
  assert.equal((await api.get('/api/missing')).status, 404);
});
