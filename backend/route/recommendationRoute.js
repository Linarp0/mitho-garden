import express from 'express';
import {
  getForYou,
  getSimilarItems,
  getPopular,
  getModelMeta
} from '../controller/recommendationController.js';
import { optionalAuthenticate, authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public (personalized automatically if the request carries a valid token)
router.get('/for-you', optionalAuthenticate, getForYou);
router.get('/similar/:itemId', getSimilarItems);
router.get('/popular', getPopular);

// Admin: model training/evaluation status, for an "AI model health" panel
router.get('/meta', authenticate, authorize(['admin']), getModelMeta);

export default router;
