// backend/src/controllers/menuController.js
const pool = require('../config/db');

const ITEM_SELECT = `
  SELECT m.*, c.name AS category_name
  FROM menu_items m
  LEFT JOIN categories c ON m.category_id = c.id
`;

// GET /api/menu  (public — active only, filter by category)
exports.getAll = async (req, res, next) => {
  try {
    const { category_id, badge, search, all } = req.query;
    const isAdmin = all === 'true';
    const params = [];
    const where = [];

    if (!isAdmin) where.push('m.active=TRUE');
    if (category_id) { params.push(category_id); where.push(`m.category_id=$${params.length}`); }
    if (badge) { params.push(badge); where.push(`m.badge=$${params.length}`); }
    if (search) { params.push(`%${search}%`); where.push(`(m.name ILIKE $${params.length} OR m.description ILIKE $${params.length})`); }

    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const { rows } = await pool.query(
      `${ITEM_SELECT} ${whereClause} ORDER BY c.sort_order, m.name`,
      params
    );
    res.json(rows);
  } catch (err) { next(err); }
};

// GET /api/menu/:id
exports.getOne = async (req, res, next) => {
  try {
    const { rows } = await pool.query(`${ITEM_SELECT} WHERE m.id=$1`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Item not found' });
    res.json(rows[0]);
  } catch (err) { next(err); }
};

// POST /api/menu  (admin)
exports.create = async (req, res, next) => {
  try {
    const { name, category_id, price, unit, badge, description, image_url, active = true } = req.body;
    if (!name?.trim() || price === undefined)
      return res.status(400).json({ error: 'Name and price are required' });

    const { rows } = await pool.query(
      `INSERT INTO menu_items (name, category_id, price, unit, badge, description, image_url, active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [name.trim(), category_id || null, parseFloat(price), unit || 'tray',
       badge || 'Veg', description || '', image_url || '', active]
    );
    // Return with category name
    const full = await pool.query(`${ITEM_SELECT} WHERE m.id=$1`, [rows[0].id]);
    res.status(201).json(full.rows[0]);
  } catch (err) { next(err); }
};

// PUT /api/menu/:id  (admin)
exports.update = async (req, res, next) => {
  try {
    const { name, category_id, price, unit, badge, description, image_url, active } = req.body;
    const { rows } = await pool.query(
      `UPDATE menu_items SET
         name        = COALESCE($1, name),
         category_id = COALESCE($2, category_id),
         price       = COALESCE($3, price),
         unit        = COALESCE($4, unit),
         badge       = COALESCE($5, badge),
         description = COALESCE($6, description),
         image_url   = COALESCE($7, image_url),
         active      = COALESCE($8, active)
       WHERE id=$9 RETURNING *`,
      [name?.trim(), category_id, price ? parseFloat(price) : null,
       unit, badge, description, image_url, active, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Item not found' });
    const full = await pool.query(`${ITEM_SELECT} WHERE m.id=$1`, [rows[0].id]);
    res.json(full.rows[0]);
  } catch (err) { next(err); }
};

// DELETE /api/menu/:id  (admin)
exports.remove = async (req, res, next) => {
  try {
    const { rows } = await pool.query('DELETE FROM menu_items WHERE id=$1 RETURNING *', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Item not found' });
    res.json({ message: 'Item deleted', item: rows[0] });
  } catch (err) { next(err); }
};

// PATCH /api/menu/:id/toggle  (admin)
exports.toggle = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'UPDATE menu_items SET active=NOT active WHERE id=$1 RETURNING *', [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Item not found' });
    res.json(rows[0]);
  } catch (err) { next(err); }
};
