const express = require('express');
const router = express.Router();
const { getSeatAvailability, getCalendarView } = require('../controllers/seatsController');
const { authMiddleware } = require('../middleware/auth');

router.get('/availability', authMiddleware, getSeatAvailability);
router.get('/calendar', authMiddleware, getCalendarView);

module.exports = router;
