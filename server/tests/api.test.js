const request = require('supertest');
const app = require('../src/app');

describe('PulseGuard API Core Checks', () => {
  test('GET /api/health returns 200 ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeDefined();
  });

  test('POST /api/auth/register rejects invalid payload with 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'A', email: 'not-an-email', password: '123' });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Validation failed');
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  test('GET /api/services blocks unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/services');
    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/token/i);
  });

  test('GET /api/incidents blocks unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/incidents');
    expect(res.statusCode).toBe(401);
  });

  test('POST /api/auth/login rejects invalid email and empty password with 400', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'not-an-email', password: '' });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Validation failed');
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  test('POST /api/services rejects malformed Bearer token with 401', async () => {
    const res = await request(app)
      .post('/api/services')
      .set('Authorization', 'Bearer invalid.token.here')
      .send({ name: 'GitHub API', url: 'https://api.github.com' });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/token/i);
  });

  test('PATCH /api/incidents/123 blocks unauthenticated requests with 401', async () => {
    const res = await request(app).patch('/api/incidents/123');
    expect(res.statusCode).toBe(401);
  });

  test('Unknown route returns 404 JSON', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.statusCode).toBe(404);
    expect(res.body.message).toMatch(/Route not found/i);
  });
});
