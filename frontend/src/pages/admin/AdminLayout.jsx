import React from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import logo from '../../assets/logo.png';

const NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/admin/menu', label: 'Menu Management', icon: '🍽️' },
  { to: '/admin/orders', label: 'Orders', icon: '🧾' },
  { to: '/admin/settings', label: 'Settings', icon: '⚙️' },
];

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-cream-50">
      <aside className="w-64 bg-garden-800 text-white flex flex-col">
        <div className="flex items-center gap-2 px-5 py-5 border-b border-garden-700">
          <img src={logo} alt="Mitho Garden" className="h-9 w-9 rounded-full" />
          <div>
            <p className="font-bold leading-tight">Mitho Garden</p>
            <p className="text-xs text-garden-300">Admin Panel</p>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                location.pathname === item.to ? 'bg-garden-700' : 'hover:bg-garden-700/60'
              }`}
            >
              <span>{item.icon}</span> {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-garden-700">
          <button onClick={handleLogout} className="w-full text-left px-3 py-2 rounded-md text-sm hover:bg-garden-700/60">
            🚪 Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
