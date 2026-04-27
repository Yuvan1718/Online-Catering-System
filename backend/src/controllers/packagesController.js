// backend/src/controllers/packagesController.js
const pool = require('../config/db');

// Fetch a package with its inclusions
const getPackageWithInclusions = async (id) => {
  const { rows: [pkg] } = await pool.query('SELECT * FROM packages WHERE id=$1', [id]);
  if (!pkg) return null;
  const { rows: inclusions } = await pool.query(
    'SELECT * FROM package_inclusions WHERE package_id=$1 ORDER BY sort_order', [id]
  );
  return { ...pkg, inclusions };
};

// GET /api/packages  (public shows active only)
exports.getAll = async (req, res, next) => {
  try {
    const showAll = req.query.all === 'true';
    const cond = showAll ? '' : 'WHERE active = TRUE';

    const { rows: pkgs } = await pool.query(
      `SELECT * FROM packages ${cond} ORDER BY price`
    );

    const result = await Promise.all(pkgs.map(async pkg => {
      const { rows: inclusions } = await pool.query(
        'SELECT * FROM package_inclusions WHERE package_id=$1 ORDER BY sort_order',
        [pkg.id]
      );
      return { ...pkg, price: Number(pkg.price), inclusions };
    }));

    res.json(result);
  } catch (err) { next(err); }
};

// GET /api/packages/:id
exports.getOne = async (req, res, next) => {
  try {
    const pkg = await getPackageWithInclusions(req.params.id);
    if (!pkg) return res.status(404).json({ error: 'Package not found' });
    res.json(pkg);
  } catch (err) { next(err); }
};

// POST /api/packages  (admin)
exports.create = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { name, subtitle, price, unit, badge, featured, active, accent_color, inclusions } = req.body;
    if (!name?.trim() || price === undefined)
      return res.status(400).json({ error: 'Name and price are required' });

    await client.query('BEGIN');

    const { rows: [pkg] } = await client.query(
      `INSERT INTO packages (name, subtitle, price, unit, badge, featured, active, accent_color)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [name.trim(), subtitle || '', parseFloat(price), unit || 'per person',
      badge || '', !!featured, active !== false, accent_color || '#E8861A']
    );

    if (Array.isArray(inclusions)) {
      for (let i = 0; i < inclusions.length; i++) {
        const desc = typeof inclusions[i] === 'string' ? inclusions[i] : inclusions[i].description;
        if (desc?.trim()) {
          await client.query(
            'INSERT INTO package_inclusions (package_id, description, sort_order) VALUES ($1,$2,$3)',
            [pkg.id, desc.trim(), i]
          );
        }
      }
    }

    await client.query('COMMIT');
    const full = await getPackageWithInclusions(pkg.id);
    res.status(201).json(full);
  } catch (err) { await client.query('ROLLBACK'); next(err); }
  finally { client.release(); }
};

// PUT /api/packages/:id  (admin)
exports.update = async (req, res, next) => {
  console.log("UPDATE BODY:", req.body);
  const client = await pool.connect();

  try {
    const {
      name,
      subtitle,
      price,
      unit,
      badge,
      featured,
      active,
      accent_color,
      inclusions
    } = req.body;

    await client.query('BEGIN');

    // ✅ FIXED: explicit values instead of COALESCE for booleans
    const { rows } = await client.query(
      `UPDATE packages SET
         name         = $1,
         subtitle     = $2,
         price        = $3,
         unit         = $4,
         badge        = $5,
         featured     = $6,
         active       = $7,
         accent_color = $8
       WHERE id=$9 RETURNING *`,
      [
        name?.trim() || '',
        subtitle || '',
        price ? parseFloat(price) : 0,
        unit || 'per person',
        badge || '',
        !!featured,
        active !== false, // ✅ ensures boolean
        accent_color || '#E8861A',
        req.params.id
      ]
    );

    if (!rows.length) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Package not found' });
    }

    // ✅ FIX inclusions
    if (Array.isArray(inclusions)) {
      await client.query(
        'DELETE FROM package_inclusions WHERE package_id=$1',
        [req.params.id]
      );

      for (let i = 0; i < inclusions.length; i++) {
        const desc =
          typeof inclusions[i] === 'string'
            ? inclusions[i]
            : inclusions[i]?.description;

        if (desc && desc.trim()) {
          await client.query(
            `INSERT INTO package_inclusions (package_id, description, sort_order)
             VALUES ($1,$2,$3)`,
            [req.params.id, desc.trim(), i]
          );
        }
      }
    }

    await client.query('COMMIT');

    const full = await getPackageWithInclusions(req.params.id);
    res.json(full);

  } catch (err) {
    await client.query('ROLLBACK');
    console.error("PACKAGE UPDATE ERROR:", err); // ✅ IMPORTANT
    next(err);
  } finally {
    client.release();
  }
};

// DELETE /api/packages/:id  (admin)
exports.remove = async (req, res, next) => {
  try {
    const { rows } = await pool.query('DELETE FROM packages WHERE id=$1 RETURNING *', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Package not found' });
    res.json({ message: 'Package deleted', package: rows[0] });
  } catch (err) { next(err); }
};

// PATCH /api/packages/:id/toggle  (admin)
exports.toggle = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'UPDATE packages SET active=NOT active WHERE id=$1 RETURNING *', [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Package not found' });
    res.json(rows[0]);
  } catch (err) { next(err); }
};
