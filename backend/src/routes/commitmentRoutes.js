import { Router } from 'express';
import { create } from '../controllers/commitmentController.js';

const router = Router();

router.post('/', create);

export default router;
