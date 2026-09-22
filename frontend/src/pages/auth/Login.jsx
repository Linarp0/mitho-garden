import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';
import logo from '../../assets/logo.png';
import heroImg from '../../assets/hero-garden.jpg';
import OtpVerificationModal from '../../components/OtpVerificationModal';

const Login = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authAPI.login(form.email, form.password);
      if (res.success) {
        localStorage.setItem('token', res.token);
        localStorage.setItem('userRole', res.user.role);
        localStorage.setItem('userName', res.user.name);
        localStorage.setItem('userId', res.user.id);
        navigate(res.user.role === 'admin' ? '/admin/dashboard' : '/');
      } else if (res.requiresVerification) {
        setNeedsVerification(true);
      } else {
        setError(res.message || 'Login failed');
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
        <h1 className="text-3xl font-bold mb-2">Mitho Garden</h1>
        <p className="text-garden-100 text-center max-w-xs">Fresh flavors, freshly ordered. Welcome back!</p>
      </div>

      <div className="flex items-center justify-center p-8 bg-cream-50">
        <div className="w-full max-w-sm">
          <img src={logo} alt="Mitho Garden" className="h-16 w-16 rounded-full mx-auto mb-4 md:hidden" />
          <h2 className="text-2xl font-bold text-garden-800 mb-1">Welcome back</h2>
          <p className="text-sm text-gray-500 mb-6">Log in to order from Mitho Garden</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-garden-800">Email</label>
              <input
                type="email" name="email" required value={form.email} onChange={handleChange}
                className="mt-1 w-full border border-garden-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-garden-500"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-garden-800">Password</label>
              <input
                type="password" name="password" required value={form.password} onChange={handleChange}
                className="mt-1 w-full border border-garden-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-garden-500"
                placeholder="••••••••"
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button type="submit" disabled={loading} className="w-full btn-primary py-2.5 rounded-md font-medium disabled:opacity-60">
              {loading ? 'Logging in...' : 'Log In'}
            </button>
          </form>

          <p className="text-sm text-gray-500 mt-6 text-center">
            New to Mitho Garden?{' '}
            <Link to="/signup" className="text-garden-700 font-medium hover:underline">Create an account</Link>
          </p>
        </div>
      </div>

      {needsVerification && (
        <OtpVerificationModal
          email={form.email}
          name=""
          onVerified={() => {
            setNeedsVerification(false);
            navigate('/login');
          }}
          onClose={() => setNeedsVerification(false)}
        />
      )}
    </div>
  );
};

export default Login;
