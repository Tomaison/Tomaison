import { Router } from 'express';
import { identityVerify, login } from '../controllers/authController.js';

const router = Router();

router.post('/login', login);
router.post('/identity/verify', identityVerify);

export default router;
