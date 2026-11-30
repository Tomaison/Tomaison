import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export async function login(req, res) {
  const { userId, email, role } = req.body;
  const token = jwt.sign({ email, role }, config.jwtSecret, { subject: userId, expiresIn: '7d' });
  res.json({ token });
}

export async function identityVerify(_req, res) {
  res.json({ status: 'pending_review', provider: 'persona_or_stripe_identity' });
}
