import Stripe from 'stripe';
import { config } from '../config/env.js';
import { query } from '../config/db.js';

const stripe = new Stripe(config.stripeSecretKey);

export async function createOrAttachPaymentMethod({ userId, paymentMethodId }) {
  const customerRes = await query('SELECT stripe_customer_id FROM users WHERE id = $1', [userId]);
  const stripeCustomerId = customerRes.rows[0]?.stripe_customer_id;

  if (!stripeCustomerId) {
    throw Object.assign(new Error('Missing Stripe customer'), { statusCode: 400 });
  }

  await stripe.paymentMethods.attach(paymentMethodId, { customer: stripeCustomerId });

  await query('UPDATE users SET default_payment_method_id = $2 WHERE id = $1', [userId, paymentMethodId]);

  return { attached: true };
}

export async function preAuthorizeWeeklyExposure({ userId, amountCents }) {
  const userRes = await query(
    'SELECT stripe_customer_id, default_payment_method_id FROM users WHERE id = $1',
    [userId]
  );
  const user = userRes.rows[0];

  const intent = await stripe.paymentIntents.create({
    amount: amountCents,
    currency: 'usd',
    customer: user.stripe_customer_id,
    payment_method: user.default_payment_method_id,
    confirm: true,
    capture_method: 'manual',
    off_session: true,
    description: 'CommitFit weekly commitment hold'
  });

  await query(
    `INSERT INTO payment_holds (user_id, stripe_payment_intent_id, amount_cents, status)
     VALUES ($1, $2, $3, 'authorized')`,
    [userId, intent.id, amountCents]
  );

  return intent;
}

export async function chargeMissedSession({ sessionId, userId, amountCents }) {
  const userRes = await query(
    'SELECT stripe_customer_id, default_payment_method_id FROM users WHERE id = $1',
    [userId]
  );
  const user = userRes.rows[0];

  const paymentIntent = await stripe.paymentIntents.create({
    amount: amountCents,
    currency: 'usd',
    customer: user.stripe_customer_id,
    payment_method: user.default_payment_method_id,
    confirm: true,
    off_session: true,
    description: `CommitFit missed session ${sessionId}`,
    metadata: { sessionId }
  });

  await query(
    `INSERT INTO penalties (user_id, session_id, amount_cents, stripe_payment_intent_id, status)
     VALUES ($1, $2, $3, $4, 'charged')`,
    [userId, sessionId, amountCents, paymentIntent.id]
  );

  return paymentIntent;
}

export async function refundPenalty({ penaltyId, reason }) {
  const penaltyRes = await query('SELECT stripe_payment_intent_id, amount_cents FROM penalties WHERE id = $1', [penaltyId]);
  const penalty = penaltyRes.rows[0];

  if (!penalty) {
    throw Object.assign(new Error('Penalty not found'), { statusCode: 404 });
  }

  const refund = await stripe.refunds.create({
    payment_intent: penalty.stripe_payment_intent_id,
    reason: 'requested_by_customer',
    metadata: { reason }
  });

  await query(
    `UPDATE penalties
     SET status = 'refunded', refunded_at = NOW(), dispute_reason = $2
     WHERE id = $1`,
    [penaltyId, reason]
  );

  return refund;
}
