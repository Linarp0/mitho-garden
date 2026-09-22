import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { menuAPI, recommendationAPI, resolveImage } from '../../services/api';
import heroImg from '../../assets/hero-garden.jpg';
import { useCart } from '../../context/CartContext';
import RecommendedItems from '../../components/RecommendedItems';

const CATEGORY_ICON = { starter: '🥗', main: '🍛', dessert: '🍰', beverage: '🥤', combo: '🍱' };

const Home = () => {
  const [featured, setFeatured] = useState([]);
  const { addItem } = useCart();
  const forYouFetcher = useCallback(() => recommendationAPI.forYou(6), []);

  useEffect(() => {
    (async () => {
      const res = await menuAPI.getAll({ availableOnly: 'true' });
      if (res.success) {
        const items = res.items.filter((i) => i.isFeatured).slice(0, 6);
        setFeatured(items.length ? items : res.items.slice(0, 6));
      }
    })();
  }, []);

  return (
    <div>
      {/* Hero */}
      <div
        className="relative text-white"
        style={{ backgroundImage: `url(${heroImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="bg-garden-900/60">
          <div className="max-w-5xl mx-auto px-6 py-24 text-center">
            <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">Mitho Garden</h1>
            <p className="text-lg text-garden-100 mb-8 max-w-xl mx-auto">
              Home-style flavors, freshly prepared. Order for dine-in or takeaway in a few taps.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link to="/menu" className="btn-gold px-6 py-3 rounded-md font-semibold">Order Now</Link>
              <Link to="/about-us" className="border border-white/60 px-6 py-3 rounded-md font-semibold hover:bg-white/10">
                Our Story
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Highlights */}
      <div className="max-w-6xl mx-auto px-6 py-12 grid sm:grid-cols-3 gap-6 text-center">
        <div className="p-6 bg-garden-50 rounded-xl">
          <div className="text-3xl mb-2">🍽️</div>
          <h3 className="font-semibold text-garden-800">Dine-in & Takeaway</h3>
          <p className="text-sm text-gray-600 mt-1">Pick your table or order to go — your choice.</p>
        </div>
        <div className="p-6 bg-garden-50 rounded-xl">
          <div className="text-3xl mb-2">⏱️</div>
          <h3 className="font-semibold text-garden-800">Live Order Tracking</h3>
          <p className="text-sm text-gray-600 mt-1">Follow your order from the kitchen to your table.</p>
        </div>
        <div className="p-6 bg-garden-50 rounded-xl">
          <div className="text-3xl mb-2">💳</div>
          <h3 className="font-semibold text-garden-800">Secure Payments</h3>
          <p className="text-sm text-gray-600 mt-1">Pay online with eSewa or simply at the counter.</p>
        </div>
      </div>

      {/* Featured dishes */}
      <div className="max-w-6xl mx-auto px-6 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-garden-800">Popular Dishes</h2>
          <Link to="/menu" className="text-garden-700 font-medium hover:underline">View full menu →</Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((item) => (
            <div key={item._id} className="bg-white rounded-xl shadow-sm border border-garden-50 overflow-hidden flex flex-col">
              <div className="h-40 bg-garden-100 overflow-hidden">
                {item.image ? (
                  <img src={resolveImage(item.image)} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="h-full flex items-center justify-center text-4xl">{CATEGORY_ICON[item.category]}</div>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <h3 className="font-semibold text-garden-800">{item.name}</h3>
                <p className="text-sm text-gray-500 flex-1 mt-1 line-clamp-2">{item.description}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="font-bold text-garden-700">Rs. {item.price}</span>
                  <button onClick={() => addItem(item)} className="btn-primary text-sm px-3 py-1.5 rounded-md">
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI-powered recommendations: personalized for logged-in customers,
          popularity-based for guests (handled server-side) */}
      <RecommendedItems
        title="Recommended For You"
        subtitle="Picked by our recommendation engine based on what customers like you order."
        fetcher={forYouFetcher}
      />
    </div>
  );
};

export default Home;
