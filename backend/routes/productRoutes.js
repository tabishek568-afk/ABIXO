import express from 'express';
import {
  getProducts,
  getSearchSuggestions,
  getProductBySlug,
  addProductReview,
  checkDeliveryPincode,
} from '../controllers/productController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/suggestions', getSearchSuggestions);
router.get('/pincode/:code', checkDeliveryPincode);
router.get('/:slug', getProductBySlug);
router.post('/:id/reviews', protect, addProductReview);

export default router;
