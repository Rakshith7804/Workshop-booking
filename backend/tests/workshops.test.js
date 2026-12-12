const request = require('supertest');
const app = require('../app');
const Workshop = require('../models/Workshop');
const Booking = require('../models/Booking');
const {
  setupDb,
  clearDb,
  teardownDb,
  createUserWithToken,
  createWorkshop,
  authHeader,
  futureDate,
  pastDate,
} = require('./helpers');

describe('Workshops', () => {
  let admin;
  let user;

  beforeAll(setupDb);
  beforeEach(async () => {
    await clearDb();
    admin = await createUserWithToken('admin');
    user = await createUserWithToken('user');
  });
  afterAll(teardownDb);

  const validBody = () => ({
    title: 'React Workshop',
    description: 'Hands-on',
    date: futureDate(10).toISOString(),
    totalSeats: 10,
  });

  describe('POST /api/workshops', () => {
    it('lets an admin create a workshop (201)', async () => {
      const res = await request(app)
        .post('/api/workshops')
        .set(authHeader(admin.token))
        .send(validBody());

      expect(res.status).toBe(201);
      expect(res.body.title).toBe('React Workshop');
      expect(res.body.totalSeats).toBe(10);
      expect(res.body.bookedSeats).toBe(0);
      expect(await Workshop.countDocuments()).toBe(1);
    });

    it('forbids a normal user from creating a workshop (403)', async () => {
      const res = await request(app)
        .post('/api/workshops')
        .set(authHeader(user.token))
        .send(validBody());

      expect(res.status).toBe(403);
      expect(await Workshop.countDocuments()).toBe(0);
    });

    it('rejects creation without a token (401)', async () => {
      const res = await request(app).post('/api/workshops').send(validBody());

      expect(res.status).toBe(401);
    });

    it('rejects a past date (400)', async () => {
      const res = await request(app)
        .post('/api/workshops')
        .set(authHeader(admin.token))
        .send({ ...validBody(), date: pastDate(1).toISOString() });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/date/i);
    });

    it.each([0, 501, 2.5])('rejects totalSeats = %s (400)', async (seats) => {
      const res = await request(app)
        .post('/api/workshops')
        .set(authHeader(admin.token))
        .send({ ...validBody(), totalSeats: seats });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/totalSeats/i);
    });

    it('rejects a missing title (400)', async () => {
      const { title, ...withoutTitle } = validBody();

      const res = await request(app)
        .post('/api/workshops')
        .set(authHeader(admin.token))
        .send(withoutTitle);

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/title/i);
    });

    it('ignores a client-supplied bookedSeats', async () => {
      const res = await request(app)
        .post('/api/workshops')
        .set(authHeader(admin.token))
        .send({ ...validBody(), bookedSeats: 9 });

      expect(res.status).toBe(201);
      expect(res.body.bookedSeats).toBe(0);
    });
  });

  describe('GET /api/workshops', () => {
    it('returns only upcoming workshops, with seatsLeft', async () => {
      await createWorkshop({ title: 'Past one', date: pastDate(2) });
      await createWorkshop({ title: 'Upcoming', totalSeats: 8, bookedSeats: 3 });

      const res = await request(app)
        .get('/api/workshops')
        .set(authHeader(user.token));

      expect(res.status).toBe(200);
      expect(res.body.total).toBe(1);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].title).toBe('Upcoming');
      expect(res.body.items[0].seatsLeft).toBe(5);
      expect(res.body.items[0].isBooked).toBe(false);
    });

    it('paginates with page and limit', async () => {
      for (let i = 1; i <= 5; i += 1) {
        await createWorkshop({ title: `Workshop ${i}`, date: futureDate(i) });
      }

      const page1 = await request(app)
        .get('/api/workshops?page=1&limit=2')
        .set(authHeader(user.token));
      const page3 = await request(app)
        .get('/api/workshops?page=3&limit=2')
        .set(authHeader(user.token));

      expect(page1.status).toBe(200);
      expect(page1.body.items.map((w) => w.title)).toEqual(['Workshop 1', 'Workshop 2']);
      expect(page1.body.total).toBe(5);
      expect(page1.body.totalPages).toBe(3);

      expect(page3.body.items.map((w) => w.title)).toEqual(['Workshop 5']);
    });

    it('rejects invalid pagination (400)', async () => {
      const res = await request(app)
        .get('/api/workshops?limit=0')
        .set(authHeader(user.token));

      expect(res.status).toBe(400);
    });

    it('marks isBooked only for the user who booked', async () => {
      const workshop = await createWorkshop({ bookedSeats: 1 });
      await Booking.create({ user: user.user._id, workshop: workshop._id });

      const mine = await request(app)
        .get('/api/workshops')
        .set(authHeader(user.token));
      const adminsView = await request(app)
        .get('/api/workshops')
        .set(authHeader(admin.token));

      expect(mine.body.items[0].isBooked).toBe(true);
      expect(adminsView.body.items[0].isBooked).toBe(false);
    });
  });
});