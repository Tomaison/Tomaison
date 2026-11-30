import { query } from '../config/db.js';

export async function dashboard(req, res, next) {
  try {
    const result = await query('SELECT * FROM user_metrics WHERE user_id = $1', [req.user.id]);
    res.json(result.rows[0] ?? {});
  } catch (error) {
    next(error);
  }
}
