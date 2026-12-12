require('dotenv').config({ quiet: true });

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-secret';

const testUri = process.env.MONGODB_URI_TEST;

if (!testUri) {
  throw new Error(
    'MONGODB_URI_TEST is not defined. Add it to backend/.env (use a separate database).'
  );
}

const dbName = new URL(testUri).pathname.replace('/', '');

if (!dbName.endsWith('-test')) {
  throw new Error(
    `Refusing to run tests: database "${dbName}" must end with "-test".`
  );
}

// config/db.js reads MONGODB_URI, so the app now connects to the test database.
process.env.MONGODB_URI = testUri;