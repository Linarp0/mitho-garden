import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';

const Footer = () => (
  <footer className="bg-garden-800 text-cream-100 mt-16">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <img src={logo} alt="Mitho Garden" className="h-10 w-10 rounded-full" />
          <span className="font-bold text-lg">Mitho Garden</span>
        </div>
        <p className="text-sm text-garden-200">
          Fresh, home-style flavors — order online for dine-in or takeaway.
        </p>
      </div>

      <div>
        <h4 className="font-semibold mb-3 text-gold-400">Quick Links</h4>
        <ul className="space-y-2 text-sm text-garden-200">
          <li><Link to="/menu" className="hover:text-white">Our Menu</Link></li>
          <li><Link to="/about-us" className="hover:text-white">About Us</Link></li>
          <li><Link to="/contact-us" className="hover:text-white">Contact</Link></li>
          <li><Link to="/my-orders" className="hover:text-white">Track My Order</Link></li>
        </ul>
      </div>

      <div>
        <h4 className="font-semibold mb-3 text-gold-400">Visit Us</h4>
        <ul className="space-y-2 text-sm text-garden-200">
          <li>📍 Kathmandu, Nepal</li>
          <li>📞 +977-1-4000000</li>
          <li>🕑 Open daily · 11:00 AM – 9:30 PM</li>
        </ul>
      </div>
    </div>
    <div className="border-t border-garden-700 py-4 text-center text-xs text-garden-300">
      © {new Date().getFullYear()} Mitho Garden · Final Year Project by Imran Raj Bhandari
    </div>
  </footer>
);

export default Footer;
