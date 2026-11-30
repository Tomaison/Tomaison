import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import { overview } from '../controllers/adminController.js';

const router = Router();

router.get('/overview', requireAdmin, overview);

export default router;
