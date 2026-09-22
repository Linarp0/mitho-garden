import React, { useEffect, useState } from 'react';
import { resolveImage } from '../services/api';
import { useCart } from '../context/CartContext';

const CATEGORY_ICON = { starter: '🥗', main: '🍛', dessert: '🍰', beverage: '🥤', combo: '🍱' };

/**
 * Displays a row of AI-recommended dishes.
 *
 * `fetcher` is an async function (from recommendationAPI) that resolves to
 * { success, items }. Kept generic so the same component can render
 * "Recommended for you", "Customers also ordered", or "Popular dishes"
 * depending on which endpoint the parent page passes in.
 */
const RecommendedItems = ({ title, subtitle, fetcher, emptyFallback = null }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetcher();
        if (!cancelled && res?.success) setItems(res.items || []);
      } catch (err) {
        console.error('RecommendedItems fetch error:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [fetcher]);

  if (loading) return null;
  if (items.length === 0) return emptyFallback;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold text-garden-800">{title}</h2>
          <span className="text-xs uppercase tracking-wide bg-garden-100 text-garden-700 px-2 py-0.5 rounded-full">
            AI Suggested
          </span>
        </div>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>

      <div className="flex gap-4 overflow-x-auto pb-2">
        {items.map((item) => (
          <div
            key={item._id}
            className="min-w-[220px] bg-white rounded-xl shadow-sm border border-garden-50 overflow-hidden flex flex-col flex-shrink-0"
          >
            <div className="h-32 bg-garden-100 overflow-hidden">
              {item.image ? (
                <img src={resolveImage(item.image)} alt={item.name} className="w-full h-full object-cover" />
              ) : (
                <div className="h-full flex items-center justify-center text-3xl">
                  {CATEGORY_ICON[item.category] || '🍽️'}
                </div>
              )}
            </div>
            <div className="p-3 flex-1 flex flex-col">
              <h3 className="font-semibold text-garden-800 text-sm">{item.name}</h3>
              <div className="flex items-center justify-between mt-2">
                <span className="font-bold text-garden-700 text-sm">Rs. {item.price}</span>
                <button
                  onClick={() => addItem(item)}
                  className="btn-primary text-xs px-2.5 py-1.5 rounded-md"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecommendedItems;
