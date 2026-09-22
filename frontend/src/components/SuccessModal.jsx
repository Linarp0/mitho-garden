import React from 'react';

const SuccessModal = ({ title = 'Success!', message, onClose, actionLabel = 'Continue' }) => (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6 text-center">
      <div className="mx-auto h-14 w-14 rounded-full bg-garden-100 flex items-center justify-center text-3xl mb-4">
        ✅
      </div>
      <h3 className="text-xl font-bold text-garden-800 mb-2">{title}</h3>
      <p className="text-sm text-gray-600 mb-6">{message}</p>
      <button onClick={onClose} className="w-full btn-primary py-2.5 rounded-md font-medium">
        {actionLabel}
      </button>
    </div>
  </div>
);

export default SuccessModal;
