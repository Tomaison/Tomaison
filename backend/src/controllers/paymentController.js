import {
  createOrAttachPaymentMethod,
  preAuthorizeWeeklyExposure,
  refundPenalty
} from '../services/paymentService.js';

export async function attachPaymentMethod(req, res, next) {
  try {
    const result = await createOrAttachPaymentMethod({
      userId: req.user.id,
      paymentMethodId: req.body.paymentMethodId
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function preAuthorize(req, res, next) {
  try {
    const result = await preAuthorizeWeeklyExposure({
      userId: req.user.id,
      amountCents: req.body.amountCents
    });
    res.json({ id: result.id, status: result.status });
  } catch (error) {
    next(error);
  }
}

export async function refund(req, res, next) {
  try {
    const result = await refundPenalty({ penaltyId: req.body.penaltyId, reason: req.body.reason });
    res.json({ id: result.id, status: result.status });
  } catch (error) {
    next(error);
  }
}
