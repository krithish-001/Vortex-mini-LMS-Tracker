const mongoose = require('mongoose');

/**
 * connectDB — connects Mongoose to the local MongoDB instance.
 *
 * Key decisions:
 * - URI comes from MONGO_URI env var (set to mongodb://127.0.0.1:27017/mini-lms)
 * - 127.0.0.1 is used instead of 'localhost' to force IPv4 on Windows;
 *   'localhost' can resolve to ::1 (IPv6) causing ECONNREFUSED.
 * - process.exit(1) on failure prevents the server from starting in a
 *   broken state without a database.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // These options ensure clean, predictable behavior with local MongoDB
      serverSelectionTimeoutMS: 5000,  // Fail fast if MongoDB is not running
      socketTimeoutMS: 45000,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}:${conn.connection.port}`);
    console.log(`📂 Database: ${conn.connection.name}`);
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.error('');
    console.error('   Troubleshooting tips:');
    console.error('   1. Make sure MongoDB is running:  net start MongoDB');
    console.error('   2. Or start manually:             mongod --dbpath "C:\\data\\db"');
    console.error('   3. Verify the URI in backend/.env: MONGO_URI=mongodb://127.0.0.1:27017/mini-lms');
    console.error('');
    process.exit(1);
  }
};

module.exports = connectDB;
