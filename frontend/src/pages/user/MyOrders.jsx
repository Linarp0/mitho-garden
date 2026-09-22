import React, { useEffect, useState } from 'react';
import { orderAPI } from '../../services/api';

const STATUS_STEPS = ['pending', 'confirmed', 'preparing', 'ready', 'completed'];
const STATUS_LABEL = {
  pending: 'Pending', confirmed: 'Confirmed', preparing: 'Preparing',
  ready: 'Ready', completed: 'Completed', cancelled: 'Cancelled',
};
const STATUS_COLOR = {
  pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-orange-100 text-orange-800', ready: 'bg-green-100 text-green-800',
  completed: 'bg-garden-100 text-garden-800', cancelled: 'bg-red-100 text-red-800',
};

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const res = await orderAPI.myOrders();
    if (res.success) setOrders(res.orders);
    setLoading(false);
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this order?')) return;
    await orderAPI.cancel(id);
    load();
  };

  if (loading) return <p className="text-center py-20 text-gray-500">Loading your orders...</p>;

  if (orders.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center">
        <div className="text-5xl mb-4">📋</div>
        <h2 className="text-2xl font-bold text-garden-800 mb-2">No orders yet</h2>
        <p className="text-gray-500">Your order history will show up here once you place your first order.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold text-garden-800 mb-6">My Orders</h1>

      <div className="space-y-5">
        {orders.map((order) => {
          const stepIndex = STATUS_STEPS.indexOf(order.status);
          return (
            <div key={order._id} className="bg-white border border-garden-50 rounded-xl p-6 shadow-sm">
              <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
                <div>
                  <p className="font-semibold text-garden-800">
                    Order #{order._id.slice(-6).toUpperCase()} · {order.orderType === 'dine-in' ? `Table ${order.tableNumber}` : 'Takeaway'}
                  </p>
                  <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${STATUS_COLOR[order.status]}`}>
                  {STATUS_LABEL[order.status]}
                </span>
              </div>

              {order.status !== 'cancelled' && (
                <div className="flex items-center mb-4">
                  {STATUS_STEPS.map((step, idx) => (
                    <React.Fragment key={step}>
                      <div className={`h-2.5 w-2.5 rounded-full ${idx <= stepIndex ? 'bg-garden-700' : 'bg-garden-100'}`} />
                      {idx < STATUS_STEPS.length - 1 && (
                        <div className={`flex-1 h-0.5 ${idx < stepIndex ? 'bg-garden-700' : 'bg-garden-100'}`} />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}

              <ul className="text-sm text-gray-600 space-y-1 mb-3">
                {order.items.map((it, idx) => (
                  <li key={idx} className="flex justify-between">
                    <span>{it.quantity} × {it.name}</span>
                    <span>Rs. {it.price * it.quantity}</span>
                  </li>
                ))}
              </ul>

              <div className="flex justify-between items-center pt-3 border-t border-garden-50">
                <span className="text-sm text-gray-500">
                  {order.paymentMethod === 'esewa' ? '🟢 eSewa' : '💵 Counter'} · {order.paymentStatus}
                </span>
                <span className="font-bold text-garden-800">Rs. {order.totalAmount}</span>
              </div>

              {['pending', 'confirmed'].includes(order.status) && (
                <button onClick={() => handleCancel(order._id)} className="mt-3 text-sm text-red-600 hover:underline">
                  Cancel order
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MyOrders;
