/**
 * seed.js — Mini LMS Database Seeder
 *
 * Connects to LOCAL MongoDB (127.0.0.1:27017), clears existing data,
 * and inserts 1 course + 5 modules.
 *
 * Run:  npm run seed
 *
 * After running, copy the printed Course ID into:
 *   frontend/.env  →  VITE_COURSE_ID=<id>
 */

// Load .env FIRST — before any other import that might read process.env
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const mongoose = require('mongoose');
const Course = require('../models/Course');
const Module = require('../models/Module');
const UserProgress = require('../models/UserProgress');

const SAMPLE_VIDEO_URL = 'https://www.w3schools.com/html/mov_bbb.mp4';

const modulesData = [
  {
    title: 'Closures',
    description:
      'Understand how JavaScript closures work, why they exist, and how to use them effectively in real-world code patterns.',
    videoUrl: SAMPLE_VIDEO_URL,
    order: 1,
    duration: 420,
  },
  {
    title: 'Promises',
    description:
      'Deep dive into the Promise API — construction, chaining, error handling, and the difference between rejection and throwing.',
    videoUrl: SAMPLE_VIDEO_URL,
    order: 2,
    duration: 540,
  },
  {
    title: 'Async / Await',
    description:
      'Master the async/await syntax built on top of Promises. Learn error handling, parallel execution, and common pitfalls.',
    videoUrl: SAMPLE_VIDEO_URL,
    order: 3,
    duration: 600,
  },
  {
    title: 'Event Loop',
    description:
      'Demystify the JavaScript event loop, call stack, task queue, and microtask queue. Essential for writing non-blocking code.',
    videoUrl: SAMPLE_VIDEO_URL,
    order: 4,
    duration: 480,
  },
  {
    title: 'Node.js Basics',
    description:
      'Explore the Node.js runtime — modules, the fs/path APIs, environment variables, and how the event-driven model works server-side.',
    videoUrl: SAMPLE_VIDEO_URL,
    order: 5,
    duration: 660,
  },
  {
    title: 'JavaScript ES6+',
    description:
      'Learn modern JavaScript syntax including arrow functions, destructuring, spread operators, and template literals.',
    videoUrl: SAMPLE_VIDEO_URL,
    order: 6,
    duration: 720,
  },
  {
    title: 'DOM Manipulation',
    description:
      'Understand how to dynamically interact with the DOM using JavaScript events, selectors, and updates.',
    videoUrl: SAMPLE_VIDEO_URL,
    order: 7,
    duration: 840,
  },
  {
    title: 'Express.js Fundamentals',
    description:
      'Explore Express.js routing, middleware, REST APIs, and backend architecture basics.',
    videoUrl: SAMPLE_VIDEO_URL,
    order: 8,
    duration: 960,
  },
];

const seedDatabase = async () => {
  // ── Validate env before connecting ──────────────────────────────────────────
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('❌ MONGO_URI is not defined in backend/.env');
    process.exit(1);
  }

  console.log(`\n🔌 Connecting to: ${uri}`);

  try {
    // ── Connect to local MongoDB ───────────────────────────────────────────────
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000, // Fail quickly if MongoDB isn't running
    });
    console.log('✅ Connected to local MongoDB\n');

    // ── Clear existing collections (idempotent seed) ───────────────────────────
    await UserProgress.deleteMany({});
    await Module.deleteMany({});
    await Course.deleteMany({});
    console.log('🧹 Cleared existing collections: courses, modules, userprogresses');

    // ── Insert modules ─────────────────────────────────────────────────────────
    const modules = await Module.insertMany(modulesData);
    console.log(`📦 Inserted ${modules.length} modules:`);
    modules.forEach((m) => console.log(`   ${m.order}. ${m.title}`));

    // ── Insert course referencing the new module IDs ───────────────────────────
    const course = await Course.create({
      title: 'Advanced JavaScript',
      description:
        'A comprehensive course covering advanced JavaScript concepts essential for modern web development. ' +
        'From closures and the event loop to async patterns and the Node.js runtime.',
      modules: modules.map((m) => m._id),
    });

    console.log(`\n🎓 Created course: "${course.title}"`);
    console.log(`   Course ID: ${course._id}`);
    console.log('\n─────────────────────────────────────────────');
    console.log('📋 Next step — add this to frontend/.env:');
    console.log('');
    console.log(`   VITE_COURSE_ID=${course._id}`);
    console.log('─────────────────────────────────────────────\n');

    // ── Disconnect and exit cleanly ────────────────────────────────────────────
    await mongoose.disconnect();
    console.log('✅ Seeding complete. Database disconnected.\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding failed:', error.message);

    // Give a helpful hint for the most common failure mode on Windows
    if (error.message.includes('ECONNREFUSED') || error.message.includes('timed out')) {
      console.error('');
      console.error('   MongoDB does not appear to be running. Start it with:');
      console.error('   Option A (Windows Service):  net start MongoDB');
      console.error('   Option B (manual):           mongod --dbpath "C:\\data\\db"');
      console.error('');
    }

    await mongoose.disconnect().catch(() => {}); // best-effort disconnect
    process.exit(1);
  }
};

seedDatabase();
