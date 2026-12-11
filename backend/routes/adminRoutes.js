import express from 'express';
import {
  getDashboardAnalytics,
  uploadImage,
  createProduct,
  updateProduct,
  deleteProduct,
  getAllOrders,
  updateOrderStatus,
  getAllCustomers,
  toggleCustomerStatus,
  getAllCoupons,
  createCoupon,
  deleteCoupon,
  getAllBannersAdmin,
  createBanner,
  updateBanner,
  deleteBanner,
  getContactMessages,
  resolveContactMessage,
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect, adminOnly);

router.get('/analytics', getDashboardAnalytics);
router.post('/upload', upload.single('image'), uploadImage);

router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

router.get('/orders', getAllOrders);
router.put('/orders/:id', updateOrderStatus);

router.get('/customers', getAllCustomers);
router.put('/customers/:id/toggle', toggleCustomerStatus);

router.get('/coupons', getAllCoupons);
router.post('/coupons', createCoupon);
router.delete('/coupons/:id', deleteCoupon);

router.get('/banners', getAllBannersAdmin);
router.post('/banners', createBanner);
router.put('/banners/:id', updateBanner);
router.delete('/banners/:id', deleteBanner);

router.get('/messages', getContactMessages);
router.put('/messages/:id', resolveContactMessage);

export default router;
