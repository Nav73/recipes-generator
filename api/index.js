// Vercel serverless function entry point
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('../config/db');
const errorHandler = require('../middleware/errorHandler');

const authRoutes = require('../routes/auth');
const recipeRoutes = require('../routes/recipes');
const userRoutes = require('../routes/users');
const recognitionRoutes = require('../routes/recognition');

const app = express();

// Connect to MongoDB (will be cached in serverless environment)
connectDB();

// Middleware
app.use(helmet({
  contentSecurityPolicy: false, // Allow inline scripts for Vercel
}));
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('dev'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/users', userRoutes);
app.use('/api/recognize', recognitionRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use(errorHandler);

// Export for Vercel serverless
module.exports = app;

