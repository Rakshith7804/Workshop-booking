const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    workshop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workshop',
      required: true,
    },
    status: {
      type: String,
      enum: ['booked', 'cancelled'],
      default: 'booked',
    },
  },
  { timestamps: true }
);

// One ACTIVE booking per user per workshop.
// Cancelled bookings are ignored, so a user may rebook after cancelling.
bookingSchema.index(
  { user: 1, workshop: 1 },
  { unique: true, partialFilterExpression: { status: 'booked' } }
);

// Speeds up "my bookings, newest first".
bookingSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Booking', bookingSchema);