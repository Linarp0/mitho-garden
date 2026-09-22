import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';
import logo from '../../assets/logo.png';
import heroImg from '../../assets/hero-garden.jpg';
import OtpVerificationModal from '../../components/OtpVerificationModal';
import SuccessModal from '../../components/SuccessModal';

const Signup = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const res = await authAPI.register({
        name: form.name, email: form.email, phone: form.phone, password: form.password,
      });
      if (res.success) {
        setShowOtp(true);
      } else {
        setError(res.message || 'Registration failed');
      }
    } catch (err) {
      setError('Unable to reach the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div
        className="hidden md:flex flex-col justify-center items-center text-white p-10 bg-garden-800"
        style={{ backgroundImage: `url(${heroImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <img src={logo} alt="Mitho Garden" className="h-28 w-28 rounded-full mb-6 shadow-lg" />
        <h1 className="text-3xl font-bold mb-2">Join Mitho Garden</h1>
        <p className="text-garden-100 text-center max-w-xs">Create an account to order your favorite dishes online.</p>
      </div>

      <div className="flex items-center justify-center p-8 bg-cream-50">
        <div className="w-full max-w-sm">
          <img src={logo} alt="Mitho Garden" className="h-16 w-16 rounded-full mx-auto mb-4 md:hidden" />
          <h2 className="text-2xl font-bold text-garden-800 mb-1">Create your account</h2>
          <p className="text-sm text-gray-500 mb-6">It only takes a minute</p>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-sm font-medium text-garden-800">Full name</label>
              <input name="name" required value={form.name} onChange={handleChange}
                className="mt-1 w-full border border-garden-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-garden-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-garden-800">Email</label>
              <input type="email" name="email" required value={form.email} onChange={handleChange}
                className="mt-1 w-full border border-garden-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-garden-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-garden-800">Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange}
                className="mt-1 w-full border border-garden-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-garden-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-garden-800">Password</label>
              <input type="password" name="password" required value={form.password} onChange={handleChange}
                className="mt-1 w-full border border-garden-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-garden-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-garden-800">Confirm password</label>
              <input type="password" name="confirmPassword" required value={form.confirmPassword} onChange={handleChange}
                className="mt-1 w-full border border-garden-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-garden-500" />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button type="submit" disabled={loading} className="w-full btn-primary py-2.5 rounded-md font-medium disabled:opacity-60 mt-2">
              {loading ? 'Creating account...' : 'Sign Up'}
            </button>
          </form>

          <p className="text-sm text-gray-500 mt-6 text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-garden-700 font-medium hover:underline">Log in</Link>
          </p>
        </div>
      </div>

      {showOtp && (
        <OtpVerificationModal
          email={form.email}
          name={form.name}
          onVerified={() => {
            setShowOtp(false);
            setShowSuccess(true);
          }}
          onClose={() => setShowOtp(false)}
        />
      )}

      {showSuccess && (
        <SuccessModal
          title="Account verified!"
          message="Your email has been verified. You can now log in and start ordering."
          actionLabel="Go to Login"
          onClose={() => navigate('/login')}
        />
      )}
    </div>
  );
};

export default Signup;
