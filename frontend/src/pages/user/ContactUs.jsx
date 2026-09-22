import React, { useState } from 'react';
import { contactAPI } from '../../services/api';

const ContactUs = () => {
  const [form, setForm] = useState({ name: '', email: '', type: 'inquiry', message: '' });
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const res = await contactAPI.submit(form);
      setStatus(res.success ? 'success' : 'error');
      if (res.success) setForm({ name: '', email: '', type: 'inquiry', message: '' });
    } catch {
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold text-garden-800 mb-2">Contact Us</h1>
      <p className="text-gray-500 mb-8">Questions, feedback, or a reservation request? Send us a message.</p>

      <form onSubmit={handleSubmit} className="space-y-4 bg-white border border-garden-50 rounded-xl p-6 shadow-sm">
        <div>
          <label className="text-sm font-medium text-garden-800">Name</label>
          <input name="name" required value={form.name} onChange={handleChange}
            className="mt-1 w-full border border-garden-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-garden-500" />
        </div>
        <div>
          <label className="text-sm font-medium text-garden-800">Email</label>
          <input type="email" name="email" required value={form.email} onChange={handleChange}
            className="mt-1 w-full border border-garden-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-garden-500" />
        </div>
        <div>
          <label className="text-sm font-medium text-garden-800">Type</label>
          <select name="type" value={form.type} onChange={handleChange}
            className="mt-1 w-full border border-garden-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-garden-500">
            <option value="inquiry">General Inquiry</option>
            <option value="feedback">Feedback</option>
            <option value="reservation">Reservation Request</option>
            <option value="complaint">Complaint</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-garden-800">Message</label>
          <textarea name="message" required rows={4} value={form.message} onChange={handleChange}
            className="mt-1 w-full border border-garden-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-garden-500" />
        </div>

        {status === 'success' && <p className="text-sm text-garden-700">Your message has been sent! We'll get back to you soon.</p>}
        {status === 'error' && <p className="text-sm text-red-600">Something went wrong. Please try again.</p>}

        <button type="submit" disabled={loading} className="w-full btn-primary py-2.5 rounded-md font-medium disabled:opacity-60">
          {loading ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </div>
  );
};

export default ContactUs;
