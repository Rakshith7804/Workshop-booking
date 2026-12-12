require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');
const User = require('./models/User');
const Workshop = require('./models/Workshop');
const Booking = require('./models/Booking');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not defined. Check your .env file.');
    }

    await connectDB();
    await Promise.all([User.init(), Workshop.init(), Booking.init()]);
    console.log('Models and indexes are ready');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();