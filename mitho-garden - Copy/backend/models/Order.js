import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  menuItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MenuItem',
    required: true
  },
  name: { type: String, required: true }, // snapshot at order time
  price: { type: Number, required: true }, // snapshot at order time
  quantity: { type: Number, required: true, min: 1 },
  notes: { type: String, trim: true, default: '' }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  orderType: {
    type: String,
    enum: ['dine-in', 'takeaway'],
    required: true
  },
  tableNumber: {
    type: Number,
    min: 1
  },
  customerName: { type: String, trim: true },
  customerPhone: { type: String, trim: true },
  items: {
    type: [orderItemSchema],
    validate: v => Array.isArray(v) && v.length > 0
  },
  subtotal: { type: Number, required: true },
  taxAmount: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  specialInstructions: { type: String, trim: true, default: '' },
  paymentMethod: {
    type: String,
    enum: ['esewa', 'counter'],
    default: 'counter'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  transactionUuid: { type: String },
  transactionCode: { type: String },
  paidAt: { type: Date },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

orderSchema.pre('save', function () {
  this.updatedAt = new Date();
});

const Order = mongoose.model('Order', orderSchema);

export default Order;
