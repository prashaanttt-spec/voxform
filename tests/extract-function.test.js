import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { handler } from '../netlify/functions/extract.js';

describe('netlify/functions/extract', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, GEMINI_API_KEY: 'test-key', GEMINI_MODEL: 'gemini-2.5-flash' };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it('rejects non-POST requests with 405', async () => {
    const res = await handler({ httpMethod: 'GET' });
    expect(res.statusCode).toBe(405);
  });

  it('rejects requests without application/json Content-Type', async () => {
    const res = await handler({
      httpMethod: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: JSON.stringify({ transcript: 'hello' })
    });
    expect(res.statusCode).toBe(415);
  });

  it('rejects empty body or empty transcript with 400', async () => {
    const emptyBodyRes = await handler({
      httpMethod: 'POST',
      headers: { 'content-type': 'application/json' },
      body: ''
    });
    expect(emptyBodyRes.statusCode).toBe(400);

    const emptyTranscriptRes = await handler({
      httpMethod: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ transcript: '   ' })
    });
    expect(emptyTranscriptRes.statusCode).toBe(400);
  });

  it('rejects transcripts longer than 500 characters', async () => {
    const res = await handler({
      httpMethod: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ transcript: 'a'.repeat(501) })
    });
    expect(res.statusCode).toBe(400);
  });

  it('returns 502 when Gemini returns invalid JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          candidates: [{ content: { parts: [{ text: 'not-valid-json' }] } }]
        })
      })
    );

    const res = await handler({
      httpMethod: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ transcript: 'My name is Rahul' })
    });
    expect(res.statusCode).toBe(502);
  });

  it('falls back to a valid Gemini model when the configured model is unavailable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn()
        .mockResolvedValueOnce({
          ok: false,
          status: 404,
          text: async () => 'Model gemini-4-hydrogen not found'
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            candidates: [{
              content: {
                parts: [{
                  text: JSON.stringify({
                    fullName: 'Priya Verma',
                    age: 20,
                    city: 'Raipur',
                    phone: '9876501234',
                    email: 'priya@outlook.com',
                    course: 'BCA'
                  })
                }]
              }
            }]
          })
        })
    );

    const res = await handler({
      httpMethod: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ transcript: 'Hindi sample' })
    });

    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body).fields.fullName).toBe('Priya Verma');
  });

  it('returns sanitized extracted fields on valid Gemini response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      fullName: 'Rahul',
                      age: 19,
                      city: 'Durg',
                      phone: '9876543210',
                      email: null,
                      course: null
                    })
                  }
                ]
              }
            }
          ]
        })
      })
    );

    const res = await handler({
      httpMethod: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ transcript: 'My name is Rahul, I am 19, I live in Durg' })
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['Cache-Control']).toBe('no-store');
    const body = JSON.parse(res.body);
    expect(body.fields).toEqual({
      fullName: 'Rahul',
      age: 19,
      city: 'Durg',
      phone: '9876543210',
      email: null,
      course: null
    });
  });
});
