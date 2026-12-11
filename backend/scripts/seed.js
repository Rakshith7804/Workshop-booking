require('dotenv').config();

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Workshop = require('../models/Workshop');

const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

const users = [
  { name: 'Admin', email: 'admin@example.com', password: 'Admin@123', role: 'admin' },
  { name: 'Asha', email: 'asha@example.com', password: 'User@123', role: 'user' },
  { name: 'Ravi', email: 'ravi@example.com', password: 'User@123', role: 'user' },
];

const workshops = [
  {
    title: 'Intro to React',
    description: 'Components, props, state and hooks for beginners.',
    date: daysFromNow(7),
    totalSeats: 30,
  },
  {
    title: 'Node.js and Express Masterclass',
    description: 'Build and secure a REST API from scratch.',
    date: daysFromNow(14),
    totalSeats: 20,
  },
  {
    title: 'MongoDB Data Modeling',
    description: 'Small group session. Only two seats available.',
    date: daysFromNow(21),
    totalSeats: 2,
  },
];

const seed = async () => {
  try {
    await connectDB();

    for (const u of users) {
      const passwordHash = await bcrypt.hash(u.password, 10);
      const result = await User.updateOne(
        { email: u.email },
        { $setOnInsert: { name: u.name, passwordHash, role: u.role } },
        { upsert: true }
      );
      console.log(`${result.upsertedCount ? 'Created' : 'Exists '} user: ${u.email}`);
    }

    for (const w of workshops) {
      const result = await Workshop.updateOne(
        { title: w.title },
        {
          $setOnInsert: {
            description: w.description,
            date: w.date,
            totalSeats: w.totalSeats,
            bookedSeats: 0,
          },
        },
        { upsert: true }
      );
      console.log(`${result.upsertedCount ? 'Created' : 'Exists '} workshop: ${w.title}`);
    }

    console.log('Seeding finished');
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();