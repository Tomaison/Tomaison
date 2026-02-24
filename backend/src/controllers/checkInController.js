import { verifyAndStoreCheckIn } from '../services/checkInService.js';

export async function checkIn(req, res, next) {
  try {
    const result = await verifyAndStoreCheckIn({
      userId: req.user.id,
      sessionId: req.body.sessionId,
      gps: req.body.gps,
      selfieUrl: req.body.selfieUrl,
      verificationMode: req.body.verificationMode
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}
