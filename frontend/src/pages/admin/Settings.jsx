import React, { useEffect, useState } from 'react';
import { authAPI } from '../../services/api';

const Settings = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    (async () => {
      const res = await authAPI.getCurrentUser();
      if (res.success) setUser(res.user);
    })();
  }, []);

  return (
    <div className="p-8 max-w-lg">
      <h1 className="text-2xl font-bold text-garden-800 mb-6">Settings</h1>

      <div className="bg-white border border-garden-50 rounded-xl p-6 shadow-sm space-y-4">
        <h2 className="font-semibold text-garden-800">Admin Profile</h2>
        {user ? (
          <div className="space-y-2 text-sm">
            <p><span className="text-gray-500">Name:</span> <span className="font-medium">{user.name}</span></p>
            <p><span className="text-gray-500">Email:</span> <span className="font-medium">{user.email}</span></p>
            <p><span className="text-gray-500">Role:</span> <span className="font-medium capitalize">{user.role}</span></p>
          </div>
        ) : (
          <p className="text-sm text-gray-400">Loading...</p>
        )}
      </div>

      <div className="bg-white border border-garden-50 rounded-xl p-6 shadow-sm mt-6">
        <h2 className="font-semibold text-garden-800 mb-2">Restaurant Info</h2>
        <p className="text-sm text-gray-500 mb-3">
          Mitho Garden is currently configured as a single-location restaurant. Update contact details,
          hours, and address directly in <code className="bg-garden-50 px-1 rounded">Footer.jsx</code> and{' '}
          <code className="bg-garden-50 px-1 rounded">ContactUs.jsx</code>, or wire this section up to a
          settings API endpoint for a future enhancement.
        </p>
      </div>
    </div>
  );
};

export default Settings;
