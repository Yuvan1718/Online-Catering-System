// backend/src/controllers/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const SECRET = process.env.JWT_SECRET || 'dev_secret';
const EXPIRES ='1h';

// ================= LOGIN =================
exports.login = async (req, res, next) => {
  try {
    let { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // ✅ Normalize email (IMPORTANT FIX)
    email = email.toLowerCase().trim();

    // ✅ Get user
    const { rows } = await pool.query(
      'SELECT * FROM admin_users WHERE email=$1',
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = rows[0];

    // ✅ EXTRA SAFETY CHECK (VERY IMPORTANT)
    if (!user.password_hash) {
      return res.status(500).json({ error: 'Password not set properly in DB' });
    }

    // ✅ Compare password
    const valid = await bcrypt.compare(password, user.password_hash);

    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // ✅ Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, is_admin: user.is_admin },
      SECRET,
      { expiresIn: EXPIRES }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isadmin: user.is_admin
      }
    });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    next(err);
  }
};

exports.customerRegister = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, password required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // check if already exists
    const { rows: existing } = await pool.query(
      'SELECT id FROM customers WHERE email=$1',
      [email.toLowerCase()]
    );

    if (existing.length > 0) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // hash password
    const hash = await bcrypt.hash(password, 10);

    // insert user
    const { rows } = await pool.query(
      `INSERT INTO customers (name, email, password_hash, phone)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, phone`,
      [name, email.toLowerCase(), hash, phone || null]
    );

    const user = rows[0];

    // generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, type: 'customer' },
      SECRET,
      { expiresIn: EXPIRES }
    );

    res.status(201).json({
      message: 'Customer registered successfully',
      token,
      user
    });

  } catch (err) {
    console.error("CUSTOMER REGISTER ERROR:", err);
    next(err);
  }
};

// ================= GET CURRENT USER =================
exports.me = async (req, res, next) => {
  try {
    let result;

    if (req.user.type === 'customer') {
      result = await pool.query(
        'SELECT id, name, email, phone FROM customers WHERE id=$1',
        [req.user.id]
      );
    } else {
      result = await pool.query(
        'SELECT id, username AS name, email FROM admin_users WHERE id=$1',
        [req.user.id]
      );
    }

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json(result.rows[0]);

  } catch (err) {
    console.error("🔥 AUTH ME ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};
// ================= CHANGE PASSWORD =================
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Both passwords required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const { rows } = await pool.query(
      'SELECT * FROM admin_users WHERE id=$1',
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = rows[0];

    const valid = await bcrypt.compare(currentPassword, user.password_hash);

    if (!valid) {
      return res.status(401).json({ error: 'Current password incorrect' });
    }

    const hash = await bcrypt.hash(newPassword, 10);

    await pool.query(
      'UPDATE admin_users SET password_hash=$1 WHERE id=$2',
      [hash, req.user.id]
    );

    return res.json({ message: 'Password updated successfully' });

  } catch (err) {
    console.error("CHANGE PASSWORD ERROR:", err);
    next(err);
  }
};
// CUSTOMER LOGIN (no role needed for now)
exports.customerLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // get customer
    const { rows } = await pool.query(
      'SELECT * FROM customers WHERE email=$1',
      [email.toLowerCase()]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = rows[0];

    // compare password
    const valid = await bcrypt.compare(password, user.password_hash);

    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, type: 'customer' },
      SECRET,
      { expiresIn: EXPIRES }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone
      }
    });

  } catch (err) {
    console.error("CUSTOMER LOGIN ERROR:", err);
    next(err);
  }
};