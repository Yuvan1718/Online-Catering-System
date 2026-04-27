// backend/src/middleware/errorHandler.js
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.stack || err.message);

  if (err.code === '23505') { // Postgres unique violation
    return res.status(409).json({ error: 'A record with that value already exists.' });
  }
  if (err.code === '23503') { // Foreign key violation
    return res.status(400).json({ error: 'Referenced record does not exist.' });
  }
  if (err.code === '22P02') { // Invalid input syntax
    return res.status(400).json({ error: 'Invalid data format.' });
  }

  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
