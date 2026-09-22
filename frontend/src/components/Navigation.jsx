import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import logo from '../assets/logo.png';
import { useCart } from '../context/CartContext';
import NotificationBell from './NotificationBell';

const Navigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { itemCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  const userName = localStorage.getItem('userName') || 'Guest';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userId');
    navigate('/login');
  };

  const navLink = (to, label) => (
    <Link
      to={to}
      onClick={() => setMenuOpen(false)}
      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        location.pathname === to
          ? 'bg-garden-700 text-white'
          : 'text-garden-800 hover:bg-garden-100'
      }`}
    >
      {label}
    </Link>
  );

  return (
    <nav className="bg-cream-50 border-b border-garden-100 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="Mitho Garden" className="h-10 w-10 rounded-full" />
            <span className="font-bold text-lg text-garden-800 hidden sm:block">Mitho Garden</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLink('/', 'Home')}
            {navLink('/menu', 'Menu')}
            {navLink('/about-us', 'About')}
            {navLink('/contact-us', 'Contact')}
            {navLink('/my-orders', 'My Orders')}
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <Link to="/cart" className="relative p-2 rounded-md hover:bg-garden-100 transition-colors">
              <span className="text-xl">🛒</span>
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-gold-500 text-[10px] font-bold text-white rounded-full h-5 w-5 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-sm text-garden-800">Hi, {userName.split(' ')[0]}</span>
              <button onClick={handleLogout} className="btn-primary text-sm px-3 py-1.5 rounded-md">
                Logout
              </button>
            </div>
            <button className="md:hidden p-2" onClick={() => setMenuOpen((v) => !v)}>
              ☰
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden pb-4 flex flex-col gap-1">
            {navLink('/', 'Home')}
            {navLink('/menu', 'Menu')}
            {navLink('/about-us', 'About')}
            {navLink('/contact-us', 'Contact')}
            {navLink('/my-orders', 'My Orders')}
            <button onClick={handleLogout} className="btn-primary text-sm px-3 py-2 rounded-md mt-2 text-left">
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
