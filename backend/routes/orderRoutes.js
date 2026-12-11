import express from 'express';
import {
  createOrder,
  getMyOrders,
  trackOrder,
  cancelMyOrder,
} from '../controllers/orderController.js';
import { protect, optionalProtect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', optionalProtect, createOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/track/:orderId', optionalProtect, trackOrder);
router.post('/:orderId/cancel', protect, cancelMyOrder);

export default router;
