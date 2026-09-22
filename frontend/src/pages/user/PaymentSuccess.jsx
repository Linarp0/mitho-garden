import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { esewaAPI } from '../../services/api';

const PaymentSuccess = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const data = params.get('data');
    if (!data) {
      setStatus('error');
      setMessage('No payment data received.');
      return;
    }
    (async () => {
      const res = await esewaAPI.verify(data);
      if (res.success) {
        setStatus('success');
        setMessage('Your payment was verified and your order is confirmed!');
      } else {
        setStatus('error');
        setMessage(res.message || 'We could not verify your payment.');
      }
    })();
  }, [params]);

  return (
    <div className="max-w-md mx-auto px-6 py-24 text-center">
      {status === 'verifying' && (
        <>
          <div className="text-5xl mb-4">⏳</div>
          <h2 className="text-xl font-bold text-garden-800">Verifying your payment...</h2>
        </>
      )}
      {status === 'success' && (
        <>
          <div className="text-5xl mb-4">✅</div>
          <h2 className="text-xl font-bold text-garden-800 mb-2">Payment Successful!</h2>
          <p className="text-gray-500 mb-6">{message}</p>
          <button onClick={() => navigate('/my-orders')} className="btn-primary px-6 py-3 rounded-md font-medium">
            Track My Order
          </button>
        </>
      )}
      {status === 'error' && (
        <>
          <div className="text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-garden-800 mb-2">Payment Verification Failed</h2>
          <p className="text-gray-500 mb-6">{message}</p>
          <button onClick={() => navigate('/my-orders')} className="btn-primary px-6 py-3 rounded-md font-medium">
            Go to My Orders
          </button>
        </>
      )}
    </div>
  );
};

export default PaymentSuccess;
