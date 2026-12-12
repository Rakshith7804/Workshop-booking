const Workshop = require('../models/Workshop');
const Booking = require('../models/Booking');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const runInTransaction = require('../utils/runInTransaction');

const bookWorkshop = asyncHandler(async (req, res) => {
  const workshopId = req.params.id;
  const userId = req.user._id;

  let result;
  try {
    result = await runInTransaction(async (session) => {
      // Step 1: atomically claim one seat, only if the workshop
      // exists, is in the future, and still has a free seat.
      const workshop = await Workshop.findOneAndUpdate(
        {
          _id: workshopId,
          date: { $gt: new Date() },
          $expr: { $lt: ['$bookedSeats', '$totalSeats'] },
        },
        { $inc: { bookedSeats: 1 } },
        { returnDocument: 'after', session }
      );

      // Step 2: if nothing matched, work out why, to return the right error.
      if (!workshop) {
        const existing = await Workshop.findById(workshopId).session(session);
        if (!existing) {
          throw new AppError('Workshop not found', 404);
        }
        if (existing.date <= new Date()) {
          throw new AppError('This workshop has already taken place', 400);
        }
        throw new AppError('Workshop is fully booked', 409);
      }

      // Step 3: create the booking. The partial unique index rejects a
      // second active booking by the same user (error 11000).
      const [booking] = await Booking.create(
        [{ user: userId, workshop: workshopId }],
        { session }
      );

      return { booking, seatsLeft: workshop.totalSeats - workshop.bookedSeats };
    });
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('You have already booked this workshop', 409);
    }
    throw error;
  }

  res.status(201).json(result);
});

const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate('workshop', 'title description date totalSeats bookedSeats')
    .lean();

  res.status(200).json(bookings);
});

const cancelBooking = asyncHandler(async (req, res) => {
  const bookingId = req.params.id;
  const userId = req.user._id;

  const result = await runInTransaction(async (session) => {
    // Step 1: flip booked -> cancelled, only if it is mine AND still active.
    const booking = await Booking.findOneAndUpdate(
      { _id: bookingId, user: userId, status: 'booked' },
      { $set: { status: 'cancelled' } },
      { returnDocument: 'after', session }
    );

    // Step 2: if nothing matched, explain why.
    if (!booking) {
      const existing = await Booking.findById(bookingId).session(session);
      if (!existing) {
        throw new AppError('Booking not found', 404);
      }
      if (!existing.user.equals(userId)) {
        throw new AppError('You can only cancel your own bookings', 403);
      }
      throw new AppError('Booking is already cancelled', 409);
    }

    // Step 3: free the seat.
    const workshop = await Workshop.findOneAndUpdate(
      { _id: booking.workshop, bookedSeats: { $gt: 0 } },
      { $inc: { bookedSeats: -1 } },
      { returnDocument: 'after', session }
    );

    if (!workshop) {
      throw new Error('Seat count inconsistency while cancelling');
    }

    return { booking, seatsLeft: workshop.totalSeats - workshop.bookedSeats };
  });

  res.status(200).json(result);
});

module.exports = { bookWorkshop, getMyBookings, cancelBooking };