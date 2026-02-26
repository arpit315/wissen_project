const { bookSeat, cancelBooking, checkBookingEligibility } = require('../services/bookingService');
const pool = require('../config/db');
const { formatDate } = require('../utils/scheduleHelper');

/**
 * POST /api/bookings
 */
const createBooking = async (req, res) => {
    try {
        const { date } = req.body;
        if (!date) return res.status(400).json({ message: 'Date is required.' });

        const result = await bookSeat(req.user, date);
        if (!result.success) {
            return res.status(409).json({ message: result.message });
        }
        res.status(201).json({ message: result.message, booking: result.booking });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error while booking.' });
    }
};

/**
 * DELETE /api/bookings/:id
 */
const deleteBooking = async (req, res) => {
    try {
        const bookingId = parseInt(req.params.id);
        const result = await cancelBooking(bookingId, req.user.id);
        if (!result.success) {
            return res.status(400).json({ message: result.message });
        }
        res.json({ message: result.message });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error while cancelling.' });
    }
};

/**
 * GET /api/bookings/my
 */
const getMyBookings = async (req, res) => {
    try {
        const [bookings] = await pool.query(
            `SELECT b.id, b.date, b.booked_at, b.status, b.cancelled_at,
              s.type as seat_type, s.id as seat_id
       FROM bookings b
       JOIN seats s ON b.seat_id = s.id
       WHERE b.user_id = ?
       ORDER BY b.date DESC
       LIMIT 50`,
            [req.user.id]
        );
        res.json(bookings);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error.' });
    }
};

/**
 * GET /api/bookings/eligibility?date=YYYY-MM-DD
 */
const getEligibility = async (req, res) => {
    try {
        const date = req.query.date || formatDate(new Date());
        const result = await checkBookingEligibility(req.user, date);
        res.json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error.' });
    }
};

module.exports = { createBooking, deleteBooking, getMyBookings, getEligibility };
