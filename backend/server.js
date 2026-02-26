
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./src/config/db');

// Routes
const authRoutes = require('./src/routes/auth');
const seatRoutes = require('./src/routes/seats');
const bookingRoutes = require('./src/routes/bookings');
const adminRoutes = require('./src/routes/admin');

// Scheduler (generates seeds daily at midnight)
require('./src/schedulers/seatGenerator');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/seats', seatRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Internal server error.' });
});

// Start server after DB connection check
async function startServer() {
    try {
        await pool.query('SELECT 1');
        console.log('✅ Database connected successfully.');
        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error('❌ Database connection failed:', err.message);
        process.exit(1);
    }
}

startServer();
