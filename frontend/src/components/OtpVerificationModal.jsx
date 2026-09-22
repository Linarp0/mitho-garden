import React, { useState } from 'react';
import { otpAPI } from '../services/api';

const OtpVerificationModal = ({ email, name, onVerified, onClose }) => {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [info, setInfo] = useState('');

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    if (otp.length !== 6) {
      setError('Please enter the 6-digit code');
      return;
    }
    setLoading(true);
    try {
      const res = await otpAPI.verifyOtp(email, otp);
      if (res.success) {
        onVerified();
      } else {
        setError(res.message || 'Invalid or expired OTP');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setInfo('');
    setError('');
    try {
      const res = await otpAPI.resendOtp(email, name);
      setInfo(res.success ? 'A new OTP has been sent to your email.' : res.message || 'Could not resend OTP.');
    } catch {
      setError('Failed to resend OTP.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6">
        <h3 className="text-xl font-bold text-garden-800 mb-1">Verify your email</h3>
        <p className="text-sm text-gray-600 mb-4">
          We sent a 6-digit code to <span className="font-medium">{email}</span>
        </p>

        <form onSubmit={handleVerify} className="space-y-4">
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            placeholder="Enter OTP"
            className="w-full text-center text-2xl tracking-[0.5em] border border-garden-200 rounded-md py-3 focus:outline-none focus:ring-2 focus:ring-garden-500"
          />

          {error && <p className="text-sm text-red-600">{error}</p>}
          {info && <p className="text-sm text-garden-700">{info}</p>}

          <button type="submit" disabled={loading} className="w-full btn-primary py-2.5 rounded-md font-medium disabled:opacity-60">
            {loading ? 'Verifying...' : 'Verify & Continue'}
          </button>
        </form>

        <div className="flex justify-between items-center mt-4 text-sm">
          <button onClick={handleResend} disabled={resending} className="text-garden-700 hover:underline">
            {resending ? 'Resending...' : 'Resend OTP'}
          </button>
          <button onClick={onClose} className="text-gray-500 hover:underline">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default OtpVerificationModal;
