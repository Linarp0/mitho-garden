import React from 'react';
import { useNavigate } from 'react-router-dom';

const PaymentFailure = () => {
  const navigate = useNavigate();
  return (
    <div className="max-w-md mx-auto px-6 py-24 text-center">
      <div className="text-5xl mb-4">❌</div>
      <h2 className="text-xl font-bold text-garden-800 mb-2">Payment Failed</h2>
      <p className="text-gray-500 mb-6">
        Your eSewa payment could not be completed. Your order was saved — you can retry payment or pay at the counter instead.
      </p>
      <div className="flex gap-3 justify-center">
        <button onClick={() => navigate('/my-orders')} className="btn-primary px-6 py-3 rounded-md font-medium">
          My Orders
        </button>
        <button onClick={() => navigate('/menu')} className="border border-garden-300 text-garden-800 px-6 py-3 rounded-md font-medium">
          Back to Menu
        </button>
      </div>
    </div>
  );
};

export default PaymentFailure;
