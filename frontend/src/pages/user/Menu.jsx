import React, { useEffect, useMemo, useState } from 'react';
import { menuAPI, resolveImage } from '../../services/api';
import { useCart } from '../../context/CartContext';

const CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'starter', label: 'Starters' },
  { key: 'main', label: 'Mains' },
  { key: 'dessert', label: 'Desserts' },
  { key: 'beverage', label: 'Beverages' },
  { key: 'combo', label: 'Combos' },
];

const CATEGORY_ICON = { starter: '🥗', main: '🍛', dessert: '🍰', beverage: '🥤', combo: '🍱' };

const Menu = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const { addItem, items: cartItems } = useCart();

  useEffect(() => {
    (async () => {
      setLoading(true);
      const res = await menuAPI.getAll({ availableOnly: 'true' });
      if (res.success) setItems(res.items);
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    return items.filter((i) => {
      if (category !== 'all' && i.category !== category) return false;
      if (vegOnly && !i.isVegetarian) return false;
      if (search && !i.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [items, category, vegOnly, search]);

  const inCart = (id) => cartItems.find((c) => c.menuItemId === id);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold text-garden-800 mb-2">Our Menu</h1>
      <p className="text-gray-500 mb-6">Browse dishes and add your favorites to the cart.</p>

      <div className="flex flex-wrap gap-3 items-center mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search dishes..."
          className="border border-garden-200 rounded-md px-3 py-2 text-sm w-56 focus:outline-none focus:ring-2 focus:ring-garden-500"
        />
        <label className="flex items-center gap-2 text-sm text-garden-800">
          <input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} />
          Vegetarian only
        </label>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map((c) => (
          <button
            key={c.key}
            onClick={() => setCategory(c.key)}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
              category === c.key
                ? 'bg-garden-700 text-white border-garden-700'
                : 'bg-white text-garden-800 border-garden-200 hover:bg-garden-50'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-center text-gray-500 py-16">Loading menu...</p>
      ) : filtered.length === 0 ? (
        <p className="text-center text-gray-500 py-16">No dishes match your filters.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const cartLine = inCart(item._id);
            return (
              <div key={item._id} className="bg-white rounded-xl shadow-sm border border-garden-50 overflow-hidden flex flex-col">
                <div className="h-40 bg-garden-100 overflow-hidden relative">
                  {item.image ? (
                    <img src={resolveImage(item.image)} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="h-full flex items-center justify-center text-4xl">{CATEGORY_ICON[item.category]}</div>
                  )}
                  <span className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    item.isVegetarian ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                  }`}>
                    {item.isVegetarian ? 'VEG' : 'NON-VEG'}
                  </span>
                  {item.isSpicy && <span className="absolute top-2 right-2 text-lg">🌶️</span>}
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-semibold text-garden-800">{item.name}</h3>
                  <p className="text-sm text-gray-500 flex-1 mt-1 line-clamp-2">{item.description}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-bold text-garden-700">Rs. {item.price}</span>
                    <button onClick={() => addItem(item)} className="btn-primary text-sm px-3 py-1.5 rounded-md">
                      {cartLine ? `In Cart (${cartLine.quantity})` : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Menu;
