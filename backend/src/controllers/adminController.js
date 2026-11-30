import { query } from '../config/db.js';

export async function overview(_req, res, next) {
  try {
    const [users, sessions, penalties] = await Promise.all([
      query('SELECT COUNT(*)::int AS total FROM users'),
      query("SELECT COUNT(*)::int AS total FROM sessions WHERE starts_at > NOW() - interval '7 days'"),
      query("SELECT COALESCE(SUM(amount_cents), 0)::int AS total FROM penalties WHERE created_at > NOW() - interval '30 days'")
    ]);

    res.json({
      users: users.rows[0].total,
      weeklySessions: sessions.rows[0].total,
      monthlyPenaltyRevenueCents: penalties.rows[0].total
    });
  } catch (error) {
    next(error);
  }
}
