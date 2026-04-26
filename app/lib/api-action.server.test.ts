import { describe, test, expect } from 'vitest';
import { z } from 'zod/v4';

import { actionError, actionSuccess, parseForm } from './api-action.server';

interface DataResponse {
  data: Record<string, unknown>;
  init?: { status?: number };
}

describe('actionSuccess', () => {
  test('returns ok=true with no payload', () => {
    const result = actionSuccess() as unknown as DataResponse;
    expect(result.data).toEqual({ ok: true });
  });

  test('spreads payload onto the response', () => {
    const result = actionSuccess({ eventId: 'abc', count: 3 }) as unknown as DataResponse;
    expect(result.data).toEqual({ ok: true, eventId: 'abc', count: 3 });
  });
});

describe('actionError', () => {
  test('returns ok=false with the message and 400 status by default', () => {
    const result = actionError('Bad thing') as unknown as DataResponse;
    expect(result.data).toEqual({ ok: false, error: 'Bad thing' });
    expect(result.init?.status).toBe(400);
  });

  test('respects an explicit status', () => {
    const result = actionError('Forbidden', { status: 403 }) as unknown as DataResponse;
    expect(result.init?.status).toBe(403);
  });
});

describe('parseForm', () => {
  const schema = z.object({
    title: z.string().min(1),
    count: z.coerce.number().int().min(1),
  });

  function makeRequest(fields: Record<string, string>) {
    const form = new FormData();
    for (const [k, v] of Object.entries(fields)) form.append(k, v);
    return new Request('http://test.invalid/x', { method: 'POST', body: form });
  }

  test('returns parsed data on valid input', async () => {
    const request = makeRequest({ title: 'hello', count: '3' });
    const result = await parseForm(request, schema);
    expect(result).toEqual({ title: 'hello', count: 3 });
  });

  test('throws a 400 actionError when validation fails', async () => {
    const request = makeRequest({ title: '', count: '0' });
    try {
      await parseForm(request, schema);
      expect.unreachable('should have thrown');
    } catch (thrown) {
      const r = thrown as DataResponse;
      expect(r.init?.status).toBe(400);
      expect(r.data.ok).toBe(false);
      expect(r.data.error).toBeDefined();
    }
  });

  test('coerces numeric strings via the schema', async () => {
    const request = makeRequest({ title: 'x', count: '42' });
    const result = await parseForm(request, schema);
    expect(result.count).toBe(42);
  });
});
