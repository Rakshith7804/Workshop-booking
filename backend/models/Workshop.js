const mongoose = require('mongoose');

const workshopSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    totalSeats: {
      type: Number,
      required: [true, 'Total seats is required'],
      min: [1, 'Total seats must be at least 1'],
      max: [500, 'Total seats cannot exceed 500'],
      validate: {
        validator: Number.isInteger,
        message: 'Total seats must be a whole number',
      },
    },
    bookedSeats: {
      type: Number,
      default: 0,
      min: [0, 'Booked seats cannot be negative'],
      validate: {
        validator: function (value) {
          return Number.isInteger(value) && value <= this.totalSeats;
        },
        message: 'Booked seats must be a whole number not above total seats',
      },
    },
  },
  { timestamps: true }
);

// Speeds up "upcoming workshops, sorted by date".
workshopSchema.index({ date: 1 });

module.exports = mongoose.model('Workshop', workshopSchema);