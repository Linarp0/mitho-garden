import express from 'express';
import { register, login, getCurrentUser, logout, getAllUsers } from '../controller/authController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticate, getCurrentUser);
router.post('/logout', authenticate, logout);
router.get('/users', authenticate, getAllUsers);

export default router;
