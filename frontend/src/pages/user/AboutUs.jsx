import React from 'react';
import logo from '../../assets/logo.png';
import heroImg from '../../assets/hero-garden.jpg';

const AboutUs = () => (
  <div>
    <div
      className="relative text-white"
      style={{ backgroundImage: `url(${heroImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      <div className="bg-garden-900/60 py-16 text-center px-6">
        <img src={logo} alt="Mitho Garden" className="h-20 w-20 rounded-full mx-auto mb-4" />
        <h1 className="text-3xl font-bold">About Mitho Garden</h1>
      </div>
    </div>

    <div className="max-w-3xl mx-auto px-6 py-12 space-y-6 text-gray-700 leading-relaxed">
      <p>
        <strong>Mitho Garden</strong> ("mitho" means "tasty" in Nepali) is a home-style restaurant serving
        fresh, flavorful dishes made from locally sourced ingredients — from comforting classics like
        Dal Bhat to fusion favorites and garden-fresh salads.
      </p>
      <p>
        We built this online ordering platform so our guests can browse the full menu, order ahead for
        dine-in seating or takeaway, and track their food from the kitchen to the table — all without
        the wait.
      </p>

      <div className="bg-garden-50 rounded-xl p-6">
        <h2 className="font-semibold text-garden-800 mb-2">🎓 A Final Year Project</h2>
        <p className="text-sm text-gray-600">
          This full-stack restaurant ordering system was designed and developed by{' '}
          <strong>Imran Raj Bhandari</strong> as a Final Year Project, featuring a complete
          customer ordering flow (browse → cart → checkout → live tracking) and a restaurant
          admin panel for menu and order management.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-6 text-center pt-4">
        <div>
          <div className="text-3xl mb-2">🌱</div>
          <h3 className="font-semibold text-garden-800">Fresh Ingredients</h3>
          <p className="text-sm text-gray-500 mt-1">Sourced daily for the best flavor.</p>
        </div>
        <div>
          <div className="text-3xl mb-2">👨‍🍳</div>
          <h3 className="font-semibold text-garden-800">Home-style Cooking</h3>
          <p className="text-sm text-gray-500 mt-1">Recipes made with care, every time.</p>
        </div>
        <div>
          <div className="text-3xl mb-2">📱</div>
          <h3 className="font-semibold text-garden-800">Easy Online Ordering</h3>
          <p className="text-sm text-gray-500 mt-1">Order ahead and skip the wait.</p>
        </div>
      </div>
    </div>
  </div>
);

export default AboutUs;
