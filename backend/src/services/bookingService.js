/**
 * bookingService.js
 * Core booking logic with concurrency-safe seat reservation using
 * MySQL transactions + SELECT FOR UPDATE.
 */

const pool = require('../config/db');
const {
    getScheduledBatch,
    isScheduledBatch,
    isBufferOpenForOtherBatch,
    formatDate,
} = require('../utils/scheduleHelper');

/**
 * Checks if a user can book a seat on a given date and returns
 * what type of seat they can book (reserved/buffer) or an error message.
 *
 * @param {Object} user - { id, batch_id }
 * @param {string} date - YYYY-MM-DD
 * @returns {{ canBook: boolean, seatType: string|null, message: string }}
 */
async function checkBookingEligibility(user, date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Past date check
    if (d < today) {
        return { canBook: false, seatType: null, message: 'Cannot book seats for past dates.' };
    }

    // Weekend check
    const dayOfWeek = d.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
        return { canBook: false, seatType: null, message: 'No office sessions on weekends.' };
    }

    // Already booked check
    const [existing] = await pool.query(
        'SELECT id FROM bookings WHERE user_id = ? AND date = ? AND status = "active"',
        [user.id, date]
    );
    if (existing.length > 0) {
        return { canBook: false, seatType: null, message: 'You already have a booking for this date.' };
    }

    const scheduledBatch = getScheduledBatch(date);
    if (!scheduledBatch) {
        return { canBook: false, seatType: null, message: 'No session scheduled for this date.' };
    }

    const userIsScheduled = scheduledBatch === user.batch_id;

    if (userIsScheduled) {
        // Scheduled batch can ONLY book reserved seats
        return { canBook: true, seatType: 'reserved', message: 'You are part of the scheduled batch. Reserved seat booking available.' };
    } else {
        // Non-scheduled batch: buffer only, 1 day before at 3PM+
        if (isBufferOpenForOtherBatch(date)) {
            return { canBook: true, seatType: 'buffer', message: 'Buffer seats are open for your batch.' };
        } else {
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const isTomorrow = d.getTime() === tomorrow.getTime();
            if (isTomorrow) {
                return {
                    canBook: false,
                    seatType: null,
                    message: 'Booking opens for other batch after 3:00 PM today.',
                };
            }
            return {
                canBook: false,
                seatType: null,
                message: 'Buffer seats for other batch open 1 day before at 3:00 PM.',
            };
        }
    }
}

/**
 * Books a seat for a user on a given date.
 * Uses a DB transaction with SELECT FOR UPDATE to prevent double-booking.
 *
 * @param {Object} user - { id, batch_id }
 * @param {string} date - YYYY-MM-DD
 * @returns {{ success: boolean, booking?: Object, message: string }}
 */
async function bookSeat(user, date) {
    const eligibility = await checkBookingEligibility(user, date);
    if (!eligibility.canBook) {
        return { success: false, message: eligibility.message };
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        let seat = null;

        if (eligibility.seatType === 'reserved') {
            // Scheduled batch: reserved seats ONLY
            const [reserved] = await conn.query(
                'SELECT id FROM seats WHERE date = ? AND type = "reserved" AND status = "available" LIMIT 1 FOR UPDATE',
                [date]
            );
            if (reserved.length > 0) seat = reserved[0];
        } else {
            // Non-scheduled batch: buffer seats ONLY
            const [buffer] = await conn.query(
                'SELECT id FROM seats WHERE date = ? AND type = "buffer" AND status = "available" LIMIT 1 FOR UPDATE',
                [date]
            );
            if (buffer.length > 0) seat = buffer[0];
        }

        if (!seat) {
            await conn.rollback();
            const noSeatMsg = eligibility.seatType === 'reserved'
                ? 'No reserved seats available for your batch today.'
                : 'No buffer seats available.';
            return { success: false, message: noSeatMsg };
        }

        // Mark seat as booked
        await conn.query('UPDATE seats SET status = "booked" WHERE id = ?', [seat.id]);

        // Create booking record
        const [result] = await conn.query(
            'INSERT INTO bookings (user_id, seat_id, date) VALUES (?, ?, ?)',
            [user.id, seat.id, date]
        );

        await conn.commit();

        const [booking] = await conn.query(
            `SELECT b.*, s.type as seat_type FROM bookings b
       JOIN seats s ON b.seat_id = s.id
       WHERE b.id = ?`,
            [result.insertId]
        );

        return { success: true, booking: booking[0], message: 'Seat booked successfully!' };
    } catch (err) {
        await conn.rollback();
        // Duplicate entry = user already booked this day
        if (err.code === 'ER_DUP_ENTRY') {
            return { success: false, message: 'You already have a booking for this date.' };
        }
        throw err;
    } finally {
        conn.release();
    }
}

/**
 * Cancels a booking. The seat is returned to the buffer pool.
 *
 * @param {number} bookingId
 * @param {number} userId
 * @returns {{ success: boolean, message: string }}
 */
async function cancelBooking(bookingId, userId) {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [rows] = await conn.query(
            'SELECT * FROM bookings WHERE id = ? AND user_id = ? AND status = "active" FOR UPDATE',
            [bookingId, userId]
        );

        if (rows.length === 0) {
            await conn.rollback();
            return { success: false, message: 'Booking not found or already cancelled.' };
        }

        const booking = rows[0];

        // Check if date is not in the past
        const bookingDate = new Date(booking.date);
        bookingDate.setHours(0, 0, 0, 0);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (bookingDate < today) {
            await conn.rollback();
            return { success: false, message: 'Cannot cancel past bookings.' };
        }

        // Cancel booking
        await conn.query(
            'UPDATE bookings SET status = "cancelled", cancelled_at = NOW() WHERE id = ?',
            [bookingId]
        );

        // Return seat to buffer pool
        await conn.query(
            'UPDATE seats SET status = "available", type = "buffer" WHERE id = ?',
            [booking.seat_id]
        );

        await conn.commit();
        return { success: true, message: 'Booking cancelled successfully.' };
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
}

module.exports = { checkBookingEligibility, bookSeat, cancelBooking };
