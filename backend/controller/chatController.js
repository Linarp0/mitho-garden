import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import mongoose from 'mongoose';

// Send a message. Customers send to any admin; admins must specify recipientId (the customer).
export const sendMessage = async (req, res, io) => {
  try {
    const { recipientId, text } = req.body;
    const senderId = req.userId;

    if (!text) {
      return res.status(400).json({ success: false, message: 'Message text is required' });
    }

    const sender = await User.findById(senderId);
    let finalRecipientId = recipientId;

    if (sender.role === 'customer') {
      // route to the first available admin
      const admin = await User.findOne({ role: 'admin' });
      if (!admin) {
        return res.status(404).json({ success: false, message: 'No support staff available' });
      }
      finalRecipientId = admin._id;
    } else if (!finalRecipientId || !mongoose.Types.ObjectId.isValid(finalRecipientId)) {
      return res.status(400).json({ success: false, message: 'recipientId is required' });
    }

    const message = await Message.create({ sender: senderId, recipient: finalRecipientId, text });

    await Notification.createNotification(
      finalRecipientId,
      'GENERAL',
      'New message',
      text,
      { messageId: message._id }
    );

    if (io) {
      io.to(finalRecipientId.toString()).emit('newMessage', { message });
      io.to(senderId.toString()).emit('messageSent', { message });
    }

    return res.json({ success: true, message });
  } catch (err) {
    console.error('sendMessage error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Get conversation between the current user and another user (e.g. customer <-> admin)
export const getConversation = async (req, res) => {
  try {
    const { otherUserId } = req.query;
    const userId = req.userId;

    if (!otherUserId) {
      return res.status(400).json({ success: false, message: 'otherUserId is required' });
    }

    const messages = await Message.find({
      $or: [
        { sender: userId, recipient: otherUserId },
        { sender: otherUserId, recipient: userId }
      ]
    })
      .sort({ createdAt: 1 })
      .populate('sender', 'name email')
      .populate('recipient', 'name email');

    return res.json({ success: true, messages });
  } catch (err) {
    console.error('getConversation error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Admin: list all customer conversations
export const getConversations = async (req, res) => {
  try {
    const userId = req.userId;

    const messages = await Message.find({
      $or: [{ sender: userId }, { recipient: userId }]
    }).sort({ createdAt: -1 });

    const conversationMap = new Map();

    for (const message of messages) {
      const partnerId = message.sender.toString() === userId.toString() ? message.recipient : message.sender;
      const key = partnerId.toString();

      if (!conversationMap.has(key)) {
        conversationMap.set(key, { userId: partnerId, lastMessage: message, messageCount: 0 });
      }
      conversationMap.get(key).messageCount++;
    }

    const conversations = [];
    for (const [partnerId, conv] of conversationMap) {
      const user = await User.findById(partnerId).select('name email');
      if (user) {
        conversations.push({
          userId: user._id,
          userName: user.name,
          userEmail: user.email,
          lastMessage: conv.lastMessage,
          messageCount: conv.messageCount,
          lastMessageTime: conv.lastMessage.createdAt
        });
      }
    }

    conversations.sort((a, b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime));

    return res.json({ success: true, conversations });
  } catch (err) {
    console.error('getConversations error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
