import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrder,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
  getDashboardStats
} from '../controller/orderController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, createOrder);
router.get('/my-orders', authenticate, getMyOrders);
router.get('/stats', authenticate, authorize(['admin']), getDashboardStats);
router.get('/', authenticate, authorize(['admin']), getAllOrders);
router.get('/:id', authenticate, getOrder);
router.patch('/:id/status', authenticate, authorize(['admin']), updateOrderStatus);
router.patch('/:id/cancel', authenticate, cancelOrder);

export default router;
