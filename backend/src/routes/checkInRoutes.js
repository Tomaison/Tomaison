import { Router } from 'express';
import { checkIn } from '../controllers/checkInController.js';

const router = Router();

router.post('/', checkIn);

export default router;
