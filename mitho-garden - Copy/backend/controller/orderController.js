import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { sendOrderStatusEmail } from '../config/mailer.js';

const TAX_RATE = 0.10; // 10% tax, adjust as needed for the demo

// Customer: place a new order
export const createOrder = async (req, res) => {
  try {
    const { orderType, tableNumber, items, specialInstructions, paymentMethod, customerName, customerPhone } = req.body;

    if (!orderType || !['dine-in', 'takeaway'].includes(orderType)) {
      return res.status(400).json({ success: false, message: 'orderType must be dine-in or takeaway' });
    }

    if (orderType === 'dine-in' && !tableNumber) {
      return res.status(400).json({ success: false, message: 'Table number is required for dine-in orders' });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must contain at least one item' });
    }

    // Validate items against DB and snapshot price/name
    const orderItems = [];
    let subtotal = 0;

    for (const line of items) {
      const menuItem = await MenuItem.findById(line.menuItemId || line.menuItem);
      if (!menuItem || !menuItem.isAvailable) {
        return res.status(400).json({ success: false, message: `Item unavailable: ${line.name || line.menuItemId}` });
      }
      const quantity = Math.max(1, parseInt(line.quantity) || 1);
      const lineTotal = menuItem.price * quantity;
      subtotal += lineTotal;

      orderItems.push({
        menuItem: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity,
        notes: line.notes || ''
      });
    }

    const taxAmount = Math.round(subtotal * TAX_RATE * 100) / 100;
    const totalAmount = Math.round((subtotal + taxAmount) * 100) / 100;

    const order = await Order.create({
      user: req.userId,
      orderType,
      tableNumber: orderType === 'dine-in' ? tableNumber : undefined,
      customerName,
      customerPhone,
      items: orderItems,
      subtotal,
      taxAmount,
      totalAmount,
      specialInstructions,
      paymentMethod: paymentMethod === 'esewa' ? 'esewa' : 'counter',
      paymentStatus: 'pending',
      status: 'pending'
    });

    // Notify all admins of the new order
    await Notification.notifyAllAdmins(
      'NEW_ORDER',
      'New order received',
      `New ${orderType} order (#${order._id.toString().slice(-6).toUpperCase()}) — Rs. ${totalAmount}`,
      { orderId: order._id }
    );

    res.status(201).json({ success: true, message: 'Order placed successfully', order });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ success: false, message: 'Error placing order', error: error.message });
  }
};

// Customer: get own orders
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.userId }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    console.error('Get my orders error:', error);
    res.status(500).json({ success: false, message: 'Error fetching orders', error: error.message });
  }
};

// Customer or Admin: get single order
export const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    if (req.userRole !== 'admin' && order.user.toString() !== req.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }
    res.status(200).json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching order', error: error.message });
  }
};

// Admin: get all orders (optionally filtered by status)
export const getAllOrders = async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status && status !== 'all') query.status = status;

    const orders = await Order.find(query).populate('user', 'name email phone').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ success: false, message: 'Error fetching orders', error: error.message });
  }
};

// Admin: update order status
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.status = status;
    await order.save();

    const typeMap = {
      confirmed: 'ORDER_CONFIRMED',
      preparing: 'ORDER_PREPARING',
      ready: 'ORDER_READY',
      completed: 'ORDER_COMPLETED',
      cancelled: 'ORDER_CANCELLED'
    };

    if (typeMap[status]) {
      await Notification.createNotification(
        order.user,
        typeMap[status],
        'Order update',
        `Your order #${order._id.toString().slice(-6).toUpperCase()} is now ${status}.`,
        { orderId: order._id }
      );
    }

    // Best-effort email notification
    try {
      const user = await User.findById(order.user);
      if (user) await sendOrderStatusEmail(user.email, user.name, order);
    } catch (e) {
      console.warn('Order email notify failed:', e.message);
    }

    res.status(200).json({ success: true, message: 'Order status updated', order });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ success: false, message: 'Error updating order', error: error.message });
  }
};

// Customer: cancel own pending order
export const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    if (order.user.toString() !== req.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this order' });
    }
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ success: false, message: 'Order can no longer be cancelled' });
    }

    order.status = 'cancelled';
    await order.save();

    res.status(200).json({ success: true, message: 'Order cancelled', order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error cancelling order', error: error.message });
  }
};

// Admin: dashboard stats
export const getDashboardStats = async (req, res) => {
  try {
    const [totalOrders, pendingOrders, completedOrders, cancelledOrders] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ['pending', 'confirmed', 'preparing', 'ready'] } }),
      Order.countDocuments({ status: 'completed' }),
      Order.countDocuments({ status: 'cancelled' })
    ]);

    const revenueAgg = await Order.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const totalRevenue = revenueAgg[0]?.total || 0;

    const topItemsAgg = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      { $group: { _id: '$items.name', qty: { $sum: '$items.quantity' } } },
      { $sort: { qty: -1 } },
      { $limit: 5 }
    ]);

    const totalCustomers = await User.countDocuments({ role: 'customer' });

    res.status(200).json({
      success: true,
      stats: {
        totalOrders,
        pendingOrders,
        completedOrders,
        cancelledOrders,
        totalRevenue,
        totalCustomers,
        topItems: topItemsAgg.map(t => ({ name: t._id, quantity: t.qty }))
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ success: false, message: 'Error fetching stats', error: error.message });
  }
};
