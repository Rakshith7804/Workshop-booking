const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const request = require('supertest');
const app = require('../app');
const connectDB = require('../config/db');
const User = require('../models/User');
const Workshop = require('../models/Workshop');
const Booking = require('../models/Booking');

const DAY = 24 * 60 * 60 * 1000;
const futureDate = (days = 7) => new Date(Date.now() + days * DAY);
const pastDate = (days = 7) => new Date(Date.now() - days * DAY);

let emailCounter = 0;

const setupDb = async () => {
  await connectDB();
  await Promise.all([User.init(), Workshop.init(), Booking.init()]);
};

// deleteMany keeps the collections and their indexes (dropDatabase would not).
const clearDb = async () => {
  await Promise.all([
    Booking.deleteMany({}),
    Workshop.deleteMany({}),
    User.deleteMany({}),
  ]);
};

const teardownDb = async () => {
  await mongoose.disconnect();
};

const createUser = async ({ role = 'user', password = 'Password@123', email } = {}) => {
  // Take the number BEFORE any await, so concurrent calls never share one.
  emailCounter += 1;
  const n = emailCounter;

  // Low bcrypt cost keeps tests fast.
  const passwordHash = await bcrypt.hash(password, 4);
  const user = await User.create({
    name: `Test ${role} ${n}`,
    email: email || `testuser${n}@example.com`,
    passwordHash,
    role,
  });
  return { user, password };
};

const loginAs = async (email, password) => {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.body.token;
};

// Creates a user, logs in through the real endpoint, returns both.
const createUserWithToken = async (role = 'user') => {
  const { user, password } = await createUser({ role });
  const token = await loginAs(user.email, password);
  return { user, token };
};

// Created through the model so tests can make past or full workshops,
// which the API (rightly) refuses to create.
const createWorkshop = (overrides = {}) =>
  Workshop.create({
    title: 'Test Workshop',
    description: 'Created by tests',
    date: futureDate(),
    totalSeats: 5,
    ...overrides,
  });

const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = {
  setupDb,
  clearDb,
  teardownDb,
  createUser,
  loginAs,
  createUserWithToken,
  createWorkshop,
  authHeader,
  futureDate,
  pastDate,
};