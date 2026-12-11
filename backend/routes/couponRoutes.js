import express from 'express';
import { validateCoupon, getActiveOffers } from '../controllers/couponController.js';

const router = express.Router();

router.get('/offers', getActiveOffers);
router.post('/validate', validateCoupon);

export default router;
