import { query } from '../config/db.js';
import { haversineMeters } from '../utils/geo.js';

const GEOFENCE_RADIUS_METERS = 150;

export async function verifyAndStoreCheckIn({ userId, sessionId, gps, selfieUrl, verificationMode }) {
  const sessionRes = await query(
    `SELECT s.id, s.gym_id, g.lat, g.lng, s.starts_at, s.ends_at
     FROM sessions s
     JOIN gyms g ON g.id = s.gym_id
     WHERE s.id = $1 AND s.user_id = $2`,
    [sessionId, userId]
  );

  const session = sessionRes.rows[0];
  if (!session) {
    throw Object.assign(new Error('Session not found'), { statusCode: 404 });
  }

  const now = new Date();
  if (now < session.starts_at || now > session.ends_at) {
    throw Object.assign(new Error('Outside check-in window'), { statusCode: 400 });
  }

  const distanceMeters = haversineMeters(gps.lat, gps.lng, session.lat, session.lng);
  const geofencePassed = distanceMeters <= GEOFENCE_RADIUS_METERS;
  const secondaryPassed = Boolean(selfieUrl || verificationMode === 'qr' || verificationMode === 'beacon');

  if (!geofencePassed || !secondaryPassed) {
    await query(
      `INSERT INTO fraud_events (user_id, session_id, reason, metadata)
       VALUES ($1, $2, $3, $4::jsonb)`,
      [userId, sessionId, 'verification_failed', JSON.stringify({ distanceMeters, verificationMode })]
    );
    throw Object.assign(new Error('Verification failed'), { statusCode: 422 });
  }

  await query(
    `UPDATE sessions
     SET status = 'attended', checkin_at = NOW(), verification_payload = $2::jsonb
     WHERE id = $1`,
    [sessionId, JSON.stringify({ gps, selfieUrl, verificationMode, distanceMeters })]
  );

  return { status: 'attended', distanceMeters };
}
