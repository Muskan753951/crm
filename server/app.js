const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');

// Custom Middleware and Route imports
const authRoutes = require('./routes/authRoutes');
const leadRoutes = require('./routes/leadRoutes');
const { errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// 1. Enable security headers using Helmet
app.use(helmet());

// 2. Configure Cross-Origin Resource Sharing (CORS)
const corsOptions = {
  origin: (origin, callback) => {
    // In production, enforce origin matches VITE client URL. Allow empty origins (like Postman or server-to-server calls)
    const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
    if (!origin || origin === allowedOrigin || process.env.NODE_ENV !== 'production') {
      callback(null, true);
    } else {
      callback(new Error('Rejected by security CORS policy'));
    }
  },
  credentials: true, // Enables reading of HttpOnly cookies
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};
app.use(cors(corsOptions));

// 3. Mount logging middleware in non-production environments
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// 4. Body parsing with strict payload size limits to protect against DDoS
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// 5. Parse HTTP cookie headers
app.use(cookieParser());

// 6. Sanitize database queries against MongoDB Operator Injection
app.use(mongoSanitize());

// 7. General API Rate Limiting to prevent brute-forcing
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: {
    success: false,
    message: 'Too many requests from this IP address. Please try again after 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Mount rate limiter to API routes
app.use('/api', generalLimiter);

// Specific rate limiters for high-value targets (Login, Submissions)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit login attempts to 10 per 15 minutes
  message: {
    success: false,
    message: 'Too many login attempts. Please try again after 15 minutes.'
  }
});
app.use('/api/auth/login', loginLimiter);

const leadSubmitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 15, // Limit to 15 leads per hour from one IP
  message: {
    success: false,
    message: 'Submission limit reached. To prevent spam, please try again in an hour.'
  }
});
app.use('/api/leads', (req, res, next) => {
  if (req.method === 'POST') {
    return leadSubmitLimiter(req, res, next);
  }
  next();
});

// 8. Bind endpoints
app.use('/api/auth', authRoutes);
app.use('/api/leads', leadRoutes);

// Catch-all route handler for unknown resources
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint '${req.originalUrl}' does not exist on this server.`
  });
});

// 9. Centralized Error Catcher Middleware
app.use(errorHandler);

module.exports = app;
