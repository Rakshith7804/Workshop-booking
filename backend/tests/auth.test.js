const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const { setupDb, clearDb, teardownDb, createUser } = require('./helpers');

describe('Authentication', () => {
  beforeAll(setupDb);
  beforeEach(clearDb);
  afterAll(teardownDb);

  describe('POST /api/auth/login', () => {
    it('logs in with valid credentials and hides the password hash', async () => {
      const { user, password } = await createUser({ email: 'login@example.com' });

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'login@example.com', password });

      expect(res.status).toBe(200);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user.email).toBe('login@example.com');
      expect(res.body.user.role).toBe('user');
      expect(res.body.user._id).toBe(user._id.toString());
      expect(res.body.user.passwordHash).toBeUndefined();
    });

    it('rejects a wrong password with 401', async () => {
      await createUser({ email: 'login@example.com' });

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'login@example.com', password: 'WrongPassword' });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Invalid email or password');
    });

    it('rejects an unknown email with the same 401 message', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@example.com', password: 'Whatever@123' });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Invalid email or password');
    });

    it('rejects a missing password with 400', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'login@example.com' });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/password/i);
    });

    it('rejects a badly formatted email with 400', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'not-an-email', password: 'x' });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/email/i);
    });
  });

  describe('JWT protection', () => {
    it('rejects a request with no token (401)', async () => {
      const res = await request(app).get('/api/workshops');

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Not logged in');
    });

    it('rejects a malformed token (401)', async () => {
      const res = await request(app)
        .get('/api/workshops')
        .set('Authorization', 'Bearer not.a.real.token');

      expect(res.status).toBe(401);
    });

    it('rejects a token signed with the wrong secret (401)', async () => {
      const { user } = await createUser();
      const forged = jwt.sign({ id: user._id }, 'some-other-secret');

      const res = await request(app)
        .get('/api/workshops')
        .set('Authorization', `Bearer ${forged}`);

      expect(res.status).toBe(401);
    });

    it('rejects an expired token (401)', async () => {
      const { user } = await createUser();
      const expired = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        expiresIn: -10,
      });

      const res = await request(app)
        .get('/api/workshops')
        .set('Authorization', `Bearer ${expired}`);

      expect(res.status).toBe(401);
    });

    it('rejects an Authorization header without the Bearer prefix (401)', async () => {
      const res = await request(app)
        .get('/api/workshops')
        .set('Authorization', 'sometoken');

      expect(res.status).toBe(401);
    });
  });
});