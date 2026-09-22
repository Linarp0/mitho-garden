import React, { useEffect, useState } from 'react';
import { orderAPI } from '../../services/api';

const StatCard = ({ label, value, icon, accent }) => (
  <div className="bg-white rounded-xl border border-garden-50 shadow-sm p-6 flex items-center gap-4">
    <div className={`h-12 w-12 rounded-lg flex items-center justify-center text-2xl ${accent}`}>{icon}</div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-garden-800">{value}</p>
    </div>
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    (async () => {
      const res = await orderAPI.stats();
      if (res.success) setStats(res.stats);
    })();
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-garden-800 mb-6">Dashboard</h1>

      {!stats ? (
        <p className="text-gray-500">Loading stats...</p>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <StatCard label="Total Orders" value={stats.totalOrders} icon="🧾" accent="bg-blue-50" />
            <StatCard label="Active Orders" value={stats.pendingOrders} icon="⏳" accent="bg-yellow-50" />
            <StatCard label="Completed Orders" value={stats.completedOrders} icon="✅" accent="bg-green-50" />
            <StatCard label="Total Revenue" value={`Rs. ${stats.totalRevenue}`} icon="💰" accent="bg-gold-400/20" />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-garden-50 shadow-sm p-6">
              <h2 className="font-semibold text-garden-800 mb-4">Top Selling Items</h2>
              {stats.topItems.length === 0 ? (
                <p className="text-sm text-gray-400">No completed orders yet.</p>
              ) : (
                <ul className="space-y-3">
                  {stats.topItems.map((item, idx) => (
                    <li key={idx} className="flex justify-between text-sm">
                      <span className="text-gray-700">{idx + 1}. {item.name}</span>
                      <span className="font-medium text-garden-700">{item.quantity} sold</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="bg-white rounded-xl border border-garden-50 shadow-sm p-6">
              <h2 className="font-semibold text-garden-800 mb-4">Overview</h2>
              <ul className="space-y-3 text-sm">
                <li className="flex justify-between"><span className="text-gray-600">Registered Customers</span><span className="font-medium text-garden-800">{stats.totalCustomers}</span></li>
                <li className="flex justify-between"><span className="text-gray-600">Cancelled Orders</span><span className="font-medium text-garden-800">{stats.cancelledOrders}</span></li>
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
