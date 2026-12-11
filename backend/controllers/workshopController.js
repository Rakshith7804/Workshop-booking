const Workshop = require('../models/Workshop');
const Booking = require('../models/Booking');
const asyncHandler = require('../utils/asyncHandler');

const createWorkshop = asyncHandler(async (req, res) => {
  const { title, description, date, totalSeats } = req.body;

  const workshop = await Workshop.create({ title, description, date, totalSeats });

  res.status(201).json(workshop);
});

const listWorkshops = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const filter = { date: { $gt: new Date() } };

  const [workshops, total] = await Promise.all([
    Workshop.find(filter)
      .sort({ date: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Workshop.countDocuments(filter),
  ]);

  // Which of these workshops has the current user booked?
  const myBookings = await Booking.find({
    user: req.user._id,
    status: 'booked',
    workshop: { $in: workshops.map((w) => w._id) },
  })
    .select('workshop')
    .lean();

  const bookedIds = new Set(myBookings.map((b) => b.workshop.toString()));

  const items = workshops.map((w) => ({
    _id: w._id,
    title: w.title,
    description: w.description,
    date: w.date,
    totalSeats: w.totalSeats,
    bookedSeats: w.bookedSeats,
    seatsLeft: w.totalSeats - w.bookedSeats,
    isBooked: bookedIds.has(w._id.toString()),
  }));

  res.status(200).json({
    items,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
});

module.exports = { createWorkshop, listWorkshops };