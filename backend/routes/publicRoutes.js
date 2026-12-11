import express from 'express';
import {
  getPublicBanners,
  subscribeNewsletter,
  submitContactMessage,
} from '../controllers/publicContentController.js';

const router = express.Router();

router.get('/banners', getPublicBanners);
router.post('/newsletter', subscribeNewsletter);
router.post('/contact', submitContactMessage);

export default router;
