import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandler, validateHabit } from '../src/handler.mjs';

const id = 'cf6c85c7-bd35-4a09-a421-b90bc163a57a';
const missingId = 'df6c85c7-bd35-4a09-a421-b90bc163a57a';
function event(method, path, body, userId = 'AIDA_TEST_ALICE') {
  return {
    rawPath: path,
    requestContext: { http: { method }, authorizer: userId ? { iam: { accountId: '123456789012', userId } } : {} },
    headers: { 'content-type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  };
}
function fixture() {
  const rows = new Map();
  const key = (owner, habitId) => `${owner}:${habitId}`;
  const store = {
    async list(owner) { return [...rows].filter(([k]) => k.startsWith(`${owner}:`)).map(([, value]) => value); },
    async get(owner, habitId) { return rows.get(key(owner, habitId)); },
    async create(owner, habit) { rows.set(key(owner, habit.id), habit); },
    async replace(owner, habit) {
      if (!rows.has(key(owner, habit.id))) return false;
      rows.set(key(owner, habit.id), habit);
      return true;
    },
    async remove(owner, habitId) { return rows.delete(key(owner, habitId)); },
  };
  return { handler: createHandler(store, { newId: () => id }), rows };
}
const json = (result) => JSON.parse(result.body);

test('rules normalize title, default creation done, reject unknown fields and invalid types', () => {
  assert.deepEqual(validateHabit({ title: '  Ler  ' }, true), { title: 'Ler', done: false });
  assert.deepEqual(validateHabit({ title: 'x'.repeat(120), done: true }), { title: 'x'.repeat(120), done: true });
  for (const value of [null, [], {}, { title: ' ' }, { title: 'x'.repeat(121) },
    { title: 12 }, { title: 'Ler', done: 'false' }, { title: 'Ler', done: null },
    { title: 'Ler', owner: 'other' }, { title: 'Ler', id }]) {
    assert.throws(() => validateHabit(value, true), /INVALID_HABIT/);
  }
  assert.throws(() => validateHabit({ title: 'Ler' }), /INVALID_HABIT/);
});

test('public health is static and never calls storage; habits require verified IAM context', async () => {
  const handler = createHandler(new Proxy({}, { get() { throw new Error('Storage must not be accessed'); } }));
  const health = await handler(event('GET', '/health', undefined, null));
  assert.equal(health.statusCode, 200);
  assert.deepEqual(json(health), { status: 'ok' });
  const unauthenticated = event('GET', '/habits', undefined, null);
  unauthenticated.headers.authorization = 'AWS4-HMAC-SHA256 fabricated';
  assert.equal((await handler(unauthenticated)).statusCode, 401);
});

test('CRUD returns only public fields and isolates every operation by principal', async () => {
  const { handler, rows } = fixture();
  assert.deepEqual(json(await handler(event('GET', '/habits'))), []);
  const created = await handler(event('POST', '/habits', { title: ' Ler ' }));
  assert.equal(created.statusCode, 201);
  assert.deepEqual(json(created), { id, title: 'Ler', done: false });
  assert.equal((await handler(event('GET', `/habits/${id}`))).statusCode, 200);
  assert.deepEqual(json(await handler(event('GET', '/habits'))), [json(created)]);
  const bob = (method, path, body) => handler(event(method, path, body, 'AIDA_TEST_BOB'));
  assert.deepEqual(json(await bob('GET', '/habits')), []);
  assert.equal((await bob('GET', `/habits/${id}`)).statusCode, 404);
  assert.equal((await bob('PUT', `/habits/${id}`, { title: 'Steal', done: true })).statusCode, 404);
  assert.equal((await bob('DELETE', `/habits/${id}`)).statusCode, 404);
  const updated = await handler(event('PUT', `/habits/${id}`, { title: 'Ler mais', done: true }));
  assert.equal(updated.statusCode, 200);
  assert.deepEqual(json(updated), { id, title: 'Ler mais', done: true });
  assert.equal((await handler(event('PUT', `/habits/${missingId}`, { title: 'Missing', done: false }))).statusCode, 404);
  assert.equal(rows.size, 1);
  const deleted = await handler(event('DELETE', `/habits/${id}`));
  assert.equal(deleted.statusCode, 204);
  assert.equal(deleted.body, undefined);
  assert.equal((await handler(event('DELETE', `/habits/${id}`))).statusCode, 404);
  assert.deepEqual(json(await handler(event('GET', '/habits'))), []);
});

test('the same userId in another AWS account cannot read the original owner', async () => {
  const { handler } = fixture();
  await handler(event('POST', '/habits', { title: 'Ler' }));
  const otherAccount = event('GET', '/habits');
  otherAccount.requestContext.authorizer.iam.accountId = '999999999999';
  assert.deepEqual(json(await handler(otherAccount)), []);
});

test('verified Cognito identities using the same IAM role remain separate', async () => {
  const { handler } = fixture();
  const alice = event('POST', '/habits', { title: 'Ler' }, 'ROLE:shared-session');
  alice.requestContext.authorizer.iam.cognitoIdentity = { identityId: 'us-east-1:alice' };
  await handler(alice);
  const bob = event('GET', '/habits', undefined, 'ROLE:shared-session');
  bob.requestContext.authorizer.iam.cognitoIdentity = { identityId: 'us-east-1:bob' };
  assert.deepEqual(json(await handler(bob)), []);
  bob.requestContext.authorizer.iam.cognitoIdentity.identityId = 'us-east-1:alice';
  assert.deepEqual(json(await handler(bob)), [{ id, title: 'Ler', done: false }]);
});

test('routes reject malformed IDs, unsupported methods, invalid JSON and overlarge payloads', async () => {
  const { handler } = fixture();
  for (const [request, status] of [
    [event('GET', '/habits/not-a-uuid'), 400],
    [event('GET', '/unknown'), 404],
    [event('PATCH', `/habits/${id}`, { done: true }), 405],
    [event('POST', '/habits', { title: 'Ler', owner: 'victim' }), 400],
    [event('PUT', `/habits/${id}`, { title: 'Ler' }), 400],
    [{ ...event('POST', '/habits'), body: '{broken' }, 400],
    [event('POST', '/habits'), 400],
    [{ ...event('POST', '/habits', { title: 'Ler' }), headers: {} }, 415],
    [event('POST', '/habits', { title: 'x'.repeat(9_000) }), 413],
  ]) assert.equal((await handler(request)).statusCode, status);
});

test('base64 JSON is validated and storage failures do not expose details', async () => {
  const { handler } = fixture();
  const encoded = event('POST', '/habits');
  encoded.isBase64Encoded = true;
  encoded.body = Buffer.from(JSON.stringify({ title: 'Ler' })).toString('base64');
  assert.equal((await handler(encoded)).statusCode, 201);
  const errors = [];
  const broken = createHandler({ async list() { throw new Error('private datastore details'); } }, {
    logError: (...args) => errors.push(args),
  });
  const result = await broken(event('GET', '/habits'));
  assert.equal(result.statusCode, 500);
  assert.deepEqual(json(result), { error: 'Internal server error' });
  assert.deepEqual(errors, [['Habit storage failure', { name: 'Error' }]]);
});
