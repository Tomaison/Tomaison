import { Router } from 'express';
import { attachPaymentMethod, preAuthorize, refund } from '../controllers/paymentController.js';

const router = Router();

router.post('/methods', attachPaymentMethod);
router.post('/preauthorize', preAuthorize);
router.post('/refund', refund);

export default router;
