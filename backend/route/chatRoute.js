import express from 'express';
import { authenticate } from '../middleware/auth.js';
import * as chatController from '../controller/chatController.js';

const createChatRouter = (io) => {
  const router = express.Router();

  router.post('/message', authenticate, async (req, res) => {
    try {
      return await chatController.sendMessage(req, res, io);
    } catch (error) {
      console.error('Send message route error:', error);
      res.status(500).json({ success: false, message: 'Error sending message' });
    }
  });

  router.get('/messages', authenticate, chatController.getConversation);
  router.get('/conversations', authenticate, chatController.getConversations);

  return router;
};

export default createChatRouter;
