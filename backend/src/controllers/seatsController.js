const pool = require('../config/db');
const {
    getScheduledBatch,
    isBufferOpenForOtherBatch,
    getUpcomingWorkingDays,
    formatDate,
} = require('../utils/scheduleHelper');

/**
 * GET /api/seats/availability?date=YYYY-MM-DD
 * Returns seat counts and user booking status for a given date.
 */
const getSeatAvailability = async (req, res) => {
    try {
        const date = req.query.date || formatDate(new Date());
        const userId = req.user.id;
        const userBatchId = req.user.batch_id;

        const scheduledBatch = getScheduledBatch(date);
        const isUserScheduled = scheduledBatch === userBatchId;
        const bufferOpenForOther = isBufferOpenForOtherBatch(date);

        // Seat counts
        const [seats] = await pool.query(
            `SELECT type, status, COUNT(*) as count
       FROM seats WHERE date = ?
       GROUP BY type, status`,
            [date]
        );

        const availability = {
            reserved: { available: 0, booked: 0 },
            buffer: { available: 0, booked: 0 },
        };

        seats.forEach((row) => {
            availability[row.type][row.status] = Number(row.count);
        });

        // User's booking for this date
        const [userBooking] = await pool.query(
            `SELECT b.id as booking_id, b.date, b.booked_at, b.status,
              s.type as seat_type, s.id as seat_id
       FROM bookings b JOIN seats s ON b.seat_id = s.id
       WHERE b.user_id = ? AND b.date = ? AND b.status = "active"`,
            [userId, date]
        );

        // Determine booking eligibility
        const day = new Date(date).getDay();
        const isWeekend = day === 0 || day === 6;

        let canBook = false;
        let bookingMessage = '';

        if (isWeekend) {
            bookingMessage = 'No sessions on weekends.';
        } else if (!scheduledBatch) {
            bookingMessage = 'No session scheduled for this date.';
        } else if (userBooking.length > 0) {
            bookingMessage = 'You already have a booking for this date.';
        } else if (isUserScheduled) {
            // Scheduled batch: can ONLY book reserved seats
            canBook = availability.reserved.available > 0;
            bookingMessage = canBook
                ? 'You can book a reserved seat (scheduled batch).'
                : 'No reserved seats available for your batch.';
        } else {
            if (bufferOpenForOther && availability.buffer.available > 0) {
                canBook = true;
                bookingMessage = 'Buffer seats are open for your batch.';
            } else if (bufferOpenForOther && availability.buffer.available === 0) {
                bookingMessage = 'All buffer seats are taken.';
            } else {
                const tomorrow = new Date();
                tomorrow.setHours(0, 0, 0, 0);
                tomorrow.setDate(tomorrow.getDate() + 1);
                const target = new Date(date);
                target.setHours(0, 0, 0, 0);
                if (target.getTime() === tomorrow.getTime()) {
                    bookingMessage = 'Booking opens for other batch after 3:00 PM today.';
                } else {
                    bookingMessage = 'Buffer seats for other batch open 1 day before at 3:00 PM.';
                }
            }
        }

        res.json({
            date,
            scheduledBatch,
            userBatchId,
            isUserScheduled,
            availability,
            totalSeats: 20,
            totalAvailable: availability.reserved.available + availability.buffer.available,
            userBooking: userBooking[0] || null,
            canBook,
            bookingMessage,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching availability.' });
    }
};

/**
 * GET /api/seats/calendar?weeks=2
 * Returns a calendar view with availability for upcoming working days.
 */
const getCalendarView = async (req, res) => {
    try {
        const weeks = parseInt(req.query.weeks || '2');
        const days = getUpcomingWorkingDays(weeks * 5);
        const userId = req.user.id;
        const userBatchId = req.user.batch_id;

        const dateStrings = days.map(formatDate);

        const [seats] = await pool.query(
            `SELECT date, type, status, COUNT(*) as count
       FROM seats WHERE date IN (?)
       GROUP BY date, type, status`,
            [dateStrings]
        );

        const [bookings] = await pool.query(
            `SELECT date FROM bookings WHERE user_id = ? AND date IN (?) AND status = "active"`,
            [userId, dateStrings]
        );

        const bookedDates = new Set(bookings.map((b) => formatDate(new Date(b.date))));

        const availMap = {};
        seats.forEach((row) => {
            const d = formatDate(new Date(row.date));
            if (!availMap[d]) availMap[d] = { reserved: { available: 0, booked: 0 }, buffer: { available: 0, booked: 0 } };
            availMap[d][row.type][row.status] = Number(row.count);
        });

        const calendar = dateStrings.map((date) => {
            const scheduledBatch = getScheduledBatch(date);
            const isUserScheduled = scheduledBatch === userBatchId;
            const avail = availMap[date] || { reserved: { available: 0, booked: 0 }, buffer: { available: 0, booked: 0 } };
            const bufferOpen = isBufferOpenForOtherBatch(date);

            let status = 'not-scheduled';
            if (isUserScheduled) status = 'scheduled';
            else if (!isUserScheduled && bufferOpen && avail.buffer.available > 0) status = 'buffer-open';
            else if (!isUserScheduled) status = 'buffer-pending';

            return {
                date,
                scheduledBatch,
                isUserScheduled,
                isBooked: bookedDates.has(date),
                availability: avail,
                status,
                bufferOpen: !isUserScheduled ? bufferOpen : null,
            };
        });

        res.json({ calendar, userBatchId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching calendar.' });
    }
};

module.exports = { getSeatAvailability, getCalendarView };
