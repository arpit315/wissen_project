const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const register = async (req, res) => {
    try {
        const { name, email, password, batch_id, squad_id } = req.body;

        if (!name || !email || !password || !batch_id || !squad_id) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        // Validate squad belongs to batch
        const [squads] = await pool.query(
            'SELECT id FROM squads WHERE id = ? AND batch_id = ?',
            [squad_id, batch_id]
        );
        if (squads.length === 0) {
            return res.status(400).json({ message: 'Squad does not belong to the selected batch.' });
        }

        // Check duplicate email
        const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(409).json({ message: 'Email already registered.' });
        }

        const password_hash = await bcrypt.hash(password, 10);
        const [result] = await pool.query(
            'INSERT INTO users (name, email, password_hash, batch_id, squad_id) VALUES (?, ?, ?, ?, ?)',
            [name, email, password_hash, batch_id, squad_id]
        );

        const token = jwt.sign({ userId: result.insertId }, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN,
        });

        res.status(201).json({
            message: 'Registration successful.',
            token,
            user: { id: result.insertId, name, email, batch_id, squad_id, role: 'employee' },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error during registration.' });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required.' });
        }

        const [users] = await pool.query(
            `SELECT u.*, b.name as batch_name, s.name as squad_name
       FROM users u
       JOIN batches b ON u.batch_id = b.id
       JOIN squads s ON u.squad_id = s.id
       WHERE u.email = ?`,
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN,
        });

        res.json({
            message: 'Login successful.',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                batch_id: user.batch_id,
                batch_name: user.batch_name,
                squad_id: user.squad_id,
                squad_name: user.squad_name,
                role: user.role,
            },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error during login.' });
    }
};

const getProfile = async (req, res) => {
    try {
        const [users] = await pool.query(
            `SELECT u.id, u.name, u.email, u.batch_id, u.squad_id, u.role, u.created_at,
              b.name as batch_name, s.name as squad_name
       FROM users u
       JOIN batches b ON u.batch_id = b.id
       JOIN squads s ON u.squad_id = s.id
       WHERE u.id = ?`,
            [req.user.id]
        );
        res.json(users[0]);
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
};

module.exports = { register, login, getProfile };
