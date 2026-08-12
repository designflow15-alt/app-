process.env.ANTHROPIC_API_KEY = 'test-key';
process.env.MAKE_WEBHOOK_URL = 'https://hook.make.com/test-scenario';
// Intentionally no FIREBASE_* env vars: exercises the code path that runs without Firestore.

const request = require('supertest');
const nock = require('nock');
const { createApp } = require('../src/app');

const app = createApp();
const AUTH = { Authorization: 'Bearer test-token' };

afterEach(() => {
  nock.cleanAll();
});

describe('POST /api/posts/create', () => {
  it('rejects a request missing required fields', async () => {
    const res = await request(app).post('/api/posts/create').set(AUTH).send({});
    expect(res.status).toBe(400);
  });

  it('creates a draft post', async () => {
    const res = await request(app)
      .post('/api/posts/create')
      .set(AUTH)
      .send({ topic: 'Launching our new app', tone: 'excited', platforms: ['twitter', 'linkedin'] });

    expect(res.status).toBe(201);
    expect(res.body.post).toMatchObject({
      topic: 'Launching our new app',
      tone: 'excited',
      platforms: ['twitter', 'linkedin'],
      status: 'draft',
    });
    expect(res.body.post.id).toBeDefined();
  });

  it('rejects requests without an auth header', async () => {
    const res = await request(app).post('/api/posts/create').send({ topic: 'x', platforms: ['twitter'] });
    expect(res.status).toBe(401);
  });
});

describe('POST /api/posts/optimize', () => {
  it('calls Claude and returns per-platform copy', async () => {
    const claudeReply = {
      twitter: { content: 'Exciting news! We just launched. #launch', hashtags: ['launch'] },
    };

    nock('https://api.anthropic.com')
      .post('/v1/messages')
      .reply(200, {
        id: 'msg_123',
        type: 'message',
        role: 'assistant',
        model: 'claude-sonnet-5',
        content: [{ type: 'text', text: JSON.stringify(claudeReply) }],
        stop_reason: 'end_turn',
        usage: { input_tokens: 10, output_tokens: 10 },
      });

    const res = await request(app)
      .post('/api/posts/optimize')
      .set(AUTH)
      .send({ topic: 'Launching our new app', tone: 'excited', platforms: ['twitter'] });

    expect(res.status).toBe(200);
    expect(res.body.optimized).toEqual(claudeReply);
  });

  it('returns 502 when Claude response is not valid JSON', async () => {
    nock('https://api.anthropic.com')
      .post('/v1/messages')
      .reply(200, {
        id: 'msg_124',
        type: 'message',
        role: 'assistant',
        model: 'claude-sonnet-5',
        content: [{ type: 'text', text: 'not json at all' }],
        stop_reason: 'end_turn',
        usage: { input_tokens: 10, output_tokens: 10 },
      });

    const res = await request(app)
      .post('/api/posts/optimize')
      .set(AUTH)
      .send({ topic: 'Launching our new app', platforms: ['twitter'] });

    expect(res.status).toBe(502);
  });

  it('rejects missing topic/platforms', async () => {
    const res = await request(app).post('/api/posts/optimize').set(AUTH).send({ topic: 'x' });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/posts/distribute', () => {
  it('distributes optimized content via the Make.com webhook', async () => {
    nock('https://hook.make.com').post('/test-scenario').reply(200, { twitter: { id: 'ext-1' } });

    const res = await request(app)
      .post('/api/posts/distribute')
      .set(AUTH)
      .send({
        postId: 'abc123',
        platforms: { twitter: { content: 'hello world', hashtags: ['hi'] } },
      });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('success');
    expect(res.body.results.twitter.status).toBe('sent');
  });

  it('reports failure after retries are exhausted', async () => {
    nock('https://hook.make.com').post('/test-scenario').times(3).reply(500);

    const res = await request(app)
      .post('/api/posts/distribute')
      .set(AUTH)
      .send({
        postId: 'abc123',
        platforms: { twitter: { content: 'hello world', hashtags: ['hi'] } },
      });

    expect(res.status).toBe(502);
    expect(res.body.status).toBe('failed');
    expect(res.body.results.twitter.status).toBe('failed');
  });

  it('rejects missing postId/platforms', async () => {
    const res = await request(app).post('/api/posts/distribute').set(AUTH).send({});
    expect(res.status).toBe(400);
  });
});

describe('GET /health', () => {
  it('does not require auth', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
