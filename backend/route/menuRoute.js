import express from 'express';
import {
  getMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  toggleAvailability,
  deleteMenuItem
} from '../controller/menuController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { uploadMenuImage, handleUploadError } from '../middleware/upload.js';

const router = express.Router();

// Public
router.get('/', getMenuItems);
router.get('/:id', getMenuItem);

// Admin only
router.post('/', authenticate, authorize(['admin']), uploadMenuImage, handleUploadError, createMenuItem);
router.put('/:id', authenticate, authorize(['admin']), uploadMenuImage, handleUploadError, updateMenuItem);
router.patch('/:id/toggle', authenticate, authorize(['admin']), toggleAvailability);
router.delete('/:id', authenticate, authorize(['admin']), deleteMenuItem);

export default router;
