const express = require('express');
const router = express.Router();
const { createBooking, deleteBooking, getMyBookings, getEligibility } = require('../controllers/bookingController');
const { authMiddleware } = require('../middleware/auth');

router.get('/my', authMiddleware, getMyBookings);
router.get('/eligibility', authMiddleware, getEligibility);
router.post('/', authMiddleware, createBooking);
router.delete('/:id', authMiddleware, deleteBooking);

module.exports = router;
