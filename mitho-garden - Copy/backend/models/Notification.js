import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: [
      'NEW_ORDER', 'ORDER_CONFIRMED', 'ORDER_PREPARING', 'ORDER_READY',
      'ORDER_COMPLETED', 'ORDER_CANCELLED', 'GENERAL'
    ],
    required: true
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  data: {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    link: String
  },
  read: { type: Boolean, default: false },
  readAt: { type: Date, default: null }
}, { timestamps: true });

notificationSchema.index({ recipient: 1, read: 1, createdAt: -1 });

notificationSchema.statics.getUnreadCount = async function (userId) {
  return this.countDocuments({ recipient: userId, read: false });
};

notificationSchema.statics.createNotification = async function (recipientId, type, title, message, data = {}) {
  return this.create({ recipient: recipientId, type, title, message, data });
};

notificationSchema.statics.notifyAllAdmins = async function (type, title, message, data = {}) {
  const User = mongoose.model('User');
  const admins = await User.find({ role: 'admin' }).select('_id');

  if (admins.length === 0) return [];

  return Promise.all(
    admins.map(admin => this.create({ recipient: admin._id, type, title, message, data }))
  );
};

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;
