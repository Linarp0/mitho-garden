import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { orderAPI, esewaAPI } from '../../services/api';

const TAX_RATE = 0.10;

const Checkout = () => {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [orderType, setOrderType] = useState('dine-in');
  const [tableNumber, setTableNumber] = useState('');
  const [customerName, setCustomerName] = useState(localStorage.getItem('userName') || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('counter');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const taxAmount = Math.round(subtotal * TAX_RATE * 100) / 100;
  const totalAmount = Math.round((subtotal + taxAmount) * 100) / 100;

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (orderType === 'dine-in' && !tableNumber) {
      setError('Please enter your table number');
      return;
    }

    setLoading(true);
    try {
      const res = await orderAPI.create({
        orderType,
        tableNumber: orderType === 'dine-in' ? Number(tableNumber) : undefined,
        customerName,
        customerPhone,
        specialInstructions,
        paymentMethod,
        items: items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity })),
      });

      if (!res.success) {
        setError(res.message || 'Could not place order');
        setLoading(false);
        return;
      }

      const order = res.order;

      if (paymentMethod === 'esewa') {
        const initRes = await esewaAPI.initiate({
          orderId: order._id,
          totalAmount: order.totalAmount,
          taxAmount: order.taxAmount,
        });

        if (!initRes.success) {
          setError('Payment initiation failed. Please try again.');
          setLoading(false);
          return;
        }

        clearCart();

        // Build & auto-submit a form to redirect to eSewa's payment page
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = initRes.paymentUrl;
        Object.entries(initRes.paymentData).forEach(([key, value]) => {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = value;
          form.appendChild(input);
        });
        document.body.appendChild(form);
        form.submit();
        return;
      }

      clearCart();
      navigate('/my-orders', { state: { justPlaced: true } });
    } catch (err) {
      console.error(err);
      setError('Something went wrong placing your order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold text-garden-800 mb-6">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="space-y-6">
        <div className="bg-white border border-garden-50 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-garden-800 mb-3">Order Type</h2>
          <div className="flex gap-3">
            <button type="button" onClick={() => setOrderType('dine-in')}
              className={`flex-1 py-3 rounded-md border font-medium ${orderType === 'dine-in' ? 'bg-garden-700 text-white border-garden-700' : 'border-garden-200 text-garden-800'}`}>
              🍽️ Dine-in
            </button>
            <button type="button" onClick={() => setOrderType('takeaway')}
              className={`flex-1 py-3 rounded-md border font-medium ${orderType === 'takeaway' ? 'bg-garden-700 text-white border-garden-700' : 'border-garden-200 text-garden-800'}`}>
              🥡 Takeaway
            </button>
          </div>

          {orderType === 'dine-in' && (
            <div className="mt-4">
              <label className="text-sm font-medium text-garden-800">Table Number</label>
              <input
                type="number" min="1" required value={tableNumber} onChange={(e) => setTableNumber(e.target.value)}
                className="mt-1 w-full border border-garden-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-garden-500"
                placeholder="e.g. 5"
              />
            </div>
          )}
        </div>

        <div className="bg-white border border-garden-50 rounded-xl p-6 shadow-sm space-y-3">
          <h2 className="font-semibold text-garden-800 mb-1">Your Details</h2>
          <div>
            <label className="text-sm font-medium text-garden-800">Name</label>
            <input value={customerName} onChange={(e) => setCustomerName(e.target.value)}
              className="mt-1 w-full border border-garden-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-garden-500" />
          </div>
          <div>
            <label className="text-sm font-medium text-garden-800">Phone</label>
            <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)}
              className="mt-1 w-full border border-garden-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-garden-500" placeholder="98XXXXXXXX" />
          </div>
          <div>
            <label className="text-sm font-medium text-garden-800">Special Instructions (optional)</label>
            <textarea value={specialInstructions} onChange={(e) => setSpecialInstructions(e.target.value)} rows={2}
              className="mt-1 w-full border border-garden-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-garden-500" placeholder="e.g. less spicy, no onions" />
          </div>
        </div>

        <div className="bg-white border border-garden-50 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-garden-800 mb-3">Payment Method</h2>
          <div className="flex gap-3">
            <button type="button" onClick={() => setPaymentMethod('counter')}
              className={`flex-1 py-3 rounded-md border font-medium ${paymentMethod === 'counter' ? 'bg-garden-700 text-white border-garden-700' : 'border-garden-200 text-garden-800'}`}>
              💵 Pay at Counter
            </button>
            <button type="button" onClick={() => setPaymentMethod('esewa')}
              className={`flex-1 py-3 rounded-md border font-medium ${paymentMethod === 'esewa' ? 'bg-garden-700 text-white border-garden-700' : 'border-garden-200 text-garden-800'}`}>
              🟢 Pay with eSewa
            </button>
          </div>
        </div>

        <div className="bg-garden-50 rounded-xl p-6 space-y-1">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Subtotal</span><span>Rs. {subtotal}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Tax (10%)</span><span>Rs. {taxAmount}</span>
          </div>
          <div className="flex justify-between text-lg font-bold text-garden-800 pt-2 border-t border-garden-200 mt-2">
            <span>Total</span><span>Rs. {totalAmount}</span>
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button type="submit" disabled={loading} className="w-full btn-gold py-3 rounded-md font-semibold disabled:opacity-60">
          {loading ? 'Placing order...' : `Place Order — Rs. ${totalAmount}`}
        </button>
      </form>
    </div>
  );
};

export default Checkout;
