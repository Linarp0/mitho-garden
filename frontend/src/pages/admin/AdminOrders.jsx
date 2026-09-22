import React, { useEffect, useState } from 'react';
import { orderAPI } from '../../services/api';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready', label: 'Ready' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

const NEXT_STATUS = {
  pending: 'confirmed', confirmed: 'preparing', preparing: 'ready', ready: 'completed',
};

const STATUS_COLOR = {
  pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-orange-100 text-orange-800', ready: 'bg-green-100 text-green-800',
  completed: 'bg-garden-100 text-garden-800', cancelled: 'bg-red-100 text-red-800',
};

const AdminOrders = () => {
  const [tab, setTab] = useState('all');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const res = await orderAPI.all(tab);
    if (res.success) setOrders(res.orders);
    setLoading(false);
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000);
    return () => clearInterval(interval);
  }, [tab]);

  const advanceStatus = async (order) => {
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    await orderAPI.updateStatus(order._id, next);
    load();
  };

  const cancelOrder = async (order) => {
    if (!window.confirm('Cancel this order?')) return;
    await orderAPI.updateStatus(order._id, 'cancelled');
    load();
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-garden-800 mb-6">Orders</h1>

      <div className="flex flex-wrap gap-2 mb-6">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-full text-sm font-medium border ${tab === t.key ? 'bg-garden-700 text-white border-garden-700' : 'bg-white border-garden-200 text-garden-800'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-gray-500">Loading orders...</p>
      ) : orders.length === 0 ? (
        <p className="text-gray-500">No orders in this category.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="bg-white border border-garden-50 rounded-xl p-5 shadow-sm">
              <div className="flex flex-wrap justify-between items-start gap-2">
                <div>
                  <p className="font-semibold text-garden-800">
                    #{order._id.slice(-6).toUpperCase()} · {order.orderType === 'dine-in' ? `Table ${order.tableNumber}` : 'Takeaway'}
                  </p>
                  <p className="text-xs text-gray-400">
                    {order.user?.name} · {order.user?.phone || order.customerPhone || 'N/A'} · {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${STATUS_COLOR[order.status]}`}>{order.status}</span>
              </div>

              <ul className="text-sm text-gray-600 my-3 space-y-1">
                {order.items.map((it, idx) => (
                  <li key={idx} className="flex justify-between">
                    <span>{it.quantity} × {it.name} {it.notes && <em className="text-gray-400">({it.notes})</em>}</span>
                    <span>Rs. {it.price * it.quantity}</span>
                  </li>
                ))}
              </ul>

              {order.specialInstructions && (
                <p className="text-xs text-gold-600 bg-gold-400/10 rounded-md px-3 py-2 mb-3">📝 {order.specialInstructions}</p>
              )}

              <div className="flex justify-between items-center pt-3 border-t border-garden-50">
                <span className="text-sm text-gray-500">
                  {order.paymentMethod === 'esewa' ? '🟢 eSewa' : '💵 Counter'} · {order.paymentStatus}
                </span>
                <span className="font-bold text-garden-800">Rs. {order.totalAmount}</span>
              </div>

              {!['completed', 'cancelled'].includes(order.status) && (
                <div className="flex gap-3 mt-4">
                  {NEXT_STATUS[order.status] && (
                    <button onClick={() => advanceStatus(order)} className="flex-1 btn-primary rounded-md py-2 text-sm font-medium">
                      Mark as {NEXT_STATUS[order.status]}
                    </button>
                  )}
                  <button onClick={() => cancelOrder(order)} className="flex-1 border border-red-200 text-red-600 rounded-md py-2 text-sm font-medium hover:bg-red-50">
                    Cancel
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
