/**
 * scheduleHelper.js
 * Core scheduling algorithm for batch rotation logic.
 *
 * Schedule:
 *   Week 1: Batch 1 → Mon/Tue/Wed | Batch 2 → Thu/Fri
 *   Week 2: Batch 1 → Thu/Fri     | Batch 2 → Mon/Tue/Wed
 *   (alternates every 2 weeks from epoch)
 */

require('dotenv').config();

const EPOCH = new Date(process.env.SCHEDULE_EPOCH || '2026-02-23');
EPOCH.setHours(0, 0, 0, 0);

const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;

/**
 * Returns the 0-indexed week cycle (0 = Week 1, 1 = Week 2)
 * for a given date.
 */
function getCycleWeek(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const diffMs = d - EPOCH;
    if (diffMs < 0) return null; // before epoch
    const weeksSinceEpoch = Math.floor(diffMs / MS_PER_WEEK);
    return weeksSinceEpoch % 2; // 0 or 1
}

/**
 * Returns day-of-week: 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
 */
function getDayOfWeek(date) {
    return new Date(date).getDay();
}

/**
 * Returns the scheduled batch id (1 or 2) for a given date,
 * or null if it's a weekend or before the epoch.
 */
function getScheduledBatch(date) {
    const day = getDayOfWeek(date);
    // Weekend
    if (day === 0 || day === 6) return null;

    const cycleWeek = getCycleWeek(date);
    if (cycleWeek === null) return null;

    // Mon=1, Tue=2, Wed=3, Thu=4, Fri=5
    if (cycleWeek === 0) {
        // Week 1: Batch1=Mon-Wed, Batch2=Thu-Fri
        if (day >= 1 && day <= 3) return 1;
        if (day >= 4 && day <= 5) return 2;
    } else {
        // Week 2: Batch1=Thu-Fri, Batch2=Mon-Wed
        if (day >= 1 && day <= 3) return 2;
        if (day >= 4 && day <= 5) return 1;
    }
    return null;
}

/**
 * Returns true if a user's batch is the scheduled batch for the given date.
 */
function isScheduledBatch(userBatchId, date) {
    return getScheduledBatch(date) === userBatchId;
}

/**
 * Returns true if buffer seats are open for non-scheduled batch members.
 * Rule: exactly 1 day before the session, at or after 15:00.
 */
function isBufferOpenForOtherBatch(targetDate) {
    const now = new Date();
    const target = new Date(targetDate);
    target.setHours(0, 0, 0, 0);

    const tomorrow = new Date(now);
    tomorrow.setHours(0, 0, 0, 0);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const sameDay = target.getTime() === tomorrow.getTime();
    const afterThreePM = now.getHours() >= 15;

    return sameDay && afterThreePM;
}

/**
 * Returns the next N working (Mon–Fri) dates from today inclusive.
 */
function getUpcomingWorkingDays(n = 14) {
    const days = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let current = new Date(today);

    while (days.length < n) {
        const day = current.getDay();
        if (day !== 0 && day !== 6) {
            days.push(new Date(current));
        }
        current.setDate(current.getDate() + 1);
    }
    return days;
}

/**
 * Format date as YYYY-MM-DD string
 */
function formatDate(date) {
    const d = new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

module.exports = {
    getScheduledBatch,
    isScheduledBatch,
    isBufferOpenForOtherBatch,
    getUpcomingWorkingDays,
    formatDate,
};
