import { z } from 'zod';
import { query } from '../config/db.js';

const scheduleEntrySchema = z.object({
  weekday: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/)
});

export const commitmentSchema = z.object({
  gymId: z.string().uuid(),
  timezone: z.string(),
  penaltyCents: z.number().int().min(500).max(10000),
  verificationModes: z.array(z.enum(['gps', 'selfie', 'qr', 'beacon', 'nfc'])).min(1),
  schedule: z.array(scheduleEntrySchema).min(1),
  weeklyLock: z.boolean().default(true)
});

export async function createCommitment(userId, payload) {
  const parsed = commitmentSchema.parse(payload);

  const commitmentRes = await query(
    `INSERT INTO commitments (user_id, gym_id, timezone, penalty_cents, verification_modes, weekly_lock, status)
     VALUES ($1, $2, $3, $4, $5, $6, 'active')
     RETURNING id`,
    [
      userId,
      parsed.gymId,
      parsed.timezone,
      parsed.penaltyCents,
      parsed.verificationModes,
      parsed.weeklyLock
    ]
  );

  const commitmentId = commitmentRes.rows[0].id;

  for (const item of parsed.schedule) {
    await query(
      `INSERT INTO commitment_schedule (commitment_id, weekday, start_time, end_time)
       VALUES ($1, $2, $3, $4)`,
      [commitmentId, item.weekday, item.startTime, item.endTime]
    );
  }

  return { commitmentId };
}
