const express = require('express');
const router = express.Router();
const { getAnalytics, getAllUsers, getBookingsByDate, getBatchesAndSquads } = require('../controllers/adminController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.use(authMiddleware, adminMiddleware);

router.get('/analytics', getAnalytics);
router.get('/users', getAllUsers);
router.get('/bookings', getBookingsByDate);
router.get('/batches-squads', getBatchesAndSquads);

module.exports = router;
