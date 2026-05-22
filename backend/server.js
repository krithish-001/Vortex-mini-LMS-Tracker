require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');

const connectDB = require('./config/db');
const courseRoutes = require('./routes/courseRoutes');
const progressRoutes = require('./routes/progressRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Secure app with Helmet headers
app.use(helmet());


// ─── Security — Rate Limiting ─────────────────────────────────────────────────
// Prevents brute-force / DoS on API routes.
// Allows 200 requests per 15-minute window per IP.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,   // Return rate limit info in RateLimit-* headers
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

// ─── Middleware ───────────────────────────────────────────────────────────────

// HTTP request logger — 'dev' format in development, 'combined' in production
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.use(
  cors({
    // Scope CORS to the known frontend origin; falls back to '*' for local dev
    origin: process.env.CLIENT_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  })
);

// Limit request body to 10kb to prevent payload attacks
app.use(express.json({ limit: '10kb' }));

// Apply rate limiter to all /api routes
app.use('/api', apiLimiter);

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/courses', courseRoutes);
app.use('/api/progress', progressRoutes);

// Health check — used by Docker healthchecks and uptime monitors
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Mini LMS API is running',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// 404 handler — catches requests that matched no route
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// ─── Centralized Error Handler (must be last) ─────────────────────────────────
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────────────────────
// DB connection is awaited so the server only starts accepting requests
// after MongoDB is confirmed ready. connectDB() calls process.exit(1) on failure.
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, '0.0.0.0', () => {
    console.log('');
    console.log(`🚀 Server      : http://localhost:${PORT}`);
    console.log(`🌍 Environment : ${process.env.NODE_ENV}`);
    console.log(`🗄️  Database    : ${process.env.MONGO_URI}`);
    console.log('');
  });
};

startServer();
