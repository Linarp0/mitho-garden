import React, { useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { recommendationAPI, resolveImage } from '../../services/api';
import RecommendedItems from '../../components/RecommendedItems';

const Cart = () => {
  const { items, updateQuantity, removeItem, subtotal } = useCart();
  const navigate = useNavigate();

  // "Frequently bought together": similar items to whatever is already
  // in the cart (anchored on the first line item) — a classic
  // cross-sell use of the item-item collaborative filtering model.
  const anchorItemId = items[0]?.menuItemId;
  const similarFetcher = useCallback(
    () => (anchorItemId ? recommendationAPI.similarTo(anchorItemId, 4) : Promise.resolve({ success: true, items: [] })),
    [anchorItemId]
  );

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center">
        <div className="text-5xl mb-4">🛒</div>
        <h2 className="text-2xl font-bold text-garden-800 mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-6">Add some delicious dishes from our menu to get started.</p>
        <Link to="/menu" className="btn-primary px-6 py-3 rounded-md font-medium">Browse Menu</Link>
      </div>
    );
  }

  return (
    <>
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold text-garden-800 mb-6">Your Cart</h1>

      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.menuItemId} className="flex items-center gap-4 bg-white border border-garden-50 rounded-xl p-4 shadow-sm">
            <div className="h-16 w-16 bg-garden-100 rounded-lg overflow-hidden flex-shrink-0">
              {item.image && <img src={resolveImage(item.image)} alt={item.name} className="w-full h-full object-cover" />}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-garden-800">{item.name}</h3>
              <p className="text-sm text-gray-500">Rs. {item.price} each</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                className="h-8 w-8 rounded-full bg-garden-100 text-garden-800 font-bold hover:bg-garden-200"
              >−</button>
              <span className="w-6 text-center">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                className="h-8 w-8 rounded-full bg-garden-100 text-garden-800 font-bold hover:bg-garden-200"
              >+</button>
            </div>
            <div className="w-20 text-right font-semibold text-garden-800">Rs. {item.price * item.quantity}</div>
            <button onClick={() => removeItem(item.menuItemId)} className="text-red-500 hover:text-red-700 text-sm ml-2">
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 bg-garden-50 rounded-xl p-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">Subtotal</p>
          <p className="text-2xl font-bold text-garden-800">Rs. {subtotal}</p>
          <p className="text-xs text-gray-400">Tax is calculated at checkout</p>
        </div>
        <button onClick={() => navigate('/checkout')} className="btn-gold px-6 py-3 rounded-md font-semibold">
          Proceed to Checkout
        </button>
      </div>
    </div>

    {/* AI cross-sell: "Frequently bought together" based on the item-item
        collaborative filtering model, anchored on the first cart item */}
    <RecommendedItems
      title="Frequently Bought Together"
      subtitle="Customers who ordered this also ordered these."
      fetcher={similarFetcher}
    />
    </>
  );
};

export default Cart;
