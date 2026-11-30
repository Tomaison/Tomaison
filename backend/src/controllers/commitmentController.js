import { createCommitment } from '../services/commitmentService.js';

export async function create(req, res, next) {
  try {
    const data = await createCommitment(req.user.id, req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
}
