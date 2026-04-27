// backend/src/controllers/settingsController.js
const pool = require('../config/db');

// GET /api/settings  (public — returns key-value map)
exports.getAll = async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT key, value FROM settings ORDER BY key');
    const map = {};
    rows.forEach(r => { map[r.key] = r.value; });
    res.json(map);
  } catch (err) { next(err); }
};

// PUT /api/settings  (admin — upsert multiple)
exports.updateAll = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const settings = req.body; // { key: value, ... }
    if (typeof settings !== 'object' || Array.isArray(settings))
      return res.status(400).json({ error: 'Body must be a key-value object' });

    await client.query('BEGIN');
    for (const [key, value] of Object.entries(settings)) {
      await client.query(
        `INSERT INTO settings (key, value, updated_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
        [key, String(value)]
      );
    }
    await client.query('COMMIT');

    const { rows } = await pool.query('SELECT key, value FROM settings ORDER BY key');
    const map = {};
    rows.forEach(r => { map[r.key] = r.value; });
    res.json(map);
  } catch (err) { await client.query('ROLLBACK'); next(err); }
  finally { client.release(); }
};
