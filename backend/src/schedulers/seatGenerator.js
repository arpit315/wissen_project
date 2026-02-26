/**
 * seatGenerator.js
 * Cron job that generates 20 seats (10 reserved + 10 buffer) daily.
 * Runs at midnight IST (00:00) every weekday.
 *
 * Also supports manual trigger: node seatGenerator.js manual
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const cron = require('node-cron');
const pool = require('../config/db');
const { getScheduledBatch, formatDate, getUpcomingWorkingDays } = require('../utils/scheduleHelper');

async function generateSeatsForDate(date) {
    const dateStr = formatDate(date);
    const dayOfWeek = date.getDay();

    // Skip weekends
    if (dayOfWeek === 0 || dayOfWeek === 6) {
        console.log(`[SeatGen] Skipping weekend: ${dateStr}`);
        return;
    }

    // Check if seats already exist for this date
    const [existing] = await pool.query(
        'SELECT COUNT(*) as count FROM seats WHERE date = ?',
        [dateStr]
    );
    if (existing[0].count >= 20) {
        console.log(`[SeatGen] Seats already exist for ${dateStr}, skipping.`);
        return;
    }

    // Generate 10 reserved + 10 buffer seats
    const seatRows = [];
    for (let i = 0; i < 10; i++) seatRows.push([dateStr, 'reserved', 'available']);
    for (let i = 0; i < 10; i++) seatRows.push([dateStr, 'buffer', 'available']);

    await pool.query(
        'INSERT INTO seats (date, type, status) VALUES ?',
        [seatRows]
    );

    const scheduledBatch = getScheduledBatch(date);
    console.log(`[SeatGen] ✅ Generated 20 seats for ${dateStr} | Scheduled Batch: ${scheduledBatch}`);
}

async function generateUpcomingSeats(days = 7) {
    console.log(`[SeatGen] Generating seats for next ${days} working days...`);
    const workingDays = getUpcomingWorkingDays(days);
    for (const day of workingDays) {
        await generateSeatsForDate(day);
    }
    console.log('[SeatGen] Done.');
}

// Manual trigger
if (process.argv[2] === 'manual') {
    generateUpcomingSeats(14)
        .then(() => process.exit(0))
        .catch((err) => { console.error(err); process.exit(1); });
} else {
    // Schedule: midnight every day
    cron.schedule('0 0 * * *', async () => {
        console.log('[SeatGen] Running daily seat generation...');
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        await generateSeatsForDate(tomorrow);
    }, { timezone: 'Asia/Kolkata' });

    console.log('[SeatGen] Scheduler running. Seats generated every midnight IST.');
}

module.exports = { generateSeatsForDate, generateUpcomingSeats };
