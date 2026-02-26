const express = require('express');
const router = express.Router();
const { register, login, getProfile } = require('../controllers/authController');
const { authMiddleware } = require('../middleware/auth');
const pool = require('../config/db');

router.post('/register', register);
router.post('/login', login);
router.get('/profile', authMiddleware, getProfile);

// Public endpoint — needed by Register page (no auth required)
router.get('/batches-squads', async (req, res) => {
    try {
        const [batches] = await pool.query('SELECT * FROM batches ORDER BY id');
        const [squads] = await pool.query('SELECT * FROM squads ORDER BY batch_id, id');
        res.json({ batches, squads });
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
});

module.exports = router;
