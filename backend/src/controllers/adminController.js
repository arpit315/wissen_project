const pool = require('../config/db');
const { getUpcomingWorkingDays, getScheduledBatch, formatDate } = require('../utils/scheduleHelper');

/**
 * GET /api/admin/analytics
 */
const getAnalytics = async (req, res) => {
    try {
        // Total bookings per day (last 30 days)
        const [dailyBookings] = await pool.query(
            `SELECT DATE(date) as date, COUNT(*) as total_bookings
       FROM bookings WHERE status = 'active' AND date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       GROUP BY DATE(date) ORDER BY date ASC`
        );

        // Utilization by batch
        const [batchStats] = await pool.query(
            `SELECT u.batch_id, b.name as batch_name, COUNT(bk.id) as bookings
       FROM bookings bk
       JOIN users u ON bk.user_id = u.id
       JOIN batches b ON u.batch_id = b.id
       WHERE bk.status = 'active' AND bk.date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       GROUP BY u.batch_id, b.name`
        );

        // Seat utilization overall
        const [seatStats] = await pool.query(
            `SELECT
         COUNT(*) as total_seats,
         SUM(CASE WHEN status='booked' THEN 1 ELSE 0 END) as booked_seats,
         SUM(CASE WHEN status='available' THEN 1 ELSE 0 END) as available_seats
       FROM seats WHERE date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)`
        );

        // Cancellation stats
        const [cancelStats] = await pool.query(
            `SELECT COUNT(*) as total_cancellations
       FROM bookings WHERE status = 'cancelled' AND date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)`
        );

        // Top booking users
        const [topUsers] = await pool.query(
            `SELECT u.name, u.email, b.name as batch_name, s.name as squad_name, COUNT(bk.id) as bookings
       FROM bookings bk
       JOIN users u ON bk.user_id = u.id
       JOIN batches b ON u.batch_id = b.id
       JOIN squads s ON u.squad_id = s.id
       WHERE bk.status = 'active' AND bk.date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       GROUP BY u.id ORDER BY bookings DESC LIMIT 10`
        );

        // Squad-level attendance
        const [squadStats] = await pool.query(
            `SELECT s.name as squad_name, b.name as batch_name, COUNT(bk.id) as bookings
       FROM bookings bk
       JOIN users u ON bk.user_id = u.id
       JOIN squads s ON u.squad_id = s.id
       JOIN batches b ON u.batch_id = b.id
       WHERE bk.status = 'active' AND bk.date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       GROUP BY s.id, s.name, b.name ORDER BY bookings DESC`
        );

        const utilization =
            seatStats[0].total_seats > 0
                ? Math.round((seatStats[0].booked_seats / seatStats[0].total_seats) * 100)
                : 0;

        res.json({
            dailyBookings,
            batchStats,
            seatStats: { ...seatStats[0], utilization_percent: utilization },
            cancelStats: cancelStats[0],
            topUsers,
            squadStats,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching analytics.' });
    }
};

/**
 * GET /api/admin/users
 */
const getAllUsers = async (req, res) => {
    try {
        const [users] = await pool.query(
            `SELECT u.id, u.name, u.email, u.role, u.created_at,
              b.name as batch_name, b.id as batch_id,
              s.name as squad_name, s.id as squad_id,
              (SELECT COUNT(*) FROM bookings WHERE user_id=u.id AND status='active') as active_bookings,
              (SELECT COUNT(*) FROM bookings WHERE user_id=u.id) as total_bookings
       FROM users u
       JOIN batches b ON u.batch_id = b.id
       JOIN squads s ON u.squad_id = s.id
       ORDER BY b.id, s.id, u.name`
        );
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
};

/**
 * GET /api/admin/bookings?date=YYYY-MM-DD
 */
const getBookingsByDate = async (req, res) => {
    try {
        const date = req.query.date || formatDate(new Date());
        const [bookings] = await pool.query(
            `SELECT bk.id, bk.booked_at, bk.status,
              u.name as user_name, u.email,
              b.name as batch_name, sq.name as squad_name,
              s.type as seat_type, s.id as seat_id
       FROM bookings bk
       JOIN users u ON bk.user_id = u.id
       JOIN batches b ON u.batch_id = b.id
       JOIN squads sq ON u.squad_id = sq.id
       JOIN seats s ON bk.seat_id = s.id
       WHERE bk.date = ?
       ORDER BY bk.booked_at ASC`,
            [date]
        );
        res.json({ date, bookings });
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
};

/**
 * GET /api/admin/batches-squads
 */
const getBatchesAndSquads = async (req, res) => {
    try {
        const [batches] = await pool.query('SELECT * FROM batches');
        const [squads] = await pool.query('SELECT * FROM squads ORDER BY batch_id, id');
        res.json({ batches, squads });
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
};

module.exports = { getAnalytics, getAllUsers, getBookingsByDate, getBatchesAndSquads };
