import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import crypto from 'crypto';
import connectDB from './config/db.js';
import quizRoutes from './routes/quizRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { protect } from './middleware/authMiddleware.js';

// Load environment variables
dotenv.config();

// Ensure process-wide JWT_SECRET consistency
if (!process.env.JWT_SECRET) {
  console.warn("WARNING: JWT_SECRET environment variable is missing. Generating process-wide ephemeral secret key.");
  process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
}

// Connect to Database
connectDB();

const app = express();

// Security Middlewares
app.use(helmet());
app.use(cookieParser());

// Configure strict CORS options
const allowedOrigins = [
  process.env.FRONTEND_URL ? process.env.FRONTEND_URL.replace(/\/$/, '') : null,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174'
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, postman, or local scripts)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// Body parser - limit payload size to prevent DoS
app.use(express.json({ limit: '10kb' }));

// Rate Limiting to protect AI generation endpoint from abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // Limit each IP to 50 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/quiz', protect, quizRoutes);

// Root health check route
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Quiz Application API is running securely' });
});

// Global 404 Route
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error handling middleware (generic error messages to user as per secure coding guidelines)
app.use((err, req, res, next) => {
  console.error('Error Stack:', err.stack);
  res.status(500).json({ error: 'An internal server error occurred.' });
});

const PORT = process.env.PORT || 5000;
const HOST = process.env.NODE_ENV === 'production' || process.env.RENDER ? '0.0.0.0' : '127.0.0.1';

app.listen(PORT, HOST, () => {
  console.log(`Server running securely in ${process.env.NODE_ENV || 'development'} mode on http://${HOST}:${PORT}`);
});
