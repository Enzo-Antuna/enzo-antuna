import { createHash, randomUUID } from 'node:crypto';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const response = (statusCode, body) => ({
  statusCode,
  headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  body: JSON.stringify(body),
});

export function validateHabit(value, creating = false) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || Object.keys(value).some((key) => !['title', 'done'].includes(key))
    || typeof value.title !== 'string' || !value.title.trim()
    || value.title.trim().length > 120
    || (typeof value.done !== 'boolean' && !(creating && value.done === undefined))) {
    throw new Error('INVALID_HABIT');
  }
  return { title: value.title.trim(), done: value.done ?? false };
}

function parseBody(event) {
  if (!/^application\/json(?:\s*;|$)/i.test(event.headers?.['content-type'] ?? '')) {
    return { error: response(415, { error: 'Use application/json' }) };
  }
  if (typeof event.body !== 'string') {
    return { error: response(400, { error: 'Invalid JSON body' }) };
  }
  if (Buffer.byteLength(event.body) > 12_000) return { error: response(413, { error: 'Body too large' }) };
  const body = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body;
  if (Buffer.byteLength(body) > 8_192) return { error: response(413, { error: 'Body too large' }) };
  try {
    return { value: JSON.parse(body) };
  } catch {
    return { error: response(400, { error: 'Invalid JSON body' }) };
  }
}

export function createHandler(store, { newId = randomUUID, logError = console.error } = {}) {
  return async (event) => {
    const method = event.requestContext?.http?.method;
    const path = event.rawPath;
    if (method === 'GET' && path === '/health') return response(200, { status: 'ok' });

    // Only API Gateway's verified IAM context is trusted, never headers or body IDs.
    const iam = event.requestContext?.authorizer?.iam;
    if (!iam?.accountId || !iam?.userId) return response(401, { error: 'Unauthorized' });
    const identity = iam.cognitoIdentity?.identityId
      ? `cognito:${iam.cognitoIdentity.identityId}` : `iam:${iam.userId}`;
    const owner = createHash('sha256').update(`${iam.accountId}:${identity}`).digest('hex');
    const collection = path === '/habits';
    const match = /^\/habits\/([^/]+)$/.exec(path ?? '');
    if (!collection && !match) return response(404, { error: 'Not found' });
    const id = match?.[1];
    if (id && !uuid.test(id)) return response(400, { error: 'Invalid habit ID' });
    if (!(collection ? ['GET', 'POST'] : ['GET', 'PUT', 'DELETE']).includes(method)) {
      return response(405, { error: 'Method not allowed' });
    }

    try {
      if (collection && method === 'GET') return response(200, await store.list(owner));
      if (method === 'GET') {
        const habit = await store.get(owner, id);
        return habit ? response(200, habit) : response(404, { error: 'Habit not found' });
      }
      if (method === 'DELETE') {
        return await store.remove(owner, id)
          ? { statusCode: 204, headers: { 'cache-control': 'no-store' } }
          : response(404, { error: 'Habit not found' });
      }
      const parsed = parseBody(event);
      if (parsed.error) return parsed.error;
      let value;
      try {
        value = validateHabit(parsed.value, method === 'POST');
      } catch {
        return response(400, { error: 'Expected title (1–120 characters) and boolean done; no other fields' });
      }
      const habit = { id: id ?? newId(), ...value };
      if (method === 'POST') {
        await store.create(owner, habit);
        return response(201, habit);
      }
      return await store.replace(owner, habit)
        ? response(200, habit) : response(404, { error: 'Habit not found' });
    } catch (error) {
      logError('Habit storage failure', { name: error?.name });
      return response(500, { error: 'Internal server error' });
    }
  };
}
