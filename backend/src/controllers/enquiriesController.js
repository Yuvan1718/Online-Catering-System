// backend/src/controllers/enquiriesController.js
const pool = require('../config/db');


// ─────────────────────────────────────────────
// GET /api/enquiries  (admin)
// ─────────────────────────────────────────────
exports.getAll = async (req, res, next) => {
  try {
    const { status, search } = req.query;

    let baseQuery = `SELECT * FROM enquiries`;
    let conditions = [];
    let values = [];

    // ✅ STATUS FILTER
    if (status && status !== 'All') {
      values.push(status);
      conditions.push(`status = $${values.length}`);
    }

    // ✅ SEARCH FILTER (FIXED)
    if (search && search.trim() !== '') {
      values.push(`%${search}%`);
      const idx = values.length;

      conditions.push(`(
        name ILIKE $${idx} OR
        email ILIKE $${idx} OR
        event ILIKE $${idx}
      )`);
    }

    // ✅ BUILD QUERY
    if (conditions.length > 0) {
      baseQuery += ` WHERE ` + conditions.join(' AND ');
    }

    baseQuery += ` ORDER BY created_at DESC`;

    const { rows } = await pool.query(baseQuery, values);

    res.json({
      enquiries: rows,
      total: rows.length
    });

  } catch (err) {
    console.error("🔥 ENQUIRY ERROR:", err.message);
    res.status(500).json({ error: err.message }); // 👈 IMPORTANT
  }
};


// ─────────────────────────────────────────────
// GET /api/enquiries/stats  (dashboard)
// ─────────────────────────────────────────────
exports.getStats = async (req, res, next) => {
  try {
    // 👉 TOTAL + STATUS COUNTS
    const { rows: [totals] } = await pool.query(
      `SELECT 
        COUNT(*) as total_enquiries,
        COUNT(CASE WHEN status='Confirmed' THEN 1 END) as confirmed,
        COUNT(CASE WHEN status='Pending' THEN 1 END) as pending,
        COUNT(CASE WHEN created_at > NOW() - INTERVAL '30 days' THEN 1 END) as this_month
       FROM enquiries`
    );

    // 👉 RECENT ENQUIRIES
    const { rows: recentEnquiries } = await pool.query(
      `SELECT e.*
       FROM enquiries e
       ORDER BY e.created_at DESC
       LIMIT 5`
    );

    // 👉 PACKAGE STATS (FIXED)
    const { rows: pkgStats } = await pool.query(
      `SELECT 
        COALESCE(package_name, 'No Package') AS pkg,
        COUNT(*) AS count
       FROM enquiries
       GROUP BY package_name
       ORDER BY count DESC`
    );

    res.json({
      totals: {
        total: Number(totals.total_enquiries),
        confirmed: Number(totals.confirmed),
        pending: Number(totals.pending),
        this_month: Number(totals.this_month)
      },
      recentEnquiries,
      pkgStats
    });

  } catch (err) {
    console.error("STATS ERROR:", err);
    next(err);
  }
};


// ─────────────────────────────────────────────
// GET /api/enquiries/:id
// ─────────────────────────────────────────────
exports.getOne = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT e.*
       FROM enquiries e
       WHERE e.id = $1`,
      [req.params.id]
    );

    if (!rows.length) {
      return res.status(404).json({ error: 'Enquiry not found' });
    }

    res.json(rows[0]);

  } catch (err) {
    console.error("GET ONE ERROR:", err);
    next(err);
  }
};


// ─────────────────────────────────────────────
// POST /api/enquiries  (customer)
// ─────────────────────────────────────────────
exports.create = async (req, res, next) => {
  try {
    const {
      name, email, phone, event_type,
      guests, event_date,
      package_id, package_name,
      notes, cart_items
    } = req.body;

    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }

    const { rows } = await pool.query(
      `INSERT INTO enquiries 
      (name, email, phone, event_type, guests, event_date, package_id, package_name, notes, cart_items)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING *`,
      [
        name.trim(),
        email.trim().toLowerCase(),
        phone || null,
        event_type || 'Other',
        guests ? parseInt(guests) : null,
        event_date || null,
        package_id || null,
        package_name || null,
        notes || null,
        cart_items ? JSON.stringify(cart_items) : null
      ]
    );

    res.status(201).json({
      message: 'Enquiry submitted successfully!',
      enquiry: rows[0]
    });

  } catch (err) {
    console.error("CREATE ERROR:", err);
    next(err);
  }
};


// ─────────────────────────────────────────────
// PATCH /api/enquiries/:id/status
// ─────────────────────────────────────────────
exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const valid = ['Pending', 'In Discussion', 'Confirmed', 'Cancelled'];
    if (!valid.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const { rows } = await pool.query(
      `UPDATE enquiries 
       SET status = $1 
       WHERE id = $2 
       RETURNING *`,
      [status, req.params.id]
    );

    if (!rows.length) {
      return res.status(404).json({ error: 'Enquiry not found' });
    }

    res.json(rows[0]);

  } catch (err) {
    console.error("UPDATE ERROR:", err);
    next(err);
  }
};


// ─────────────────────────────────────────────
// DELETE /api/enquiries/:id
// ─────────────────────────────────────────────
exports.remove = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `DELETE FROM enquiries 
       WHERE id = $1 
       RETURNING *`,
      [req.params.id]
    );

    if (!rows.length) {
      return res.status(404).json({ error: 'Enquiry not found' });
    }

    res.json({ message: 'Enquiry deleted successfully' });

  } catch (err) {
    console.error("DELETE ERROR:", err);
    next(err);
  }
};