const pool = require('../config/db');

// GET /api/categories
exports.getAll = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM categories ORDER BY sort_order'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// POST /api/categories
exports.create = async (req, res, next) => {
  try {
    const { name, sort_order = 0 } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'Name is required' });

    const { rows } = await pool.query(
      'INSERT INTO categories (name, sort_order) VALUES ($1, $2) RETURNING *',
      [name.trim(), sort_order]
    );

    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
};

// PUT /api/categories/:id
exports.update = async (req, res, next) => {
  try {
    const { name, sort_order, active } = req.body;

    const { rows } = await pool.query(
      `UPDATE categories SET
         name       = COALESCE($1, name),
         sort_order = COALESCE($2, sort_order),
         active     = COALESCE($3, active)
       WHERE id=$4 RETURNING *`,
      [name?.trim(), sort_order, active, req.params.id]
    );

    if (!rows.length)
      return res.status(404).json({ error: 'Category not found' });

    res.json(rows[0]);
  } catch (err) { next(err); }
};

// DELETE /api/categories/:id
exports.remove = async (req, res, next) => {
  try {
    const { rows: items } = await pool.query(
      'SELECT COUNT(*) FROM menu_items WHERE category_id=$1',
      [req.params.id]
    );

    if (parseInt(items[0].count) > 0)
      return res.status(400).json({
        error: 'Cannot delete: category has menu items.'
      });

    const { rows } = await pool.query(
      'DELETE FROM categories WHERE id=$1 RETURNING *',
      [req.params.id]
    );

    if (!rows.length)
      return res.status(404).json({ error: 'Category not found' });

    res.json({ message: 'Category deleted', category: rows[0] });

  } catch (err) { next(err); }
};