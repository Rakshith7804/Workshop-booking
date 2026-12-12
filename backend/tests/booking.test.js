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
  pastDate,
} = require('./helpers');

const bookSeat = (token, workshopId) =>
  request(app).post(`/api/workshops/${workshopId}/book`).set(authHeader(token));

const cancelBooking = (token, bookingId) =>
  request(app).post(`/api/bookings/${bookingId}/cancel`).set(authHeader(token));

describe('Bookings', () => {
  let asha;
  let ravi;
  let admin;

  beforeAll(setupDb);
  beforeEach(async () => {
    await clearDb();
    asha = await createUserWithToken('user');
    ravi = await createUserWithToken('user');
    admin = await createUserWithToken('admin');
  });
  afterAll(teardownDb);

  describe('POST /api/workshops/:id/book', () => {
    it('books a seat (201) and increments bookedSeats', async () => {
      const workshop = await createWorkshop({ totalSeats: 5 });

      const res = await bookSeat(asha.token, workshop._id);

      expect(res.status).toBe(201);
      expect(res.body.booking.status).toBe('booked');
      expect(res.body.seatsLeft).toBe(4);

      const fresh = await Workshop.findById(workshop._id);
      expect(fresh.bookedSeats).toBe(1);
      expect(await Booking.countDocuments({ status: 'booked' })).toBe(1);
    });

    it('rejects a duplicate active booking (409) without taking another seat', async () => {
      const workshop = await createWorkshop();
      await bookSeat(asha.token, workshop._id);

      const res = await bookSeat(asha.token, workshop._id);

      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(/already booked/i);

      const fresh = await Workshop.findById(workshop._id);
      expect(fresh.bookedSeats).toBe(1);
      expect(await Booking.countDocuments()).toBe(1);
    });

    it('rejects a fully booked workshop (409)', async () => {
      const workshop = await createWorkshop({ totalSeats: 1, bookedSeats: 1 });

      const res = await bookSeat(asha.token, workshop._id);

      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(/fully booked/i);
      expect(await Booking.countDocuments()).toBe(0);
    });

    it('rejects a workshop whose date has passed (400)', async () => {
      const workshop = await createWorkshop({ date: pastDate(1) });

      const res = await bookSeat(asha.token, workshop._id);

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/already taken place/i);

      const fresh = await Workshop.findById(workshop._id);
      expect(fresh.bookedSeats).toBe(0);
    });

    it('returns 404 for an unknown workshop id', async () => {
      const res = await bookSeat(asha.token, '000000000000000000000000');

      expect(res.status).toBe(404);
    });

    it('returns 400 for a malformed workshop id', async () => {
      const res = await bookSeat(asha.token, 'abc');

      expect(res.status).toBe(400);
    });

    it('requires login (401)', async () => {
      const workshop = await createWorkshop();

      const res = await request(app).post(`/api/workshops/${workshop._id}/book`);

      expect(res.status).toBe(401);
    });

    it('does not let an admin book (403)', async () => {
      const workshop = await createWorkshop();

      const res = await bookSeat(admin.token, workshop._id);

      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('returns only my bookings, with workshop details', async () => {
      const workshop = await createWorkshop({ title: 'Details Test' });
      await bookSeat(asha.token, workshop._id);
      await bookSeat(ravi.token, workshop._id);

      const res = await request(app)
        .get('/api/bookings/me')
        .set(authHeader(asha.token));

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].status).toBe('booked');
      expect(res.body[0].workshop.title).toBe('Details Test');
    });

    it('requires login (401)', async () => {
      const res = await request(app).get('/api/bookings/me');

      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('cancels my booking and frees the seat', async () => {
      const workshop = await createWorkshop({ totalSeats: 3 });
      const booked = await bookSeat(asha.token, workshop._id);
      const bookingId = booked.body.booking._id;

      const res = await cancelBooking(asha.token, bookingId);

      expect(res.status).toBe(200);
      expect(res.body.booking.status).toBe('cancelled');
      expect(res.body.seatsLeft).toBe(3);

      const fresh = await Workshop.findById(workshop._id);
      expect(fresh.bookedSeats).toBe(0);
    });

    it("forbids cancelling another user's booking (403)", async () => {
      const workshop = await createWorkshop();
      const booked = await bookSeat(asha.token, workshop._id);
      const bookingId = booked.body.booking._id;

      const res = await cancelBooking(ravi.token, bookingId);

      expect(res.status).toBe(403);

      const stillBooked = await Booking.findById(bookingId);
      expect(stillBooked.status).toBe('booked');
      const fresh = await Workshop.findById(workshop._id);
      expect(fresh.bookedSeats).toBe(1);
    });

    it('rejects cancelling twice (409) and never lets seats go negative', async () => {
      const workshop = await createWorkshop();
      const booked = await bookSeat(asha.token, workshop._id);
      const bookingId = booked.body.booking._id;

      await cancelBooking(asha.token, bookingId);
      const second = await cancelBooking(asha.token, bookingId);

      expect(second.status).toBe(409);
      const fresh = await Workshop.findById(workshop._id);
      expect(fresh.bookedSeats).toBe(0);
    });

    it('returns 404 for an unknown booking id', async () => {
      const res = await cancelBooking(asha.token, '000000000000000000000000');

      expect(res.status).toBe(404);
    });

    it('lets the user book again after cancelling', async () => {
      const workshop = await createWorkshop();
      const booked = await bookSeat(asha.token, workshop._id);
      await cancelBooking(asha.token, booked.body.booking._id);

      const again = await bookSeat(asha.token, workshop._id);

      expect(again.status).toBe(201);
      const fresh = await Workshop.findById(workshop._id);
      expect(fresh.bookedSeats).toBe(1);
    });

    it('lets another user take a seat that was freed', async () => {
      const workshop = await createWorkshop({ totalSeats: 1 });
      const booked = await bookSeat(asha.token, workshop._id);
      const full = await bookSeat(ravi.token, workshop._id);
      expect(full.status).toBe(409);

      await cancelBooking(asha.token, booked.body.booking._id);
      const retry = await bookSeat(ravi.token, workshop._id);

      expect(retry.status).toBe(201);
    });
  });

  describe('Concurrency', () => {
    it('never overbooks: 10 users race for the last seat', async () => {
      const workshop = await createWorkshop({ totalSeats: 1 });
      const racers = await Promise.all(
        Array.from({ length: 10 }, () => createUserWithToken('user'))
      );

      const responses = await Promise.all(
        racers.map((r) => bookSeat(r.token, workshop._id))
      );
      const statuses = responses.map((r) => r.status);

      expect(statuses.filter((s) => s === 201)).toHaveLength(1);
      expect(statuses.filter((s) => s === 409)).toHaveLength(9);

      const fresh = await Workshop.findById(workshop._id);
      expect(fresh.bookedSeats).toBe(1);
      expect(
        await Booking.countDocuments({ workshop: workshop._id, status: 'booked' })
      ).toBe(1);
    });

    it('fills exactly totalSeats when 12 users race for 5 seats', async () => {
      const workshop = await createWorkshop({ totalSeats: 5 });
      const racers = await Promise.all(
        Array.from({ length: 12 }, () => createUserWithToken('user'))
      );

      const responses = await Promise.all(
        racers.map((r) => bookSeat(r.token, workshop._id))
      );
      const statuses = responses.map((r) => r.status);

      expect(statuses.filter((s) => s === 201)).toHaveLength(5);
      expect(statuses.filter((s) => s === 409)).toHaveLength(7);

      const fresh = await Workshop.findById(workshop._id);
      expect(fresh.bookedSeats).toBe(5);
      expect(
        await Booking.countDocuments({ workshop: workshop._id, status: 'booked' })
      ).toBe(5);
    });

    it('a double-click (5 parallel requests, same user) books only once', async () => {
      const workshop = await createWorkshop({ totalSeats: 10 });

      const responses = await Promise.all(
        Array.from({ length: 5 }, () => bookSeat(asha.token, workshop._id))
      );
      const statuses = responses.map((r) => r.status);

      expect(statuses.filter((s) => s === 201)).toHaveLength(1);
      expect(statuses.filter((s) => s === 409)).toHaveLength(4);

      const fresh = await Workshop.findById(workshop._id);
      expect(fresh.bookedSeats).toBe(1);
      expect(await Booking.countDocuments({ status: 'booked' })).toBe(1);
    });

    it('parallel cancels of one booking free the seat only once', async () => {
      const workshop = await createWorkshop({ totalSeats: 3 });
      await bookSeat(ravi.token, workshop._id);
      const booked = await bookSeat(asha.token, workshop._id);
      const bookingId = booked.body.booking._id;

      const responses = await Promise.all(
        Array.from({ length: 5 }, () => cancelBooking(asha.token, bookingId))
      );
      const statuses = responses.map((r) => r.status);

      expect(statuses.filter((s) => s === 200)).toHaveLength(1);
      expect(statuses.filter((s) => s === 409)).toHaveLength(4);

      const fresh = await Workshop.findById(workshop._id);
      expect(fresh.bookedSeats).toBe(1); // Ravi's booking still holds one seat
    });
  });
});